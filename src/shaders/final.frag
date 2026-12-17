// chest-worn camera: wide barrel lens, small sensor, auto exposure, wet glass
in vec2 q;uniform sampler2D tC,tV,tB0,tB1,tB2,tB3,tB4,tE;uniform vec4 uF;// aspect, damage/shake, fade, grain
uniform vec2 uVol;out vec4 o;
vec3 aces(vec3 v){v=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;v=a/b;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*v,0.,1.);}
vec2 lens(vec2 u,float k){vec2 c=(u-.5)*vec2(uF.x,1.);float r2=dot(c,c);float m=.25*(uF.x*uF.x+1.);c*=(1.+k*r2+.10*r2*r2)/(1.+k*m+.10*m*m);return c/vec2(uF.x,1.)+.5;}
vec4 vol(vec2 u){vec2 vs=1./uVol;vec2 f=u*vs-.5;ivec2 b=ivec2(floor(f+.5));float d0=min(texture(tC,u).a,60.);vec4 s=vec4(0),bv=vec4(0,0,0,1);float w=0.,best=1e9;ivec2 mx=ivec2(vs)-1;
#ifdef LOW
 for(int y=0;y<2;y++)for(int x=0;x<2;x++){
#else
 for(int y=-1;y<3;y++)for(int x=-1;x<3;x++){
#endif
  ivec2 i=clamp(ivec2(floor(f))+ivec2(x,y),ivec2(0),mx);float d=min(texelFetch(tC,i*2,0).a,60.);float e=abs(log2((d+.05)/(d0+.05)));vec2 r=vec2(i)-f;float k=exp(-dot(r,r)*.55-e*9.);vec4 v=texelFetch(tV,i,0);s+=v*k;w+=k;if(e<best){best=e;bv=v;}}return w>1e-4?s/w:bv;}
vec3 get(vec2 u){vec4 v=texture(tV,u);return texture(tC,u).rgb*v.a+v.rgb;}
void main(){vec2 u=lens(q,.26);vec2 c=q-.5;float t=cam.w;
 // drops on the housing glass
 float wetL=misc.x;vec2 dr=vec2(0);float dm=0.;if(wetL>0.){for(int k=0;k<2;k++){vec2 g=q*vec2(uF.x,1.)*(k==0?5.:11.);vec2 id=floor(g);vec2 r=h22(id+float(k)*31.);if(r.x>.28)continue;float life=fract(t*.045+r.y*9.);vec2 p=fract(g)-vec2(.3+.4*r.y,.3+.4*fract(r.x*37.)+.0);p.y+=life*life*.12;float R=(.03+.075*fract(r.y*17.))*smoothstep(0.,.06,life)*smoothstep(1.,.6,life);float l=length(p*vec2(1.,.86));float m=smoothstep(R,R*.75,l);dr+=-p*m*m*(k==0?.22:.10);dm=max(dm,m);}}
 u+=dr*wetL;
 vec2 ca=c*dot(c,c)*.011;vec4 V=vol(u);vec3 col;vec2 px=res.zw;
 col.r=(texture(tC,u+ca).rgb*V.a+V.rgb).r;vec3 m=texture(tC,u).rgb*V.a+V.rgb;col.g=m.g;col.b=(texture(tC,u-ca).rgb*V.a+V.rgb).b;
 #define G2(p) (texture(tC,p).rgb*V.a+V.rgb)
 vec3 nb=(G2(u+vec2(px.x,0))+G2(u-vec2(px.x,0))+G2(u+vec2(0,px.y))+G2(u-vec2(0,px.y)))*.25;col*=clamp(1.+.32*(lum(m)-lum(nb))/(lum(nb)+lum(m)*.5+1e-4),.82,1.18);
 vec3 bl=texture(tB0,u).rgb*.30+texture(tB1,u).rgb*.26+texture(tB2,u).rgb*.2+texture(tB3,u).rgb*.14+texture(tB4,u).rgb*.12;col=mix(col,bl,.06+dm*.25*wetL);
 col+=texture(tB4,vec2(1)-u).rgb*.006*vec3(.6,.8,1.);
 float ev=texture(tE,vec2(.5)).r;float ex=.105/exp2(clamp(ev,-7.2,4.)*.74-.35)*misc.w;col*=ex;
 col*=1.-smoothstep(.25,1.05,length(c*vec2(1.08,1.)))*.72;
 float g=h21(gl_FragCoord.xy+fract(t*7.13)*831.)-.5,gl=h21(floor(gl_FragCoord.xy*.5)+fract(t*3.7)*517.)-.5;float sh=clamp(1.-ex*.02,0.,1.);col*=1.+(g*.12+gl*.07)*uF.w*(1.-.6*clamp(lum(col),0.,1.));col+=(g+gl*.6)*.0035*uF.w*(1.+smoothstep(6.,60.,ex)*2.);
 col=max(col,0.);float l=lum(col);col=mix(vec3(l),col,mix(.84,.72,smoothstep(.0,.9,col.r-col.b)));col*=mix(vec3(.93,1.0,1.07),vec3(1.03,1.0,.96),smoothstep(.02,.6,l));
 col=aces(col*1.75);col=pow(col,vec3(1./2.2));col=mix(col,col*col*(3.-2.*col),.22);col=col*.985+vec3(.006,.008,.010);
 float cr=length((q-.5)*vec2(uF.x,1.));col*=smoothstep(1.30,1.02,cr/(.5*length(vec2(uF.x,1.)))*1.0+.06);
 col*=uF.z;col+=(h21(gl_FragCoord.xy*1.7+t)-.5)/255.;o=vec4(col,1);}
