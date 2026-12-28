"""Compare release to committed kit files. Run from a complete repository checkout."""

from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile
import subprocess

ROOT = Path(__file__).resolve().parents[1]
path = ROOT.parent / "Skill.zip"
files = (
    subprocess.check_output(["git", "ls-files", "-z", "."], cwd=ROOT)
    .decode()
    .strip("\0")
    .split("\0")
)
manifest = (ROOT / "SHA256SUMS").read_text().splitlines()
assert set(files) == {"SHA256SUMS"} | {line.split("  ", 1)[1] for line in manifest}
with ZipFile(path) as z:
    assert len(z.namelist()) == len(files)
    for rel in files:
        assert z.read("arunika-3d/" + rel) == (ROOT / rel).read_bytes(), rel
h = sha256(path.read_bytes()).hexdigest()
assert h in (ROOT.parent / "README.md").read_text()
print(len(files), "files verified", h)
