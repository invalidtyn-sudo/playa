"""Browser integration test for the real silent looping clips (current v57).
Requires Python Playwright. CHROMIUM_BIN optional. Serves a temporary local HTTP
origin, registers the exact production service worker, and tests first-use
cache fill, MediaPlayer controls and offline ranges. No user data or publication.
"""
import os, json, pathlib, functools, threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

ROOT=pathlib.Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

def run(page,ctx,base):
    errors=[]
    page.on('pageerror', lambda error:errors.append(str(error)))
    items=json.loads((ROOT/'media/catalog-media.json').read_text())['items']
    page.goto(base+'index.html')
    page.evaluate("navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready)")
    page.wait_for_function("!!navigator.serviceWorker.controller")
    cached=lambda name:page.evaluate("async p=>!!(await caches.match(new URL(p,location.href)))",name)
    for it in items:
        assert cached(it['demo_url']) == (it['exercise_id']=='bx_strength_016'),it['exercise_id']
    page.locator('button[onclick="roleMenu()"]').click()
    page.locator('button[onclick="switchRole(true)"]').click()
    page.locator('button[onclick="athlete.go(4)"]').click()
    page.get_by_text('Фітнес',exact=True).click()
    page.locator('button[onclick="athlete.go(2)"]').click()
    page.locator('.ovGear button').first.click()
    page.locator('button[onclick="athlete.toggle(\'free\')"]').click()
    never_viewed=next(it for it in items if it['exercise_id']=='bx_strength_006')
    n=page.evaluate("k=>boxingLibrary.exercises.findIndex(x=>x.id===k)",never_viewed['exercise_id'])
    ctx.set_offline(True)
    page.locator('#ptResults button[onclick="athlete.card(%d)"]'%n).click()
    fallback=page.locator('.course-tech-art .exercise-demo-fallback:not([hidden])')
    fallback.wait_for(state='visible')
    assert fallback.bounding_box()['height']>0
    assert not cached(never_viewed['demo_url'])
    page.keyboard.press('Escape')
    page.wait_for_function("!modal.open")
    ctx.set_offline(False)
    for i,it in enumerate(items):
        n=page.evaluate("k=>boxingLibrary.exercises.findIndex(x=>x.id===k)",it['exercise_id'])
        page.locator('#ptResults button[onclick="athlete.card(%d)"]'%n).click()
        card=page.locator('.course-exercise-page')
        assert card.count()==1
        v=card.locator('video')
        assert v.count()==1 and v.get_attribute('src')==it['demo_url']
        page.wait_for_function("()=>{const v=modal.querySelector('video');return v.readyState>=2&&!v.paused&&v.currentTime>0.1}")
        actual=v.evaluate("v=>[v.videoWidth,v.videoHeight, v.getBoundingClientRect().width,v.getBoundingClientRect().height,v.muted,v.loop,v.playsInline,v.controls]")
        assert actual[:2]==[it['width'],it['height']], (it,actual)
        assert abs(actual[2]/actual[3]-actual[0]/actual[1])<0.03, (it,actual)
        assert actual[4:]==[True,True,True,False]
        button=card.locator('.exercise-loop')
        button.click()
        assert v.evaluate('v=>v.paused')
        v.evaluate('v=>v.currentTime=v.duration-0.12')
        button.click()
        page.wait_for_function("()=>{const v=modal.querySelector('video');return !v.paused&&v.currentTime<1.0}")
        assert cached(it['demo_url'])
        page.keyboard.press('Escape')
        page.wait_for_function("!modal.open")
        # No other new file was prefetched or loaded in a list.
        for future in items[i+1:]:
            assert not cached(future['demo_url']) or future['exercise_id']=='bx_strength_016'
        print(it['exercise_id'],actual[:2], 'playing, uncropped, looped and cached',flush=True)
    # Check true offline response headers and bytes from the browser SW.
    ctx.set_offline(True)
    for it in items:
        res=page.evaluate("""async media=>{
          const r=await fetch(media,{headers:{Range:'bytes=1-7'}});
          return [r.status,r.headers.get('content-range'),r.headers.get('content-type'),(await r.arrayBuffer()).byteLength];
        }""",it['demo_url'])
        assert res==[206,'bytes 1-7/'+str(it['bytes']),'video/mp4',7],(it,res)
    squat=next(it for it in items if it['exercise_id']=='bx_strength_001')
    # Shared card and current player of a user-created fitness workout offline.
    page.locator('button[onclick="athlete.go(1)"]').click()
    page.locator('button[onclick="athlete.custom()"]').click()
    page.locator('button[onclick="athlete.choose(-1)"]').click()
    page.locator('#modal input[type=search]').fill('Приседание с собственным весом')
    page.locator('#ptOptions button:visible').first.click()
    assert page.locator('.fitness-plan-card').count()==1
    page.locator('.fitness-plan-card .course-exercise').click()
    assert page.locator('.course-exercise-page video').get_attribute('src')==squat['demo_url']
    page.wait_for_function("()=>modal.querySelector('video')?.currentTime>0.1")
    page.locator('.course-header .course-back').click()
    page.locator('button[onclick="athlete.start()"]').click()
    assert page.locator('.exercise-demo--player video').get_attribute('src')==squat['demo_url']
    page.wait_for_function("()=>document.querySelector('.exercise-demo--player video')?.currentTime>0.1")
    page.locator('button[onclick="athlete.liveExercise()"]').click()
    assert page.locator('.course-exercise-page video').get_attribute('src')==squat['demo_url']
    assert page.locator('.exercise-demo--player video').evaluate('v=>v.paused')
    page.keyboard.press('Escape')
    assert page.locator('.exercise-demo--player video').count()==1
    assert not errors,errors
    print('PASS: real playback of 6 videos, exact aspect ratios, play/pause, loop, lazy caches, 6 offline byte ranges, offline plan and player',flush=True)

if __name__=='__main__':
    server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(ROOT)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    with sync_playwright() as pw:
        opt={'args':['--disable-gpu']}
        if os.environ.get('CHROMIUM_BIN'):opt['executable_path']=os.environ['CHROMIUM_BIN']
        browser=pw.chromium.launch(**opt)
        ctx=browser.new_context(viewport={'width':390,'height':844},reduced_motion='no-preference')
        page=ctx.new_page(); page.set_default_timeout(8000)
        run(page,ctx,'http://127.0.0.1:%d/'%server.server_port)
        browser.close()
    server.shutdown()
