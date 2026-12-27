// Developer-only: node tests/film.mjs (or one part of it: node tests/film.mjs one|more|else). Exported videos are made picture by picture: none is missing, none is shown twice, however slow the device is.
// tests/numbers.mov: 2 seconds, 60 pictures, lying in the file and shown upright. Every picture has its number as ten black or white bars, and there is a beep from 1.0 to 1.3 s.
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import{spawn}from'node:child_process';import{createRequire}from'node:module';import{fileURLToPath}from'node:url';
const{chromium}=createRequire(import.meta.url)('playwright'),here=path.dirname(fileURLToPath(import.meta.url)),root=process.env.APP||path.join(here,'..');
const part=process.argv[2];if(!part){const c=await Promise.all(['one','more','else'].map(p=>new Promise(r=>{const c=spawn(process.execPath,[fileURLToPath(import.meta.url),p]);let o='';c.stdout.on('data',d=>o+=d);c.stderr.on('data',d=>o+=d);c.on('close',k=>{console.log('--- '+p+'\n'+o.trim());r(k)})})));process.exit(c.some(Boolean)?1:0)}
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css'},srv=http.createServer((q,r)=>{const u=q.url==='/'?'/index.html':q.url.split('?')[0];fs.readFile(u.startsWith('/tests/')?path.join(here,u.slice(7)):path.join(root,u),(e,d)=>{r.writeHead(e?404:200,{'content-type':types[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0);
const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:1366,height:1024},hasTouch:true,serviceWorkers:'block'}),errs=[],pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(e.message));const slow=[];pg.on('console',m=>{if(/video element/.test(m.text()))slow.push(m.text())});await ctx.route(/googleapis/,r=>r.abort());
let bad=0,q;const ok=(c,t,x='')=>{console.log((c?'ok   ':'FAIL ')+t,c?'':JSON.stringify(x));if(!c)bad++},run=(f,a)=>pg.evaluate(f,a);
await pg.goto('http://localhost:'+srv.address().port+'/');await pg.waitForFunction('ready');
await run(async()=>{
  window.clip=await(await fetch('/tests/numbers.mov')).blob();
  window.add=async(type='video/quicktime')=>{await addFiles([new File([clip],'n.mov',{type})]);const L=layers[layers.length-1];for(let i=0;i<200&&!shown(L.m);i++)await sleep(30);return L};
  // exports this slide and reads the numbers from the pictures of the file. at: where the video is on the slide, 0..1
  window.exp=async(at=[0,0,1,1],o={})=>{
    Object.assign(ex,{fmt:'car',scope:'one',snd:true},o);sel=null;audioOn();const t0=performance.now();await makeFiles();const f=pending&&pending[0];if(!f)return{none:true,msg:$('msg').textContent};
    const r={ms:Math.round(performance.now()-t0),why:filmWhy,name:f.name,size:f.blob.size},F=await Film.open(f.blob),g=F.frames(),c=mkc(F.w,F.h),x=c.getContext('2d',{willReadFrequently:true});r.n=[];r.t=[...F.times];r.w=F.w;r.h=F.h;r.sound=F.sound;
    for(const t of F.times){x.drawImage(await g.at(t),0,0);const X=v=>(at[0]+at[2]*v)*F.w,Y=v=>(at[1]+at[3]*v)*F.h;let k=0;for(let i=0;i<10;i++){const d=x.getImageData(Math.round(X(.05+.09*i+.04)),Math.round(Y(.22)),1,1).data;if(d[1]>127)k|=1<<i}r.n.push(k)}g.close();
    // the file as a player shows it
    const v=document.createElement('video');v.muted=true;v.src=URL.createObjectURL(f.blob);await new Promise(r=>{v.onloadeddata=v.onerror=r});r.plays=!v.error&&v.readyState>1;r.len=v.duration;
    try{const a=await ac.decodeAudioData(await f.blob.arrayBuffer()),d=a.getChannelData(0);let i=0;while(i<d.length&&Math.abs(d[i])<.1)i++;r.beep=i/a.sampleRate;r.slen=a.duration}catch(e){r.beep=null}
    return r};
  window.free=()=>pool.every(m=>!m.rec&&!m.fx&&!m.film&&!m.hold)&&!busy&&!fine;
});
const steps=l=>[...new Set(l.slice(1).map((v,i)=>v-l[i]))],even=(r,ms)=>r.t.slice(1).every((v,i)=>Math.abs((v-r.t[i])*1000-ms)<1.2),brief=r=>({...r,n:r.n&&r.n.join(' '),t:r.t&&r.t.slice(0,4)});
await run(async()=>{const L=await add();N=1;Object.assign(L,{X:U/2,Y:H()/2,w:H()*9/16,h:H(),bw:0,r:0});sync()});const side=await run(()=>{const w=H()*9/16/U;return[(1-w)/2,0,w,1]});
if(part==='one'){
  q=await run(a=>exp(a),side);ok(q.name==='slide-01.mp4'&&!q.why&&q.plays&&Math.abs(q.len-2)<.05,'a slide with a video becomes a file that plays',brief(q));
  ok(q.n.length===60&&q.n[0]===0&&steps(q.n).join()==='1'&&even(q,33.33),'every picture is there once, in order and at even steps',brief(q));
  ok(q.sound&&q.beep!=null&&Math.abs(q.beep-1)<.03,'the sound fits the picture',[q.beep,q.slen]);ok(await run(()=>free()),'afterwards everything is as it was');
  // a slow device: every picture takes 80 ms, more than twice the time it has when the video plays
  await run(()=>{const d=drawR;window.drawR=drawR=(c,...a)=>{if(fine&&c.canvas.width>800){const t=performance.now();while(performance.now()-t<80);}return d(c,...a)}});
  q=await run(a=>exp(a),side);ok(q.n.length===60&&steps(q.n).join()==='1'&&even(q,33.33)&&Math.abs(q.beep-1)<.03,'the same on a slow device',brief(q));
}
if(part==='more'){
  q=await run(a=>{const m=layers[0].m;m.t0=.5;m.len=1;m.rate=1;return exp(a)},side);ok(q.n.length===30&&q.n[0]===15&&steps(q.n).join()==='1'&&Math.abs(q.len-1)<.05&&Math.abs(q.beep-.5)<.03,'a shortened video: only this part',brief(q));
  q=await run(a=>{const m=layers[0].m;m.t0=0;m.len=0;m.rate=2;return exp(a)},side);ok(q.n.length===30&&steps(q.n).join()==='2'&&even(q,33.33)&&Math.abs(q.len-1)<.05&&Math.abs(q.beep-.5)<.05,'at double speed: every second picture, the sound fits',brief(q));
  q=await run(a=>{const m=layers[0].m;m.rate=.5;m.mute=true;return exp(a)},side);ok(q.n.length===120&&steps(q.n).sort().join()==='0,1'&&q.n.every((v,i)=>v===i>>1)&&even(q,33.33)&&!q.sound,'at half speed: every picture twice; muted: no sound',brief(q));
  // two videos on one slide, the second one is shorter and starts again
  await run(async()=>{const a=layers[0];a.m.rate=1;a.m.mute=false;const b=await add();b.m.t0=0;b.m.len=.5;for(const[L,x]of[[a,.25],[b,.75]])Object.assign(L,{X:U*x,Y:H()/2,w:U/2,h:U/2*16/9,bw:0,r:0,auto:0});sync()});const h=await run(()=>U/2*16/9/H());
  const A=await run(a=>exp(a),[0,(1-h)/2,.5,h]),B=await run(a=>exp(a),[.5,(1-h)/2,.5,h]);ok(A.n.length===60&&steps(A.n).join()==='1','two videos: the long one is complete',brief(A));ok(B.n.every((v,i)=>v===i%15),'and the short one starts again without a gap',brief(B));
  q=await run(async()=>{const L=await add();N=2;Object.assign(L,{X:U*1.5,Y:H()/2,w:U,h:H()});ex.dur=3;const r=await exp([0,0,1,1],{fmt:'vid'});return r});ok(!q.why&&q.plays&&Math.abs(q.len-3)<.1&&q.t.length>85&&even(q,33.33),'the scroll video is even too',brief(q));
}
if(part==='else'){
  // the pictures can't be read from the file: then the video element is asked for each
  q=await run(async a=>{const o=Film.open;let n=0;Film.open=b=>n++<1?Promise.reject(new Error('test')):o(b);const r=await exp(a);Film.open=o;return r},side);ok(!q.why&&q.n.length===60&&steps(q.n).join()==='1','pictures from the video element: complete as well',brief(q));
  q=await run(async a=>{const o=Film.open;let n=0;Film.open=b=>n++<1?Promise.reject(new Error('test')):o(b);layers[0].m.rate=2;const r=await exp(a);layers[0].m.rate=1;Film.open=o;return r},side);ok(!q.why&&q.n.length===30&&steps(q.n).join()==='2','also at double speed',brief(q));
  q=await run(async()=>{const f=(await Film.open(clip)).soundFile(),a=await toSound(f),d=a.getChannelData(0);let i=0;while(i<d.length&&Math.abs(d[i])<.1)i++;return[f.size,i/a.sampleRate,a.duration]});ok(q[0]<20000&&Math.abs(q[1]-1)<.03&&Math.abs(q[2]-2)<.08,'the sound alone, for videos that are too large to be read as a whole',q);
  // older iPads can't encode sound: then it is recorded live as before, and the window says so
  q=await run(async a=>{const o=AudioEncoder;window.AudioEncoder=undefined;Object.assign(ex,{fmt:'car',scope:'one',snd:true});await makeFiles();const f=pending&&pending[0],r=[filmWhy,f&&f.blob.size>5000,free()];layers[0].m.mute=true;const s=await exp(a);layers[0].m.mute=false;window.AudioEncoder=o;return[...r,s.why,s.n.length]},side);ok(/AudioEncoder/.test(q[0])&&q[1]&&q[2],'without a sound encoder it is recorded live',q);ok(!q[3]&&q[4]===60,'but not when there is no sound',q);
  // a broken result is never handed on
  q=await run(async()=>{const o=Film.make;Film.make=async a=>{const b=await o(a);return new Blob([b.slice(60)],{type:'video/mp4'})};await makeFiles();Film.make=o;return[filmWhy,pending&&pending[0].blob.size>5000]});ok(q[0]&&q[1],'a file that does not play is replaced by a live recording',q);
  q=await run(async()=>{const p=makeFiles();while(exP<.3)await sleep(10);$('exNo').click();await p;return[pending,free(),$('exBox').hidden]});ok(!q[0]&&q[1]&&q[2],'Cancel stops it and leaves everything as it was',q);
}
if(part!=='else')ok(!slow.length,'the pictures came straight from the files',slow);ok(!errs.length,'no errors in the page',errs);console.log(bad?bad+' failed':'all passed');await b.close();srv.close();process.exit(bad?1:0);
