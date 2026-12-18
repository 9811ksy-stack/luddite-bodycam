// froxel-free ray march: moon shafts through windows, flame halos and lantern beam in coal-smoke haze
in vec2 q;uniform sampler2D tC;uniform sampler2DShadow tSun,tLan;out vec4 o;
void main(){vec4 a=invVP*vec4(q*2.-1.,1,1);vec3 d=normalize(a.xyz/a.w-cam.xyz);float al=texelFetch(tC,ivec2(gl_FragCoord.xy)*2,0).a;float D=min(al,40.);const int N=VST;float j=ign(gl_FragCoord.xy+5.588*mod(cam.w*60.,64.));vec3 S=vec3(0);float T=1.;float pt=0.;float g=dot(d,sunDir.xyz);float ph=.25+.75*pow(max(g,0.),4.)*2.2;vec3 am=mix(skyHor.rgb,skyZen.rgb,.35)*.8;
 for(int i=0;i<N;i++){float u=(float(i)+j)/float(N);float t=D*u*u;float dt=max(t-pt,0.);pt=t;vec3 p=cam.xyz+d*t;float inn=
#ifdef NIGHT
 0.;float id=ins(p);inn=min(id,1.);
#else
 (p.z>-15.&&abs(p.x)<3.2)||(p.z<-138.8&&p.z>-168.)?1.:0.;
#endif
 float den=fog.w*(.45+1.1*exp(-max(p.y,0.)*.42))*(.45+1.1*n3(p*vec3(.45,.8,.45)+vec3(cam.w*.14,0,cam.w*.05)));
  vec3 L=am*mix(1.,.16,inn);if(lum(sunCol.rgb)>1e-4){vec4 s=sunVP*vec4(p,1);vec3 c=s.xyz*.5+.5;float v=any(lessThan(c,vec3(0)))||any(greaterThan(c,vec3(1)))?1.:texture(tSun,vec3(c.xy,c.z-.001));L+=sunCol.rgb*ph*v*(inn>.5?1.5:.5);}
  for(int k=0;k<NV;k++){if(LC[k].w<-.5)continue;vec3 l=LP[k].xyz-p;
#ifdef NIGHT
   if(LP[k].w!=id)continue;
#endif
 L+=LC[k].rgb*.06/(dot(l,l)+.3);}
  if(lan.w>0.){vec3 l=lan.xyz-p;vec4 s=lanVP*vec4(p,1);float v=0.;if(s.w>0.){vec3 c=s.xyz/s.w*.5+.5;v=texture(tLan,vec3(c.xy,c.z-.001));}L+=vec3(1.,.56,.22)*lan.w*.05*v/(dot(l,l)+.35);}
  float e=exp(-den*dt);S+=T*(1.-e)*L*fog.rgb;T*=e;}
 if(al>500.){T=mix(T,1.,.35);S*=.65;}o=vec4(S,T);}
