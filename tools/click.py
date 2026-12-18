# Hammer mode: click fast while pressed against the machines, count blows and the longest time the hammer stays up.
import sys,time
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
    g=b.new_page(viewport={'width':400,'height':240});g.on('pageerror',lambda e:print('PAGEERROR',e));g.goto('http://localhost:4173/?test=1&w=room&q=low');g.wait_for_function('window.__ready')
    print(g.evaluate('''()=>{const s=window.__sm;if(!window.__sim)return 'no sim hook';const out=[];
     for(const [x,z,yaw,pitch,mv] of [[.25,.75,.06,-.35,0],[.9,-.6,.6,-.5,0],[-.8,-1.2,-.5,-.45,0],[.25,-.9,.5,-.6,0],[0,.6,.1,-.4,1]]){s.rewind();for(let i=0;i<400;i++)__sim.step(1/60);__sim.at(x,z,yaw,pitch);let hits=0,up=0,mx=0,last=s.st,clicks=0;const W=s.snd;
      for(let i=0;i<60*12;i++){__sim.key(mv&&i%90<45);if(i%11==0){__sim.down();clicks++;}if(i%11==5)__sim.up();__sim.step(1/60);if(s.st=='recover'&&last=='strike')hits++;last=s.st;if(s.st=='raise'&&!s.down){up++;mx=Math.max(mx,up);}else up=0;}
      out.push(`clicks ${clicks} blows ${hits} longest stuck ${(mx/60).toFixed(2)}s`);}return out.join('\\n');}'''))
    b.close()
