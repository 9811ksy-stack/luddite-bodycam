uniform int uK;in vec2 q;in float al;in vec3 c_;out vec4 o;void main(){float a=uK==0?(1.-abs(q.x))*(1.-q.y*q.y):smoothstep(1.,.2,length(q));o=vec4(enc(c_)*a*al,a*al*(uK==2?0.:.5));}
