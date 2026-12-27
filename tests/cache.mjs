// Developer-only: node tests/cache.mjs. Apps on the same web address share one storage for offline copies: momento removes only its own old ones, and opens offline.
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import{createRequire}from'node:module';
const{chromium}=createRequire(import.meta.url)('playwright'),root=path.join(import.meta.dirname,'..');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webmanifest':'application/json'};
const srv=http.createServer((q,r)=>{const p=q.url.split('?')[0];if(p==='/blank'){r.writeHead(200,{'content-type':'text/html'});r.end('');return}
  fs.readFile(path.join(root,p==='/'?'index.html':p),(e,d)=>{r.writeHead(e?404:200,{'content-type':types[path.extname(p==='/'?'index.html':p)]||'text/plain'});r.end(e?'':d)})}).listen(0);
await new Promise(r=>srv.on('listening',r));const url='http://localhost:'+srv.address().port+'/';
let bad=0;const ok=(c,t,x='')=>{console.log((c?'ok   ':'FAIL ')+t,c?'':JSON.stringify(x));if(!c)bad++};
const br=await chromium.launch(),ctx=await br.newContext(),pg=await ctx.newPage();await pg.route(/googleapis/,r=>r.abort());
await pg.goto(url+'blank');await pg.evaluate(()=>Promise.all(['friendly-planner-1.0.0','other','frameroll-cache-v0'].map(n=>caches.open(n))));
await pg.goto(url);await pg.waitForFunction('ready');
await pg.evaluate(async()=>{await navigator.serviceWorker.ready;for(let i=0;i<100&&!navigator.serviceWorker.controller;i++)await new Promise(r=>setTimeout(r,50))});
const names=await pg.evaluate(()=>caches.keys());
ok(names.includes('friendly-planner-1.0.0')&&names.includes('other'),'offline copies of other apps stay',names);
ok(!names.includes('frameroll-cache-v0')&&names.includes('frameroll-cache-v1'),'its own old copy goes, the current one stays',names);
const seek=k=>pg.evaluate(async k=>{const c=document.createElement('canvas');c.width=60;c.height=40;const r=await MaskNet.run(k,c,60,40,[[.5,.5]]);return[!!r,MaskNet.why]},k);
ok((await seek('object'))[0],'a smart mask loads its network');
srv.close();srv.closeAllConnections();await ctx.setOffline(true);
await pg.reload().catch(()=>{});ok(await pg.waitForFunction('ready',null,{timeout:8000}).then(()=>true,()=>false),'opens without internet');
ok(await pg.evaluate(()=>typeof Masks==='object'),'with masks');const a=await seek('object'),b=await seek('sky');
ok(a[0],'a smart mask that was used once works without internet too',a);ok(!b[0]&&/fetch|load|network/i.test(b[1])&&!/JSON/.test(b[1]),'one that was never used says that it could not be loaded',b);
await br.close();console.log(bad?bad+' failed':'All passed');process.exit(bad?1:0);
