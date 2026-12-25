// Developer-only browser test: node tests/smoke.mjs   (needs Playwright with Chromium). Screenshots go to $SHOTS or /tmp/shots.
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import{createRequire}from'node:module';import{fileURLToPath}from'node:url';
const{chromium,devices}=createRequire(import.meta.url)('playwright');
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),shots=process.env.SHOTS||'/tmp/shots';fs.mkdirSync(shots,{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webmanifest':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':types[path.extname(f)]||'text/plain'});r.end(d)})}).listen(0);
await new Promise(r=>srv.on('listening',r));const url='http://localhost:'+srv.address().port+'/';
let bad=0;const ok=(c,t,x='')=>{console.log((c?'ok   ':'FAIL ')+t,c?'':JSON.stringify(x));if(!c)bad++};
const br=await chromium.launch();

async function run(name,opt){
  console.log('\n== '+name);
  const ctx=await br.newContext({...opt,serviceWorkers:'block'}),pg=await ctx.newPage(),errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.route(/googleapis/,r=>r.abort());await pg.goto(url);await pg.waitForFunction('ready');
  const cdp=await ctx.newCDPSession(pg),T=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id}))}),wait=ms=>pg.waitForTimeout(ms);
  const drag=async(a,b,{hold=0,n=8,dt=12,end=0}={})=>{await T('touchStart',[a]);await wait(hold);for(let i=1;i<=n;i++){await T('touchMove',[[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]]);await wait(dt)}await wait(end);await T('touchEnd',[]);await wait(500)};
  const tap=async p=>{await T('touchStart',[p]);await T('touchEnd',[]);await wait(400)};
  const S=()=>pg.evaluate(()=>({N,act,sel:layers.indexOf(sel),y:view.y,x:view.x,z:view.z,cw:cv.clientWidth,ch:cv.clientHeight,pool:pool.length,L:layers.map(L=>({X:L.X,Y:L.Y,w:L.w,h:L.h,m:L.m&&L.m.id,s:slideOf(L)}))}));
  const at=(x,y)=>pg.evaluate(([x,y])=>{const b=cv.getBoundingClientRect();return[b.left+(x-view.x)*view.z,b.top+(y-view.y)*view.z]},[x,y]);
  const pics=(n,seed=0)=>pg.evaluate(([n,seed])=>Promise.all([...Array(n).keys()].map(i=>new Promise(r=>{const c=document.createElement('canvas');[c.width,c.height]=[[600,800],[800,600],[700,700]][i%3];const x=c.getContext('2d');x.fillStyle='hsl('+((i*47+seed)%360)+' 65% 55%)';x.fillRect(0,0,c.width,c.height);x.fillStyle='#fff';x.font='bold 200px sans-serif';x.fillText(i+1,40,200);r(c.toDataURL('image/png').split(',')[1])}))),[n,seed]);
  const add=async(n,seed)=>{const l=await pics(n,seed);await pg.setInputFiles('#file',l.map((d,i)=>({name:i+'.png',mimeType:'image/png',buffer:Buffer.from(d,'base64')})));await wait(700)};
  const centred=s=>Math.abs(s.x+s.cw/2/s.z-(s.act*1080+540))<1&&Math.abs(s.y+s.ch/2/s.z-675)<1;

  await add(1);let s=await S();ok(s.N===1&&s.L.length===1&&s.sel===-1,'one photo lands on the slide, unselected',s);
  await pg.click('.addS');await pg.click('.addS');await pg.click('.th >> nth=0');await wait(450);
  // 1 + 2: swiping
  const m=await at(540,675);
  await drag([m[0]+100,m[1]],[m[0]-20,m[1]+60]);let t=await S();
  ok(t.act===1&&centred(t),'swipe on a photo goes to the next slide, no vertical drift',t);ok(t.L[0].X===s.L[0].X&&t.L[0].Y===s.L[0].Y,'swipe leaves the photo alone');
  await drag([m[0]-60,m[1]],[m[0]-20,m[1]],{n:3});t=await S();ok(t.act===0&&centred(t),'a short flick is enough',t);
  await drag([m[0],m[1]],[m[0],m[1]-120]);t=await S();ok(t.act===0&&centred(t),'vertical swipe is locked',t);
  await drag([m[0]+100,m[1]],[m[0]+75,m[1]],{end:200});t=await S();ok(t.act===0&&centred(t),'a tiny slow drag springs back',t);
  await tap(m);t=await S();ok(t.sel===0,'tap selects',t);
  await drag(m,[m[0]+40,m[1]+50]);t=await S();ok(t.act===0&&t.L[0].X>s.L[0].X+60&&t.L[0].Y>s.L[0].Y+60,'selected photo moves',t);
  await tap(await at(t.L[0].X,t.L[0].Y));t=await S();ok(t.sel===-1,'tap again deselects');
  await pg.click('#undo');await wait(400);
  // 3: piles
  await pg.click('.th >> nth=1');await wait(450);
  for(const n of[4,8,20]){
    await add(n,n*10);t=await S();ok(t.N===3&&t.L.slice(1).every(L=>L.s===1),n+' more stay on the current slide');
    const c=await pg.evaluate(()=>{const P=layers.filter(L=>slideOf(L)===1);return{n:P.length,free:P.filter(L=>topHit(L.X-L.w/2+45,L.Y-L.h/2+45)===L).length,inside:P.every(L=>L.X-L.w/2>=1079&&L.X+L.w/2<=2161&&L.Y-L.h/2>=0&&L.Y+L.h/2<=1350)}});
    ok(c.n===c.free&&c.inside,'every corner is reachable, '+c.n+' photos',c);await pg.screenshot({path:shots+'/'+name+'-pile'+c.n+'.png'})}
  // hold = pick up; dropping on the same pile moves
  let L=(await S()).L[5];await drag(await at(L.X-L.w/2+45,L.Y-L.h/2+45),await at(1620,900),{hold:550});t=await S();
  ok(Math.abs(t.L[5].X-1620)<12&&Math.abs(t.L[5].Y-900)<12&&t.sel===5&&t.L[5].m===L.m,'hold and drag moves a photo inside the pile',t.L[5]);
  // edge carry
  L=t.L[5];const bx=await pg.evaluate(()=>{const r=cv.getBoundingClientRect();return r.right});
  await tap(await at(200+1080,30));await pg.evaluate(()=>{sel=layers[5];sync()});
  if(bx<700){await drag(await at(L.X,L.Y),[bx-8,m[1]],{end:900});t=await S();ok(t.act===2&&t.L[5].s===2&&centred(t),'carrying to the edge scrolls to the next slide',{a:t.act,l:t.L[5]})}
  // swap still works between separate frames
  await pg.evaluate(()=>{act=2;layers=layers.filter(L=>slideOf(L)!==2);applyLayout([2]);const f=layers.filter(L=>slideOf(L)===2);f[0].m=pool[0];f[1].m=pool[1];fitSlide(2);sync()});await wait(200);
  await drag(await at(2160+280,675),await at(2160+800,675),{hold:550});t=await S();ok(t.L.at(-2).m===2&&t.L.at(-1).m===1,'hold and drop on another frame swaps',t.L.slice(-2));
  // pinch zoom keeps working, then settles
  await pg.evaluate(()=>{sel=null;sync()});await T('touchStart',[[m[0]-40,m[1]],[m[0]+40,m[1]]]);for(let i=1;i<6;i++){await T('touchMove',[[m[0]-40-i*15,m[1]],[m[0]+40+i*15,m[1]]]);await wait(15)}await T('touchEnd',[]);await wait(600);
  t=await S();ok(t.z*1080>t.cw&&t.L.length>10,'pinch zooms the view',t.z);await pg.click('#zFit');await wait(400);
  // 4: projects
  await pg.click('#projBtn');await wait(300);ok(await pg.locator('.pjOpen img').count()===1,'project list shows a cover');
  const before=await S();await pg.click('.pjNew');await wait(400);t=await S();ok(!t.L.length&&!t.pool&&t.N===1,'new project is empty',t);
  await add(3,200);await wait(200);await pg.click('#projBtn');await wait(300);ok(await pg.locator('.pjOpen img').count()===2,'two covers');
  ok((await pg.locator('#projGrid').innerText()).trim()==='','no text on the tiles');await pg.screenshot({path:shots+'/'+name+'-projects.png'});
  await pg.click('.pjOpen >> nth=1');await wait(700);t=await S();ok(t.L.length===before.L.length&&t.N===before.N&&t.pool===before.pool&&t.L.every((l,i)=>l.m===before.L[i].m),'first project comes back whole');
  await wait(900);await pg.reload();await pg.waitForFunction('ready');await wait(500);t=await S();ok(t.L.length===before.L.length&&await pg.evaluate(()=>layers.every(l=>!l.m||l.m.el.naturalWidth>0)),'reload reopens the last project with its photos');
  await pg.click('#projBtn');await wait(300);await pg.click('.pjDel >> nth=0');ok(await pg.locator('.pj').count()===2,'one tap does not delete');await pg.click('.pjDel >> nth=0');await wait(500);
  t=await S();const k=await pg.evaluate(()=>idbOp('readonly',s=>s.getAllKeys()));ok(await pg.locator('.pj').count()===1&&t.pool===3&&k.filter(x=>String(x).startsWith('media:')).length===3,'deleting the open project removes its photos and opens the other one',k);
  await pg.click('#projClose');await pg.click('#saveBtn');await pg.click('#doExp');await pg.waitForFunction('pending');ok(await pg.evaluate('pending.length')===1,'export works');
  // data from version 6
  await pg.evaluate(async()=>{ready=false;const b=pool[0].blob;await idbOp('readwrite',s=>{s.clear();s.put({id:7,name:'a',type:'image',blob:b},'media:7');s.put({N:2,act:1,st:{...ST0,bg:'#ff0000'},D:{...D0},ex:{...ex},layers:[mkP({m:7,X:540,Y:600})].map(l=>({...l,m:7})),mutes:{}},'proj')})});
  await pg.reload();await pg.waitForFunction('ready');await wait(1200);t=await S();ok(t.N===2&&t.L[0].m===7&&t.pool===1,'version 6 project is carried over',t);
  await pg.click('#projBtn');await wait(300);ok(await pg.locator('.pjOpen img').count()===1,'and gets a cover');
  ok(!errs.length,'no script errors',errs);await ctx.close();
}
await run('phone',devices['iPhone 13']);
await run('ipad',{viewport:{width:1024,height:768},hasTouch:true});
await br.close();srv.close();console.log(bad?'\n'+bad+' failed':'\nall passed');process.exit(bad?1:0);
