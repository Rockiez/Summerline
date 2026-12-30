"""Capture the offline WebGL scene in Chrome. Pass --film to also encode the 24 s reel."""
import argparse
import base64
import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('--film', action='store_true')
parser.add_argument('--ffmpeg', default='ffmpeg')
args = parser.parse_args()
root = Path(__file__).resolve().parents[1] / 'dist'
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome', headless=True, args=['--enable-gpu', '--disable-extensions'])
    page = browser.new_page(viewport={'width':1920, 'height':1080}, offline=True)
    errors = []
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.add_init_script("""
    const raf = requestAnimationFrame.bind(window)
    window.requestAnimationFrame = function(fn) {
        if (fn.name !== 'tick') return raf(fn)
        window.drawFrame = fn
        return 1
    }
    window.advance = async i => {
        const time=i*1000/30
        const gl=document.querySelector('canvas').getContext('webgl2')
        for(let retry=0;!drawFrame(time);retry++){
            if(retry>=12)throw Error('Frame submission stalled at '+i)
            await new Promise(raf)
        }
        gl.finish()
        await new Promise(raf)
        await new Promise(raf)
        return document.querySelector('canvas').dataset.shot
    }
    """)
    page.goto((root/'Summerline.html').as_uri())
    page.wait_for_function('typeof drawFrame === "function"', timeout=18000)
    page.evaluate('advance(0)')
    session = page.context.new_cdp_session(page)
    def image(i):
        shot = page.evaluate('i => advance(i)', i)
        data = session.send('Page.captureScreenshot', {'format':'jpeg','quality':95,'fromSurface':True})
        assert len(data['data']) > 44000, ('Blank frame', i)
        return shot, base64.b64decode(data['data'])
    stills = set()
    for i in range(1,7):
        page.keyboard.press(str(i))
        page.evaluate('advance(0)')
        shot, jpg = image(0)
        assert shot == str(i) and jpg not in stills
        stills.add(jpg)
        assert len(jpg) > 32000
        (root/f'shot-{i}.jpg').write_bytes(jpg)
    if args.film:
        page.keyboard.press('1')
        page.evaluate('advance(0)')
        page.keyboard.press('Space')
        cmd = [args.ffmpeg,'-loglevel','error','-y','-f','image2pipe','-framerate','30',
               '-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-preset','veryfast',
               # Chrome supplies full-range JPEG. Convert its samples before
               # tagging the H.264 stream so players agree on near-white clouds.
               '-vf','scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
               '-crf','17','-pix_fmt','yuv420p','-color_range','tv','-colorspace','bt709',
               '-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',str(root/'Summerline.mp4')]
        cuts = []
        with subprocess.Popen(cmd, stdin=subprocess.PIPE) as encoder:
            last = None
            for i in range(720):
                current, jpg = image(i)
                if current != last:
                    print('Frame',i,'shot',current,flush=True)
                    cuts.append(i)
                    last = current
                encoder.stdin.write(jpg)
        assert encoder.returncode == 0
        assert cuts==[0,116,208,335,426,518], cuts
    browser.close()
    assert not errors, errors
    print('Offline capture verified.')
