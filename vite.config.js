import{defineConfig}from'vite';import{createHash}from'node:crypto';import{readFileSync,readdirSync}from'node:fs';
const h=createHash('sha1');for(const d of['public/room','public/world','public/night','public/tex'])for(const f of readdirSync(d).sort())h.update(readFileSync(`${d}/${f}`));
export default defineConfig({base:'./',define:{__BUILD__:JSON.stringify(h.digest('hex').slice(0,8))},build:{rollupOptions:{input:['index.html','night.html','complete.html']},target:'es2022',assetsInlineLimit:0,chunkSizeWarningLimit:900}});
