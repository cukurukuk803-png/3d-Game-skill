"""Pengelola proyek Arunika. Build memerlukan Playwright dan Chromium."""

from pathlib import Path
import argparse, datetime, uuid, hashlib, json, re, shutil, sys, tempfile, os

if __package__:
    from . import studio
    from .clarify import GENRES, STYLES, CAMERAS, analyze, positive
else:
    import studio
    from clarify import GENRES, STYLES, CAMERAS, analyze, positive

ROOT = Path(__file__).resolve().parents[1]
PRESETS = tuple(GENRES)


def read(p):
    return p.read_text(encoding="utf-8")


def load(p):
    return json.loads(read(p))


def dump(x):
    return json.dumps(x, ensure_ascii=False, indent=2) + "\n"


def save(f, s):
    f.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(
        "w", encoding="utf-8", dir=f.parent, delete=False
    ) as tmp:
        tmp.write(s)
    os.replace(tmp.name, f)


def local(base, rel):
    p = (base / rel).resolve()
    if base.resolve() not in p.parents:
        raise ValueError("Jalur di luar proyek")
    return p


def text(s):
    return " ".join(s.split())[:1200]


def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def infer(idea):
    return analyze(idea)["preset"]


def modules(idea, limit=4):
    tokens, intent = studio.route_terms(idea)
    q = set(tokens)
    stems = set()
    for w in q:
        for prefix in (
            "",
            "di",
            "ke",
            "ber",
            "ter",
            "me",
            "mem",
            "men",
            "meng",
            "peng",
            "pem",
            "pen",
            "per",
        ):
            if not w.startswith(prefix):
                continue
            root = w[len(prefix) :]
            for suffix in ("", "kan", "i", "nya", "an", "lah", "s", "ing", "ed"):
                if not root.endswith(suffix):
                    continue
                v = root[: -len(suffix)] if suffix else root
                if len(v) >= 3:
                    stems.add(v)
                    if prefix in ("pen", "men") and v.startswith("y"):
                        stems.add("s" + v[1:])
                    if prefix in ("pen", "men"):
                        stems.add("t" + v)
                    if prefix in ("pem", "mem"):
                        stems.add("p" + v)
    routes = load(ROOT / "catalog/routes.json")

    def score(r):
        terms = set(r["terms"])
        # Specific problems outrank general topics such as character or camera.
        priority = 0
        if intent in terms:
            priority = 3
        elif intent and "bug" in terms and q & terms:
            priority = 2
        elif q & terms & {"ponsel", "nyawa"}:
            priority = 1
        return priority, 2 * len(q & terms) + len((stems - q) & terms)

    ranked = sorted(((score(r), r) for r in routes), key=lambda pair: pair[0], reverse=True)
    return [r for rank, r in ranked if any(rank)][:limit]


def brief(idea, kind, name=None):
    cfg = load(ROOT / "templates" / kind / "preset.json")
    match = re.search(
        r"""(?i)\b(?:berjudul|judul(?:nya)?|called|titled|named|bernama)\s*[:=]?\s*["“]?([^"”.,;]+?)(?=["”.,;]|\s+(?:dengan|with|selama|\d+)\b|$)|["“]([^"”]+)["”]""",
        idea,
    )
    title = name or (next(v for v in match.groups() if v) if match else None)
    title = text(title or "") or cfg["title"]
    if len(title) > 60:
        title = title[:61].rsplit(" ", 1)[0] if " " in title[:61] else cfg["title"]
    cfg["title"] = title
    for key, unit in [
        ("laps", "lap(?:s)?|putaran"),
        ("seconds", "detik|seconds?|sekon"),
        ("lives", "nyawa|lives"),
        ("ammo", "peluru|shots?"),
        ("mistakes", "kesalahan|mistakes?"),
    ]:
        m = re.search(r"\b(\d{1,3})\s*(?:" + unit + r")\b", idea, re.I)
        if key in cfg and m:
            cfg[key] = max(1, min(999, int(m[1])))
    if "laps" in cfg:
        cfg["goal"] = cfg["goal"].replace("{laps}", str(cfg["laps"]))
    for key, label in [
        ("seconds", "detik"),
        ("ammo", "peluru"),
        ("lives", "nyawa"),
        ("mistakes", "kesempatan"),
    ]:
        if key in cfg:
            cfg["goal"] += " " + str(cfg[key]) + " " + label + "."
    return cfg


def plan(idea, kind, target, secondary=()):
    cfg = brief(idea, kind)
    rows = [
        (
            "Desainer",
            "Tetapkan tujuan dan kondisi kalah. " + cfg["goal"] + " " + cfg["designer"],
        ),
        ("Programmer", "Hubungkan gerak, kamera dan aksi utama di src/gameplay.mjs."),
        ("Technical artist", cfg["artist"] + " Catat asal aset."),
    ]
    for extra in secondary:
        rows.append(("Programmer", f"Integrasikan mekanik tambahan {extra} ke {kind} dan uji bersama tujuan utama."))
    for r in modules(positive(idea), 8):
        rows.append((r["owner"], r["deliverable"]))
    rows.extend(
        [
            ("Integrator", "Simpan progres dan lanjutkan dari sesi sebelumnya."),
            (
                "Integrator",
                "Kemas build " + target + " bersama kredit dan konfigurasi produksi.",
            ),
        ]
    )
    return [
        dict(
            id="T%02d" % (i + 1),
            role=a,
            task=b,
            status="todo",
            phase=(
                "Prototipe" if i < 3 else "Integrasi" if i < len(rows) - 2 else "Distribusi"
            ),
        )
        for i, (a, b) in enumerate(rows)
    ]


def record(project, state):
    d = project / "project.json"
    if d.exists():
        save(project / "project.previous.json", read(d))
    save(d, dump(state))
    tasks = state["tasks"]
    todo = next(
        (t["id"] + " " + t["task"] for t in tasks if t["status"] != "done"),
        "Semua tugas saat ini selesai",
    )
    memo = [
        "# " + state["title"],
        "",
        state["idea"],
        "",
        "## Keputusan teknis",
        "",
        "Three.js 0.180.0 · "
        + state["preset"]
        + " · "
        + state["target"]
        + " · skema proyek "
        + str(state["version"]),
        "",
    ]
    memo.extend("- " + e for e in state["notes"])
    memo += ["", "## Selesai", ""] + [
        "- " + t["id"] + " " + t["task"] + " — " + t.get("result", "")
        for t in tasks
        if t["status"] == "done"
    ]
    memo += [
        "",
        "## Berikutnya",
        "",
        todo,
        "",
        "Catat keputusan permanen melalui perintah note. Catatan manual aman di NOTES.md.",
    ]
    save(project / "PROJECT_MEMORY.md", "\n".join(memo) + "\n")
    lines = ["# Tugas proyek", ""]
    for phase in dict.fromkeys(t["phase"] for t in tasks):
        lines += ["## " + phase, ""]
        for t in tasks:
            if t["phase"] == phase:
                lines += [
                    "- ["
                    + ("x" if t["status"] == "done" else " ")
                    + "] "
                    + t["id"]
                    + " · "
                    + t["role"]
                    + " · "
                    + t["task"]
                ]
        lines += [""]
    save(project / "TASKS.md", "\n".join(lines))


def docs(p):
    rows = [
        "# Arsitektur proyek",
        "",
        "Diperbarui dengan perintah docs. Tulis alasan keputusan di NOTES.md.",
        "",
        "## Alur scene",
        "",
        "Muat aset → bermain ↔ jeda → hasil → lanjut atau ulang.",
        load(p / "project.json").get("goal", "Lihat data/config.mjs."),
        "Input dibaca per frame. Simulasi berjalan dalam langkah 1/60 detik. Renderer memproyeksikan state dan tidak menentukan hadiah.",
        "",
        "## Modul dan API publik",
        "",
    ]
    for folder in ("src", "systems", "engine", "game", "pipelines", "data", "platforms"):
        for f in sorted((p / folder).rglob("*.mjs")):
            s = read(local(p, f))
            api = re.findall(
                r"^export\s+(?:async )?(?:function|class|const|let)\s+(\w+)", s, re.M
            )
            links = re.findall(r"""\bfrom\s*["']([^'"]+)["']""", s)
            rows.extend(
                [
                    "### " + f.relative_to(p).as_posix(),
                    "",
                    "Ekspor · " + (", ".join(api) or "titik masuk atau ekspor ulang"),
                    "",
                    "Impor · " + (", ".join(links) or "mandiri"),
                    "",
                ]
            )
    save(p / "ARCHITECTURE.md", "\n".join(rows) + "\n")


def install_effects(d, kind, rig, cfg, assets):
    from sourcing import empty, check

    library = load(ROOT / "catalog/effects.json")
    names = ["sfx_click", "sfx_light", "vfx_slash"]
    if rig:
        names.extend(["sfx_foot", "sfx_foot_alt"])
    if kind in ("rpg", "platformer", "fighting"):
        names.append("sfx_ouch")
    if kind in ("rpg", "shooter", "fighting"):
        names.append("sfx_swing")
    if kind == "rpg":
        names.append("sfx_defeat")
    if kind == "puzzle":
        names.append("sfx_wrong")
    cfg["effects"] = {}
    journal = empty()
    # Provenance of the kit's curated packs. Creating projects performs no network requests.
    for name in names:
        item = library[name]
        src = ROOT / item["path"]
        if sha(src) != item["sha256"]:
            raise ValueError("Hash efek berubah " + name)
        dest = d / item["path"]
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dest)
        license_path = "licenses/Kenney-" + item["pack"] + ".txt"
        shutil.copy2(ROOT / license_path, d / license_path)
        cfg["effects"][name] = item["path"]
        assets[name] = {**item, "scenes": [kind]}
        if item["kind"] == "sfx":
            query = "footstep impact click"
            reasons = [
                (
                    "freesound",
                    "Pencarian paket menghasilkan kompilasi yang belum terpisah dan loop yang tidak cocok.",
                ),
                ("mixkit", "Efek tersedia tetapi standaloneRedistribution bernilai false."),
            ]
        else:
            query = "particle pack"
            reasons = [
                ("kenney", "Halaman Kenney Particle Pack mengembalikan HTTP 403."),
                (
                    "mixkit",
                    "Adapter Mixkit hanya mendukung SFX. Perlu sprite PNG dengan izin distribusi file asli.",
                ),
            ]
        row = dict(
            kind=item["kind"],
            query=query,
            attempts=[dict(provider=a, reason=b, date="2026-12-28") for a, b in reasons],
        )
        row["decision"] = dict(
            mode="selected",
            provider="opengameart",
            date="2026-12-28",
            **{k: item[k] for k in ["creator", "license", "changes", "source"]},
        )
        journal["entries"][name] = row
    save(d / "data/asset-search.json", dump(check(journal, assets, True)))


def level_data(path, kind):
    """Import only editable fields. Never accept runtime paths or code."""
    if not path:
        return {}
    if path.stat().st_size > 128000:
        raise ValueError("Data level terlalu besar")
    data = load(path)
    if not isinstance(data, dict) or data.get("preset") != kind:
        raise ValueError("Preset level tidak cocok")
    if kind == "blank":
        points = data.get("beacons")
        if not isinstance(points, list) or not 1 <= len(points) <= 20:
            raise ValueError("Pilih 1–20 tujuan")
        spawn = data.get("spawn")
        for point in [spawn, *points]:
            if not isinstance(point, list) or len(point) != 2 or not all(
                type(v) is int and -8 <= v <= 8 for v in point
            ):
                raise ValueError("Koordinat di luar arena")
        return dict(spawn=spawn, beacons=points)
    if kind != "visual-novel":
        raise ValueError("Editor mendukung blank dan visual-novel")
    pages = data.get("dialogue")
    if not isinstance(pages, list) or not 1 <= len(pages) <= 64:
        raise ValueError("Pilih 1–64 halaman")
    reachable, endings = {0}, set()
    for i, row in enumerate(pages):
        if not isinstance(row, dict) or set(row) != {"text", "choices"}:
            raise ValueError("Halaman tidak sah")
        choices = row["choices"]
        if not isinstance(row["text"], str) or not row["text"].strip() or not (
            isinstance(choices, list) and len(choices) == 2
        ):
            raise ValueError("Lengkapi dialog dan dua pilihan")
        for choice in choices:
            if not isinstance(choice, list) or len(choice) != 2:
                raise ValueError("Pilihan tidak sah")
            label, to = choice
            if not isinstance(label, str) or not label.strip():
                raise ValueError("Label kosong")
            if to in ("win", "lost"):
                if i in reachable:
                    endings.add(to)
            elif type(to) is int and i < to < len(pages):
                if i in reachable:
                    reachable.add(to)
            else:
                raise ValueError("Cabang harus maju atau berakhir")
    if len(reachable) != len(pages) or len(endings) != 2:
        raise ValueError("Semua halaman dan kedua akhir harus terjangkau")
    return dict(dialogue=pages)


def create(p, idea, kind, target, app_id, analysis, decisions, mode, cfg):
    if p.exists() and (not p.is_dir() or p.is_symlink() or any(p.iterdir())):
        raise ValueError("Folder sudah ada. Lanjutkan lewat route, add, note atau done.")
    p.parent.mkdir(parents=True, exist_ok=True)
    title = cfg["title"]
    project_id = uuid.uuid4().hex
    app_id = app_id or "id.arunika.g" + project_id
    if (
        not re.fullmatch(r"[a-zA-Z][a-zA-Z0-9_]*(?:\.[a-zA-Z][a-zA-Z0-9_]*)+", app_id)
        or app_id == "id.arunika.pijar"
    ):
        raise ValueError(
            "appId tidak sah atau dicadangkan. Pilih --app-id unik seperti id.studio.laut"
        )
    with tempfile.TemporaryDirectory(dir=p.parent) as tmp:
        d = Path(tmp) / "new"
        shutil.copytree(ROOT / "templates/base", d)
        shutil.copytree(ROOT / "templates" / kind / "src", d / "src", dirs_exist_ok=True)
        shutil.copytree(ROOT / "templates" / kind / "data", d / "data", dirs_exist_ok=True)
        for folder in [
            "data",
            "engine",
            "systems",
            "pipelines/terrain",
            "pipelines/characters",
            "pipelines/assets",
        ]:
            shutil.copytree(
                ROOT / folder,
                d / folder,
                dirs_exist_ok=True,
                ignore=shutil.ignore_patterns("__pycache__", "*.pyc"),
            )
        vendors = load(ROOT / "catalog/modules.json")
        used = {}
        for f in (
            "three",
            "GLTFLoader",
            "SkeletonUtils",
            "three-pathfinding",
            "CCDIKSolver",
            "EffectComposer",
            "RenderPass",
            "OutputPass",
            "UnrealBloomPass",
        ):
            file = f + ".mjs"
            if file not in vendors:
                raise ValueError("Modul tak terdaftar " + file)
            path = "vendor/" + file
            save(d / path, read(ROOT / path))
            used[path] = dict(source=vendors[file], sha256=sha(d / path))
        for path in [
            "platforms/web/runtime.mjs",
            "platforms/android/README.md",
            "platforms/desktop/README.md",
            "licenses/npm/three-0.180.0-LICENSE.txt",
            "licenses/npm/three-pathfinding-1.3.0-LICENSE.txt",
            "AGENTS.md",
            "LICENSE",
            "VERSION",
        ]:
            (d / path).parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(ROOT / path, d / path)
        deps = load(ROOT / "catalog/dependencies.json")
        save(
            d / "dependencies.lock.json",
            dump(
                dict(
                    modules=used,
                    packages={
                        k: v
                        for k, v in deps.items()
                        if k.startswith(("three@", "three-pathfinding@"))
                    },
                )
            ),
        )
        cfg.update(title=title, preset=kind, target=target, projectId=project_id)
        save(
            d / "README.md",
            read(d / "README.md").replace("<!-- objective -->", cfg["goal"]),
        )

        assets = {}
        from sourcing import install_required, install_sketchfab
        install_required(d, cfg, assets)
        install_effects(d, kind, cfg["rig"], cfg, assets)
        token = os.environ.get("SKETCHFAB_API_TOKEN")
        cfg["sketchfab"] = bool(token)
        if token:
            install_sketchfab(d, cfg, assets, token)
        save(d / "data/config.mjs", "export const config=" + dump(cfg))
        save(d / "data/assets.json", dump(assets))
        save(
            d / "build.json",
            dump(
                {
                    "development": {"profile": "high", "debug": True},
                    "production": {"profile": "auto", "debug": False},
                    "appId": app_id,
                }
            ),
        )
        save(d / "NOTES.md", "# Catatan manual\n")
        state = dict(
            version=2,
            assetPolicy=2,
            exemption=cfg["exemption"], uiPack=cfg["uiPack"], sketchfab=cfg["sketchfab"],
            goal=cfg["goal"],
            projectId=project_id,
            title=title,
            idea=idea,
            preset=kind,
            target=target,
            mode=mode,
            brief=analysis,
            notes=decisions + [
                "Template awal siap. Sesuaikan isi dengan brief dan pertahankan kontrak modul."
            ],
            tasks=plan(idea, kind, target, analysis["secondary"]),
        )
        record(d, state)
        docs(d)
        if p.exists():
            p.rmdir()  # empty destinations are supported on Windows too
        d.rename(p)
    print(p)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    sub = cli.add_subparsers(dest="cmd", required=True)
    for key in ("plan", "new"):
        c = sub.add_parser(key)
        if key == "new":
            c.add_argument("project", type=Path)
            c.add_argument("--app-id")
        c.add_argument("idea")
        c.add_argument("--name")
        c.add_argument("--level", type=Path)
        c.add_argument("--answer", action="append", default=[])
        c.add_argument("--defaults", action="store_true")
        c.add_argument("--style", choices=STYLES)
        c.add_argument("--camera", choices=CAMERAS)
        c.add_argument("--mood")
        c.add_argument("--mode", choices=["prototype", "production"], default="production")
        c.add_argument("--preset", choices=PRESETS)
        c.add_argument("--target", choices=["web", "android", "desktop"], default="web")
    c = sub.add_parser("skills", help="Cari skill studio berdasarkan nama dan deskripsi")
    c.add_argument("query")
    c.add_argument("--source", default="")
    c.add_argument("--limit", type=int, default=5)
    c = sub.add_parser("route")
    c.add_argument("query")
    c.add_argument("--project", type=Path)
    c.add_argument("--limit", type=int, default=3)
    for key in ("docs", "migrate", "note", "add", "done", "build"):
        c = sub.add_parser(key)
        c.add_argument("project", type=Path)
        if key == "done":
            c.add_argument("id")
        if key in ("note", "add", "done"):
            c.add_argument("message")
        if key == "build":
            c.add_argument("--target", choices=["web", "android", "desktop"])
            c.add_argument(
                "--mode", choices=["development", "production", "prototype"]
            )
    token = os.environ.get("SKETCHFAB_API_TOKEN")
    if token and any(token in arg for arg in sys.argv[1:]):
        sys.exit("Rahasia tidak boleh masuk argumen proyek.")
    a = cli.parse_args()
    if a.cmd == "new" and token:
        a.mode = "production"
    if a.cmd in ("plan", "new"):
        answer = text(" ".join(a.answer))
        idea = text(a.idea + " " + answer)
        result = analyze(idea, a.preset, a.style, a.camera, a.defaults or answer.casefold() == "gas", answer)
        kind = result["preset"]
        result["mood"] = text(a.mood or "") or None
        warning = None
        if not result["scores"] and not a.preset:
            warning = "Genre belum dikenali. Rekomendasi awal blank. Tentukan mekanik lewat --preset."
            print(warning, file=sys.stderr)
        level = level_data(a.level, kind)
        cfg = {**brief(idea, kind, a.name), **level}
        from sourcing import design
        cfg.update(design(kind, idea))
        for field in ("camera", "mood", "style"):
            if result.get(field):
                cfg[field] = result[field]
        if cfg.get("mood") in ("ceria", "cerah", "seram", "gelap", "senja"):
            cfg["hour"] = {"ceria": 10, "cerah": 12, "senja": 17}.get(cfg["mood"], 0)
        if cfg.get("style"):
            cfg["visual"] = load(ROOT / "styles" / (cfg["style"] + ".json"))
        decisions = [
            "Genre utama " + kind + ". Tambahan " + (", ".join(result["secondary"]) or "tidak ada") + ".",
            "Gaya " + (result["style"] or "bawaan") + ", kamera " + (result["camera"] or "bawaan") +
            ", suasana " + (result["mood"] or "sesuai preset") + ".",
            "Target " + a.target + ", mode " + a.mode + ". " + cfg["goal"],
        ]
        if cfg["exemption"]:
            decisions.append(cfg["exemption"])
        if answer:
            decisions.append("Jawaban pengguna — " + answer)
        if result["defaults"]:
            decisions.append("Pilihan yang belum ditentukan mengikuti default di atas.")
            print("Asumsi — " + " ".join(decisions), file=sys.stderr)
        if a.cmd == "plan":
            print(dump(dict(idea=idea, warning=warning, design=cfg, target=a.target,
                            decisions=decisions, skills=studio.route(idea, None, 3)[1], **result,
                            tasks=plan(idea, kind, a.target, result["secondary"]))))
            return
        if result["questions"]:
            sys.exit("\n".join(result["questions"]) +
                     "\nPerjelas brief, pakai --answer, atau --defaults untuk menerima asumsi.")
        return create(a.project.resolve(), idea, kind, a.target, a.app_id,
                      result, decisions, a.mode, cfg)
    if a.cmd == "skills":
        print(dump(studio.search(a.query, max(1, min(50, a.limit)), a.source)))
        return
    if a.cmd == "route":
        limit = max(1, min(8, a.limit))
        engine, skills = studio.route(a.query, a.project, limit)
        context = modules(a.query, limit) if engine in (None, "arunika") else []
        result = {
            "readFirst": [studio.GUIDE, "SKILL.md"],
            "engine": engine,
            "skills": skills,
            "routes": context,
        }
        if not context and not skills:
            result["warning"] = "Tidak ada kecocokan. Coba skills dengan kata kunci lain."
            result["routes"] = [{"files": ["workflows/add-feature.md", "ARCHITECTURE.md"]}]
        if a.project and (a.project / "project.json").is_file() and engine in (None, "arunika"):
            d = load(a.project / "project.json")
            if not isinstance(d, dict) or not {"title", "notes", "tasks"} <= d.keys():
                print(dump(result))
                return
            result["readFirst"].extend(["PROJECT_MEMORY.md", "TASKS.md", "NOTES.md", "ARCHITECTURE.md"])
            result.update(
                title=d["title"],
                lastNotes=d["notes"][-3:],
                nextTask=next((t for t in d["tasks"] if t["status"] != "done"), None),
            )
        print(dump(result))
        return
    p = a.project.resolve()
    state = load(p / "project.json")
    if a.cmd == "migrate":
        if state.get("version") == 2:
            print("Skema 2 aktif")
            return
        if state.get("version") != 1:
            raise ValueError("Skema proyek tak dikenal")
        for k in ("preset", "idea", "title", "tasks"):
            if k not in state:
                raise ValueError("Metadata belum lengkap " + k)
        state.setdefault("target", "web")
        state.setdefault("notes", [])
        for i, t in enumerate(state["tasks"]):
            t.setdefault("id", "T%02d" % (i + 1))
            t.setdefault("phase", "Integrasi")
            t.setdefault("status", "todo")
            t.setdefault("role", "Integrator")
            if not t.get("task"):
                raise ValueError("Butuh task")
        state["version"] = 2
        with (p / "project.v1.backup.json").open("x", encoding="utf8") as f:
            f.write(read(p / "project.json"))
    elif state.get("version") != 2:
        raise ValueError("Periksa versi proyek sebelum mengubah data")
    elif a.cmd == "docs":
        return docs(p)
    elif a.cmd == "build":
        sys.path.insert(0, str(ROOT / "pipelines/packaging"))
        from package_game import build

        return build(p, a.target or state["target"], a.mode or state.get("mode", "production"), ROOT)
    elif a.cmd == "note":
        state["notes"].append(datetime.date.today().isoformat() + " · " + text(a.message))
    elif a.cmd == "add":
        n = len(state["tasks"]) + 1
        while any(t["id"] == "T%02d" % n for t in state["tasks"]):
            n += 1
        state["tasks"].append(
            dict(
                id="T%02d" % n,
                role="Integrator",
                phase="Lanjutan",
                task=text(a.message),
                status="todo",
            )
        )
    elif a.cmd == "done":
        t = next((x for x in state["tasks"] if x["id"] == a.id), None)
        if not t:
            raise ValueError("ID tugas tidak ditemukan")
        t.update(status="done", result=text(a.message))
    record(p, state)


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError, KeyError) as e:
        sys.exit(str(e))
