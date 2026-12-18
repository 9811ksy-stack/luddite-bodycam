# Real page, real inputs: desktop keys, then iPad conditions (touch, 16-bit float targets only).
import time,sys
from playwright.sync_api import sync_playwright
A=['--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']
NOF='''const g=WebGL2RenderingContext.prototype.getExtension;WebGL2RenderingContext.prototype.getExtension=function(n){if(n=='EXT_color_buffer_float'||n=='OES_texture_float_linear')return null;return g.call(this,n)};'''
U='http://localhost:4173/night.html'
with sync_playwright() as p:
    b=p.chromium.launch(args=A)
    def watch(g):
        g.on('pageerror',lambda e:print('  PAGEERROR',e));g.on('console',lambda m:print('  console',m.text[:300]) if m.type=='error' and 'net::' not in m.text and 'ERR_' not in m.text else None)
    print('desktop');g=b.new_page(viewport={'width':640,'height':360});watch(g);g.goto(U+'?q=low');g.wait_for_function('!document.getElementById("go").disabled||document.getElementById("lt").textContent.includes("못했")',timeout=90000);g.wait_for_timeout(1500);g.screenshot(path='shots/u_intro.jpg',type='jpeg');g.click('#go');g.wait_for_timeout(2500)
    f='({p:__g.pl.p.map(v=>+v.toFixed(2)),t:+__g.time.toFixed(1),say:document.getElementById("say").textContent,hide:__g.pl.hide?.name,act:document.getElementById("act").className,an:document.getElementById("an").textContent,st:__sm.st})'
    print(g.evaluate(f));g.keyboard.down('w');g.wait_for_timeout(5000);g.keyboard.up('w');print('W',g.evaluate(f))
    g.evaluate('__g.pl.p=[-6.1,1.2]');g.wait_for_timeout(900);print('near wood',g.evaluate(f));g.keyboard.press('e');g.wait_for_timeout(1200);print('E',g.evaluate(f));g.keyboard.press('e');g.wait_for_timeout(700);print('E',g.evaluate(f))
    g.mouse.move(320,180);g.mouse.down();g.wait_for_timeout(700);print('hold',g.evaluate('__sm.st'));g.mouse.up();g.wait_for_timeout(1800);print('release',g.evaluate('__sm.st'))
    g.wait_for_timeout(4000);print('sounds',g.evaluate('''(()=>{const b=__sm.snd.b,r={};for(const k in b){let m=0,bad=0;for(const q of b[k])for(const v of q.getChannelData(0)){if(!(Math.abs(v)<=1.01))bad++;m=Math.max(m,Math.abs(v));}r[k]=b[k].length+':'+m.toFixed(2)+(bad?'BAD':'');}return [__sm.snd.ready,__sm.snd.ready2,JSON.stringify(r),__sm.snd.a.state]})()'''))
    g.evaluate('''(()=>{const g=__g;g.gd.c.p=[-5.9,-1.4];g.gd.notice(g.gd.c);window.__t0=g.time;})()''');g.wait_for_timeout(1500);g.screenshot(path='shots/u_seen.jpg',type='jpeg')
    for i in range(60):
        g.wait_for_timeout(1000)
        if g.evaluate('__g.over'):break
    g.wait_for_timeout(3500);print('over',g.evaluate('[__g.over,__g.hp,document.getElementById("et").textContent,document.getElementById("end").className]'));g.screenshot(path='shots/u_lose.jpg',type='jpeg')
    g.click('#again');g.wait_for_timeout(1500);print('again',g.evaluate('[__g.hp,__g.done,__g.over]'))
    g.evaluate('''(()=>{for(const m of __g.mach){for(let k=0;k<30&&!m.gone;k++){const i=m.q.base+(Math.random()*m.q.n|0);const q=__sm.p[i];__sm.hit(q.x,[0,-.3,-1],1);__sm.opt.onBlow({i,p:q.x},1,1);}}})()''');g.wait_for_timeout(5000);print('win',g.evaluate('[__g.over,__g.done,document.getElementById("et").textContent]'));g.wait_for_timeout(900);g.screenshot(path='shots/u_win.jpg',type='jpeg');g.close()
    print('ipad');c=b.new_context(viewport={'width':1180,'height':820},device_scale_factor=1,has_touch=True,is_mobile=True,user_agent='Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1');g=c.new_page();g.add_init_script(NOF+'delete window.DecompressionStream;');watch(g);g.goto(U);g.wait_for_function('!document.getElementById("go").disabled||document.getElementById("lt").textContent.includes("못했")',timeout=120000);g.tap('#go');g.wait_for_timeout(3000)
    T='''(a)=>{const[id,ty,x,y,el]=a;const t=document.elementFromPoint(x,y);const e=new PointerEvent(ty,{pointerId:id,pointerType:'touch',clientX:x,clientY:y,bubbles:true,cancelable:true,isPrimary:true});(ty=='pointerdown'?t:window).dispatchEvent(e);return t.id}'''
    j=g.evaluate('(()=>{const r=document.getElementById("joy").getBoundingClientRect();return[r.left+62,r.top+62]})()')
    print(g.evaluate(f));print(g.evaluate(T,[5,'pointerdown',*j]));g.evaluate(T,[5,'pointermove',j[0],j[1]-50]);g.wait_for_timeout(5000);g.evaluate(T,[5,'pointerup',j[0],j[1]-50]);print('joy',g.evaluate(f))
    g.evaluate('__g.pl.p=[-6.1,1.2]');g.wait_for_timeout(1500);g.tap('#act');g.wait_for_timeout(2500);print('hide',g.evaluate(f));g.screenshot(path='shots/u_ipad.jpg',type='jpeg');g.tap('#act');g.wait_for_timeout(1500);g.tap('#run');print('run',g.evaluate('document.getElementById("run").getAttribute("aria-pressed")'))
    print(g.evaluate(T,[6,'pointerdown',600,420]));g.wait_for_timeout(1500);print('hold',g.evaluate('__sm.st'));g.evaluate(T,[6,'pointerup',600,420]);g.wait_for_timeout(2500);print('rel',g.evaluate('[__sm.st,document.getElementById("msg").hidden]'))
    b.close()
