"""Drive production HTML via a local Playwright route, with real keyboard/touch input."""

from pathlib import Path
import json, os, shutil, subprocess, sys, tempfile
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
PRESETS = ["blank", "platformer", "open-world", "puzzle", "racing", "shooter", "rpg", "fighting", "horror", "visual-novel", "survival", "tower-defense"]


def build(d, kind):
    p = Path(d) / kind
    style = {"rpg": "anime-cel", "fighting": "semi-realistic", "survival": "low-poly"}.get(kind)
    flags = ["--style", style] if style else ["--camera", "first"] if kind == "horror" else []
    for args in [("new", p, kind, "--preset", kind, *flags), ("build", p)]:
        subprocess.run(
            [sys.executable, "-B", ROOT / "scripts/arunika.py", *args],
            check=True,
            stdout=subprocess.DEVNULL,
        )
    return p / "dist/web/index.html"


def exercise(page):
    key = page.keyboard

    def mode(name):
        page.wait_for_selector('main[data-mode="' + name + '"]', state="attached")

    def start():
        mode("start")
        page.locator("#start").tap()
        mode("play")

    def cmd(k):
        page.locator('[data-command="' + k + '"]:visible').click()

    def pause():
        key.press("Escape")
        mode("pause")

    def saved():
        return page.evaluate(
            """()=>{const k=Object.keys(localStorage).find(x=>x.startsWith('arunika/v2/')&&!x.endsWith('.backup'));return k?JSON.parse(localStorage[k]).data:null}"""
        )

    def result(text):
        mode("result")
        assert text in page.inner_text("#ending"), page.inner_text("#ending")

    def restart():
        cmd("restart")
        mode("confirm")
        with page.expect_navigation():
            cmd("erase")
        start()
        assert saved() is None

    pause()
    page.locator("#settings summary").click()
    assert page.locator("[data-bind]").count() == 11
    assert "Kenney" in page.locator("#credits").text_content()
    for field in ["reducedMotion", "invertY"]:
        page.locator(f"select[name={field}]").select_option("true")
    for bus in ["music", "effects", "voice"]:
        page.locator(f"input[name={bus}]").press("Home")
    page.locator("[data-bind=right]").click()
    key.press("ArrowRight")
    page.locator("[data-bind=use]").click()
    page.mouse.click(12, 12, button="right")
    assert page.inner_text("[data-bind=use]") == "Mouse2"
    page.locator("[data-bind=use]").click()
    key.press("e")
    page.locator("[data-bind=use]").click()
    key.press("Escape")
    mode("pause")
    page.locator("[data-bind=jump]").click()
    key.press("e")
    assert page.inner_text("[data-bind=jump]") == "Space"
    page.locator("[data-bind=up]").click()
    key.press("z")
    assert page.inner_text("[data-bind=up]") == "Z"
    page.locator("[data-bind=jump]").click()
    page.mouse.click(12, 12, button="right")
    page.locator("[data-bind=attack]").click()
    cmd("play")
    mode("play")
    # Closing during capture must not swallow the next keyboard action.
    pause()
    cmd("save")
    assert saved()["player"]["z"] == 6
    cmd("restart")
    mode("confirm")
    cmd("cancel")
    mode("pause")
    assert saved() is not None
    cmd("load")
    mode("play")
    page.reload()
    start()
    pause()
    page.locator("#settings summary").click()
    assert page.inner_text("[data-bind=up]") == "Z"
    assert page.inner_text("[data-bind=right]") == "ArrowRight"
    assert page.inner_text("[data-bind=jump]") == "Mouse2"
    for field in ["reducedMotion", "invertY"]:
        assert page.locator(f"select[name={field}]").input_value() == "true"
    for bus in ["music", "effects", "voice"]:
        assert page.locator(f"input[name={bus}]").input_value() == "0"
    cmd("play")
    key.down("z")
    result("Sampai")
    key.up("z")
    cmd("load")
    mode("play")
    key.down("s")
    result("batas")
    key.up("s")
    restart()
    # Hold a real emulated touch at the top of the virtual joystick.
    pad = page.locator("#stick").bounding_box()
    touch = page.context.new_cdp_session(page)
    touch.send(
        "Input.dispatchTouchEvent",
        dict(
            type="touchStart",
            touchPoints=[dict(x=pad["x"] + pad["width"] / 2, y=pad["y"] + 6)],
        ),
    )
    result("Sampai")
    touch.send("Input.dispatchTouchEvent", dict(type="touchEnd", touchPoints=[]))
    restart()
    page.evaluate("""()=>{const gl=document.querySelector('canvas').getContext('webgl2')
    window.loss=gl.getExtension('WEBGL_lose_context');window.loss.loseContext()}""")
    mode("context")
    assert "terputus" in page.inner_text("#graphicsMessage")
    page.wait_for_timeout(300)
    page.evaluate("window.loss.restoreContext()")
    page.wait_for_function(
        "document.querySelector('#graphicsMessage').textContent.includes('kembali')"
    )
    assert "kembali" in page.inner_text("#graphicsMessage")
    with page.expect_navigation():
        cmd("reload")
    start()


def editor(browser, folder):
    page = browser.new_page(viewport={"width": 390, "height": 800}, has_touch=True)
    url = "http://localhost/editor.html"
    page.route(url, lambda r: r.fulfill(path=ROOT / "editor.html", content_type="text/html"))
    page.goto(url)
    page.locator('#grid button[title="4,-1"]').tap()
    for kind in ("blank", "visual-novel"):
        if kind == "visual-novel":
            page.select_option("#mode", kind)
            page.click("#add")
            for i, body in enumerate(page.locator("textarea").all()):
                body.fill("Adegan " + str(i))
            for i, field in enumerate(page.locator("input").all()):
                field.fill("Pilih " + str(i))
            page.locator("fieldset select").first.select_option("1")
        path = Path(folder) / (kind + ".json")
        with page.expect_download() as download:
            page.click("#export")
        download.value.save_as(path)
        project = Path(folder) / ("editor-" + kind)
        cli = [sys.executable, "-B", ROOT / "scripts/arunika.py"]
        subprocess.run([*cli, "new", project, kind, "--level", path], check=True)
        subprocess.run([*cli, "build", project], check=True)
        data = json.loads((project / "data/config.mjs").read_text().split("=", 1)[1])
        if kind == "blank":
            assert data["beacons"] == [[0, 0], [4, -1]]
        else:
            assert data["dialogue"][0]["choices"][0] == ["Pilih 0", 1]
    page.close()
    print("Editor OK", flush=True)


def adventure(project, out):
    """Record only actions advanced by normal input/gameplay, never injected poses."""
    out.mkdir(parents=True, exist_ok=True)
    file = project / "dist/web/index.html"
    assets = json.loads((file.parent / "manifest.json").read_text())["assets"]
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=os.environ.get("CHROMIUM") or shutil.which("chromium"),
            args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
                  "--disable-dev-shm-usage"])
        page = browser.new_page(viewport={"width": 1120, "height": 680})
        page.set_default_timeout(90000)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)[:150]))
        page.on("console", lambda msg: errors.append(msg.text[:150]) if msg.type == "error" else None)
        page.add_init_script("""addEventListener('arunika:ready',e=>{
          const {graphics:v,game:g,config,skin}=e.detail
          window.live = {v,g,config,skin,seen:{},models:{},start:v.camera.quaternion.clone()}
          for (const group of v.models) {
            const row = live.models[group.name] = {meshes:0, draws:0}
            group.traverse(node => {
              if (!node.isMesh) return
              row.meshes++
              const after = node.onAfterRender
              node.onAfterRender = function(...args) {
                if (args[2] === v.camera) row.draws++
                after.apply(this,args)
              }
            })
          }
          const record = () => {
            for(const [i,m] of v.cast.entries()) {
              const action=m.driver.action
              if(action?.isRunning() && action.time>0 && action.getEffectiveWeight()>.1) {
                const clip=action.getClip().name
                const key=m.role+i
                const row=live.seen[key] ??= {}
                row[clip] = {library:config.clips[m.driver.state][0], seconds:action.time}
              }
            }
            requestAnimationFrame(record)
          }
          record()
        })""")
        url = "http://localhost/penjaga-pijar"
        page.route(url,lambda route:route.fulfill(path=file,content_type="text/html;charset=utf-8"))
        page.goto(url)
        page.wait_for_selector("#start")
        page.screenshot(path=out/"Mulai.png")
        assert page.evaluate("live.g.state.time") == 0
        page.click("#start")
        page.wait_for_function("live.g.state.time > .1")
        page.screenshot(path=out/"Penjaga-Pijar.png")
        models = page.evaluate("""async () => {
          for (const [key, row] of Object.entries(live.models)) {
            const bytes = await (await fetch(window.ASSETS[key])).arrayBuffer()
            const hash = await crypto.subtle.digest('SHA-256', bytes)
            row.sha256 = Array.from(new Uint8Array(hash), n=>n.toString(16).padStart(2,'0')).join('')
          }
          return live.models
        }""")
        if json.loads((project/"project.json").read_text())["sketchfab"]:
            assert set(models) == {"environment","prop"}, models
            for key, row in models.items():
                assert row["sha256"] == assets[key]["sha256"] and row["meshes"] and row["draws"], models
                row.update({field:assets[key][field] for field in ("title","creator","license","source")})
            print("Sketchfab", models, flush=True)
        page.set_viewport_size({"width": 600, "height": 440})
        page.keyboard.press("f")
        page.wait_for_function("live.seen.player0.Melee_Hook")
        page.wait_for_function("live.g.state.player.cool===0")
        page.mouse.move(320,230)
        page.mouse.down()
        page.mouse.move(360,230,steps=3)
        page.mouse.up()
        page.wait_for_function("live.v.camera.quaternion.angleTo(live.start)>.15")
        page.keyboard.down("w")
        page.wait_for_function("live.seen.player0.Walk_Loop")
        page.keyboard.down("Shift")
        page.wait_for_function("live.seen.player0.Sprint_Loop")
        page.keyboard.up("Shift")
        page.keyboard.up("w")
        page.keyboard.press("Space")
        page.wait_for_function("live.seen.player0.Jump_Loop")
        page.wait_for_function("live.g.state.player.grounded")
        print("Gerak dan serang",page.evaluate("live.seen"),flush=True)
        page.wait_for_function("live.seen.player0.Hit_Knockback")
        for _ in range(16):
            page.wait_for_function("live.g.state.result || (live.g.state.player.cool===0 && live.g.state.player.hit===0)")
            if page.evaluate("live.g.state.result || Object.values(live.seen).some(row=>row.Death01)"):
                break
            before = page.evaluate("live.g.state.time")
            page.keyboard.press("f")
            page.wait_for_function("t=>live.g.state.time>t+.5 || live.g.state.result",arg=before)
        page.wait_for_function("Object.values(live.seen).some(row=>row.Death01)",timeout=10000)
        report = page.evaluate("""()=>{
          const {config,v,g,skin,start,seen}=live
          skin.check()
          const gl=document.querySelector('#world').getContext('webgl2')
          const ui=Object.entries(skin.images).map(([role,img])=>{
            const styled=[...document.querySelectorAll('main *')].filter(node=>
              getComputedStyle(node).backgroundImage.includes(img.src))
            return {path:config.required['ui_'+role],width:img.naturalWidth,
                    height:img.naturalHeight,styled:styled.length}
          })
          return {renderer:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),
            title:config.title,theme:config.uiPack,
            cameraRadians:v.camera.quaternion.angleTo(start),hp:g.state.player.hp,
            enemyHp:g.state.npcs.map(n=>n.hp),seen,ui}
        }""")
        report["models"] = models
        report["errors"] = errors
        (out/"runtime.json").write_text(json.dumps(report,indent=2,ensure_ascii=False)+"\n")
        print(json.dumps(report, ensure_ascii=False),flush=True)
        assert not errors and "swiftshader" in report["renderer"].lower()
        assert all(x["width"] and x["styled"] for x in report["ui"])
        assert any("Death01" in row for row in report["seen"].values())
        page.set_viewport_size({"width": 390, "height": 740})
        page.wait_for_selector('#stick')
        page.screenshot(path=out/"Sentuh.png")
        browser.close()


def main():
    if sys.argv[1:2] == ["--adventure"]:
        return adventure(Path(sys.argv[2]).resolve(), Path(sys.argv[3]).resolve())
    with tempfile.TemporaryDirectory() as d, sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=os.environ.get("CHROMIUM") or shutil.which("chromium"),
            args=[
                "--use-gl=angle",
                "--use-angle=swiftshader",
                "--enable-unsafe-swiftshader",
                "--disable-dev-shm-usage",
            ],
        )
        editor(browser, d)
        for kind in PRESETS:
            file = build(d, kind)
            errors = []
            page = browser.new_page(viewport={"width": 640, "height": 480}, has_touch=True)
            page.set_default_timeout(60000)
            page.on("pageerror", lambda e: errors.append(str(e)[:350]))
            page.on(
                "console",
                lambda msg: errors.append(msg.text[:350]) if msg.type == "error" else None,
            )
            url = "http://localhost/" + kind
            page.route(
                url,
                lambda route: route.fulfill(
                    path=file, content_type="text/html; charset=utf-8"
                ),
            )
            try:
                page.goto(url)
                page.locator("#start").tap()
                page.wait_for_selector('main[data-mode="play"]', state="attached")
                page.wait_for_function(
                    "document.querySelector('#objective').textContent.length>0"
                )
                # In landscape the hint must leave the player and touch controls visible.
                hint = page.locator("#prompt").bounding_box()
                if hint:
                    assert hint["height"] < 96 and hint["y"] > 336, (kind, hint)
                    for selector in ("#buttons", "#stick"):
                        control = page.locator(selector).bounding_box()
                        if control and control["width"]:
                            assert (
                                hint["x"] + hint["width"] <= control["x"]
                                or control["x"] + control["width"] <= hint["x"]
                            ), (kind, hint, control)
                if kind == "horror":
                    page.locator('[data-action="attack"]').tap()
                    page.wait_for_function("document.querySelector('#objective').textContent.includes('Bersembunyi')")
                    page.keyboard.press("f")
                    page.wait_for_function("document.querySelector('#objective').textContent.includes('Senter')")
                if kind == "tower-defense":
                    page.keyboard.press("e")
                    page.wait_for_function("document.querySelector('#objective').textContent.includes('Koin 5')")
                    page.locator('[data-action="use"]').tap()
                    page.wait_for_function("document.querySelector('#objective').textContent.includes('Koin 0')")
                if kind == "visual-novel":
                    page.locator("#novel button").first.tap()
                    page.wait_for_selector("#novel details p", state="attached")
                    page.keyboard.press("e")
                    page.wait_for_selector('main[data-mode="result"]', state="attached")
                    assert "kembali" in page.inner_text("#ending")
                if kind == "blank":
                    exercise(page)
                if kind == "rpg" and os.environ.get("ARUNIKA_SCREENSHOT"):
                    page.set_viewport_size({"width": 1280, "height": 720})
                    page.wait_for_timeout(550)
                    page.screenshot(path=os.environ["ARUNIKA_SCREENSHOT"])
                assert not errors, errors
                print(kind, "OK", flush=True)
            except Exception:
                print(kind, errors[:3], page.locator("body").inner_text()[:500], flush=True)
                raise
            finally:
                page.close()
        browser.close()


if __name__ == "__main__":
    # Exercise existing exports or local test fixtures only. No live account in Chromium.
    os.environ.pop("SKETCHFAB_API_TOKEN", None)
    main()
