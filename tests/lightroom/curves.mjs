// Developer-only: node curves.mjs list.json out.json. The numbers of light() and rough() in look.js for pictures (list: name -> file), for curves.py
import fs from'node:fs';import path from'node:path';import{createRequire}from'node:module';import{fileURLToPath}from'node:url';
const{chromium}=createRequire(import.meta.url)('playwright'),here=path.dirname(fileURLToPath(import.meta.url)),[,,list,out]=process.argv,L=Object.entries(JSON.parse(fs.readFileSync(list))),R={},b=await chromium.launch();
const code=fs.readFileSync(path.join(here,'../../look.js'),'utf8').replace('return{run,','return{base,run,');
await Promise.all([0,1,2,3].map(async k=>{const p=await b.newPage();await p.goto('about:blank');await p.addScriptTag({content:code});
  for(let i=k;i<L.length;i+=4){const[n,f]=L[i];R[n]=await p.evaluate(async u=>{const i=new Image();i.src=u;await i.decode();const s=Look.base(i,i.naturalWidth,i.naturalHeight,256).st;return[...Array(26).keys()].map(q=>+s['f'+q].toFixed(4))},'data:image/'+(f.endsWith('png')?'png':'jpeg')+';base64,'+fs.readFileSync(f).toString('base64'))}}));
await b.close();fs.writeFileSync(out,JSON.stringify(R));console.log(Object.keys(R).length+' pictures');
