// Developer-only: node tests/arrange.mjs phone|ipad. Holding and swapping photos, defaults for new projects, moving slides in the Grid panel, opening backups. Real touches.
import {createRequire} from 'node:module';import http from 'node:http';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {fileURLToPath} from 'node:url';
const {chromium}=createRequire(import.meta.url)('playwright'),here=path.dirname(fileURLToPath(import.meta.url)),root=path.join(here,'..'),name=process.argv[2]||'ipad',shots=process.env.SHOTS;
const srv=http.createServer((q,r)=>fs.readFile(path.join(root,q.url==='/'?'index.html':q.url.split('?')[0]),(e,d)=>{r.writeHead(e?404:200,{'content-type':q.url.endsWith('.js')?'text/javascript':q.url.endsWith('.css')?'text/css':'text/html'});r.end(d)})).listen(0);
// a normal profile: in a private one Chrome keeps stored files only as references
const prof=fs.mkdtempSync(path.join(os.tmpdir(),'fr-')),ctx=await chromium.launchPersistentContext(prof,{viewport:name==='phone'?{width:390,height:664}:{width:1180,height:820},hasTouch:true,serviceWorkers:'block'}),pg=await ctx.newPage(),errs=[];
pg.on('pageerror',e=>errs.push(e.message));await pg.route(/googleapis/,r=>r.abort());await pg.goto('http://localhost:'+srv.address().port+'/');await pg.waitForFunction('ready');
let bad=0;const ok=(v,t,x)=>{if(!v)bad++;console.log((v?'ok   ':'FAIL ')+t+(v?'':' '+JSON.stringify(x)))},wait=t=>pg.waitForTimeout(t),shot=n=>shots&&pg.screenshot({path:shots+'/'+name+'-'+n+'.png'});
const cdp=await ctx.newCDPSession(pg),T=(type,p)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:p?[{x:p[0],y:p[1]}]:[]});
// a finger: from a to b, resting first for `hold` ms
const finger=async(a,b,{hold=0,n=8,pic}={})=>{await T('touchStart',a);if(hold)await wait(hold);for(let i=1;i<=n;i++){await T('touchMove',[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]);await wait(16)}if(pic){await wait(120);await shot(pic)}await T('touchEnd');await wait(300)};
const tap=async a=>{await T('touchStart',a);await T('touchEnd');await wait(300)};
const at=(x,y)=>pg.evaluate(([x,y])=>{const b=cv.getBoundingClientRect();return[b.left+(x-view.x)*view.z,b.top+(y-view.y)*view.z]},[x,y]);
const S=()=>pg.evaluate(()=>({N,act,sel:layers.indexOf(sel),L:layers.map(L=>({m:L.m&&L.m.id,X:L.X,Y:L.Y,w:L.w,h:L.h,si:L.si,look:L.look&&L.look.ex}))}));
const undo=async()=>{await pg.click('#undo');await wait(150)};
// --- the defaults
let q=await pg.evaluate(()=>[st.margin,st.gap]);ok(q[0]===0&&q[1]===0,'margin and gap start at 0',q);
// --- a full 1 + 2 layout with a loose photo lying over all three
const pics=await pg.evaluate(()=>[[900,600,'#c44'],[600,800,'#4a6'],[600,800,'#46c'],[600,900,'#dc4']].map(([w,h,f],i)=>{const c=mkc(w,h),x=c.getContext('2d');x.fillStyle=f;x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='bold 240px sans-serif';x.fillText(i+1,60,260);return c.toDataURL('image/png').split(',')[1]}));
await pg.setInputFiles('#file',pics.map((d,i)=>({name:i+'.png',mimeType:'image/png',buffer:Buffer.from(d,'base64')})));await wait(800);
await pg.evaluate(()=>{const p=layers.slice();applyLayout([1,2]);const f=layers.filter(L=>!L.m);f.forEach((F,i)=>{const L=p[i];layers=layers.filter(q=>q!==F);Object.assign(L,{X:F.X,Y:F.Y,w:F.w,h:F.h,si:F.si,pile:null})});const l=p[3];Object.assign(l,{X:500,Y:600,w:440,h:660,pile:null,look:{ex:1}});layers=p;sel=null;if(!wide())tool&&openTool(tool);fitSlide(0);sync()});await wait(500);
const s0=await S();ok(s0.L[0].w===1080&&s0.L[1].h===675,'frames fill the slide without a margin',s0.L);
await finger(await at(500,600),await at(200,1150),{hold:560,pic:'a-hold'});let s=await S();
ok(s.L[1].m===s0.L[3].m&&s.L[3].m===s0.L[1].m&&s.L.length===4&&s.L[1].look===1&&s.L[1].w===540&&s.L[1].h===675,'a loose photo that is held and dropped on a layout photo changes places with it',s);
ok(Math.abs(s.L[3].w/s.L[3].h-.75)<.01&&Math.abs(s.L[3].X-500)<1&&Math.abs(s.L[3].w*s.L[3].h-440*660)<9,'the other one lies loose in the old place, uncropped',s.L[3]);ok(s.sel===-1,'nothing stays selected, so the next touch goes to the photo you see');await undo();
s=await S();ok(JSON.stringify(s.L)===JSON.stringify(s0.L),'undo puts both back');
await pg.evaluate(()=>{sel=null;sync()});await tap(await at(500,600));s=await S();ok(s.sel===3,'tap selects');await finger(await at(500,600),await at(800,1150),{hold:560});s=await S();
ok(s.L[2].m===s0.L[3].m&&s.L[3].m===s0.L[2].m,'the same works when the photo was tapped before',s);await undo();
await pg.evaluate(()=>{sel=layers[1];sync()});await finger(await at(140,1200),await at(800,1200),{hold:560});s=await S();ok(s.L[1].m===s0.L[2].m&&s.L[2].m===s0.L[1].m&&s.L[1].X===s0.L[1].X,'two layout photos swap, tapped before',s);await undo();
await pg.evaluate(()=>{sel=layers[3];sync()});await finger(await at(500,600),await at(700,1000));s=await S();ok(s.L[3].m===s0.L[3].m&&s.L[1].m===s0.L[1].m&&Math.abs(s.L[3].X-700)<25&&Math.abs(s.L[3].Y-1000)<25,'tapped and dragged at once: moves freely over the others',s.L[3]);await undo();
await pg.evaluate(()=>{sel=null;sync()});const z=await pg.evaluate(()=>view.z);await finger(await at(500,600),await at(500+22/z,600));s=await S();ok(s.L[3].X===500,'without holding, an unselected photo does not move');
await finger(await at(500,600),await at(500+24/z,600),{hold:560});s=await S();ok(s.L[0].m===s0.L[0].m&&s.L[3].m===s0.L[3].m&&s.L[3].X>510,'a small nudge of a held photo only moves it',s);await undo();
// swapping again and again (7.11.0: the photo dropped on stayed selected and caught the next hold, and a refused swap moved the photo out of the layout)
const geo=x=>JSON.stringify(x.L.filter(L=>L.si!=null).map(L=>[L.X,L.Y,L.w,L.h]));
await pg.evaluate(()=>{sel=null;sync()});await finger(await at(100,600),await at(560,640),{hold:560});s=await S();ok(s.L[0].m===s0.L[3].m&&s.L[3].m===s0.L[0].m&&geo(s)===geo(s0),'a layout photo dropped on the loose photo changes places with it',s);
await finger(await at(540,675),await at(200,1200),{hold:560});let s2=await S();ok(s2.L[3].m===s.L[1].m&&s2.L[1].m===s.L[3].m&&geo(s2)===geo(s0),'then the loose one again, held where the frames meet',s2);await undo();await undo();
await pg.evaluate(()=>{sel=layers[0];sync()});await finger(await at(500,480),await at(200,1200),{hold:560});s=await S();ok(s.L[3].m===s0.L[1].m&&s.L[1].m===s0.L[3].m&&s.L[0].m===s0.L[0].m,'a hold takes the photo you see, not the selected one under it',s);await undo();
await pg.evaluate(()=>{sel=null;sync()});q=await pg.evaluate(()=>hist.length);await finger(await at(100,200),await at(300,120),{hold:560});s=await S();ok(geo(s)===geo(s0)&&s.L[0].m===s0.L[0].m&&await pg.evaluate(()=>hist.length)===q,'a layout photo let go over its own frame keeps its place',s);
{ let sd=5,good=0;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,top=(L,p,not)=>{for(let i=L.length-1;i>=0;i--)if(i!==not&&Math.abs(p[0]-L[i].X)<L[i].w/2-9&&Math.abs(p[1]-L[i].Y)<L[i].h/2-9)return i;return-1},clear=(L,p)=>L.every(l=>Math.abs(Math.abs(p[0]-l.X)-l.w/2)>9&&Math.abs(Math.abs(p[1]-l.Y)-l.h/2)>9);
  await pg.evaluate(()=>{sel=null;sync()});
  for(let k=0;k<14;k++){const a=await S();let p,r,A,B;do{p=[80+rnd()*920,80+rnd()*1190];r=[80+rnd()*920,80+rnd()*1190];A=top(a.L,p);B=top(a.L,r,A)}while(A<0||B<0||!clear(a.L,p)||!clear(a.L,r)||Math.hypot(p[0]-r[0],p[1]-r[1])*z<60);
    await finger(await at(...p),await at(...r),{hold:520,n:4});const b=await S();if(b.L[A].m===a.L[B].m&&b.L[B].m===a.L[A].m&&geo(b)===geo(s0))good++;else console.log('     step',k,p,r,A,B,JSON.stringify(b.L))}
  ok(good===14,'14 swaps in a row, every photo takes part, the layout stays in place',good)}
await pg.evaluate(()=>{Object.assign(layers[0],{X:411,Y:483});applyLayout([1,2]);$('arrange').onclick()});s=await S();ok(s.L.filter(L=>L.si!=null&&L.m).length===3&&s.L.length===4&&geo(s)===geo(s0),'a slide whose layout got out of place: choose the layout again, then Arrange',s);
await pg.evaluate(o=>{layers=layers.filter(L=>L.m);layers.sort((a,b)=>(a.si==null)-(b.si==null)||a.si-b.si);layers.forEach((L,i)=>{const q=o[i];Object.assign(L,{X:q.X,Y:q.Y,w:q.w,h:q.h,si:q.si,m:pool.find(m=>m.id===q.m),cz:1,cx:0,cy:0,look:i===3?{ex:1}:null,pile:null})});sel=null;sync()},s0.L);
await pg.evaluate(()=>{layers[1].m=null;sel=null;sync()});await finger(await at(500,600),await at(200,1150),{hold:560});s=await S();ok(s.L.length===3&&s.L[1].m===s0.L[3].m,'an empty frame is filled',s);
await undo();await pg.evaluate(()=>{layers[1].m=pool[1];sync()});
// a video
await pg.setInputFiles('#file',path.join(here,'clip.webm'));await wait(1500);await pg.evaluate(()=>{const v=layers.find(L=>L.m&&L.m.type==='video');v.pile=null;Object.assign(v,{X:540,Y:500,w:400,h:300});if(!wide()&&tool)openTool(tool);sel=null;fitSlide(0);sync()});await wait(400);
q=await pg.evaluate(()=>[layers.findIndex(L=>L.m&&L.m.type==='video'),layers.find(L=>L.si===2).m.id]);await finger(await at(540,500),await at(850,1200),{hold:560});ok(await pg.evaluate(o=>layers.find(L=>L.si===2).m.type==='video'&&layers.some(L=>L.si==null&&L.m&&L.m.id===o),q[1]),'a video changes places with a photo');
// --- save as default
await pg.evaluate(()=>{sel=null;if(tool!=='layout')openTool('layout')});ok(await pg.isDisabled('#layDef'),'nothing to save while it is the default');
await pg.evaluate(()=>{for(const[i,v]of[['margin',30],['gap',12]]){$(i).value=v;$(i).dispatchEvent(new Event('input'))}});await pg.click('#layDef');await wait(150);ok(await pg.isDisabled('#layDef')&&/default/.test(await pg.textContent('#layDef')),'layout default saved');await shot('a-layout');
await pg.evaluate(()=>{sel=layers[0];openTool('style');sel.bw=10;sel.r=40;sel.bc='#111111';sync()});await wait(100);await pg.click('#useDef');await wait(150);await shot('a-style');ok(await pg.isDisabled('#useDef'),'style default saved');
const one=await pg.evaluate(()=>pid);await pg.evaluate(()=>saveNow());await pg.evaluate(()=>openProject(null));await wait(400);
q=await pg.evaluate(()=>[st.margin,st.gap,D.bw,D.r,D.bc,mkP().bw]);ok(JSON.stringify(q)==='[30,12,10,40,"#111111",10]','a new project starts with them',q);await pg.reload();await pg.waitForFunction('ready');await wait(400);
await pg.evaluate(()=>openProject(null));await wait(300);q=await pg.evaluate(()=>[st.margin,D.r]);ok(q[0]===30&&q[1]===40,'also after a restart',q);
// --- the Grid panel
await pg.evaluate(()=>{N=5;for(let i=0;i<5;i++)layers.push(mkP({m:null,X:i*U+540,Y:675,w:600+i,h:600}),{t:'t',s:'Slide '+(i+1),size:200,color:'#d22',f:'sans',X:i*U+540,Y:300,w:700,h:260,rot:0});sync();openTool('grid')});await wait(400);
const W=()=>pg.evaluate(()=>[...Array(N).keys()].map(i=>layers.filter(L=>L.t==='p'&&slideOf(L)===i).map(L=>L.w-600).join())),cell=async i=>{const b=await pg.locator('.gS >> nth='+i).boundingBox();return[b.x+b.width/2,b.y+Math.min(b.height/2,60)]};
await pg.tap('.gS >> nth=1');await wait(200);q=await pg.evaluate(()=>[act,document.querySelectorAll('.gS[aria-current]').length,$('gDel').textContent]);ok(q[0]===1&&q[1]===1&&q[2]==='Delete slide 2','tap selects a slide',q);
await finger(await cell(0),await cell(2),{hold:420,pic:'a-grid'});q=await W();ok(q.join('')==='12034'&&await pg.evaluate(()=>act===2),'hold and drag moves a slide to another place',q);await undo();q=await W();ok(q.join('')==='01234','undo puts it back',q);
await pg.locator('.gS >> nth=4').scrollIntoViewIfNeeded();await finger(await cell(4),await cell(1),{hold:420});q=await W();ok(q.join('')==='04123','from the second row to the first',q);await undo();await pg.locator('.gS >> nth=0').scrollIntoViewIfNeeded();
await finger(await cell(1),await cell(2));q=await W();ok(q.join('')==='01234','a swipe without holding moves nothing',q);
await pg.tap('.gS >> nth=3');await wait(200);await pg.click('#gDel');await wait(200);q=await W();ok(q.join('')==='0124'&&await pg.evaluate(()=>N===4),'the selected slide can be deleted',q);await undo();q=await W();ok(q.join('')==='01234','and brought back',q);
await pg.evaluate(()=>{layers.push(mkP({X:2*U,Y:675,w:1500,h:500}));sync()});await pg.locator('.gS >> nth=0').scrollIntoViewIfNeeded();await finger(await cell(1),await cell(0),{hold:420});ok(/cut/.test(await pg.textContent('#msg')),'says when a photo across two slides was cut');await undo();
// --- backups
await pg.evaluate(i=>openProject(i),one);await wait(600);const zip=await pg.evaluate(async()=>{await backUp([pid]);window.__z=bkFileOut;$('bkBox').hidden=true;return!!__z});ok(zip,'backup made');
q=await pg.evaluate(async()=>{   // nothing cut out of the file may go into the database as it is: Safari would store the whole file
  const sl=new WeakSet(),B=Blob.prototype,o=B.slice,p=IDBObjectStore.prototype.put;let n=0,cut=0;B.slice=function(...a){const r=o.apply(this,a);sl.add(r);return r};IDBObjectStore.prototype.put=function(v,k){if(v&&v.blob){n++;if(sl.has(v.blob))cut++}return p.call(this,v,k)};
  const a=pid;await openBackup(__z);B.slice=o;IDBObjectStore.prototype.put=p;return{n,cut,open:pid!==a,t:$('bkTitle').textContent}});ok(q.n>=4&&!q.cut&&q.open&&/back/.test(q.t),'a backup opens, every file stored as its own',q);
q=await pg.evaluate(async()=>{const src=new Uint8Array(9e6).map((_,i)=>i*7+(i>>12)),z=k=>({size:k||9e6,parts:async function*(){for(let i=0;i<9;i++)yield src.slice(i*1e6,(i+1)*1e6)}}),W=Worker;let n=0;window.Worker=function(u){n++;return new W(u)};const b=await solid(z(),'video/mp4',1e6);await idbSet('zz',{blob:b});await tmpGone();const r=(await idbGet('zz')).blob,a=new Uint8Array(await r.arrayBuffer());window.Worker=W;let e='';try{await solid(z(10e6),'',1e6)}catch(x){e=x.message}return{n,same:a.length===9e6&&a.every((v,i)=>v===src[i]),type:r.type,e}});
ok(q.n===1&&q.same&&q.type==='video/mp4'&&q.e==='cut','big files go through a temporary file and come back the same; an incomplete one is noticed',q);
await pg.reload();await pg.waitForFunction('ready');q=await pg.evaluate(async()=>{const a=new Uint8Array(await(await idbGet('zz')).blob.arrayBuffer());await idbOp('readwrite',s=>s.delete('zz'));return[a.length,a.every((v,i)=>v===((i*7+(i>>12))&255))]});ok(q[0]===9e6&&q[1],'also after a restart',q);
const says=async(n,t,b)=>{await pg.setInputFiles('#bkFile',{name:n,mimeType:t,buffer:b});await pg.waitForFunction(()=>!$('bkBox').hidden&&!$('bkClose').hidden);const x=await pg.textContent('#bkTxt');await shot('a-'+n.split('.')[1]);await pg.click('#bkClose');return x};
q=await says('Slide.png','image/png',Buffer.from(pics[0],'base64'));ok(/Export/.test(q),'an exported picture is explained',q);q=await says('x.zip','application/zip',Buffer.from('nonsense'));ok(/not a Frameroll backup/.test(q),'as is another file',q);
q=await pg.evaluate(async()=>{const a=pid,n=layers.length;await saveNow();const id=4711;await idbSet('p:4711',{N:1,act:0,st:{},pool:[],layers:{length:1}});await openProject(id);await sleep(100);return{same:pid===a,n,now:layers.length,ready,saved:(await idbGet('p:'+a)).layers.length}});ok(q.same&&q.n===q.now&&q.ready&&q.saved===q.n&&q.n>0,'a project that fails to open leaves the open one as it was',q);
await pg.evaluate(()=>openTool('export'));await wait(200);ok(await pg.isVisible('#bkExp')||name==='phone','Export offers the backup too');q=await pg.evaluate(()=>['xf','xs','xt','xq'].map(i=>$(i).querySelectorAll('[aria-pressed=true]').length));ok(q.every(n=>n===1),'the chosen export settings are marked',q);await shot('a-export');
ok(!errs.length,'no script errors',errs);await ctx.close();srv.close();fs.rmSync(prof,{recursive:true,force:true});console.log(bad?bad+' failed':'all passed');process.exit(bad?1:0);
