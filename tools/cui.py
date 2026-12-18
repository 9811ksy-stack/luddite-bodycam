# The complete edition: every menu entry, the level picker, the way back; desktop and iPad conditions.
from playwright.sync_api import sync_playwright
A=['--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']
NOF='const g=WebGL2RenderingContext.prototype.getExtension;WebGL2RenderingContext.prototype.getExtension=function(n){if(n=="EXT_color_buffer_float"||n=="OES_texture_float_linear")return null;return g.call(this,n)};delete window.DecompressionStream;'
U='http://localhost:4173/complete.html'
with sync_playwright() as p:
    b=p.chromium.launch(args=A)
    def watch(g):
        g.on('pageerror',lambda e:print('  PAGEERROR',e));g.on('console',lambda m:print('  console',m.text[:300]) if m.type=='error' and 'net::' not in m.text and 'ERR_' not in m.text else None);g.on('response',lambda r:print('  HTTP',r.status,r.url) if r.status>=400 else None)
    for ipad in(0,1):
        c=b.new_context(viewport={'width':1180,'height':820},has_touch=True,is_mobile=True,user_agent='Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 Version/17.5 Mobile/15E148 Safari/604.1') if ipad else b.new_context(viewport={'width':1280,'height':720})
        g=c.new_page();watch(g)
        if ipad:g.add_init_script(NOF)
        tap=g.tap if ipad else g.click
        print('--- ipad' if ipad else '--- desktop')
        for go in['bWalk','bAuto','bSmash','night']:
            g.goto(U);g.wait_for_timeout(900)
            if go=='bWalk':g.screenshot(path=f'shots/c_menu{ipad}.jpg',type='jpeg',quality=90)
            tap(f'[data-go={go}]');k='go' if go=='night' else go
            g.wait_for_function('k=>{const e=document.getElementById(k);return e&&!e.disabled||/못했/.test(document.getElementById("lt")?.textContent||"")}',arg=k,timeout=120000);g.wait_for_timeout(700)
            if go!='bAuto':g.screenshot(path=f'shots/c_{go}{ipad}.jpg',type='jpeg',quality=90)
            if go=='night':
                tap('#lv [data-k=normal]');print('level',g.evaluate('[localStorage.getItem("night-level"),document.getElementById("ld").textContent]'))
            tap('#'+k);g.wait_for_timeout(3500)
            print(go,g.evaluate('''()=>({hud:document.getElementById("hud").className,dir:__eng.dir,lt:document.getElementById("lt").textContent,title:document.title,lvl:window.__g?.gd?.L.name,hide:window.__g?.hide.length,gl:__eng.gl.getError()})'''))
            if not ipad and go=='bSmash':
                tap('#tS,#tA') if False else g.evaluate('document.getElementById("tA").click()');g.wait_for_timeout(4000);print('switch',g.evaluate('[document.getElementById("hud").className,__eng.dir]'))
            if go=='night' and not ipad:
                g.evaluate('()=>{for(const m of __g.mach)for(let k=0;k<40&&!m.gone;k++){const i=m.q.base+(Math.random()*m.q.n|0),q=__sm.p[i];__sm.hit(q.x,[0,-.3,-1],1);__sm.opt.onBlow({i,p:q.x},1,1);}}');g.wait_for_timeout(5000);g.screenshot(path='shots/c_end.jpg',type='jpeg',quality=90);print('end',g.evaluate('[document.getElementById("et").textContent,document.getElementById("r4").textContent,localStorage.getItem("night-best2-normal")]'));g.click('#menu');g.wait_for_timeout(1200);print('levels again',g.evaluate('document.getElementById("intro").className'));g.click('#lv [data-k=hell]');g.click('#go');g.wait_for_timeout(1500);print(g.evaluate('[__g.gd.L.name,__g.hp,__g.over]'))
            else:
                g.evaluate('[...document.querySelectorAll("button")].find(b=>b.textContent=="처음 화면").click()');g.wait_for_url(lambda u:True);g.wait_for_selector('#menu_',timeout=20000);print('back',True)
        c.close()
    b.close()
