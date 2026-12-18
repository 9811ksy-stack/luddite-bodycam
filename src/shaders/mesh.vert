layout(location=0)in vec4 aP;layout(location=1)in vec2 aN;layout(location=2)in vec2 aU;layout(location=3)in vec4 aC;layout(location=4)in vec4 aA;
#ifdef INST
layout(location=5)in float aI;uniform highp sampler2D tI;
flat out int vI;
#else
layout(location=5)in vec4 g0;layout(location=6)in vec4 g1;layout(location=7)in vec4 g2;out vec3 vG0,vG1,vG2;
#endif
uniform mat4 uVP;uniform vec4 uB;uniform vec2 uPiv;uniform mat4 uView;uniform int uHeld;
#ifdef BRK
uniform highp sampler2D tP;uniform int uBase;
vec3 qrot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec4 pt(int k){int a=uBase+k;return texelFetch(tP,ivec2(a&1023,a>>10),0);}
#endif
out vec3 vP;out vec3 vN;out vec2 vU;out vec3 vC;out float vAO;flat out int vL;out float vTi;
vec3 oct(vec2 e){vec3 v=vec3(e,1.-abs(e.x)-abs(e.y));if(v.z<0.)v.xy=(1.-abs(v.yx))*vec2(v.x>=0.?1.:-1.,v.y>=0.?1.:-1.);return normalize(v);}
vec3 dec(vec4 c){return c.a<.002?vec3(0):c.rgb*exp2((c.a*255.-160.)/8.);}
vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
void main(){vec3 p=aP.xyz*uB.w+uB.xyz,n=oct(aN);vC=aC.rgb*aC.rgb*2.;vL=int(aC.a*255.+.5);vU=aU*32.;vAO=aA.x;vTi=0.;
#ifdef INST
 int i=int(aI+.5);vI=i;
#ifdef BRK
 int b=(int(aA.z*255.+.5)+256*int(aA.w*255.+.5))*3;vec4 o=pt(b),qq=pt(b+1),c=pt(b+2);p=qrot(qq,(p-c.xyz)*o.w)+o.xyz;n=qrot(qq,n);vC*=c.w;
#else
 vec4 m0=texelFetch(tI,ivec2(0,i),0),m1=texelFetch(tI,ivec2(1,i),0),m2=texelFetch(tI,ivec2(2,i),0),q=texelFetch(tI,ivec2(3,i),0),r=texelFetch(tI,ivec2(4,i),0);
 vC*=mix(vec3(1),q.rgb,aA.z);int an=int(q.a+.5);float t=cam.w*r.y+r.x;
 if(an==5){// walking: r.x stride phase, r.y stride width, r.w truncheon arm
  if(aA.y>0.){float w=r.w*aA.y;p.yz=rot(p.yz-uPiv,w)+uPiv;n.yz=rot(n.yz,w);}
  float sd=smoothstep(-.05,.05,p.x)*2.-1.,th=sin(r.x)*sd*r.y,kn=max(0.,cos(r.x)*sd)*r.y*1.35,k=smoothstep(.98,.72,p.y);
  if(p.y<.98){float lo=smoothstep(.56,.42,p.y);vec2 q=p.yz-vec2(.50,.0);q=rot(q,kn*lo);n.yz=rot(n.yz,kn*lo);p.yz=mix(p.yz,q+vec2(.50,.0),lo);float w=-th*k;p.yz=rot(p.yz-vec2(.93,0.),w)+vec2(.93,0.);n.yz=rot(n.yz,w);}
  float up=smoothstep(.75,1.1,p.y);p.x+=up*.018*sin(r.x)*min(1.,r.y*2.);float ln=.16*r.y*r.y;p.z+=max(0.,p.y-.9)*ln;p.y-=.93*(1.-cos(th*.0+r.y*abs(sin(r.x))*.85))*1.;
 }
 float a=0.;if(an==2)a=.10*sin(t*3.1)+.05*sin(t*6.3+1.);else if(an==3){float c=fract(t*.32);a=c<.55?mix(1.75,-.18,smoothstep(0.,.55,c)):c<.68?mix(-.18,1.78,pow((c-.55)/.13,2.2)):1.78-.06*exp(-(c-.68)*14.)*cos((c-.68)*90.);}else if(an==4)a=t*2.2;else if(an==1)a=.03*sin(t*.9);
 if(aA.y>0.&&a!=0.){float w=a*aA.y;p.yz=rot(p.yz-uPiv,w)+uPiv;n.yz=rot(n.yz,w);}
 if(an>0&&an<4){float s=aA.w;float b=an==3?(a-.8)*.16:0.;p.z+=s*(.016*sin(t*.55)+.5*b);p.x+=s*.02*sin(t*.37+1.3);p.y+=.004*sin(t*1.5)*s-abs(b)*.1*s;}
 p=vec3(dot(m0,vec4(p,1)),dot(m1,vec4(p,1)),dot(m2,vec4(p,1)));n=normalize(vec3(dot(m0.xyz,n),dot(m1.xyz,n),dot(m2.xyz,n)));
 if(uHeld>0){p=(uView*vec4(p,1)).xyz;n=mat3(uView)*n;}
#endif
#else
 vG0=dec(g0);vG1=dec(g1);vG2=dec(g2);
#endif
 vP=p;vN=n;gl_Position=uVP*vec4(p,1);}
