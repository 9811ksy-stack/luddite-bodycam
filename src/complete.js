// One file for everything: a menu that opens either game with its own markup, style and code, untouched.
import walkPage from'../index.html?raw';import nightPage from'../night.html?raw';
const menu=document.getElementById('menu_');let on=false;
async function open(go){if(on)return;on=true;const night=go=='night',doc=new DOMParser().parseFromString(night?nightPage:walkPage,'text/html');
 const st=document.createElement('style');st.textContent=doc.querySelector('style').textContent;document.head.append(st);doc.querySelectorAll('script').forEach(s=>s.remove());const f=document.createDocumentFragment();f.append(...[...doc.body.childNodes].map(n=>document.importNode(n,true)));document.body.prepend(f);const $=i=>document.getElementById(i);
 const back=document.createElement('button');back.textContent='처음 화면';back.onclick=()=>{location.href=location.pathname;};
 if(night){back.id='back_';document.body.append(back);for(const c of['#intro','#end']){const b2=document.createElement('button');b2.className='two';b2.textContent='처음 화면';b2.onclick=back.onclick;document.querySelector(c+' .go').append(b2);}}
 else{back.className='t';$('bar').prepend(back);const b3=document.createElement('button');b3.textContent='처음 화면';b3.style.boxShadow='inset 0 0 0 1px #ece6d899';b3.onclick=back.onclick;
  // the menu has already chosen: leave one clear way in
  for(const k of['bWalk','bAuto','bSmash'])if(k!=go)$(k).hidden=true;const g=$(go);g.style.cssText='background:#e8702a;color:#150802;box-shadow:none';document.querySelector('#intro .go').append(b3);$('tS').hidden=false;}
 menu.remove();document.title=night?'가동되지 않는 밤':document.title;window.__want=night?'night':go=='bSmash'?'room':'world';await(night?import('./night.js'):import('./main.js'));}
for(const b of menu.querySelectorAll('[data-go]'))b.onclick=()=>open(b.dataset.go);
const p=new URLSearchParams(location.search).get('play');if(p)open({walk:'bWalk',auto:'bAuto',smash:'bSmash',night:'night'}[p]||'night');
