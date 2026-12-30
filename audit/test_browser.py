"""Run actual exports on SwiftShader. Session logic runs in Chromium, UI is checked separately."""
import os, sys, json, tempfile, subprocess, re
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path("arunika-3d").resolve()
sys.path.insert(0,str(root/"tests"))
from browser import PRESETS
from generator import CASES,run

js=(root/"tests/play-project.mjs").read_text()
js=js[js.index('const m = new Map()'):]
session="""async () => {
const {config:c}=await import('arunika/data/config.mjs');
const {game}=await import('arunika/src/gameplay.mjs');
function fail(m){throw Error(m)}
const assert={
  fail,ok:v=>{if(!v)fail("expected truthy")},
  equal:(a,b)=>{if(a!==b)fail(String(a)+" != "+String(b))},
  deepEqual:(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))fail("different")},
  throws:fn=>{try{fn()}catch{return}fail("expected throw")}
};
"""+js+"\nreturn [c.preset,g.state.result,loser.state.result]}"

failures=[]
with tempfile.TemporaryDirectory() as d, sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),
    args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
 for kind in PRESETS:
    log=[]
    page=browser.new_page(has_touch=True, viewport=dict(width=640,height=480))
    page.set_default_timeout(45000)
    page.on('pageerror',lambda err:log.append(str(err)[:170]))
    page.on('console',lambda msg:log.append(msg.text[:170]) if msg.type=='error' else None)
    try:
        plan=json.loads(run("plan",CASES[kind]))
        assert plan["preset"]==kind
        project=Path(d)/kind
        run("new",project,CASES[kind],*(["--defaults"] if kind=="blank" else []))
        run("build",project)
        file=project/"dist/web/index.html"
        url='http://localhost/test/'+kind
        page.route(url,lambda route:route.fulfill(path=file,content_type='text/html;charset=utf-8'))
        page.goto(url)
        def mode(name):
            page.wait_for_selector(f'main[data-mode="{name}"]',state='attached')
        mode('start')
        page.locator('#start').tap()
        mode('play')
        renderer=page.evaluate("""()=>{const gl=document.querySelector('canvas').getContext('webgl2')
          return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}""")
        assert 'swiftshader' in renderer.lower(), renderer
        result=page.evaluate(session)
        assert result==[kind,'win','lost'], result
        page.set_viewport_size(dict(width=390,height=760))
        page.wait_for_function('()=>document.querySelector("canvas").clientWidth===390')
        def tap(action):
            page.locator('[data-command="'+action+'"]:visible').tap()
        tap('pause'); mode('pause')
        tap('restart');mode('confirm')
        with page.expect_navigation():tap('erase')
        mode('start')
        page.locator('#start').tap()
        mode('play')
        assert not log,log
        print(kind,'plan/new/build SwiftShader win lost resize touch restart no-console-errors',flush=True)
    except Exception as exc:
        print(kind,type(exc).__name__,str(exc)[:360],log,flush=True)
        failures.append(kind)
    finally:page.close()
 browser.close()
if failures:raise SystemExit(str(failures))
