in vec2 q;out vec4 o;void main(){vec4 a=invVP*vec4(q*2.-1.,1,1);vec3 d=normalize(a.xyz/a.w-cam.xyz);o=vec4(enc(sky(d)),900.);}
