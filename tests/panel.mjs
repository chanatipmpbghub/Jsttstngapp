// Developer-only: the panel below the slide on iPhone (full height of the screen, handle to lower and raise it) and the iPad layout (whole screen, one or two rows under the slide).
// node tests/panel.mjs [phone|ipad]
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import{createRequire}from'node:module';import{fileURLToPath}from'node:url';
const{chromium}=createRequire(import.meta.url)('playwright'),root=process.env.APP||path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),shots=process.env.SHOTS||'/tmp/shots';fs.mkdirSync(shots,{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webmanifest':'application/json'};let css=x=>x;
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0],f=path.join(root,u==='/'?'index.html':u);fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':types[path.extname(f)]||'text/plain'});r.end(e?'':u==='/style.css'?css(String(d)):d)})}).listen(0);
await new Promise(r=>srv.on('listening',r));const url='http://localhost:'+srv.address().port+'/';
let bad=0;const ok=(c,t,x='')=>{console.log((c?'ok   ':'FAIL ')+t,c?'':JSON.stringify(x));if(!c)bad++};const br=await chromium.launch();
async function open(opt,insets,init){
  const ctx=await br.newContext({hasTouch:true,serviceWorkers:'block',colorScheme:'dark',...opt}),pg=await ctx.newPage(),errs=[];pg.on('pageerror',e=>errs.push(e.message));const cdp=await ctx.newCDPSession(pg);
  await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets});await pg.route(/googleapis/,r=>r.abort());if(init)await pg.addInitScript(init);await pg.goto(url);await pg.waitForFunction('ready');
  const wait=ms=>pg.waitForTimeout(ms),T=(type,p)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:p?[{x:p[0],y:p[1],id:0}]:[]});
  const drag=async(a,b,{n=10,dt=16,end=150}={})=>{await T('touchStart',a);for(let i=1;i<=n;i++){await T('touchMove',[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]);await wait(dt)}await wait(end);await T('touchEnd');await wait(400)};
  const add=async n=>{const l=await pg.evaluate(n=>[...Array(n).keys()].map(i=>{const c=mkc(900,700),x=c.getContext('2d');x.fillStyle='hsl('+i*70+' 60% 50%)';x.fillRect(0,0,900,700);return c.toDataURL('image/png').split(',')[1]}),n);
    await pg.setInputFiles('#file',l.map((d,i)=>({name:i+'.png',mimeType:'image/png',buffer:Buffer.from(d,'base64')})));await wait(700)};
  const R=()=>pg.evaluate(()=>{const r=q=>{const b=document.querySelector(q).getBoundingClientRect();return[Math.round(b.top),Math.round(b.bottom),Math.round(b.width)]};return{stage:r('#stage'),sheet:r('#sheet'),bar:r('.bar'),strip:r('.strip'),grip:document.querySelector('#grip')?r('#grip'):null,slide:Math.round(U*view.z),tool,pool:pool.length}});
  const tool=async t=>{await pg.evaluate(t=>{if(tool!==t)openTool(t)},t);await wait(250);return R()};
  return{ctx,pg,errs,T,wait,drag,add,R,tool};
}
async function phone(){
  // An installed app on an iPhone of 430x932 gets a page of 873: the screen without the status bar. Only 100vh is the whole screen there.
  css=s=>s.replace(/\(display-mode: ?standalone\)/g,'(min-width:1px)').replace(/100vh/g,'932px');
  let a=await open({viewport:{width:430,height:873}},{top:59,bottom:34,left:0,right:0}),{pg,wait}=a,r=await a.R();
  ok(r.bar[1]===932-34,'the bar reaches the bottom of the screen, above the home line',r);
  ok(await pg.evaluate(()=>{const h=$('projects').hidden;$('projects').hidden=false;const b=$('projects').getBoundingClientRect();$('projects').hidden=h;return b.top===0&&b.bottom===932}),'and so does the projects screen');await a.ctx.close();
  css=s=>s.replace(/\(display-mode: ?standalone\)/g,'(min-width:1px)');a=await open({viewport:{width:430,height:932}},{top:59,bottom:34,left:0,right:0});({pg,wait}=a);
  await a.add(3);r=await a.tool('add');ok(r.slide>=230,'with three photos the Add panel is only as high as it needs to be',r);
  await pg.evaluate(()=>{applyLayout([1,2]);$('arrange').onclick()});await wait(300);await pg.screenshot({path:shots+'/phone-panel-add.png'});
  await pg.evaluate(()=>{window.blank=0;window.sizes=0;new ResizeObserver(()=>{window.sizes++;const d=cx.getImageData(cv.width>>1,cv.height>>1,1,1).data;if(!d[3])window.blank++}).observe($('stage'))});await wait(100);
  for(const t of['look','layout']){
    if(t==='look')await pg.evaluate(()=>{sel=layers[0];sync()});
    const b=await a.tool(t),g=[215,(b.grip?b.grip[0]+b.grip[1]:b.sheet[0]*2+14)/2];
    await a.drag(g,[215,g[1]+150]);r=await a.R();ok(r.tool===t&&Math.abs(r.sheet[0]-b.sheet[0]-150)<=2&&r.slide>b.slide+70,t+': pulling the handle down lowers the panel and makes the slide bigger',{b,r});
    if(t==='look')await pg.screenshot({path:shots+'/phone-panel-low.png'});
    await a.drag([215,r.grip?(r.grip[0]+r.grip[1])/2:g[1]],[215,g[1]-60]);const u=await a.R();ok(u.sheet[0]<b.sheet[0]-40&&u.bar[1]===898,t+': pulling it up makes the panel bigger',u);
  }
  ok(await pg.evaluate(()=>sizes>10&&!blank),'the slide stays visible while the panel moves',await pg.evaluate(()=>[sizes,blank]));
  r=await a.R();let y=(r.grip?(r.grip[0]+r.grip[1])/2:r.sheet[0]+7);const was=r.sheet[0];
  await a.drag([215,y],[215,140],{end:200});r=await a.R();ok(r.stage[1]-r.stage[0]>=100&&r.bar[1]===898,'pulled all the way up, some of the slide stays',r);
  y=r.grip?(r.grip[0]+r.grip[1])/2:y;await a.drag([215,y],[215,y+160]);const kept=(await a.R()).sheet[0];await a.tool('text');r=await a.tool('style');ok(r.sheet[0]===kept,'other panels keep the height',[r,kept]);
  y=r.grip?(r.grip[0]+r.grip[1])/2:y;await a.drag([215,y],[215,850]);r=await a.R();ok(!r.tool&&r.sheet[2]===0&&r.slide>350,'pulled to the bottom, the panel closes and the slide is big',r);await pg.screenshot({path:shots+'/phone-panel-closed.png'});
  await pg.click('#bar [data-t=style]');await wait(300);r=await a.R();ok(r.tool==='style'&&r.sheet[0]===kept,'opened again it has its old height',[r,kept]);
  y=r.grip?(r.grip[0]+r.grip[1])/2:y;await a.drag([215,y],[215,y+190],{n:4,dt:0,end:0});r=await a.R();ok(!r.tool,'a quick pull down closes it',r);
  await a.tool('style');await pg.evaluate(()=>{const g=$('grip');if(g)g.click()});await wait(300);r=await a.R();ok(!r.tool,'a tap on the handle closes it',r);
  await pg.evaluate(()=>saveNow());await pg.reload();await pg.waitForFunction('ready');await wait(300);r=await a.tool('style');ok(r.sheet[0]===kept,'the height is remembered after a restart',[r,kept]);
  await a.add(12);r=await a.tool('add');ok(r.sheet[1]-r.sheet[0]>400,'with many photos the Add panel is big',r);
  ok(!a.errs.length,'no script errors',a.errs);await a.ctx.close();
}
async function ipad(){
  const home=s=>s.replace(/\(display-mode: ?standalone\)/g,'(min-width:1px)'),inst=()=>{Object.defineProperty(navigator,'standalone',{value:true})};
  css=s=>home(s).replace(/100vh/g,'1200px');   // split view next to Photos: narrow, but the height must stay 100%
  {const a=await open({viewport:{width:590,height:834},screen:{width:834,height:1194}},{top:24,bottom:20,left:0,right:0},inst),r=await a.R();ok(r.bar[1]===814&&r.grip[2]===590,'iPad split view: the full-height rule is not used',r);await a.ctx.close()}
  // An installed app on an iPad of 1366x1024 gets a page of 992: the screen without the status bar
  css=s=>s.replace(/100vh/g,'1024px');
  {const a=await open({viewport:{width:1366,height:992}},{top:32,bottom:25,left:0,right:0},inst);await a.add(2);let r=await a.R();ok(r.strip[1]===1024-17&&r.sheet[1]===1024-17&&r.stage[0]===80&&r.stage[1]===1024-17-68,'iPad: the app uses the whole screen',r);ok(r.slide>=660,'and the slide is at least 660 wide (was 580)',r.slide);
    ok(await a.pg.evaluate(()=>['projects','bkBox','dropIn'].every(id=>{const e=$(id),h=e.hidden;e.hidden=false;const b=e.getBoundingClientRect();e.hidden=h;return b.top===0&&b.bottom===1024})),'so do projects, backup and drop');
    await a.pg.screenshot({path:shots+'/ipad-whole.png'});await a.pg.setViewportSize({width:1366,height:1024});await a.wait(600);r=await a.R();ok(r.strip[1]===1024-17,'and it stays so when iPadOS has made the page bigger',r);
    await a.pg.setViewportSize({width:1366,height:700});await a.wait(600);r=await a.R();ok(r.strip[1]===700-17,'in a smaller window it is as high as the window',r);await a.ctx.close()}
  {const a=await open({viewport:{width:1366,height:992}},{top:32,bottom:25,left:0,right:0}),r=await a.R();ok(r.strip[1]===992-17,'in Safari nothing sticks out at the bottom',r);await a.ctx.close()}
  css=home;
  for(const[w,h,top,row,strip,bot,side]of[[1024,1366,52,62,74,20,0],[744,1133,52,62,74,20,0],[1024,768,48,56,68,12,0],[1194,834,48,68,68,12,1],[1366,1024,48,68,68,12,1]]){   // side: slides and tools share one row
    const a=await open({viewport:{width:w,height:h}},{top:24,bottom:20,left:0,right:0});await a.add(3);let r=await a.R();const low=h-bot;
    ok(r.stage[0]===24+top&&r.stage[1]===low-strip-(side?0:row)&&r.strip[1]===low&&r.bar[0]===24&&r.sheet[0]===84&&r.sheet[1]===low&&r.sheet[2]===379&&(!r.grip||r.grip[2]===0),'iPad '+w+'x'+h+': panel at the side, no handle, '+(side?'one row':'two rows')+' under the slide',r);
    const q=await a.tool('look');ok(q.sheet.join()===r.sheet.join()&&q.stage.join()===r.stage.join(),'and the same in Look',q);
    const v=await a.pg.evaluate(async()=>{N=12;goSlide(8);strip();const L=layers[0];L.x=8*U+20;sel=L;sync();await new Promise(r=>setTimeout(r,700));const s=$('strip').getBoundingClientRect(),c=$('strip').querySelector('[aria-current]').getBoundingClientRect(),d=$('ctx').getBoundingClientRect();$('ctx').scrollLeft=9999;const e=$('del').getBoundingClientRect();return{seen:c.left>=s.left-1&&c.right<=s.right+1,apart:s.right<=d.left+1||s.bottom<=d.top+1||d.bottom<=s.top+1,w:Math.round(s.width),del:e.right<=d.right+1&&e.bottom<=innerHeight}});
    ok(v.seen&&v.apart&&v.w>=150&&v.del,'with 12 slides and a photo picked, the current slide and all tools can be reached',v);
    ok(!a.errs.length,'no script errors',a.errs);await a.ctx.close();
  }
}
const only=process.argv[2];if(only!=='ipad')await phone();if(only!=='phone')await ipad();
await br.close();srv.close();console.log(bad?'\n'+bad+' failed':'\nall passed');process.exit(bad?1:0);
