"""Drive production HTML via a local Playwright route, with real keyboard/touch input."""

from pathlib import Path
import json, os, subprocess, sys, tempfile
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
        mode("play")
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
    mode("play")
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
    mode("play")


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


def main():
    with tempfile.TemporaryDirectory() as d, sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=os.environ.get("CHROMIUM"),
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
            page.set_default_timeout(30000)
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
    main()
