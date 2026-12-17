in vec2 q;flat in float sd;flat in float kd;flat in float di;out vec4 o;
void main(){float t=cam.w*(kd>1.5?.6:1.5)+sd*50.;vec2 p=vec2(q.x,q.y);float b;
 if(kd>1.5){float w=.75*pow(max(1.-p.y,0.),.6)*smoothstep(0.,.18,p.y);p.x+=.12*sin(t*3.)*p.y;b=smoothstep(w,w*.2,abs(p.x))*step(p.y,1.);vec3 c=mix(vec3(1.,.42,.1),vec3(1.,.8,.45),b)*b*13.*(.9+.1*sin(t*11.));o=vec4(enc(c),b*.5);return;}
 float s=kd>.5?2.6:1.7;vec2 n=vec2(p.x*s,p.y*s*.8-t*1.25);float a=n2(n*1.6+sd*9.),c=n2(n*3.3+a*1.6),e=n2(n*7.+c*2.);float d=(a*.5+c*.33+e*.17);
 p.x+=(a-.5)*.9*p.y+(c-.5)*.35*p.y;float w=mix(.62,.10,pow(p.y,.8))*smoothstep(-.02,.14,p.y);float f=smoothstep(w,w*.12,abs(p.x));f*=smoothstep(1.05,.25,p.y+ (1.-d)*.85-.12);float br=smoothstep(.18,.62,f*(d+.28));
 vec3 col=mix(vec3(.9,.13,.015),vec3(1.,.42,.07),smoothstep(.05,.6,br));col=mix(col,vec3(1.,.76,.34),smoothstep(.55,1.,br));float edge=smoothstep(1.,.8,abs(q.x));
 o=vec4(enc(col*br*br*(kd>.5?15.:19.)*edge*misc.z),br*.35*edge);}
