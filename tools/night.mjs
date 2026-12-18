// The stealth game: a hosiery works on a night when nothing is running, and the walled yard around it.
import{Mesh,L,rnd,add,sub,mul,mix,norm,mat,xf,W}from'./geo.mjs';import P,{BUILD}from'./props.mjs';import{Frac,hammerHands}from'./breakables.mjs';
import{S,chunk,extra,put,FIRE,CAND,light,flame,smoke,floor,win,door,house,poster,lights,flames,bakeWorld}from'./stage.mjs';
const OAK=[.95,.85,.75],mk=(n,f)=>{const m=new Frac();f(m);P[n]=m;};
mk('b_wide',BUILD.wideframe);mk('b_frame',BUILD.frame);mk('b_net',BUILD.bobbinet);
const solid=extra.solid=[],block=(x0,x1,z0,z1,h=3)=>solid.push([Math.min(x0,x1),Math.max(x0,x1),Math.min(z0,z1),Math.max(z0,z1),h]);
const X=5,Z0=2,Z1=-12,H=3.5,T=.34,EH=6.3;// inner half-width, ends, ceiling, wall thickness, eaves
/* ---------- the works, inside ---------- */
chunk('in');floor(-X,X,Z1,Z0,L.plank,[.95,.86,.76]);
const SD=[Z0+6.4,0,1.4,2.3],FD=[X+.6,0,1.9,2.4];// side door (west wall) and front door (north wall), measured along each wall
const holeE=[[1.2,1,2.4,1.7],[5.4,1,2.4,1.7],[9.8,1,2.4,1.7]],holeW=[[1.6,1,2.4,1.7],[11.0,1,1.9,1.7],SD],holeN=[[1.3,1,2.2,1.7],FD];
const wash=[1.15,1.08,1.0];
S.wall([X,0,Z0],[0,0,-1],Z0-Z1,H,[-1,0,0],holeE,L.brick,wash,{t:.35,depth:T});S.wall([-X,0,Z0],[0,0,-1],Z0-Z1,H,[1,0,0],holeW,L.brick,wash,{t:.35,depth:T});
S.wall([-X,0,Z1],[1,0,0],2*X,H,[0,0,1],holeN,L.brick,wash,{t:.35,depth:T});S.wall([-X,0,Z0],[1,0,0],2*X,H,[0,0,-1],[],L.brick,wash,{t:.35,depth:0});
for(const q of holeE){win([X,0,Z0],[0,0,-1],[-1,0,0],...q,{nx:8,ny:6,g:'clear',d:.2,bar:.02,fr:[.6,.55,.48]});S.box(X-.03,.98,Z0-q[0]-q[2]/2,.2,.04,q[2]+.1,L.beam,W,{b:.006});}
for(const q of holeW.slice(0,2))win([-X,0,Z0],[0,0,-1],[1,0,0],...q,{nx:7,ny:6,g:'clear',d:.2,bar:.02,fr:[.6,.55,.48]});win([-X,0,Z1],[1,0,0],[0,0,1],...holeN[0],{nx:7,ny:6,g:'clear',d:.2,bar:.02,fr:[.6,.55,.48]});
S.quad([-X,H,Z0],[0,0,Z1-Z0],[2*X,0,0],L.plank,[.75,.68,.6],{t:.4});for(let z=1.1;z>Z1;z-=2.2)S.bar([-X,H-.14,z],[X,H-.14,z],.22,.28,L.beam,[.85,.78,.7],{b:.025,t:.4});
for(const z of[-3.3,-7.7]){S.cyl([0,0,z],[0,H-.28,z],.085,.075,L.iron,[.8,.8,.8],{s:14});S.box(0,.05,z,.32,.1,.32,L.iron,W,{b:.02});S.box(0,H-.33,z,.4,.1,.3,L.iron,W,{b:.02});block(-.12,.12,z-.12,z+.12,1);}
// door leaves stand open against the inside wall
{const leaf=(x,z,w,ax)=>{for(let i=0;i<6;i++){const t=(i+.5)/6*w;const p=ax=='z'?[x,0,z-t]:[x+t,0,z];S.bar(add(p,[0,.04,0]),add(p,[0,2.2,0]),ax=='z'?.04:w/6-.008,ax=='z'?w/6-.008:.04,L.beam,[.42,.5,.42],{b:.004});}};leaf(-X+.06,SD[0]*-1+Z0+1.45,1.35,'z');leaf(2.62,Z1+.06,1.0,'x');}
// stove, bench, stores along the walls
{const x=4.35,z=-6.0;S.box(x,.04,z,1.0,.08,1.1,L.stone,W,{b:.02});S.lathe([x,.08,z],[[.26,0],[.28,.05],[.24,.12],[.25,.75],[.29,.8],[.27,.9],[.1,1.0],[.085,1.05]],L.iron,W,{s:20});S.cyl([x,1.0,z],[x,H,z],.075,.075,L.iron,[.8,.8,.8],{s:12});S.box(x-.25,.42,z,.05,.16,.2,L.iron,[.5,.5,.5]);S.box(x-.262,.42,z,.04,.1,.14,L.fine,[1.9,.7,.15]);light([x-.5,.42,z],2.6,FIRE,1);flame([x-.3,.36,z],.16,1);block(x-.45,5,z-.5,z+.5,1);}
for(const[n,x,z,r,w,d,h]of[['winder',-4.2,-3.2,.2,.35,.6,1],['barrel',4.5,-11.4,0,.35,.35,1],['barrel',4.5,-10.7,1,.35,.35,1],['crate',-4.5,-11.5,.1,.4,.4,.6],['crate',-4.45,1.45,.2,.4,.4,.6],['crate',-3.7,1.5,-.1,.4,.4,.6],['winder',4.2,1.1,2.6,.35,.6,1],['stool',1.2,-9.4,0,0,0,0],['stool',-2.0,-9.0,0,0,0,0]]){put(n,x,z,r);if(w)block(x-w,x+w,z-d,z+d,h);}put('crate',-4.5,1.42,-.2,{y:.515});put('sack',4.5,-.5,.4);put('sack',4.45,-1.05,1.4);block(4.1,5,-1.4,-.1,1);
poster([-1.9,1.75,Z0],[-1,0,0],[0,0,-1],.55,0,.02);poster([1.4,1.7,Z0],[-1,0,0],[0,0,-1],.5,2,-.03);poster([4.0,1.75,Z1],[1,0,0],[0,0,1],.5,1,.02);
const hang=(x,y,z,I)=>{put('lantern',x,z,rnd(0,3),{y});S.cyl([x,y+.37,z],[x,H-.1,z],.006,.006,L.cloth,[.3,.24,.16],{s:6});light([x,y+.11,z],I,CAND,0);flame([x,y+.1,z],.05,2);};
hang(-1.6,2.25,-2.2,9);hang(1.5,2.25,-8.6,9);
/* ---------- shell ---------- */
chunk('shell');const O=X+T,up=[[1.2,3.9,1.6,1.5],[4.6,3.9,1.6,1.5],[8.0,3.9,1.6,1.5],[11.2,3.9,1.6,1.5]],bc=[1.0,.93,.9];
for(const s of[-1,1]){const lo=(s>0?holeE:holeW).map(q=>[q[0]+T,...q.slice(1)]),hi=up.map(q=>[q[0]+T,...q.slice(1)]);S.wall([s*O,0,Z0+T],[0,0,-1],Z0-Z1+2*T,EH,[s,0,0],lo.concat(hi),L.brick,bc,{t:.55,depth:.12});for(const q of hi)win([s*O,0,Z0+T],[0,0,-1],[s,0,0],...q,{nx:6,ny:5,g:'dark'});for(const q of lo.concat(hi))if(q[1])S.box(s*(O+.02),q[1]-.05,Z0+T-q[0]-q[2]/2,.18,.09,q[2]+.2,L.stone,W,{b:.01});for(const q of lo.concat(hi))S.box(s*(O+.012),q[1]+q[3]+.1,Z0+T-q[0]-q[2]/2,.05,.2,q[2]+.1,L.brick,[.85,.78,.74],{t:.4});}
{const lo=holeN.map(q=>[q[0]+T,...q.slice(1)]),hi=[[.9,3.9,1.6,1.5],[3.4,3.9,1.6,1.5],[5.9,3.9,1.6,1.5],[8.3,3.9,1.6,1.5]];S.wall([-O,0,Z1-T],[1,0,0],2*O,EH,[0,0,-1],lo.concat(hi),L.brick,bc,{t:.55,depth:.12});for(const q of hi)win([-O,0,Z1-T],[1,0,0],[0,0,-1],...q,{nx:6,ny:5,g:'dark'});for(const q of lo.concat(hi)){if(q[1])S.box(-O+q[0]+q[2]/2,q[1]-.05,Z1-T-.02,q[2]+.2,.09,.18,L.stone,W,{b:.01});S.box(-O+q[0]+q[2]/2,q[1]+q[3]+.1,Z1-T-.012,q[2]+.1,.2,.05,L.brick,[.85,.78,.74],{t:.4});}S.box(-O+lo[1][0]+lo[1][2]/2,.06,Z1-T-.25,2.3,.12,.5,L.stone,W,{b:.02});S.box(-X+FD[0]+FD[2]/2,3.15,Z1-T-.06,3.4,.42,.06,L.plank,[.35,.4,.36],{b:.01});}
S.wall([-O,0,Z0+T],[1,0,0],2*O,EH,[0,0,1],[],L.brick,bc,{t:1.2,depth:0});
{const r=2.7,zc=(Z0+Z1)/2,hz=(Z0-Z1)/2+T+.15;for(const s of[-1,1])S.obox([s*O/2*1.02,EH+r/2,zc],[s*(O/2+.18),-r/2-.09,0],[0,.05,0],[0,0,hz],L.slate,W,{t:.9});for(const[z,n]of[[Z0+T,1],[Z1-T,-1]]){const q=[[-O,EH,z],[O,EH,z],[0,EH+r,z]].map(p=>S.vert(p,[0,0,n],p[0]/2,p[1]/2,bc,L.brick));n>0?S.tri(q[0],q[1],q[2]):S.tri(q[0],q[2],q[1]);}S.box(0,EH+r+.03,zc,.3,.1,2*hz,L.stone,[.7,.7,.7],{t:1});S.box(3.2,EH+2.4,-6,.8,2.6,.8,L.brick,bc,{t:.8});smoke([3.2,EH+3.8,-6],.5,5,.3);}
block(X,O,Z1-T,Z0+T);block(-O,O,Z0,Z0+T);block(-O,-X,Z0,Z0-SD[0]);block(-O,-X,Z0-SD[0]-SD[2],Z1-T);block(-O,-X+FD[0],Z1-T,Z1);block(-X+FD[0]+FD[2],O,Z1-T,Z1);
/* ---------- yard ---------- */
chunk('yard');const YX=20,YN=-42;extra.yard=[YX,YN];for(const[a,b,c,d]of[[-YX-.3,-O+.36,YN-7,Z0+.4],[O-.36,YX+.3,YN-7,Z0+.4],[-O+.3,O-.3,YN-7,Z1-T+.36]])floor(a,b,c,d,L.cobble);
const pw=(o,u,w,n,holes=[])=>{S.wall(o,u,w,2.7,n,holes,L.brick,[.85,.8,.78],{t:.8,depth:.3});};
pw([YX,0,Z0],[0,0,-1],Z0-YN,[-1,0,0]);pw([YX+.3,0,Z0],[0,0,-1],Z0-YN,[1,0,0]);S.box(YX+.15,2.75,(Z0+YN)/2,.44,.12,Z0-YN,L.stone,W,{t:1,b:.02});
for(const s of[-1,1]){pw([s>0?O:-YX,0,Z0+T],[1,0,0],YX-O,[0,0,-1]);S.box(s*(YX+O)/2,2.75,Z0+T+.15,YX-O,.12,.44,L.stone,W,{t:1,b:.02});}
// north wall with the works gate, shut for the night
{const g=[YX-1.9+1.5,0,3.8,2.7];S.wall([-YX,0,YN],[1,0,0],2*YX,2.7,[0,0,1],[g],L.brick,[.85,.8,.78],{t:.8,depth:.3});for(const s of[-1,1]){S.box(1.5+s*2.15,1.6,YN+.1,.5,3.2,.6,L.stone,W,{b:.04,t:.4});S.box(1.5+s*2.15,3.28,YN+.1,.66,.16,.74,L.stone,W,{b:.03});}for(let i=0;i<22;i++)S.bar([1.5-1.82+i*.1735,.08,YN+.05],[1.5-1.82+i*.1735,2.6+.35*Math.sin(i/21*Math.PI),YN+.05],.035,.035,L.iron,[.7,.7,.7]);for(const y of[.35,1.4,2.45])S.box(1.5,y,YN+.05,3.7,.07,.05,L.iron,[.7,.7,.7]);
 S.box((-YX+1.5-1.9)/2,2.75,YN-.12,YX+1.5-1.9,.12,.44,L.stone,W,{t:1,b:.02});S.box((YX+3.4)/2,2.75,YN-.12,YX-3.4,.12,.44,L.stone,W,{t:1,b:.02});
 put('lantern',1.5+2.15,YN+.1,0,{y:3.36,s:1.6});light([3.65,3.62,YN+.45],16,CAND,0);flame([3.65,3.5,YN+.1],.07,2);}
block(YX,YX+1,YN,Z0);block(-YX-1,-YX,YN,Z0);block(-YX,YX,YN-1,YN);block(-YX,-O,Z0,Z0+1);block(O,YX,Z0,Z0+1);
for(const[z,w,lit]of[[2.4,9.5,[1]],[-7.1,8.5,[]],[-15.6,12.6,[2]],[-28.2,9,[]],[-37.2,11,[1]]])house(-1,z,w,{X:YX+.02,fl:3,lit,c:[.8,.76,.74]});
// watch-fire where the constable warms his hands
{const x=3.6,z=-20.5;for(let i=0;i<10;i++){const a=i*.628;S.bar([x+Math.cos(a)*.24,.25,z+Math.sin(a)*.24],[x+Math.cos(a)*.34,.8,z+Math.sin(a)*.34],.018,.018,L.iron,W);}for(const[y,r]of[[.27,.25],[.55,.3],[.8,.345]])for(let i=0;i<16;i++){const a=i/16*6.283,b=(i+1)/16*6.283;S.bar([x+Math.cos(a)*r,y,z+Math.sin(a)*r],[x+Math.cos(b)*r,y,z+Math.sin(b)*r],.02,.025,L.iron,W);}for(const a of[.5,2.6,4.7])S.bar([x+Math.cos(a)*.1,.3,z+Math.sin(a)*.1],[x+Math.cos(a)*.36,0,z+Math.sin(a)*.36],.025,.025,L.iron,W);for(let i=0;i<14;i++)S.box(x+rnd(-.2,.2),.45+rnd(0,.25),z+rnd(-.2,.2),.12,.09,.11,L.fine,i%3?[.06,.05,.05]:[1.8,.5,.1],{b:.02});light([x,1.1,z],17,FIRE,1);flame([x,.6,z],.75,1);flame([x+.12,.6,z-.08],.5,1);smoke([x,1.5,z],.3,4,.3);block(x-.35,x+.35,z-.35,z+.35,.9);}
/* ---------- hiding places: p = where you crouch, out = where you step out ---------- */
const hide=extra.hide=[];const hid=(name,p,y,yaw,out,r=1.5)=>hide.push({name,p,y,yaw,out,r});
// 1 under the waggon
put('cart',-9.2,-18.2,1.2);block(-10.4,-8.0,-19.1,-17.3,.9);for(const[a,b]of[[-9.7,-18.5],[-9.0,-18.1],[-8.6,-18.4]])put('sack',a,b,rnd(0,6),{y:.85,s:.8});hid('수레 밑',[-9.1,-18.15],.46,-.9,[-9.0,-16.8],1.9);
// 2 behind the wool sacks
for(const[a,b,y]of[[-18.6,-8.7,0],[-18.5,-9.35,0],[-18.6,-10.0,0],[-18.55,-10.6,0],[-18.55,-9.0,.62],[-18.5,-9.7,.62],[-18.55,-10.3,.62]])put('sack',a,b,rnd(0,6),{y,s:1.05});block(-19,-18.2,-11,-8.35,1.3);hid('양모 자루 뒤',[-19.45,-9.7],.95,-1.57,[-18.9,-11.6],2);
// 3 coal shed
{const x=18.9,z=-2.6,w=1.9,h=2.1;for(const[a,b,c,d]of[[x,z+w/2,w,.06],[x-w/2,z,.06,w]])S.box(a,h/2,b,c,h,d,L.plank,[.7,.66,.62],{t:.4});for(let i=0;i<4;i++)S.box(x-w/2+.12+i*.16,h/2,z-w/2,.14,h,.04,L.beam,[.5,.5,.46],{b:.004});S.obox([x,h+.12,z],[w/2+.12,.1,0],[0,.04,0],[0,0,w/2+.12],L.slate,W,{t:.4});for(let i=0;i<60;i++)S.box(x+.75-Math.abs(rnd(0,.6)),rnd(.05,.45),z+rnd(-.2,.85),rnd(.1,.22),rnd(.08,.18),rnd(.1,.2),L.fine,[.07,.07,.08],{b:.03});block(x-w/2-.05,YX,z-w/2-.05,z+w/2+.05,2.1);hid('석탄 헛간',[18.95,-2.75],1.25,.75,[18.9,-4.1],1.5);}
// 4 casks and packing cases
for(const[n,a,b,r]of[['barrel',8.3,-15.2,0],['barrel',8.35,-14.5,1],['barrel',8.3,-13.8,2],['crate',8.9,-15.95,.2],['crate',8.2,-15.95,-.1]])put(n,a,b,r);put('crate',8.5,-15.95,.4,{y:.515});put('barrel',8.3,-14.85,1,{y:.9});block(7.85,8.75,-16.4,-13.4,1.2);block(8.75,9.3,-16.4,-15.55,1);hid('술통 뒤',[9.15,-14.55],.8,1.57,[9.9,-13.9],1.7);
// 5 straw heap
{const c=[18.2,0,-22.6];const m=S,n0=m.nv;S.lathe([c[0],0,c[2]],[[1.45,0],[1.38,.35],[1.15,.8],[.75,1.2],[.3,1.42],[0,1.46]],L.mud,[2.2,1.75,.85],{s:26});for(let i=0;i<420;i++){const a=rnd(0,6.28),h=Math.pow(rnd(0,1),.8)*1.38,r=1.46*Math.sqrt(Math.max(0,1-Math.pow(h/1.46,1.5)))+.02;const p=[c[0]+Math.cos(a)*r,h,c[2]+Math.sin(a)*r],d=norm([rnd(-1,1)+Math.cos(a)*.4,rnd(-.7,.2),rnd(-1,1)+Math.sin(a)*.4]);S.bar(p,add(p,mul(d,rnd(.18,.4))),.012,.006,L.fine,mul([.9,.68,.3],rnd(.6,1.2)));}block(16.85,19.5,-23.9,-21.3,1.4);hid('짚더미 속',[17.15,-21.7],.72,.75,[16.2,-21.5],2.3);}
// 6 cordwood
{const x=-8.2,z=.4;for(let j=0;j<6;j++)for(let i=0;i<9-(j>>1);i++){const a=x-1.25+i*.3+(j%2)*.15+(j>>1)*.0;S.cyl([a,.15+j*.235,z-.5+rnd(-.05,.05)],[a+rnd(-.02,.02),.15+j*.235,z+.5+rnd(-.05,.05)],rnd(.12,.15),rnd(.12,.15),L.beam,mul([.8,.68,.55],rnd(.7,1.1)),{s:9});}block(x-1.5,x+1.5,z-.6,z+.6,1.35);hid('장작더미 뒤',[-8.2,1.35],1.56,0,[-6.1,1.2],2);}
// dressing
for(const[n,a,b,r,y]of[['barrel',6.0,-11.9,0],['crate',6.0,-9.6,.3],['barrel',-6.0,-4.6,2],['crate',19.4,-7.0,.1],['crate',19.4,-7.7,.2],['barrel',19.4,-8.4,0],['barrel',-12.6,-13.5,0],['barrel',-13.2,-13.9,1],['crate',3.0,-31.5,.4],['barrel',12.4,-2.0,0],['crate',11.6,-1.4,.3]]){put(n,a,b,r);block(a-.35,a+.35,b-.35,b+.35,.9);}
/* ---------- hiding indoors ---------- */
{const x=4.55,z=-7.12,w=1.05,h=2.05;chunk('press');for(const q of[-1,1])S.box(x,h/2,z+q*w/2,.8,h,.04,L.beam,OAK,{b:.004});S.box(x+.39,h/2,z,.03,h,w,L.plank,OAK,{t:.4});S.box(x,h,z,.88,.06,w+.1,L.beam,OAK,{b:.01});S.box(x,.06,z,.8,.08,w,L.beam,OAK);S.box(x-.41,h/2,z-.31,.04,h-.14,.42,L.beam,[.8,.7,.6],{b:.006});S.box(x-.41,h/2,z+.33,.04,h-.14,.38,L.beam,[.8,.7,.6],{b:.006});block(4.1,5,z-w/2-.03,z+w/2+.03,2.05);hid('옷장 속',[4.5,-7.1],1.42,1.57,[3.55,-7.1],1.4);}
{const x=.4,z=1.35;S.box(x,.8,z,2.2,.05,.8,L.beam,OAK,{b:.006});for(const a of[-1,1])for(const b of[-1,1])S.box(x+a*1.0,.39,z+b*.32,.08,.78,.08,L.beam,OAK,{b:.006});S.box(x,.67,z-.41,2.1,.28,.015,L.cloth,[.5,.46,.38]);S.box(x+.3,.87,z,.5,.1,.35,L.cloth,[.7,.2,.15],{b:.03});S.box(x-.5,.87,z+.1,.45,.09,.3,L.cloth,[.25,.35,.55],{b:.03});block(x-1.1,x+1.1,z-.4,2,.85);hid('작업대 밑',[.4,1.3],.40,-.4,[.4,.45],1.5);}
/* ---------- the north yard ---------- */
chunk('north');
// 7 dyed cloth stretched on tenter frames
for(const[z,cs]of[[-27.4,[[.16,.26,.55],[.55,.14,.1],[.62,.58,.48]]],[-29.4,[[.62,.58,.48],[.16,.26,.55],[.5,.36,.12]]]]){for(let i=0;i<4;i++)S.box(-12.2+i*2.4,1.05,z,.09,2.1,.09,L.beam,OAK,{b:.008});for(const y of[.28,2.0])S.box(-8.6,y,z,7.3,.07,.06,L.beam,OAK,{b:.006});cs.forEach((c,i)=>S.box(-11+i*2.4,1.14,z,2.28,1.66,.015,L.cloth,c,{t:.4}));block(-12.3,-4.9,z-.08,z+.08,2.1);}hid('널어 둔 천 사이',[-8.2,-28.4],1.1,-1.57,[-4.2,-28.4],3.2);
// 8 stable
{const a=-19.9,b=-16.0;for(const z of[-35.4,-30.2]){S.box((a+b)/2,1.25,z,b-a,2.5,.1,L.plank,[.7,.64,.58],{t:.5});block(a,b,z-.08,z+.08,2.5);}for(const z of[-35.3,-32.8,-30.3])S.box(b,1.3,z,.16,2.6,.16,L.beam,OAK,{b:.01});S.box(b,2.6,-32.8,.16,.18,5.4,L.beam,OAK,{b:.01});S.obox([(a+b)/2-.1,2.95,-32.8],[(b-a)/2+.35,-.35,0],[0,.04,0],[0,0,2.9],L.slate,W,{t:.6});S.box(a+.5,.75,-32.8,.6,.12,4.8,L.plank,OAK);S.box(a+.8,.6,-32.8,.05,.42,4.8,L.plank,OAK);S.lathe([-17.6,0,-34.3],[[.95,0],[.9,.4],[.65,.8],[.25,1.02],[0,1.05]],L.mud,[2.2,1.75,.85],{s:20});for(let i=0;i<150;i++){const t=rnd(0,6.28),h=rnd(0,.95),r=.95*Math.sqrt(1-Math.pow(h/1.06,1.5))+.02,p=[-17.6+Math.cos(t)*r,h,-34.3+Math.sin(t)*r];S.bar(p,add(p,mul(norm([rnd(-1,1)+Math.cos(t)*.4,rnd(-.6,.2),rnd(-1,1)+Math.sin(t)*.4]),rnd(.15,.35))),.012,.006,L.fine,mul([.9,.68,.3],rnd(.6,1.2)));}block(-18.5,-16.7,-35.3,-33.4,1.05);hid('마구간 구석',[-18.8,-34.4],1.15,-2.2,[-18.0,-32.6],2);}
// 9 well
{const x=8.2,z=-25.2;S.lathe([x,0,z],[[.8,0],[.78,.8],[.82,.9],[.58,.9],[.56,.1],[0,.1]],L.stone,[.95,.95,.95],{s:24});for(const s of[-1,1])S.box(x+s*.72,1.2,z,.1,2.1,.1,L.beam,OAK,{b:.01});S.cyl([x-.7,1.65,z],[x+.7,1.65,z],.07,.07,L.beam,OAK,{s:10});for(const s of[-1,1])S.obox([x,2.35,z+s*.4],[1.05,0,0],[0,.025,0],[0,-.24,.5*s],L.slate,W,{t:.5});block(x-.85,x+.85,z-.8,z+.8,.9);hid('우물 뒤',[8.3,-26.45],.9,2.9,[9.9,-26.8],2);}
// 10 dye vats
for(const[x,z]of[[15.5,-12],[17.5,-12.6],[17.2,-10.4]]){S.lathe([x,0,z],[[.9,0],[.86,1.2],[.78,1.2],[.8,.12],[0,.12]],L.plank,[.55,.6,.8],{s:26});for(const y of[.15,.62,1.02])S.cyl([x,y,z],[x,y+.06,z],.905-y*.03,.905-y*.03,L.iron,W,{s:26,cap:false});block(x-.85,x+.85,z-.85,z+.85,1.2);}hid('염색 통 속',[15.5,-12],1.3,1.2,[13.9,-12],1.9);
// 11 warehouse and the gap behind it
{const x0=9,x1=15.2,z0=-30,z1=-36.5,h=3.1;for(const[o,u,w,n,g]of[[[x0,0,z0],[1,0,0],x1-x0,[0,0,1],[[2.2,0,1.8,2.2]]],[[x0,0,z1],[1,0,0],x1-x0,[0,0,-1],[]],[[x0,0,z0],[0,0,-1],z0-z1,[-1,0,0],[[2.4,1.1,1.5,1.2]]],[[x1,0,z0],[0,0,-1],z0-z1,[1,0,0],[]]]){S.wall(o,u,w,h,n,g,L.brick,[.95,.85,.8],{t:.6,depth:.15});for(const q of g)q[1]?win(o,u,n,...q,{nx:6,ny:5,g:'dark'}):door(o,u,n,q[0],q[2],q[3],[.4,.46,.4]);}const zc=(z0+z1)/2,hw=(x1-x0)/2,xc=(x0+x1)/2;for(const s of[-1,1])S.obox([xc+s*hw/2,h+.75,zc],[s*(hw/2+.15),-.83,0],[0,.05,0],[0,0,(z0-z1)/2+.2],L.slate,W,{t:.8});for(const[z,n]of[[z0,1],[z1,-1]]){const q=[[x0,h,z],[x1,h,z],[xc,h+1.5,z]].map(p=>S.vert(p,[0,0,n],p[0]/2,p[1]/2,[.95,.85,.8],L.brick));n>0?S.tri(q[0],q[1],q[2]):S.tri(q[0],q[2],q[1]);}block(x0,x1,z1,z0);
 put('lantern',x0+1.5,z0+.18,0,{y:2.35});light([x0+1.5,2.4,z0+.45],11,CAND,0);flame([x0+1.5,2.45,z0+.18],.05,2);
 for(let j=0;j<6;j++)for(let i=0;i<5;i++)S.box(17.2+i*.33,.14+j*.27,-33.2,.28,.2,4.4+rnd(-.2,.2),L.beam,mul([.9,.75,.6],rnd(.75,1.1)),{b:.012,t:.5});block(17.0,18.8,-35.5,-31,1.7);hid('창고 뒤 틈',[16.1,-33.4],1.3,3.1,[16.1,-29.9],3);}
// 12, 13 bushes along the wall
for(const[x,z,r,yw,o]of[[-17.6,-40.3,1.15,3.6,[-15.6,-39.3]],[12.4,-40.4,1.1,3.2,[10.6,-39.4]],[19.0,-15.8,.9,0,0],[-3.9,-41.2,.7,0,0]]){for(let i=0;i<9;i++){const a=rnd(0,6.28),q=[x+Math.cos(a)*r*.55,0,z+Math.sin(a)*r*.4];S.bar(q,add(q,[rnd(-.3,.3),rnd(.7,1.1),rnd(-.3,.3)]),.03,.02,L.beam,[.5,.42,.36]);}for(let i=0;i<900;i++){const a=rnd(0,6.28),b=Math.acos(rnd(-.1,1)),k=rnd(.8,1.08),n=[Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)],p=[x+n[0]*r*k,.5+n[1]*r*.72*k,z+n[2]*r*.75*k],u=norm([rnd(-1,1),rnd(-.6,.6),rnd(-1,1)]);if(o&&Math.hypot(p[0]-x-(o[0]>x?.35:-.35),p[1]-.95,p[2]-z-.45)<.42)continue;const e=mul(u,rnd(.08,.15)),f=mul(norm([n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]]),rnd(.05,.09));S.quad(add(p,mul(add(e,f),-.5)),e,f,L.fine,mul([.16,.26,.10],rnd(.6,1.4)));}block(x-r*.8,x+r*.8,z-r*.6,z+r*.6,1.2);if(o)hid('덤불 속',[x+(o[0]>x?.35:-.35),z+.45],.95,yw,o,2.5);}
// 14 packing cases
for(const[a,b,y,r]of[[-16.2,-3.6,0,.1],[-15.45,-3.7,0,-.1],[-14.7,-3.6,0,.05],[-16.1,-3.6,.515,-.1],[-15.4,-3.7,.515,.12],[-14.1,-2.9,0,1.5]])put('crate',a,b,r,{y});block(-16.6,-14.3,-4.1,-3.2,1.05);block(-14.5,-13.7,-3.3,-2.5,.55);hid('나무 상자 뒤',[-15.4,-2.65],1.15,0,[-15.4,-1.5],1.9);
// 15 stacked bricks
for(const[a,h]of[[-2.6,7],[-1.6,10],[-.6,8]])for(let j=0;j<h;j++)S.box(a+rnd(-.02,.02),.06+j*.115,-37.6+rnd(-.02,.02),.92,.1,.7,L.brick,mul([1.05,.85,.78],rnd(.85,1.1)),{b:.008,t:.5});block(-3.1,-.1,-38,-37.2,1.1);hid('벽돌 더미 뒤',[-1.6,-38.6],1.22,3.14,[.5,-38.9],2.3);
// lamp post in the middle of the west yard
{const x=-13.4,z=-24.5;S.cyl([x,0,z],[x,2.7,z],.07,.05,L.iron,[.8,.8,.8],{s:12});S.cyl([x,0,z],[x,.25,z],.14,.1,L.iron,W,{s:12});put('lantern',x,z,.3,{y:2.7,s:1.5});light([x,3.0,z],13,CAND,0);flame([x,2.83,z],.07,2);block(x-.1,x+.1,z-.1,z+.1,1);}
for(const h of hide)for(const b of solid)if(h.out[0]>b[0]-.36&&h.out[0]<b[1]+.36&&h.out[1]>b[2]-.36&&h.out[1]<b[3]+.36)console.log('!! exit blocked',h.name,b);console.log('hiding places',hide.length);
// the sleeping town beyond the gate
chunk('town');{const z=YN-7,holes=[],ws=[];for(let f=0;f<3;f++)for(let i=0;i<16;i++)ws.push([1.2+i*2.8,1+f*2.6,1.3,1.5,(i*7+f*3)%17==4]);S.wall([-23,0,z],[1,0,0],46,9,[0,0,1],ws.map(q=>q.slice(0,4)),L.brick,[.8,.75,.72],{t:1.4,depth:.15});for(const q of ws){win([-23,0,z],[1,0,0],[0,0,1],...q.slice(0,4),{nx:4,ny:5,g:q[4]?'lit':'dark',gc:q[4]?[1,.62,.28]:W});if(q[4])light([-23+q[0]+.65,q[1]+.75,z+.4],1.4,CAND,0);}S.obox([0,10.1,z-2.2],[23.2,0,0],[0,.06,0],[0,1.2,-2.4],L.slate,W,{t:1.6});S.cyl([9,9,z-3],[9,21,z-3],1.0,.72,L.brick,[.8,.72,.68],{s:22});S.cyl([9,20.4,z-3],[9,21,z-3],.86,.86,L.brick,[.7,.62,.58],{s:22});smoke([9,21.4,z-3],1.4,11,.5);}
/* ---------- machines to break, people ---------- */
extra.machines=['넓은 편직기','편직기','레이스기','넓은 편직기','편직기'];
for(const[n,x,z,r]of[['b_wide',-3.1,-9.3,2.7],['b_frame',3.2,-9.6,-2.6],['b_net',0,-5.5,0],['b_wide',3.0,-2.6,-2.9],['b_frame',-3.0,-.6,2.5]])put(n,x,z,r).brk=1;
for(const[n,x,z]of[['constable',1.5,-36],['owner',9,-11]]){const q=put(n,x,z,Math.PI,{anim:5,ph:0,sp:0});q.dyn=1;}
extra.dyn={lights:[lights.length,lights.length+1],flame:flames.length};light([0,-60,0],1.5,CAND,2);light([0,-60,0],1.5,CAND,2);flame([0,-60,0],.05,2);
hammerHands();
bakeWorld('night',{x0:-20.5,z0:-49.5,nx:328,nz:416,d:.125},{arm:false});
