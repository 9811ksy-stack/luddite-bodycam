import time
from playwright.sync_api import sync_playwright
A=['--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
with sync_playwright() as p:
    b=p.chromium.launch(args=A);g=b.new_page(viewport={'width':1000,'height':600});g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print(m.type,m.text[:300]) if m.type=='error' and 'net::' not in m.text else None)
    g.goto('http://localhost:4173/');g.wait_for_selector('#bAuto:not([disabled])',timeout=90000);g.evaluate("document.getElementById('tQ').value='720';document.getElementById('tQ').dispatchEvent(new Event('change'))");time.sleep(8);g.screenshot(path='shots/u1.png',timeout=120000)
    g.click('#bAuto',timeout=60000);time.sleep(14);g.screenshot(path='shots/u2.png',timeout=120000)
    g.keyboard.press('Digit3');time.sleep(16);g.screenshot(path='shots/u3.png',timeout=120000);g.keyboard.down('KeyW');time.sleep(8);g.keyboard.up('KeyW');print(g.inner_text('#tA'),g.inner_text('#tc'));
    b.close()
    b=p.chromium.launch(args=A);c=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True);g=c.new_page();g.on('pageerror',lambda e:print('ERR',e));g.goto('http://localhost:4173/');g.wait_for_selector('#bWalk:not([disabled])',timeout=90000);g.evaluate("document.getElementById('tQ').value='720';document.getElementById('tQ').dispatchEvent(new Event('change'))");time.sleep(6);g.screenshot(path='shots/u4.png',timeout=120000);g.tap('#bWalk',timeout=60000);time.sleep(9);g.screenshot(path='shots/u5.png',timeout=120000);b.close()
