// Small solid-modelling kit: every primitive is tessellated so baked light has vertices to live on.
export const L={cobble:0,brick:1,stone:2,plaster:3,plank:4,beam:5,slate:6,mud:7,iron:8,cloth:9,flag:10,knit:11,fine:12,skin:13,eye:14,metal:15,glass:16,lit:17,poster:18,dark:19,bglass:20};
const tile=[2,2,2,2,2,2,2,2,1,.25,2,.25,.25,.25,.25,.25,1,1,1,1,1];
export const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),norm=a=>mul(a,1/(len(a)||1)),mix=(a,b,t)=>add(mul(a,1-t),mul(b,t));
let seed=7;export const rnd=(a=0,b=1)=>{seed=(seed*1664525+1013904223)>>>0;return a+(b-a)*seed/4294967296};
export const W=[1,1,1];
export class Mesh{constructor(){this.p=[];this.n=[];this.uv=[];this.c=[];this.l=[];this.arm=[];this.ix=[];this.M=null;this.A=0;this.pivot=[0,0];}
 get nv(){return this.p.length/3}
 vert(p,n,u,v,c,l){if(this.M){const m=this.M;p=[m[0]*p[0]+m[1]*p[1]+m[2]*p[2]+m[3],m[4]*p[0]+m[5]*p[1]+m[6]*p[2]+m[7],m[8]*p[0]+m[9]*p[1]+m[10]*p[2]+m[11]];n=norm([m[0]*n[0]+m[1]*n[1]+m[2]*n[2],m[4]*n[0]+m[5]*n[1]+m[6]*n[2],m[8]*n[0]+m[9]*n[1]+m[10]*n[2]]);}
  this.p.push(...p);this.n.push(...n);this.uv.push(u,v);this.c.push(...c);this.l.push(l);this.arm.push(this.A);return this.nv-1;}
 tri(a,b,c){this.ix.push(a,b,c)}
 // planar patch: origin o, edges e1,e2; normal = e1 x e2
 quad(o,e1,e2,l,c=W,{t=99,uv,uo=[0,0],us=1}={}){const a=len(e1),b=len(e2);if(a<1e-5||b<1e-5)return;const n=norm(cross(e1,e2)),nu=Math.max(1,Math.ceil(a/t)),nv=Math.max(1,Math.ceil(b/t));const T=tile[l]/us,id=[];uo=uo.map(x=>x-Math.floor(x));
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const s=i/nu,r=j/nv;const U=uv?uv[0]+(uv[2]-uv[0])*s:uo[0]+s*a/T,V=uv?uv[1]+(uv[3]-uv[1])*r:uo[1]+r*b/T;id.push(this.vert(add(o,add(mul(e1,s),mul(e2,r))),n,U,V,c,l));}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const q=j*(nu+1)+i;this.tri(id[q],id[q+1],id[q+nu+2]);this.tri(id[q],id[q+nu+2],id[q+nu+1]);}}
 // oriented box, grain along the longest edge, chamfered
 obox(ctr,X,Y,Z,l,c=W,{t=99,b=0,uo}={}){const hx=len(X),hy=len(Y),hz=len(Z),H=[hx,hy,hz],D=[norm(X),norm(Y),norm(Z)];uo=uo||[rnd(),rnd()];b=Math.min(b,hx*.45,hy*.45,hz*.45);
  for(let a=0;a<3;a++)for(const s of[-1,1]){let u=(a+1)%3,v=(a+2)%3;if(H[u]>H[v])[u,v]=[v,u];const hu=H[u]-b,hv=H[v]-b;let e1=mul(D[u],2*hu),e2=mul(D[v],2*hv);const N=mul(D[a],s);let o=add(ctr,add(mul(N,H[a]),add(mul(D[u],-hu),mul(D[v],-hv))));
   if(dot(cross(e1,e2),N)<0){o=add(o,e1);e1=mul(e1,-1);}this.quad(o,e1,e2,l,c,{t,uo:[uo[0]+a*.31,uo[1]]});}
  if(b>0){for(let a=0;a<3;a++){const u=(a+1)%3,v=(a+2)%3;for(const s of[-1,1])for(const r of[-1,1]){const p1=add(mul(D[u],s*H[u]),mul(D[v],r*(H[v]-b))),p2=add(mul(D[u],s*(H[u]-b)),mul(D[v],r*H[v]));const N=add(mul(D[u],s),mul(D[v],r));let e1=sub(p2,p1),e2=mul(D[a],2*(H[a]-b));let o=add(ctr,add(p1,mul(D[a],-(H[a]-b))));if(dot(cross(e1,e2),N)<0){o=add(o,e1);e1=mul(e1,-1);}this.quad(o,e1,e2,l,c,{t,uo});}}
   for(const i of[-1,1])for(const j of[-1,1])for(const k of[-1,1]){const P=(q)=>add(ctr,add(mul(D[0],i*(H[0]-(q==0?0:b))),add(mul(D[1],j*(H[1]-(q==1?0:b))),mul(D[2],k*(H[2]-(q==2?0:b))))));const N=norm(add(mul(D[0],i),add(mul(D[1],j),mul(D[2],k))));let v=[P(0),P(1),P(2)];if(dot(cross(sub(v[1],v[0]),sub(v[2],v[0])),N)<0)v=[v[0],v[2],v[1]];const q=v.map(p=>this.vert(p,N,uo[0],uo[1],c,l));this.tri(...q);}}}
 box(x,y,z,sx,sy,sz,l,c,o){this.obox([x,y,z],[sx/2,0,0],[0,sy/2,0],[0,0,sz/2],l,c,o)}
 // bar between two points
 bar(a,b,w,d,l,c,o={}){const z=sub(b,a),n=norm(z);let x=Math.abs(n[1])>.9?[1,0,0]:norm(cross([0,1,0],n));const y=cross(n,x);x=norm(cross(y,n));this.obox(mix(a,b,.5),mul(x,w/2),mul(y,d/2),mul(z,.5),l,c,o)}
 cyl(a,b,r0,r1,l,c=W,{s=12,cap=true,t=99,k=1}={}){const z=sub(b,a),h=len(z),n=norm(z);const x=norm(Math.abs(n[1])>.9?[1,0,0]:cross([0,1,0],n));const x2=norm(sub(x,mul(n,dot(x,n)))),y=cross(n,x2);const nv=Math.max(1,Math.ceil(h/t)),T=tile[l]/k,uo=rnd();const id=[];const sl=(r0-r1)/h;
  for(let j=0;j<=nv;j++)for(let i=0;i<=s;i++){const an=i/s*Math.PI*2,d=add(mul(x2,Math.cos(an)),mul(y,Math.sin(an))),r=r0+(r1-r0)*j/nv;id.push(this.vert(add(a,add(mul(z,j/nv),mul(d,r))),norm(add(d,mul(n,sl))),uo+i/s*Math.max(1,Math.round(6.283*r0/T*4)/4),j/nv*h/T,c,l));}
  for(let j=0;j<nv;j++)for(let i=0;i<s;i++){const q=j*(s+1)+i;this.tri(id[q],id[q+1],id[q+s+2]);this.tri(id[q],id[q+s+2],id[q+s+1]);}
  if(cap)for(const[e,r,N]of[[a,r0,mul(n,-1)],[b,r1,n]]){if(r<1e-4)continue;const c0=this.vert(e,N,.5,.5,c,l),r_=[];for(let i=0;i<=s;i++){const an=i/s*Math.PI*2,d=add(mul(x2,Math.cos(an)),mul(y,Math.sin(an)));r_.push(this.vert(add(e,mul(d,r)),N,.5+Math.cos(an)*r/T,.5+Math.sin(an)*r/T,c,l));}for(let i=0;i<s;i++)N===n?this.tri(c0,r_[i],r_[i+1]):this.tri(c0,r_[i+1],r_[i]);}}
 // surface of revolution around y at ctr
 lathe(ctr,prof,l,c,{s=16}={}){const id=[];let v=0;for(let j=0;j<prof.length;j++){const[r,y]=prof[j],P=prof[Math.max(0,j-1)],N=prof[Math.min(prof.length-1,j+1)];if(j)v+=Math.hypot(r-P[0],y-P[1]);const t=[N[0]-P[0],N[1]-P[1]],nl=Math.hypot(...t)||1;for(let i=0;i<=s;i++){const a=i/s*Math.PI*2;id.push(this.vert(add(ctr,[Math.cos(a)*r,y,Math.sin(a)*r]),norm([Math.cos(a)*t[1]/nl,-t[0]/nl,Math.sin(a)*t[1]/nl]),i/s*Math.max(1,Math.round(6.28*.3/tile[l])),v/tile[l],c,l));}}
  for(let j=0;j<prof.length-1;j++)for(let i=0;i<s;i++){const q=j*(s+1)+i;this.tri(id[q],id[q+s+1],id[q+s+2]);this.tri(id[q],id[q+s+2],id[q+1]);}}
 // wheel with axis x
 wheel(c,R,w,sp,l,col,{r=.03,hub=.06,s=24,rim=.05}={}){for(let i=0;i<s;i++){const a=i/s*6.2832,b=(i+1)/s*6.2832;this.bar([c[0],c[1]+Math.cos(a)*R,c[2]+Math.sin(a)*R],[c[0],c[1]+Math.cos(b)*R,c[2]+Math.sin(b)*R],w,rim,l,col);}
  for(let i=0;i<sp;i++){const a=i/sp*6.2832;this.bar(c,[c[0],c[1]+Math.cos(a)*R,c[2]+Math.sin(a)*R],r,r,l,col);}this.cyl([c[0]-w*.8,c[1],c[2]],[c[0]+w*.8,c[1],c[2]],hub,hub,l,col);}
 // wall with rectangular openings. u: horizontal unit dir, n: outward normal
 wall(o,u,w,h,n,holes,l,c,{t=.6,depth=.25,uo=[0,0],reveal=l,top=0,arch}={}){const us=new Set([0,w]),vs=new Set([0,h]);for(const q of holes){us.add(q[0]);us.add(q[0]+q[2]);vs.add(q[1]);vs.add(q[1]+q[3]);}
  const sub_=S=>{const a=[...S].filter(x=>x>=0).sort((p,q)=>p-q),r=[];for(let i=0;i<a.length-1;i++){const k=Math.max(1,Math.ceil((a[i+1]-a[i])/t));for(let j=0;j<k;j++)r.push(a[i]+(a[i+1]-a[i])*j/k);}r.push(a[a.length-1]);return r;};
  uo=uo.map(x=>x-Math.floor(x));const U=sub_(us),V=sub_(vs),T=tile[l],id={};const flip=dot(cross(u,[0,1,0]),n)<0;const g=(i,j)=>id[i+','+j]??=this.vert(add(o,add(mul(u,U[i]),[0,V[j],0])),n,uo[0]+U[i]/T,uo[1]+V[j]/T,c,l);
  for(let i=0;i<U.length-1;i++)for(let j=0;j<V.length-1;j++){const x=(U[i]+U[i+1])/2,y=(V[j]+V[j+1])/2;if(holes.some(q=>x>q[0]&&x<q[0]+q[2]&&y>q[1]&&y<q[1]+q[3]))continue;const a=g(i,j),b=g(i+1,j),d=g(i+1,j+1),e=g(i,j+1);if(flip){this.tri(a,d,b);this.tri(a,e,d);}else{this.tri(a,b,d);this.tri(a,d,e);}}
  if(depth)for(const q of holes){const P=(x,y,z)=>add(o,add(mul(u,x),add([0,y,0],mul(n,-z))));const[x,y,a,b]=q;const F=(p0,p1,p2,N)=>{let e1=sub(p1,p0),e2=sub(p2,p0);if(dot(cross(e1,e2),N)<0){p0=p1;e1=mul(e1,-1);e2=e2;}this.quad(p0,e1,e2,reveal,c,{t:.5})};
   F(P(x,y,0),P(x,y,depth),P(x,y+b,0),u);F(P(x+a,y,0),P(x+a,y,depth),P(x+a,y+b,0),mul(u,-1));F(P(x,y+b,0),P(x+a,y+b,0),P(x,y+b,depth),[0,-1,0]);if(y>.02)F(P(x,y,0),P(x+a,y,0),P(x,y,depth),[0,1,0]);}}
 merge(m,M){const b=this.nv;const s=this.M;this.M=M;for(let i=0;i<m.nv;i++){const A=this.A;this.A=m.arm[i];this.vert(m.p.slice(i*3,i*3+3),m.n.slice(i*3,i*3+3),m.uv[i*2],m.uv[i*2+1],m.c.slice(i*3,i*3+3),m.l[i]);this.A=A;}for(const q of m.ix)this.ix.push(q+b);this.M=s;}
 deform(fn){for(let i=0;i<this.nv;i++){const q=fn(this.p.slice(i*3,i*3+3));this.p[i*3]=q[0];this.p[i*3+1]=q[1];this.p[i*3+2]=q[2];}
  const N=new Float64Array(this.p.length);for(let t=0;t<this.ix.length;t+=3){const[a,b,c]=this.ix.slice(t,t+3).map(i=>this.p.slice(i*3,i*3+3));const n=cross(sub(b,a),sub(c,a));for(const i of this.ix.slice(t,t+3))for(let k=0;k<3;k++)N[i*3+k]+=n[k];}for(let i=0;i<this.nv;i++){const n=norm([N[i*3],N[i*3+1],N[i*3+2]]);this.n[i*3]=n[0];this.n[i*3+1]=n[1];this.n[i*3+2]=n[2];}return this;}
}
export const mat=(x,y,z,ry=0,s=1,rx=0,rz=0)=>{const cy=Math.cos(ry),sy=Math.sin(ry),cx=Math.cos(rx),sx=Math.sin(rx),cz=Math.cos(rz),sz=Math.sin(rz);// Ry*Rx*Rz
 const a=[cy*cz+sy*sx*sz,-cy*sz+sy*sx*cz,sy*cx,cx*sz,cx*cz,-sx,-sy*cz+cy*sx*sz,sy*sz+cy*sx*cz,cy*cx];return[a[0]*s,a[1]*s,a[2]*s,x,a[3]*s,a[4]*s,a[5]*s,y,a[6]*s,a[7]*s,a[8]*s,z];};
export const xf=(m,p)=>[m[0]*p[0]+m[1]*p[1]+m[2]*p[2]+m[3],m[4]*p[0]+m[5]*p[1]+m[6]*p[2]+m[7],m[8]*p[0]+m[9]*p[1]+m[10]*p[2]+m[11]];
