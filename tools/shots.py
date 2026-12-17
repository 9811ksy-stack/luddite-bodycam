import sys,json,base64,time
from playwright.sync_api import sync_playwright
# usage: shots.py out_prefix json_list
pre,L=sys.argv[1],json.loads(sys.argv[2]);W='&q=low&w='+(sys.argv[3] if len(sys.argv)>3 else 'world')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_page(viewport={'width':960,'height':540});g.on('console',lambda m:print('console',m.text[:1500]) if m.type in('error','warning') and 'ReadPixels' not in m.text and 'net::' not in m.text else None)
    g.goto('http://localhost:4173/?test=1'+W);t=time.time()
    while not g.evaluate('window.__ready||window.__err'):time.sleep(.5)
    e=g.evaluate('window.__err');
    if e:print(e[:4000]);sys.exit(1)
    print('load',round(time.time()-t,1))
    for i,o in enumerate(L):
        t=time.time();n=o.pop('n',str(i));err=g.evaluate('o=>window.__shot(o)',o)
        d=g.evaluate('()=>document.getElementById("c").toDataURL("image/jpeg",.93)');open(f'shots/{pre}{n}.jpg','wb').write(base64.b64decode(d.split(',')[1]));print(n,'err',err,round(time.time()-t,1),'s',flush=True)
    b.close()
