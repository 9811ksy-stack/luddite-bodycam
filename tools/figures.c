// Period figures sculpted as signed distance fields, polygonised with surface nets.
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef struct{float x,y,z;}V;
#define v(a,b,c) ((V){a,b,c})
static V ad(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);}static V sb(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);}static V ml(V a,float k){return v(a.x*k,a.y*k,a.z*k);}
static float dt(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static float ln(V a){return sqrtf(dt(a,a));}static V nz(V a){return ml(a,1/(ln(a)+1e-9f));}
static V cr(V a,V b){return v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
static V lp(V a,V b,float t){return ad(ml(a,1-t),ml(b,t));}
static float cl(float x,float a,float b){return x<a?a:x>b?b:x;}static float ss(float a,float b,float x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
static float smin(float a,float b,float k){float h=fmaxf(k-fabsf(a-b),0)/k;return fminf(a,b)-h*h*k*.25f;}static float smax(float a,float b,float k){return -smin(-a,-b,k);}
static unsigned hs(unsigned x){x^=x>>16;x*=0x7feb352d;x^=x>>15;x*=0x846ca68b;x^=x>>16;return x;}
static float rn(int a,int b,int c){return (hs(a*73856093u^b*19349663u^c*83492791u)&0xffff)/65535.f;}
static float no(V p){int i=floorf(p.x),j=floorf(p.y),k=floorf(p.z);float a=p.x-i,b=p.y-j,c=p.z-k;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);
#define L(p,q,t) ((p)+((q)-(p))*(t))
 return L(L(L(rn(i,j,k),rn(i+1,j,k),a),L(rn(i,j+1,k),rn(i+1,j+1,k),a),b),L(L(rn(i,j,k+1),rn(i+1,j,k+1),a),L(rn(i,j+1,k+1),rn(i+1,j+1,k+1),a),b),c);}
static float ell(V p,V c,V r){p=sb(p,c);V q=v(p.x/r.x,p.y/r.y,p.z/r.z),w=v(q.x/r.x,q.y/r.y,q.z/r.z);float k=ln(q);return k*(k-1)/(ln(w)+1e-9f);}
static float rc(V p,V a,V b,float r,float s){V ba=sb(b,a),pa=sb(p,a);float h=cl(dt(pa,ba)/(dt(ba,ba)+1e-9f),0,1);return ln(sb(pa,ml(ba,h)))-(r+(s-r)*h);}
static float tor(V p,V c,float R,float r,float sx,float sz){p=sb(p,c);p.x/=sx;p.z/=sz;float q=hypotf(p.x,p.z)-R;return hypotf(q,p.y)-r;}
enum{SKIN,HAIR,EYE,SHIRT,WAIST,COAT,BREECH,STOCK,SHOE,HAT,SCARF,TRIM,SHAWL,BRASS,LIP,NM};
typedef struct{float d;int m;}R;
typedef struct{const char*name;int seated,skirt,coat,hat,mask,belts,shawl,apron;V pel,ch,nk,hd,sh[2],el[2],wr[2],hip[2],kn[2],an[2];float yaw,pit,soot;float col[NM][3];V hdir[2];float lod,flare;}F;
static F f;static int headOnly;
static V rotH(V p){p=sb(p,f.hd);float c=cosf(-f.yaw),s=sinf(-f.yaw);p=v(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);c=cosf(-f.pit);s=sinf(-f.pit);return v(p.x,p.y*c-p.z*s,p.y*s+p.z*c);}
static void U(R*r,float d,int m){if(d<r->d){r->d=d;r->m=m;}}
static float fold(V p,float s,float amp){float n=no(v(p.x*s+no(ml(p,s*.7f))*2,p.y*s*.55f+no(ad(ml(p,s*.5f),v(7,3,1)))*2,p.z*s));return (1-fabsf(n*2-1)*2)*amp;}
static R map(V p){R r={9,0};
 V h=rotH(p);float hb=ln(h)-.30f; // ---- head
 if(hb<.1f){float ax=fabsf(h.x);V s=v(ax,h.y,h.z);
  float sk=ell(h,v(0,.028,-.012),v(.077,.1,.097));sk=smin(sk,ell(h,v(0,-.045,.022),v(.056,.072,.066)),.045);
  sk=smin(sk,rc(s,v(.012,.036,.079),v(.044,.03,.066),.0095,.008),.02);sk=smin(sk,ell(s,v(.043,-.012,.062),v(.02,.018,.02)),.03);
  sk=smax(sk,-ell(s,v(.031,.012,.096),v(.0185,.0115,.018)),.016);
  float ns=rc(h,v(0,.018,.086),v(0,-.02,.108),.0065,.0115);ns=smin(ns,ell(s,v(.0115,-.023,.096),v(.0085,.0075,.0105)),.008);sk=smin(sk,ns,.012);
  sk=smin(sk,ell(h,v(0,-.089,.072),v(.022,.017,.019)),.025);sk=smin(sk,rc(s,v(0,-.05,.083),v(.018,-.051,.074),.0095,.006),.012);
  sk=smax(sk,-rc(s,v(0,-.0515,.0935),v(.023,-.053,.08),.0022,.0016),.004);sk+=.0012f*(no(ml(h,90))-.5f)+.004f*(no(ml(h,28))-.5f);
  float ear=ell(s,v(.079,.002,-.012),v(.0085,.031,.019));ear=smax(ear,-ell(s,v(.087,.004,-.008),v(.005,.018,.01)),.006);sk=smin(sk,ear,.008);
  U(&r,sk,SKIN);float ey=ln(sb(s,v(.031,.0105,.0725)))-.0125f;U(&r,ey,EYE);float lid=ln(sb(s,v(.031,.0105,.072)))-.0142f;lid=smax(lid,-(fabsf(h.y-.009f)-.0)+.0042f,.002);U(&r,lid,SKIN);
  if(f.skirt!=2||1){float st=no(v(h.x*160,h.y*14,h.z*160))*.006f;float ha=ell(h,v(0,.04,-.022),v(.087,.103,.1))-st;float cut=h.z-.052f-.04f*ss(.06f,.095f,h.y+.012f*sinf(h.x*70))+.8f*fabsf(h.y-.06f)*(h.y<.06f)+.1f*(h.y>.06f);ha=smax(ha,cut,.01);ha=smax(ha,-(h.y+.085f),.02);if(f.hat>=1&&f.hat<=3)ha=smax(ha,h.y-.05f,.01);
   float sb_=ell(s,v(.07,-.02,.022),v(.012,.036,.016))-st*.5f;if(!f.skirt||f.skirt==2)ha=smin(ha,sb_,.01);U(&r,ha,HAIR);}
  if(f.mask){float mk=smin(ell(h,v(0,-.045,.02),v(.07,.085,.085)),ell(h,v(0,0,-.005),v(.089,.05,.1)),.03);mk=smin(mk,ell(h,v(0,-.018,.095),v(.026,.034,.026)),.03)-.004f-fold(h,26,.004);mk=smax(mk,h.y-.004f-h.z*.12f,.004);mk=smax(mk,-(h.y+.15f),.01);U(&r,mk,SCARF);}
  // hats
  V q=h;float rd=hypotf(q.x/.95f,(q.z+.01f)/1.12f);
  if(f.hat==1||f.hat==2){float H=f.hat==1?.10f:.165f;float yy=q.y-.062f-.06f*q.z;float rr=.0915f+(f.hat==2?.10f*(yy-.08f)*(yy-.08f)*6:(-.03f*yy))+.002f*no(ml(h,20));float c=smax(rd-rr,fabsf(yy-H/2)-H/2,.022);
   float br=smax(rd-.142f,fabsf(yy-.02f*ss(.09f,.14f,rd)*fabsf(q.x)*8+.003f)-.0045f,.006);U(&r,smin(c,br,.012),HAT);U(&r,smax(rd-rr-.003f,fabsf(yy-.017f)-.013f,.003),TRIM);}
  if(f.hat==3){float yy=q.y-.052f;float rr=.0945f-.05f*yy;float c=smax(rd-rr,fabsf(yy-.095f-.02f*(q.z>0))-.095f-.02f*(q.z>0),.008);U(&r,c,HAT);float pk=smax(hypotf(q.x,q.z-.035f)-.1f,fabsf(yy-.004f+(q.z-.08f)*.5f)-.0055f,.004);pk=smax(pk,-(q.z-.05f),.004);U(&r,pk,HAT);
   U(&r,smax(ell(h,v(0,.145,.1),v(.038,.045,.012)),rd-rr-.006f,.004),BRASS);float pl=rc(h,v(-.085,.2,.0),v(-.088,.33,.0),.016,.02)-.004f*no(ml(h,80));U(&r,pl,h.y>.27f?SHIRT:SCARF);
   U(&r,smax(rd-rr-.005f,fabsf(yy-.13f+.05f*cosf(q.x*18))-.006f,.003),SHIRT);}
  if(f.hat==4){float c=ell(h,v(0,.05,-.03),v(.098,.108,.112))-fold(h,30,.006);c=smax(c,h.z-.062f-.25f*h.y,.01);c=smax(c,-(h.y+.075f),.01);float fr=tor(v(h.x,h.z-.058f-.22f*h.y,h.y-.02f),v(0,0,0),.089,.013+.004f*sinf(atan2f(h.y,h.x)*26),1,1.08);U(&r,smin(c,fr,.01),HAT);}
  if(f.hat==5){float c=ell(h,v(0,.045,-.025),v(.098,.112,.11));c=smax(c,h.z-.03f,.01);c=smax(c,-(h.y+.08f),.01);float zz=h.z-.02f;float RR=.094f+.42f*zz;float br=fabsf(hypotf(h.x,(h.y-.015f)*.92f)-RR)-.004f;br=smax(br,fabsf(zz-.055f)-.06f,.006);br=smax(br,-(h.y+.085f),.01);U(&r,smin(c,br,.01),HAT);U(&r,tor(v(h.x,h.z-.03f,h.y-.02f),v(0,0,0),.101,.006,1,1.05),TRIM);}
 }
 if(headOnly&&0)return r;
 float lim=ln(v(fmaxf(fabsf(p.x)-.9f,0),0,0));(void)lim;
 // ---- body
 V ax=sb(f.ch,f.pel);float T=ln(ax);V up=ml(ax,1/T);
 U(&r,rc(p,ad(f.nk,v(0,-.03,0)),lp(f.nk,f.hd,.75),.056,.051),SKIN);
 V mid=lp(f.pel,f.ch,.5);float tf=fold(p,9,.007)+fold(p,21,.003);
 V pt=p;pt.z=(p.z-mid.z)*1.32f+mid.z; float torso=rc(pt,f.pel,mid,.148,.14);torso=smin(torso,rc(pt,mid,f.ch,.14,.162),.08);{V nb0=ad(f.nk,v(0,-.055,-.012));for(int s=0;s<2;s++)torso=smin(torso,rc(p,nb0,ad(f.sh[s],v(0,-.012,0)),.052,.056),.055);}if(f.skirt==1||f.skirt==3)torso=smin(torso,ell(v(fabsf(p.x-f.ch.x),p.y,p.z),v(.075,f.ch.y-.01,f.ch.z+.1),v(.062,.06,.055)),.05);
 int tm=f.coat?COAT:(f.skirt?COAT:WAIST);float dT=torso-(f.coat?.016f:.004f)-tf;
 if(f.coat==1||f.coat==3){ // open front: waistcoat visible in a V
  float w=.02f+.085f*ss(-.28f,.16f,dt(sb(p,f.ch),up));float wc=torso-.004f-tf*.4f;if(fabsf(p.x-f.ch.x)<w+.03f&&p.z>f.ch.z)U(&r,wc,WAIST);float op=smax(fabsf(p.x-f.ch.x)-w,-(p.z-f.ch.z-.03f),.01);dT=smax(dT,-op,.008);
  float lapel=smax(torso-.026f,fabsf(fabsf(p.x-f.ch.x)-w-.028f)-.024f,.008);lapel=smax(lapel,-(p.z-f.ch.z-.02f),.01);lapel=smax(lapel,-(dt(sb(p,f.ch),up)+.1f),.02);U(&r,lapel,COAT);}
 if(!f.skirt){float w0=f.pel.y+(f.coat==2?.02f:.03f);if(f.coat!=3)dT=smax(dT,w0-p.y+(f.coat==1||f.coat==0?.02f:0),.012);U(&r,smax(torso-.006f-tf*.5f,p.y-w0-.03f,.01),BREECH);}U(&r,dT,tm);
 if((f.coat||!f.skirt)){for(int b=0;b<5;b++)for(int s=-1;s<2;s+=2){if(f.coat&&f.coat!=2&&s>0)continue;float y=f.ch.y+.09f-b*.065f;float x=f.ch.x+(f.coat==2?s*.045f:0);V c=v(x,y,0);if(fabsf(p.y-y)<.03f&&fabsf(p.x-x)<.03f&&p.z>f.ch.z){V o=v(x,y,f.ch.z+.2);for(int k=0;k<0;k++);float zz=p.z;(void)o;(void)c;float dd=hypotf(p.x-x,p.y-y)-.009f;float su=(f.coat==2?torso-.02f:torso-.01f);(void)zz;U(&r,smax(su-.004f,dd,.003),BRASS);}}}
 // collar + neckerchief
 V nb=ad(f.nk,v(0,-.012,-.005));
 if(f.coat){float c=tor(p,ad(nb,v(0,0,-.008)),.074,.013,1,1.02);c=smin(c,tor(p,ad(nb,v(0,.026,-.014)),.076,.011,1,1),.02);if(f.coat!=2)c=smax(c,(p.z-f.nk.z-.045f),.01);U(&r,c,f.coat==2?TRIM:COAT);}
 if(!f.shawl){float c=tor(p,ad(nb,v(0,.012,.006)),.060,.018,1,1)-fold(p,40,.004);U(&r,c,SCARF);U(&r,smin(ell(p,ad(nb,v(0,-.005,.08)),v(.02,.017,.016)),rc(p,ad(nb,v(.005,-.01,.085)),ad(nb,v(.03,-.085,.105)),.01,.016),.01)-fold(p,50,.003),SCARF);}
 // arms
 for(int s=0;s<2;s++){V S=f.sh[s],E=f.el[s],W=f.wr[s];int sm=f.coat||f.skirt?COAT:SHIRT;float puff=sm==SHIRT?.012f:.004f;
  float am=fold(p,13,.008)+fold(p,30,.003);float a=rc(p,S,E,.066+puff,.052+puff);a=smin(a,rc(p,E,W,.052+puff,.04+puff*1.3f),.02)-am;a=smax(a,-(dt(sb(W,p),nz(sb(W,E)))-.0f),.008);if(a<r.d+.02f&&sm==tm&&a<.08f)r.d=smin(r.d,a,.03f);U(&r,a,sm);
  V wd=nz(sb(W,E));float cf=smax(rc(p,ad(W,ml(wd,-.05)),ad(W,ml(wd,-.004)),.05,.052),-(dt(sb(W,p),wd)-.0f),.004);if(f.coat)U(&r,cf,f.coat==2?TRIM:COAT);U(&r,rc(p,ad(W,ml(wd,-.02)),ad(W,ml(wd,.012)),.036,.034)-fold(p,50,.003),SHIRT);
  // hand: palm + curled fingers around grip axis hdir
  V g=nz(sb(nz(f.hdir[s]),ml(wd,dt(nz(f.hdir[s]),wd))));V o=nz(cr(wd,g));V P=ad(W,ml(wd,.058));V d=sb(p,P);float lx=dt(d,g),ly=dt(d,wd),lz=dt(d,o);float pal=ell(v(lx,ly,lz-.012f),v(0,0,0),v(.042,.047,.019));pal=smin(pal,rc(p,W,P,.026,.026),.02);
  float fg=9;for(int k=0;k<4;k++){float x=-.033f+k*.0215f,q=.0088f-(k==0)*.001f;V a0=v(x,.036,.008),a1=v(x,.052,-.018),a2=v(x,.026,-.034),a3=v(x,.008,-.022);V l=v(lx,ly,lz);float z=fminf(rc(l,a0,a1,q+.001f,q),fminf(rc(l,a1,a2,q,q-.0005f),rc(l,a2,a3,q-.0005f,q-.001f)));fg=smin(fg,z,.004);}
  V l=v(lx,ly,lz);float th=smin(rc(l,v(.034,-.02,.004),v(.047,.012,-.016),.013,.011),rc(l,v(.047,.012,-.016),v(.03,.03,-.036),.0105,.0085),.006);U(&r,smin(smin(pal,fg,.008),th,.01),SKIN);}
 // legs
 if(f.skirt!=1)for(int s=0;s<2;s++){V H=f.hip[s],K=f.kn[s],A=f.an[s];float lf=fold(p,12,.007);int pants=f.belts;
  float th=rc(p,H,K,.092,.062)-lf;V bk=ad(K,ml(nz(sb(A,K)),.07));th=smin(th,rc(p,K,bk,.062,.056)-lf*.6f,.02);U(&r,th,BREECH);
  if(pants)U(&r,rc(p,K,ad(A,v(0,.03,0)),.06,.052)-lf,BREECH);else{V cf=ad(lp(K,A,.33),v(0,0,-.012));float c=smin(rc(p,K,cf,.05,.054),rc(p,cf,A,.054,.034),.03)-.0015f*sinf(p.y*300)*0;U(&r,c,STOCK);U(&r,tor(p,bk,.054,.007,1,1),TRIM);}
  V toe=ad(A,v((s?1:-1)*.025f,-.045,.155));V fl=v(p.x,p.y,p.z);float so=rc(v(fl.x,(fl.y-A.y+.04f)*1.15f+A.y-.04f,fl.z),ad(A,v(0,-.03,-.02)),toe,.044,.036);so=smin(so,rc(p,ad(A,v(0,-.02,0)),ad(A,v(0,pants?.06:.02,0)),.043,.044),.03);so=smax(so,-(p.y-(A.y-.08f)),.008);U(&r,so,SHOE);if(!pants)U(&r,smax(ell(p,ad(A,v((s?1:-1)*.008f,.012,.07)),v(.024,.012,.022)),-(ell(p,ad(A,v((s?1:-1)*.008f,.012,.07)),v(.014,.02,.012))),.002),BRASS);}
 // skirts
 if(f.skirt&&!f.seated){float y0=f.skirt==1?.03f:f.skirt==2?.52f:.30f;float yw=f.skirt==2?1.12f:1.08f;float t=cl((yw-p.y)/(yw-y0),0,1);float an=atan2f(p.x,p.z);float rad=(f.skirt==1?.15f+.21f*powf(t,.8f):.165f+.15f*t);float fr=sinf(an*13+no(v(an*2,p.y*3,1))*5+p.y*2)*.5f+.5f*sinf(an*7+2+no(v(an*3,p.y*2,5))*4);rad+=fr*.026f*t+tf;
  V c=lp(v(0,y0,0),v(f.pel.x,yw,f.pel.z),cl((p.y-y0)/(yw-y0),0,1));float d=(hypotf(p.x-c.x,(p.z-c.z)*1.12f)-rad)*.82f;d=smax(d,p.y-yw,.03);d=smax(d,y0+.012f*sinf(an*5)-p.y,.012);r.d=d<r.d+.03f&&r.m==COAT?smin(r.d,d,.04):r.d;U(&r,d,COAT);}
 if(f.skirt&&f.seated){float a=9;for(int s=0;s<2;s++){a=smin(a,rc(p,f.hip[s],f.kn[s],.15,.125),.1);a=smin(a,rc(p,f.kn[s],ad(f.an[s],v(0,.02,-.04)),.125,.19),.1);}a-=fold(v(p.x*1.6f,p.y*.5f,p.z*.7f),9,.022);a=smax(a,.03f-p.y,.01);U(&r,a,f.apron&&p.z>.16f&&fabsf(p.x)<.16f?SHIRT:COAT);}
 if(f.coat&&!f.skirt&&!f.seated){ // coat tails / greatcoat skirts
  float yw=f.pel.y+.06f,y0=f.coat==3?.28f:f.coat==2?.72f:.50f;float t=cl((yw-p.y)/(yw-y0),0,1),an=atan2f(p.x-f.pel.x,p.z-f.pel.z);float rad=.158f+f.flare+(f.coat==3?.12f:.05f)*t+sinf(an*9+no(v(an*2,p.y*4,2))*4)*.012f*t+tf;float d=(hypotf(p.x-f.pel.x,(p.z-f.pel.z)*1.2f)-rad)*.85f;d=smax(d,-(d+.03f),.01);d=smax(d,p.y-yw,.02);d=smax(d,y0-p.y,.01);
  float cut=f.coat==3?(.02f+.05f*t-fabsf(p.x-f.pel.x)):(.04f+.26f*t-fabsf(p.x-f.pel.x));if(f.coat==2)d=smax(d,p.z-f.pel.z+.06f,.01);else if(p.z>f.pel.z-(f.coat==3?0:.10f*t))d=smax(d,cut,.01);U(&r,d,COAT);}
 if(f.belts){for(int s=-1;s<2;s+=2){float u=(p.x-f.ch.x)*s*.8f+(p.y-f.ch.y+.04f)*.6f;float b=smax(torso-.026f,fabsf(u)-.027f,.004);b=smax(b,-(p.y-f.pel.y-.02f),.01);b=smax(b,p.y-f.sh[0].y-.07f,.01);U(&r,b,SHIRT);}U(&r,smax(torso-.034f,fmaxf(fabsf(p.x-f.ch.x)-.026f,fabsf(p.y-f.ch.y+.04f)-.035f),.004),BRASS);for(int b=0;b<6;b++){float y=f.ch.y+.1f-b*.05f;if(fabsf(p.y-y)<.02f&&p.z>f.ch.z)U(&r,smax(smax(torso-.021f,fabsf(p.y-y)-.007f,.003),fabsf(p.x)-.075f,.003),SHIRT);}
  U(&r,ell(v(p.x-f.pel.x-.0f,p.y-.93f,p.z-f.pel.z+.17f),v(0,0,0),v(.1,.075,.05)),HAT);}
 if(f.shawl){float y=p.y-f.sh[0].y;float a=smin(torso,rc(p,f.sh[0],f.sh[1],.075,.075),.06);for(int s=0;s<2;s++)a=smin(a,rc(p,f.sh[s],lp(f.sh[s],f.el[s],.75),.08,.068),.05);a-=.02f+fold(p,11,.016)+fold(p,28,.004);float hem=-.26f+.55f*fabsf(p.x)*(p.z>0?1.f:.4f)-(p.z>0?.05f:.1f);a=smax(a,hem-y,.012);a=smax(a,y-.1f,.03);a=smin(a,tor(p,ad(nb,v(0,.005,0)),.075,.024,1,1)-fold(p,30,.006),.03);U(&r,a,SHAWL);U(&r,ell(p,ad(f.ch,v(0,.02,.16)),v(.03,.026,.024))-fold(p,40,.005),SHAWL);}
 return r;}
static float D(V p){return map(p).d;}
typedef struct{V p,n;float c[3];float ao,arm,tint,tor;unsigned char lay;}Vx;
static Vx*vx;static int nv,ni;static int*ix;
static void mesh(V lo,V hi,float h,int part){ // part 0 body (below cut) 1 head
 int nx=(hi.x-lo.x)/h+2,ny=(hi.y-lo.y)/h+2,nzz=(hi.z-lo.z)/h+2;long n=(long)nx*ny*nzz;float*g=malloc(n*4);
#define G(i,j,k) g[((long)(k)*ny+(j))*nx+(i)]
 const int B=4;for(int k=0;k<nzz;k+=B)for(int j=0;j<ny;j+=B)for(int i=0;i<nx;i+=B){float c=D(v(lo.x+(i+1.5f)*h,lo.y+(j+1.5f)*h,lo.z+(k+1.5f)*h));int far=fabsf(c)>h*B*1.9f+.03f;
  for(int c3=k;c3<k+B&&c3<nzz;c3++)for(int b=j;b<j+B&&b<ny;b++)for(int a=i;a<i+B&&a<nx;a++)G(a,b,c3)=far?c:D(v(lo.x+a*h,lo.y+b*h,lo.z+c3*h));}
 int*id=malloc(n*4);memset(id,-1,n*4);
 for(int k=0;k<nzz-1;k++)for(int j=0;j<ny-1;j++)for(int i=0;i<nx-1;i++){float s[8];int m=0;for(int q=0;q<8;q++){s[q]=G(i+(q&1),j+(q>>1&1),k+(q>>2));m|=(s[q]<0)<<q;}if(m==0||m==255)continue;
  V a=v(0,0,0);int c=0;for(int q=0;q<8;q++)for(int b=1;b<8;b<<=1)if(!(q&b)){int w=q|b;if((s[q]<0)!=(s[w]<0)){float t=s[q]/(s[q]-s[w]);V A=v(q&1,q>>1&1,q>>2),Bq=v(w&1,w>>1&1,w>>2);a=ad(a,lp(A,Bq,t));c++;}}
  a=ml(a,1.f/c);V P=v(lo.x+(i+a.x)*h,lo.y+(j+a.y)*h,lo.z+(k+a.z)*h);Vx*o=&vx[nv];
  float e=part?.0012f:.0022f;
  for(int it=0;it<2;it++){float d0=D(P);V N=v(D(v(P.x+e,P.y,P.z))-D(v(P.x-e,P.y,P.z)),D(v(P.x,P.y+e,P.z))-D(v(P.x,P.y-e,P.z)),D(v(P.x,P.y,P.z+e))-D(v(P.x,P.y,P.z-e)));o->n=nz(N);if(it==0)P=sb(P,ml(o->n,cl(d0,-h*.5f,h*.5f)));}
  o->p=P;R r=map(P);float ao=1;{float oc=0,w=1;for(int q=1;q<6;q++){float t=.012f*q*q*.6f+.006f;oc+=w*(t-D(ad(P,ml(o->n,t))));w*=.72f;}ao=cl(1-2.2f*oc,0.08,1);}o->ao=ao;
  float*C=f.col[r.m];for(int q=0;q<3;q++)o->c[q]=C[q];V hh=rotH(P);
  if(r.m==SKIN){float bl=no(ml(hh,24));float red=ss(.05f,0,ln(sb(v(fabsf(hh.x),hh.y,hh.z),v(.04,-.015,.07))))+ss(.025f,0,ln(sb(hh,v(0,-.02,.11))));o->c[0]*=1+.12f*red;o->c[1]*=1-.16f*red;o->c[2]*=1-.18f*red;float st=f.soot*ss(.5f,.72f,no(ml(hh,26))*.65f+.35f*no(v(hh.x*70,hh.y*22,hh.z*70)))*.85f;float dirt=.86f+.26f*bl;float beard=(ln(hh)<.2f&&hh.y<-.03f&&!(f.skirt==1||f.skirt==3)?.26f:0)*ss(-.02f,-.06f,hh.y);for(int q=0;q<3;q++)o->c[q]=L(o->c[q]*dirt*(1-beard),.018f,st);
   if(fabsf(hh.y+.0515f)<.011f&&fabsf(hh.x)<.024f&&hh.z>.06f){o->c[0]*=.85f;o->c[1]*=.62f;o->c[2]*=.62f;}}
  if(r.m==EYE){V s=v(fabsf(hh.x)-.031f,hh.y-.0105f,hh.z-.0725f);float q=hypotf(s.x,s.y);float w=q<.0028f?.008f:q<.0064f?.07f:.30f;o->c[0]=w;o->c[1]=w*.93f;o->c[2]=w*.85f;}
  if(r.m==COAT&&f.skirt==3){float s=.055f;V q=v(atan2f(P.x,P.z)*.26f,P.y,0);float a1=q.x/s,b1=q.y/s;int ro=floorf(b1);a1+=.5f*(ro&1);float fx=a1-floorf(a1)-.5f,fy=b1-ro-.5f;if(hypotf(fx,fy)<.22f){o->c[0]=.14f;o->c[1]=.03f;o->c[2]=.025f;}}
  if(r.m==STOCK&&f.skirt==3){if(fmodf(atan2f(P.x-(P.x>0?.1f:-.1f),P.z)*3+9,1)<.4f){o->c[0]=.1f;o->c[1]=.16f;o->c[2]=.25f;}}
  o->tint=(r.m==COAT&&!f.belts)||r.m==WAIST||r.m==SHAWL;o->lay=r.m==SKIN||r.m==EYE||r.m==HAIR||r.m==SHOE||r.m==BRASS||r.m==HAT?(r.m==BRASS?8:12):r.m==STOCK?11:9;if(r.m==SKIN)o->lay=13;if(r.m==EYE)o->lay=14;if(r.m==BRASS)o->lay=15;
  float mud=ss(.35f,.0f,P.y+.12f*no(ml(P,14)))*(f.skirt==1?.6f:.75f);for(int q=0;q<3;q++){float mc=q==0?.06f:q==1?.045f:.03f;o->c[q]=L(o->c[q],mc,mud);};
  float aw=0;for(int s=0;s<2;s++){V S=f.sh[s],E=f.el[s],W=ad(f.wr[s],ml(nz(sb(f.wr[s],E)),.08));float da=fminf(rc(P,lp(S,E,.35),E,.07,.06),rc(P,E,W,.06,.07));float db=rc(P,f.pel,f.ch,.15,.15);aw=fmaxf(aw,ss(.03f,-.0f,da)*ss(-.03f,.05f,db+.02f));}
  o->arm=aw;o->tor=ss(f.pel.y-.05f,f.hd.y,P.y);id[((long)k*ny+j)*nx+i]=nv++;}
#define I(i,j,k) id[((long)(k)*ny+(j))*nx+(i)]
 for(int k=1;k<nzz-1;k++)for(int j=1;j<ny-1;j++)for(int i=1;i<nx-1;i++){int s0=G(i,j,k)<0;for(int a=0;a<3;a++){int s1=a==0?G(i+1,j,k)<0:a==1?G(i,j+1,k)<0:G(i,j,k+1)<0;if(s0==s1)continue;int q[4];
   if(a==0){q[0]=I(i,j-1,k-1);q[1]=I(i,j,k-1);q[2]=I(i,j,k);q[3]=I(i,j-1,k);}else if(a==1){q[0]=I(i-1,j,k-1);q[1]=I(i-1,j,k);q[2]=I(i,j,k);q[3]=I(i,j,k-1);}else{q[0]=I(i-1,j-1,k);q[1]=I(i,j-1,k);q[2]=I(i,j,k);q[3]=I(i-1,j,k);}
   if(q[0]<0||q[1]<0||q[2]<0||q[3]<0)continue;int t[6]={q[0],q[1],q[2],q[0],q[2],q[3]};if(!s0){t[1]=q[2];t[2]=q[1];t[4]=q[3];t[5]=q[2];}for(int w=0;w<6;w++)ix[ni++]=t[w];}}
 free(g);free(id);}
static void C(int m,float r,float g,float b){f.col[m][0]=r;f.col[m][1]=g;f.col[m][2]=b;}
static void base(const char*n){memset(&f,0,sizeof f);f.name=n;f.pel=v(0,.95,0);f.ch=v(0,1.26,.0);f.nk=v(0,1.455,-.005);f.hd=v(0,1.605,.018);
 for(int s=0;s<2;s++){float q=s?1:-1;f.sh[s]=v(q*.17,1.375,-.01);f.el[s]=v(q*.235,1.13,-.03);f.wr[s]=v(q*.22,.9,.06);f.hip[s]=v(q*.085,.92,0);f.kn[s]=v(q*.1,.49,.02);f.an[s]=v(q*.115,.08,-.02);f.hdir[s]=v(0,0,1);}
 C(SKIN,.60,.40,.30);C(HAIR,.045,.028,.018);C(EYE,.5,.5,.5);C(SHIRT,.42,.39,.32);C(WAIST,.13,.10,.07);C(COAT,.10,.075,.055);C(BREECH,.13,.11,.085);C(STOCK,.28,.27,.25);C(SHOE,.02,.017,.015);C(HAT,.02,.019,.018);C(SCARF,.28,.045,.04);C(TRIM,.035,.03,.028);C(SHAWL,.24,.07,.05);C(BRASS,.55,.36,.12);C(LIP,.3,.1,.1);}
static void emit(const char*dir,float hb,float hh){nv=ni=0;float lo=9,hi=-9;(void)lo;(void)hi;float x=.75;V a=v(-x,-.02,-.62),b=v(x,2.2,.75);
 mesh(a,b,hb,0);int bodyN=nv,bodyI=ni;(void)bodyN;(void)bodyI;
 if(hh>0){ // replace head region with a finer grid
  float cut=f.nk.y+.035f;int*keep=malloc(ni*4),k=0;for(int t=0;t<ni;t+=3){V p=ml(ad(ad(vx[ix[t]].p,vx[ix[t+1]].p),vx[ix[t+2]].p),1/3.f);V q=sb(p,f.hd);if(!(fabsf(q.x)<.19f&&fabsf(q.z)<.22f&&p.y>cut)||p.y>f.hd.y+.45f){keep[k++]=ix[t];keep[k++]=ix[t+1];keep[k++]=ix[t+2];}}
  memcpy(ix,keep,k*4);ni=k;free(keep);mesh(v(f.hd.x-.19,cut-.02,f.hd.z-.22),v(f.hd.x+.19,f.hd.y+.45,f.hd.z+.22),hh,1);}
 // drop unused
 int*mp=malloc(nv*4);memset(mp,-1,nv*4);int c=0;for(int t=0;t<ni;t++){if(mp[ix[t]]<0)mp[ix[t]]=c++;}Vx*o=malloc(c*sizeof(Vx));for(int i=0;i<nv;i++)if(mp[i]>=0)o[mp[i]]=vx[i];
 char p[300];sprintf(p,"%s/%s.bin",dir,f.name);FILE*F_=fopen(p,"wb");fwrite(&c,4,1,F_);fwrite(&ni,4,1,F_);for(int i=0;i<c;i++){Vx*q=&o[i];float w[14]={q->p.x,q->p.y,q->p.z,q->n.x,q->n.y,q->n.z,q->c[0],q->c[1],q->c[2],q->ao,q->arm,q->tint,q->tor,q->lay};fwrite(w,4,14,F_);}for(int t=0;t<ni;t++)fwrite(&mp[ix[t]],4,1,F_);
 float piv[9]={f.sh[1].y,f.sh[1].z,f.wr[1].x,f.wr[1].y,f.wr[1].z,f.el[1].x,f.el[1].y,f.el[1].z,0};fwrite(piv,4,9,F_);fclose(F_);printf("%s v%d t%d\n",f.name,c,ni/3);free(mp);free(o);}
int main(int c,char**a){const char*d=a[1];float hb=atof(a[2]),hh=atof(a[3]);const char*only=c>4?a[4]:0;vx=malloc(sizeof(Vx)*600000);ix=malloc(4*4000000);
#define GO if(!only||strstr(only,f.name))emit(d,hb,hh);
 base("knitter");f.seated=1;f.pel=v(0,.63,-.02);f.ch=v(0,.93,.07);f.nk=v(0,1.12,.10);f.hd=v(0,1.255,.155);f.pit=.38;for(int s=0;s<2;s++){float q=s?1:-1;f.sh[s]=v(q*.165,1.06,.075);f.el[s]=v(q*.27,.84,.17);f.wr[s]=v(q*.21,.93,.40);f.hip[s]=v(q*.09,.6,.02);f.kn[s]=v(q*.13,.60,.43);f.an[s]=v(q*.11,.17,.50);f.hdir[s]=v(q,0.1,0);}C(SCARF,.07,.10,.14);C(WAIST,.10,.085,.06);GO
 base("seamer");f.seated=1;f.skirt=1;f.hat=4;f.shawl=1;f.apron=1;f.pel=v(0,.53,-.04);f.ch=v(0,.81,.02);f.nk=v(0,.995,.04);f.hd=v(0,1.125,.09);f.pit=.42;f.yaw=.12;for(int s=0;s<2;s++){float q=s?1:-1;f.sh[s]=v(q*.145,.935,.02);f.el[s]=v(q*.23,.71,.10);f.wr[s]=v(q*.085,.70,.31);f.hip[s]=v(q*.08,.5,.02);f.kn[s]=v(q*.11,.52,.38);f.an[s]=v(q*.1,.07,.36);f.hdir[s]=v(0,1,0);}C(HAT,.5,.47,.4);C(COAT,.07,.085,.12);C(SHAWL,.2,.16,.1);C(HAIR,.08,.04,.02);GO
 base("torch");f.coat=1;f.hat=1;f.soot=.9;f.mask=1;f.el[1]=v(.33,1.31,.16);f.wr[1]=v(.31,1.45,.40);f.hdir[1]=v(.1,1,.1);f.el[0]=v(-.27,1.15,-.06);f.wr[0]=v(-.25,.98,.15);f.kn[1]=v(.11,.5,.1);f.an[1]=v(.14,.08,.1);f.an[0]=v(-.13,.08,-.14);f.yaw=.2;GO
 base("hammer");f.soot=.8;f.mask=1;f.pel=v(0,.90,-.04);f.ch=v(.0,1.21,.03);f.nk=v(0,1.4,.07);f.hd=v(0,1.545,.12);f.pit=.2;f.sh[0]=v(-.15,1.35,.04);f.sh[1]=v(.16,1.36,.02);f.el[0]=v(-.17,1.53,.27);f.wr[0]=v(-.02,1.72,.20);f.el[1]=v(.28,1.56,.17);f.wr[1]=v(.10,1.78,.06);f.hdir[0]=v(.45,.3,-.6);f.hdir[1]=v(.45,.3,-.6);f.hip[0]=v(-.09,.88,-.03);f.hip[1]=v(.09,.88,-.03);f.kn[0]=v(-.15,.48,.2);f.an[0]=v(-.17,.08,.16);f.kn[1]=v(.14,.46,-.10);f.an[1]=v(.18,.08,-.3);C(WAIST,.09,.06,.045);GO
 base("ludd");f.skirt=3;f.hat=1;f.shawl=1;f.soot=.45;f.el[1]=v(.40,1.36,.12);f.wr[1]=v(.60,1.43,.25);f.hdir[1]=v(0,1,.2);f.el[0]=v(-.28,1.14,.0);f.wr[0]=v(-.2,1.02,.2);f.hdir[0]=v(.1,.5,1);f.an[0]=v(-.14,.08,.16);f.kn[0]=v(-.12,.49,.13);f.an[1]=v(.13,.08,-.16);f.yaw=.55;C(COAT,.11,.20,.28);C(SHAWL,.32,.05,.05);C(TRIM,.22,.38,.48);C(STOCK,.45,.43,.38);GO
 base("smock");f.skirt=2;f.hat=1;f.mask=1;f.el[1]=v(.27,1.16,.10);f.wr[1]=v(.25,1.14,.33);f.hdir[1]=v(0,1,0);f.yaw=-.25;f.an[1]=v(.13,.08,.1);f.kn[1]=v(.11,.49,.08);C(COAT,.30,.27,.2);C(SCARF,.05,.06,.09);GO
 base("labourer");f.skirt=2;f.hat=1;f.yaw=.15;f.pit=.18;f.el[0]=v(-.25,1.13,.0);f.wr[0]=v(-.06,1.0,.22);f.el[1]=v(.25,1.13,.0);f.wr[1]=v(.07,1.02,.23);f.hdir[0]=f.hdir[1]=v(0,1,0);C(COAT,.26,.23,.17);C(SCARF,.16,.05,.04);GO
 base("soldier");f.coat=2;f.hat=3;f.belts=1;f.el[0]=v(-.23,1.12,-.02);f.wr[0]=v(-.17,.93,.14);f.hdir[0]=v(0,1,0);f.el[1]=v(.22,1.12,-.02);f.wr[1]=v(.205,.87,.02);f.an[0]=v(-.06,.08,-.02);f.an[1]=v(.06,.08,-.02);f.kn[0]=v(-.075,.49,.01);f.kn[1]=v(.075,.49,.01);C(COAT,.42,.028,.022);C(TRIM,.38,.30,.06);C(BREECH,.2,.2,.205);C(SHIRT,.58,.56,.5);C(SCARF,.35,.02,.02);GO
 base("widow");f.skirt=1;f.hat=5;f.shawl=1;f.pit=.25;f.hd=v(0,1.55,.04);f.nk=v(0,1.41,.01);f.ch=v(0,1.2,0);for(int s=0;s<2;s++){float q=s?1:-1;f.sh[s]=v(q*.15,1.345,-.005);f.el[s]=v(q*.23,1.09,.05);f.wr[s]=v(q*.07,1.03,.21);f.hdir[s]=v(0,1,0);}C(COAT,.05,.045,.05);C(SHAWL,.09,.085,.09);C(HAT,.16,.13,.08);C(TRIM,.03,.03,.035);GO
 base("grip");f.coat=1;f.sh[0]=v(-.2,1.16,-.1);f.sh[1]=v(.2,1.16,-.1);f.el[1]=v(.30,.98,.08);f.wr[1]=v(.10,1.0,.34);f.el[0]=v(-.34,.98,.20);f.wr[0]=v(-.14,1.12,.46);f.hdir[0]=f.hdir[1]=v(-.173,.14,.116);C(COAT,.12,.09,.06);GO
 base("constable");f.flare=.02f;f.coat=1;f.hat=2;f.el[1]=v(.315,1.14,-.02);f.wr[1]=v(.335,1.07,.21);f.hdir[1]=v(0,1,.35);f.el[0]=v(-.26,1.12,.0);f.wr[0]=v(-.25,1.13,.24);f.hdir[0]=v(1,0,0);f.an[0]=v(-.1,.08,-.01);f.an[1]=v(.1,.08,-.01);f.kn[0]=v(-.092,.49,.02);f.kn[1]=v(.092,.49,.02);C(COAT,.035,.045,.085);C(WAIST,.30,.05,.04);C(SCARF,.02,.02,.022);C(BREECH,.10,.10,.11);C(STOCK,.03,.028,.026);C(BRASS,.6,.42,.16);GO
 base("owner");f.flare=.02f;f.coat=3;f.hat=2;f.el[1]=v(.28,1.12,-.02);f.wr[1]=v(.25,.92,.10);f.hdir[1]=v(0,0,1);f.el[0]=v(-.26,1.14,.02);f.wr[0]=v(-.25,1.18,.26);f.hdir[0]=v(1,0,0);C(COAT,.085,.048,.034);C(WAIST,.42,.34,.16);C(SCARF,.62,.60,.55);C(BREECH,.36,.31,.22);C(STOCK,.5,.48,.44);C(HAIR,.28,.27,.25);GO
 base("gent");f.coat=3;f.hat=2;f.el[1]=v(.29,1.13,.04);f.wr[1]=v(.28,.98,.24);f.hdir[1]=v(0,1,.1);C(COAT,.06,.055,.06);C(WAIST,.3,.25,.15);C(SCARF,.6,.58,.53);C(BREECH,.35,.3,.2);C(STOCK,.03,.028,.026);GO
 return 0;}
