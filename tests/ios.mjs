/* Developer-only: node tests/ios.mjs [old app folder]. Opens the app in Safari on Apple's iPad simulator and runs ios.js inside it. Needs a Mac with Xcode; .github/workflows/ipad.yml runs it on one of GitHub's.
   PORT=8000 SIM=0 node tests/ios.mjs only serves the page, to try the script in another browser. */
import http from'node:http';import fs from'node:fs';import path from'node:path';import{execFileSync}from'node:child_process';import{fileURLToPath}from'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(process.argv[2]||path.join(here,'..')),shots=process.env.SHOTS||'shots',sim=process.env.SIM!=='0',port=+process.env.PORT||8123;fs.mkdirSync(shots,{recursive:true});
const x=(...a)=>execFileSync('xcrun',['simctl',...a],{encoding:'utf8',maxBuffer:1e8,timeout:240000}),types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webmanifest':'application/manifest+json','.png':'image/png'};
let id='',bad=0,end;const over=new Promise(r=>{end=r}),t0=Date.now();
const say=(c,n,d='')=>{const l=(c?'ok   ':'FAIL ')+n+' '+(d===undefined||d===''?'':JSON.stringify(d));console.log(l);if(process.env.CI)console.log((c?'::notice':'::error')+' title=iPad::'+l.replace(/%/g,'%25'));if(!c)bad++};
http.createServer((q,r)=>{
  const u=q.url.split('?')[0];
  if(q.method==='POST'){let b='';q.on('data',d=>b+=d);q.on('end',()=>{const o=JSON.parse(b||'{}');
    if(u==='/check')say(o.ok,o.n,o.x);if(u==='/shot'&&sim)try{x('io',id,'screenshot',path.join(shots,o.n+'.png'))}catch(e){console.log('no picture: '+e.message)}
    r.end('ok');if(u==='/end')end(true)});return}
  if(u==='/sw.js'){r.writeHead(404);r.end();return}   // no copy may stay behind
  const f=u==='/tests/ios.js'?path.join(here,'ios.js'):path.join(root,u==='/'?'index.html':u);
  fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':types[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});r.end(e?'no':u==='/'?String(d).replace('</body>','<script src="tests/ios.js"></script></body>'):d)});
}).listen(port);
if(sim){
  const all=JSON.parse(x('list','devices','available','-j')).devices,run=Object.keys(all).filter(k=>/iOS-/.test(k)).sort((a,b)=>b.split('iOS-')[1].localeCompare(a.split('iOS-')[1],'en',{numeric:true}));
  const pick=run.flatMap(k=>all[k].map(d=>({...d,run:k.split('.').pop()}))).filter(d=>/iPad Pro/.test(d.name)).sort((a,b)=>/12\.9|13-inch/.test(b.name)-/12\.9|13-inch/.test(a.name))[0];if(!pick)throw new Error('no iPad Pro here');
  id=pick.udid;console.log(pick.name,pick.run);x('bootstatus',id,'-b');x('openurl',id,'http://localhost:'+port+'/');
}
const done=await Promise.race([over,new Promise(r=>setTimeout(r,(+process.env.MINUTES||9)*60000,false))]);if(!done){say(false,'the checks didn’t finish in time');if(sim)try{x('io',id,'screenshot',path.join(shots,'stopped.png'))}catch(e){}}
console.log(Math.round((Date.now()-t0)/1000)+' s, '+(bad?bad+' failed':'all passed'));process.exit(bad?1:0);
