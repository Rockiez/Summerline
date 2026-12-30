"""Smoke-test the single-file deliverable without network access."""
from pathlib import Path
from playwright.sync_api import sync_playwright

url = (Path(__file__).resolve().parents[1]/'dist'/'Summerline.html').as_uri()
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome', headless=True, args=['--enable-gpu','--disable-extensions'])
    errors=[]
    def load(w,h,**options):
        p=browser.new_page(viewport={'width':w,'height':h},offline=True,**options)
        p.on('pageerror',lambda exc:errors.append(str(exc)))
        p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        p.on('request',lambda r:errors.append(r.url) if r.url.startswith('http') else None)
        p.goto(url)
        p.wait_for_selector('canvas[data-ready="1"]', timeout=15000)
        assert p.evaluate("document.querySelector('canvas').getContext('webgl2').getError()")==0
        return p
    page=load(1280,720)
    view=page.locator('canvas')
    def snap():
        page.wait_for_timeout(160)
        return page.screenshot(type='jpeg',quality=86)
    a=snap()
    assert len(a)>64000 and a!=snap(), 'expected the meadow to move'
    page.keyboard.press('p')
    frozen=snap()
    assert frozen==snap(), 'expected wind to stop'
    page.keyboard.press('ArrowLeft')
    assert view.get_attribute('data-shot')=='6'
    page.keyboard.press('r')
    page.mouse.move(610,388)
    page.mouse.down()
    page.mouse.move(726,410,steps=6)
    page.mouse.up()
    page.keyboard.press('h')
    page.wait_for_timeout(450)
    turned=snap()
    assert frozen!=turned
    page.mouse.wheel(0,-230)
    assert snap()!=turned
    page.keyboard.press('r')
    assert frozen==snap()
    page.keyboard.press('p')
    page.keyboard.press('Space')
    page.wait_for_timeout(1450)
    assert view.get_attribute('data-shot')=='1'
    page.wait_for_selector('canvas[data-shot="2"]', timeout=4400)
    page.keyboard.press('Space')
    page.close()
    touch=load(390,844,is_mobile=True,has_touch=True,device_scale_factor=2)
    touch.touchscreen.tap(179,410)
    touch.locator('#next').tap()
    assert touch.locator('canvas').get_attribute('data-shot')=='2'
    touch.set_viewport_size({'width':844,'height':390})
    touch.wait_for_timeout(400)
    assert touch.evaluate('document.querySelector("canvas").width > document.querySelector("canvas").height')
    browser.close()
    assert not errors,errors
    print('Offline controls, wind, timeline, WebGL 2 and touch viewport passed.')
