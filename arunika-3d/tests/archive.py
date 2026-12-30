"""Compare the core and every Studio archive to the full checkout."""

from collections import defaultdict
from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile
import subprocess, sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"scripts"))
from sourcing import archives as mandatory
packs = [path for _,path in mandatory(ROOT.parent)]
files = subprocess.check_output(
    ["git", "ls-files", "-z", "."], cwd=ROOT
).decode().strip("\0").split("\0")
manifest = (ROOT / "SHA256SUMS").read_text().splitlines()
for sub in sorted((ROOT / "studio").glob("*/SHA256SUMS")):
    lines = sub.read_text().splitlines()
    assert all(line.split("  ", 1)[1].startswith(sub.parent.relative_to(ROOT).as_posix() + "/") for line in lines)
    manifest.extend(lines)
assert len(manifest) == len(files)-1
assert set(files) == {"SHA256SUMS"} | {line.split("  ", 1)[1] for line in manifest}
archives = defaultdict(set)
for rel in files:
    assert not rel.startswith("studio-lokal/")
    part = "paket/" + rel.split("/")[1] if rel.startswith("studio/") else "Skill"
    if rel in {"SIRKUIT-SENJA.html", "ORBIT-MERAH.html", "KODE-PRISMA.html",
               "TITIK-AWAL.html", "KEPULAUAN-EMBUN.html", "TANGGA-AWAN.html"}:
        part = "paket/01-produksi"
    if rel.startswith(("assets/scans/", "assets/pbr/")):
        part = "paket/06-aset"
    archives[ROOT.parent / (part + ".zip")].add(rel)

assert set(archives) == {ROOT.parent / "Skill.zip", *(ROOT.parent / "paket").glob("*.zip")}
for path, members in archives.items():
    with ZipFile(path) as z:
        extra = packs if path.name == "Skill.zip" else []
        assert len(z.namelist()) == len(members)+len(extra), path
        for p in extra:
            assert z.read(p.name) == p.read_bytes()
        for rel in members:
            assert z.read("arunika-3d/" + rel) == (ROOT / rel).read_bytes(), rel
    assert path.stat().st_size < 100 * 1024**2, path
    digest = sha256(path.read_bytes()).hexdigest()
    assert digest in (path.parent / "README.md").read_text(), path
    print(path.name, len(members)+len(extra), "files verified", digest)
