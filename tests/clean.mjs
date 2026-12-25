// Developer-only: node tests/clean.mjs. Pictures that were taken off the slides are deleted from storage, but never one that is still on a slide or that Undo can bring back.
import {createRequire} from 'node:module';import http from 'node:http';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {fileURLToPath} from 'node:url';
const {chromium}=createRequire(import.meta.url)('playwright'),here=path.dirname(fileURLToPath(import.meta.url)),root=path.join(here,'..');
const srv=http.createServer((q,r)=>fs.readFile(path.join(root,q.url==='/'?'index.html':q.url.split('?')[0]),(e,d)=>{r.writeHead(e?404:200,{'content-type':q.url.endsWith('.js')?'text/javascript':q.url.endsWith('.css')?'text/css':'text/html'});r.end(d)})).listen(0);
const prof=fs.mkdtempSync(path.join(os.tmpdir(),'fr-')),ctx=await chromium.launchPersistentContext(prof,{viewport:{width:1180,height:820},hasTouch:true,serviceWorkers:'block'}),errs=[],url='http://localhost:'+srv.address().port+'/';
await ctx.route(/googleapis/,r=>r.abort());
const open=async()=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(url);await p.waitForFunction('ready');return p};
let bad=0,pg=await open();const ok=(v,t,x)=>{if(!v)bad++;console.log((v?'ok   ':'FAIL ')+t+(v?'':' '+JSON.stringify(x)))},wait=t=>pg.waitForTimeout(t),SAVED=1100;   // SAVED: the app saves .7 s after a change
const pics=await pg.evaluate(()=>['#c44','#4a6','#46c','#dc4'].map((f,i)=>{const c=mkc(500,700),x=c.getContext('2d');x.fillStyle=f;x.fillRect(0,0,500,700);return c.toDataURL('image/png').split(',')[1]}));
const file=i=>({name:'p'+i+'.png',mimeType:'image/png',buffer:Buffer.from(pics[i],'base64')}),add=async(...l)=>{await pg.setInputFiles('#file',l.map(file));await wait(500)};
// what is stored, by name, and what the app itself still holds
const S=()=>pg.evaluate(async()=>{const k=(await idbOp('readonly',s=>s.getAllKeys())).map(String),m=await Promise.all(k.filter(x=>x.startsWith('media:')).map(idbGet)),p=await idbGet('p:'+pid);
  return{media:m.map(r=>r.name[1]).sort().join(''),stab:k.filter(x=>x.startsWith('stab:')).length,listed:p?p.pool.length:0,held:pool.map(m=>m.name[1]).sort().join(''),shown:layers.filter(L=>L.m&&L.m.el.naturalWidth>0).map(L=>L.m.name[1]).sort().join('')}});
const remove=async i=>{await pg.evaluate(i=>{sel=layers.find(L=>L.m&&L.m.name==='p'+i+'.png');sync()},i);await pg.click('#del');await wait(100)};
const reload=async()=>{await pg.reload();await pg.waitForFunction('ready');await wait(SAVED+300)};

await add(0,1,2);await wait(SAVED);let q=await S();ok(q.media==='012'&&q.shown==='012','three photos are stored',q);
await remove(1);await wait(SAVED);q=await S();ok(q.media==='012'&&q.shown==='02','a removed photo stays while Undo can bring it back',q);
await pg.click('#undo');await wait(SAVED);q=await S();ok(q.media==='012'&&q.shown==='012','and Undo does bring it back',q);
await remove(1);await pg.evaluate(()=>idbSet('stab:'+pool.find(m=>m.name==='p1.png').id,{a:1}));await wait(SAVED);
q=await pg.evaluate(async()=>{await backUp([pid]);const z=await readZip(bkFileOut),t=$('bkTitle').textContent;$('bkBox').hidden=true;return{n:[...z.keys()].filter(k=>k.startsWith('media/')).length,t}});ok(q.n===2&&!/not complete/.test(q.t),'a backup leaves the removed photo out',q);
await reload();q=await S();ok(q.media==='02'&&q.held==='02'&&q.listed===2&&q.shown==='02'&&!q.stab,'after the app was closed it is deleted, the others are whole',q);

await pg.evaluate(()=>{sel=layers.find(L=>L.m.name==='p2.png');sync()});await pg.click('#dup');await wait(100);await remove(2);await reload();q=await S();ok(q.media==='02'&&q.shown==='02','a photo that is also in another place stays',q);

const one=await pg.evaluate(()=>pid);await remove(0);await pg.evaluate(()=>openProject(null));await wait(400);q=await S();ok(q.media==='2'&&q.held==='','opening another project deletes what was removed in this one',q);
await add(3);await wait(SAVED);await remove(3);await pg.evaluate(i=>openProject(i),one);await wait(SAVED);q=await S();ok(q.media==='2'&&q.shown==='2','the photos of the other project are untouched',q);

await add(0);await remove(0);await pg.evaluate(()=>{window.__m=pool.find(m=>m.name==='p0.png');for(let i=0;i<49;i++){save();layers[0].X+=1}sync()});await wait(SAVED);q=await S();ok(q.media==='02','49 steps later Undo still reaches it',q);
await pg.evaluate(()=>{save();layers[0].X+=1;sync()});await wait(SAVED);q=await S();ok(q.media==='2'&&q.held==='2'&&await pg.evaluate(()=>__m.gone===true),'one step more and it is deleted while you work, from memory too',q);
await add(1);await pg.click('#undo');await wait(SAVED);q=await S();ok(q.media==='12','a photo that Redo can bring back stays',q);await pg.click('#redo');await wait(300);q=await S();ok(q.shown==='12','and Redo does bring it back',q);
await pg.click('#undo');await pg.evaluate(()=>{save();layers[0].X+=1;sync()});await wait(SAVED);q=await S();ok(q.media==='2','without Redo it is deleted',q);

// the photo is still being copied into the storage when nothing needs it any more
await pg.evaluate(()=>{const B=Blob.prototype,o=B.arrayBuffer;B.arrayBuffer=function(){B.arrayBuffer=o;return sleep(2500).then(()=>o.call(this))}});await add(3);await pg.click('#undo');await pg.evaluate(()=>{save();layers[0].X+=1;sync()});await wait(2800);
await pg.evaluate(()=>schedSave());await wait(SAVED);q=await S();ok(q.media==='2'&&q.held==='2','a photo that was still being copied leaves nothing behind',q);

// a delete that fails
await add(0);await wait(SAVED);await pg.click('#undo');await pg.evaluate(()=>{const P=IDBObjectStore.prototype,o=P.delete;window.__back=()=>{P.delete=o};P.delete=function(k){const r=o.call(this,k);this.transaction.abort();return r};save();layers[0].X+=1;sync()});await wait(SAVED);q=await S();ok(q.media==='02'&&q.listed===2&&q.shown==='2','if the storage refuses, nothing is half deleted',q);
await pg.evaluate(()=>{__back();schedSave()});await wait(SAVED);q=await S();ok(q.media==='2'&&q.listed===1,'and it is tried again',q);

// the same project in a second window, where the photo may still be on a slide
await add(0);await wait(SAVED);const two=await open();await two.waitForTimeout(500);await remove(0);await wait(SAVED);await pg.evaluate(()=>{redo=[];hist=[];schedSave()});await wait(SAVED);q=await S();ok(q.media==='02','nothing is deleted while a second window is open',q);
await two.close();await wait(200);await pg.evaluate(()=>schedSave());await wait(SAVED);q=await S();ok(q.media==='2'&&q.shown==='2','it is once that window is closed',q);
ok(!errs.length,'no script errors',errs);await ctx.close();srv.close();fs.rmSync(prof,{recursive:true,force:true});console.log(bad?bad+' failed':'all passed');process.exit(bad?1:0);
