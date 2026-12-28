"""Teluk Bara standalone browser smoke. Run after teluk-bara/pack.py."""

import os
from pathlib import Path
from playwright.sync_api import sync_playwright


def main():
    with sync_playwright() as pw:
        b = pw.chromium.launch(
            executable_path=os.getenv("CHROMIUM"),
            args=[
                "--use-gl=angle",
                "--use-angle=swiftshader",
                "--enable-unsafe-swiftshader",
                "--disable-dev-shm-usage",
            ],
        )
        page = b.new_page(viewport=dict(width=750, height=480))
        page.set_default_timeout(60000)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)[:300]))
        url = "http://localhost/teluk"
        src = Path(__file__).resolve().parents[1] / "teluk-bara/Teluk-Bara.html"
        page.route(
            url, lambda r: r.fulfill(path=src, content_type="text/html; charset=utf-8")
        )

        def save():
            return page.evaluate("JSON.parse(localStorage.getItem('teluk-bara/v1/story'))")

        page.goto(url)
        page.locator("#start").click()
        initial = save()
        page.locator("#mute").click()
        page.keyboard.down("w")
        page.wait_for_function("Number(document.querySelector('#km').textContent)>2")
        page.keyboard.up("w")
        page.keyboard.press("Escape")
        page.wait_for_selector("#freeze")
        saved = save()
        assert saved["cars"][0]["z"] < initial["cars"][0]["z"], (
            saved["t"],
            saved["cars"][0],
            errors,
        )
        assert page.evaluate("localStorage.getItem('teluk-bara/sound')") == "on"
        page.reload()
        page.locator("#continueStory").click()
        page.wait_for_selector("#mute.on")
        page.wait_for_selector("#hud")
        assert save()["cars"][0]["z"] == saved["cars"][0]["z"]
        page.evaluate("""()=>{const gl=document.querySelector('#view').getContext('webgl2');
        window.loss=gl.getExtension('WEBGL_lose_context');window.loss.loseContext()}""")
        page.wait_for_selector("#recovery")
        page.wait_for_timeout(300)
        page.evaluate("window.loss.restoreContext()")
        page.wait_for_function(
            "document.querySelector('#graphicsMessage').textContent.includes('kembali')"
        )
        assert not errors, errors
        b.close()
        print("Teluk Bara OK")


if __name__ == "__main__":
    main()
