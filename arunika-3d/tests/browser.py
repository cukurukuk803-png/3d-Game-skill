"""Drive production HTML via a local Playwright route, with real keyboard/touch input."""

from pathlib import Path
import os, subprocess, sys, tempfile
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
PRESETS = ["blank", "platformer", "open-world", "puzzle", "racing", "shooter", "rpg"]


def build(d, kind):
    p = Path(d) / kind
    for args in [("new", p, kind, "--preset", kind), ("build", p)]:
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
    page.locator("[data-bind=use]").click()
    key.press("Escape")
    mode("pause")
    page.locator("[data-bind=jump]").click()
    key.press("e")
    assert page.inner_text("[data-bind=jump]") == "Space"
    page.locator("[data-bind=up]").click()
    key.press("z")
    assert page.inner_text("[data-bind=up]") == "Z"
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
