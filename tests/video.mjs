// Developer-only: node tests/video.mjs phone|ipad. Several videos: playing them under the iPad's rules, loading many, failed loads, looking through them, and repairing what old backups damaged.
import {createRequire} from 'node:module';import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const {chromium}=createRequire(import.meta.url)('playwright'),here=path.dirname(fileURLToPath(import.meta.url)),root=path.join(here,'..'),name=process.argv[2]||'ipad',shots=process.env.SHOTS;
const srv=http.createServer((q,r)=>fs.readFile(path.join(root,q.url==='/'?'index.html':q.url.split('?')[0]),(e,d)=>{r.writeHead(e?404:200,{'content-type':q.url.endsWith('.js')?'text/javascript':q.url.endsWith('.css')?'text/css':'text/html'});r.end(d)})).listen(0);
const br=await chromium.launch(),ctx=await br.newContext({viewport:name==='phone'?{width:390,height:664}:{width:1180,height:820},hasTouch:true,serviceWorkers:'block'}),pg=await ctx.newPage(),errs=[];
pg.on('pageerror',e=>errs.push(e.message));await pg.route(/googleapis/,r=>r.abort());
// iPhone and iPad: a video that starts with sound stops every other one that plays with sound (WebKit: MediaSessionManagerInterface, ConcurrentPlaybackNotPermitted). window.__fail(v): this load fails.
await pg.addInitScript(()=>{
  const P=HTMLMediaElement.prototype,play=P.play,load=P.load,d=Object.getOwnPropertyDescriptor(P,'muted'),all=new Set(),excl=v=>all.forEach(o=>{if(o!==v&&!o.paused&&!d.get.call(o))o.pause()});window.__loads=0;
  P.play=function(){all.add(this);if(!d.get.call(this))excl(this);return play.call(this)};
  Object.defineProperty(P,'muted',{get(){return d.get.call(this)},set(x){d.set.call(this,x);if(!x&&!this.paused)excl(this)}});
  P.load=function(){if(this.getAttribute('src')){window.__loads++;if(window.__fail&&window.__fail(this))this.setAttribute('src','blob:nothing')}return load.call(this)};
});
await pg.goto('http://localhost:'+srv.address().port+'/');await pg.waitForFunction('ready');
let bad=0;const ok=(v,t,x)=>{if(!v)bad++;console.log((v?'ok   ':'FAIL ')+t+(v?'':' '+JSON.stringify(x)))},wait=t=>pg.waitForTimeout(t),shot=n=>shots&&pg.screenshot({path:shots+'/'+name+'-'+n+'.png'});
const clip=path.join(here,'clip.webm'),lbl=()=>pg.evaluate(()=>$('cPlay').querySelector('.lb').textContent),on=()=>pg.evaluate(()=>pool.filter(m=>!m.el.paused).map(m=>m.id)),pick=i=>pg.evaluate(i=>{sel=layers[i];sync()},i);
const ready=()=>pg.waitForFunction(()=>pool.length&&pool.every(m=>m.still||m.bad)&&!pool.some(m=>m.wp||m.again),null,{timeout:25000}).then(()=>true,()=>false);
// --- three videos on one slide
await pg.setInputFiles('#file',[clip,clip,clip]);ok(await ready(),'three videos load');
await pick(0);await pg.click('#cPlay');await wait(500);let q=await on();ok(q.join()==='1'&&await lbl()==='Pause','the first tap on Play starts the selected video, and only that one',q);
await pick(1);ok(await lbl()==='Play','another video selected: its button says Play');await pg.click('#cPlay');await wait(500);q=await on();ok(q.join()==='2'&&await lbl()==='Pause','Play on the second one starts that one and stops the first',q);
await pg.click('#cPlay');await wait(400);q=await on();ok(!q.length&&await lbl()==='Play','one tap stops it',q);
q=await pg.evaluate(async()=>{const m=sel.m;playVid(m);await sleep(60);m.el.pause();await sleep(600);return[m.user,m.el.paused]});ok(q[0]&&!q[1],'stopped by the device right at the start: it starts again by itself',q);
q=await pg.evaluate(async()=>{const m=sel.m;await sleep(500);m.el.pause();await sleep(500);return m.user});ok(q===false&&await lbl()==='Play','stopped later: the button says Play');
// --- looking through a video, above the looks and in the group Video
await pg.evaluate(()=>{sel.look={sa:-100};ui.dd={len:true};eTab='light';openTool('edit')});await wait(900);const box=async s=>{await pg.locator(s).scrollIntoViewIfNeeded();return pg.locator(s).boundingBox()};
const drag=async(s,a,b)=>{const r=await box(s);await pg.mouse.move(r.x+r.width*a,r.y+r.height/2);await pg.mouse.down();await pg.mouse.move(r.x+r.width*(a+b)/2,r.y+r.height/2,{steps:4});await pg.mouse.move(r.x+r.width*b,r.y+r.height/2,{steps:4});await pg.mouse.up();await wait(450)};
const D=await pg.evaluate(()=>range(sel.m).d),pos=()=>pg.evaluate(()=>[sel.m.stT,sel.m.sv,range(sel.m).s,range(sel.m).e,parseFloat($(videoTab()?'filmHead':'lkHead').style.left)]);
let p0=await pos();await drag('#lkFilm',.2,.7);let p1=await pos();ok(Math.abs(p1[0]-D*.7)<.15&&p1[1]>p0[1]&&Math.abs(p1[4]-70)<3,'Light: dragging along the pictures shows that moment on the slide',[D,p0,p1]);await shot('v-look');
q=await pg.evaluate(()=>{const b=cv.getBoundingClientRect(),L=sel,x=(L.X-L.w*.3-view.x)*view.z,y=(L.Y-L.h*.3-view.y)*view.z,k=cv.width/b.width;sel=null;render();const d=cv.getContext('2d').getImageData(x*k,y*k,1,1).data;sel=L;sync();return[...d]});ok(Math.max(...q.slice(0,3))-Math.min(...q.slice(0,3))<5,'with the look on it',q);
await pg.click('#lkPlay');await wait(350);q=await pos();const left=q[4];await wait(250);q=await pos();ok((await on()).join()==='2'&&q[4]!==left,'Play above the looks, the line moves along',[left,q]);await drag('#lkFilm',.5,.3);q=await pos();ok(!(await on()).length&&Math.abs(q[0]-D*.3)<.15,'dragging stops the playing and goes there',q);
await pg.click('#eTabs [data-tab=video]');await wait(500);await drag('#film',.3,.6);q=await pos();ok(Math.abs(q[0]-D*.6)<.15&&q[2]===0&&Math.abs(q[3]-D)<.01,'Video: the same, without cutting anything',q);await shot('v-trim');
await drag('#film',.995,.6);q=await pos();ok(Math.abs(q[3]-D*.6)<.2&&q[2]===0,'the end still cuts',q);await pg.click('#tFull');
// --- many videos: only a few stay loaded, all of them work
await pg.setInputFiles('#file',Array(6).fill(clip));ok(await ready(),'nine videos load');await wait(300);
q=await pg.evaluate(()=>({n:pool.length,src:pool.filter(m=>m.el.getAttribute('src')).length,cold:pool.filter(m=>m.cold).length,size:pool.every(m=>sz(m.el)[0]>0&&range(m).d>0)}));ok(q.n===9&&q.src<=5&&q.cold>=4&&q.size,'only a few stay loaded, size and length stay known',q);
const c=await pg.evaluate(()=>layers.findIndex(L=>L.m&&L.m.cold));await pick(c);await pg.click('#cPlay');await wait(700);q=await pg.evaluate(()=>[sel.m.user,sel.m.el.paused,sel.m.el.readyState,sel.m.el.muted]);ok(q[0]&&!q[1]&&q[2]>=2&&!q[3],'a parked video plays on the first tap, with sound',q);await pg.click('#cPlay');
const c2=await pg.evaluate(()=>layers.findIndex(L=>L.m&&L.m.cold));await pick(c2);await pg.evaluate(()=>{eTab='light';if(tool!=='edit')openTool('edit');else editUI()});await drag('#lkFilm',.2,.8);await wait(500);q=await pos();ok(Math.abs(q[0]-D*.8)<.2,'and can be looked through',q);
q=await pg.evaluate(async()=>{ex.fmt='car';audioOn();const v=pool.slice(),b=await recVideo(270,338,v,.5,(x,t)=>draw(x,0,.25,false));return{size:b.blob.size,left:pool.filter(m=>m.el.getAttribute('src')).length,rec:pool.some(m=>m.rec||m.hold)}});ok(q.size>1000&&q.left<=5&&!q.rec,'exporting loads the parked ones',q);
// --- loads that fail
await pg.evaluate(()=>saveNow());q=await pg.evaluate(()=>pid);
await pg.evaluate(()=>{let n=0;window.__fail=v=>++n%2});await pg.evaluate(()=>openProject(null));await wait(200);await pg.evaluate(i=>openProject(i),q);ok(await ready()&&await pg.evaluate(()=>pool.length===9&&pool.every(m=>m.still&&!m.bad)),'when every other load fails, all videos still appear',await pg.evaluate(()=>pool.map(m=>[m.bad,!!m.still,m.tries])));
await pg.evaluate(()=>{window.__fail=v=>pool[0]&&v===pool[0].el});await pg.evaluate(()=>openProject(null));await wait(200);await pg.evaluate(i=>openProject(i),q);await ready();ok(await pg.evaluate(()=>pool[0].bad&&pool.slice(1).every(m=>m.still)),'one that never loads is marked, the others are fine');
await pg.evaluate(()=>{window.__fail=null;layers.push(layers.splice(layers.findIndex(L=>L.m===pool[0]),1)[0]);fitSlide(0);sel=null;if(!wide()&&tool)openTool(tool);sync()});await wait(400);await shot('v-bad');
const at=await pg.evaluate(()=>{const L=layers.at(-1),b=cv.getBoundingClientRect();return[b.left+(L.X-view.x)*view.z,b.top+(L.Y-view.y)*view.z]});await pg.touchscreen.tap(...at);ok(await ready()&&await pg.evaluate(()=>!pool[0].bad&&!!pool[0].still),'a tap tries it again');
// --- what versions up to 7.10 damaged: instead of the video, the whole backup it came from is stored
q=await pg.evaluate(async()=>{
  const same=async(a,b)=>{const[x,y]=await Promise.all([a,b].map(async k=>new Uint8Array(await k.arrayBuffer())));return x.length===y.length&&x.every((v,i)=>v===y[i])},m=pool[1],good=m.blob;
  const other=new Blob([new Uint8Array(5000).fill(7)]),zip=await makeZip([{name:'frameroll.json',blob:new Blob(['{}'])},{name:'media/8.webm',blob:other},{name:'media/9.webm',blob:good}]);
  const slice={size:good.size,type:good.type,slice:(a,b)=>zip.slice(a,b),arrayBuffer:()=>zip.arrayBuffer()};
  const r=await healthy({id:m.id,name:m.name,type:'video',blob:slice}),stored=(await idbGet('media:'+m.id)).blob;
  // a backup made from it: right sizes in the headers, whole backups as content
  await saveNow();const J={app:'frameroll',v:1,projects:[{id:99,data:{...projData(),pool:[1,2],layers:[1,2].map(m=>({...projData().layers[0],m}))},media:[[1,'media/1.webm'],[2,'media/2.webm']].map(([id,file])=>({id,name:'v',type:'video',mime:good.type,file}))}],templates:[]};
  const enc=new TextEncoder(),head=(n,s)=>[le([0x04034b50,4],[20,2],[2048,2],[0,2],[0,2],[0,2],[0,4],[s,4],[s,4],[n.length,2],[0,2]),n],cen=(n,s,at)=>[le([0x02014b50,4],[20,2],[20,2],[2048,2],[0,2],[0,2],[0,2],[0,4],[s,4],[s,4],[n.length,2],[0,2],[0,2],[0,2],[0,2],[0,4],[at,4]),n];
  const js=new Blob([JSON.stringify(J)]),f=[['frameroll.json',js.size,js],['media/1.webm',good.size,zip],['media/2.webm',other.size,zip]].map(([n,s,b])=>[enc.encode(n),s,b]);let at=0;const dir=[],out=[];f.forEach(([n,s,b])=>{out.push(...head(n,s),b);dir.push(...cen(n,s,at));at+=30+n.length+s});const ds=dir.reduce((t,d)=>t+d.length,0);
  const file=new File([...out,...dir,le([0x06054b50,4],[0,2],[0,2],[3,2],[3,2],[ds,4],[at,4],[0,2])],'b.zip',{type:'application/zip'}),was=pid;await openBackup(file);
  return{mended:await same(r,good),stored:await same(stored,good),opened:pid!==was,title:$('bkTitle').textContent,v:pool.length===2&&await same(pool[0].blob,good)&&await same(pool[1].blob,other)}});
ok(q.mended&&q.stored,'a damaged video is taken out of the backup that was stored in its place',q);ok(q.opened&&q.v&&/back/.test(q.title),'a backup made from damaged videos opens, with the right videos',q);
q=await pg.evaluate(async()=>{$('bkBox').hidden=true;const S=Blob.prototype.slice,o=Object.getOwnPropertyDescriptor(Blob.prototype,'size');let t;Object.defineProperty(Blob.prototype,'size',{get(){const n=o.get.call(this);return this.type==='application/zip'&&!(this instanceof File)?n+5:n},configurable:true});try{await backUp([pid]);t=$('bkTitle').textContent}finally{Object.defineProperty(Blob.prototype,'size',o)}$('bkBox').hidden=true;return t});ok(/didn’t work/.test(q),'a backup with the wrong size is never called ready',q);
ok(!errs.length,'no script errors',errs);await br.close();srv.close();console.log(bad?bad+' failed':'all passed');process.exit(bad?1:0);
