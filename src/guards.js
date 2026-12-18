// The constable and the owner: where they can walk, what they see and hear, what they do about it.
const cl=(a,l,h)=>a<l?l:a>h?h:a,D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export class Nav{
 constructor(solid,mach,hide=[],yard=[20,-42]){this.solid=solid;this.mach=mach;this.x0=-yard[0];this.z0=yard[1];this.c=.25;this.w=yard[0]*8;this.h=(2-yard[1])*4;const g=this.g=new Uint8Array(this.w*this.h),R=.33;
  for(let j=0;j<this.h;j++)for(let i=0;i<this.w;i++){const x=this.x0+(i+.5)*this.c,z=this.z0+(j+.5)*this.c;for(const b of solid.concat(mach))if(x>b[0]-R&&x<b[1]+R&&z>b[2]-R&&z<b[3]+R){g[j*this.w+i]=1;break;}for(const h of hide)if(D(h.p,[x,z])<Math.min(.85,D(h.p,h.out)-.4))g[j*this.w+i]=1;}}
 cell(p){let i=cl(Math.floor((p[0]-this.x0)/this.c),0,this.w-1),j=cl(Math.floor((p[1]-this.z0)/this.c),0,this.h-1);if(!this.g[j*this.w+i])return j*this.w+i;let b=-1,bd=1e9;for(let r=1;r<9;r++){for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const a=i+x,c=j+y;if(a<0||c<0||a>=this.w||c>=this.h||this.g[c*this.w+a])continue;const d=x*x+y*y;if(d<bd){bd=d;b=c*this.w+a;}}if(b>=0)return b;}return j*this.w+i;}
 pt(k){return[this.x0+(k%this.w+.5)*this.c,this.z0+((k/this.w|0)+.5)*this.c];}
 clear(a,b){const d=D(a,b),n=Math.ceil(d/.12);for(let i=1;i<n;i++){const t=i/n,x=Math.floor((a[0]+(b[0]-a[0])*t-this.x0)/this.c),z=Math.floor((a[1]+(b[1]-a[1])*t-this.z0)/this.c);if(this.g[z*this.w+x])return false;}return true;}
 path(a,b){const s=this.cell(a),e=this.cell(b);if(s==e)return[b];const N=this.w*this.h,G=new Float32Array(N).fill(1e9),F=new Int32Array(N).fill(-1),done=new Uint8Array(N),H=[];const ex=e%this.w,ey=e/this.w|0,h=k=>{const x=Math.abs(k%this.w-ex),y=Math.abs((k/this.w|0)-ey);return Math.max(x,y)+.414*Math.min(x,y);};
  const push=(f,k)=>{H.push([f,k]);let i=H.length-1;while(i){const p=(i-1)>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p;}},pop=()=>{const r=H[0],l=H.pop();if(H.length){H[0]=l;let i=0;for(;;){let m=i,a=2*i+1;if(a<H.length&&H[a][0]<H[m][0])m=a;if(a+1<H.length&&H[a+1][0]<H[m][0])m=a+1;if(m==i)break;[H[m],H[i]]=[H[i],H[m]];i=m;}}return r[1];};
  G[s]=0;push(h(s),s);let ok=false;while(H.length){const k=pop();if(done[k])continue;done[k]=1;if(k==e){ok=true;break;}const x=k%this.w,y=k/this.w|0;for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){if(!dx&&!dy)continue;const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=this.w||Y>=this.h)continue;const q=Y*this.w+X;if(this.g[q]||(dx&&dy&&(this.g[y*this.w+X]||this.g[Y*this.w+x])))continue;const c=G[k]+(dx&&dy?1.414:1);if(c<G[q]){G[q]=c;F[q]=k;push(c+h(q),q);}}}
  if(!ok)return[];const r=[];for(let k=e;k!=s&&k>=0;k=F[k])r.push(this.pt(k));r.reverse();const o=[];let p=a,i=0;while(i<r.length){let j=Math.min(r.length-1,i+40);while(j>i&&!this.clear(p,r[j]))j--;o.push(r[j]);p=r[j];i=j+1;}return o;}
 // 1 clear view, less through the skeleton of a machine, 0 behind walls
 sight(a,b){let v=1;const t=(q,h)=>{let n=0,f=1;for(const[o,k]of[[0,0],[1,2]]){const d=b[o]-a[o];if(Math.abs(d)<1e-6){if(a[o]<q[k]||a[o]>q[k+1])return false;}else{let s=(q[k]-a[o])/d,e=(q[k+1]-a[o])/d;if(s>e)[s,e]=[e,s];n=Math.max(n,s);f=Math.min(f,e);}}return n<f;};for(const q of this.solid)if(q[4]>=1.8&&t(q))return 0;for(const q of this.mach)if(!q.gone&&t(q))v*=.45;return v;}
}
class Man{constructor(p,yaw){this.p=p.slice();this.yaw=yaw;this.sp=0;this.ph=0;this.way=[];this.st='patrol';this.i=0;this.t=0;this.sus=0;this.arm=0;this.look=0;this.rp=0;}
 turn(y,dt,k=5){this.yaw=wrap(this.yaw+cl(wrap(y-this.yaw),-k*dt,k*dt));}
 face(p,dt,k){this.turn(Math.atan2(p[0]-this.p[0],p[1]-this.p[1]),dt,k);}
 walk(v,dt){let go=0;while(this.way.length&&D(this.p,this.way[0])<.16)this.way.shift();if(this.way.length){const w=this.way[0],y=Math.atan2(w[0]-this.p[0],w[1]-this.p[1]);this.turn(y,dt,v>2.4?9:4.5);const a=Math.max(0,Math.cos(wrap(y-this.yaw)));go=v*a*a;const s=Math.min(go*dt,D(this.p,w)),d=D(this.p,w)||1;this.p[0]+=(w[0]-this.p[0])/d*s;this.p[1]+=(w[1]-this.p[1])/d*s;}this.sp+=(go-this.sp)*(1-Math.exp(-dt*8));const o=Math.floor(this.ph/Math.PI);this.ph+=dt*this.sp*(this.sp>2.2?3.0:3.9);return Math.floor(this.ph/Math.PI)!=o&&this.sp>.4;}
}
// 헬 is the first version of the game; the rest are gentler. far/cfar: sight in metres before and during a chase, eye: how fast
// suspicion grows, ear: hearing range, run: chase speed fresh and winded, wind: time the truncheon hangs before it falls,
// grace: quiet seconds after a search, spots: hiding places searched, cry: the owner's shout starts a chase at once
export const LEVEL={
 easy:{name:'쉬움',far:6,cfar:8,eye:.38,ear:.5,run:[2.15,1.7],wind:1.0,hurt:10,grace:16,spots:1,round:[85,30],cry:false,give:.7,grab:2.4,need:.34,dmg:1.5,heal:6,breath:.55},
 normal:{name:'보통',far:7.8,cfar:10,eye:.6,ear:.8,run:[2.45,1.95],wind:.8,hurt:15,grace:9,spots:1,round:[68,24],cry:false,give:.9,grab:3.6,need:.37,dmg:1.4,heal:3,breath:.75},
 hard:{name:'어려움',far:9.5,cfar:12,eye:.82,ear:1.15,run:[2.7,2.15],wind:.62,hurt:20,grace:4,spots:2,round:[56,18],cry:true,give:1.1,grab:5.2,need:.42,dmg:1.15,heal:0,breath:.9},
 hell:{name:'헬 모드',far:11,cfar:13.5,eye:1,ear:1.5,run:[2.85,2.3],wind:.5,hurt:25,grace:0,spots:2,round:[40,14],cry:true,give:1.2,grab:6.5,need:.46,dmg:1,heal:0,breath:1}};
export class Guards{
 constructor(nav,G,L=LEVEL.hell){this.L=L;this.quiet=L.grace*.5;this.nav=nav;this.G=G;this.c=new Man([1.5,-35],0);this.o=new Man([4,-17.6],0);this.o.i=4;this.cR=[[3.4,-22.2,3],[-2.5,-32.2,0],[-14.6,-32.5,1.5],[-15,-47,1.5],[0,-48,1.5],[7.2,-42,0],[7.2,-28.2,2],[20.4,-26.6,1.5],[23.4,-13,1.5],[11.6,-12.4,2],[9,-4.5,2],[1.6,-14,2.5],[-8.4,-11.5,2],[-12.6,-9.6,1],[-12.8,-20.5,0]];this.tour=G.shops.map((_,i)=>i).sort(()=>Math.random()-.5);this.oR=[[9.4,-10,2],[11.7,-6.4,0],[14.2,-6.4,2.5],[18.3,-9.6,0],[18.3,-12.4,1.5],[12.8,-22,1.5],[12.8,-28.4,0],[12.8,-31.6,2.5],[11.2,-36.2,0],[7.6,-36.2,1.5],[-5.7,-34.5,0],[-5.7,-37.4,2.5],[-11,-41.7,0],[-13.8,-41.7,1.5],[-14.4,-26,0],[-13.4,-17.6,0],[-16.2,-17.6,2.5],[-17.3,-15.8,0],[-17.3,-12.8,1],[-7.4,-5.3,1.5],[-3.6,-5.1,2.5],[1.6,-10.9,0],[1.6,-13.7,1.5]];this.lost=9;this.last=[0,0];this.rounds=L.round[0]*.72;this.alarm=0;this.shoutT=0;this.atk=0;}
 to(m,p){m.way=this.nav.path(m.p,p);}
 say(m,t,k='shout'){this.G.say(m,t,k);}
 hear(p,R,inside){for(const m of[this.c,this.o]){const i=this.G.inside(m.p),r=R*this.L.ear*(this.quiet>0?.7:1)*(i==inside?1:.72),d=D(m.p,p);if(d<r){const a=(1-d/r)*.75+.16;m.sus=Math.min(.97,m.sus+a);m.nz=p.slice();if(m.st=='patrol'||m.st=='return'){if(m.sus>.5){m.st='check';m.t=0;this.to(m,p);this.G.event('check',m);}}else if(m.st=='check'||m.st=='search')this.to(m,p),m.st='check',m.t=0;}}}
 see(m,far){const P=this.G.pl;if(P.hide)return 0;const d=D(m.p,P.p);if(d>far)return 0;const a=Math.cos(wrap(Math.atan2(P.p[0]-m.p[0],P.p[1]-m.p[1])-m.yaw));const ch=m.st=='chase';if(a<(ch?-.1:.5)&&d>1.5)return 0;return this.nav.sight(m.p,P.p)*(1-d/far*.85)*(d>1.5?.55+.45*a:1);}
 route(m,R,v,dt){if(!m.way.length){if(m.t<=0){m.i=(m.i+1)%R.length;m.t=R[m.i][2];this.to(m,R[m.i]);}else{m.t-=dt;m.look+=dt;m.turn(m.yaw+Math.sin(m.look*1.3)*.7,dt,.8);}}return m.walk(v,dt);}
 notice(m){const G=this.G;m.sus=1;this.last=G.pl.p.slice();this.lost=0;if(m===this.c){m.st='notice';m.t=.6;m.way=[];}else{m.st='point';m.t=3.2;m.way=[];this.say(m,'저놈 잡아라! 기계를 부순다!');if(!this.L.cry){if(['patrol','round'].includes(this.c.st)&&D(m.p,this.c.p)<26){this.c.st='check';this.c.t=0;this.c.sus=Math.max(this.c.sus,.55);this.to(this.c,this.last);}}else if(!['chase','notice'].includes(this.c.st)&&D(m.p,this.c.p)<26){this.c.sus=1;this.c.st='notice';this.c.t=.9;this.c.way=[];}}G.event('notice',m);}
 step(dt){const G=this.G,P=G.pl,c=this.c,o=this.o,n=G.done;this.shoutT-=dt;this.quiet-=dt;const L=this.L,ey=L.eye*(this.quiet>0?.4:1);
  // ---------------------------------------------------------------- constable
  const v=this.see(c,c.st=='chase'?L.cfar:L.far),d=D(c.p,P.p);c.rp-=dt;
  if(c.st!='chase'&&c.st!='notice'){if(v>0)c.sus+=dt*(v*1.55+.12)*ey;else if(P.hide&&d<2.6)c.sus=Math.min(.93,c.sus+dt*.05);else if(c.st!='check')c.sus-=dt*(c.st=='search'?.02:.09);c.sus=cl(c.sus,c.st=='search'?.3:0,1);if(c.sus>=1&&v>0)this.notice(c);}
  let st=false,sp=0;
  if(c.st=='patrol'){this.rounds-=dt;if(this.rounds<0){this.rounds=L.round[0]+Math.random()*L.round[1];c.st='round';{// look through one workshop after another, in by one door and out by the other
   const s=this.tour.shift();this.tour.push(s);const[a,b]=G.shops[s].doors.slice().sort((p,q)=>D(p[0],c.p)-D(q[0],c.p));c.q=[a[0],a[1],[(a[1][0]+b[1][0])/2,(a[1][1]+b[1][1])/2],b[1],b[0]];c.shop=s;}c.way=[];G.event('round',c);}else st=this.route(c,this.cR,1.35,dt);}
  else if(c.st=='round'){if(!c.way.length){if(!c.q.length){c.st='patrol';c.t=0;}else this.to(c,c.q.shift());}st=c.walk(1.3,dt);}
  else if(c.st=='notice'){c.t-=dt;c.face(P.p,dt,8);c.walk(0,dt);if(c.t<0){c.st='chase';this.run=0;this.atk=0;this.lost=0;c.rp=0;}}
  else if(c.st=='chase'){c.sus=1;this.run=(this.run||0)+dt;if(v>0){this.lost=0;this.last=P.p.slice();}else this.lost+=dt;if(this.lost<L.give*.67&&!P.hide)this.last=P.p.slice();const tgt=P.hide&&P.seen?P.hide.out:this.last;
   if(this.atk>0){this.atk-=dt;const w=this.atk;if(w>.95){c.arm+=(-2.5-c.arm)*(1-Math.exp(-dt*11));c.face(P.p,dt,5);st=c.walk(0,dt);if(d>1.2&&!P.hide){c.p[0]+=Math.sin(c.yaw)*dt*1.5;c.p[1]+=Math.cos(c.yaw)*dt*1.5;if(!this.free(c.p)){c.p[0]-=Math.sin(c.yaw)*dt*1.5;c.p[1]-=Math.cos(c.yaw)*dt*1.5;}}}
    else{if(!this.hitd){this.hitd=1;const a=Math.cos(wrap(Math.atan2(P.p[0]-c.p[0],P.p[1]-c.p[1])-c.yaw));const dd=D(c.p,P.p);G.swung(dd<1.62&&a>.55&&this.nav.sight(c.p,P.p)>0,c);}c.arm+=((w>.6?.35:0)-c.arm)*(1-Math.exp(-dt*(w>.7?26:6)));c.walk(0,dt);}}
   else{c.arm+=(-.55-c.arm)*(1-Math.exp(-dt*6));if(P.hide&&P.seen&&d<2.3){G.drag();this.atk=.95+L.wind;this.hitd=0;G.event('raise',c);}else if(d<1.5&&v>0){this.atk=.95+L.wind;this.hitd=0;G.event('raise',c);}
    else{if(c.rp<0){c.rp=.22;if(D(c.p,tgt)>.35)this.to(c,tgt);}st=c.walk((this.run<7?L.run[0]:L.run[1])+n*.05,dt);if(this.lost>L.give&&D(c.p,this.last)<.9||this.lost>7){c.st='search';c.t=0;c.sus=.62;this.plan(c,this.last);G.event('lost',c);}}}}
  else if(c.st=='check'){st=c.walk(1.95,dt);if(!c.way.length){c.t+=dt;c.look+=dt;c.turn(c.yaw+Math.sin(c.look*1.7)*1.2,dt,1.9);if(c.t>3.4){c.st='search';c.t=0;this.plan(c,c.p);}}}
  else if(c.st=='search'){if(!c.way.length){c.t-=dt;c.look+=dt;c.turn(c.yaw+Math.sin(c.look*1.9)*1.2,dt,2);if(c.t<0){const q=c.q.shift();if(!q){c.st='patrol';c.t=0;c.sus=.1;this.quiet=L.grace;this.rounds=Math.max(this.rounds,26);{let b=-1;this.cR.forEach((r,i)=>{const d=D(r,c.p);if(d>b){b=d;c.i=i-1;}});c.i=(c.i+this.cR.length)%this.cR.length;}G.event('calm',c);}else{this.to(c,q);c.t=1.9;}}}st=c.walk(1.6,dt);}
  if(c.st!='chase')c.arm+=(0-c.arm)*(1-Math.exp(-dt*5));if(st)G.boot(c,c.sp);
  // ---------------------------------------------------------------- owner: watches and raises the cry, never strikes
  const vo=this.see(o,L.far+1);let so=false;
  if(o.st!='point'){if(vo>0)o.sus+=dt*(vo*1.2+.08)*ey;else o.sus-=dt*.1;o.sus=cl(o.sus,0,1);if(o.sus>=1&&vo>0)this.notice(o);}
  if(o.st=='patrol'){so=this.route(o,this.oR,1.12,dt);}
  else if(o.st=='point'){o.sus=1;o.t-=dt;o.face(vo>0?P.p:this.last,dt,6);o.walk(0,dt);if(vo>0){o.t=Math.max(o.t,1.4);if(c.st=='chase'&&L.cry){this.last=P.p.slice();this.lost=Math.min(this.lost,.9);}if(this.shoutT<0){this.shoutT=3.6;this.say(o,['저기 있다!','순사, 이쪽이오!','내 기계를!'][Math.random()*3|0]);}}if(o.t<0){o.st='patrol';o.t=0;o.sus=.3;}}
  else if(o.st=='check'){so=o.walk(1.45,dt);if(!o.way.length){o.t+=dt;o.look+=dt;o.turn(o.yaw+Math.sin(o.look*1.5)*1.1,dt,1.6);if(o.t>3){o.st='patrol';o.t=0;}}}
  if(so)G.boot(o,o.sp);
 }
 free(p){const n=this.nav;return!n.g[Math.floor((p[1]-n.z0)/n.c)*n.w+Math.floor((p[0]-n.x0)/n.c)];}
 // places to poke a lantern into: near where the trail went cold, in order of distance
 plan(m,p){const G=this.G,H=this.G.hide.map(h=>[D(h.out,p),h.out]).filter(q=>q[0]<13).sort((a,b)=>a[0]-b[0]).slice(0,3).map(q=>q[1]);while(H.length>this.L.spots)H.splice(Math.random()*H.length|0,1);m.q=H.length?H:[G.shops.flatMap(s=>s.doors.map(d=>d[0])).sort((a,b)=>D(a,p)-D(b,p))[0]];m.t=1.1;m.look=0;}
}
