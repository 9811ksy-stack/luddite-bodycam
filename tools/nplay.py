# Plays the night game without drawing: a careful player, a careless one and one who stands still.
import sys,json,time
from playwright.sync_api import sync_playwright
AI=r'''([mode,lev])=>{window.__level(lev);const g=window.__g,sm=()=>window.__sm,S=window.__S,D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);window.__reset();const L=g.log=[];let way=[],rt=0,tgt=null,hold=0,cool=0,wait=0,lastSt='',stuck=0,lp=[0,0],blows=0;g.stat={hits:0,maxT:0,hide:0};let hp=100;g.fl=null;g.bot=null;
 const goto=(p,run,dt)=>{rt-=dt;const P=g.pl.p;if(rt<0||!way.length){way=g.nav.path(P,p);rt=.4;}while(way.length&&D(P,way[0])<.22)way.shift();const w=way[0]||p,y=Math.atan2(-(w[0]-P[0]),-(w[1]-P[1]));let c=window.__yaw(),d=Math.atan2(Math.sin(y-c),Math.cos(y-c));window.__look(c+d,-.05);g.bot={f:Math.abs(d)<.9?1:0,r:0,run};};
 g.ai=dt=>{const c=g.gd.c,P=g.pl,st=c.st;if(st!=lastSt){L.push([+g.time.toFixed(1),st,+D(c.p,P.p).toFixed(1),g.done]);lastSt=st;}if(g.hp<hp){L.push([+g.time.toFixed(1),'HIT',g.hp]);hp=g.hp;g.stat.hits++;}
  if(mode=='still'){g.bot={f:0,r:0};cool-=dt;if(cool<0){cool=2;g.gd.hear(P.p,16,g.inside(P.p));}return;}
  if(sm().st=='raise'&&!sm().down)g.stat.stuck=(g.stat.stuck||0)+dt;const al=st=='chase'||st=='notice'||g.gd.o.st=='point';
  if(P.hide){g.bot={f:0,r:0};g.stat.hide+=dt;wait+=dt;if(P.seen||(st=='patrol'&&wait>3.5&&D(c.p,P.p)>9.5)||wait>45){window.__leave();wait=0;tgt=null;}return;}
  const flee=al||(mode=='careful'&&(st=='check'||st=='round')&&(D(c.p,P.p)<9.5));
  if(flee||g.fl){if(sm().st=='raise')sm().release();if(!g.fl){const s=g.hide.map(h=>{const a=g.nav.path(P.p,h.out);let l=0,q=P.p,m=99;for(const w of a){l+=D(q,w);m=Math.min(m,D(w,c.p));q=w;}return[l-Math.min(m,6)*2.5,h];}).sort((a,b)=>a[0]-b[0]);g.fl=s[0][1];g.flt=0;L.push([+g.time.toFixed(1),'flee',g.fl.name]);}
   g.flt+=dt;goto(g.fl.out,al,dt);if(D(P.p,g.fl.out)<.8){const sn=st=='chase'&&g.gd.lost<.25&&D(c.p,P.p)<6.5;if(!sn){window.__enter(g.fl);L.push([+g.time.toFixed(1),'hide',st,P.seen]);wait=0;g.fl=null;}else{const k=g.hide.filter(h=>h!=g.fl).sort((a,b)=>D(b.out,c.p)-D(a.out,c.p));g.fl=k[Math.random()*2|0];}}if(g.flt>25)g.fl=null;return;}
  const m=g.mach.filter(m=>!m.gone).sort((a,b)=>D([a.q.M[3],a.q.M[11]],P.p)-D([b.q.M[3],b.q.M[11]],P.p))[0];if(!m){g.bot=null;return;}if(tgt!=m){tgt=m;}
  const parts=[];for(let i=m.q.base;i<m.q.base+m.q.n;i++){const p=sm().p[i];if(p.s==0&&p.x[1]>.5&&p.x[1]<1.5)parts.push(p);}let best=null,bd=9;for(const p of parts){const d=Math.hypot(p.x[0]-P.p[0],p.x[2]-P.p[1]);if(d<bd){bd=d;best=p;}}
  cool-=dt;if(best&&bd<1.75){g.bot={f:0,r:0};const e=1.42,y=Math.atan2(-(best.x[0]-P.p[0]),-(best.x[2]-P.p[1])),pt=Math.atan2(best.x[1]-e,bd);const c0=window.__yaw(),d=Math.atan2(Math.sin(y-c0),Math.cos(y-c0));window.__look(c0+d,pt);if(sm().st=='idle'&&Math.abs(d)<.12&&cool<0){sm().press({o:S.cam.slice(),d:S.fwd.slice()});hold=mode=='careful'?.75:1.35;blows++;g.stat.blows=blows;}if(sm().st=='raise'){hold-=dt;if(hold<0&&sm().down)sm().release();}}else goto(best?[best.x[0],best.x[2]]:[m.q.M[3],m.q.M[11]],false,dt);
 };}'''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_page(viewport={'width':960,'height':540});g.on('pageerror',lambda e:print('pageerror',e))
    g.goto('http://localhost:4173/night.html?test=1&q=low')
    while not g.evaluate('window.__ready||window.__err'):time.sleep(.5)
    e=g.evaluate('window.__err')
    if e:print(e);sys.exit(1)
    for mode in sys.argv[1].split(','):
        mode,_,lev=mode.partition(':');g.evaluate(AI,[mode,lev or 'hell']);t=time.time()
        for i in range(150):
            g.evaluate('window.__sim(600)')
            r=g.evaluate('({over:__g.over,t:__g.time,done:__g.done,hp:__g.hp,c:__g.caught,st:__g.stat})')
            if r['over'] or time.time()-t>150:break
        L=g.evaluate('__g.log');print('==',lev,mode,{0:'unfinished',1:'WIN',2:'LOSE'}[r['over']],r,g.evaluate('__g.shops.map((s,i)=>__g.mach.filter(m=>m.shop==i&&m.gone).length+"/"+__g.mach.filter(m=>m.shop==i).length).join(" ")'),'real',round(time.time()-t),'s');print(' '.join('|'.join(map(str,x)) for x in L[:70]) if len(sys.argv)>2 else '')
    print(g.evaluate('[document.getElementById("et").textContent,document.getElementById("end").className,document.getElementById("r2").textContent]'))
    b.close()
