// 1811 -> 1817 laid out as one walkable road (metres, player walks toward -z)
import fs from 'node:fs';import zlib from 'node:zlib';import{execFileSync}from'node:child_process';
import{Mesh,L,rnd,add,sub,mul,mix,norm,mat,xf,W}from'./geo.mjs';import P,{figs}from'./props.mjs';
export const QUICK=process.argv.includes('--quick');
export const chunks=[];export let S;export const chunk=n=>{S=new Mesh();S.name=n;chunks.push(S);return S;};
export const extra={};export const glass=new Mesh(),inst=[],lights=[],flames=[],smokes=[],col=[];
export const hit=(x0,x1,z0,z1)=>col.push([Math.min(x0,x1),Math.max(x0,x1),Math.min(z0,z1),Math.max(z0,z1)]);
export const put=(m,x,z,ry=0,o={})=>{const M=mat(x,o.y||0,z,ry,o.s||1,o.rx||0,o.rz||0);const q={m,M,tint:o.tint||[1,1,1],anim:o.anim||0,ph:o.ph??rnd(0,6.28),sp:o.sp||1};inst.push(q);if(o.hit)hit(x-o.hit,x+o.hit,z-o.hit,z+o.hit);return q;};
export const FIRE=[1,.46,.16],CAND=[1,.58,.25];
export const light=(p,I,c=FIRE,k=0,fl=1)=>lights.push({p,c:mul(c,I),k,fl});  // k: 0 steady lamp 1 fire 2 musket flash
export const flame=(p,s,k=0)=>flames.push({p,s,k});// 0 torch 1 bonfire 2 candle
export const smoke=(p,s,h,d=.5,g=0)=>smokes.push({p,s,h,d,g});
const FP=0;
export const floor=(x0,x1,z0,z1,l,c=W)=>S.quad([x0,0,z1],[x1-x0,0,0],[0,0,z0-z1],l,c,{t:1,uo:[x0/2,-z1/2]});
export const win=(o,u,n,x,y,w,h,{nx=4,ny=4,g='dark',gc=W,d=.12,fr=[.55,.5,.42],bar=.022}={})=>{const P_=(a,b,c)=>add(o,add(mul(u,a),add([0,b,0],mul(n,-c))));const B=(a,b,ww,dd)=>S.bar(a,b,ww,dd,L.beam,fr);
 for(const q of[0,w])B(P_(x+q,y,d),P_(x+q,y+h,d),.06,.06);for(const q of[0,h])B(P_(x,y+q,d),P_(x+w,y+q,d),.06,.06);for(let i=1;i<nx;i++)B(P_(x+w*i/nx,y,d),P_(x+w*i/nx,y+h,d),bar,bar*1.5);for(let i=1;i<ny;i++)B(P_(x,y+h*i/ny,d),P_(x+w,y+h*i/ny,d),bar,bar*1.5);
 const T=g=='clear'?glass:S,l=g=='clear'?L.glass:g=='lit'?L.lit:L.dark;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){if(g=='broken'&&rnd()<.5)continue;const tl=mul(n,rnd(-.004,.004)),a=P_(x+w*i/nx,y+h*j/ny,d+.01);let e1=mul(u,w/nx),e2=[0,h/ny,0];let o2=a;const c_=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];if(c_[0]*n[0]+c_[2]*n[2]<0){o2=add(a,e1);e1=mul(e1,-1);}T.quad(o2,e1,add(e2,tl),l,mul(gc,rnd(.75,1.1)),{uv:[i/nx,j/ny,(i+1)/nx,(j+1)/ny]});}};
export const door=(o,u,n,x,w,h,c=[.35,.42,.36],open)=>{const A=add(o,add(mul(u,x),mul(n,-.16)));const D=open?add(mul(u,.25),mul(n,-.97)):u;for(let i=0;i<5;i++){const q=add(A,mul(D,w*(i+.5)/5));S.bar(add(q,[0,.04,0]),add(q,[0,h-.02,0]),Math.abs(u[0])>.5&&!open?w/5-.008:.03,Math.abs(u[0])>.5&&!open?.03:w/5-.008,L.beam,c,{b:.004});}};
// A row-house facade. side -1 = left of road
export const house=(sx,z1,w,o={})=>{const{X=3.7,fl=3,l=L.brick,c=[rnd(.75,1.05),rnd(.75,1),rnd(.75,1)],lit=[],depth=6,doorAt=.6,top='long',shut=1}=o;const n=[-sx,0,0],u=[0,0,-1],O=[sx*X,0,z1],H=fl*2.45+.35;const holes=[],ws=[];
 const dx=doorAt*(w-1)+.1;holes.push([dx,0,.95,2.05]);const gx=dx>w/2?.45:dx+1.4,gw=Math.min(1.3,(dx>w/2?dx-.8:w-gx-.3));holes.push([gx,.95,gw,1.15]);ws.push([gx,.95,gw,1.15,0]);
 for(let f=1;f<fl;f++){const y=f*2.45+.8;if(f==fl-1&&top=='long'){holes.push([.5,y,w-1,1.05]);ws.push([.5,y,w-1,1.05,f]);}else for(const q of[.22,.72]){holes.push([w*q-.5,y,1,1.2]);ws.push([w*q-.5,y,1,1.2,f]);}}
 S.wall(O,u,w,H,n,holes,l,c,{t:.45,depth:.2,uo:[-z1/2,0]});door(O,u,n,dx,.95,2.05,[rnd(.25,.6),rnd(.3,.5),rnd(.25,.45)]);S.box(sx*(X-.12),.07,z1-dx-.475,.34,.14,1.15,L.stone,W,{b:.02});
 for(const[x,y,a,b,f]of ws){const on=lit.includes(f);win(O,u,n,x,y,a,b,{nx:Math.round(a/.24),ny:b>1.1?4:3,g:on?'lit':'dark',gc:on?[1,.62,.28]:W});S.box(sx*(X-.05),y-.05,z1-x-a/2,.2,.09,a+.2,L.stone,W,{b:.01});for(let i=0;i<Math.round(a/.11);i++)S.box(sx*(X-.012),y+b+.1,z1-x-.055-i*.11,.05,.2,.085,L.brick,mul(c,.8));
  if(on){light(add(O,add(mul(u,x+a/2),add([0,y+b/2,0],mul(n,.35)))),f?1.2:2,CAND,0);}if(shut&&f==0)for(const s of[-1,1])S.box(sx*(X-.04),y+b/2,z1-x-a/2-s*(a/2+.27),.035,b,.44,L.plank,[.5,.6,.5],{b:.005});}
 // string course, eaves, roof, stack
 S.box(sx*(X-.03),2.55,z1-w/2,.1,.14,w,L.brick,mul(c,.8),{t:1});for(let i=0;i<w/.24;i++)S.box(sx*(X-.07),H-.06,z1-.12-i*.24,.16,.12,.11,L.brick,mul(c,.7));
 const rise=2.1;S.obox([sx*(X+1.35),H+rise/2+.02,z1-w/2],[sx*1.55,rise/2+.05,0],[0,.04,0],[0,0,w/2+.06],L.slate,W,{t:.9});S.obox([sx*(X+4.35),H+rise/2+.02,z1-w/2],[-sx*1.55,rise/2+.05,0],[0,.04,0],[0,0,w/2+.06],L.slate,W,{t:1.5});
 for(const z of[z1,z1-w]){const N=[0,0,z==z1?1:-1];S.wall([sx*X,0,z],[sx,0,0],depth,H,N,[],l,c,{t:1,depth:0});const a=[sx*X,H,z],b=[sx*(X+depth),H,z],t=[sx*(X+2.85),H+rise,z];const q=[a,b,t].map(p=>S.vert(p,N,p[0]/2,p[1]/2,c,l));(sx>0)==(N[2]>0)?S.tri(q[0],q[1],q[2]):S.tri(q[0],q[2],q[1]);}
 const cz=z1-w+.5;S.box(sx*(X+2.8),H+rise+.35,cz,.75,1.7,.6,L.brick,c,{t:1});S.box(sx*(X+2.8),H+rise+1.2,cz,.86,.1,.7,L.brick,mul(c,.8));for(const q of[-.18,.18])S.cyl([sx*(X+2.8)+q,H+rise+1.2,cz],[sx*(X+2.8)+q,H+rise+1.65,cz],.12,.09,L.brick,[1.2,.9,.8],{s:10});smoke([sx*(X+2.8),H+rise+1.7,cz],.5,6,.35);hit(sx*X,sx*(X+depth),z1-w,z1);};
export const poster=(p,u,n,s,k,r=0)=>{const U=norm(add(u,[0,r,0])),V=norm([n[1]*U[2]-n[2]*U[1],n[2]*U[0]-n[0]*U[2],n[0]*U[1]-n[1]*U[0]]);const a=(k&1)*.5,b=k<2?0:.5;S.quad(add(p,add(mul(U,-s/2),add(mul(V,-s/2),mul(n,.012)))),mul(U,s),mul(V,s),L.poster,W,{uv:[a+.01,1-b-.49+.0+(0),a+.49,1-b-.01],t:.35});};
export const lanternAt=(x,y,z,I=5)=>{put('lantern',x,z,rnd(0,3),{y});light([x,y+.11,z],I,CAND,0);flame([x,y+.1,z],.05,2);};


export function bakeWorld(OUT,FL,{arm=true}={}){
for(const n in P)if(!P[n].nv)delete P[n];
// first-person arm, cut from the torch bearer, holding a horn lantern
if(arm){const s=P.torch,m=new Mesh();m.ao=[];m.tint=[];m.tor=[];const mp={};for(let t=0;t<s.ix.length;t+=3){const q=s.ix.slice(t,t+3);if(q.some(i=>s.arm[i]<.75||(s.p[i*3+1]>s.grip[1]+.16)||s.p[i*3+1]<s.grip[1]-.25||s.l[i]==5||(s.l[i]==9&&s.ao[i]===1&&s.tint[i]===0&&s.c[i*3]<.06)))continue;for(const i of q){if(mp[i]===undefined){mp[i]=m.nv;m.p.push(...s.p.slice(i*3,i*3+3));m.n.push(...s.n.slice(i*3,i*3+3));m.uv.push(s.uv[i*2],s.uv[i*2+1]);m.c.push(...s.c.slice(i*3,i*3+3));m.l.push(s.l[i]);m.arm.push(0);m.ao.push(s.ao[i]);m.tint.push(0);m.tor.push(0);}m.ix.push(mp[i]);}}
 {const el=[.33,1.31,.16],wr=[.31,1.45,.40],d=norm(sub(el,wr));const keep=[];for(let t=0;t<m.ix.length;t+=3){const q=m.ix.slice(t,t+3);if(q.every(i=>{const p=sub(m.p.slice(i*3,i*3+3),wr);return p[0]*d[0]+p[1]*d[1]+p[2]*d[2]<.235;}))keep.push(...q);}m.ix=keep;const G=s.grip,R=mat(0,0,0,-.62,1,-.42);for(let i=0;i<m.nv;i++){let p=m.p.slice(i*3,i*3+3);const r=sub(p,wr),t=r[0]*d[0]+r[1]*d[1]+r[2]*d[2];if(t>.1)p=add(p,mul(d,(t-.1)*4));p=add(xf(R,sub(p,G)),G);const n=xf(R,m.n.slice(i*3,i*3+3));for(let k=0;k<3;k++){m.p[i*3+k]=p[k];m.n[i*3+k]=n[k];}}}
 const k=m.nv;m.merge(P.lantern,mat(s.grip[0],s.grip[1]-.375,s.grip[2]+.035,.3));for(let i=k;i<m.nv;i++){m.ao.push(1);m.tint.push(0);m.tor.push(0);}m.grip=s.grip;P.viewarm=m;}
const names=Object.keys(P);const used=names.filter(n=>inst.some(q=>q.m==n)||n=='viewarm');
const ALB=[[.17,.155,.14],[.27,.12,.08],[.22,.19,.15],[.55,.51,.43],[.2,.135,.085],[.12,.08,.05],[.09,.09,.095],[.12,.09,.065],[.12,.08,.06],[.4,.4,.4],[.22,.2,.165],[.42,.42,.42],[.4,.4,.4],[1,1,1],[1,1,1],[.5,.5,.5],[0,0,0],[.2,.1,.04],[.5,.43,.3],[.03,.03,.035],[.1,.12,.1]];
// --- scene for the path tracer
const T=[],triM=(m,M,id)=>{for(let t=0;t<m.ix.length;t+=3){const q=m.ix.slice(t,t+3);if(m.l[q[0]]==L.glass)continue;const al=ALB[m.l[q[0]]];for(const i of q){const p=m.p.slice(i*3,i*3+3);T.push(...(M?xf(M,p):p));}for(let k=0;k<3;k++)T.push(Math.min(.85,al[k]*m.c[q[0]*3+k]));T.push(id);}};
for(const c of chunks)triM(c,null,-1);inst.forEach((q,i)=>{if(q.m!='farmill'&&!q.brk&&!q.dyn)triM(P[q.m].lod||P[q.m],q.M,i)});
const V=chunks.concat([glass]).flatMap(c=>{const r=[];for(let i=0;i<c.nv;i++)r.push(...c.p.slice(i*3,i*3+3),...c.n.slice(i*3,i*3+3));return r;});
const pr=inst.flatMap(q=>xf(q.M,figs.includes(q.m)?[0,1.15,.0]:[0,.9,0]));const aoM=used.filter(n=>!P[n].ao);
const fb=a=>{const b=new Float32Array(a.length);for(let i=0;i<a.length;i++)b[i]=a[i];return Buffer.from(b.buffer)};const ib=a=>Buffer.from(new Int32Array(a).buffer);
const parts=[ib([T.length/13,V.length/6,pr.length/3,lights.length,aoM.length,FL.nx,FL.nz,QUICK?24:160]),fb([FL.x0,FL.z0,FL.d]),fb(T),fb(V),fb(pr),fb(lights.flatMap(l=>[...l.p,...l.c,l.k]))];
for(const n of aoM){const m=P[n];parts.push(ib([m.nv,m.ix.length/3]),fb(m.p),fb(m.n),ib(m.ix));}
fs.writeFileSync(`build/${OUT}.scene`,Buffer.concat(parts));console.log('static verts',V.length/6,'tris',T.length/13,'inst',inst.length,'lights',lights.length);
execFileSync('gcc',['-O3','-march=native','-ffast-math','-w','tools/bake.c','-o','build/bake','-lm','-lpthread']);console.time('bake');execFileSync('build/bake',[`build/${OUT}.scene`,`build/${OUT}.gi`],{stdio:'inherit'});console.timeEnd('bake');
const gi=fs.readFileSync(`build/${OUT}.gi`);let go=0;const take=n=>{const b=gi.subarray(go,go+n);go+=n;return b;};
const nV=V.length/6,giV=take(nV*12),giF=take(FL.nx*FL.nz*12),giP=take(inst.length*56*4);for(const n of aoM)P[n].ao=Array.from(new Float32Array(take(P[n].nv*4).slice().buffer));
// --- pack: 24 B/vertex + 12 B baked light for static geometry
const out=[];let off=0;const push=b=>{const o=off;out.push(b);off+=b.length;const pad=(4-off%4)%4;if(pad){out.push(Buffer.alloc(pad));off+=pad;}return o;};
const shuf=[];const plane=(b,n,st,idx)=>{const o=Buffer.alloc(n*st);let src=b;if(idx){const A=st==4?new Uint32Array(b.buffer.slice(b.byteOffset,b.byteOffset+n*4)):new Uint16Array(b.buffer.slice(b.byteOffset,b.byteOffset+n*2));let p=0;for(let i=0;i<n;i++){const v=A[i],d=(v-p)|0;p=v;A[i]=(d<<1)^(d>>31);}src=Buffer.from(A.buffer);}for(let k=0;k<st;k++){let pv=0;for(let i=0;i<n;i++){const v=src[i*st+k];o[k*n+i]=idx?v:(v-pv)&255;pv=v;}}return o;};const pushS=(b,n,st,idx)=>{const o=push(plane(b,n,st,idx));shuf.push([o,n,st,idx]);return o;};
const packM=(m,giB)=>{const PT=m.pt;const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<m.p.length;i++){lo[i%3]=Math.min(lo[i%3],m.p[i]);hi[i%3]=Math.max(hi[i%3],m.p[i]);}const c=mix(lo,hi,.5),h=Math.max(...sub(hi,lo))/2*1.0001;const st=giB?36:24,b=Buffer.alloc(m.nv*st);const ub=x=>Math.max(0,Math.min(255,Math.round(x*255)));
 for(let i=0;i<m.nv;i++){const o=i*st;for(let k=0;k<3;k++)b.writeInt16LE(Math.round((m.p[i*3+k]-c[k])/h*32767),o+k*2);let[x,y,z]=m.n.slice(i*3,i*3+3);const s=Math.abs(x)+Math.abs(y)+Math.abs(z)||1;x/=s;y/=s;z/=s;if(z<0){const X=(1-Math.abs(y))*(x>=0?1:-1),Y=(1-Math.abs(x))*(y>=0?1:-1);x=X;y=Y;}b.writeInt16LE(Math.round(x*32767),o+8);b.writeInt16LE(Math.round(y*32767),o+10);
  for(let k=0;k<2;k++)b.writeInt16LE(Math.max(-32768,Math.min(32767,Math.round(m.uv[i*2+k]*1024))),o+12+k*2);for(let k=0;k<3;k++)b[o+16+k]=ub(Math.sqrt(m.c[i*3+k]/2));b[o+19]=m.l[i];b[o+20]=ub(m.ao?m.ao[i]:1);b[o+21]=ub(m.arm[i]);if(PT){b[o+22]=PT[i]&255;b[o+23]=PT[i]>>8;}else{b[o+22]=ub(m.tint?m.tint[i]:0);b[o+23]=ub(m.tor?m.tor[i]:0);}if(giB)giB.copy(b,o+24,i*12,i*12+12);}
 const big=m.nv>65535,ib_=big?new Uint32Array(m.ix):new Uint16Array(m.ix);return{v:pushS(b,m.nv,st,0),nv:m.nv,i:pushS(Buffer.from(ib_.buffer),m.ix.length,big?4:2,1),ni:m.ix.length,big:big?1:0,c,h,lo,hi,piv:m.pivot,...(PT?{pm:m.pm}:{})};};
let vo=0;const J={chunks:[],mesh:{},inst:[],lights,flames,smokes,col,floor:FL,grip:P.viewarm.grip,shaft:P.viewarm.shaft};for(const c of chunks.concat([glass])){const r=packM(c,giV.subarray(vo*12,(vo+c.nv)*12));r.name=c.name||'glass';vo+=c.nv;J.chunks.push(r);}
for(const n of used){J.mesh[n]=packM(P[n]);if(P[n].lod)J.mesh[n].lod=packM(P[n].lod);if(P[n].lod2)J.mesh[n].lod2=packM(P[n].lod2);}J.inst=inst.map(q=>({m:q.m,M:q.M.map(x=>+x.toFixed(4)),...(q.brk?{brk:1}:{}),t:q.tint,a:q.anim,ph:+q.ph.toFixed(2),sp:q.sp}));J.floorGI=pushS(giF,FL.nx*FL.nz,12,0);J.probes=push(giP);J.size=off;J.shuf=shuf;Object.assign(J,extra);
fs.mkdirSync(`public/${OUT}`,{recursive:true});const raw=Buffer.concat(out);const gzb=zlib.gzipSync(raw,{level:9});J.parts=[];J.gz=0;for(const f of fs.readdirSync(`public/${OUT}`))if(/^geometry/.test(f))fs.unlinkSync(`public/${OUT}/${f}`);for(let k=0,i=0;i<gzb.length;k++){const l=[];for(let q=0;q<6&&i<gzb.length;q++,i+=393216)l.push(gzb.subarray(i,i+393216).toString('base64'));const t='[\n'+l.map(c=>JSON.stringify(c)).join(',\n')+'\n]';fs.writeFileSync(`public/${OUT}/geometry${k}.json`,t);J.parts.push(`geometry${k}.json`);J.gz+=t.length;}fs.writeFileSync(`public/${OUT}/world.json`,JSON.stringify(J,(k,v)=>typeof v=='number'?+v.toFixed(4):v)); console.log('raw MB',(raw.length/1e6).toFixed(1),'gz MB',(J.gz/1e6).toFixed(1));

}
