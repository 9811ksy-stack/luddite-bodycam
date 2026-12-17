// C generator -> sharp: encodes the PBR layers and rasterises the 1811-17 broadsides
import sharp from 'sharp';import {execFileSync} from 'node:child_process';import fs from 'node:fs';
fs.mkdirSync('build/raw',{recursive:true});fs.mkdirSync('public/tex',{recursive:true});
execFileSync('gcc',['-O3','-march=native','-ffast-math','tools/textures.c','-o','build/textures','-lm']);
execFileSync('build/textures',['build/raw'],{stdio:'inherit'});
export const LAYERS=['cobble','brick','stone','plaster','plank','beam','slate','mud','iron','cloth','flag','knit','fine'];
const raw={raw:{width:1024,height:1024,channels:3}};
for(const n of LAYERS){
 await sharp(fs.readFileSync(`build/raw/${n}_a.raw`),raw).sharpen({sigma:.7}).webp({quality:84,smartSubsample:true}).toFile(`public/tex/${n}_a.webp`);
 await sharp(fs.readFileSync(`build/raw/${n}_n.raw`),raw).webp({quality:90,smartSubsample:true}).toFile(`public/tex/${n}_n.webp`);}
// broadsides: 2x2 atlas
const t=(x,y,s,txt,w=700,extra='')=>`<text x="${x}" y="${y}" font-size="${s}" font-weight="${w}" text-anchor="middle" ${extra}>${txt}</text>`;
const lines=(x,y,s,arr)=>arr.map((l,i)=>t(x,y+i*s*1.32,s,l,400)).join('');
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="2048" height="2048" font-family="DejaVu Serif,Liberation Serif,serif" fill="#17110c">
<rect width="2048" height="2048" fill="#c9b78f"/>
<g><rect x="40" y="40" width="944" height="944" fill="none" stroke="#17110c" stroke-width="5"/>
${t(512,190,118,'FRAME-')}${t(512,310,118,'BREAKING.')}${t(512,450,112,'&#163;200 Reward.',900)}<path d="M260 490H764" stroke="#17110c" stroke-width="4"/>
${lines(512,555,37,['WHEREAS persons unknown, disguised with','Masks and Handkerchiefs over their Faces,','did wantonly break and destroy','FIVE STOCKING FRAMES','standing in the Work-shop; NOTICE is given','that the above Sum will be paid on Conviction.'])}${t(512,930,36,'NOTTINGHAM, January 1812.',700,'font-style="italic"')}</g>
<g transform="translate(1024 0)"><rect x="40" y="40" width="944" height="944" fill="none" stroke="#17110c" stroke-width="5"/>${t(512,200,96,'52 Geo. III. c. 16')}${t(512,330,78,'AN ACT',900)}${lines(512,420,44,['for the more exemplary','Punishment of Persons','destroying or injuring any','STOCKING OR LACE FRAMES'])}${t(512,760,150,'DEATH.',900)}${t(512,900,44,'20th March, 1812.',400,'font-style="italic"')}</g>
<g transform="translate(0 1024)" font-style="italic"><rect width="1024" height="1024" fill="#d4c7a4"/>${t(512,200,92,'To all Masters',400)}${lines(512,310,52,['who hold the Wide Frames','and pay under the Price:','take them down, or we','shall break them.','We petition no more.'])}${t(540,760,104,'Ned Ludd',700)}${t(512,860,48,'Sherwood Forest, 1811',400)}<path d="M300 790q240 50 460-20" fill="none" stroke="#17110c" stroke-width="5"/></g>
<g transform="translate(1024 1024)"><rect x="40" y="40" width="944" height="944" fill="none" stroke="#17110c" stroke-width="5"/>${t(512,210,120,'YORK',900)}${t(512,310,62,'SPECIAL COMMISSION')}${lines(512,410,44,['Castle of York, January 1813','SEVENTEEN MEN','to suffer on the 8th and 16th instant','behind the Castle.'])}<path d="M260 700H764M260 712H764" stroke="#17110c" stroke-width="4"/>${t(512,820,60,'GOD SAVE THE KING',900)}</g></svg>`;
const base=await sharp(Buffer.from(svg)).png().toBuffer();
const g2=await sharp(fs.readFileSync('build/raw/plaster_a.raw'),raw).resize(2048,2048).modulate({saturation:.4}).linear(1.5,-20).png().toBuffer();
await sharp(await sharp(base).composite([{input:g2,blend:'multiply'}]).png().toBuffer()).resize(1024,1024,{kernel:'lanczos3'}).webp({quality:88}).toFile('public/tex/posters.webp');
// contact sheet for visual check
const th=await Promise.all(LAYERS.flatMap(n=>[`${n}_a`,`${n}_n`]).concat('posters').map(n=>sharp(`public/tex/${n}.webp`).resize(300,300).toBuffer()));
await sharp({create:{width:2100,height:1200,channels:3,background:'#000'}}).composite(th.map((b,i)=>({input:b,left:(i%7)*300,top:Math.floor(i/7)*300}))).jpeg().toFile('shots/tex.jpg');
