in vec3 vP;in vec3 vN;in vec2 vU;in vec3 vC;in float vAO;flat in int vL;in float vTi;
#ifdef INST
flat in int vI;uniform highp sampler2D tI;
#else
in vec3 vG0,vG1,vG2;
#endif
uniform sampler2DArray tA,tN,tF;uniform sampler2D tPost,tRefl;uniform sampler2DShadow tSun,tLan;uniform vec4 uFl;uniform int uHeld,uPass;
layout(location=0)out vec4 o;
const float TS[20]=float[](2.,2.,2.,2.,2.,2.,2.,2.,1.,.25,2.,.25,.25,.25,.25,.25,1.,1.,1.,1.);
const float RG[20]=float[](.74,.88,.88,.92,.68,.74,.62,.9,.52,.95,.82,.95,.72,.5,.06,.30,.04,.12,.9,.07);
float shSun(vec3 p,vec3 n){if(lum(sunCol.rgb)<1e-4)return 0.;vec4 s=sunVP*vec4(p+n*.045,1);vec3 c=s.xyz*.5+.5;if(any(lessThan(c,vec3(0)))||any(greaterThan(c,vec3(1))))return 1.;float a=ign(gl_FragCoord.xy)*6.283,v=0.;for(int i=0;i<NS;i++){float r=sqrt((float(i)+.5)/float(NS))*1.8/2048.,t=float(i)*2.4+a;v+=texture(tSun,vec3(c.xy+r*vec2(cos(t),sin(t)),c.z-.0007));}return v/float(NS);}

#ifdef NIGHT
#define LEAK .0
#else
#define LEAK .12
#endif
float shLan(vec3 p,vec3 n){if(lan.w<=0.)return 0.;vec4 s=lanVP*vec4(p+n*.02,1);if(s.w<=0.)return LEAK;vec3 c=s.xyz/s.w;float e=smoothstep(1.,.45,length(c.xy));c=c*.5+.5;if(e<=0.)return LEAK;float a=ign(gl_FragCoord.yx)*6.283,v=0.;for(int i=0;i<NS-2+NS/8*0;i++){float r=sqrt((float(i)+.5)/float(NS-2))*3.2/1024.,t=float(i)*2.4+a;v+=texture(tLan,vec3(c.xy+r*vec2(cos(t),sin(t)),c.z-.0006));}return max(LEAK,v/float(NS-2)*e);}
float ggx(vec3 n,vec3 v,vec3 l,float r){vec3 h=normalize(v+l);float a=r*r,a2=a*a,nh=max(dot(n,h),0.),nl=max(dot(n,l),0.),nv=max(dot(n,v),.02);float d=nh*nh*(a2-1.)+1.;float k=a*.5;return a2/(PI*d*d)*.25/((nl*(1.-k)+k)*(nv*(1.-k)+k))*nl;}
vec3 fre(vec3 f0,float c){return f0+(1.-f0)*pow(1.-clamp(c,0.,1.),5.);}
void main(){if(sunDir.w>.5&&vP.y<-.01&&vP.z>-207.)discard;
 vec3 V=cam.xyz-vP;float dist=length(V);V/=dist;vec3 Ng=normalize(vN);
#ifdef INST

#ifdef BRK
 if(dot(Ng,V)<0.)Ng=-Ng;if((vL==20)!=(uPass==1))discard;
#else
 if(dot(Ng,V)<-.2&&vL>=11)Ng=-Ng;
#endif
#endif
 int L=vL;bool tex=L<13;float ts=TS[min(L,19)];vec2 uv=vU;
 vec3 dx=dFdx(vP),dy=dFdy(vP);vec2 ux=dFdx(uv),uy=dFdy(uv);vec3 yp=cross(dy,Ng),xp=cross(Ng,dx);vec3 T=yp*ux.x+xp*uy.x,B=yp*ux.y+xp*uy.y;float im=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20));T*=im;B*=im;
 bool ground=false;
#ifndef INST
 ground=vP.y<.004&&Ng.y>.9&&vP.z>-208.;
#endif
 float outd=1.;if(vP.z>-15.3||(vP.z<-88.&&vP.z>-104.)||(vP.z<-138.5&&vP.z>-168.4))outd=0.;
 if(vP.z>-15.3&&abs(vP.x)>3.45)outd=1.;
#ifdef NIGHT
 if(L==12&&dot(Ng,V)<0.)Ng=-Ng;
 float inH=ins(vP+Ng*.06);outd=1.-min(inH,1.);
#endif
 float snowZ=smoothstep(-103.5,-105.,vP.z)*smoothstep(-139.,-137.5,vP.z);
 float wet=outd*(1.-snowZ)*(vP.z>-57.?1.:vP.z>-104.?.72:.9);
#ifdef NIGHT
 wet=outd*.5;
#else
 if(vP.z>-15.3)wet*=.6;
#endif

 // parallax occlusion for setts, flags and mud close to the lens
 if(tex&&sunDir.w<.5&&dist<(NS>4?9.:6.)&&uHeld==0&&(L==0||L==7||L==10||(NS>4&&(L==1||L==2)))){float dp=(L==0?.042:L==7?.05:L==2?.03:.013)/ts*smoothstep(NS>4?9.:6.,NS>4?5.:3.5,dist);vec3 vt=vec3(dot(V,T),dot(V,B),dot(V,Ng));vt.xy/=max(length(T),1e-4);
#ifdef LOW
  float n=mix(9.,5.,clamp(vt.z,0.,1.));
#else
  float n=mix(18.,7.,clamp(vt.z,0.,1.));
#endif
  vec2 st=-vt.xy/max(vt.z,.28)*dp/n;float h=1.,d=1./n;vec2 q=uv;float s=textureGrad(tN,vec3(q,L),ux,uy).b,ps=s,ph=h;for(int i=0;i<18&&s<h;i++){ph=h;ps=s;h-=d;q+=st;s=textureGrad(tN,vec3(q,L),ux,uy).b;}float w=(s-h)/max((s-h)+(ph-ps),1e-4);uv=q-st*clamp(w,0.,1.);}
 vec3 al=vC;float ro=RG[min(L,19)],hgt=.5,cav=1.;vec3 N=Ng;vec3 f0=vec3(.04);float metal=0.;vec3 em=vec3(0);
 if(tex){vec3 a=textureGrad(tA,vec3(uv,L),ux,uy).rgb;vec3 nt=textureGrad(tN,vec3(uv,L),ux,uy).rgb;
  if(L<9||L==10){float nn=n2(vP.xz*.37+vP.y*.31);al*=mix(.72,1.2,nn);vec3 a2=textureGrad(tA,vec3(uv*.371+.37,L==0?7:L),ux*.371,uy*.371).rgb;al*=mix(vec3(1),a2/max(lum(a2),.02),.12)*(.85+.3*smoothstep(.05,.35,lum(a2)));}
  al*=a;if(L==1)al=mix(vec3(lum(al)),al,.80)*vec3(.92,.95,.98);hgt=nt.b;vec2 nx=(nt.rg-.5)*2.;float fs=smoothstep(60.,8.,dist);nx*=mix(.35,1.,fs);N=normalize(Ng*sqrt(max(1.-dot(nx,nx),.05))+T*nx.x+B*nx.y);cav=mix(1.,smoothstep(.0,.45,hgt),(L==0||L==1||L==2||L==6||L==7)?.75:.35);
  ro=clamp(ro+(.5-hgt)*.18,.2,1.);if(L==8){float ru=smoothstep(.02,.08,a.r-a.b);metal=1.-ru;ro=mix(.42,.85,ru);f0=mix(vec3(.04),vec3(.32,.31,.30),metal);al*=mix(.45,1.,ru);}if(L==12)ro=.6;if(L==9||L==11||L==12)al*=1.75;if(L==5||L==4)ro-=.08*a.r*4.;}
 else if(L==13||L==15){vec3 nt=texture(tN,vec3(uv*.6,12)).rgb;vec2 nx=(nt.rg-.5)*(L==13?.9:.6);N=normalize(Ng+T*nx.x+B*nx.y);if(L==15){metal=1.;f0=al;al*=.06;ro=.22+.4*nt.b;}else ro=.46+.1*nt.b;}
 else if(L==18){al*=pow(texture(tPost,vU*vec2(1,-1)+vec2(0,1)).rgb,vec3(2.2))*1.1;ro=.8;}
 else if(L==17){float g=n2(vP.yz*7.+vP.x*7.);vec2 q=abs(fract(vU)-.5);em=vC*vec3(1.,.72,.42)*(2.2+1.6*g)*(1.25-fract(vU.y)*.7)*(.9+.1*misc.z);al=vec3(.03);ro=.12;}
 else if(L==19){al=vec3(.012,.014,.016);N=normalize(Ng+(vec3(n2(vP.yz*9.),n2(vP.zx*9.),n2(vP.xy*9.))-.5)*.05);}
 else if(L==16){al=vec3(.02);}
 else if(L==20){al=vC*.35;ro=.10;f0=vec3(.045);}
 float shn=0.;
 if(outd>.5&&snowZ>0.&&Ng.y>.25&&uHeld==0){float p=ground?smoothstep(.5,3.4,abs(vP.x+.5*sin(vP.z*.35))+.9*n2(vP.xz*1.3)):1.;float k=snowZ*smoothstep(.36,.62,n2(vP.xz*1.7)*.32+n2(vP.xz*7.)*.12+(1.-hgt)*.18+.4*p+.12*(Ng.y-.5));
#ifdef INST
  k*=smoothstep(.62,.86,Ng.y+.12*n2(vP.xz*31.))*.85;
#endif
  vec3 sc=vec3(.72,.76,.82)*(.82+.2*n2(vP.xz*23.));al=mix(al*.75,sc,k);ro=mix(ro,.78,k);N=normalize(mix(N,Ng+.12*(vec3(n2(vP.xz*11.),0,n2(vP.xz*11.+7.))-vec3(.5,0,.5)),k*.85));cav=mix(cav,1.,k);f0=vec3(.03);shn=k;}
 // water: film, then standing puddles filling the joints
 float pud=0.;if(wet>0.&&uHeld==0){float up=smoothstep(.2,.9,Ng.y);float film=wet*mix(.45,1.,up)*(L==9||L==11||L==13?.5:1.);if(ground){float lo=n2(vP.xz*.42+3.)*.62+n2(vP.xz*1.5)*.38;float lv=mix(.12,.78,smoothstep(.40,.70,lo))*wet;if(L==7)lv=mix(.22,.8,smoothstep(.44,.6,lo));pud=smoothstep(lv+.03,lv-.05,hgt);}
  al*=mix(1.,.52,film);ro=mix(ro,max(.2,ro*.42),film*(L==9||L==13?.35:1.));vec3 Nw=vec3(0,1,0);if(pud>0.&&misc.x>0.){for(int k=0;k<2;k++){vec2 g=vP.xz*(k==0?3.:4.7)+float(k)*5.3,c=floor(g);vec2 r=h22(c+float(k)*17.);float t=fract(cam.w*1.1+r.x*7.);vec2 d=fract(g)-.2-.6*h22(c+floor(cam.w*1.1+r.x*7.));float q=length(d);float w=sin((q-t*.42)*70.)*exp(-abs(q-t*.42)*30.)*(1.-t)*misc.x;Nw.xz+=d/max(q,.01)*w*.35;}}
  N=normalize(mix(N,Nw,pud));ro=mix(ro,.045,pud);al*=mix(1.,.45,pud);cav=mix(cav,1.,pud);f0=mix(f0,vec3(.02),pud*(1.-metal));}
 ro=sqrt(clamp(ro*ro+min(.2,dot(fwidth(N),fwidth(N))*.35),.0016,1.));
 float nv=max(dot(N,V),0.);
 // ---- baked global illumination
 vec3 e0,e1,e2;float fv=1.,sv=1.;float fl=misc.z;
#ifdef INST
 vec3 nn=N*N;ivec3 s=ivec3(N.x<0.?1:0,N.y<0.?3:2,N.z<0.?5:4);
 #define PB(g) (texelFetch(tI,ivec2(5+g*6+s.x,vI),0).rgb*nn.x+texelFetch(tI,ivec2(5+g*6+s.y,vI),0).rgb*nn.y+texelFetch(tI,ivec2(5+g*6+s.z,vI),0).rgb*nn.z)
 e0=PB(0);e1=PB(1);e2=PB(2);vec4 iq=texelFetch(tI,ivec2(4,vI),0);fv=iq.z;float ao=vAO*cav;float gr=mix(1.,smoothstep(-.1,.7,vP.y),.35);ao*=gr;
#else
 e0=vG0;e1=vG1;e2=vG2;float ao=cav;
#ifdef NIGHT
 if(ground&&abs(vP.x)<20.4)
#else
 if(ground&&abs(vP.x)<11.9)
#endif
 {vec2 q=(vP.xz-uFl.xy)/uFl.zw;e0=texture(tF,vec3(q,0)).rgb;e1=texture(tF,vec3(q,1)).rgb;e2=texture(tF,vec3(q,2)).rgb;}
 float hm=(.62+.38*N.y)/(.62+.38*Ng.y);e0*=clamp(hm,.3,1.6);
#endif
 vec3 amb=e0*skyHor.rgb*0.+e0*mix(skyHor.rgb,skyZen.rgb,.45)*sunCol.a+e1*sunCol.rgb;
 // ---- analytic flames: shape the baked light with the normal map and add highlights
 vec3 dif=vec3(0),spc=vec3(0);float wn=0.,wg=0.,ws=0.;vec3 F=fre(f0,nv);
 for(int i=0;i<(sunDir.w>.5?min(3,NL):NL);i++){vec3 l=LP[i].xyz-vP;if(LC[i].w<-.5)break;float d2=dot(l,l);if(LC[i].w<-.5||d2>1600.)continue;
#ifdef NIGHT
  if(LP[i].w!=inH)continue;
#endif
 l*=inversesqrt(d2);float at=1./(d2+.06);vec3 c=LC[i].rgb*at;float w=c.r;float gl=max(dot(Ng,l),0.),ng=max(dot(N,l),0.);wn+=w*ng;wg+=w*gl;ws+=w;
#ifdef INST
  float wr=L==13?.35:.12;dif+=c/PI*max((dot(N,l)+wr)/(1.+wr),0.)*fv;
#else
  if(LC[i].w>1.5)dif+=c/PI*ng;
#endif
  vec3 h=normalize(V+l);spc+=c*ggx(N,V,l,max(ro,.07))*fre(f0,max(dot(h,V),0.));}
#ifndef INST
 fv=clamp(lum(e2)*PI/(lum(vec3(1.,.45,.14))*wg+1e-4),0.,1.);e2*=clamp((wn+.22*ws+1e-5)/(wg+.22*ws+1e-5),0.,2.6);
#endif
 dif+=e2*fl;spc*=fv;
 // ---- moon / low sun with soft shadow
 float nsl=dot(N,sunDir.xyz);if(sunCol.g>1e-4&&(nsl>0.||L==13)){float sh=shSun(vP,Ng)*smoothstep(-.02,.08,dot(Ng,sunDir.xyz));dif+=sunCol.rgb/PI*max(nsl,0.)*sh;spc+=sunCol.rgb*ggx(N,V,sunDir.xyz,max(ro,.08))*fre(f0,.6)*sh;}
 // ---- carried lantern
 if(lan.w>0.){vec3 l=lan.xyz-vP;float d2=dot(l,l);l*=inversesqrt(d2);float sh=uHeld==1?.13:shLan(vP,Ng);vec3 c=vec3(1.,.56,.22)*lan.w/(d2+(uHeld==1?.05:.12))*sh;dif+=c/PI*max(dot(N,l),0.);spc+=c*ggx(N,V,l,max(ro,.09))*F;}
 dif=dif*mix(ao,1.,.35)+amb*ao;
 vec3 sss=L==13?vec3(1.06,.96,.92):vec3(1);
 vec3 col=al*dif*sss*(1.-metal*.8)+spc+em;
 // ---- reflections
 vec3 R=reflect(-V,N);float so=clamp(lum(e0)*1.3,0.,1.);vec3 env=mix(skyBase(R)*so,amb+dif*.35,smoothstep(.1,.7,ro));if(L==19||L==17||L==16)env=sky(R)*max(so,.25)+dif*.5;
 if(ground&&sunDir.w<.5&&snowZ<1.){vec2 q=gl_FragCoord.xy*res.zw+N.xz*vec2(1.,-1.)*(.05+.35/(1.+dist*.5))*(1.-.6*pud);vec3 rf=textureLod(tRefl,clamp(q,.002,.998),clamp(ro*9.,0.,6.)).rgb;env=mix(env,rf,smoothstep(.75,.3,ro)*(1.-shn));}
 col+=env*F*mix(ao,1.,.3)*(1.-ro*.45);
 if(L==14)col+=vec3(.0);
 if(L==16){float f=pow(1.-nv,4.)*.75+.05;o=vec4(enc(sky(R)*f*.5+skyHor.rgb*.015),f*.6+.04);return;}
 col=clamp(col,0.,400.);if(!(col.r+col.g+col.b>=0.))col=vec3(0);if(L==20){float f=pow(1.-nv,3.);float a=mix(.30,.88,f);col=col*a+spc*1.1+vC*(dif+amb)*(.20+.45*f)+env*f*.5;o=vec4(enc(clamp(col,0.,300.)),a);return;}
 o=vec4(enc(col),dist);}
