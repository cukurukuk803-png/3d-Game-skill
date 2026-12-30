"""Rebuild ZIPs from the Git file list in a complete checkout after indexing Studio."""
from collections import defaultdict
from sourcing import archives
from kit import package_for
from hashlib import sha256
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]


def main():
    tracked = subprocess.check_output(["git", "ls-files", "-z", "."], cwd=ROOT)
    files = sorted(tracked.decode().strip("\0").split("\0"))
    groups = defaultdict(list)
    manifests = defaultdict(list)
    packs = list(archives(ROOT.parent))
    for rel in files:
        path = ROOT / rel
        if rel.startswith("studio-lokal/") or path.is_symlink() or not path.is_file():
            raise ValueError(rel)
        group = rel.split("/")[1] if rel.startswith("studio/") else "Skill"
        # Optional examples and gallery files retain their original paths and core hashes.
        groups[package_for(rel)].append(rel)
        if rel not in ("SHA256SUMS", f"studio/{group}/SHA256SUMS"):
            if any(char in rel for char in ("\\", "\r", "\n")):
                raise ValueError("Nama tidak portabel: " + rel)
            manifests[group].append(f"{sha256(path.read_bytes()).hexdigest()}  {rel}\n")
    if len(groups) != 13 or "SHA256SUMS" not in files:
        raise ValueError("Perlu checkout Git lengkap dengan 12 bagian Studio")
    for group in sorted(set(groups) - {"Skill"}):
        rel = f"studio/{group}/SHA256SUMS"
        if rel not in groups[group]:
            raise ValueError("Manifest belum tercatat di Git: " + rel)
        data = "".join(manifests[group]).encode()
        (ROOT / rel).write_bytes(data)
        manifests["Skill"].append(f"{sha256(data).hexdigest()}  {rel}\n")
    (ROOT / "SHA256SUMS").write_bytes("".join(manifests["Skill"]).encode())
    folder = ROOT.parent / "paket"
    folder.mkdir(exist_ok=True)
    table = [
        "# Paket Studio", "",
        "Ekstrak [Skill.zip](../Skill.zip) lalu bagian yang dibutuhkan ke induk folder yang sama. "
        "Pertahankan empat ZIP CC0 di sebelah arunika-3d/. Inti cukup untuk new dan build. Paket 01-produksi melengkapi enam HTML contoh. Paket 06-aset melengkapi galeri scans dan pbr. Untuk semua materi distribusi ambil 12 bagian. "
        "Checkout Git sudah berisi hasil ekstraksi. Mulai dari [BACA-DULU](../arunika-3d/BACA-DULU.md).",
        "", "| Bagian | Indeks | File | SHA-256 |", "|---|---|---:|---|",
    ]
    with TemporaryDirectory(dir=ROOT.parent) as tmp:
        for group, members in sorted(groups.items()):
            path = Path(tmp) / (group + ".zip")
            with ZipFile(path, "w") as archive:
                for rel in members:
                    data = (ROOT / rel).read_bytes()
                    info = ZipInfo("arunika-3d/" + rel)
                    info.external_attr = 0o100644 << 16
                    archive.writestr(info, data, compress_type=ZIP_DEFLATED, compresslevel=9)
                if group == "Skill":
                    for _, src in packs:
                        info = ZipInfo(src.name)
                        info.external_attr = 0o100644 << 16
                        archive.writestr(info, src.read_bytes())
            if path.stat().st_size >= 100 * 1024**2:
                raise ValueError("Paket terlalu besar: " + group)
            digest = sha256(path.read_bytes()).hexdigest()
            print(path.name, len(members) + (len(packs) if group == "Skill" else 0), path.stat().st_size, flush=True)
            if group == "Skill":
                core = digest
            else:
                table.append(f"| [{group}]({path.name}) | [Buka](../arunika-3d/studio/{group}/INDEX.md) | {len(members)} | `{digest}` |")
        for path in Path(tmp).glob("*.zip"):
            path.replace((ROOT.parent if path.stem == "Skill" else folder) / path.name)
    (folder / "README.md").write_text("\n".join(table) + "\n", encoding="utf8")
    readme = ROOT.parent / "README.md"
    readme.write_text(re.sub(r"(?<=adalah `)[a-f0-9]{64}(?=`\.)", core,
                             readme.read_text(encoding="utf8")), encoding="utf8")


if __name__ == "__main__":
    main()
