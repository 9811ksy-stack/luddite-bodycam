in vec2 q;uniform sampler2D tC;out vec4 o;
void main(){vec2 p=1./vec2(textureSize(tC,0));vec3 m=textureLod(tC,q,0.).rgb;float M=lum(m),a=lum(textureLod(tC,q+vec2(-.5,-.5)*p,0.).rgb),b=lum(textureLod(tC,q+vec2(.5,-.5)*p,0.).rgb),c=lum(textureLod(tC,q+vec2(-.5,.5)*p,0.).rgb),d=lum(textureLod(tC,q+vec2(.5,.5)*p,0.).rgb);
 float lo=min(M,min(min(a,b),min(c,d))),hi=max(M,max(max(a,b),max(c,d)));if(hi-lo<max(.045,hi*.11)){o=vec4(m,1);return;}
 vec2 v=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float r=max((a+b+c+d)*.03,.008);v=clamp(v/(min(abs(v.x),abs(v.y))+r),-7.,7.)*p;
 vec3 A=.5*(textureLod(tC,q+v*(1./3.-.5),0.).rgb+textureLod(tC,q+v*(2./3.-.5),0.).rgb),B=A*.5+.25*(textureLod(tC,q-v*.5,0.).rgb+textureLod(tC,q+v*.5,0.).rgb);float l=lum(B);o=vec4(l<lo||l>hi?A:B,1);}
