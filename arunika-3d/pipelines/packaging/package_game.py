"""Deterministic local ES module graph for Arunika templates, without npm."""

from pathlib import Path
from base64 import b64encode
import html as markup
import os
import hashlib, json, re, shutil, tempfile, sys


def digest(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def encode(b):
    return b64encode(b).decode("ascii")


def dump(d):
    return json.dumps(d, ensure_ascii=True).replace("<", r"\u003c")


def read(p):
    return p.read_text(encoding="utf-8")


def verify_runtime(file, cfg):
    """Exercise the actual bundled frame pipeline in an isolated software browser."""
    try:
        from playwright.sync_api import sync_playwright, Error
    except ImportError:
        raise ValueError("Build memerlukan Playwright Python dan Chromium untuk validasi runtime.") from None
    errors = []
    with sync_playwright() as pw:
        try:
            browser = pw.chromium.launch(
                executable_path=os.getenv("CHROMIUM") or shutil.which("chromium"),
                env={k:v for k,v in os.environ.items() if k != "SKETCHFAB_API_TOKEN"},
                args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
                      "--disable-dev-shm-usage", "--disable-background-networking"])
            page = browser.new_page(viewport={"width": 384, "height": 320}, has_touch=True,
                                    service_workers="block")
            page.set_default_timeout(45000)
            page.on("pageerror", lambda e: errors.append(str(e)[:160]))
            page.on("console", lambda msg: errors.append(msg.text[:160]) if msg.type == "error" else None)
            page.on("requestfailed", lambda request: errors.append("Permintaan aset gagal"))
            url = "http://localhost/arunika"
            page.route("**/*", lambda route: route.fulfill(path=file, content_type="text/html;charset=utf-8")
                       if route.request.url == url else route.abort())
            page.add_init_script("addEventListener('arunika:ready', e => window.probe=e.detail)")
            page.goto(url)
            page.wait_for_function("window.probe || document.querySelector('main').dataset.mode==='failed'")
            if page.locator("main").get_attribute("data-mode") != "start":
                raise ValueError("Validasi layar mulai: " + page.locator("#loadingText").inner_text()[:160])
            page.locator("#start").tap()
            page.wait_for_function("document.querySelector('main').dataset.mode==='play'")
            page.evaluate("""expected => {
              const {graphics:v, game:g, skin, view, buffers} = window.probe
              const require = (ok, label) => { if (!ok) throw Error(label) }
              require(g.state.npcs.length === expected.enemies.length, 'Jumlah NPC')
              const bodies = [g.state.player,...g.state.npcs]
              require(v.cast.length === (expected.rig ? bodies.length : 0), 'Jumlah aktor UAL')
              for (const id of Object.keys(expected.effects))
                if (id.startsWith('sfx_')) require(buffers.get(id.slice(4))?.length, id)
              for (const mode of ['play','pause','bag','dialogue','confirm','start']) {
                view.show(mode)
                skin.check()
                for (const node of document.querySelectorAll('button,select,summary,kbd,input,#stick,#stick i,'+
                  'section,#stats,#quest,#hints,#prompt,#toast,#target,progress,#crest')) {
                  const bg = getComputedStyle(node).backgroundImage
                  require(Object.entries(skin.images).some(([key,img]) =>
                    img.naturalWidth && img.src === window.ASSETS['ui_'+key] && bg.includes(img.src)),
                    'Tanpa UI Kenney: '+(node.id||node.tagName))
                }
              }
              require(v.models.length === (expected.sketchfab ? 2 : 0), 'Sketchfab')
              for(const node of v.models)
                require(node.visible && node.parent === v.scene && node.getObjectByProperty('isMesh',true),
                  'Model eksternal tidak tampil')
              if (!expected.rig) return
              const pose = ({skin}) => skin.skeleton.bones.flatMap(b => b.quaternion.toArray())
              const shots = ['idle','walk','run','attack','hit','death']
              const seen = new Set()
              for(const mode of shots) {
                const speed = mode === 'run' ? 7 : mode === 'walk' ? 2 : 0
                const advance = dt => {
                  bodies.forEach((p,i) => {
                    Object.assign(p,{grounded:true,vx:speed,vz:0,hp:mode==='death'?0:30,
                      hit:mode==='hit'?1:0,cool:mode==='attack'?1:0})
                    if(i) p.x += speed*dt
                  })
                  v.frame(dt,0)
                }
                advance(.17)
                const prev = v.cast.map(pose)
                advance(.08)
                v.cast.forEach((member,i) => {
                  const {skin,model,driver} = member
                  const clip = expected.clips[mode][1]
                  const action = driver.action
                  require(model.root.parent === v.scene && model.root.getObjectById(skin.id) === skin &&
                    skin.isSkinnedMesh && skin.geometry.attributes.skinIndex && skin.geometry.attributes.skinWeight &&
                    skin.skeleton.bones.length === 65 && skin.visible &&
                    (model.root.visible || (!i && expected.camera === 'first')), 'Karakter primitif atau tersembunyi')
                  require(driver.state === mode && action.getClip().name === clip &&
                    action.isRunning() && action.time > 0 && action.getEffectiveWeight() > .5 &&
                    pose(member).some((x,k) => Math.abs(x-prev[i][k])>1e-6), 'Klip UAL tidak bergerak: '+i+' '+clip)
                  seen.add(clip)
                })
              }
              require(seen.size === shots.length, 'Transisi UAL tidak lengkap')
            }""", cfg)
            if errors:
                raise ValueError("Runtime gagal: " + errors[0])
            browser.close()
        except Error as e:
            reason = errors[0] if errors else str(e).splitlines()[0][:220]
            raise ValueError("Validasi runtime Playwright/Chromium gagal: " + reason) from None


def contract(project, info, assets, mode):
    from sourcing import design, install_required, audit
    cfg = json.loads(read(project / "data/config.mjs").split("=", 1)[1])
    kind = info["preset"]
    if kind not in ("racing","fighting","survival","tower-defense","blank","rpg","open-world",
                     "platformer","shooter","puzzle","horror","visual-novel"):
        raise ValueError("Preset tidak dikenal")
    expected = design(kind, info["idea"])
    if (info.get("assetPolicy") != 2 or cfg.get("preset") != kind or
            any(cfg.get(k) != v for k,v in expected.items()) or
            any(info.get(k) != expected[k] for k in ["exemption","uiPack"]) or
            (not cfg["rig"] and (cfg["enemies"] or (kind,cfg["surface"]) not in (("racing","track"),("blank","arena"))))):
        raise ValueError("Kontrak UAL/Kenney tidak cocok. Migrasikan proyek lama dari preset baru.")
    if cfg.get("sketchfab") != info.get("sketchfab") or (os.getenv("SKETCHFAB_API_TOKEN") and not cfg["sketchfab"]):
        raise ValueError("Proyek belum memasang aset Sketchfab. Jalankan new dengan token di lingkungan.")
    if cfg["sketchfab"]:
        if mode != "production":
            raise ValueError("Proyek Sketchfab wajib production")
        for key in ("environment", "prop"):
            item = assets.get(key, {})
            if (item.get("path") != "assets/sketchfab/" + key + ".glb"
                    or not re.fullmatch("https://sketchfab[.]com/models/[a-f0-9]{32}",item.get("source",""))):
                raise ValueError("Model Sketchfab hilang: " + key)
    if mode != "prototype":
        journal = audit(project, assets)
        for key, row in journal["entries"].items():
            if row["decision"]["mode"] == "selected" and key not in assets:
                raise ValueError("Aset yang dipilih hilang: " + key)
    else:
        install_required(project, cfg, assets, verify=True)
        journal = None
    return cfg, journal


def build(project, target, mode, root):
    def checked(p):
        p = p.resolve()
        if project not in p.parents or not p.is_file():
            raise ValueError("Berkas di luar proyek atau hilang " + p.name)
        return p

    lock = json.loads(read(checked(project / "dependencies.lock.json")))
    assets = json.loads(read(checked(project / "data/assets.json")))
    conf = json.loads(read(checked(project / "build.json")))
    info = json.loads(read(checked(project / "project.json")))
    if target == "android" and conf.get("appId") in (None, "", "id.arunika.pijar"):
        raise ValueError("appId bawaan ditolak. Pilih ID aplikasi unik di build.json.")
    journal = None
    placeholders = [name for name, item in assets.items() if item.get("placeholder")]
    if mode != "prototype" and placeholders:
        raise ValueError("Ganti placeholder sebelum distribusi: " + ", ".join(placeholders))
    checked(project / "data/config.mjs")
    cfg, journal = contract(project, info, assets, mode)
    imports = {}
    files = {}
    licenses = []

    def visit(p):
        p = checked(p)
        rel = p.relative_to(project).as_posix()
        if p.suffix != ".mjs":
            raise ValueError("Modul harus .mjs")
        if rel.startswith("vendor/"):
            if rel not in lock["modules"] or digest(p) != lock["modules"][rel]["sha256"]:
                raise ValueError("Revisi dependensi berubah " + rel)
        key = "arunika/" + rel
        if key in imports:
            return key
        imports[key] = ""

        def replace(m):
            if not m[2].startswith(("./", "../")):
                raise ValueError("Impor nonlokal " + m[2])
            return m[1] + visit(p.parent / m[2]) + m[3]

        source = re.sub(
            r"""(\bfrom\s*["']|^\s*import\s*["'])([^"']+\.mjs)(["'])""",
            replace,
            read(p),
            flags=re.M,
        )
        imports[key] = "data:text/javascript;base64," + encode(source.encode())
        return key

    entry = visit(project / "src/main.mjs")
    sys.path.insert(0, str(root / "pipelines/assets"))
    from check_asset import inspect_glb

    for name, item in assets.items():
        if not re.fullmatch("[a-z][a-z0-9_]{0,63}", name) or name in [
            "constructor",
            "prototype",
        ]:
            raise ValueError("ID aset")
        if name in placeholders and "path" not in item:
            continue
        p = checked(project / item["path"])
        if digest(p) != item["sha256"]:
            raise ValueError("Hash aset berubah " + name)
        if item["license"] not in ("CC0-1.0", "CC BY 4.0") or not all(
            isinstance(item.get(k), str) and item[k].strip() for k in ("creator", "source", "changes")
        ):
            raise ValueError("Periksa izin distribusi " + name)
        if item.get("kind") in ("sfx", "vfx", "ui"):
            from sourcing import media_type

            mime = media_type(p, item["kind"])
        else:
            inspect_glb(p)
            mime = "model/gltf-binary"
        files[name] = "data:" + mime + ";base64," + encode(p.read_bytes())
        licenses.append(
            " · ".join(
                [item.get("title") or name, item["creator"], item["source"], item["license"], item["changes"]]
            )
        )
    for path in (
        "licenses/ual1/License.txt", "licenses/ual2/License.txt",
        "licenses/adventure/License.txt", "licenses/space/License.txt",
        "licenses/npm/three-0.180.0-LICENSE.txt",
        "licenses/npm/three-pathfinding-1.3.0-LICENSE.txt",
    ):
        licenses.append(read(checked(project / path)))
    licenses.append(
        "CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ · CC0 https://creativecommons.org/publicdomain/zero/1.0/"
    )
    for credit in sorted((project / "licenses").glob("Kenney-*.txt")):
        licenses.append(read(checked(credit)))
    if journal:
        for key, row in journal["entries"].items():
            dec = row["decision"]
            if dec["mode"] == "fallback":
                licenses.append(
                    " · ".join(
                        [key, dec["creator"], dec["license"], dec["source"], dec["changes"]]
                    )
                )
    if (project / "LICENSE").exists():
        licenses.append(read(checked(project / "LICENSE")))
    credits = "\n\n".join(licenses)
    html = read(checked(project / "index.html"))
    anchor = '<div id="settings"></div>'
    if html.count(anchor) != 1 and any(item.get("license") == "CC BY 4.0" for item in assets.values()):
        raise ValueError("Panel kredit aset CC BY tidak tersedia")
    panel = ('<details id="credits"><summary>Kredit / Credits</summary>'
             '<pre style="white-space:pre-wrap;overflow-wrap:anywhere;user-select:text">'
             + markup.escape(credits) + '</pre></details>')
    html = html.replace(anchor, anchor + panel, 1)
    tag = '<script type="module" src="./src/main.mjs"></script>'
    if html.count(tag) != 1:
        raise ValueError("Entry HTML tidak cocok")
    body = (
        "<script>window.ASSETS="
        + dump(files)
        + ";window.BUILD="
        + dump(conf["development" if mode == "prototype" else mode])
        + "</script>"
    )
    body += (
        '<script type="importmap">'
        + dump(dict(imports=imports))
        + '</script><script type="module">import "'
        + entry
        + '"</script>'
    )
    html = html.replace(tag, body)
    if not re.fullmatch(
        r"[a-zA-Z][a-zA-Z0-9_]*(?:\.[a-zA-Z][a-zA-Z0-9_]*)+", conf["appId"]
    ):
        raise ValueError("appId")
    dist = project / "dist"
    if dist.is_symlink():
        raise ValueError("dist berupa tautan")
    dist.mkdir(exist_ok=True)
    destination = dist / (target + {"production": "", "development": "-dev", "prototype": "-prototype"}[mode])
    i = 1
    while destination.exists() or destination.is_symlink():
        i += 1
        destination = dist / (target + "-" + mode + "-" + str(i))
    with tempfile.TemporaryDirectory(dir=dist) as work:
        d = Path(work) / "output"
        site = d if target == "web" else d / "www"
        site.mkdir(parents=True)

        def write(p, s):
            p.write_text(s, encoding="utf-8")

        write(site / "index.html", html)
        verify_runtime(site / "index.html", cfg)
        write(site / "CREDITS.txt", credits)
        write(
            d / "manifest.json",
            dump(
                dict(
                    mode=mode,
                    target=target,
                    modules=list(imports),
                    assets=assets,
                    assetSearch=journal,
                    exemption=cfg["exemption"], uiPack=cfg["uiPack"], clips=cfg["clips"],
                    packages=lock["packages"],
                    sha256=digest(site / "index.html"),
                )
            ),
        )
        if target == "desktop":
            shutil.copy2(root / "platforms/desktop/launch.py", d / "launch.py")
        if target == "android":
            write(
                d / "capacitor.config.json",
                dump(dict(appId=conf["appId"], appName=info["title"], webDir="www")),
            )
            write(
                d / "package.json",
                dump(
                    {
                        "name": "arunika-game",
                        "private": True,
                        "dependencies": {
                            "@capacitor/core": "7.4.3",
                            "@capacitor/android": "7.4.3",
                        },
                        "devDependencies": {"@capacitor/cli": "7.4.3"},
                    }
                ),
            )
        if target != "web":
            shutil.copy2(root / "platforms" / target / "README.md", d / "README.md")
        d.rename(destination)
    print(destination)
