// Developer-only: the panel below the slide on iPhone (full height of the screen, handle to lower and raise it) and the iPad layout (whole screen, one row of tools under the slide).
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
  const R=()=>pg.evaluate(()=>{const r=q=>{const b=document.querySelector(q).getBoundingClientRect();return[Math.round(b.top),Math.round(b.bottom),Math.round(b.width)]};return{stage:r('#stage'),sheet:r('#sheet'),bar:r('.bar'),ctx:r('#ctx'),grip:document.querySelector('#grip')?r('#grip'):null,slide:Math.round(U*view.z),tool,pool:pool.length}});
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
  await a.add(3);r=await a.R();ok(!r.tool&&r.slide>=400,'Add needs no panel, the slide stays big',r);
  await pg.evaluate(()=>{applyLayout([1,2]);$('arrange').onclick()});await wait(300);await pg.screenshot({path:shots+'/phone-panel-none.png'});
  await pg.evaluate(()=>{window.blank=0;window.sizes=0;new ResizeObserver(()=>{window.sizes++;const d=cx.getImageData(cv.width>>1,cv.height>>1,1,1).data;if(!d[3])window.blank++}).observe($('stage'))});await wait(100);
  for(const t of['edit','layout']){
    if(t==='edit')await pg.evaluate(()=>{sel=layers[0];sync()});
    const b=await a.tool(t),g=[215,(b.grip?b.grip[0]+b.grip[1]:b.sheet[0]*2+14)/2];
    await a.drag(g,[215,g[1]+150]);r=await a.R();ok(r.tool===t&&Math.abs(r.sheet[0]-b.sheet[0]-150)<=2&&r.slide>b.slide+70,t+': pulling the handle down lowers the panel and makes the slide bigger',{b,r});
    if(t==='edit')await pg.screenshot({path:shots+'/phone-panel-low.png'});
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
  ok(!a.errs.length,'no script errors',a.errs);await a.ctx.close();
}
async function ipad(){
  const home=s=>s.replace(/\(display-mode: ?standalone\)/g,'(min-width:1px)'),inst=()=>{Object.defineProperty(navigator,'standalone',{value:true})};
  css=s=>home(s).replace(/100vh/g,'1200px');   // split view next to Photos: narrow, but the height must stay 100%
  {const a=await open({viewport:{width:590,height:834},screen:{width:834,height:1194}},{top:24,bottom:20,left:0,right:0},inst),r=await a.R();ok(r.bar[1]===814&&r.bar[2]===590,'iPad split view: the full-height rule is not used',r);await a.ctx.close()}
  // An installed app on an iPad of 1366x1024 gets a page of 992: the screen without the status bar
  css=s=>s.replace(/100vh/g,'1024px');
  {const a=await open({viewport:{width:1366,height:992}},{top:32,bottom:25,left:0,right:0},inst);await a.add(2);let r=await a.R();ok(r.ctx[1]===1024-17&&r.sheet[1]===1024-17&&r.stage[0]===80&&r.stage[1]===1024-17-56,'iPad: the app uses the whole screen',r);ok(r.slide>=640,'and the slide is at least 640 wide, with room for its buttons (was 580)',r.slide);
    ok(await a.pg.evaluate(()=>['projects','bkBox','dropIn'].every(id=>{const e=$(id),h=e.hidden;e.hidden=false;const b=e.getBoundingClientRect();e.hidden=h;return b.top===0&&b.bottom===1024})),'so do projects, backup and drop');
    await a.pg.screenshot({path:shots+'/ipad-whole.png'});await a.pg.setViewportSize({width:1366,height:1024});await a.wait(600);r=await a.R();ok(r.ctx[1]===1024-17,'and it stays so when iPadOS has made the page bigger',r);
    await a.pg.setViewportSize({width:1366,height:700});await a.wait(600);r=await a.R();ok(r.ctx[1]===700-17,'in a smaller window it is as high as the window',r);await a.ctx.close()}
  {const a=await open({viewport:{width:1366,height:992}},{top:32,bottom:25,left:0,right:0}),r=await a.R();ok(r.ctx[1]===992-17,'in Safari nothing sticks out at the bottom',r);await a.ctx.close()}
  css=home;
  for(const[w,h,top,row,bot]of[[1024,1366,52,62,20],[744,1133,52,62,20],[1024,768,48,56,12],[1194,834,48,56,12],[1366,1024,48,56,12]]){
    const a=await open({viewport:{width:w,height:h}},{top:24,bottom:20,left:0,right:0});await a.add(3);let r=await a.R();const low=h-bot;
    ok(r.stage[0]===24+top&&r.stage[1]===low-row&&r.ctx[1]===low&&r.ctx[2]===r.stage[2]&&r.bar[0]===24&&r.sheet[0]===84&&r.sheet[1]===low&&r.sheet[2]===303&&(!r.grip||r.grip[2]===0),'iPad '+w+'x'+h+': panel at the side as narrow as Lightroom’s, no handle, one row under the slide',r);
    const q=await a.tool('edit');ok(q.sheet.join()===r.sheet.join()&&q.stage.join()===r.stage.join(),'and the same in Edit',q);
    // nothing sticks out of the narrow panel, and the sliders stay long enough to be exact
    const n=await a.pg.evaluate(()=>{const o={},S=$('sheet'),wide=()=>{const b=S.getBoundingClientRect(),cs=getComputedStyle(S),R=b.right-parseFloat(cs.paddingRight)+1,scr=e=>{for(e=e.parentElement;e&&e!==S;e=e.parentElement)if(getComputedStyle(e).overflowX!=='visible')return true};
        return[...S.querySelectorAll('*')].filter(e=>e.getClientRects().length&&!scr(e)&&!e.closest('.tk')&&!e.closest('#eTabs')&&e.getBoundingClientRect().right>R).map(e=>e.id||e.className||e.textContent.slice(0,20))};
      sel=layers[0];sync();for(const t of['layout','text','style','canvas','export','position','edit']){if(!document.querySelector('#sheet [data-s="'+t+'"]'))continue;if(tool!==t)openTool(t);const w=wide();if(w.length)o[t]=w;
        if(t==='edit')for(const g of['light','color','fx']){eTab=g;ui.dd=Object.fromEntries([...document.querySelectorAll('[data-dd]')].map(e=>[e.dataset.dd,true]));sync();const w=wide();if(w.length)o[g]=w}}
      eTab='light';sync();const k=[...document.querySelectorAll('#lookCtl .ls .tk')].filter(e=>e.getClientRects().length).map(e=>Math.round(e.getBoundingClientRect().width)),bar=[...$('bar').children].filter(b=>b.scrollWidth>b.clientWidth+1).length;return{o,k:Math.min(...k),bar}});
    ok(!Object.keys(n.o).length&&!n.bar,'everything fits into the panel',n);ok(n.k>=230,'the Light sliders are as long as in Lightroom (220)',n.k);
    const lb=await a.pg.evaluate(()=>{const r=$('lookBtns'),q=r.getBoundingClientRect();return[...r.children].filter(b=>b.offsetWidth).map(b=>b.getBoundingClientRect()).filter(b=>b.right>q.right+1||b.left<q.left-1).length});ok(lb===0,'all buttons under the sliders can be seen',lb);
    const lr=await a.pg.evaluate(()=>{const S=$('sheet'),q=S.getBoundingClientRect(),b=[...$('lookBtns').children].filter(b=>b.offsetWidth),see=()=>b.filter(e=>e.getBoundingClientRect().bottom<=q.bottom+1).map(e=>e.id).join(),o={};S.scrollTop=0;o.top=see();o.over=Math.round(q.bottom-$('lookBtns').getBoundingClientRect().top);S.scrollTop=1e5;o.end=see();S.scrollTop=0;return o});ok(lr.top==='lAuto,lBefore,lReset'&&lr.over<66&&lr.end==='lAuto,lBefore,lReset,lMatch,lSave,lAll','one row of them stays in view, the rest comes at the end',lr);
    const v=await a.pg.evaluate(()=>{const mid=()=>{const b=[...$('normBar').children].filter(e=>e.getClientRects().length).map(e=>e.getBoundingClientRect()),d=$('ctx').getBoundingClientRect();return{off:Math.round((b[0].left+b.at(-1).right)/2-(d.left+d.right)/2),fits:b[0].left>=d.left-1&&b.at(-1).right<=d.right+1}},o={};sel=null;sync();o.none=mid();sel=layers[0];sync();o.photo=mid();$('ctx').scrollLeft=9999;const e=$('del').getBoundingClientRect(),d=$('ctx').getBoundingClientRect();o.del=e.right<=d.right+1&&e.bottom<=innerHeight;return o});
    ok(v.none.fits&&Math.abs(v.none.off)<3&&(!v.photo.fits||Math.abs(v.photo.off)<3)&&v.del&&(w<800||v.photo.fits),'the tools stand in the middle under the slide, all can be reached',v);
    ok(!a.errs.length,'no script errors',a.errs);await a.ctx.close();
  }
}
const only=process.argv[2];if(only!=='ipad')await phone();if(only!=='phone')await ipad();
await br.close();srv.close();console.log(bad?'\n'+bad+' failed':'\nall passed');process.exit(bad?1:0);
