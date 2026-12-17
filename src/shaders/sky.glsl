// smoke-stained English sky; the skyline grows chimneys as the decade goes on
vec3 skyBase(vec3 d){float h=max(d.y,0.);vec3 c=mix(skyHor.rgb,skyZen.rgb,1.-exp(-h*4.2));float s=max(dot(d,sunDir.xyz),0.);c+=skyGlow.rgb*(pow(s,6.)*.35+pow(s,60.)*.8)*exp(-h*1.2);return c;}
vec3 sky(vec3 d){vec3 c=skyBase(d);float t=cam.w;if(d.y>.005){vec2 p=d.xz/(d.y+.16);float q=fb(p*.8+t*.006),w=fb(p*1.9+q*1.8-t*.01);float cl=smoothstep(.62-.5*skyZen.a,.95-.35*skyZen.a,w*.75+q*.45);float s=max(dot(d,sunDir.xyz),0.);
  float stars=step(.9975,h21(floor(d.xz/(d.y+.3)*210.)))*skyGlow.a*.35;float disc=smoothstep(.99965,.99978,s)*skyGlow.a;
  c+=stars*(1.-cl);c+=disc*vec3(9.,9.6,10.)*(1.-cl*.85)*(.75+.25*n2(d.xy*130.));
  vec3 lit=skyBase(d)*(.35+1.1*smoothstep(.2,.9,q))+sunCol.rgb*(pow(s,10.)*.14+.02)*(1.2-cl);c=mix(c,lit,cl*.9);}
 float a=atan(d.x,-d.z);float hill=.018+.045*n2(vec2(a*3.,1.))+.02*n2(vec2(a*11.,4.));float e=d.y;vec3 far=mix(skyHor.rgb,skyBase(vec3(d.x,0.,d.z)),.5);
 for(int k=0;k<2;k++){float f=k==0?26.:15.;float id=floor(a*f);float r=h11(id+float(k)*71.);float on=step(1.-skyHor.a*(k==0?.75:.55),r);float x=(fract(a*f)-.3-.4*h11(id+9.))/f;float H=hill+(.05+.085*h11(id+3.))*(k==0?.7:1.1);float wd=.0034*(1.25-.4*e/max(H,.01))*(k==0?.8:1.3);
  float ch=on*(1.-smoothstep(wd,wd+.0012,abs(x)))*(1.-smoothstep(H-.001,H+.001,e));float bl=on*(1.-smoothstep(.013,.0142,abs(x+.012)))*(1.-smoothstep(hill+.016,hill+.0172,e));
  float dy=e-H;float sx=x-dy*1.1-.012*sin(dy*40.-t*.4+id)*dy*8.;float pw=.004+dy*.35;float sm=on*step(0.,dy)*exp(-sx*sx/(pw*pw))*exp(-dy*5.)*(.4+.8*n2(vec2(sx*90.+id,dy*46.-t*.35)));
  c=mix(c,far*.22+skyGlow.rgb*.02,clamp(sm,0.,1.)*.8);c=mix(c,far*(k==0?.42:.26),max(ch,bl));
  float wi=bl*step(.6,h21(vec2(floor(x*900.),floor(e*420.)+id)))*step(e,hill+.013);c+=wi*vec3(1.,.5,.16)*.05*(1.+skyHor.r*4.);}
 c=mix(c,far*.3,1.-smoothstep(hill-.002,hill+.002,e));return c;}
