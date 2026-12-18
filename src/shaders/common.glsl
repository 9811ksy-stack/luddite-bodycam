#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;precision highp sampler2DShadow;
#define PI 3.14159265
#define NL 8
#ifdef LOW
#define NV 3
#define NS 4
#define VST 10
#else
#define NV 8
#define NS 8
#define VST 22
#endif
layout(std140) uniform Env{
 mat4 VP;mat4 sunVP;mat4 lanVP;mat4 invVP;
 vec4 cam;      // xyz, time
 vec4 sunDir;   // xyz, reflection pass flag
 vec4 sunCol;   // rgb, sky GI scale
 vec4 skyZen;   // rgb, cloud cover
 vec4 skyHor;   // rgb, chimneys
 vec4 skyGlow;  // rgb, stars/moon
 vec4 fog;      // rgb scatter albedo tint, density
 vec4 misc;     // rain, snowfall, flicker, exposure bias
 vec4 lan;      // lantern pos, intensity
 vec4 lanDir;   // dir, glow
 vec4 LP[NL];   // pos, radius
 vec4 LC[NL];   // colour, 1=fire
 vec4 res;      // w,h, 1/w,1/h
};
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+1.),f.x),f.y),f.z);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
// reversible range compression so 4x MSAA can resolve HDR edges
vec3 enc(vec3 c){return sunDir.w>.5?c:c/(1.+lum(c)*lanDir.w);}
#ifdef NIGHT
// the works is a box; lamps inside must not shine on walls outside, and the other way round
const vec4 BX[NB]=BOXES;
float ins(vec3 p){if(p.y<3.7)for(int i=0;i<NB;i++){vec4 b=BX[i];if(p.x>b.x&&p.x<b.y&&p.z>b.z&&p.z<b.w)return float(i+1);}return 0.;}
#endif
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
