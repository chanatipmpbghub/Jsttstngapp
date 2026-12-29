// Developer-only browser test: node tests/smoke.mjs   (needs Playwright with Chromium). Screenshots go to $SHOTS or /tmp/shots.
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import{createRequire}from'node:module';import{fileURLToPath}from'node:url';
const{chromium,devices}=createRequire(import.meta.url)('playwright');
const root0=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),root=process.env.APP||path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),shots=process.env.SHOTS||'/tmp/shots';fs.mkdirSync(shots,{recursive:true});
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
  const S=()=>pg.evaluate(()=>({N,act,sel:layers.indexOf(sel),y:view.y,x:view.x,z:view.z,cw:cv.clientWidth,ch:cv.clientHeight-lowPad(),pool:pool.length,L:layers.map(L=>({X:L.X,Y:L.Y,w:L.w,h:L.h,m:L.m&&L.m.id,s:slideOf(L)}))}));
  const at=(x,y)=>pg.evaluate(([x,y])=>{const b=cv.getBoundingClientRect();return[b.left+(x-view.x)*view.z,b.top+(y-view.y)*view.z]},[x,y]);
  const pics=(n,seed=0)=>pg.evaluate(([n,seed])=>Promise.all([...Array(n).keys()].map(i=>new Promise(r=>{const c=document.createElement('canvas');[c.width,c.height]=[[600,800],[800,600],[700,700]][i%3];const x=c.getContext('2d');x.fillStyle='hsl('+((i*47+seed)%360)+' 65% 55%)';x.fillRect(0,0,c.width,c.height);x.fillStyle='#fff';x.font='bold 200px sans-serif';x.fillText(i+1,40,200);r(c.toDataURL('image/png').split(',')[1])}))),[n,seed]);
  const add=async(n,seed)=>{const l=await pics(n,seed);await pg.setInputFiles('#file',l.map((d,i)=>({name:i+'.png',mimeType:'image/png',buffer:Buffer.from(d,'base64')})));await wait(700)};
  const centred=s=>Math.abs(s.x+s.cw/2/s.z-(s.act*1080+540))<1&&Math.abs(s.y+s.ch/2/s.z-675)<1;

  const nm=await pg.evaluate(async()=>{const t=$('title'),m=await(await fetch('manifest.webmanifest')).json(),o={bar:t.textContent.trim(),page:document.title,home:document.querySelector('[name=apple-mobile-web-app-title]').content,m:[m.name,m.short_name],ver:document.querySelector('.ver').textContent.replace(/\s+/g,' '),old:/frameroll/i.test(document.body.innerText+document.title)};N=2;sync();o.two=[t.textContent,!!t.querySelector('svg')];N=1;sync();o.back=[t.textContent.trim(),!!t.querySelector('svg')];return o});
  ok(nm.bar==='momento'&&nm.page==='momento'&&nm.home==='momento'&&nm.m.every(n=>n==='momento')&&/^momento \d/.test(nm.ver)&&!nm.old&&/^Slide/.test(nm.two[0])&&!nm.two[1]&&nm.back[0]==='momento'&&nm.back[1],'the app is called momento everywhere',nm);
  const logo=async c=>{await pg.emulateMedia({colorScheme:c});await wait(60);return pg.evaluate(async()=>{const q=document.querySelector('#title svg');if(!q)return{};const b=q.getBoundingClientRect(),t=$('title').getBoundingClientRect(),st=getComputedStyle(q.querySelector('stop')).stopColor,h=document.querySelector('[rel=apple-touch-icon]').href,i=await createImageBitmap(await(await fetch(h)).blob()),x=mkc(180,180).getContext('2d');x.drawImage(i,0,0);const d=(u,v)=>x.getImageData(u,v,1,1).data.join();return{w:b.width,h:b.height,fits:b.left>=t.left-.5&&b.right<=t.right+.5&&b.height<=t.height+.5&&b.top>0,mark:st,word:getComputedStyle(q.querySelector('.lg-w')).stroke,size:[i.width,i.height],ground:d(3,3)}})};
  const lt=await logo('light'),dk=await logo('dark');await pg.emulateMedia({colorScheme:null});const lum=c=>(c||'0').split(',').slice(0,3).reduce((s,v)=>s+ +v,0)/3;
  ok([lt,dk].every(q=>q.fits&&q.w>90&&q.h>=14&&q.size[0]===180&&q.size[1]===180)&&lt.mark!==dk.mark&&lt.word!==dk.word&&lum(lt.ground)>235&&lum(dk.ground)<80,'logo and Home Screen icon: cream with a dark m on a light device, black with a golden m on a dark one',{lt,dk});
  await add(1);let s=await S();ok(s.N===1&&s.L.length===1&&s.sel===-1,'one photo lands on the slide, unselected',s);
  // the round + beside the last slide. On the phone it comes into view when you swipe past the end.
  const to=async i=>{await pg.evaluate(i=>{sel=null;cropMode=false;goSlide(i)},i);await wait(450)},plus=()=>pg.evaluate(()=>{const e=$('addS'),b=e.getBoundingClientRect(),c=cv.getBoundingClientRect(),k=[b.left+b.width/2,b.top+b.height/2];return{k,free:document.elementsFromPoint(...k)[0]?.closest('#addS')===e,gap:b.left-c.left-(N*U-view.x)*view.z,size:b.width,right:c.right-b.right,low:k[1]-c.top-(H()/2-view.y)*view.z,whole:b.right<=c.right&&b.left>=c.left}});
  const m0=await at(540,675),end=async()=>{await drag([m0[0]+90,m0[1]],[m0[0]-90,m0[1]],{n:5});await wait(1300)};
  await end();let p=await plus();ok(p.free&&p.whole&&Math.abs(p.gap-18)<1.5&&p.size===54&&p.right>=17&&Math.abs(p.low)<2,'a round + stands beside the only slide, in the middle of its height, with room around it',p);
  await tap(p.k);await wait(300);s=await S();ok(s.N===2&&s.act===1&&s.L.length===1&&centred(s),'it adds a slide at the end and goes there',s);
  await to(0);ok(!(await plus()).free,'it is not beside the first of two slides',await plus());
  await to(1);await end();p=await plus();await drag(p.k,[p.k[0]+140,p.k[1]],{end:200});s=await S();ok(s.N===2&&s.x<(1080+540)-s.cw/2/s.z-40,'a swipe that starts on it swipes and adds nothing',s);await end();
  p=await plus();await T('touchStart',[p.k]);await wait(420);await T('touchEnd',[]);await wait(600);s=await S();ok(s.N===3,'a slow tap works too',s);
  await pg.evaluate(()=>{sel=layers[0];sync()});await wait(80);ok(await pg.evaluate(()=>$('addS').getClientRects().length===0),'and it makes room for the handles of a selected photo');
  ok(await pg.evaluate(()=>!document.querySelector('.strip,.th')),'no row of small slides at the bottom');await to(0);s=await S();
  // 1 + 2: swiping
  const m=await at(540,675);
  const flat=s=>Math.abs(s.y+s.ch/2/s.z-675)<1,mid=s=>s.x+s.cw/2/s.z,ends=async()=>{await wait(1500);return S()};
  await drag([m[0]+100,m[1]],[m[0]-20,m[1]+60],{end:200});let t=await ends();
  ok(Math.abs(mid(t)-540-105/t.z)<12&&flat(t),'a slow swipe stays where it is let go, no vertical drift',{mid:mid(t),z:t.z});ok(t.L[0].X===s.L[0].X&&t.L[0].Y===s.L[0].Y,'swipe leaves the photo alone');
  await to(0);await drag([m[0]+60,m[1]],[m[0]-60,m[1]]);t=await ends();ok(mid(t)-540>200/t.z&&flat(t),'a flick glides on',mid(t));
  // twice: when the computer is busy, one swipe is too slow to get there
  for(let i=0;i<2;i++)await drag([m[0]+120,m[1]],[m[0]-130,m[1]],{n:5});t=await ends();ok(mid(t)>2698&&mid(t)<2700+90/t.z&&t.act===2&&(await plus()).whole,'and stops at the last slide, with the + beside it',mid(t));
  await to(1);t=await S();ok(t.act===1&&centred(t),'going to a slide centres it');ok(await pg.evaluate(()=>{const b=cv.getBoundingClientRect(),y=b.top+(U*.625-view.y)*view.z;return[24,b.width-24].every(x=>document.elementFromPoint(b.left+x,y)===cv)}),'no buttons lie over the sides of the slides');await to(0);
  await drag([m[0],m[1]],[m[0],m[1]-120]);t=await S();ok(t.act===0&&centred(t),'vertical swipe is locked',t);
  await tap(m);t=await S();ok(t.sel===0,'tap selects',t);
  await drag(m,[m[0]+40,m[1]+50]);t=await S();ok(t.act===0&&t.L[0].X>s.L[0].X+60&&t.L[0].Y>s.L[0].Y+60,'selected photo moves',t);
  await tap(await at(t.L[0].X,t.L[0].Y));t=await S();ok(t.sel===-1,'tap again deselects');
  await pg.click('#undo');await wait(400);
  // 3: piles
  await to(1);
  for(const n of[4,8,20]){
    await add(n,n*10);t=await S();ok(t.N===3&&t.L.slice(1).every(L=>L.s===1),n+' more stay on the current slide');
    const c=await pg.evaluate(()=>{const P=layers.filter(L=>slideOf(L)===1);return{n:P.length,free:P.filter(L=>topHit(L.X-L.w/2+5,L.Y-L.h/2+5)===L).length,line:P.every((L,i)=>!i||Math.abs((L.X-L.w/2-P[i-1].X+P[i-1].w/2)-(L.Y-L.h/2-P[i-1].Y+P[i-1].h/2))<1&&L.X-L.w/2>P[i-1].X-P[i-1].w/2),inside:P.every(L=>L.X-L.w/2>=1079&&L.X+L.w/2<=2161&&L.Y-L.h/2>=0&&L.Y+L.h/2<=1350)}});
    ok(c.n===c.free&&c.inside&&c.line,'one diagonal stack, every corner showing, '+c.n+' photos',c);await pg.screenshot({path:shots+'/'+name+'-pile'+c.n+'.png'})}
  // hold = pick up; dropping on the same pile moves
  let L=(await S()).L[5];await drag(await at(L.X-L.w/2+6,L.Y-L.h/2+6),await at(1620,900),{hold:550});t=await S();
  ok(Math.abs(t.L[5].X-1620)<12&&Math.abs(t.L[5].Y-900)<12&&t.sel===5&&t.L[5].m===L.m,'hold and drag moves a photo inside the pile',t.L[5]);
  // edge carry
  L=t.L[5];const bx=await pg.evaluate(()=>{const r=cv.getBoundingClientRect();return r.right});
  await tap(await at(200+1080,30));await pg.evaluate(()=>{sel=layers[5];sync()});
  if(bx<700){await drag(await at(L.X,L.Y),[bx-8,m[1]],{end:900});t=await S();ok(t.act===2&&t.L[5].s===2&&flat(t),'carrying to the edge scrolls to the next slide',{a:t.act,l:t.L[5]})}
  // swap still works between separate frames
  await pg.evaluate(()=>{act=2;layers=layers.filter(L=>slideOf(L)!==2);applyLayout([2]);const f=layers.filter(L=>slideOf(L)===2);f[0].m=pool[0];f[1].m=pool[1];fitSlide(2);sync()});await wait(200);
  await drag(await at(2160+280,675),await at(2160+800,675),{hold:550});t=await S();ok(t.L[0].m===2&&t.L[1].m===1,'hold and drop on another frame swaps',t.L.slice(0,2));
  // changing the layout leaves photos alone
  const ph=()=>pg.evaluate(()=>JSON.stringify(layers.filter(L=>L.m).map(L=>[L.m.id,L.X,L.Y,L.w,L.h])));let p0=await ph();
  await pg.evaluate(()=>{act=1;fitSlide(1);applyLayout([1]);applyLayout([2,2])});ok(await ph()===p0,'layout change keeps every photo in place');
  ok(await pg.evaluate(()=>layers.filter(L=>!L.m).length)===4,'only the last layout leaves frames');
  // adding to an empty layout stacks, does not fill; then hold and drop fills a frame
  await pg.evaluate(()=>{N=4;act=3;fitSlide(3);applyLayout([2,2])});await add(2,300);
  let q=await pg.evaluate(()=>({e:layers.filter(L=>!L.m&&slideOf(L)===3).length,p:layers.filter(L=>L.m&&slideOf(L)===3).map(L=>[L.X,L.Y,L.w,L.h]),n:layers.length}));ok(q.e===4&&q.p.length===2,'adding does not fill frames',q);
  await pg.screenshot({path:shots+'/'+name+'-layout.png'});
  await drag(await at(q.p[0][0]-q.p[0][2]/2+40,q.p[0][1]-q.p[0][3]/2+40),await at(3240+950,1200),{hold:550});
  q=await pg.evaluate(()=>({e:layers.filter(L=>!L.m&&slideOf(L)===3).length,n:layers.length,f:layers.some(L=>L.m&&L.si===3&&slideOf(L)===3)}));ok(q.e===3&&q.f,'dropping on a frame fills it',q);
  // arrange button: only on request, leftovers stay, one undo brings everything back
  await pg.evaluate(()=>{N=5;act=4;fitSlide(4);applyLayout([2])});await add(3,120);p0=await ph();
  if(name!=='ipad')await pg.click('#bar [data-t=layout]');else await pg.evaluate(()=>openTool('layout'));await wait(300);
  await pg.click('#arrange');await wait(300);
  q=await pg.evaluate(()=>{const S=layers.filter(L=>slideOf(L)===4),want=slots(4,[2]);return{n:S.length,ids:S.map(L=>L.m&&L.m.id),fit:want.every((w,j)=>S.some(L=>L.m&&L.si===j&&Math.abs(L.X-w.X)<1&&Math.abs(L.w-w.w)<1)),loose:S.filter(L=>L.si==null).length,top:S.at(-1).si==null}});
  ok(q.n===3&&new Set(q.ids).size===3&&q.fit&&q.loose===1&&q.top,'arrange fills the frames and keeps the extra photo',q);await pg.screenshot({path:shots+'/'+name+'-arrange.png'});
  await pg.evaluate(()=>applyLayout([1,1,1]));await pg.click('#arrange');await wait(200);
  ok(await pg.evaluate(()=>{const S=layers.filter(L=>slideOf(L)===4);return S.length===3&&S.every(L=>L.m&&L.si!=null)}),'then works again after another layout');
  for(let u=0;u<3;u++)await pg.click('#undo');await wait(400);ok(await ph()===p0,'undo restores');
  if(name!=='ipad')await pg.click('#bar [data-t=layout]');await wait(300);
  // Add: one tap opens the device's own menu, there is no panel
  const chooser=async f=>{const w=pg.waitForEvent('filechooser',{timeout:1500}).catch(()=>null);await f();return w},was=await pg.evaluate(()=>tool);
  let fc=await chooser(()=>pg.tap('#bar [data-t=add]'));ok(fc&&fc.isMultiple()&&await pg.evaluate(w=>tool===w&&!document.querySelector('[data-s=add]'),was),'Add opens the photo menu at once, the panel stays as it is');
  // photos dragged in from another app
  // a real browser drag (CDP), not a made-up event
  const dropIn=async(n,p,file='.png')=>{const l=await pics(n,60),files=l.map((b,i)=>{const f=path.join(shots,name+'-drop'+i+file);fs.writeFileSync(f,Buffer.from(b,'base64'));return f});
    const D=type=>cdp.send('Input.dispatchDragEvent',{type,x:p[0],y:p[1],data:{items:[],files,dragOperationsMask:1}});
    await D('dragEnter');await D('dragOver');await wait(60);await D('dragOver');await pg.evaluate(()=>{window.__mark=document.getElementById('stage').classList.contains('drop')});await D('drop');await wait(800)};
  const n0=await pg.evaluate(()=>{const n=layers.length;N=6;act=5;sel=null;fitSlide(5);sync();return n});
  await dropIn(1,await at(5400+300,400));q=await pg.evaluate(()=>{const L=layers.at(-1);return{n:layers.length,X:L.X-5400,Y:L.Y,a:L.w/L.h,m:window.__mark,off:!document.getElementById('stage').classList.contains('drop')}});
  ok(q.n===n0+1&&Math.abs(q.X-300)<4&&Math.abs(q.Y-400)<4&&Math.abs(q.a-.75)<.01&&q.m&&q.off,'one dropped photo lands under the finger',q);
  await dropIn(4,await at(5400+300,400));ok(await pg.evaluate(n=>layers.length===n+5&&layers.slice(-4).every(L=>slideOf(L)===5&&inPile(L)),n0),'several dropped photos stack on the slide');
  await dropIn(1,await at(5400+300,400),'.webp');ok(await pg.evaluate(n=>layers.length===n+6,n0),'dropping again works');
  await dropIn(1,await at(5400+300,400),'.txt');ok(await pg.evaluate(n=>layers.length===n+6,n0),'other files are refused');
  // iPad case: the page itself sees an empty drop, only the file field receives the photo
  await pg.evaluate(()=>{window.__h=e=>{Object.defineProperty(e,'dataTransfer',{value:{files:[],types:['Files']}})};window.addEventListener('drop',window.__h,true)});
  await dropIn(1,await at(5400+700,900));ok(await pg.evaluate(n=>{window.removeEventListener('drop',window.__h,true);const L=layers.at(-1);return layers.length===n+7&&Math.abs(L.X-6100)<4&&Math.abs(L.Y-900)<4},n0),'a drop the page cannot read still arrives through the file field');
  ok(await pg.evaluate(()=>getComputedStyle(document.getElementById('dropIn')).pointerEvents==='none'),'the drop field gets out of the way');
  await pg.evaluate(()=>{N=7;act=6;fitSlide(6);applyLayout([2])});await dropIn(1,await at(6480+800,600));
  ok(await pg.evaluate(()=>{const S=layers.filter(L=>slideOf(L)===6);return S.length===2&&S.some(L=>L.si===1&&L.m)&&S.some(L=>L.si===0&&!L.m)}),'dropping on an empty frame fills it');
  // resizing: the opposite side or corner stays put
  const edges=()=>pg.evaluate(()=>{const L=sel,c=Math.cos(L.rot),s=Math.sin(L.rot),p=(x,y)=>[L.X+x*L.w/2*c-y*L.h/2*s,L.Y+x*L.w/2*s+y*L.h/2*c];return{w:L.w,h:L.h,p:Object.fromEntries([-1,0,1].flatMap(x=>[-1,0,1].map(y=>[x+','+y,p(x,y)])))}});
  const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<1.5;
  for(const[rot,crop,text]of[[0,0,0],[.5,0,0],[0,1,0],[0,0,1]])for(const[sx,sy]of text?[[-1,-1],[1,1]]:[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){
    await pg.evaluate(([rot,crop,text])=>{layers=layers.filter(L=>slideOf(L)!==6);const o={X:6*U+540,Y:675,w:500,h:600,rot};const L=text?{t:'t',s:'Hello',f:'sans',size:120,color:'#111111',fx:0,fy:0,...o}:mkP({m:pool[0],cz:crop?2:1,...o});layers.push(L);sel=L;cropMode=!!crop;act=6;fitSlide(6);sync();render()},[rot,crop,text]);await wait(30);
    const a=await edges(),from=a.p[sx+','+sy],u=[from[0]-(6*1080+540),from[1]-675],g=Math.hypot(...u),to=[from[0]+u[0]/g*90,from[1]+u[1]/g*90];
    const pic0=await pg.evaluate(()=>{const r=mrect(sel);return r&&[sel.X+sel.cx*r.mx,sel.Y+sel.cy*r.my,r.dw]});
    await T('touchStart',[await at(...from)]);for(let i=1;i<5;i++)await T('touchMove',[await at(from[0]+(to[0]-from[0])*i/4,from[1]+(to[1]-from[1])*i/4)]);await T('touchEnd',[]);await wait(40);
    const b=await edges(),pic1=await pg.evaluate(()=>{const r=mrect(sel);return r&&[sel.X+sel.cx*r.mx,sel.Y+sel.cy*r.my,r.dw]});
    const fixed=near(a.p[-sx+','+-sy],b.p[-sx+','+-sy]),grew=(!sx||b.w>a.w+30)&&(!sy||b.h>a.h+30)&&(sx||b.w===a.w)&&(sy||b.h===a.h),still=!crop||near(pic0,pic1)&&Math.abs(pic0[2]-pic1[2])<1.5;
    if(!(fixed&&grew&&still))ok(false,'resize '+[sx,sy,rot,crop,text],{a,b,pic0,pic1})}
  ok(true,'resizing pulls one side only (checked every handle, rotated, cropping, text)');
  await pg.evaluate(()=>{layers=layers.filter(L=>slideOf(L)!==6);const L=mkP({m:pool[1],X:6*U+540,Y:675,w:600,h:700});layers.push(L);sel=L;cropMode=false;sync()});await wait(100);await pg.screenshot({path:shots+'/'+name+'-handles.png'});
  await pg.evaluate(()=>{sel=null;cropMode=false;sync()});
  // snapping to a neighbour
  const two=(o,snap=1)=>pg.evaluate(([o,snap])=>{st.snap=snap;multi=null;layers=layers.filter(L=>slideOf(L)!==6);layers.push(mkP({m:pool[0],X:6*U+250,Y:400,w:300,h:500}));const L=mkP({m:pool[1],...o,X:6*U+o.X});layers.push(L);sel=L;cropMode=false;act=6;fitSlide(6);sync();render();return K()},[o,snap]);
  const last=()=>pg.evaluate(()=>{const L=layers.at(-1);return{w:L.w,h:L.h,X:L.X-6*U,top:L.Y-L.h/2,bot:L.Y+L.h/2}});
  const pull=async(x,y,X,Y,shot)=>{const a=await at(6480+x,y),b=await at(6480+X,Y);await T('touchStart',[a]);for(let i=1;i<=6;i++)await T('touchMove',[[a[0]+(b[0]-a[0])*i/6,a[1]+(b[1]-a[1])*i/6]]);await wait(40);const g=await pg.evaluate(()=>guides.map(g=>g.L?'size':'line'));if(shot)await pg.screenshot({path:shot});await T('touchEnd',[]);await wait(40);return g};
  let kk=await two({X:700,Y:300,w:300,h:300}),gd=await pull(700,450,700,650+4*kk,shots+'/'+name+'-snap.png');let z=await last();
  ok(Math.abs(z.bot-650)<.01&&Math.abs(z.h-500)<.01&&Math.abs(z.top-150)<.01&&gd.includes('size'),'pulling the bottom catches at the neighbour, same height',{z,gd});
  await two({X:700,Y:700,w:300,h:300});gd=await pull(700,850,700,1050-4*kk);z=await last();ok(Math.abs(z.h-500)<.01&&gd.includes('size'),'same height also when not level',{z,gd});
  await two({X:700,Y:700,w:200,h:300});await pull(800,850,800+100-3*kk,850+150-3*kk);z=await last();ok(Math.abs(z.w-300)<.01&&Math.abs(z.h-450)<.01,'a corner catches the same width and keeps the shape',z);
  await two({X:700,Y:300,w:300,h:300});await pull(700,450,700,650+16*kk);z=await last();ok(Math.abs(z.bot-650-16*kk)<2,'and lets go again a little further',z);
  await two({X:700,Y:300,w:300,h:300},0);await pull(700,450,700,650+4*kk);z=await last();ok(Math.abs(z.bot-650-4*kk)<2,'no snapping when it is off',z);
  await two({X:700,Y:500,w:300,h:300});await pull(700,500,700+30,300+3*kk);z=await last();ok(Math.abs(z.top-150)<.01,'moving lines up with the neighbour’s top',z);
  // photo looks
  await two({X:700,Y:500,w:400,h:400});await pg.click('#cTune');await pg.click('[data-dd=pre]>.ddh');await wait(500);
  const rgb=(q=1)=>pg.evaluate(q=>{fine=q>1;const c=mkc(U*q,H()*q),x=c.getContext('2d');draw(x,6*U,q,false);fine=false;const p=x.getImageData((sel.X-6*U+120)*q,(sel.Y+120)*q,1,1).data;return[...p].slice(0,3)},q),slide=(k,v)=>pg.evaluate(([k,v])=>{const i=document.querySelector('.ls input.k-'+k);i.dispatchEvent(new PointerEvent('pointerdown'));i.value=v;i.oninput();i.onchange()},[k,v]);
  const c0_=await rgb();await slide('ex',1);const c1_=await rgb(),c2_=await rgb(2);ok(c1_[0]>c0_[0]+15&&c1_.every((v,i)=>Math.abs(v-c2_[i])<4),'exposure brightens, the same on screen and in the export',{c0_,c1_,c2_});
  await pg.click('#undo');ok((await rgb()).join()===c0_.join(),'undo takes a look back, the photo stays selected');
  await pg.click('.lp:has-text("B & W") >> nth=0');let bw=await rgb();ok(Math.max(...bw)-Math.min(...bw)<4,'ready-made look (black and white)',bw);await wait(100);await pg.screenshot({path:shots+'/'+name+'-look.png'});
  const hb=await pg.locator('#lBefore').boundingBox();await T('touchStart',[[hb.x+20,hb.y+15]]);const held=await pg.evaluate('before');await T('touchEnd',[]);ok(held&&!await pg.evaluate('before'),'hold shows the original');
  await slide('ex',.5);await pg.click('#lSave');await wait(100);ok(await pg.evaluate(()=>document.querySelectorAll('.lp').length===LP.length+1),'own look saved');await pg.evaluate(()=>{lookSet({sd:60,tr:50})});bw=await rgb();ok(bw.every(v=>v>100),'transparency lets the background through',bw);
  await pg.click('#lReset');ok((await rgb()).join()===c0_.join(),'reset gives the original back');
  await pg.evaluate(()=>{multi=layers.slice(-2).map(tagged);sync()});await slide('sa',-100);ok(await pg.evaluate(()=>layers.slice(-2).every(L=>L.look&&L.look.sa===-100)),'several photos at once');
  await pg.evaluate(()=>{multi=null;sel=null;if(wide())openTool('layout');else if(tool)openTool(tool);sync()});await wait(300);
  // pinch: a slight twist stays straight, the size catches the neighbour
  const pinchBy=async(X,Y,r,tw=0)=>{const c=await at(6480+X,Y),d=40,p=(q,a)=>[[c[0]-Math.cos(a)*d*q,c[1]-Math.sin(a)*d*q],[c[0]+Math.cos(a)*d*q,c[1]+Math.sin(a)*d*q]];await T('touchStart',p(1,.3));for(let i=1;i<=6;i++)await T('touchMove',p(1+(r-1)*i/6,.3+tw*i/6));await wait(40);const g=await pg.evaluate(()=>guides.length);await T('touchEnd',[]);await wait(500);return g};
  kk=await two({X:700,Y:760,w:320,h:320});let gn=await pinchBy(700,760,(500-6*kk)/320,.08);z=await last();let rot=await pg.evaluate(()=>layers.at(-1).rot);ok(Math.abs(z.h-500)<.01&&rot===0&&gn>0,'pinch catches the same height and stays straight',{z,rot,gn});
  await two({X:700,Y:760,w:320,h:320});await pinchBy(700,760,1.2,.6);rot=await pg.evaluate(()=>layers.at(-1).rot);ok(rot>.3&&rot<.6,'a real twist still turns it',rot);
  // the middle between two slides
  const between=()=>pg.evaluate(()=>{view.x=6*U-cv.clientWidth/2/view.z;view.auto=false;dirty=true}).then(()=>wait(80));   // away from the edge of the screen, where carrying a photo scrolls on
  await two({X:200,Y:900,w:300,h:300});await between();await pull(200,900,3*kk,900);z=await last();ok(Math.abs(z.X)<.01,'dragging catches the middle between two slides',z);
  await two({X:300,Y:900,w:300,h:300});await between();await pg.evaluate(()=>{sel=null;sync()});await drag(await at(6480+300,900),await at(6480+3*kk,900),{hold:550});z=await last();ok(Math.abs(z.X)<.01,'also when it was picked up by holding',z);
  // several at once
  const fresh=()=>pg.evaluate(()=>{multi=null;sel=null;layers=layers.filter(L=>slideOf(L)!==6);for(const[x,y,w,h]of[[200,300,260,300],[560,360,200,240],[860,320,240,300]])layers.push(mkP({m:pool[1],X:6*U+x,Y:y,w,h}));act=6;fitSlide(6);sync()});
  const G=()=>pg.evaluate(()=>({n:multi&&multi.length,act,L:layers.filter(L=>L.t==='p').slice(-3).map(L=>({X:L.X-6*U,Y:L.Y,w:L.w,h:L.h}))})),P6=(x,y)=>at(6480+x,y);
  await fresh();await wait(50);await pg.click('#cSel');await tap(await P6(200,300));await tap(await P6(560,360));let g=await G();ok(g.n===2,'tapping picks photos',g);
  await tap(await P6(560,360));g=await G();ok(g.n===1,'tapping again lets go');await tap(await P6(560,360));
  await drag(await P6(200,300),await P6(260,700));g=await G();ok(Math.abs(g.L[0].Y-700)<30&&Math.abs(g.L[1].Y-g.L[0].Y-60)<1&&g.L[2].Y===320,'picked photos move together, the rest stays',g);
  await pg.click('#undo');await wait(100);g=await G();ok(g.n===2&&g.L[0].Y===300,'undo keeps the selection',g);
  await pg.click('#mAll');g=await G();ok(g.n===3,'All picks the slide');await pg.screenshot({path:shots+'/'+name+'-multi.png'});
  await drag(await P6(980,480),await P6(980-250,480-90),{end:120});g=await G();ok(g.L[0].w<240&&Math.abs(g.L[0].X-g.L[0].w/2-70)<1.5&&Math.abs(g.L[0].Y-g.L[0].h/2-150)<1.5,'group corner resizes, opposite corner stays',g);await pg.click('#undo');
  await pg.click('#mSame');g=await G();ok(g.L.every(L=>L.w===g.L[0].w&&L.h===g.L[0].h),'same size',g);
  await pg.click('#mSpace');g=await G();ok(Math.abs((g.L[1].X-g.L[0].X)-(g.L[2].X-g.L[1].X))<1,'even gaps',g);
  const c0=await pg.evaluate(()=>layers.length);await pg.click('#mCopy');ok(await pg.evaluate(n=>layers.length===n+3&&multi.length===3,c0),'copy');await pg.click('#mDel');ok(await pg.evaluate(n=>layers.length===n&&!multi.length,c0),'delete');
  await drag(await P6(540,1000),await P6(700,1000),{hold:550});g=await G();ok(g.n===0,'swiping still slides while selecting');await pg.click('#mDone');ok((await G()).n===null,'Done ends it');
  await pg.evaluate(()=>{sel=layers.at(-1);sync()});await pg.click('#cSel');ok((await G()).n===1,'Select starts with the photo that was selected');await pg.click('#mDone');
  // templates
  await fresh();await pg.evaluate(()=>{layers.push({t:'t',s:'Title',f:'sans',X:6*U+540,Y:900,w:300,h:150,rot:0,fx:0,fy:0,size:100,color:'#111111'});layers.at(-2).bw=20;layers.at(-2).rot=.2;st.bg='#ffe0a0';if(tool!=='layout')openTool('layout');sync()});
  await pg.click('#tNew');await pg.click('#tSave2');await pg.waitForSelector('.tplUse');await wait(200);await pg.screenshot({path:shots+'/'+name+'-tpl.png'});
  await pg.evaluate(()=>{st.bg='#ffffff';act=1;fitSlide(1);sync()});const o0=await pg.evaluate(()=>({N,l:layers.map(L=>[L.X>2*U?L.X+U:L.X,L.Y,L.w])}));
  await pg.click('.tplUse');await wait(500);
  let r=await pg.evaluate(o=>{const on=layers.filter(L=>slideOf(L)===2),c=mkc(U,H()),x=c.getContext('2d');draw(x,2*U,1,false);return{N,act,p:on.filter(L=>L.t==='p'&&!L.m).length,t:on.filter(L=>L.t==='t').map(L=>L.s),same:JSON.stringify(layers.slice(0,o.l.length).map(L=>[L.X,L.Y,L.w]))===JSON.stringify(o.l),px:[...x.getImageData(5,5,1,1).data],bg:st.bg}},o0);
  ok(r.N===o0.N+1&&r.act===2&&r.p===3&&r.t[0]==='Title'&&r.same&&r.px[2]===160&&r.bg==='#ffffff','template adds one slide with frames, text and its background; other slides are untouched',r);
  await add(3,10);await pg.evaluate(()=>{if(tool!=='layout')openTool('layout')});await pg.click('#arrange');await wait(200);
  ok(await pg.evaluate(()=>{const f=layers.filter(L=>slideOf(L)===2&&L.t==='p');return f.length===3&&f.every(L=>L.m)&&f.some(L=>L.bw===20&&L.rot===.2)}),'arranging fills it and keeps border and angle');
  await pg.evaluate(()=>{act=0;sync()});await pg.click('#tNew');await pg.click('.tSl >> nth=2');await pg.click('.tSl >> nth=3');await pg.screenshot({path:shots+'/'+name+'-tpick.png'});await pg.click('.tSl >> nth=0');await pg.click('#tSave2');await wait(500);
  r=await pg.evaluate(async()=>{const k=(await idbOp('readonly',s=>s.getAllKeys())).filter(k=>String(k).startsWith('t:')).sort().pop(),T=await idbGet(k),n=i=>layers.filter(L=>L.t==='p'&&slideOf(L)===i).length;return{N:T.N,a:T.layers.filter(L=>L.t==='p'&&L.X<U).length===n(2),b:T.layers.filter(L=>L.t==='p'&&L.X>=U).length===n(3),c:document.querySelectorAll('.tplUse').length}});
  ok(r.N===2&&r.a&&r.b&&r.c===2,'chosen slides become a template',r);
  await pg.click('.tpl .pjDel >> nth=0');await pg.click('.tpl .pjDel >> nth=0');await wait(300);ok(await pg.locator('.tplUse').count()===1,'template deleted after two taps');
  await pg.evaluate(()=>{if(wide())openTool('layout');else if(tool)openTool(tool)});await pg.evaluate(()=>{fitSlide(curSlide());sync()});await wait(300);
  // pinch zoom keeps working, then settles
  await pg.evaluate(()=>{sel=null;sync()});await T('touchStart',[[m[0]-40,m[1]],[m[0]+40,m[1]]]);for(let i=1;i<6;i++){await T('touchMove',[[m[0]-40-i*15,m[1]],[m[0]+40+i*15,m[1]]]);await wait(15)}await T('touchEnd',[]);await wait(600);
  t=await S();ok(t.z*1080>t.cw&&t.L.length>10,'pinch zooms the view',t.z);await pg.click('#zFit');await wait(400);
  // 4: projects
  await pg.click('#projBtn');await wait(300);ok(await pg.locator('.pjOpen img').count()===1,'project list shows a cover');
  const before=await S();await pg.click('.pjNew');await wait(400);t=await S();ok(!t.L.length&&!t.pool&&t.N===1,'new project is empty',t);
  r=await pg.evaluate(async()=>{const k=(await idbOp('readonly',s=>s.getAllKeys())).find(k=>String(k).startsWith('t:')),T=await idbGet(k);useTemplate({...T,h:1080,ra:1,rb:1});const o={N,h:H(),n:layers.filter(L=>L.t==='p').length,want:T.layers.filter(L=>L.t==='p').length,TN:T.N};
    setRatio(4,5);useTemplate({...T,h:1080,ra:1,rb:1});o.N2=N;o.h2=H();o.in=layers.filter(L=>L.t==='p').every(L=>L.Y>0&&L.Y<H());layers=[];N=1;act=0;hist=[];fitSlide(0);sync();return o});
  ok(r.N===r.TN&&r.h===1080&&r.n===r.want&&r.N2===2*r.TN&&r.h2===1350&&r.in,'a blank project takes the template ratio, another ratio is adapted',r);
  await add(3,200);await wait(200);await pg.click('#projBtn');await wait(300);ok(await pg.locator('.pjOpen img').count()===2,'two covers');
  ok((await pg.locator('#projGrid').innerText()).trim()==='','no text on the tiles');
  const vs=await pg.evaluate(()=>[...document.querySelectorAll('.ver')].map(e=>{const g=e.querySelector('svg'),n=g&&g.nextElementSibling;if(!n)return{};const a=g.getBoundingClientRect(),b=n.getBoundingClientRect(),q=e.getBoundingClientRect(),ids=[...g.querySelectorAll('[id]')].map(x=>x.id);
    return{on:!!e.closest('#projects'),n:n.textContent,want:APP_VERSION,w:a.width,h:a.height,gap:b.left-a.right,mid:Math.abs((a.top+a.bottom-b.top-b.bottom)/2),low:innerHeight-q.bottom,seen:!!a.width&&g.contains(document.elementFromPoint(a.left+a.width*.02,a.top+a.height*.6))||e.contains(document.elementFromPoint(b.left+3,b.top+b.height/2)),one:ids.length===2&&ids.every(i=>document.querySelectorAll('#'+i).length===1),mark:getComputedStyle(g.querySelector('stop')).stopColor}})),vp=vs.find(q=>q.on);
  ok(vs.length===2&&vs.every(q=>q.n===q.want&&q.one)&&vp&&vp.w>60&&vp.h<=18&&vp.gap>4&&vp.gap<16&&vp.mid<2&&vp.low>=0&&vp.low<4&&vp.seen&&vp.mark!=='rgb(0, 0, 0)','the version, with the small logo in front of it, is at the bottom of the projects and in Canvas',vs);await pg.screenshot({path:shots+'/'+name+'-projects.png'});
  await pg.click('.pjOpen >> nth=1');await wait(700);t=await S();ok(t.L.length===before.L.length&&t.N===before.N&&t.pool===before.pool&&t.L.every((l,i)=>(l.m??null)===(before.L[i].m??null)&&Math.abs(l.X-before.L[i].X)<1),'first project comes back whole');
  await wait(900);await pg.reload();await pg.waitForFunction('ready');await wait(500);t=await S();ok(t.L.length===before.L.length&&await pg.evaluate(()=>layers.every(l=>!l.m||l.m.el.naturalWidth>0)),'reload reopens the last project with its photos',await pg.evaluate(n=>({have:layers.length,want:n,m:layers.filter(l=>l.m&&!l.m.el.naturalWidth).map(l=>[l.m.id,l.m.name,l.m.type,l.m.bad,l.m.blob.size])}),before.L.length));
  await pg.click('#projBtn');await wait(300);await pg.click('#projGrid .pjDel >> nth=0');ok(await pg.locator('.pj').count()===2,'one tap does not delete');await pg.click('#projGrid .pjDel >> nth=0');await wait(500);
  t=await S();const k=await pg.evaluate(()=>idbOp('readonly',s=>s.getAllKeys()));ok(await pg.locator('.pj').count()===1&&t.pool===3&&k.filter(x=>String(x).startsWith('media:')).length===3,'deleting the open project removes its photos and opens the other one',k);
  await pg.click('#projClose');await pg.click('#saveBtn');await wait(300);
  // where to is asked at once: one tap makes the files and opens Apple's sheet. Up to 7.30 it took Export first, then a second button further down
  let sv=await pg.evaluate(()=>['doShare','doDl'].map(i=>{const e=$(i),r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return[e.textContent,r.height>40&&!!h&&e.contains(h)]}));
  ok(sv.length===2&&sv.every(v=>v[1])&&/Photos/.test(sv[0][0])&&/Files/.test(sv[1][0])&&await pg.locator('#doExp').count()===0,'Export shows Save to Photos and Save to Files at once, without scrolling',sv);sv=await pg.evaluate(()=>{const y=i=>$(i).getBoundingClientRect(),S=$('sheet');S.scrollTop=1e5;const r=[y('xt').bottom<=y('doShare').top+1,y('doShare').bottom<=y('bkExp').top+1,y('bkExp').bottom<=S.getBoundingClientRect().bottom+1];S.scrollTop=0;return r});ok(sv.every(Boolean),'the save buttons come after Image type and before Project',sv);await pg.screenshot({path:shots+'/'+name+'-export.png'});
  await pg.evaluate(()=>{window.shared=[];window.late=false;navigator.canShare=()=>true;navigator.share=async d=>{if(late||!navigator.userActivation.isActive)throw new DOMException('no tap','NotAllowedError');shared.push(d.files)}});
  await pg.click('#doShare');await pg.waitForFunction('shared.length',null,{timeout:5000}).catch(()=>{});
  sv=await pg.evaluate(()=>shared.map(f=>f.map(f=>[f.name,f.type,f.size>1000])));ok(sv.length===1&&sv[0].length===1&&sv[0][0][1]==='image/png'&&sv[0][0][2],'one tap is enough to hand the picture to the share sheet',sv);
  await pg.click('#doShare');await wait(400);ok(await pg.evaluate(()=>shared.length===2&&shared[1][0].size===shared[0][0].size),'a second tap offers it again');
  sv=await pg.evaluate(()=>{const n=layers[0].X;window.was=pending;layers[0].X=n+200;sync();return pending});await pg.click('#doShare');await pg.waitForFunction('shared.length>2&&!busy',null,{timeout:5000}).catch(()=>{});
  ok(!sv&&await pg.evaluate(()=>shared.length===3&&pending&&pending!==was),'after a change the picture is made anew, never an old one');await pg.evaluate(()=>{layers[0].X-=200;sync()});
  // Safari opens the sheet only within 5 seconds after a tap. Something that takes longer, like a video, needs a second one
  let dls=0;pg.on('download',()=>dls++);await pg.evaluate(()=>{shared=[];late=true});await pg.click('#doShare');await pg.waitForFunction('pending&&!busy',null,{timeout:8000}).catch(()=>{});await wait(300);
  sv=[await pg.isVisible('#exGo'),await pg.innerText('#exTitle').catch(()=>''),dls];ok(sv[0]&&/ready/i.test(sv[1])&&!dls,'if it took too long, the app asks for one more tap',sv);
  await pg.click('#exNo');sv=[await pg.isVisible('#exBox'),await pg.isVisible('#xReady')];ok(!sv[0]&&sv[1],'closed, the panel still says that the files are ready',sv);await pg.evaluate(()=>{late=false});await pg.click('#doShare');await wait(300);ok(await pg.evaluate(()=>shared.length)===1,'and that tap saves without making it again');
  const [dl0]=await Promise.all([pg.waitForEvent('download',{timeout:8000}).catch(()=>null),pg.click('#doDl')]);ok(dl0&&/^slide-01\.png$/.test(dl0.suggestedFilename())&&await pg.evaluate(()=>shared.length)===1,'Save to Files saves the file directly',dl0&&dl0.suggestedFilename());
  await pg.evaluate(()=>{delete navigator.share;delete navigator.canShare});ok(await pg.evaluate('pending.length')===1,'export works');
  // a choice of sizes: the width of a slide in pixels, for pictures and videos
  let xq=await pg.evaluate(()=>[...$('xq').children].map(b=>b.dataset.v));ok(xq.join()==='1080,1440,2160,3240','export offers 1080, 1440, 2160 and 3240',xq);
  const px=async()=>{await pg.click('#doShare');await pg.waitForFunction('pending',null,{timeout:20000});return pg.evaluate(async()=>{const b=pending[0].blob;if(b.type.startsWith('image')){const i=await createImageBitmap(b);return[i.width,i.height]}const v=document.createElement('video');v.src=URL.createObjectURL(b);await new Promise(r=>v.onloadedmetadata=r);return[v.videoWidth,v.videoHeight]})};
  await pg.evaluate(()=>{ex.fmt='car';ex.scope='one';pending=null;sync()});for(const w of['1440','3240']){await pg.click('#xq [data-v="'+w+'"]');xq=await px();const h=await pg.evaluate(w=>Math.round(H()*w/1080),+w);ok(xq[0]===+w&&Math.abs(xq[1]-h)<2,'a slide of '+w+' pixels',xq);ok((await pg.innerText('#xsum')).includes(w+' ×'),'the text says so',await pg.innerText('#xsum'))}
  await pg.evaluate(()=>{ex.fmt='long';sync()});xq=await px();ok(xq[0]*xq[1]<=8192*8192&&xq[0]>1080,'a long image stays within what a device can make',xq);await pg.evaluate(()=>{ex.fmt='car';sync()});await pg.click('#xq [data-v="1080"]');
  // video, with a browser that like iOS loads nothing until play()
  const vb=await pg.evaluate(async()=>{const c=document.createElement('canvas');c.width=320;c.height=240;const x=c.getContext('2d'),r=new MediaRecorder(c.captureStream(30),{mimeType:'video/webm'}),d=[];r.ondataavailable=e=>d.push(e.data);r.start();
    for(let i=0;i<30;i++){x.fillStyle='#e01010';x.fillRect(0,0,320,240);await new Promise(q=>setTimeout(q,33))}
    await new Promise(q=>{r.onstop=q;r.stop()});const a=new Uint8Array(await new Blob(d).arrayBuffer());let s='';a.forEach(b=>s+=String.fromCharCode(b));return btoa(s)});
  const red=()=>pg.evaluate(()=>{const L=layers.at(-1),c=mkc(U,H()),x=c.getContext('2d');draw(x,slideOf(L)*U,1,false);const p=x.getImageData(L.X-slideOf(L)*U,L.Y,1,1).data;return L.m.type==='video'&&p[0]>180&&p[1]<70&&p[2]<70});
  const lazy=()=>{const P=HTMLMediaElement.prototype,V=HTMLVideoElement.prototype,o=P.play;window.__no=true;   // no size and no picture before a permitted play()
    for(const[p,k]of[[P,'readyState'],[V,'videoWidth'],[V,'videoHeight']]){const g=Object.getOwnPropertyDescriptor(p,k).get;Object.defineProperty(p,k,{get(){return this.__pl?g.call(this):0}})}
    P.play=function(){if(window.__no)return Promise.reject(new Error('NotAllowed'));this.__pl=true;return o.call(this)}};
  const vid={name:'v.webm',mimeType:'video/webm',buffer:Buffer.from(vb,'base64')};
  await pg.evaluate(lazy);await pg.setInputFiles('#file',vid);await wait(800);ok(!await red(),'(blocked video shows the loading box)');await pg.screenshot({path:shots+'/'+name+'-vwait.png'});
  await pg.evaluate(()=>{window.__no=false});await tap(await at(20,1340));await wait(1200);ok(await red(),'blocked video appears after a tap');
  await pg.setInputFiles('#file',vid);await wait(1500);ok(await red(),'video picture shows');ok(await pg.evaluate(()=>pool.filter(m=>m.type==='video').every(m=>m.el.paused)),'videos stay paused');
  await wait(900);await pg.reload();await pg.waitForFunction('ready');await wait(1500);ok(await red(),'video picture shows after reopening');
  await pg.evaluate(()=>{ex.fmt='car';ex.scope='one';sync();if(tool!=='export')openTool('export')});await pg.click('#doShare');await pg.waitForFunction('pending',null,{timeout:15000});
  ok(await pg.evaluate(()=>pending[0].blob.type.startsWith('video')&&pending[0].blob.size>1000),'video slide exports as video');
  await pg.click('#xq [data-v="1440"]');xq=await px();ok(xq[0]===1440,'videos come in the chosen size too',xq);await pg.click('#xq [data-v="3240"]');ok((await pg.innerText('#xsum')).includes('2160 px'),'but at most 2160 wide',await pg.innerText('#xsum'));
  await wait(200);ok(await pg.evaluate(async()=>(await idbGet('ui')).px)===3240,'the size is remembered');await pg.click('#xq [data-v="1080"]');
  // trimming and sound: tests/clip.webm changes colour and tone every second (red 300 Hz, green 500, blue 700, yellow 900, magenta 1100, cyan 1300)
  await pg.evaluate(()=>{if(tool)openTool(tool);N=1;layers=[];act=0;sel=null;fitSlide(0);sync()});
  await pg.setInputFiles('#file',path.join(root0,'tests/clip.webm'));await wait(1500);await pg.evaluate(()=>{sel=layers[0];sync()});await wait(100);
  await pg.click('#cPlay');await wait(400);let v=await pg.evaluate(()=>({p:!sel.m.el.paused,mu:sel.m.el.muted}));ok(v.p&&!v.mu,'plays with sound',v);
  await pg.click('#cTune');await pg.click('[data-dd=sound]>.ddh');await pg.click('#sMute');v=await pg.evaluate(()=>[sel.m.el.muted,sel.m.mute]);ok(v[0]&&v[1],'mute button',v);await pg.click('#sMute');await pg.click('#cPlay');
  await wait(1800);await pg.click('#tPre button >> nth=0');await wait(300);const V=()=>pg.evaluate(()=>{const r=range(sel.m);return{s:r.s,e:r.e,d:r.d,t:sel.m.el.currentTime}});
  v=await V();ok(Math.abs(v.e-v.s-3)<.01&&v.d>5.5,'length preset',v);
  await pg.locator('#film').scrollIntoViewIfNeeded();const fb=await pg.locator('#film').boundingBox();await drag([fb.x+fb.width*.25,fb.y+20],[fb.x+fb.width*.7,fb.y+20]);await wait(300);v=await V();ok(v.s===0&&Math.abs(v.t-4.2)<.2&&Math.abs(v.e-v.s-3)<.01,'dragging along the film looks through the video, the cut stays',v);await pg.evaluate(()=>setTrim(sel.m,2,3));await wait(200);v=await V();
  await pg.evaluate(()=>{$('tStart').value=2;$('tStart').oninput({target:$('tStart')})});for(let i=0;i<12;i++)await pg.click('#tLenA');await wait(300);v=await V();ok(Math.abs(v.s-2)<.01&&Math.abs(v.e-v.s-1.8)<.01,'fine steps',v);
  await pg.screenshot({path:shots+'/'+name+'-trim.png'});
  await pg.click('#tSave');await pg.click('#tFull');ok(await pg.evaluate(()=>!sel.m.len&&lens.length===1),'own preset saved, full video again');await pg.click('#tPre button >> nth=0');await pg.evaluate(()=>{$('tStart').value=2;$('tStart').oninput({target:$('tStart')})});
  await pg.click('#tPlay');const seen=[];for(let i=0;i<14;i++){await wait(180);seen.push((await V()).t)}ok(Math.min(...seen)>1.8&&Math.max(...seen)<4&&seen.some((x,i)=>i&&x<seen[i-1]),'plays only that part, in a loop',seen);await pg.click('#tPlay');await wait(300);
  const col=()=>pg.evaluate(()=>{const c=mkc(U,H()),x=c.getContext('2d');draw(x,0,1,false);return[...x.getImageData(sel.X,sel.Y,1,1).data].slice(0,3)});
  await pg.evaluate(()=>{$('tStart').value=2;$('tStart').oninput({target:$('tStart')})});await wait(400);v=await col();ok(v[2]>150&&v[0]<90&&v[1]<90,'the slide shows the first picture of that part',v);
  await wait(900);await pg.reload();await pg.waitForFunction('ready');await wait(1500);await pg.evaluate(()=>{sel=layers[0];sync()});v=await V();ok(Math.abs(v.s-2)<.01&&Math.abs(v.e-v.s-1.8)<.01&&await pg.evaluate(()=>lens.length)===1,'trim and preset are still there after reopening',v);
  await pg.evaluate(()=>{ex.fmt='car';ex.scope='one';pending=null;openTool('export')});await pg.click('#doShare');await pg.waitForFunction('pending',null,{timeout:15000});
  v=await pg.evaluate(async()=>{const a=new OfflineAudioContext(1,48000,48000),b=await a.decodeAudioData(await pending[0].blob.arrayBuffer()),d=b.getChannelData(0),R=b.sampleRate;
    const hz=t=>{let n=0,e=0;const i0=Math.floor(t*R),i1=Math.min(d.length,i0+R*.4|0);for(let i=i0+1;i<i1;i++){if(d[i-1]<0&&d[i]>=0)n++;e+=d[i]*d[i]}return[Math.round(n/((i1-i0)/R)),+Math.sqrt(e/(i1-i0)).toFixed(3)]};return{len:b.duration,a:hz(.35),b:hz(1.25)}});
  ok(Math.abs(v.len-1.8)<.35&&Math.abs(v.a[0]-700)<40&&Math.abs(v.b[0]-900)<40&&v.a[1]>.02,'export has the right length and the right sound',v);
  const loud=(f=.5,t=1)=>pg.evaluate(async([f,t])=>{const b=await new OfflineAudioContext(1,48000,48000).decodeAudioData(await pending[0].blob.arrayBuffer()),d=b.getChannelData(0);let e=0;const a=b.sampleRate*f|0,z=b.sampleRate*t|0;for(let i=a;i<z;i++)e+=d[i]*d[i];return Math.sqrt(e/(z-a))},[f,t]),l1=await loud();
  await pg.evaluate(()=>{sel=layers[0];sel.m.vol=.3;pending=null;sync()});await pg.click('#doShare');await pg.waitForFunction('pending',null,{timeout:15000});v=await loud();ok(Math.abs(v/l1-.3)<.06,'the export has the chosen sound level',v/l1);
  await pg.evaluate(()=>{sel=layers[0];sel.m.vol=1;newRate(sel.m,2);pending=null;sync()});const want=await pg.evaluate(()=>slideLen([sel.m]));await pg.click('#doShare');await pg.waitForFunction('pending',null,{timeout:15000});
  v=await pg.evaluate(async()=>(await new OfflineAudioContext(1,48000,48000).decodeAudioData(await pending[0].blob.arrayBuffer())).duration);ok(Math.abs(v-want)<.35&&await loud(.2,.6)>l1*.6,'an export at double speed is half as long and has sound',{v,want});
  await pg.evaluate(()=>{sel=layers[0];newRate(sel.m,1);sel.m.mute=true;pending=null;sync()});await pg.click('#doShare');await pg.waitForFunction('pending',null,{timeout:15000});
  ok(await pg.evaluate(()=>new OfflineAudioContext(1,48000,48000).decodeAudioData?pending[0].blob.arrayBuffer().then(a=>new OfflineAudioContext(1,48000,48000).decodeAudioData(a)).then(()=>false,()=>true):false),'a muted video exports without sound');
  // data from version 6
  await pg.evaluate(async()=>{ready=false;const c=mkc(300,400);c.getContext('2d').fillRect(0,0,300,400);const b=await new Promise(r=>c.toBlob(r,'image/png'));await idbOp('readwrite',s=>{s.clear();s.put({id:7,name:'a',type:'image',blob:b},'media:7');s.put({N:2,act:1,st:{...ST0,bg:'#ff0000'},D:{...D0},ex:{...ex},layers:[mkP({m:7,X:540,Y:600})].map(l=>({...l,m:7})),mutes:{}},'proj')})});
  await pg.reload();await pg.waitForFunction('ready');await wait(1200);t=await S();ok(t.N===2&&t.L[0].m===7&&t.pool===1,'version 6 project is carried over',t);
  await pg.click('#projBtn');await wait(300);ok(await pg.locator('.pjOpen img').count()===1,'and gets a cover');
  ok(!errs.length,'no script errors',errs);await ctx.close();
}
const only=process.argv[2];   // phone or ipad; both when left out
if(only!=='ipad')await run('phone',devices['iPhone 13']);
if(only!=='phone')await run('ipad',{viewport:{width:1024,height:768},hasTouch:true});
await br.close();srv.close();console.log(bad?'\n'+bad+' failed':'\nall passed');process.exit(bad?1:0);
