// Inner footprint of every building you can walk into: x0, x1, z0 (south), z1 (north). Shared by the map builder, shaders and game.
export const BOXES=[[-5,5,2,-12],[13,21,-2.5,-10.5],[-23,-15,-14.5,-22.5],[10,19,-30,-39],[-12,-3,-36,-45]];
const f=v=>v.toFixed(2);
// written out as literals: indexing a constant array per pixel is slow on integrated GPUs
export const glsl='#define NIGHT\n#define INBOX(p) (p.y>3.7?0.:'+BOXES.map((b,i)=>`(abs(p.x-(${f((b[0]+b[1])/2)}))<${f((b[1]-b[0])/2+.2)}&&abs(p.z-(${f((b[2]+b[3])/2)}))<${f((b[2]-b[3])/2+.2)})?${i+1}.:`).join('')+'0.)';
export const inside=(x,z)=>{for(let i=0;i<BOXES.length;i++){const b=BOXES[i];if(x>b[0]-.17&&x<b[1]+.17&&z>b[3]-.17&&z<b[2]+.17)return i+1;}return 0;};
