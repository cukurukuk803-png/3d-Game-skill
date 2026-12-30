"""Run from the skill folder. Temporary projects are discarded after each case."""

from pathlib import Path
from tempfile import TemporaryDirectory
import json, os, shutil, subprocess, sys, unittest

ROOT = Path(__file__).resolve().parents[1]
CASES = {
    "horror": "game horor first person",
    "survival": "survival crafting",
    "fighting": "fighting 1v1",
    "visual-novel": "visual novel anime",
    "tower-defense": "tower defense",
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
    def setUp(self):
        # These regression projects must never use a developer's real download quota.
        from unittest.mock import patch
        clean = patch.dict(os.environ)
        clean.start()
        self.addCleanup(clean.stop)
        os.environ.pop("SKETCHFAB_API_TOKEN", None)

    def test_required_archives(self):
        from unittest.mock import patch
        sys.path.insert(0, str(ROOT / "scripts"))
        import sourcing
        with TemporaryDirectory() as d:
            parent = Path(d)
            (parent / "arunika-3d").mkdir()
            for name, _ in sourcing.PACKS.values():
                shutil.copyfile(ROOT.parent/name, parent/name)
            with patch.object(sourcing, "ROOT", parent/"arunika-3d"):
                for name, _ in sourcing.PACKS.values():
                    f = parent/name
                    f.rename(parent/"absent")
                    with self.assertRaisesRegex(ValueError, "Aset wajib hilang"):
                        list(sourcing.required(parent))
                    (parent/"absent").rename(f)
                f.write_bytes(b"corrupt")
                with self.assertRaisesRegex(ValueError, "rusak"):
                    list(sourcing.required(parent))

    def test_no_silent_substitution(self):
        with TemporaryDirectory() as d:
            p = Path(d)/"adventure"
            p.mkdir()
            run("new", p, "petualangan fantasi", "--preset", "rpg")
            graph = json.loads(subprocess.check_output([sys.executable,"-B",ROOT/"scripts/assets.py","audit",p]))
            self.assertEqual(len(graph["rpg"]["ual1"]["clips"]),43)
            self.assertEqual(len(graph["rpg"]["ual2"]["clips"]),43)
            self.assertEqual(graph["rpg"]["ui_button"]["creator"],"Kenney")
            data = read(p/"data/assets.json")
            self.assertEqual(read(p/"project.json")["uiPack"], "adventure")
            for pack in ("ual1", "ual2", "space", "adventure"):
                self.assertIn(b"CC0", (p/"licenses"/pack/"License.txt").read_bytes())
            for key in ("ual1","ual2","ui_button","ui_panel","vfx_slash"):
                f = p/data[key]["path"]
                f.rename(p/"removed")
                run("build", p, ok=False)
                (p/"removed").rename(f)
            for file, before, after in (
                ("data/config.mjs", '"rig": true', '"rig": false'),
                ("data/config.mjs", 'Idle_Loop', 'Bogus_Loop'),
                ("src/rendering.mjs", 'scene.add(hero.root)', 'scene.add(new T.Mesh(new T.BoxGeometry()))'),
                ("src/rendering.mjs", 'animation.step(p, dt)', 'animation.step({...p,hit:0,cool:0,vx:0,vz:0},dt)'),
                ("index.html", '</style>', 'button{background:none!important}</style>'),
            ):
                with self.subTest(mutation=after):
                    f = p/file
                    clean = f.read_text()
                    self.assertIn(before, clean)
                    f.write_text(clean.replace(before, after))
                    run("build",p,ok=False)
                    self.assertFalse((p/"dist/web").exists())
                    f.write_text(clean)

    def test_themes_and_exemptions(self):
        with TemporaryDirectory() as d:
            for kind, phrase, theme, exempt in [
                ("rpg", "RPG sci-fi antariksa", "space", False),
                ("shooter", "shooter fantasi", "adventure", False),
                ("racing", "balap", "space", True),
                ("blank", "permainan kartu", "adventure", True),
            ]:
                p = Path(d)/kind
                run("new",p,phrase,*([] if kind=="blank" else ["--preset",kind]))
                info=read(p/"project.json")
                assets=read(p/"data/assets.json")
                self.assertEqual(bool(info["exemption"]),exempt)
                self.assertEqual("ual2" in assets,not exempt)
                self.assertTrue((p/"assets/ual/UAL2_Standard.glb").exists())
                self.assertIn("/"+theme+"/",assets["ui_button"]["path"])
                if kind == "blank":
                    run("build",p)
                    self.assertTrue(read(p/"dist/web/manifest.json")["exemption"])

    def test_sketchfab_credential_boundary(self):
        from unittest.mock import patch
        import contextlib, io, secrets
        sys.path.insert(0, str(ROOT/"scripts"))
        import arunika, sourcing
        credential = secrets.token_hex(24)
        for destination in ("https://media.sketchfab.com/file.glb", "https://api.sketchfab.com.example.org/v3/"):
            with self.assertRaisesRegex(ValueError, "Kredensial hanya"):
                sourcing.sketchfab_get(destination, credential)
        requests = []
        def response(url, token=None):
            requests.append(url)
            if url.startswith("https://api.sketchfab.com/"):
                self.assertTrue(token == credential)
                if "/search?" in url:
                    uid = ("a" if "tree" in url else "b") * 32
                    # /search returns a short license and can rank oversized scenes first.
                    name = "Low poly tree" if "tree" in url else "Low poly rock"
                    candidate = dict(uid=uid, isDownloadable=True, name=name,
                        archives={"glb":{"size":40000}}, animationCount=0,
                        license={"uid":"e"*32, "label":"CC Attribution" if "tree" in url else "CC0 Public Domain"})
                    return {"results":[
                        dict(candidate, uid="c"*32, archives={"glb":{"size":54000000}}),
                        dict(candidate, uid="d"*32, animationCount=1),
                        dict(candidate, uid="f"*32, archives={"glb":{"size":2000}}, name=name+" Pack"),
                        candidate]}
                if url.endswith("/download"):
                    return {"glb":{"url":"https://media.sketchfab.com/"+url.split("/")[-2]}}
                uid = url.split("/")[-1]
                self.assertIn(uid, ["a"*32, "b"*32])
                license_info = ({"slug":"by","url":"http://creativecommons.org/licenses/by/4.0/"}
                                if uid.startswith("a") else
                                {"slug":"cc0","url":"https://creativecommons.org/publicdomain/zero/1.0/"})
                return dict(uid=uid, isDownloadable=True, animationCount=0, name="Model",
                            user={"displayName":"Fixture"}, license=license_info)
            self.assertIsNone(token)
            return (ROOT/"teluk-bara/assets/models"/("kelapa.glb" if url.endswith("a") else "bangku.glb")).read_bytes()
        with TemporaryDirectory() as d:
            dest = Path(d)/"scene"
            output = io.StringIO()
            with patch.dict(os.environ, SKETCHFAB_API_TOKEN=credential), patch.object(sys,"argv",
                ["arunika.py","new",str(dest),"balap","--mode","prototype"]), contextlib.redirect_stdout(output), contextlib.redirect_stderr(output):
                with patch.object(sourcing,"sketchfab_get",side_effect=ValueError(credential)):
                    with self.assertRaisesRegex(ValueError,"Sketchfab gagal") as error:
                        arunika.main()
                    self.assertNotIn(credential, str(error.exception))
                    self.assertFalse(dest.exists())
                with patch.object(sourcing,"sketchfab_get",side_effect=response):
                    arunika.main()
            self.assertTrue(credential not in output.getvalue() and all(credential not in url for url in requests))
            self.assertEqual(len(requests),8)
            assets = read(dest/"data/assets.json")
            self.assertEqual(assets["environment"]["license"], "CC BY 4.0")
            self.assertEqual(assets["prop"]["license"], "CC0-1.0")
            self.assertEqual(read(dest/"project.json")["mode"],"production")
            run("build",dest,"--mode","prototype",ok=False)
            run("build",dest)
            for file in dest.rglob("*"):
                if file.is_file():
                    self.assertTrue(credential.encode() not in file.read_bytes(),file)
            (dest/"assets/sketchfab/prop.glb").unlink()
            run("build",dest,ok=False)

    def test_sketchfab_rejects_ineligible_details(self):
        from unittest.mock import patch
        sys.path.insert(0, str(ROOT/"scripts"))
        import sourcing
        uid = "a" * 32
        hit = dict(uid=uid, name="Low Poly Tree", isDownloadable=True,
                   license={"label":"CC Attribution"}, archives={"glb":{"size":1024}})
        by = dict(slug="by",url="https://creativecommons.org/licenses/by/4.0/")
        detail = dict(hit, license=by, user={"displayName":"Fixture"})
        with TemporaryDirectory() as d:
            p = Path(d)
            (p/"data").mkdir()
            sourcing.save(sourcing.journal_path(p), sourcing.empty())
            for change in (dict(license={"slug":"by-nc"}), dict(license={"label":"CC Attribution"}),
                           dict(license=dict(by,url="https://creativecommons.org/licenses/by/3.0/")),
                           dict(uid="b"*32), dict(isDownloadable=False), dict(animationCount=2)):
                with self.subTest(change=change), patch.object(sourcing, "sketchfab_get",
                        side_effect=[{"results":[hit]}, dict(detail, **change)]) as get:
                    with self.assertRaisesRegex(ValueError, "Sketchfab gagal"):
                        sourcing.install_sketchfab(p, {"preset":"rpg"}, {}, "dummy")
                    self.assertEqual(get.call_count, 2)
                    self.assertEqual(get.call_args.args[0], "https://api.sketchfab.com/v3/models/"+uid)
                    self.assertFalse((p/"assets").exists())

    def test_sketchfab_candidates(self):
        sys.path.insert(0, str(ROOT/"scripts"))
        import sourcing
        def model(letter, size, name="Low Poly Tree"):
            return dict(uid=letter*32, isDownloadable=True, name=name, archives={"glb":{"size":size}})
        matches = [model("a", 54_000_000), model("b", 2500), model("c", 2000, "Low Poly Tree Pack"),
                   model("d", 2100, "Low_Poly_Tree"), dict(model("e", 400), archives={"source":{}}),
                   dict(model("f", 300), animationCount=2)]
        self.assertEqual(sourcing.sketchfab_candidates(matches, "low poly tree"),
                         ["d"*32, "b"*32, "c"*32])

    def test_planner(self):
        for idea, expected in [
            ("game petualangan", "rpg"),
            ("game tanpa tembak menembak, santai", "blank"),
            ("game tembak tanpa darah", "shooter"),
            ("jangan bikin yang ada tembaknya", "blank"),
            ("tanpa ada tembak-tembakan tapi balap", "racing"),
            ("puzzle bukan shooter", "puzzle"),
            ("game without racing", "blank"),
            ("NO RPG", "blank"),
            ("jangan balapan, lompat", "platformer"),
            ("balap tanpa lompat", "racing"),
            ("tanpa teka-teki, rpg", "rpg"),
            ("game realistis 3d", "blank"),
            ("racing anime", "racing"),
            ("game horor first person", "horror"),
            ("visual novel anime", "visual-novel"),
            ("game balap lompat", "racing"),
            ("rpg tembak tembakan", "rpg"),
        ]:
            with self.subTest(idea=idea):
                plan = json.loads(run("plan", idea))
                self.assertEqual(plan["preset"], expected)
                self.assertTrue(plan["reason"])
                self.assertEqual(plan["design"]["title"], read(ROOT / "templates" / expected / "preset.json")["title"])
        self.assertEqual(plan["secondary"], ["shooter"])
        self.assertEqual(json.loads(run("plan", "balap lompat"))["secondary"], ["platformer"])
        self.assertTrue(json.loads(run("plan", "rpg racing"))["questions"])
        self.assertEqual(json.loads(run("plan", "rpg racing", "--preset", "rpg"))["questions"], [])
        answered = json.loads(run("plan", "rpg racing", "--answer", "racing"))
        self.assertEqual((answered["preset"], answered["questions"]), ("racing", []))
        self.assertEqual(json.loads(run("plan", "game realistis 3d"))["style"], "semi-realistic")
        self.assertEqual(json.loads(run("plan", "racing anime"))["style"], "anime-cel")

    def test_clarification(self):
        for idea in ["", "buatin game", "realistis pixel", "balap offline multiplayer online"]:
            questions = json.loads(run("plan", idea))["questions"]
            self.assertTrue(1 <= len(questions) <= 3)
            self.assertTrue(all("terserah" in q for q in questions))
        for idea in ["game balap low poly, kamera belakang, buat HP, 3 lap", "game horor anime first person di hp"]:
            self.assertEqual(json.loads(run("plan", idea))["questions"], [])
        with TemporaryDirectory() as d:
            p = Path(d) / "answer"
            run("new", p, "buatin game", ok=False)
            run("new", p, "balap realistis pixel", ok=False)
            self.assertFalse(p.exists())
            run("new", p, "buatin game", "--answer", "balap low poly kamera belakang di HP 3 lap")
            run("note", p, "tes")
            self.assertIn("di HP 3 lap", (p / "PROJECT_MEMORY.md").read_text())
            run("new", p.parent / "defaults", "terserah")
            self.assertIn("default", (p.parent / "defaults/PROJECT_MEMORY.md").read_text())

    def test_editor_validation(self):
        with TemporaryDirectory() as d:
            path = Path(d) / "level.json"
            for level in [
                {"preset": "blank", "beacons": [[9, 0]], "spawn": [0, 0]},
                {"preset": "visual-novel", "dialogue": [
                    {"text": "Loop", "choices": [["A", 0], ["B", "win"]]}]},
            ]:
                path.write_text(json.dumps(level))
                run("new", Path(d) / "bad", level["preset"], "--level", path, ok=False)

    def test_styles(self):
        with TemporaryDirectory() as d:
            materials = set()
            for style in ("low-poly", "anime-cel", "semi-realistic"):
                p = Path(d) / style
                run("new", p, "rpg sekolah sihir", "--preset", "rpg", "--style", style,
                    "--camera", "third", "--mood", "ceria")
                run("build", p)
                cfg = json.loads((p / "data/config.mjs").read_text().split("=", 1)[1])
                self.assertEqual(cfg["camera"], "third")
                self.assertEqual(cfg["hour"], 10)
                materials.add(cfg["visual"]["material"])
            self.assertEqual(materials, {"flat", "toon", "standard"})

    def test_prototype(self):
        with TemporaryDirectory() as d:
            p = Path(d) / "proto"
            run("new", p, "blank", "--mode", "prototype")
            (p / "data/asset-search.json").unlink()
            f = p / "data/assets.json"
            f.write_text(json.dumps({**read(f), "house": {"placeholder": True}}))
            run("build", p)
            self.assertTrue((p / "dist/web-prototype/index.html").is_file())
            run("build", p, "--mode", "production", ok=False)

    def test_credits(self):
        with TemporaryDirectory() as d:
            p = Path(d) / "credit"
            run("new", p, "blank")
            models = ROOT / "teluk-bara/assets/models"
            tree = next(r for r in read(models / "catalog.json") if r["file"] == "kelapa.glb")
            credit = ["--creator", tree["creator"], "--license", tree["license"],
                      "--source", tree["url"], "--changes", "Berkas asli & skala runtime"]
            def tool(script, *args):
                subprocess.run([sys.executable, "-B", ROOT / "scripts" / script, *args],
                               capture_output=True, check=True)
            tool("sourcing.py", p, "start", "kelapa", "model", "Coconut Tree")
            tool("sourcing.py", p, "select", "kelapa", "sketchfab", *credit)
            tool("assets.py", "import", p, models / tree["file"], "--id", "kelapa",
                 "--scene", "blank", *credit)
            f = p / "data/assets.json"
            records = read(f)
            run("build", p)
            panel = (p / "dist/web/index.html").read_text().split('id="credits">')[1].split("</details>")[0]
            for field in ["title", "creator", "license", "url"]:
                self.assertIn(tree[field], panel)
            self.assertIn("Berkas asli &amp; skala runtime", panel)
            self.assertIn("creativecommons.org/licenses/by/4.0/", panel)
            index = p / "index.html"
            original = index.read_text()
            index.write_text(original.replace('<div id="settings"></div>', ""))
            run("build", p, ok=False)
            index.write_text(original)
            records["kelapa"]["changes"] = " "
            f.write_text(json.dumps(records))
            run("build", p, ok=False)

    def test_projects(self):
        with TemporaryDirectory() as d:
            ids = set()
            for kind, idea in CASES.items():
                with self.subTest(kind=kind):
                    plan = json.loads(run("plan", idea))
                    self.assertEqual(plan["preset"], kind)
                    self.assertEqual(bool(plan["warning"]), kind == "blank")
                    p = Path(d) / kind
                    flags = ["--defaults"] if kind == "blank" else []
                    run("new", p, idea + ' berjudul "Delta"', *flags)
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
            run("build", project, ok=False)  # selected model was never installed
            doc = read(journal)
            doc["entries"].pop("prop")
            journal.write_text(json.dumps(doc))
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
