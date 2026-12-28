"""Keep Teluk Bara independently runnable without a second editable physics implementation."""

from pathlib import Path
import argparse, shutil

root = Path(__file__).resolve().parents[1]
canonical = root / "engine/physics/motion.mjs"
mirror = root / "teluk-bara/lib/motion.mjs"
cli = argparse.ArgumentParser(description=__doc__)
cli.add_argument("--write", action="store_true")
if cli.parse_args().write:
    if mirror.is_symlink():
        raise SystemExit("Jalur cermin berupa symlink")
    shutil.copyfile(canonical, mirror)
if canonical.read_bytes() != mirror.read_bytes():
    raise SystemExit(
        "Salinan motion berbeda. Jalankan scripts/sync-motion.py --write lalu kemas ulang Teluk Bara."
    )
print("motion OK")
