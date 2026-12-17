// Procedural, tileable PBR sources. Writes raw RGB: <name>_a (albedo, sRGB) and <name>_n (nx, ny, height)
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#define N 1024
typedef struct{float r,g,b;}V;
static float H[N*N],T[N*N];static V A[N*N];
static unsigned hs(unsigned x){x^=x>>16;x*=0x7feb352d;x^=x>>15;x*=0x846ca68b;x^=x>>16;return x;}
static float rnd(int a,int b,int s){return (hs(a*73856093u^hs(b*19349663u^hs(s*83492791u)))&0xffffff)/16777216.f;}
static int md(int a,int p){a%=p;return a<0?a+p:a;}
static float sm(float a,float b,float x){x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x);}
static float mx(float a,float b,float t){return a+(b-a)*t;}
static float cl(float x){return x<0?0:x>1?1:x;}
static float vn(float x,float y,int px,int py,int s){int i=floorf(x),j=floorf(y);float f=x-i,g=y-j;f=f*f*f*(f*(f*6-15)+10);g=g*g*g*(g*(g*6-15)+10);
 return mx(mx(rnd(md(i,px),md(j,py),s),rnd(md(i+1,px),md(j,py),s),f),mx(rnd(md(i,px),md(j+1,py),s),rnd(md(i+1,px),md(j+1,py),s),f),g);}
static float fbm(float u,float v,int fx,int fy,int o,int s){float a=.5,t=0,n=0;for(int k=0;k<o;k++){t+=a*vn(u*fx,v*fy,fx,fy,s+k);n+=a;a*=.5;fx*=2;fy*=2;}return t/n;}
static float worley(float u,float v,int f,int s,float*id,float*d2){float x=u*f,y=v*f;int i=floorf(x),j=floorf(y);float b=9,c=9;for(int q=-1;q<2;q++)for(int p=-1;p<2;p++){int a=md(i+p,f),e=md(j+q,f);float dx=i+p+rnd(a,e,s)-x,dy=j+q+rnd(a,e,s+1)-y,d=dx*dx+dy*dy;if(d<b){c=b;b=d;*id=rnd(a,e,s+2);}else if(d<c)c=d;}*d2=sqrtf(c);return sqrtf(b);}
// rows of random-width blocks. returns signed inset distance (in metres of 2m tile), id
static float E_[64][64];static int C_[64];
static void mkrows(int rows,float lo,float hi,int s){for(int r=0;r<rows;r++){float w[64],t=0;int n=0;while(t<1&&n<60){w[n]=lo+(hi-lo)*rnd(r,n,s);t+=w[n++];}
  if(n>1&&t-1>w[n-1]*.5){t-=w[--n];}float a=rnd(r,99,s);for(int k=0;k<n;k++){E_[r][k]=a;a+=w[k]/t;}E_[r][n]=a;C_[r]=n;}}
static float block(float u,float v,int rows,float rad,float*id,float*lx,float*ly){v-=floorf(v);int r=(int)(v*rows)%rows;float y=v*rows-r;u-=floorf(u);if(u<E_[r][0])u+=1;int k=0;while(k<C_[r]-1&&u>=E_[r][k+1])k++;
 float a=E_[r][k],b=E_[r][k+1];float W=(b-a)*2,Hh=2.f/rows;float px=(u-(a+b)/2)*2,py=(y-.5)*Hh;*lx=px/(W/2);*ly=py/(Hh/2);*id=rnd(r,k,777);
 float qx=fabsf(px)-W/2+rad,qy=fabsf(py)-Hh/2+rad;float o=sqrtf(fmaxf(qx,0)*fmaxf(qx,0)+fmaxf(qy,0)*fmaxf(qy,0))+fminf(fmaxf(qx,qy),0)-rad;return -o;}
static void sv(const char*dir,const char*n,float depth,float tile){ // depth metres, tile metres
 static unsigned char o[N*N*3];char p[256];
 for(int i=0;i<N*N;i++){o[i*3]=255*powf(cl(A[i].r),1/2.2f);o[i*3+1]=255*powf(cl(A[i].g),1/2.2f);o[i*3+2]=255*powf(cl(A[i].b),1/2.2f);}
 sprintf(p,"%s/%s_a.raw",dir,n);FILE*f=fopen(p,"wb");fwrite(o,3,N*N,f);fclose(f);
 float k=depth/(tile/N)/8;
 for(int y=0;y<N;y++)for(int x=0;x<N;x++){
#define h(a,b) H[md(y+(b),N)*N+md(x+(a),N)]
  float dx=(h(1,-1)+2*h(1,0)+h(1,1)-h(-1,-1)-2*h(-1,0)-h(-1,1))*k,dy=(h(-1,1)+2*h(0,1)+h(1,1)-h(-1,-1)-2*h(0,-1)-h(1,-1))*k;
  float l=1/sqrtf(dx*dx+dy*dy+1);int i=y*N+x;o[i*3]=255*(.5-.5*dx*l)+.5;o[i*3+1]=255*(.5-.5*dy*l)+.5;o[i*3+2]=255*cl(H[i]);}
 sprintf(p,"%s/%s_n.raw",dir,n);f=fopen(p,"wb");fwrite(o,3,N*N,f);fclose(f);puts(n);}
#define LOOP for(int y=0;y<N;y++)for(int x=0;x<N;x++){int i=y*N+x;float u=(x+.5f)/N,v=(y+.5f)/N;
static V mixv(V a,V b,float t){return (V){mx(a.r,b.r,t),mx(a.g,b.g,t),mx(a.b,b.b,t)};}
static V mul(V a,float k){return (V){a.r*k,a.g*k,a.b*k};}
int main(int c,char**a){const char*d=a[1];float id,lx,ly,d2;
 mkrows(15,.055,.105,3);LOOP float w=(fbm(u,v,9,9,3,10)-.5)*.022,w2=(fbm(u,v,9,9,3,20)-.5)*.022;float e=block(u+w,v+w2,15,.035,&id,&lx,&ly);
  float n=fbm(u,v,24,24,5,30),m=fbm(u,v,5,5,4,40);float dome=sm(.004,.036,e);dome=dome*(1-.16*(lx*lx+ly*ly));
  H[i]=cl(.16+.1*n+dome*(.52+.2*id)+(n-.5)*.16*dome+lx*(id-.5)*.1*dome);
  V s=mixv((V){.13,.125,.12},(V){.23,.205,.175},id);if(id>.8)s=(V){.17,.12,.10};s=mul(s,.6+.8*n);V g=mul((V){.07,.056,.042},.6+.9*n);A[i]=mixv(g,s,sm(.006,.02,e));A[i]=mul(A[i],.75+.5*m);}
 sv(d,"cobble",.045,2);
 mkrows(26,.11,.1101,5);for(int r=0;r<26;r++){int n=12;float t=(r&1)?.0833:0;t+=rnd(r,1,9)*.008;E_[r][0]=t;for(int k=0;k<n;k++){E_[r][k+1]=E_[r][k]+((k&1)?.0556:.1111);}C_[r]=n;}
 LOOP float w=(fbm(u,v,30,30,3,50)-.5)*.004;float e=block(u+w,v+w*.8,26,.008,&id,&lx,&ly);float n=fbm(u,v,64,64,4,60),m=fbm(u,v,4,4,5,70),q=fbm(u,v,14,14,4,75);
  float b=sm(.004,.011,e-(n-.5)*.006);float chip=sm(.7,.8,q)*.5;H[i]=cl(.28+.14*n*(1-b)+b*(.42+.12*(id-.5)+.16*(n-.5)-chip*.3)+lx*(id-.5)*.06*b);
  V s=mixv((V){.26,.085,.05},(V){.36,.15,.085},id);if(id>.83)s=(V){.11,.06,.05};if(id<.12)s=(V){.38,.2,.12};s=mul(s,.65+.7*n);V g=mul((V){.3,.27,.22},.5+.6*n);A[i]=mixv(g,s,b);A[i]=mul(A[i],.45+.9*m);}
 sv(d,"brick",.016,2);
 mkrows(9,.13,.3,7);LOOP float w=(fbm(u,v,12,12,4,80)-.5)*.02,w2=(fbm(u,v,12,12,4,84)-.5)*.02;float e=block(u+w,v+w2,9,.02,&id,&lx,&ly);float n=fbm(u,v,32,32,5,90),m=fbm(u,v,4,4,5,95),q=fbm(u,v,10,10,5,99);
  float b=sm(.004,.022,e);H[i]=cl(.12+.12*n+b*(.4+.22*(id-.5)+.5*(q-.5)+.22*(n-.5)));V s=mixv((V){.24,.2,.145},(V){.36,.31,.23},id);s=mul(s,.55+.8*n);s=mixv(s,(V){.05,.046,.042},sm(.45,.75,m)*.8);A[i]=mixv((V){.1,.09,.075},s,b);}
 sv(d,"stone",.04,2);
 LOOP float n=fbm(u,v,48,48,4,110),m=fbm(u,v,3,3,6,115),q=fbm(u,v,7,7,6,120),st=fbm(u,v,22,2,4,125);float ck=1-sm(0,.018,fabsf(fbm(u,v,5,5,5,130)-.5));ck*=sm(.5,.62,q);
  H[i]=cl(.55+.5*(q-.5)+.14*(n-.5)-ck*.4);V s=mul((V){.62,.58,.49},.72+.45*m);s=mul(s,1-.35*sm(.5,.75,st));s=mul(s,.9+.2*n);A[i]=mixv(s,(V){.2,.16,.12},ck*.6);}
 sv(d,"plaster",.014,2);
 LOOP int bd=(int)(u*10);float lu=u*10-bd;float r=rnd(bd,0,140);float wob=fbm(u,v,10,3,3,150);float g=fbm(u+wob*.02,v+r,160,5,4,155),g2=fbm(u+wob*.03,v+r,40,2,4,160),n=fbm(u,v,40,40,4,165);float e=fminf(lu,1-lu)*.2;float jv=v+r;jv-=floorf(jv);float ej=fminf(jv,1-jv)*2;e=fminf(e,ej);
  float b=sm(.001,.007,e);float nd=hypotf(((lu<.5?lu-.18:lu-.82))*.2,(jv<.5?jv-.012:jv-.988)*2);float nail=1-sm(.005,.008,nd);H[i]=cl(b*(.6+.25*(r-.5)+.2*(g-.5)+.3*(g2-.5)+.1*(n-.5))-nail*.2);
  V s=mixv((V){.14,.085,.05},(V){.26,.175,.11},g2*.7+r*.4);s=mul(s,.5+.95*g);A[i]=mixv((V){.015,.01,.008},s,b);A[i]=mixv(A[i],(V){.06,.045,.04},nail*.8);}
 sv(d,"plank",.012,2);
 LOOP float wob=fbm(u,v,4,2,4,200);float g=fbm(u+wob*.06,v,90,3,5,205),g2=fbm(u+wob*.08,v,20,2,4,210),n=fbm(u,v,30,12,4,215);float ck=1-sm(0,.03,fabsf(fbm(u+wob*.05,v,14,1,3,220)-.52));float ad=fbm(u,v,7,14,2,225);
  H[i]=cl(.5+.35*(g-.5)+.4*(g2-.5)+.35*(ad-.5)-ck*.45);V s=mixv((V){.075,.045,.027},(V){.17,.11,.066},g2);s=mul(s,.5+.95*g);A[i]=mul(s,1-.7*ck);}
 sv(d,"beam",.02,2);
 LOOP int r=(int)(v*14)%14;float y_=v*14-r;float off=(r&1)*.5f+rnd(r,0,230)*.12;float xx=u*9+off;int k=md((int)floorf(xx),9);float fx=xx-floorf(xx);float rid=rnd(r,k,235);float n=fbm(u,v,40,40,5,240),m=fbm(u,v,4,4,4,245);float e=fminf(fx,1-fx)*.222;float bot=1-y_;
  float b=sm(.0015,.006,e);float rag=sm(0,.05,y_-(.03*n+rid*.03));H[i]=cl((.25+.6*y_*rag)*mx(.35,1,b)+.14*(n-.5)+.1*(rid-.5));V s=mixv((V){.055,.06,.068},(V){.12,.118,.12},rid);if(rid>.88)s=(V){.12,.09,.085};s=mul(s,.6+.8*n);float ms=sm(.6,.75,m)*.5;s=mixv(s,(V){.06,.07,.03},ms);A[i]=mul(s,mx(.3,1,b*rag));}
 sv(d,"slate",.022,2);
 LOOP float n=fbm(u,v,40,40,5,260),m=fbm(u,v,4,3,5,265),rt=fbm(u,v,10,3,4,270);float wi,w=worley(u+(n-.5)*.01,v,34,275,&wi,&d2);float pb=wi>.62?(1-sm(.12,.34,w)):0;
  H[i]=cl(.12+.6*m*.6+.45*(rt-.3)*.8+.14*(n-.5)+pb*.16);V s=mixv((V){.07,.05,.034},(V){.16,.12,.085},H[i]);s=mul(s,.65+.7*n);A[i]=mixv(s,mul((V){.2,.185,.165},.5+wi*.6),pb*.8);}
 sv(d,"mud",.06,2);
 LOOP float n=fbm(u,v,90,90,3,280),m=fbm(u,v,7,7,6,285),q=fbm(u,v,24,24,4,290);float ru=sm(.48,.66,m)*(.5+q);H[i]=cl(.5+.22*(n-.5)+.12*(q-.5)+ru*.18);V s=mul((V){.065,.063,.062},.7+.6*n);A[i]=mixv(s,mul((V){.2,.085,.035},.5+q),cl(ru)*.75);}
 sv(d,"iron",.004,1);
 LOOP int T_=128;float a1=u*T_,b1=v*T_;int p=(int)a1,q=(int)b1;float fx=a1-p-.5,fy=b1-q-.5;int tw=((p+q)&3)<2;float n=fbm(u,v,80,80,3,300),m=fbm(u,v,5,5,5,305);float h=tw?cosf(fy*2.6)*(.85+.15*cosf(fx*3)):cosf(fx*2.6)*.75;float fz=fbm(u,v,200,60,2,310);
  H[i]=cl(.2+.55*h+.3*(n-.5)+.2*(fz-.5));A[i]=mul((V){.5,.5,.5},(.62+.35*H[i])*(.8+.4*m)*(.85+.3*n));}
 sv(d,"cloth",.0012,.25);
 mkrows(4,.2,.42,17);LOOP float w=(fbm(u,v,10,10,4,320)-.5)*.01;float e=block(u+w,v+w,4,.02,&id,&lx,&ly);float n=fbm(u,v,40,40,5,330),m=fbm(u,v,5,5,5,335),q=fbm(u,v,14,14,4,337);float b=sm(.002,.014,e);
  H[i]=cl(.15+.1*n+b*(.5+.12*(id-.5)+.25*(q-.5)+.12*(n-.5)));V s=mixv((V){.2,.18,.15},(V){.3,.27,.215},id);s=mul(s,.6+.75*n);s=mul(s,.6+.75*m);A[i]=mixv((V){.05,.042,.034},s,b);}
 sv(d,"flag",.018,2);
 LOOP int C=40;float fu=u*C,fv=v*C*1.5;int p=(int)fu;float x_=fu-p;float sd=x_<.5?x_*2:(1-x_)*2;float yy=fv+ (x_<.5?x_:1-x_)*1.1;yy-=floorf(yy);float h=sinf(yy*3.14159f)*sm(0,.4,sd)*sm(0,.35,1.08-sd);float n=fbm(u,v,90,90,3,350),m=fbm(u,v,4,4,5,355);
  H[i]=cl(.1+.75*h+.2*(n-.5));A[i]=mul((V){.55,.55,.55},(.35+.6*H[i])*(.8+.4*m));}
 sv(d,"knit",.0025,.25);
 LOOP float n=fbm(u,v,120,120,3,370),m=fbm(u,v,8,8,5,375);float w=worley(u,v,90,380,&id,&d2);H[i]=cl(.5+.3*(n-.5)+.25*(w-.4)+.2*(m-.5));A[i]=mul((V){.5,.5,.5},.72+.3*m+.25*n);}
 sv(d,"fine",.0006,.25);
 return 0;}
