"""Check local routing, source integrity and optional packages without executing imports."""
import hashlib
import json
from pathlib import Path
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from scripts import arunika, clarify, studio


class Studio(unittest.TestCase):
    def test_content(self):
        sources = json.loads((ROOT / "catalog/studio-sources.json").read_text())
        self.assertEqual(len({s["repo"] for s in sources}), 47)
        for source in sources:
            paths = [p for p in (ROOT / source["folder"]).rglob("*") if p.is_file()]
            self.assertEqual(len(paths), source["files"], source["repo"])
            self.assertEqual(sum(p.name == "SKILL.md" for p in paths), source["importedSkills"])
            for path, digest in source.get("localOnly", {}).items():
                if (ROOT / path).exists():
                    self.assertEqual(hashlib.sha256((ROOT / path).read_bytes()).hexdigest(), digest)
        rows = json.loads(studio.INDEX.read_text())
        self.assertEqual(len(rows), 1167)
        self.assertEqual({ROOT / r["file"] for r in rows}, set((ROOT / "studio").rglob("SKILL.md")))
        for row in rows:
            path = ROOT / row["file"]
            self.assertEqual(hashlib.sha256(path.read_bytes()).hexdigest(), row["hash"])
            self.assertEqual(studio.describe(path), (row["name"], row["description"]))

    def test_map(self):
        engines, tasks = studio.rules()
        self.assertEqual(len(engines), 15)
        self.assertGreater(len(tasks), 150)
        for scope, terms, entry in tasks:
            self.assertIn(scope, {"semua", *engines})
            self.assertTrue(all(terms))
            prefix = engines[scope][0][0] + " " if scope in engines else ""
            for term in terms:
                hits = studio.route(prefix + term, None, 3)[1]
                self.assertIn(entry["file"], [r["file"] for r in hits], prefix + term)
            if not entry["file"].startswith("studio-lokal/"):
                self.assertTrue((ROOT / entry["file"]).is_file(), entry)
        for engine, (terms, entry) in engines.items():
            self.assertTrue((ROOT / entry["file"]).is_file(), entry)
            self.assertEqual(studio.route(terms[0], None, 2)[0], engine)

    def test_topics(self):
        cases = {
            "RPG quest bercabang di Godot": ["game-narrative-quest-structure", "scenario-godot-architecture"],
            "status quest": ["§6 • Quest state model"],
            "dialog NPC": ["dialogue-systems"],
            "inventaris": ["§5 • Inventory and equipment"],
            "save load": ["save-systems"],
            "kontrol kendaraan Unity": ["unity-input-system", "unity-physics"],
            "balapan": ["racing.md"],
            "Unreal Niagara": ["unreal-niagara"],
            "Unity VFX": ["scenario-unity-vfx"],
            "rig karakter Blender": ["blender-character-rigging"],
            "Playwright trace": ["playwright-trace"],
            "adaptasi novel": ["novel-to-game"],
            "Phaser tilemap": ["tilemaps"],
            "Babylon.js": ["babylon.md"],
            "PlayCanvas": ["PlayCanvas Engine • Usage"],
            "Drei gltf": ["Drei • useGLTF"],
            "TRELLIS.2": ["TRELLIS.2 • Usage"],
            "efek portal": ["vfx-portal"],
            "sprite sheet": ["generate2dsprite"],
            "xyzzy": [],
        }
        for query, expected in cases.items():
            with self.subTest(query=query):
                hits = studio.route(query, None, max(1, len(expected)))[1]
                self.assertEqual([h["topic"] for h in hits], expected)

    def test_context(self):
        for query, skill, module in [
            ("HP", "game-mobile-touch-perf", "Platform"),
            ("hp 60 fps", "game-mobile-touch-perf", "Platform"),
            ("hp low-end", "game-mobile-touch-perf", "Platform"),
            ("baterai hp gue tinggal 5%", "game-mobile-touch-perf", "Platform"),
            ("hp low spec biar ga lemot", "game-mobile-touch-perf", "Platform"),
            ("hp low budget", "game-mobile-touch-perf", "Platform"),
            ("hp gua batrenya abis", "game-mobile-touch-perf", "Platform"),
            ("boss HP", "§1 • Stat block", "Pertarungan"),
            ("hp-ku tinggal 5", "§1 • Stat block", "Pertarungan"),
            ("bug tembus tembok", "physics-tuning", "Fisika"),
            ("bug karakter bisa masuk ke tembok", "physics-tuning", "Fisika"),
            ("peluru nembusin pagar", "physics-tuning", "Fisika"),
            ("pukulan kerasa mantep", "game-feel", "Game feel"),
            ("biar pukulannya makin mantul", "game-feel", "Game feel"),
            ("di hp serangan kurang kerasa", "game-feel", "Game feel"),
        ]:
            with self.subTest(query=query):
                hit = studio.route(query, None, 1)[1][0]
                self.assertEqual(hit["topic"], skill)
                self.assertEqual(arunika.modules(query, 1)[0]["topic"], module)
                if module == "Platform":
                    self.assertNotIn("Pertarungan", [r["topic"] for r in arunika.modules(query)])
        self.assertEqual(clarify.positive("bar HP di HP"), "bar nyawa di ponsel")
        self.assertNotIn("Fisika", [r["topic"] for r in arunika.modules("dinding tembus pandang")])
        self.assertNotIn("Fisika", [r["topic"] for r in arunika.modules("masuk pintu gerbang kota")])
        self.assertNotIn("Game feel", [r["topic"] for r in arunika.modules("hp kerasa berat pas main combat")])

    def test_project(self):
        with tempfile.TemporaryDirectory() as temp:
            project = Path(temp)
            (project / "package.json").write_text('{"dependencies":{"phaser":"^3.90.0"}}')
            engine, hits = studio.route("tilemap", project, 3)
            self.assertEqual(engine, "phaser")
            self.assertEqual([h["topic"] for h in hits], ["phaser-core"])
            (project / "project.godot").touch()
            self.assertEqual(studio.route("tilemap", project, 1)[1][0]["topic"], "godot-tilemap")

    def test_search(self):
        hits = studio.search("tilemap", 10, "phaser")
        self.assertEqual(hits[0]["source"], "phaserjs/phaser")
        self.assertEqual(len(studio.search("mod-any-game", 10, exact=True)), 1)
        self.assertEqual(studio.search("blender-character-rigging", 1)[0]["source"], "EL4CTEO/blender-skills")


if __name__ == "__main__":
    unittest.main(verbosity=2)
