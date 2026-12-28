"""Run from the skill folder. Temporary projects are discarded after each case."""

from pathlib import Path
from tempfile import TemporaryDirectory
import json, subprocess, sys, unittest

ROOT = Path(__file__).resolve().parents[1]
CASES = {
    "racing": "game balapan mobil 3 putaran",
    "shooter": "first person shooter 12 peluru",
    "puzzle": "teka-teki 4 kesalahan",
    "rpg": "RPG dengan dialog",
    "blank": "game akuntansi",
    "platformer": "parkour 2 nyawa",
    "open-world": "jelajahi dunia terbuka 80 detik",
}


def run(*args, ok=True):
    r = subprocess.run(
        [sys.executable, "-B", ROOT / "scripts/arunika.py", *args],
        capture_output=True,
        text=True,
    )
    assert (r.returncode == 0) == ok, r.stdout + r.stderr
    return r.stdout


def read(f):
    return json.loads(f.read_text())


class Generator(unittest.TestCase):
    def test_projects(self):
        with TemporaryDirectory() as d:
            ids = set()
            for kind, idea in CASES.items():
                with self.subTest(kind=kind):
                    plan = json.loads(run("plan", idea))
                    self.assertEqual(plan["preset"], kind)
                    self.assertEqual(bool(plan["warning"]), kind == "blank")
                    p = Path(d) / kind
                    run("new", p, idea + ' berjudul "Delta"')
                    info = read(p / "project.json")
                    self.assertEqual(info["title"], "Delta")
                    app = read(p / "build.json")["appId"]
                    self.assertIn(info["projectId"], app)
                    self.assertNotIn(app, ids)
                    ids.add(app)
                    self.assertFalse((p / "game/systems").exists())
                    self.assertEqual(
                        (p / "src/gameplay.mjs").read_bytes(),
                        (ROOT / "templates" / kind / "src/gameplay.mjs").read_bytes(),
                    )
                    run("build", p)
                    dist = p / "dist/web"
                    manifest = read(dist / "manifest.json")
                    self.assertIn("arunika/src/gameplay.mjs", manifest["modules"])
                    self.assertNotIn(
                        'src="./src/main.mjs"', (dist / "index.html").read_text()
                    )
                    subprocess.run(["node", ROOT / "tests/play-project.mjs", p], check=True)

    def test_export(self):
        with TemporaryDirectory() as d:
            p = Path(d) / "test"
            run("new", p, "blank", "--app-id", "org.kota.run")
            run("build", p, "--target", "android")
            self.assertEqual(
                read(p / "dist/android/capacitor.config.json")["appId"], "org.kota.run"
            )
            conf = read(p / "build.json")
            conf["appId"] = "id.arunika.pijar"
            (p / "build.json").write_text(json.dumps(conf))
            run("build", p, "--target", "android", ok=False)
            run("build", p, "--target", "desktop")
            self.assertTrue((p / "dist/desktop/launch.py").exists())
            run("new", p.parent / "bad", "blank", "--app-id", "!invalid", ok=False)

    def test_mechanic(self):
        with TemporaryDirectory() as d:
            p = Path(d) / "sprint"
            run("new", p, "blank")
            subprocess.run(
                [sys.executable, "-B", ROOT / "workflows/dash.py", p], check=True
            )
            run("build", p)
            subprocess.run(["node", ROOT / "tests/dash.mjs", p], check=True)

    def test_sourcing(self):
        with TemporaryDirectory() as d:
            project = Path(d) / "effects"
            run("new", project, "blank")

            def source(*args, ok=True):
                command = [
                    sys.executable,
                    "-B",
                    ROOT / "scripts/sourcing.py",
                    project,
                    *args,
                ]
                r = subprocess.run(command, capture_output=True, text=True)
                self.assertEqual(r.returncode == 0, ok, r.stdout + r.stderr)
                return json.loads(r.stdout) if ok else None

            journal = project / "data/asset-search.json"
            original = read(journal)
            self.assertEqual(
                original["entries"]["sfx_click"]["decision"]["provider"], "opengameart"
            )
            source("audit")
            records_path = project / "data/assets.json"
            records = read(records_path)
            records_path.write_text(
                json.dumps({**records, "untracked": {"path": "prop.glb"}})
            )
            source("audit", ok=False)
            records_path.write_text(json.dumps(records))
            source("start", "clicks", "sfx", "click")
            source("reject", "clicks", "mixkit", "No license", ok=False)
            run("build", project, ok=False)
            seq = [
                "--source",
                "src/main.mjs",
                "--creator",
                "Author",
                "--license",
                "MIT",
                "--changes",
                "Generated pulse",
            ]
            source("fallback", "clicks", "No usable clip", *seq, ok=False)
            for provider in ("freesound", "mixkit", "opengameart", "kenney"):
                source("reject", "clicks", provider, "Test fixture without matching audio")
            source("fallback", "clicks", " ", *seq, ok=False)
            source("fallback", "clicks", "No usable clip", *seq)
            source("start", "board", "reference", "cool sky")
            source("fallback", "board", "Not allowed", *seq, ok=False)
            source(
                "select",
                "board",
                "pinterest",
                "--source",
                "https://example.org/ref?token=123",
                ok=False,
            )
            source("select", "board", "pinterest", "--source", "https://example.org/ref")
            source("start", "prop", "model", "palm")
            source(
                "select",
                "prop",
                "sketchfab",
                "--source",
                "https://example.org/model",
                "--creator",
                "Author",
                "--license",
                "CC0-1.0",
                "--changes",
                "Scale",
            )
            source("audit")
            run("build", project)
            dist = project / "dist/web"
            html = (dist / "index.html").read_text()
            self.assertIn("data:audio/ogg;base64,", html)
            self.assertIn("data:image/png;base64,", html)
            self.assertNotIn("https://example.org/ref", html)
            self.assertIn("Kenney", (dist / "CREDITS.txt").read_text())
            self.assertEqual(
                read(dist / "manifest.json")["assetSearch"]["entries"]["clicks"][
                    "decision"
                ]["method"],
                "web-audio",
            )
            invalid = read(journal)
            invalid["entries"]["clicks"]["attempts"].pop()
            journal.write_text(json.dumps(invalid))
            run("build", project, ok=False)
            journal.write_text(json.dumps(original))
            (project / "assets/sfx/click_001.ogg").write_bytes(b"bad")
            run("build", project, ok=False)

    def test_route(self):
        for query, topic in [
            ("menggerakkan kamera", "Kamera"),
            ("mengendarai mobil", "Kendaraan"),
            ("levels", "Level"),
            ("menyimpan", "Simpanan"),
            ("pencahayaan", "Lingkungan"),
        ]:
            self.assertIn(
                topic, [m["topic"] for m in json.loads(run("route", query))["routes"]]
            )
        self.assertIn("warning", json.loads(run("route", "xyzzy")))
        for r in read(ROOT / "catalog/routes.json"):
            for f in r["files"]:
                self.assertTrue((ROOT / f).is_file(), f)


if __name__ == "__main__":
    unittest.main(verbosity=2)
