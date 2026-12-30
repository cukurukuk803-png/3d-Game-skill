"""Register an embedded local GLB or audit all scene dependencies. Standard library."""

from pathlib import Path
import sys, hashlib, json, re, argparse, os, tempfile

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "pipelines/assets"))
from check_asset import inspect_glb


def hash_file(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def report(data):
    print(json.dumps(data, indent=2, ensure_ascii=False))


def atomic(path, body):
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as tmp:
        tmp.write(body)
    os.replace(tmp.name, path)


def slug(s):
    if not re.fullmatch(r"[a-z][a-z0-9_]{0,63}", s) or s in ("constructor", "prototype"):
        raise argparse.ArgumentTypeError("Gunakan huruf kecil, angka atau garis bawah")
    return s


def inside(base, rel):
    out = (base / rel).resolve()
    if base not in out.parents:
        raise ValueError("Jalur di luar proyek")
    return out


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    sub = cli.add_subparsers(dest="cmd", required=True)
    c = sub.add_parser("import")
    c.add_argument("project", type=Path)
    c.add_argument("file", type=Path)
    c.add_argument("--id", required=True, type=slug)
    c.add_argument("--creator", required=True)
    c.add_argument("--title")
    c.add_argument("--source", required=True)
    c.add_argument("--license", required=True, choices=["CC0-1.0", "CC BY 4.0"])
    c.add_argument("--changes", required=True)
    c.add_argument("--scene", action="append", required=True, type=slug)
    c = sub.add_parser("audit")
    c.add_argument("project", type=Path)
    c = sub.add_parser("inspect")
    c.add_argument("file", type=Path)
    a = cli.parse_args()
    if a.cmd == "inspect":
        doc = inspect_glb(a.file)
        report(
            dict(
                meshes=len(doc.get("meshes", [])),
                skins=len(doc.get("skins", [])),
                textures=len(doc.get("textures", [])),
                clips=[r.get("name") for r in doc.get("animations", [])],
            )
        )
        return
    d = a.project.resolve()
    manifest = inside(d, "data/assets.json")
    records = json.loads(manifest.read_text(encoding="utf-8"))
    info = d / "project.json"
    required = (d / "data/asset-search.json").exists() or (
        info.is_file() and json.loads(info.read_text(encoding="utf8")).get("assetPolicy")
    )
    if a.cmd == "import":
        if a.id in records and not (records[a.id].get("placeholder") and "path" not in records[a.id]):
            raise ValueError("ID sudah ada. Beri ID varian baru.")
        if a.file.is_symlink() or not a.file.is_file():
            raise ValueError("Perlu GLB lokal biasa")
        if not re.fullmatch(r"https://[A-Za-z0-9.-]+/[A-Za-z0-9_./%~-]+", a.source):
            raise ValueError("Gunakan halaman sumber HTTPS tanpa parameter atau kredensial")
        if not a.creator.strip() or not a.changes.strip():
            raise ValueError("Sertakan kredit dan keterangan perubahan")
        inspect_glb(a.file)
        dest = inside(d, "assets/imported/" + a.id + ".glb")
        dest.parent.mkdir(exist_ok=True, parents=True)
        with dest.open("xb") as f:
            f.write(a.file.read_bytes())
        try:
            inspect_glb(dest)
            title = (a.title or "").strip()
            if not title and a.license == "CC BY 4.0":
                catalog = ROOT / "teluk-bara/assets/models/catalog.json"
                rows = json.loads(catalog.read_text(encoding="utf8"))
                title = next((r["title"] for r in rows if r["url"] == a.source), "")
            records[a.id] = dict(
                title=title or a.id,
                path=dest.relative_to(d).as_posix(),
                creator=a.creator,
                source=a.source,
                license=a.license,
                changes=a.changes,
                scenes=a.scene,
                sha256=hash_file(dest),
            )
            if required:
                from sourcing import check, journal_path

                doc = check(json.loads(journal_path(d).read_text(encoding="utf8")), records)
                if (
                    doc["entries"].get(a.id, {}).get("decision", {}).get("mode")
                    != "selected"
                ):
                    raise ValueError("Catat pilihan model dengan sourcing.py sebelum impor")
            atomic(
                manifest,
                (json.dumps(records, ensure_ascii=False, indent=2) + "\n").encode(),
            )
        except Exception:
            dest.unlink()
            raise
        report(records[a.id])
        return
    if any(item.get("placeholder") for item in records.values()):
        raise ValueError("Ganti placeholder sebelum audit produksi.")
    if required:
        from sourcing import audit

        audit(d, records)
    graph = {}
    for key, r in records.items():
        f = inside(d, r["path"])
        if r.get("kind") in ("vfx", "sfx", "ui"):
            from sourcing import media_type

            media_type(f, r["kind"])
            doc = {}
        else:
            doc = inspect_glb(f)
        if hash_file(f) != r["sha256"]:
            raise ValueError("Aset berubah " + key)
        for scene in r["scenes"]:
            graph.setdefault(scene, {})[key] = {
                "file": r["path"],
                "bytes": f.stat().st_size,
                "images": len(doc.get("images", [])),
                "materials": [n.get("name") for n in doc.get("materials", [])],
                "clips": [n.get("name") for n in doc.get("animations", [])],
                "license": r["license"],
                "creator": r["creator"],
            }
    report(graph)


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, KeyError) as e:
        sys.exit(str(e))
