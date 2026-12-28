"""Install the dash recipe only on an unmodified blank project."""

import json, sys
from pathlib import Path

p = Path(sys.argv[1])
kit = Path(__file__).resolve().parent.parent
source = p / "src/gameplay.mjs"
config = p / "data/config.mjs"
if source.read_bytes() != (kit / "templates/blank/src/gameplay.mjs").read_bytes():
    sys.exit("Gunakan proyek blank baru untuk contoh ini.")
cfg = json.loads(config.read_text(encoding="utf8").split("=", 1)[1])
if cfg["preset"] != "blank":
    sys.exit("Pilih preset blank.")
cfg.update(dashDistance=3, dashDelay=2, actions=["walk", "use"])
config.write_text(
    "export const config=" + json.dumps(cfg, ensure_ascii=False, indent=2) + "\n",
    encoding="utf8",
)
source.write_bytes(Path(__file__).with_suffix(".mjs").read_bytes())
story = p / "data/story.mjs"
story.write_text(
    story.read_text(encoding="utf8")
    + """
Object.assign(story.id,{use:'Melesat',light:'Melesat',seek:'Tekan E dua kali dengan jeda dua detik.'})
Object.assign(story.en,{use:'Dash',light:'Dash',seek:'Press E twice, two seconds apart.'})
""",
    encoding="utf8",
)
