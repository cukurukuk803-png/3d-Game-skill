"""Build one offline document using Python 3.9+. No package manager needed."""

import base64, json, re
from pathlib import Path

D = Path(__file__).resolve().parent
# The standalone source tree keeps a byte-for-byte mirror for serving from its own root.
canonical = D.parent / "engine/physics/motion.mjs"
if canonical.exists() and (D / "lib/motion.mjs").read_bytes() != canonical.read_bytes():
    raise SystemExit(
        "Modul gerak berbeda. Jalankan python3 scripts/sync-motion.py --write dari folder skill."
    )
modules = {}


def js(path):
    path = path.resolve()
    name = "local/" + path.relative_to(D).as_posix()
    if name in modules:
        return name
    modules[name] = ""

    def repl(m):
        return m[1] + js(path.parent / m[2]) + m[3]

    data = re.sub(
        r"""(\bfrom\s*["'])(\.{1,2}/[^"']+\.mjs)(["'])""",
        repl,
        path.read_text(encoding="utf-8"),
    )
    modules[name] = (
        "data:text/javascript;base64," + base64.b64encode(data.encode()).decode()
    )
    return name


src = js(D / "src/main.mjs")
html = (D / "index.html").read_text(encoding="utf-8")


def url(file, mime):
    return (
        "data:"
        + mime
        + ";base64,"
        + base64.b64encode((D / "assets" / file).read_bytes()).decode()
    )


for name in ["Anton.ttf", "Barlow.ttf"]:
    html = html.replace("assets/" + name, url(name, "font/ttf"))
body = (
    '<script>window.ROAD="'
    + url("road.jpg", "image/jpeg")
    + '"</script><script type="importmap">'
    + json.dumps({"imports": modules})
    + '</script><script type="module">import "'
    + src
    + '"</script>'
)
catalog = [
    m
    for m in json.loads((D / "assets/models/catalog.json").read_text(encoding="utf-8"))
    if m["inGame"]
]
models = {m["file"][:-4]: url("models/" + m["file"], "model/gltf-binary") for m in catalog}
body = (
    "<script>window.CATALOG="
    + json.dumps(catalog).replace("<", r"\u003c")
    + ";window.MODELS="
    + json.dumps(models)
    + "</script>"
    + body
)
licenses = "\n".join(
    x.read_text(encoding="utf-8")
    for x in [
        D / "lib/three-0.180.0-LICENSE.txt",
        D / "assets/Anton-OFL.txt",
        D / "assets/Barlow-OFL.txt",
    ]
)
if (D.parent / "LICENSE").is_file():
    licenses += "\n" + (D.parent / "LICENSE").read_text(encoding="utf-8")
body += (
    "<!--\nAsphalt 02 by Rob Tuytel via Poly Haven, CC0. https://polyhaven.com/a/asphalt_02\n"
    + licenses.replace("--", "—")
    + "\n-->"
)
html = html.replace('<script type="module" src="./src/main.mjs"></script>', body)
(D / "Teluk-Bara.html").write_text(html, encoding="utf-8")
print(len(html), "bytes", len(modules), "modules")
# Separate model browser. It embeds the reserve models as well.
modules.clear()
src = js(D / "src/gallery.mjs")
html = (D / "gallery.html").read_text(encoding="utf-8")
for name in ["Anton.ttf", "Barlow.ttf"]:
    html = html.replace("assets/" + name, url(name, "font/ttf"))
catalog = json.loads((D / "assets/models/catalog.json").read_text(encoding="utf-8"))
models = {m["file"][:-4]: url("models/" + m["file"], "model/gltf-binary") for m in catalog}
body = (
    "<script>window.CATALOG="
    + json.dumps(catalog).replace("<", r"\u003c")
    + ";window.MODELS="
    + json.dumps(models)
    + "</script>"
)
body += (
    '<script type="importmap">'
    + json.dumps({"imports": modules})
    + '</script><script type="module">import "'
    + src
    + '"</script>'
)
body += "<!--\n" + licenses.replace("--", "—") + "\n-->"
html = html.replace('<script type="module" src="./src/gallery.mjs"></script>', body)
(D / "Koleksi-3D.html").write_text(html, encoding="utf-8")
print(len(html), "bytes", len(modules), "modules")
