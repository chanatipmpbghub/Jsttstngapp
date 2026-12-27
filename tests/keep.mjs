// Developer-only: node tests/keep.mjs (or only one half of it: node tests/keep.mjs many, node tests/keep.mjs zoom). Noise reduction is worked out once per photo and kept in the storage: never again while other photos are edited, after zooming, or when the app is opened again.
import http from 'node:http';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import{createHash}from'node:crypto';import{spawn}from'node:child_process';import{createRequire}from'node:module';import{fileURLToPath}from'node:url';
const{chromium}=createRequire(import.meta.url)('playwright'),here=path.dirname(fileURLToPath(import.meta.url)),root=process.env.APP||path.join(here,'..');
const part=process.argv[2];if(!part){const c=await Promise.all(['many','zoom'].map(p=>new Promise(r=>{const c=spawn(process.execPath,[fileURLToPath(import.meta.url),p]);let o='';c.stdout.on('data',d=>o+=d);c.stderr.on('data',d=>o+=d);c.on('close',k=>{console.log('--- '+p+'\n'+o.trim());r(k)})})));process.exit(c.some(Boolean)?1:0)}
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css'},srv=http.createServer((q,r)=>{const u=q.url==='/'?'/index.html':q.url.split('?')[0];fs.readFile(path.join(root,u),(e,d)=>{r.writeHead(e?404:200,{'content-type':types[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0);
const prof=fs.mkdtempSync(path.join(os.tmpdir(),'fr-')),ctx=await chromium.launchPersistentContext(prof,{viewport:{width:1366,height:1024},hasTouch:true,deviceScaleFactor:2,serviceWorkers:'block'}),errs=[],url='http://localhost:'+srv.address().port+'/';
let bad=0,pg,q;const ok=(c,t,x='')=>{console.log((c?'ok   ':'FAIL ')+t,c?'':JSON.stringify(x));if(!c)bad++},wait=t=>pg.waitForTimeout(t);await ctx.route(/googleapis/,r=>r.abort());
const open=async()=>{if(pg)await pg.close();pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(e.message));await pg.goto(url);
  // RUNS: every time the noise reduction really works, SAID: every message about it
  await pg.evaluate(()=>{window.RUNS=[];window.SAID=[];const r=Denoise.run;Denoise.run=(s,w,h,...a)=>{RUNS.push([Math.round(w),Math.round(h)]);return r(s,w,h,...a)};new MutationObserver(()=>{const t=$('msg').textContent;if(/Removing/.test(t))SAID.push(t)}).observe($('msg'),{childList:true,characterData:true,subtree:true})});await pg.waitForFunction('ready')};
await open();
// nothing is being worked out and nothing has changed for a while
const rest=async()=>{let last='',same=0;for(let i=0;i<300&&same<5;i++){await wait(200);const s=await pg.evaluate(()=>JSON.stringify([RUNS.length,cleaning(),[...near.values()].map(e=>[e.x,e.y,e.k]),[...looks.keys()].length,!!fly])),q=await pg.evaluate(()=>cleaning()||[...near.values()].some(e=>e.p&&e.den===undefined));same=!q&&s===last?same+1:0;last=s}},
  runs=()=>pg.evaluate(()=>RUNS.splice(0)),px=()=>pg.evaluate(()=>{const c=mkc(300,220);c.getContext('2d').drawImage(cv,0,0,300,220);return[...c.getContext('2d').getImageData(0,0,300,220).data].filter((_,i)=>i%4<3)}),
  off=(a,b)=>a.reduce((s,v,i)=>s+Math.abs(v-b[i]),0)/a.length,stored=()=>pg.evaluate(async()=>(await idbOp('readonly',s=>s.getAllKeys())).map(String).filter(k=>k.startsWith('den:')));
const add=(n,w,h)=>pg.evaluate(async([n,w,h])=>{const c=mkc(w,h),x=c.getContext('2d'),d=x.createImageData(w,h);let s=n.charCodeAt(0)*977;const r=()=>(s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff;for(let y=0;y<h;y++)for(let i=0;i<w;i++){const o=4*(y*w+i),v=110+50*Math.sin(i/90+n.charCodeAt(0))*Math.cos(y/70)+((i>>5)+(y>>5)&1?14:0)+34*(r()+r()-1);d.data[o]=v*1.1;d.data[o+1]=v;d.data[o+2]=v*.8;d.data[o+3]=255}x.putImageData(d,0,0);
  await addFiles([new File([await new Promise(r=>c.toBlob(r,'image/png'))],n+'.png',{type:'image/png'})])},[n,w,h]);
const place=()=>pg.evaluate(()=>{layers.forEach((L,i)=>{L.X=(i>>1)*U+U/2;L.Y=H()*(i&1?.74:.26);const[w,h]=sz(L.m.el),k=Math.min(950/w,620/h);L.w=w*k;L.h=h*k});N=Math.ceil(layers.length/2);sel=null;sync()});
const pick=n=>pg.evaluate(n=>{sel=layers.find(L=>L.m.name===n+'.png');if(tool!=='edit')openTool('edit');act=Math.floor(sel.X/U);fitSlide(act);sync()},n),change=o=>pg.evaluate(o=>{save();sel.look={...sel.look,...o,lv:2};sync()},o);

if(part==='many'){
{const h=createHash('sha1');for(const f of['denoise.bin','denoise.wasm'])h.update(fs.readFileSync(path.join(root,f)));const v=h.digest('hex').slice(0,8),is=await pg.evaluate(()=>Denoise.v);ok(v===is,'Denoise.v belongs to denoise.bin and denoise.wasm, else old copies would be used',[v,is])}
// --- six photos on three slides, five of them with noise reduction, one without
for(const n of'ABCDE')await add(n,900,700);await add('P',900,700);await wait(500);await place();
await pg.evaluate(()=>{layers.forEach(L=>{if(L.m.name!=='P.png')L.look={nr:80,ex:.1,lv:2}});dirty=true});
for(const s of[0,1,2]){await pg.evaluate(s=>{act=s;fitSlide(s);sync()},s);await rest()}q=await runs();ok(q.length===5,'five photos: each is cleaned once',q);
for(const s of[1,0,2,1,0]){await pg.evaluate(s=>{act=s;fitSlide(s);sync()},s);await rest()}await pg.evaluate(()=>{fitAll();sync()});await rest();q=await runs();ok(!q.length,'going through the slides starts nothing again',q);
for(const n of'ABCDEAC'){await pick(n);await change({co:20+n.charCodeAt(0)%7});await rest()}q=await runs();ok(!q.length,'changing the light of one after the other starts nothing again',q);
for(const n of'ADB'){await pick(n);await change({ms:[{id:5,n:'Mask 1',look:{ex:1,co:10},p:[{id:6,k:'rad',c:[.5,.5],r:[.2,.2],a:0,f:50}]}]});await rest();await pg.evaluate(()=>{save();sel.look.ms[0].look.ex=-1;sync()});await rest()}q=await runs();ok(!q.length,'adding masks starts nothing again',q);
await pick('P');for(const v of[10,20,30]){await change({co:v});await rest()}await pg.evaluate(()=>{act=1;fitSlide(1);sync()});await rest();q=await runs();ok(!q.length,'editing a photo without noise reduction starts nothing',q);
await pg.evaluate(async()=>{ex.scope='all';$('doShare').onclick();while(busy)await new Promise(r=>setTimeout(r,100));$('panel')});await rest();q=await runs();ok(!q.length,'an export starts nothing again',q);
// --- the app is closed and opened again
await pg.evaluate(()=>{sel=null;act=0;fitSlide(0);sync();return saveNow()});await rest();await wait(500);const a=await px();
await open();await pg.evaluate(()=>{sel=null;act=0;fitSlide(0);sync()});await rest();const b=await px();for(const s of[1,2]){await pg.evaluate(s=>{act=s;fitSlide(s);sync()},s);await rest()}q=await runs();ok(!q.length&&!await pg.evaluate(()=>SAID.length),'opened again, nothing has to be cleaned again',q);ok(off(a,b)<.02,'and it looks exactly the same',off(a,b));
}else{
// --- a photo that is larger than what is worked out as a whole: zoomed in, every place is cleaned once
await add('L',6000,900);await wait(700);
const zoom=x=>pg.evaluate(x=>{const L=layers[0];L.X=U/2;L.Y=H()/2;L.w=1000;L.h=150;L.cz=1;sel=null;fly=null;view.auto=false;view.z=6000/1000/(cv.width/cv.clientWidth);view.x=U/2+x-cv.clientWidth/2/view.z;view.y=H()/2-cv.clientHeight/2/view.z;dirty=true},x);
await pg.evaluate(()=>{layers[0].look={nr:80,lv:2};N=1;sync()});await rest();await runs();
await zoom(-250);await rest();const z0=await px(),n1=(await runs()).length;await zoom(0);await rest();const n2=await runs();await zoom(250);await rest();await runs();
ok(n1===1,'zoomed in, the visible part is cleaned in full size',n1);await zoom(-250);await rest();q=await runs();const z1=await px();ok(!q.length&&off(z0,z1)<.02,'going back to a place starts nothing again and looks the same',[q,off(z0,z1)]);
await zoom(-125);await rest();q=await runs();ok(!q.length,'nor does a place between two others',q);
await pg.evaluate(()=>{layers[0].look={...layers[0].look,ms:[{id:5,n:'Mask 1',look:{ex:1},p:[{id:6,k:'rad',c:[.4,.5],r:[.05,.3],a:0,f:50}]}]};sync()});await rest();await zoom(100);await rest();q=await runs();ok(!q.length,'nor masks while zoomed in',q);
await pg.evaluate(()=>saveNow());await rest();await open();await rest();await zoom(-250);await rest();q=await runs();ok(!q.length,'nor opening the app again',q);
// --- a place that was left before it was ready goes on where it stopped: another long photo, away from it after the first piece
await add('M',6000,1000);await wait(500);await pg.evaluate(()=>{layers.shift();layers[0].look={nr:80,lv:2};sync()});await rest();await runs();await pg.evaluate(()=>Object.defineProperty(navigator,'hardwareConcurrency',{value:1,configurable:true}));   // one worker: the pieces come one after the other
await zoom(-250);await pg.waitForFunction(()=>pend.size>0,null,{timeout:20000,polling:20});await zoom(250);await rest();const w0=(await runs()).map(r=>r[0]);await pg.evaluate(()=>{delete navigator.hardwareConcurrency});await zoom(-250);await rest();q=await runs();
ok(w0[0]>2900&&q.length===1&&q[0][0]<w0[0]-900,'a place that was left early: what was ready is not worked out again',[w0,q]);
// --- what isn't needed any more is deleted
q=await stored();ok(q.length>5,'the cleaned copies are in the storage',q.length);
await pg.evaluate(()=>{layers[0].look={lv:2};sync();return saveNow()});await wait(300);await open();await wait(1500);let k=await stored();ok(!k.length,'noise reduction switched off: the copy is gone when the app is opened again',k.slice(0,9));
for(const n of'AB')await add(n,900,700);await wait(500);await pg.evaluate(()=>{layers.forEach(L=>{if(/[AB]/.test(L.m.name))L.look={nr:80,lv:2}});sync()});await rest();k=await stored();ok(k.length===8,'two photos of 900 x 700: 4 squares each',k);const other=await pg.evaluate(()=>pid),id=await pg.evaluate(()=>{const L=layers.find(L=>L.m.name==='B.png');layers=layers.filter(q=>q!==L);sync();return L.m.id});await pg.evaluate(()=>saveNow());await open();await wait(1500);k=await stored();ok(!k.some(x=>x.startsWith('den:'+id+':'))&&k.length===4,'a photo that was removed takes its copy along',k);
await pg.evaluate(()=>openProject(null));await wait(500);k=await stored();ok(k.length===4,'they stay while another project is open',k);
// no room for a new photo: the copies give way
await pg.evaluate(()=>{const P=IDBObjectStore.prototype,o=P.put;P.put=function(v,k){if(String(k).startsWith('media:')){P.put=o;throw new DOMException('full','QuotaExceededError')}return o.call(this,v,k)}});await add('R',900,700);await wait(900);k=await stored();q=await pg.evaluate(async()=>[!!await idbGet('media:'+pool[pool.length-1].id),$('msg').textContent]);ok(q[0]&&!/out of storage/.test(q[1])&&!k.length,'when there is no room for a new photo, the copies give way',[q,k]);
await pg.evaluate(i=>openProject(i),other);await wait(800);await rest();k=await stored();ok(k.length===4,'and are made again when they are needed',k);await pg.evaluate(async i=>{await openProject(null);await deleteProject(i)},other);await wait(500);k=await stored();ok(!k.length,'a deleted project takes its copies along',k);
// --- the storage refuses: it still works, only not for next time
await pg.evaluate(()=>{const P=IDBObjectStore.prototype,o=P.put;P.put=function(v,k){if(String(k).startsWith('den:'))throw new DOMException('full','QuotaExceededError');return o.call(this,v,k)}});await runs();await add('Q',900,700);await wait(500);await pg.evaluate(()=>{layers[layers.length-1].look={nr:80,lv:2};sync()});await rest();q=await runs();
ok(q.length===1&&await pg.evaluate(()=>{const e=cleans.get(layers[layers.length-1].m);return!!(e&&e.c)}),'if there is no room to keep it, the photo is clean all the same',q);
}
ok(!errs.length,'no errors',errs);console.log(bad?bad+' failed':'all passed');await ctx.close();srv.close();fs.rmSync(prof,{recursive:true,force:true});process.exit(bad?1:0);
