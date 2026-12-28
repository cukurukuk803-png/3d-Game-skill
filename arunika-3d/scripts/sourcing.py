"""Journal the actual search for each new asset. Never infer a search from a file name."""

from pathlib import Path
import argparse, datetime, json, os, re, sys, tempfile
from urllib.parse import urlsplit

ORDER = {
    "model": ["sketchfab", "polyhaven", "kenney", "quaternius", "khronos"],
    "sfx": ["freesound", "mixkit", "opengameart", "kenney"],
    "vfx": ["kenney", "mixkit", "opengameart", "three-texture"],
    "reference": ["pinterest", "openverse", "wikimedia"],
}
FALLBACK = {"model": "procedural", "sfx": "web-audio", "vfx": "custom-particles"}
ROOT = Path(__file__).resolve().parents[1]


def media_type(p, kind):
    if p.stat().st_size > 8 * 1024 * 1024:
        raise ValueError("Efek terlalu besar")
    with p.open("rb") as f:
        head = f.read(64)
    if (
        kind == "sfx"
        and p.suffix.lower() == ".ogg"
        and head.startswith(b"OggS")
        and b"vorbis" in head
    ):
        return "audio/ogg"
    if (
        kind == "vfx"
        and p.suffix.lower() == ".png"
        and head.startswith(b"\x89PNG\r\n\x1a\n")
        and head[12:16] == b"IHDR"
    ):
        if all(0 < int.from_bytes(head[i : i + 4], "big") <= 4096 for i in (16, 20)):
            return "image/png"
    raise ValueError("Efek harus OGG Vorbis atau PNG yang sesuai jenisnya.")


def empty():
    return {"version": 1, "entries": {}}


def checked_text(value):
    if (
        not isinstance(value, str)
        or not 1 <= len(value.strip()) <= 512
        or re.search(r"(?i)token[ =:]|authorization|bearer |[?&]\w+=|[\r\n]", value)
    ):
        raise ValueError("Teks harus singkat, tanpa kredensial atau parameter URL.")
    return value.strip()


def valid_url(value):
    u = urlsplit(checked_text(value))
    if (
        u.scheme != "https"
        or not u.hostname
        or u.username
        or u.password
        or u.query
        or u.fragment
    ):
        raise ValueError(
            "Sertakan URL halaman publik HTTPS tanpa kredensial atau parameter."
        )


def journal_path(project):
    p = (project / "data/asset-search.json").resolve()
    if project.resolve() not in p.parents:
        raise ValueError("Manifest di luar proyek")
    return p


def check(doc, assets=None, final=False):
    if (
        not isinstance(doc, dict)
        or doc.get("version") != 1
        or not isinstance(doc.get("entries"), dict)
    ):
        raise ValueError("Versi jurnal aset tidak dikenal")
    for key, r in doc["entries"].items():
        if not re.fullmatch("[a-z][a-z0-9_]{0,63}", key) or not isinstance(r, dict):
            raise ValueError("ID pencarian tidak sah")
        kind = r.get("kind")
        if kind not in ORDER:
            raise ValueError("Kategori tidak sah")
        checked_text(r.get("query"))
        steps = r.get("attempts")
        if not isinstance(steps, list) or len(steps) > len(ORDER[kind]):
            raise ValueError("Daftar upaya tidak sah")
        for expected, a in zip(ORDER[kind], steps):
            if not isinstance(a, dict) or a.get("provider") != expected:
                raise ValueError(key + " perlu memeriksa " + expected + " lebih dulu")
            checked_text(a.get("reason"))
            datetime.date.fromisoformat(checked_text(a.get("date")))
        decision = r.get("decision")
        if decision is None:
            if final:
                raise ValueError("Pencarian belum selesai untuk " + key)
            continue
        if not isinstance(decision, dict):
            raise ValueError("Keputusan tidak sah")
        mode = decision.get("mode")
        datetime.date.fromisoformat(checked_text(decision.get("date")))
        if mode == "fallback":
            if (
                kind not in FALLBACK
                or decision.get("method") != FALLBACK[kind]
                or len(steps) != len(ORDER[kind])
            ):
                raise ValueError(
                    "Fallback ditolak sampai semua tahap gagal. Referensi tidak boleh menjadi aset akhir."
                )
            checked_text(decision.get("reason"))
            src = Path(checked_text(decision.get("source")))
            if src.is_absolute() or ".." in src.parts:
                raise ValueError("Gunakan jalur sumber proyek")
        elif mode in ("selected", "reference"):
            if (mode == "reference") != (kind == "reference"):
                raise ValueError("Referensi hanya untuk mood board")
            if (
                len(steps) >= len(ORDER[kind])
                or decision.get("provider") != ORDER[kind][len(steps)]
            ):
                raise ValueError("Sumber dipilih di luar urutan")
            valid_url(decision.get("source"))
        elif mode == "omitted":
            checked_text(decision.get("reason"))
            if key in (assets or {}):
                raise ValueError("Aset yang dilewati masih masuk ke build")
            continue
        else:
            raise ValueError("Keputusan tidak dikenal")
        if mode != "reference":
            checked_text(decision.get("creator"))
            checked_text(decision.get("license"))
            checked_text(decision.get("changes"))
        if key in (assets or {}):
            target = assets[key]
            if (
                kind == "reference"
                or kind != target.get("kind", "model")
                or any(
                    target.get(k) != decision.get(k)
                    for k in ("source", "creator", "license")
                )
            ):
                raise ValueError("Konflik sumber untuk " + key)
    if assets:
        forbidden = {
            r.get("decision", {}).get("source")
            for r in doc["entries"].values()
            if r["kind"] == "reference"
        }
        if any(a.get("source") in forbidden for a in assets.values()):
            raise ValueError("Mood board tidak boleh ikut build")
    return doc


def audit(project, assets):
    p = journal_path(project)
    doc = check(json.loads(p.read_text(encoding="utf-8")), assets, True)
    for key, r in assets.items():
        # Only the unmodified rig shipped with the starter predates the policy.
        inherited = (
            key == "knight"
            and r.get("path") == "assets/rigs/Knight.glb"
            and r.get("sha256")
            == "60428e3abc09ba83e595d256e3af8c5c976b46cdae599f0802fc82b4a3445168"
            and r.get("creator") == "Kay Lousberg"
            and r.get("license") == "CC0-1.0"
            and r.get("source")
            == "https://raw.githubusercontent.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0/main/addons/kaykit_character_pack_adventures/Characters/gltf/Knight.glb"
        )
        if not inherited and key not in doc["entries"]:
            raise ValueError("Pencarian belum dicatat untuk " + key)
    for key, row in doc["entries"].items():
        selected = row["decision"]
        if selected["mode"] == "fallback":
            src = (project / selected["source"]).resolve()
            if project.resolve() not in src.parents or not src.is_file():
                raise ValueError("Sumber fallback tidak ditemukan untuk " + key)
    return doc


def save(p, doc):
    check(doc)
    with tempfile.NamedTemporaryFile(
        "w", encoding="utf8", dir=p.parent, delete=False
    ) as tmp:
        json.dump(doc, tmp, ensure_ascii=False, indent=2)
        tmp.write("\n")
    os.replace(tmp.name, p)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("project", type=Path)
    sub = parser.add_subparsers(dest="cmd", required=True)
    sub.add_parser("audit")
    for cmd in ("start", "reject", "select", "fallback", "omit"):
        c = sub.add_parser(cmd)
        c.add_argument("id")
        if cmd == "start":
            c.add_argument("kind", choices=ORDER)
            c.add_argument("query")
        if cmd in ("reject", "select"):
            c.add_argument("provider")
        if cmd in ("reject", "fallback", "omit"):
            c.add_argument("reason")
        if cmd in ("select", "fallback"):
            c.add_argument("--source", required=True)
            for field in ("creator", "license", "changes"):
                c.add_argument("--" + field)
    a = parser.parse_args()
    d = a.project.resolve()
    if not (d / "data/assets.json").is_file():
        raise ValueError("Butuh proyek Arunika")
    p = journal_path(d)
    doc = check(json.loads(p.read_text(encoding="utf8"))) if p.exists() else empty()
    if a.cmd == "audit":
        print(
            json.dumps(
                audit(d, json.loads((d / "data/assets.json").read_text(encoding="utf8"))),
                ensure_ascii=False,
                indent=2,
            )
        )
        return
    entries = doc["entries"]
    if a.cmd == "start":
        if a.id in entries:
            raise ValueError("ID sudah tercatat. Gunakan ID varian baru.")
        entries[a.id] = dict(kind=a.kind, query=checked_text(a.query), attempts=[])
    row = entries[a.id]
    if "decision" in row:
        raise ValueError("Keputusan sudah dicatat.")
    date = datetime.date.today().isoformat()
    if a.cmd == "reject":
        row["attempts"].append(
            dict(provider=a.provider, reason=checked_text(a.reason), date=date)
        )
    if a.cmd in ("select", "fallback"):
        dec = dict(date=date, source=checked_text(a.source))
        if a.cmd == "select":
            dec.update(
                mode="reference" if row["kind"] == "reference" else "selected",
                provider=a.provider,
            )
        else:
            dec.update(
                mode="fallback",
                reason=checked_text(a.reason),
                method=FALLBACK.get(row["kind"]),
            )
        if dec["mode"] != "reference":
            dec.update(creator=a.creator, license=a.license, changes=a.changes)
        row["decision"] = dec
    if a.cmd == "omit":
        row["decision"] = dict(mode="omitted", date=date, reason=a.reason)
    save(p, doc)
    remaining = ORDER[row["kind"]][len(row["attempts"]) :]
    print(
        json.dumps(
            {
                "entry": row,
                "next": None
                if "decision" in row
                else remaining[0]
                if remaining
                else FALLBACK.get(row["kind"], "omit"),
            },
            ensure_ascii=False,
            indent=2,
        )
    )


if __name__ == "__main__":
    try:
        main()
    except (ValueError, TypeError, KeyError, OSError) as e:
        sys.exit(str(e))
