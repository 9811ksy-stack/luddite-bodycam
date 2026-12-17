in vec2 q;uniform sampler2D tC,tP;uniform float uK;out vec4 o;void main(){vec2 a=textureLod(tC,vec2(.5),12.).rg;float l=a.x/max(a.y,1e-4);float p=texture(tP,vec2(.5)).r;o=vec4(mix(p,l,uK),0,0,1);}
