// The smashing room: everything that can break is modelled as separate parts.
import{Mesh,L,rnd,add,sub,mul,mix,norm,len,dot,cross,mat,xf,W}from'./geo.mjs';import P,{BUILD,load}from'./props.mjs';
import{S,chunk,glass,hit,put,FIRE,CAND,light,flame,smoke,floor,win,poster,lights,bakeWorld}from'./stage.mjs';
const WOOD=new Set([L.beam,L.plank]),SOFT=new Set([L.cloth,L.knit]);
// material code: 0 wood 1 iron 2 needle 3 glass 4 cloth
class Frac extends Mesh{constructor(){super();this.pt=[];this.pm=[];this.in=0;}
 vert(...a){this.pt.push(this.pm.length-1);return super.vert(...a);}
 part(l,size,fn){if(this.in)return fn();this.pm.push(l==L.bglass?3:SOFT.has(l)?4:l==L.iron||l==L.metal?(size<.0012?2:1):0);this.in=1;fn();this.in=0;}
 obox(c,X,Y,Z,l,col,o={}){if(this.in)return super.obox(c,X,Y,Z,l,col,o);const E=[X,Y,Z],H=E.map(len),k=H.indexOf(Math.max(...H)),Lg=H[k]*2,vol=8*H[0]*H[1]*H[2]*(H[k]>.12?1.6:1);
  if(!WOOD.has(l)||Lg<.34)return this.part(l,vol,()=>super.obox(c,X,Y,Z,l,col,o));const n=Math.min(6,Math.ceil(Lg/.27)),D=norm(E[k]),cut=[0];for(let i=1;i<n;i++)cut.push((i+rnd(-.28,.28))/n);cut.push(1);const uo=[rnd(),rnd()],sd=rnd(0,99);
  for(let i=0;i<n;i++){const a=-H[k]+Lg*cut[i],b=-H[k]+Lg*cut[i+1],s=this.nv,e=E.slice();e[k]=mul(D,(b-a)/2);this.part(l,vol,()=>super.obox(add(c,mul(D,(a+b)/2)),...e,l,col,{...o,b:0,uo:[uo[0],uo[1]+a/2],t:.05}));
   // splintered, interlocking ends
   for(let q=s;q<this.nv;q++){const p=this.p.slice(q*3,q*3+3),r=sub(p,c),t=dot(r,D);for(const[cc,ok]of[[a,i>0],[b,i<n-1]])if(ok&&Math.abs(t-cc)<.016){const z=Math.sin(dot(r,[91,57,73])*2.3+sd+cc*40)*.5+Math.sin(dot(r,[211,167,139])+cc*9)*.5,w=z*Math.min(.055,Math.min(b-a,.2)*.3);for(let m=0;m<3;m++)this.p[q*3+m]+=D[m]*w;if(Math.abs(dot(this.n.slice(q*3,q*3+3),D))>.6)for(let m=0;m<3;m++)this.c[q*3+m]=Math.min(1.95,this.c[q*3+m]*1.9+.35);}}}}
 cyl(a,b,r0,r1,l,c,o={}){if(this.in)return super.cyl(a,b,r0,r1,l,c,o);const h=len(sub(b,a)),n=(WOOD.has(l)||SOFT.has(l))&&h>.45?Math.ceil(h/.3):1;for(let i=0;i<n;i++)this.part(l,r0*r0*h*3.1,()=>super.cyl(mix(a,b,i/n),mix(a,b,(i+1)/n),r0+(r1-r0)*i/n,r0+(r1-r0)*(i+1)/n,l,c,o));}
 lathe(ctr,pf,l,c,o={}){if(this.in||!(l==L.bglass||l==L.plank))return this.part(l,.01,()=>super.lathe(ctr,pf,l,c,o));const gl=l==L.bglass,s=gl?8:14,cells=[];const sub_=gl?3:1;
  for(let i=0;i<s;i++)for(let j=0;j<(gl?pf.length-1:1);j++){const g=gl?i+','+(j>>1)+','+(rnd()<.5?0:j&1):i+'';(cells[g]??=[]).push([i,j]);}
  for(const g in cells)this.part(l,.01,()=>{for(const[i,j0]of cells[g])for(let j=j0;j<(gl?j0+1:pf.length-1);j++)for(let u=0;u<sub_;u++){const A=q=>(i+q)/s*6.28318,V=(q,m)=>{const[r,y]=pf[m],P0=pf[Math.max(0,m-1)],N=pf[Math.min(pf.length-1,m+1)],t=[N[0]-P0[0],N[1]-P0[1]],nl=Math.hypot(...t)||1,ang=A(q);return this.vert(add(ctr,[Math.cos(ang)*r,y,Math.sin(ang)*r]),norm([Math.cos(ang)*t[1]/nl,-t[0]/nl,Math.sin(ang)*t[1]/nl]),q*.3+i*.1,y,c,l);};const a=V(u/sub_,j),b=V(u/sub_,j+1),d=V((u+1)/sub_,j+1),e=V((u+1)/sub_,j);this.tri(a,b,d);this.tri(a,d,e);}});}
 quad(o,e1,e2,l,c,p={}){if(this.in)return super.quad(o,e1,e2,l,c,p);const a=len(e1),b=len(e2);
  if(l==L.bglass){const n=norm(cross(e1,e2)),P_=(u,v)=>add(o,add(mul(e1,u),mul(e2,v))),m=[rnd(.3,.7),rnd(.3,.7)],ed=[];for(let k=0;k<4;k++){const C=[[0,0],[1,0],[1,1],[0,1]],A=C[k],B=C[(k+1)%4];ed.push(A);const q=rnd(.3,.7);ed.push([A[0]+(B[0]-A[0])*q,A[1]+(B[1]-A[1])*q]);}for(let k=0;k<ed.length;k++)this.part(l,.01,()=>{const r=[m,ed[k],ed[(k+1)%ed.length]].map(([u,v])=>this.vert(P_(u,v),n,u,v,c,l));this.tri(...r);});return;}
  if(e1[0]<0)return;const nu=Math.max(1,Math.round(a/.24)),nv=Math.max(1,Math.round(b/.24));for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)this.part(l,.01,()=>super.quad(add(o,add(mul(e1,i/nu),mul(e2,j/nv))),mul(e1,1/nu),mul(e2,1/nv),l,c,{uo:[i*a/nu*4%1,j*b/nv*4%1]}));}}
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
/* ---------- both hands on the great hammer ---------- */
{const s=load('fig','grip'),m=new Mesh();m.ao=[];m.tint=[];m.tor=[];const gl=[.065,1.003,.386],gr=[-.108,1.143,.502],D=norm(sub(gr,gl));const A=[{w:[.10,1.0,.34],e:[.30,.98,.08]},{w:[-.14,1.12,.46],e:[-.34,.98,.20]}];const sel=i=>{const p=s.p.slice(i*3,i*3+3);for(const a of A){const d=norm(sub(a.e,a.w)),r=sub(p,a.w),t=dot(r,d),q=len(sub(r,mul(d,t)));if(t<.2&&t>-.16&&q<.12)return a;}return null;};const mp={};
 for(let t=0;t<s.ix.length;t+=3){const q=s.ix.slice(t,t+3),a=q.map(sel);if(a.some(x=>!x)||a[0]!=a[1]||a[1]!=a[2])continue;for(const i of q){if(mp[i]===undefined){mp[i]=m.nv;let p=s.p.slice(i*3,i*3+3);const d=norm(sub(a[0].e,a[0].w)),tt=dot(sub(p,a[0].w),d);if(s.l[i]==13&&tt>-.006){s.l[i]=9;s.c[i*3]=.34;s.c[i*3+1]=.31;s.c[i*3+2]=.25;}if(tt>.1)p=add(p,mul(add(d,[0,-.25,0]),(tt-.1)*10));m.p.push(...p);m.n.push(...s.n.slice(i*3,i*3+3));m.uv.push(s.uv[i*2],s.uv[i*2+1]);m.c.push(...s.c.slice(i*3,i*3+3));m.l.push(s.l[i]);m.arm.push(0);m.ao.push(s.ao[i]);m.tint.push(0);m.tor.push(0);}m.ix.push(mp[i]);}}
 const k=m.nv;m.cyl(add(gl,mul(D,-.12)),add(gr,mul(D,.60)),.0165,.0175,L.beam,[1.7,1.45,1.1],{s:12,t:.1});const h=add(gr,mul(D,.58)),u=norm(cross(D,[0,1,0])),v=norm(cross(u,D));const F=norm(add(mul(v,.9),mul(u,.3)));m.obox(h,mul(F,.125),mul(norm(cross(D,F)),.052),mul(D,.052),L.iron,W,{b:.014,t:.05});for(const q of[-1,1])m.obox(add(h,mul(F,q*.122)),mul(F,.008),mul(norm(cross(D,F)),.048),mul(D,.048),L.metal,[.42,.42,.43],{b:.006});
 for(let i=k;i<m.nv;i++){m.ao.push(1);m.tint.push(0);m.tor.push(0);}m.grip=gr;m.shaft=D;m.pivot=[0,0];P.viewarm=m;}
bakeWorld('room',{x0:-4,z0:-10,nx:128,nz:208,d:.0625},{arm:false});
