"""Journal the actual search for each new asset. Never infer a search from a file name."""

from pathlib import Path
import argparse, datetime, json, os, re, sys, tempfile
import hashlib
from zipfile import ZipFile
from urllib.request import Request, build_opener, HTTPRedirectHandler
from urllib.parse import urlsplit, urlencode

ORDER = {
    "model": ["sketchfab", "polyhaven", "kenney", "quaternius", "khronos"],
    "sfx": ["freesound", "mixkit", "opengameart", "kenney"],
    "vfx": ["kenney", "mixkit", "opengameart", "three-texture"],
    "reference": ["pinterest", "openverse", "wikimedia"],
}
FALLBACK = {"model": "procedural", "sfx": "web-audio", "vfx": "custom-particles"}
ROOT = Path(__file__).resolve().parents[1]


# These four CC0 releases are pinned inputs, not search results or optional fallbacks.
PACKS = {
    "ual1": ("Universal Animation Library_Standard_.zip", "ad1d9ce1250ab594464dc645d696da40c173960dfd30fcdf9dcfa9ecad725c3d"),
    "ual2": ("Universal Animation Library 2_Standard_.zip", "4008ea208a604773a2b2177d965f0f5d3195498b5bf838c3f5785d68e95f2a68"),
    "adventure": ("kenney_ui-pack-adventure.zip", "982e8ab66842509ee9214f9c2038e594cbe029f19d1dc177fecaad3b41a67ed3"),
    "space": ("kenney_ui-pack-space-expansion.zip", "4ae5a4949b71ba6c08bfb4d4708b3880915782f7deae7bc5872e1d56f0a668af"),
}
INTERFACE = {
    "adventure": {
        "panel": "panel_brown_dark_corners_a", "button": "button_brown",
        "primary": "button_red", "stick": "panel_brown_dark", "gem": "minimap_icon_jewel_yellow",
    },
    "space": {
        "panel": "button_square_header_large_rectangle", "button": "button_square_header_blade_rectangle",
        "primary": "button_square_header_notch_rectangle", "stick": "button_square_header_small_square",
        "gem": "crosshair_color_a",
    },
}
CLIPS = {
    "idle": ["ual1", "Idle_Loop"], "walk": ["ual1", "Walk_Loop"],
    "run": ["ual1", "Sprint_Loop"], "jump": ["ual1", "Jump_Loop"],
    "attack": ["ual2", "Melee_Hook"], "hit": ["ual2", "Hit_Knockback"],
    "death": ["ual1", "Death01"],
}


def design(kind, idea):
    preset = json.loads((ROOT / "templates" / kind / "preset.json").read_text(encoding="utf8"))
    theme = preset["uiPack"]
    if re.search(r"\b(sci[ -]?fi|space|galaksi|luar angkasa|antariksa|futur\w*|cyberpunk|spaceship)\b", idea, re.I):
        theme = "space"
    elif re.search(r"\b(fanta[sz][iy]|adventure|petualang\w*|medieval|sihir)\b", idea, re.I):
        theme = "adventure"
    if kind == "blank" and re.search(r"\b(kartu|cards?|solitaire|poker)\b", idea, re.I) and not re.search(
            r"\b(humanoid|manusia|karakter|npc|avatar)\b", idea, re.I):
        return dict(uiPack=theme, rig=False, exemption="Bidak kartu tanpa humanoid.", clips={})
    clips = dict(CLIPS)
    if kind == "shooter":
        clips["attack"] = ["ual1", "Pistol_Shoot"]
        clips["idle"] = ["ual2", "Idle_FoldArms_Loop"]
    return dict(uiPack=theme, rig=preset["rig"], exemption=preset["exemption"],
                clips=clips if preset["rig"] else {})


def archives(folder):
    for pack, (name, pin) in PACKS.items():
        path = folder / name
        if not path.is_file() or path.is_symlink():
            raise ValueError(f"Aset wajib hilang: {name}. Ekstrak seluruh Skill.zip di induk arunika-3d.")
        if hashlib.sha256(path.read_bytes()).hexdigest() != pin:
            raise ValueError("Arsip wajib rusak atau berubah: " + name)
        yield pack, path


def required(folder):
    # Only write whitelisted runtime members to fixed paths. Never extract links,
    # executable extras, or arbitrary archive names into the project.
    for pack, path in archives(folder):
        with ZipFile(path) as z:
            ual = pack.startswith("ual")
            prefix = ("Universal Animation Library" + (" 2" if pack == "ual2" else "") + "[Standard]/") if ual else ""
            license_data = z.read(prefix + "License.txt")
            if b"CC0" not in license_data:
                raise ValueError("Lisensi CC0 tidak ditemukan pada " + path.name)
            yield pack, "license", f"licenses/{pack}/License.txt", license_data
            if ual:
                filename = pack.upper() + "_Standard.glb"
                yield pack, pack, "assets/ual/" + filename, z.read(prefix + "Unreal-Godot/" + filename)
            else:
                src = "PNG/Default/" if pack == "adventure" else "PNG/Blue/Default/"
                for role, stem in INTERFACE[pack].items():
                    filename = stem + ".png"
                    yield pack, "ui_" + role, f"assets/kenney/{pack}/{filename}", z.read(src + filename)


def install_required(project, cfg, assets, verify=False):
    paths = {}
    for pack, key, rel, data in required(ROOT.parent):
        dest = project / rel
        if verify:
            if (not dest.is_file() or project not in dest.resolve().parents
                    or dest.read_bytes() != data):
                raise ValueError("Aset wajib hilang atau berubah: " + rel)
        else:
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(data)
        if key == "license" or (pack.startswith("ual") and not cfg["rig"]):
            continue
        if key.startswith("ui_") and pack != cfg["uiPack"]:
            continue
        item = dict(path=rel, kind="ui" if key.startswith("ui_") else "model",
                    creator="Kenney" if key.startswith("ui_") else "Quaternius",
                    source=PACKS[pack][0], license="CC0-1.0", changes="Berkas asli CC0",
                    sha256=hashlib.sha256(data).hexdigest(), scenes=[cfg["preset"]])
        if verify:
            if assets.get(key) != item:
                raise ValueError("Manifest aset wajib tidak sesuai: " + key)
        else:
            assets[key] = item
        paths[key] = rel
    if verify:
        if cfg.get("required") != paths:
            raise ValueError("Konfigurasi aset wajib berbeda dari paket")
    else:
        cfg["required"] = paths


SKETCHFAB_API = "https://api.sketchfab.com/v3/"
GLB_LIMIT = 32 * 1024**2


def sketchfab_get(url, token=None):
    # A signed asset URL never receives the API credential, even on redirects.
    class NoRedirect(HTTPRedirectHandler):
        def redirect_request(self, *args):
            return None

    headers = {"User-Agent": "Arunika-3D"}
    if token:
        if not url.startswith(SKETCHFAB_API):
            raise ValueError("Kredensial hanya untuk API Sketchfab")
        headers["Authorization"] = "Token " + token
    limit = GLB_LIMIT if not token else 2 * 1024**2
    with build_opener(NoRedirect()).open(Request(url, headers=headers), timeout=30) as response:
        data = response.read(limit + 1)
    if not data or len(data) > limit:
        raise ValueError("Data Sketchfab di luar batas pemuat GLB")
    return json.loads(data) if token else data


def sketchfab_candidates(results, query):
    # Prefer a single matching prop over a pack or a scene, then fewer bytes.
    ranked = []
    for hit in results:
        uid = hit.get("uid", "")
        if not re.fullmatch("[0-9a-f]{32}", uid) or not hit.get("isDownloadable") or hit.get("animationCount"):
            continue
        archive = (hit.get("archives") or {}).get("glb")
        if "archives" in hit and not archive:
            continue
        size = (archive or {}).get("size") or GLB_LIMIT
        if not isinstance(size, int) or not 0 < size <= GLB_LIMIT:
            continue
        name = " ".join(re.findall(r"[a-z0-9]+", (hit.get("name") or "").lower()))
        ranked.append((name != query, size, uid))
    return [uid for _, _, uid in sorted(ranked)]


def sketchfab_license(model):
    # /search only supplies uid and label. Verify the license version on /models/{uid}.
    license_info = model.get("license") or {}
    slug = license_info.get("slug")
    url = license_info.get("url") or ""
    if slug in ("by", "cc-by") and re.fullmatch(r"https?://creativecommons[.]org/licenses/by/4[.]0/?", url):
        return "CC BY 4.0"
    if slug == "cc0" and re.fullmatch(r"https?://creativecommons[.]org/publicdomain/zero/1[.]0/?", url):
        return "CC0-1.0"
    return None


def install_sketchfab(project, cfg, assets, token):
    sys.path.insert(0, str(ROOT / "pipelines/assets"))
    from check_asset import inspect_glb
    path = journal_path(project)
    doc = json.loads(path.read_text(encoding="utf8"))
    for key, query in (("environment", "low poly tree"), ("prop", "low poly rock")):
        try:
            result = sketchfab_get(SKETCHFAB_API + "search?" + urlencode(dict(
                type="models", q=query, downloadable="true", animated="false")), token)
            for uid in sketchfab_candidates(result["results"], query):
                endpoint = SKETCHFAB_API + "models/" + uid
                model = sketchfab_get(endpoint, token)
                lic = sketchfab_license(model)
                if (model.get("uid") != uid or not lic or not model.get("isDownloadable")
                        or model.get("animationCount")):
                    continue
                link = sketchfab_get(endpoint + "/download", token).get("glb")
                if not link:
                    continue
                url = link["url"]
                addr = urlsplit(url)
                if (addr.scheme != "https" or addr.username or addr.password or addr.port not in (None, 443)
                        or not (addr.hostname or "").endswith((".sketchfab.com", ".sketchfab.io", ".amazonaws.com"))):
                    raise ValueError("Host unduhan tidak dikenal")
                data = sketchfab_get(url)
                creator = checked_text(model["user"]["displayName"])
                title = checked_text(model["name"])
                if token in creator + title + uid or token.encode() in data or b'X-Amz-Signature=' in data:
                    raise ValueError("Konten tidak aman")
                rel = f"assets/sketchfab/{key}.glb"
                dest = project / rel
                dest.parent.mkdir(exist_ok=True)
                dest.write_bytes(data)
                glb = inspect_glb(dest)
                if not glb.get("meshes") or glb.get("skins") or glb.get("animations"):
                    raise ValueError("Butuh model statis")
                meta = dict(source="https://sketchfab.com/models/" + uid, title=title,
                            creator=creator, license=lic, changes="Skala dan penempatan di dunia")
                assets[key] = dict(**meta, kind="model", path=rel, scenes=[cfg["preset"]],
                                   sha256=hashlib.sha256(data).hexdigest())
                doc["entries"][key] = dict(kind="model", query=query, attempts=[], decision=dict(
                    **meta, provider="sketchfab", mode="selected", date=datetime.date.today().isoformat()))
                break
            else:
                raise ValueError("Tidak ada GLB berlisensi cocok")
        except Exception:
            raise ValueError("Sketchfab gagal untuk " + key + ". Periksa akses API, GLB statis dan lisensi CC0/CC BY. Tidak ada substitusi.") from None
    save(path, check(doc, assets, True))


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
        kind in ("vfx", "ui")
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
    cfg = json.loads((project / "data/config.mjs").read_text(encoding="utf8").split("=", 1)[1])
    install_required(project, cfg, assets, verify=True)
    for key, r in assets.items():
        if key in cfg["required"]:
            continue
        if key not in doc["entries"]:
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
