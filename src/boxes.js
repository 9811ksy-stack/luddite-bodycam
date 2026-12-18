// Inner footprint of every building you can walk into: x0, x1, z0 (south), z1 (north). Shared by the map builder, shaders and game.
export const BOXES=[[-5,5,2,-12],[13,21,-2.5,-10.5],[-23,-15,-14.5,-22.5],[10,19,-30,-39],[-12,-3,-36,-45]];
export const glsl=`#define NIGHT\n#define NB ${BOXES.length}\n#define BOXES vec4[NB](${BOXES.map(b=>`vec4(${[b[0]-.2,b[1]+.2,b[3]-.2,b[2]+.2].map(v=>v.toFixed(2)).join(',')})`).join(',')})`;
export const inside=(x,z)=>{for(let i=0;i<BOXES.length;i++){const b=BOXES[i];if(x>b[0]-.17&&x<b[1]+.17&&z>b[3]-.17&&z<b[2]+.17)return i+1;}return 0;};
