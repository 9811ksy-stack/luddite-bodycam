import sys,json,base64,time
from playwright.sync_api import sync_playwright
# usage: nshots.py prefix json_list [dom]   stills of the night game; "js" runs before the shot
pre,L=sys.argv[1],json.loads(sys.argv[2]);dom=len(sys.argv)>3
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_page(viewport={'width':960,'height':540});g.on('console',lambda m:print('console',m.text[:1500]) if m.type in('error','warning') and 'ReadPixels' not in m.text and 'net::' not in m.text else None);g.on('pageerror',lambda e:print('pageerror',e))
    g.goto('http://localhost:4173/night.html?test=1&q=low')
    while not g.evaluate('window.__ready||window.__err'):time.sleep(.5)
    e=g.evaluate('window.__err')
    if e:print(e[:4000]);sys.exit(1)
    for i,o in enumerate(L):
        t=time.time();n=o.pop('n',str(i))
        if 'js' in o:print(g.evaluate(o.pop('js')))
        err=g.evaluate('o=>window.__view(o)',o)
        if dom:g.wait_for_timeout(700);g.screenshot(path=f'shots/{pre}{n}.jpg',type='jpeg',quality=92)
        else:
            d=g.evaluate('()=>document.getElementById("c").toDataURL("image/jpeg",.93)');open(f'shots/{pre}{n}.jpg','wb').write(base64.b64decode(d.split(',')[1]))
        print(n,'err',err,round(time.time()-t,1),'s',flush=True)
    b.close()
