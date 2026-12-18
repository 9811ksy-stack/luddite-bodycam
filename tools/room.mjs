// The smashing room: everything that can break is modelled as separate parts.
import{Mesh,L,rnd,add,sub,mul,mix,norm,len,dot,cross,mat,xf,W}from'./geo.mjs';import P,{BUILD}from'./props.mjs';import{Frac,hammerHands}from'./breakables.mjs';
import{S,chunk,glass,hit,put,FIRE,CAND,light,flame,smoke,floor,win,poster,lights,bakeWorld}from'./stage.mjs';
const OAK=[.95,.85,.75],mk=(n,f)=>{const m=new Frac();f(m);P[n]=m;console.log(n,'parts',m.pm.length,'verts',m.nv);};
const brk=(n,x,z,ry,o)=>{put(n,x,z,ry,o).brk=1;};
mk('b_wide',BUILD.wideframe);mk('b_frame',BUILD.frame);mk('b_net',BUILD.bobbinet);mk('b_barrel',BUILD.barrel);mk('b_crate',BUILD.crate);mk('b_winder',BUILD.winder);mk('b_stool',BUILD.stool);
mk('b_table',m=>{for(let i=0;i<4;i++)m.box(0,.78,-.27+i*.18,1.9,.04,.172,L.beam,OAK,{b:.005});for(const x of[-.85,.85])for(const z of[-.27,.27])m.bar([x,0,z],[x,.76,z],.07,.07,L.beam,OAK,{b:.006});for(const z of[-.27,.27])m.box(0,.7,z,1.64,.1,.03,L.beam,OAK,{b:.004});for(const x of[-.85,.85])m.box(x,.22,0,.04,.06,.5,L.beam,OAK,{b:.004});});
const GC=[[.10,.42,.16],[.62,.30,.05],[.16,.40,.52],[.50,.60,.56]];
const bottle=(n,pf,c)=>mk(n,m=>m.lathe([0,0,0],pf,L.bglass,c));
bottle('b_wine',[[0,.012],[.03,.004],[.043,.004],[.046,.02],[.046,.09],[.046,.15],[.040,.185],[.019,.225],[.0155,.26],[.0155,.285],[.02,.288],[.02,.302],[.014,.302]],GC[0]);
bottle('b_demi',[[0,.01],[.05,.004],[.08,.015],[.1,.07],[.102,.12],[.09,.18],[.06,.22],[.024,.25],[.02,.29],[.027,.294],[.027,.31],[.02,.31]],GC[1]);
bottle('b_globe',[[0,.0],[.03,.003],[.034,.016],[.07,.05],[.092,.1],[.092,.14],[.07,.19],[.03,.222],[.021,.235],[.021,.27],[.029,.275]],GC[3]);
bottle('b_vial',[[0,.004],[.022,.003],[.024,.012],[.024,.07],[.022,.085],[.011,.1],[.011,.118],[.016,.12],[.016,.126]],GC[2]);
mk('b_sash',m=>{const w=1.15,h=1.5;for(const x of[-w/2,w/2])m.box(x,h/2+.02,0,.06,h,.05,L.beam,OAK,{b:.004});for(const y of[.05,h])m.box(0,y,0,w,.06,.05,L.beam,OAK,{b:.004});for(let i=1;i<4;i++)m.box(-w/2+w*i/4,h/2+.02,0,.018,h,.025,L.beam,OAK);for(let j=1;j<4;j++)m.box(0,.05+(h-.05)*j/4,0,w,.018,.025,L.beam,OAK);for(let i=0;i<4;i++)for(let j=0;j<4;j++)m.quad([-w/2+w*i/4,.05+(h-.05)*j/4,0],[w/4,0,0],[0,(h-.05)/4,0],L.bglass,[.2,.25,.22]);});
/* ---------- room ---------- */
chunk('room');const X=3.2,Z0=2.4,Z1=-9,H=3.0;floor(-X,X,Z1,Z0,L.plank,[.95,.86,.76]);
for(const s of[-1,1]){const holes=[];for(let i=0;i<3;i++)holes.push([1.0+i*3.4,1.0,2.5,1.45]);S.wall([s*X,0,Z0],[0,0,-1],Z0-Z1,H,[-s,0,0],s<0?[]:holes,L.brick,[.95,.88,.82],{t:.28,depth:.28});S.wall([s*(X+.3),0,Z0],[0,0,-1],Z0-Z1,H+.5,[s,0,0],s<0?[]:holes,L.brick,W,{t:.8,depth:0});if(s>0)for(const q of holes){win([s*X,0,Z0],[0,0,-1],[-s,0,0],...q,{nx:9,ny:5,g:'clear',d:.2,bar:.02,fr:[.6,.55,.48]});S.box(s*(X-.03),.98,Z0-q[0]-q[2]/2,.2,.04,q[2]+.1,L.beam,W,{b:.006});}hit(s*X,s*(X+.3),Z1,Z0);}
S.wall([-X,0,Z0],[1,0,0],2*X,H,[0,0,-1],[],L.plaster,[.8,.76,.7],{t:.3,depth:0});S.wall([-X,0,Z1],[1,0,0],2*X,H,[0,0,1],[],L.brick,[.9,.84,.78],{t:.28,depth:0});S.quad([-X,H,Z0],[0,0,Z1-Z0],[2*X,0,0],L.plank,[.6,.55,.5],{t:.35});S.box(0,H+.4,-3.3,7.4,.1,13,L.slate,W,{t:3});
for(let z=1.4;z>Z1;z-=1.9)S.bar([-X,H-.12,z],[X,H-.12,z],.2,.24,L.beam,[.75,.7,.66],{b:.025,t:.35});
// hearth, left wall
{const x=-X,z=-4.6;S.box(x+.12,1.2,z-.75,.5,2.4,.3,L.stone,W,{b:.03,t:.3});S.box(x+.12,1.2,z+.75,.5,2.4,.3,L.stone,W,{b:.03,t:.3});S.box(x+.12,1.35,z,.55,.3,1.8,L.stone,W,{b:.04,t:.3});S.box(x+.15,2.2,z,.4,1.5,1.3,L.brick,W,{t:.3});S.box(x+.25,.04,z,.7,.08,1.8,L.stone,W,{b:.02,t:.3});for(let i=0;i<9;i++)S.bar([x+.12+rnd(0,.12),.12+i*.035,z-.35+rnd(0,.1)],[x+.12+rnd(0,.15),.14+i*.035,z+.3+rnd(0,.1)],.07,.07,L.beam,[.16,.11,.09],{b:.015});light([x+.34,.5,z],9,FIRE,1);flame([x+.2,.2,z],.62,1);flame([x+.2,.18,z-.2],.42,1);flame([x+.2,.18,z+.18],.45,1);hit(x,x+.62,z-.95,z+.95);S.box(x+.16,1.55,z,.5,.07,1.95,L.beam,W,{b:.012});}
poster([-1.6,1.65,Z1],[1,0,0],[0,0,1],.55,0,.02);poster([1.5,1.6,Z1],[1,0,0],[0,0,1],.5,2,-.03);
lights.push({p:[0,2.12,-2.6],c:mul([1,.56,.22],15),k:3,fl:1});
{const m=new Mesh();BUILD.lantern(m);m.cyl([0,.36,0],[0,.72,0],.006,.006,L.cloth,[.3,.24,.16],{s:6});P.lamp=m;put('lamp',0,-2.6,0,{y:2.2});}
/* ---------- things to break ---------- */
brk('b_wide',-.35,-2.9,Math.PI-.12);brk('b_net',.1,-6.9,0);brk('b_frame',-2.1,-1.2,2.3);brk('b_table',2.2,-1.3,1.5708);
[['b_wine',-.75],['b_globe',-.52],['b_vial',-.36],['b_demi',-.14],['b_vial',.05],['b_wine',.2],['b_globe',.42],['b_vial',.58],['b_wine',.76]].forEach(([n,t],i)=>brk(n,2.15+(i%2)*.16-.05,-1.3+t,rnd(0,6),{y:.802}));
brk('b_sash',2.25,-4.3,-1.1);brk('b_crate',-2.35,-7.6,.15);brk('b_crate',-2.3,-7.65,-.2,{y:.515,s:1});brk('b_barrel',-1.75,-6.2,0);brk('b_winder',-1.1,.1,1.9);brk('b_stool',1.0,-.3,0);brk('b_demi',1.0,-.3,0,{y:.462});
hammerHands();
bakeWorld('room',{x0:-4,z0:-10,nx:128,nz:208,d:.0625},{arm:false});
