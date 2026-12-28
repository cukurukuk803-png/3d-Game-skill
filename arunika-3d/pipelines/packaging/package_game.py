"""Deterministic local ES module graph for Arunika templates, without npm."""

from pathlib import Path
from base64 import b64encode
import html as markup
import hashlib, json, re, shutil, tempfile, sys


def digest(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def encode(b):
    return b64encode(b).decode("ascii")


def dump(d):
    return json.dumps(d, ensure_ascii=True).replace("<", r"\u003c")


def read(p):
    return p.read_text(encoding="utf-8")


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
    if mode != "prototype" and (info.get("assetPolicy") or (project / "data/asset-search.json").exists()):
        from sourcing import audit

        journal = audit(project, assets)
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
        if item.get("kind") in ("sfx", "vfx"):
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
        "licenses/KayKit-Adventures.txt",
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
