"""Pengelola proyek Arunika. Hanya pustaka standar Python 3.9+."""

from pathlib import Path
import argparse, datetime, uuid, hashlib, json, re, shutil, sys, tempfile, os

ROOT = Path(__file__).resolve().parents[1]
PRESETS = ("rpg", "platformer", "open-world", "blank", "racing", "shooter", "puzzle")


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


def words(idea):
    return re.findall(r"[a-z0-9]+", idea.casefold())


def infer(idea):
    t = " ".join(words(idea))
    for preset, pattern in [
        ("racing", r"balap(?:an)?|racing|race|drifting|drift|sirkuit|adu cepat"),
        (
            "shooter",
            r"(?:ber|me|pe)?(?:nembak|tembak)(?:an)?|shooter|shooting|fps|tps|shoot em up",
        ),
        ("puzzle", r"teka teki|tekateki|puzzles?|logika|sokoban|riddle|susun kotak"),
        (
            "platformer",
            r"(?:me)?lompat(?:an)?|platform(?:er|ing)?|parkour|runner|jump(?:ing)?",
        ),
        (
            "open-world",
            r"open ?world|dunia terbuka|(?:men)?jelajah(?:i|an)?|eksplorasi|exploration|streaming|kota bebas",
        ),
        (
            "rpg",
            r"rpg|role playing|bermain peran|bermain peranan|quest|dungeon|naik level|bertarung|fantasi|petualangan pedang",
        ),
    ]:
        if re.search(r"\b(?:" + pattern + r")\b", t):
            return preset
    return "blank"


def modules(idea, limit=4):
    q = set(words(idea))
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
        return 2 * len(q & terms) + len((stems - q) & terms)

    return sorted(filter(score, routes), key=lambda r: -score(r))[:limit]


def brief(idea, kind, name=None):
    cfg = load(ROOT / "templates" / kind / "preset.json")
    match = re.search(
        r"""(?i)\b(?:berjudul|judul(?:nya)?|called|titled|named|bernama)\s*[:=]?\s*["“]?([^"”.,;]+?)(?=["”.,;]|\s+(?:dengan|with|selama|\d+)\b|$)|["“]([^"”]+)["”]""",
        idea,
    )
    title = name or (next(v for v in match.groups() if v) if match else None)
    if not title and idea and idea.casefold() != kind:
        title = idea[:60].strip().capitalize()
    cfg["title"] = text(title or cfg["title"])[:60]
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


def plan(idea, kind, target):
    cfg = brief(idea, kind)
    rows = [
        (
            "Desainer",
            "Tetapkan tujuan dan kondisi kalah. " + cfg["goal"] + " " + cfg["designer"],
        ),
        ("Programmer", "Hubungkan gerak, kamera dan aksi utama di src/gameplay.mjs."),
        ("Technical artist", cfg["artist"] + " Catat asal aset."),
    ]
    for r in modules(idea, 8):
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
    if kind in ("rpg", "platformer"):
        names.append("sfx_ouch")
    if kind in ("rpg", "shooter"):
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


def create(p, idea, kind, target, name, app_id):
    if p.exists():
        raise ValueError("Folder sudah ada. Lanjutkan lewat route, add, note atau done.")
    p.parent.mkdir(parents=True, exist_ok=True)
    cfg = brief(idea, kind, name)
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
            "assets/rigs/Knight.glb",
            "licenses/KayKit-Adventures.txt",
            "licenses/npm/three-0.180.0-LICENSE.txt",
            "licenses/npm/three-pathfinding-1.3.0-LICENSE.txt",
            "AGENTS.md",
            "LICENSE",
            "VERSION",
        ]:
            if path.endswith(".glb") and not cfg["rig"]:
                continue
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
        if cfg["rig"]:
            src = next(
                r for r in load(ROOT / "catalog/assets.json") if r["name"] == "Knight"
            )
            assets["knight"] = {
                "path": src["path"],
                "creator": "Kay Lousberg",
                "source": src["url"],
                "license": "CC0-1.0",
                "changes": "Skala dan animasi di runtime",
                "sha256": sha(d / src["path"]),
                "scenes": [kind],
            }
        install_effects(d, kind, cfg["rig"], cfg, assets)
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
            assetPolicy=1,
            goal=cfg["goal"],
            projectId=project_id,
            title=title,
            idea=idea,
            preset=kind,
            target=target,
            notes=[
                "Template awal siap. Sesuaikan isi dengan brief dan pertahankan kontrak modul."
            ],
            tasks=plan(idea, kind, target),
        )
        record(d, state)
        docs(d)
        d.rename(p)
    print(p)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    sub = cli.add_subparsers(dest="cmd", required=True)
    for key in ("plan", "new"):
        c = sub.add_parser(key)
        if key == "new":
            c.add_argument("project", type=Path)
            c.add_argument("--name")
            c.add_argument("--app-id")
        c.add_argument("idea")
        c.add_argument("--preset", choices=PRESETS)
        c.add_argument("--target", choices=["web", "android", "desktop"], default="web")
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
                "--mode", choices=["development", "production"], default="production"
            )
    a = cli.parse_args()
    if a.cmd in ("plan", "new"):
        idea = text(a.idea)
        kind = a.preset or infer(idea)
        warning = None
        if not a.preset and kind == "blank" and idea.casefold() not in ("blank", "kosong"):
            warning = "Genre tidak dikenali. Menggunakan blank. Pilih --preset untuk menentukan mekanik."
            print(warning, file=sys.stderr)
        if a.cmd == "plan":
            print(
                dump(
                    dict(
                        idea=idea,
                        warning=warning,
                        design=brief(idea, kind),
                        preset=kind,
                        target=a.target,
                        tasks=plan(idea, kind, a.target),
                    )
                )
            )
            return
        return create(a.project.resolve(), idea, kind, a.target, a.name, a.app_id)
    if a.cmd == "route":
        context = modules(a.query, max(1, min(8, a.limit)))
        result = {
            "readFirst": ["PROJECT_MEMORY.md", "TASKS.md", "NOTES.md", "ARCHITECTURE.md"]
            if a.project
            else ["SKILL.md", "workflows/create-game.md"],
            "routes": context
            or [{"files": ["workflows/add-feature.md", "ARCHITECTURE.md"]}],
        }
        if not context:
            result["warning"] = (
                "Tidak ada modul yang cocok. Coba kata lain atau buka alur tambah fitur."
            )
        if a.project:
            d = load(a.project / "project.json")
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

        return build(p, a.target or state["target"], a.mode, ROOT)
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
