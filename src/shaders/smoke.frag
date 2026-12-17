in vec2 q;in float al;in float li;flat in float sd;in vec3 wp;out vec4 o;
void main(){float r=length(q);if(r>1.||al<.003)discard;float n=n2(q*2.1+sd*3.+cam.w*.07)*.6+n2(q*5.+sd-cam.w*.1)*.4;float a=al*smoothstep(1.,.15,r)*smoothstep(.2,.72,n+.28*(1.-r));
 vec3 c=mix(skyHor.rgb,skyZen.rgb,.4)*.34*(.6+.7*n);for(int i=0;i<NL;i++){if(LC[i].w<-.5)continue;vec3 l=LP[i].xyz-wp;c+=LC[i].rgb*.028/(dot(l,l)+.8);}c+=vec3(1.,.36,.08)*li*.35*n;o=vec4(enc(c),a);}
