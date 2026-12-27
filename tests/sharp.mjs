// Developer-only: node tests/sharp.mjs (or one part of it: node tests/sharp.mjs one|meet|many|noise). What is on the screen is sharp, however many photos the project has, and photos that can't be seen cost nothing.
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import{spawn}from'node:child_process';import{createRequire}from'node:module';import{fileURLToPath}from'node:url';
const{chromium}=createRequire(import.meta.url)('playwright'),here=path.dirname(fileURLToPath(import.meta.url)),root=process.env.APP||path.join(here,'..');
const part=process.argv[2];if(!part){const c=await Promise.all(['one','meet','many','noise'].map(p=>new Promise(r=>{const c=spawn(process.execPath,[fileURLToPath(import.meta.url),p]);let o='';c.stdout.on('data',d=>o+=d);c.stderr.on('data',d=>o+=d);c.on('close',k=>{console.log('--- '+p+'\n'+o.trim());r(k)})})));process.exit(c.some(Boolean)?1:0)}
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css'},srv=http.createServer((q,r)=>{const u=q.url==='/'?'/index.html':q.url.split('?')[0];fs.readFile(path.join(root,u),(e,d)=>{r.writeHead(e?404:200,{'content-type':types[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0);
const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:1366,height:1024},hasTouch:true,deviceScaleFactor:2,serviceWorkers:'block'}),errs=[],pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(e.message));await ctx.route(/googleapis/,r=>r.abort());
let bad=0,q;const ok=(c,t,x='')=>{console.log((c?'ok   ':'FAIL ')+t,c?'':JSON.stringify(x));if(!c)bad++},run=(f,a)=>pg.evaluate(f,a);
await pg.goto('http://localhost:'+srv.address().port+'/');await pg.waitForFunction('ready');
await run(()=>{
  window.LOOKS=0;window.RUNS=0;const l=Look.run,r=Denoise.run;Look.run=(...a)=>{LOOKS++;return l(...a)};Denoise.run=(...a)=>{RUNS++;return r(...a)};
  // n photos full of fine lines: 2 points wide, they are gone in a small version
  window.lined=async(n,w,h,noise)=>{const c=mkc(w,h),x=c.getContext('2d');x.fillStyle='#d0d0d0';x.fillRect(0,0,w,h);x.fillStyle='#303030';for(let i=0;i<w;i+=4)x.fillRect(i,0,2,h);
    if(noise){const d=x.getImageData(0,0,w,h);let s=5;for(let i=0;i<d.data.length;i++)if(i%4<3){s=(s*1103515245+12345)&0x7fffffff;d.data[i]+=(s/0x7fffffff-.5)*20}x.putImageData(d,0,0)}
    const f=await new Promise(r=>c.toBlob(r,'image/jpeg',.9));c.width=0;await addFiles(Array.from({length:n},(_,i)=>new File([f],i+'.jpg',{type:'image/jpeg'})));while(!layers.every(L=>shown(L.m)))await sleep(50)};
  // all work is done
  window.calm=async max=>{let last='',same=0;const t=performance.now();while(performance.now()-t<max&&same<5){await sleep(150);const s=[RUNS,LOOKS,[...looks.keys()],cleaning(),[...near.values()].map(e=>[!!e.p&&e.den===undefined,e.k]),pend.size].join();same=s===last&&!cleaning()&&!pend.size?same+1:0;last=s}return same>=5};
  window.look=(x,y,z)=>{fly=null;view.auto=false;view.z=z;view.x=x-cv.clientWidth/2/z;view.y=y-cv.clientHeight/2/z;dirty=true};
  // contrast of the lines around a point of the slides: well over 100 if they are sharp, near 0 in a small version
  window.lines=(x,y)=>{render();const k=cv.width/cv.clientWidth,d=cx.getImageData(Math.round((x-view.x)*view.z*k)-60,Math.round((y-view.y)*view.z*k),120,1).data,v=[];for(let i=0;i<d.length;i+=4)v.push(d[i]);v.sort((a,b)=>a-b);return v[108]-v[12]};
});
if(part==='one'){
  // five photos on five slides, all edited. The last one is looked at from close up
  await run(async()=>{await lined(5,4200,2900);N=5;layers.forEach((L,i)=>Object.assign(L,{X:U*(i+.5),Y:H()/2,w:1060,h:732,look:{ex:-.1,lv:2}}));sel=null;act=0;fitSlide(0);sync();await calm(9000)});
  q=await run(async()=>{const o=[];for(const s of[4,2,0,3]){act=s;fitSlide(s);sync();await calm(9000);look(U*(s+.5),H()/2,2);await calm(9000);o.push(lines(U*(s+.5),H()/2))}return o});console.log('contrast',q);ok(q.every(v=>v>100),'the photo on the screen is sharp on every slide, also with other large photos in the project',q);
  q=await run(()=>{const c=fingers;c.set(99,performance.now()+1e6);layers[3].look={ex:-.11,lv:2};const v=lines(U*3.5,H()/2);c.delete(99);return v});ok(q<100,'(the small version, shown while something changes, can be told from it)',q);
}
if(part==='meet'){
  await run(async()=>{await lined(4,5600,3700);N=1;layers.forEach((L,i)=>Object.assign(L,{X:U/2+[-505,505,0,0][i],Y:H()/2+[-340,-340,340,2000][i],w:1000,h:661,look:{ex:-.1,lv:2}}));layers[3].X=9*U;sel=null;look(U/2,H()/2,ZMAX)});
  const c=await run(()=>calm(12000));q=await run(()=>[lines(U/2-60,H()/2-40),lines(U/2+60,H()/2-40),lines(U/2,H()/2+60)]);console.log('contrast',q);ok(c&&q.every(v=>v>70),'three photos that meet on the screen are all sharp',[c,q]);
  q=await run(async()=>{const a=LOOKS;for(let i=0;i<15;i++){dirty=true;await sleep(100)}return LOOKS-a});ok(!q,'and nothing is worked out again and again',q);
  await run(async()=>{sel=layers[2];look(U/2,H()/2,ZMAX);await calm(9000)});q=await run(()=>lines(U/2,H()/2+60));ok(q>110,'the selected one comes first',q);
}
if(part==='many'){
  await run(async()=>{await lined(26,1500,1500);N=26;layers.forEach((L,i)=>Object.assign(L,{X:U*(i+.5),Y:H()/2,w:1060,h:1060,look:{ex:-.1,lv:2}}));sel=null;act=0;fitSlide(0);sync()});
  let c=await run(()=>calm(9000)),n=await run(()=>LOOKS);q=await run(async()=>{const a=LOOKS;for(let i=0;i<10;i++){dirty=true;await sleep(60)}return LOOKS-a});ok(c&&!q,'26 edited photos: drawing again works nothing out again',[c,q]);ok(n<12,'and only what can be seen is worked out',n);
  q=await run(async()=>{const g=CanvasRenderingContext2D.prototype,d=g.drawImage;let k=0;g.drawImage=function(...a){if(this===cx)k++;return d.apply(this,a)};render();g.drawImage=d;return k});ok(q<=3,'and only what can be seen is drawn',q);
  await run(async()=>{fitAll();sync()});c=await run(()=>calm(15000));q=await run(async()=>{const a=LOOKS;for(let i=0;i<10;i++){dirty=true;await sleep(60)}return LOOKS-a});ok(c&&!q,'the same when all of them are on the screen at once',[c,q]);
  // an export works out its own slide, not the 25 others too
  q=await run(async()=>{act=3;ex.fmt='car';ex.scope='one';const a=LOOKS;await makeFiles();return[LOOKS-a,pending&&pending.length]});ok(q[0]<=3&&q[1]===1,'an export works out only the photos of its slide',q);
  // the neighbours are ready before they are swiped in
  q=await run(async()=>{act=9;fitSlide(9);sync();await calm(9000);const a=LOOKS;act=10;fitSlide(10);sync();render();return LOOKS-a});ok(q<=1,'the next slide is ready when it is swiped in',q);
}
if(part==='meet'){
  // --- slides that are all on the screen stay in the middle, also after going to the second one (the next touch used to make them jump)
  {const l=await run(async()=>{const o=[],keep=[N,st.h,layers];N=2;st.h=4200;sel=null;multi=null;sync();for(const f of[()=>fitSlide(1),()=>goSlide(1),()=>goSlide(0)]){f();while(fly)await new Promise(r=>setTimeout(r,50));const b=bounds(view.z);o.push([+(view.x-Math.min(b.x1,Math.max(b.x0,view.x))).toFixed(1),b.x0===b.x1])}[N,st.h,layers]=keep;act=0;fitSlide(0);sync();return o});ok(l.every(([d,m])=>m&&!d),'slides that all fit stay in the middle',l)}
}
if(part==='noise'){
  await run(async()=>{await lined(4,4200,2900,true);N=4;layers.forEach((L,i)=>Object.assign(L,{X:U*(i+.5),Y:H()/2,w:1060,h:732,look:{nr:100,lv:2}}));sel=layers[3];act=3;fitSlide(3);sync()});
  const c=await run(()=>calm(70000));await run(async()=>{look(U*3.5,H()/2,2);await calm(9000)});q=await run(()=>[RUNS,lines(U*3.5,H()/2)]);ok(c&&q[1]>100,'a photo without noise is sharp, also when others wait for theirs',[c,q]);ok(q[0]<=2,'and photos far away are not cleaned before anyone looks at them',q);
}
ok(!errs.length,'no errors in the page',errs);console.log(bad?bad+' failed':'all passed');await b.close();srv.close();process.exit(bad?1:0);
