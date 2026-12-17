in vec2 q;uniform sampler2D tC;uniform vec2 px;uniform int uM;out vec4 o;
void main(){vec3 s=vec3(0);if(uM==0){for(int i=0;i<4;i++){vec2 d=vec2(i&1,i>>1)*2.-1.;vec3 c=min(texture(tC,q+d*px*.5).rgb,60.);s+=c/(1.+lum(c)*.1);}o=vec4(s*.25,1);}
 else if(uM==1){s=texture(tC,q).rgb*4.;for(int i=0;i<4;i++){vec2 d=vec2(i&1,i>>1)*2.-1.;s+=texture(tC,q+d*px).rgb;}for(int i=0;i<4;i++){float a=float(i)*1.5708;s+=texture(tC,q+vec2(cos(a),sin(a))*px*2.).rgb*.5;}o=vec4(s/10.,1);}
 else if(uM==3){vec4 c=texture(tC,q);o=vec4(c.rgb/max(1.-lum(c.rgb)*lanDir.w,.012),c.a);}
 else if(uM==2){vec2 c=(q-.5);float w=exp(-dot(c,c)*5.);float l=0.;l=log2(clamp(lum(texture(tC,q).rgb),.0008,12.));o=vec4(l*w,w,0,1);}}
