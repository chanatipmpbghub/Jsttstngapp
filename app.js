'use strict';
const APP_VERSION='7.43.0';

/* ---------- icons ---------- */
const IC={bSize:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z',bFeather:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 3h.01M16.500 4.200h.01M19.800 7.500h.01M21 12h.01M19.800 16.500h.01M16.500 19.800h.01M12 21h.01M7.500 19.800h.01M4.200 16.500h.01M3 12h.01M4.200 7.500h.01M7.500 4.200h.01',bFlow:'M12 3.500s6.500 6.800 6.500 11a6.500 6.500 0 0 1-13 0c0-4.200 6.500-11 6.500-11zM8.500 15a3.500 3.500 0 0 0 3.500 3.500',eraser:'M8.500 20H20M14.500 4.500l5 5a1.500 1.500 0 0 1 0 2.100L11.100 20H8.400L4 15.600a1.500 1.500 0 0 1 0-2.100l8.400-9a1.500 1.500 0 0 1 2.100 0zM8 9.500l6.500 6.500',person:'M12 3a4.2 4.2 0 1 0 0 8.4A4.2 4.2 0 0 0 12 3zM4 21v-1.5A5.5 5.5 0 0 1 9.500 14h5a5.500 5.500 0 0 1 5.500 5.500V21',cloud:'M7 18.500a4.500 4.500 0 0 1-.4-9 6 6 0 0 1 11.400 1.200A4 4 0 0 1 17.500 18.500z',back:'M3 3h18v18H3zM12 7.500a2.700 2.700 0 1 0 0 5.400 2.700 2.700 0 0 0 0-5.400zM6.500 21a5.500 5.500 0 0 1 11 0M3 8l5-5M3 14L9 8M15 4l-1 1M21 9l-3 3',object:'M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M4 16v3a1 1 0 0 0 1 1h3M10.500 10.500l9.500 3.600-4 1.900-1.900 4z',brush:'M20 4c-4 1.500-8.500 5.500-10.500 9l1.500 1.500C14.500 12.500 18.500 8 20 4zM9 14c-2.500-.3-4 1.200-4 3.200 0 1.300-.8 2.300-2 2.800 3.500 1 7.500 0 7.500-3.500 0-1-.5-2-1.500-2.500z',linear:'M4 4h16v16H4zM4 9.300h16M4 12.700h16M4 15.300h16M4 17.500h16',radial:'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',drop:'M14.500 6.500l3 3M12.500 8.500l3 3L8 19l-3.500.500L5 16zM13.500 7.500l3-3a2.100 2.100 0 0 1 3 3l-3 3',lum:'M12 4a8 8 0 1 0 0 16zM12 4a8 8 0 0 1 0 16M12 8h3M12 12h4M12 16h3',eye:'M2 12s3.600-6.500 10-6.500S22 12 22 12s-3.600 6.500-10 6.500S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',eyeOff:'M4 4l16 16M9.500 5.800A10.500 10.500 0 0 1 12 5.500c6.400 0 10 6.500 10 6.500a17 17 0 0 1-3.200 3.900M6 7.500A17 17 0 0 0 2 12s3.600 6.500 10 6.500a10.300 10.300 0 0 0 4.500-1',grip:'M9 6v12M15 6v12',dots:'M5 12h.01M12 12h.01M19 12h.01',addL:'M20 4v16M4 6h11v12H4zM9.5 9.5v5M7 12h5',addR:'M4 4v16M9 6h11v12H9zM14.5 9.5v5M12 12h5',dup:'M10 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2zM14.5 11.5v6M11.5 14.5h6M5 16a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2',turn:'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5',mvL:'M20 4v16M4 6h11v12H4zM12 12H7M9 10l-2 2 2 2',mvR:'M4 4v16M9 6h11v12H9zM12 12h5M15 10l2 2-2 2',save:'M12 3v12M7 10l5 5 5-5M4 17v3h16v-3',open:'M12 15V3M7 8l5-5 5 5M4 17v3h16v-3',look:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5',tune:'M3 7h9M18 7h3M15 4.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM3 17h3M12 17h9M9 14.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',select:'M9 11l3 3 8-8M20 12v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h9',same:'M3 6h7v12H3zM14 6h7v12h-7z',space:'M3 4v16M21 4v16M9 8h6v8H9z',home:'M4 4h7v9H4zM15 4h5v9h-5zM4 17h7v3H4zM15 17h5v3h-5z',close:'M6 6l12 12M18 6L6 18',plus:'M12 5v14M5 12h14',minus:'M5 12h14',layout:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',text:'M4 7V5h16v2M12 5v14M9 19h6',style:'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',frame:'M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3',grid:'M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18',crop:'M6 2v14a2 2 0 0 0 2 2h14M2 6h14a2 2 0 0 1 2 2v14',swap:'M17 1l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3',edit:'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',up:'M12 19V5M5 12l7-7 7 7',down:'M12 5v14M19 12l-7 7-7-7',trash:'M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6',play:'M7 4l13 8-13 8z',pause:'M8 4v16M16 4v16',undo:'M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',redo:'M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3',check:'M5 13l4 4L19 7',
move:'M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20',tofront:'M12 20V8M6 14l6-6 6 6M5 4h14',toback:'M12 4v12M6 10l6 6 6-6M5 20h14',
aL:'M4 3v18M8 7h12M8 14h8',aC:'M12 3v18M5 7h14M8 14h8',aR:'M20 3v18M4 7h12M8 14h8',aT:'M3 4h18M7 8v12M14 8v8',aM:'M3 12h18M7 5v14M14 8v8',aB:'M3 20h18M7 4v12M14 8v8',
flipH:'M12 3v18M7 8l-5 4 5 4zM17 8l5 4-5 4z',flipV:'M3 12h18M8 7l4-5 4 5zM8 17l4 5 4-5z',fillS:'M3 3h18v18H3zM7 7h10v10H7z',fitS:'M3 3h18v18H3zM8 9h8v6H8z',fillW:'M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4',fillH:'M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4'};
const ico=(n,sz=22)=>'<svg viewBox="0 0 24 24" width="'+sz+'" height="'+sz+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+IC[n]+'"/></svg>';
document.querySelectorAll('[data-ic]').forEach(e=>{e.innerHTML=ico(e.dataset.ic)});

/* ---------- constants and state ---------- */
const RATIOS=[['Post',4,5],['Square',1,1],['Portrait',3,4],['Story',9,16],['Tall',2,3],['Tall',1,2],['Classic',5,4],['Photo',4,3],['Photo',3,2],['Wide',16,9],['Landscape',1.91,1],['Card',5,7]];
const CROPR=[['1:1',1,1],['4:5',4,5],['3:4',3,4],['2:3',2,3],['9:16',9,16],['16:9',16,9],['4:3',4,3],['3:2',3,2],['5:7',5,7],['1.91:1',1.91,1]];
const ACC='#3b6bff',U=1080,ZMAX=2.5;
const ST0={h:1350,ra:4,rb:5,bg:'#ffffff',bg2:'#f3ead8',grad:false,margin:0,gap:0,snap:1},D0={bw:0,bc:'#ffffff',r:0};
const st={...ST0};   // project-wide settings
const ex={fmt:'car',scope:'all',type:'png',q:1,dur:8,snd:true};                                // export settings
const D={...D0};                                                               // style preset for NEW photos
const view={z:.3,x:0,y:0,auto:true,fit:null};                                                   // free zoom/pan of the editor canvas
const FONTS={sans:'"Bricolage Grotesque",system-ui,sans-serif',serif:'Georgia,"Times New Roman",serif',mono:'ui-monospace,Menlo,Consolas,monospace',script:'"Snell Roundhand","Brush Script MT",cursive'};
let pending=null,mid=0,ready=false;
let N=1,act=0,layers=[],pool=[],sel=null,cropMode=false,lift=null,guides=[],hist=[],redo=[],tool=null,repL=null,multi=null,ghost=false,dirty=true,busy=false,ac=null,toastT=0;
const $=id=>document.getElementById(id),cv=$('cv'),cx=cv.getContext('2d');
const H=()=>st.h,cl=(v,a,b)=>Math.min(b,Math.max(a,v)),sleep=ms=>new Promise(r=>setTimeout(r,ms));
function say(t,sticky){const m=$('msg');clearTimeout(toastT);if(!t){m.hidden=true;return}m.textContent=t;m.hidden=false;if(!sticky)toastT=setTimeout(()=>m.hidden=true,3200)}
const sz=el=>el.tagName==='VIDEO'?[el.videoWidth||el._w||0,el.videoHeight||el._h||0]:[el.naturalWidth,el.naturalHeight];
const curSlide=()=>cl(act,0,N-1),slideOf=L=>cl(Math.floor(L.X/U),0,N-1);
const LOGO=$('title').innerHTML;
// The icon the Home Screen takes when the app is added: black on a dark device, cream on a light one
{const d=matchMedia('(prefers-color-scheme:dark)'),f=()=>document.querySelector('[rel=apple-touch-icon]').href='apple-touch-icon'+(d.matches?'-dark':'')+'.png';f();d.addEventListener('change',f)}
document.querySelectorAll('.ver').forEach((e,i)=>e.innerHTML=LOGO.replace(/lg([MP])\b/g,'lg$1'+i)+'<span>'+APP_VERSION+'</span>');   // each logo with colors of its own: the one in the bar comes and goes

const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.round(h);return c};

/* ---------- precise sliders ----------
   Turns a range input into a slider for fingers. Dragging moves the value from where it is, it never jumps to the finger. The further the finger is above or below
   the slider, the finer it gets. A tap left or right of the knob is one small step, a double-tap resets. The input keeps the value, so code and screen readers use that.
   o: {def: value for the double-tap, start(): before a change, pow: how much finer it is near the middle, nudge: size of one tap} */
function slide(i,o={}){
  const t=document.createElement('div');t.className='tk '+(i.dataset.tk||'');i.replaceWith(t);t.innerHTML='<i class="ln0"></i><i class="fl"></i><i class="kn"></i>';t.prepend(i);const fl=t.children[2],kn=t.children[3];
  const lim=()=>[+i.min,+i.max],two=()=>+i.min<0,pow=o.pow||1,toP=v=>{const[a,b]=lim();return two()?.5+.5*Math.sign(v)*Math.pow(Math.min(1,Math.abs(v)/b),1/pow):b>a?Math.pow((v-a)/(b-a),1/pow):0},toV=p=>{const[a,b]=lim();return two()?Math.sign(p-.5)*Math.pow(Math.abs(p-.5)*2,pow)*b:a+(b-a)*Math.pow(p,pow)};
  const paint=()=>{const p=cl(toP(+i.value),0,1),z=two()?.5:0;kn.style.left=p*100+'%';fl.style.left=Math.min(p,z)*100+'%';fl.style.width=Math.abs(p-z)*100+'%'};
  const set=v=>{i.value=v;if(i.oninput)i.oninput({target:i});paint()},end=()=>{if(i.onchange)i.onchange({target:i})};
  let g=null,last=0;t.classList.toggle('mid',two());
  const row=t.parentNode,fineTag=f=>{row.classList.toggle('fine',f<.99);row.dataset.fine=f<.2?'very fine':'fine'};
  t.onpointerdown=e=>{if(i.disabled||e.button)return;try{t.setPointerCapture(e.pointerId)}catch(_){}g={x:e.clientX,y:e.clientY,lx:e.clientX,p:toP(+i.value),on:false,w:t.clientWidth};const q=g;setTimeout(()=>{if(g===q&&!q.on){q.held=true;t.classList.add('act')}},220)};   // a short hold takes the slider, then the finger may also move away first
  t.addEventListener('touchmove',e=>{if(g&&(g.on||g.held)&&e.cancelable)e.preventDefault()},{passive:false});   // or the panel would scroll
  t.onpointermove=e=>{
    if(!g)return;if(!g.on){if(Math.abs(e.clientX-g.x)<4&&!(g.held&&Math.abs(e.clientY-g.y)>4))return;g.on=true;if(o.start)o.start();g.lx=e.clientX;t.classList.add('act');return}
    const away=Math.max(0,Math.abs(e.clientY-g.y)-28),f=Math.max(.06,1/(1+away/30));fineTag(f);
    g.p=cl(g.p+(e.clientX-g.lx)/g.w*f,0,1);g.lx=e.clientX;let v=toV(g.p);if(two()&&Math.abs(g.p-.5)<.008*f)v=0;set(v)};
  const up=e=>{if(!g)return;const q=g;g=null;t.classList.remove('act');row.classList.remove('fine');
    if(q.on){last=0;end();return}if(e.type!=='pointerup')return;
    if(e.timeStamp-last<380&&o.def!=null){last=0;set(o.def);end();return}
    last=e.timeStamp;const d=e.clientX-t.getBoundingClientRect().left-toP(+i.value)*q.w;if(o.start)o.start();if(Math.abs(d)>16){const n=o.nudge||+i.step||1;set(cl(Math.round((+i.value+Math.sign(d)*n)/n)*n,...lim()));end()}};
  t.onpointerup=up;t.onpointercancel=up;i._paint=paint;paint();return t;
}

/* ---------- history ---------- */
const snap=()=>({N,layers:layers.map(l=>({...l}))});
function save(){if(sel)tagged(sel);hist.push(snap());if(hist.length>50)hist.shift();redo=[]}
function restore(s){const id=sel&&sel.uid;N=s.N;layers=s.layers;sel=id&&layers.find(L=>L.uid===id)||null;if(multi){const k=new Set(multi.map(L=>L.uid));multi=layers.filter(L=>L.uid&&k.has(L.uid))}lift=null;cropMode=false;act=cl(act,0,N-1);sync();settle()}
$('undo').onclick=()=>{const s=hist.pop();if(!s)return;redo.push(snap());restore(s)};
$('redo').onclick=()=>{const s=redo.pop();if(!s)return;hist.push(snap());restore(s)};

/* ---------- layers ---------- */
const mkP=(o={})=>({t:'p',m:null,X:0,Y:0,w:400,h:400,rot:0,cz:1,cx:0,cy:0,bw:D.bw,bc:D.bc,r:D.r,fx:0,fy:0,...o});
function rrect(c,x,y,w,h,r){c.beginPath();r=Math.max(0,Math.min(r,w/2,h/2));c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h)}
// geometry of the picture inside its frame (cover fit x zoom); mx/my = how far it can slide
function mrect(L){
  if(!L.m||!L.m.el)return null;const[mw,mh]=sz(L.m.el);if(!mw)return null;
  const iw=L.w-2*L.bw,ih=L.h-2*L.bw;if(iw<=0||ih<=0)return null;
  const k=Math.max(iw/mw,ih/mh)*L.cz,dw=mw*k,dh=mh*k;return{iw,ih,dw,dh,mx:(dw-iw)/2,my:(dh-ih)/2,k};
}
// What to paint for a photo or video. iOS often paints nothing for a paused video, so a paused one is drawn from its saved still (m.still).
const pic=m=>m.fx?m.fx:m.type==='video'&&m.still&&(m.el.paused||m.cold||m.el.readyState<2)&&!m.rec?m.still:m.el;
/* Noise reduction: a cleaned copy (denoise.js) is worked out once per photo and kept in the storage (cleaned()), the sliders only mix it in. c: undefined while it is being made or fetched, null if it didn't work. The photo then stays as it is and the panel says why.
   Only two whole copies stay in memory; off: taken out, but its small version s is still there for the sliders. */
const cleans=new Map(),noisy=L=>!!(L.m&&L.m.type!=='video'&&(lookVal(L.look,'nr')||lookVal(L.look,'nc')||L.look&&L.look.ms&&L.look.ms.some(m=>!m.off&&m.look&&m.look.nr>0))),
  raw=k=>({...k,nr:0,nc:0,...k.ms?{ms:k.ms.map(m=>m.look&&m.look.nr?{...m,look:{...m.look,nr:0}}:m)}:{}}),   // a look without noise reduction
  mkOf=(k,m,s)=>k.ms&&m.type!=='video'?Masks.get(k.ms,m.el,s>SMALL||fine?2048:1024):null,cleaning=()=>[...cleans.values()].some(e=>e.c===undefined&&!e.off);
function clean(m){
  let e=cleans.get(m);if(e&&!e.off){cleans.delete(m);cleans.set(m,e);return e}   // the one used last stands at the end
  const[w,h]=sz(m.el),k=Math.min(1,Math.sqrt(12.3e6/(w*h)),4300/Math.max(w,h)),W=Math.round(w*k),h1=Math.round(h*k);e={s:e&&e.s};cleans.delete(m);cleans.set(m,e);
  e.p=cleaned(m,W,h1,W/w,h1/h,0,0,W,h1,()=>cleans.get(m)===e).then(c=>{
    if(cleans.get(m)!==e){if(c)c.width=0;return}
    e.c=c;dirty=true;noiseNote();const on=new Set([...onScr.keys()].map(L=>L.m));for(const[a,q]of[...cleans].filter(([,q])=>q.c).sort((a,b)=>on.has(a[0])-on.has(b[0])).slice(0,-2)){smallOf(a,q);q.c.width=0;q.c=undefined;q.off=true}
    for(const[a]of[...cleans].filter(([,q])=>q.off).slice(0,-4))forget(a);
  });
  return e;
}
/* The part x,y,w,h of photo m without noise, at the size W x H (kx,ky: how much smaller than the photo). It is put together from squares of TILE points. Each one is worked out once and kept in the storage as
   den:<photo>:<version of the noise reduction>:<W>:<column>:<row>, so it is there again after other photos, at another place and when the app is opened the next time.
   pend: squares that are just being written. What is ready when the person moves on is kept too. */
const TILE=512,pend=new Map(),denOf=id=>IDBKeyRange.bound('den:'+id+':','den:'+id+';');
async function cleaned(m,W,Hh,kx,ky,x,y,w,h,alive){
  const out=mkc(w,h),z=out.getContext('2d'),key='den:'+m.id+':'+Denoise.v+':'+W+':',all=[],x0=Math.floor(x/TILE),x1=Math.ceil((x+w)/TILE);w=out.width;h=out.height;
  for(let j=Math.floor(y/TILE);j<Math.ceil((y+h)/TILE);j++)for(let i=x0;i<x1;i++){const t={i,j,k:key+i+':'+j},p=pend.get(t.k);if(p)z.putImageData(p,i*TILE-x,j*TILE-y);else all.push(t)}
  await idbOp('readonly',s=>{all.forEach(t=>{const r=s.get(t.k);r.onsuccess=()=>{t.b=r.result}})}).catch(()=>{});
  const have=all.filter(t=>t.b);for(let n=0;n<have.length&&alive();n+=8)await Promise.all(have.slice(n,n+8).map(async t=>{try{const b=await createImageBitmap(new Blob([t.b],{type:'image/png'}));z.drawImage(b,t.i*TILE-x,t.j*TILE-y);b.close();t.ok=true}catch(e){}t.b=null}));
  // what is missing, as few rectangles as possible: neighbours in a row, then equal rows below each other
  const miss=all.filter(t=>!t.ok),box=[];let run=null;
  for(const t of miss){if(run&&run.j===t.j&&run.i+run.n===t.i)run.n++;else box.push(run={i:t.i,j:t.j,n:1,r:1})}
  for(let a=0;a<box.length;a++)for(let b=a+1;b<box.length;b++)if(box[b].i===box[a].i&&box[b].n===box[a].n&&box[b].j===box[a].j+box[a].r){box[a].r+=box[b].r;box.splice(b--,1)}
  if(!box.length||!alive()){if(alive())return out;out.width=0;return null}
  const t0=performance.now(),total=miss.length,[pw,ph]=sz(m.el);let said=false,at=0,done=0,ok=true;const t=setInterval(()=>{if(busy&&alive()){exP=Math.max(exP,exSpan[0]+(exSpan[1]-exSpan[0])*(done+at)/total);return}if(!busy&&alive()&&performance.now()-t0>500){said=true;say('Removing the noise… '+Math.round((done+at)/total*100)+' %',true)}},250);
  for(const q of box){
    // the source: the rectangle and 64 points around it, which the network looks at
    const a=q.i*TILE,b=q.j*TILE,c=Math.min(W,a+q.n*TILE),d=Math.min(Hh,b+q.r*TILE),X=Math.max(0,a-64),Y=Math.max(0,b-64),sw=Math.min(W,c+64)-X,sh=Math.min(Hh,d+64)-Y,whole=sw===W&&sh===Hh;let src=m.el;
    if(!whole){src=mkc(sw,sh);const g=src.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(m.el,X/kx,Y/ky,sw/kx,sh/ky,0,0,sw,sh)}
    ok=await Denoise.run(src,sw,sh,alive,v=>{at=v*q.n*q.r},whole?undefined:{src:m.el,k:kx,w:pw,h:ph},{x:a-X,y:b-Y,w:c-a,h:d-b},(o,u,v)=>{
      u+=X;v+=Y;if(out.width)z.putImageData(o,u-x,v-y);
      for(let r=0;r<o.height;r+=TILE)for(let s=0;s<o.width;s+=TILE){const w=Math.min(TILE,o.width-s),h=Math.min(TILE,o.height-r),p=new ImageData(w,h);for(let l=0;l<h;l++)p.data.set(o.data.subarray(4*((r+l)*o.width+s),4*((r+l)*o.width+s+w)),4*l*w);keepDen(m,key+(u+s)/TILE+':'+(v+r)/TILE,p)}
    });
    if(!whole)src.width=0;if(!ok)break;done+=q.n*q.r;at=0;
  }
  clearInterval(t);if(said&&!busy)say('');if(ok)return out;out.width=0;return null;
}
async function keepDen(m,k,d){
  pend.set(k,d);try{const b=m.gone?null:await Denoise.png(d);if(b&&!m.gone){await idbOp('readwrite',s=>{s.put(b,k)},true);if(m.gone)await idbOp('readwrite',s=>{s.delete(k)})}}catch(e){}   // no room: then only for now
  if(pend.get(k)===d)pend.delete(k);
}
// Cleaned copies nobody needs: of an older noise reduction, of photos that are gone, and of photos of this project whose noise reduction was switched off
async function tidyDen(){
  try{const l=(await idbOp('readonly',s=>s.getAllKeys())).map(String),ids=new Set(l.filter(k=>k.startsWith('media:')).map(k=>k.slice(6))),off=new Set(pool.filter(m=>!layers.some(L=>L.m===m&&noisy(L))).map(m=>''+m.id)),
    old=l.filter(k=>{if(!k.startsWith('den:'))return false;const[,id,v]=k.split(':');return v!==Denoise.v||!ids.has(id)||off.has(id)});if(old.length)await idbOp('readwrite',s=>{old.forEach(k=>s.delete(k))})}catch(e){}
}
function noiseNote(){if(tool==='edit'&&tabNow()==='mask'){mkNote();return}const n=$('nrNote'),L=lookT()[0],e=L&&L.m&&noisy(L)&&cleans.get(L.m);n.hidden=!(e&&e.c===null);if(!n.hidden)n.textContent='Noise reduction didn’t work on this device ('+(Denoise.why||'unknown')+'). Move the slider to try again. If this stays, send a screenshot of this line.'}
function forget(m){noNear(m);const e=cleans.get(m);cleans.delete(m);if(e){if(e.c)e.c.width=0;if(e.s)e.s.forEach(c=>{c.width=0})}}
// small copies of the photo and of its cleaned version, so that the sliders move smoothly
function smallOf(m,e){
  const[a,b]=sz(m.el),k=Math.min(1,SMALL/Math.max(a,b)),w=Math.round(a*k),h=Math.round(b*k);if(!e.s)e.s=[m.el,e.c].map(q=>{const c=mkc(w,h),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(q,0,0,w,h);c.big=Math.max(...sz(m.el));return c});return e.s;
}
/* The photo with its look (see look.js), worked out once and kept. On screen: a small version while something changes, and as soon as it rests one that is as sharp as the photo itself. Exports use the size they need. */
const looks=new Map(),rest=new WeakMap(),SMALL=1400,ROOM=4e7;let fine=false,before=false,restT=0,drawn=0;   // ROOM: about 160 MB
function dropLooks(){looks.forEach(c=>{c.width=0});looks.clear();noNear()}
const kept=id=>{const o=looks.get(id);if(o){looks.delete(id);looks.set(id,o);o.n=drawn}return o};
const fingers=new Map();   // on the glass now
addEventListener('pointerdown',e=>fingers.set(e.pointerId,performance.now()),true);['pointerup','pointercancel'].forEach(n=>addEventListener(n,e=>fingers.delete(e.pointerId),true));
const TINY=700,largeOf=(w,h,need)=>{const big=Math.max(w,h);return Math.floor(Math.min([2000,2900,4300].find(s=>s>need*.93)||4300,big*Math.min(1,Math.sqrt(12.3e6/(w*h)))))};   // the size for the editor: at most 12 megapixels
function rested(L,k,of=rest){
  let r=of.get(L);const now=performance.now();if(!r||r.k!==k||[...fingers.values()].some(t=>now-t<15000))of.set(L,r={k,t:now});if(now-r.t>=250)return true;
  clearTimeout(restT);restT=setTimeout(()=>{dirty=true},260);return false;
}
// fr: where the photo is in its frame (frameOf), for the vignette
function picL(c,L,dw,dh,fr){
  const m=L.m,p=pic(m);if(!lookOn(L.look)||before)return p;
  const live=p.tagName==='VIDEO'||p===m.fx,[w,h]=p.tagName==='CANVAS'?[p.width,p.height]:sz(p),T=c.getTransform(),big=Math.max(w,h),need=Math.ceil(Math.max(dw,dh)*Math.hypot(T.a,T.b));if(!w||live&&!m.fx&&m.el.readyState<2)return p;
  if(live){   // a playing video: worked out again only when a new frame has arrived
    const size=Math.min(big,fine?need:1000),key=size+'|'+lookKey(L.look),fk=fr+'',f=m.hasF?m.fr:m.el.currentTime,lv=m.lv||(m.lv=new Map());let e=lv.get(key);if(e&&e.f===f&&e.fk===fk)return e.c;
    const o=Look.run(p,null,w*size/big,h*size/big,L.look,m.lst||(m.lst={}),null,null,fr);if(!o)return p;
    if(!e){if(lv.size>2)lv.delete(lv.keys().next().value);lv.set(key,e={c:mkc(o.width,o.height)})}
    e.f=f;e.fk=fk;const x=e.c.getContext('2d');x.globalCompositeOperation='copy';x.drawImage(o,0,0);return e.c;
  }
  const of=m.id+(m.type==='video'?'v'+m.sv:'')+'|',at='|'+(fr||'')+'|',id=of+lookKey(L.look)+at;const most=big*Math.min(1,Math.sqrt(12.3e6/(w*h)));
  let small=Math.min(big,SMALL),o;if(!fine&&big>TINY&&(need<=TINY*.93||looks.has(id+TINY)&&!rested(L,id+small))&&!looks.has(id+small))small=TINY;   // many photos at once: tiny ones, or they wouldn't all fit
  let size=fine?Math.floor(Math.min(need,most)):small;
  if(!fine&&c===cx&&need>small){   // the editor itself: full sharpness once nothing moves, as long as there is room for it
    size=largeOf(w,h,need);o=kept(id+size);if(o)return o;if(!rested(L,id+size)||!(onScr.get(L)||{big:true}).big)size=small;
  }
  o=kept(id+size);if(o)return o;
  let look=L.look,den=null,src=p,k=size/big,name=id+size;
  if(noisy(L)){
    const q=cleans.get(m),e=!q&&!fine&&c!==cx&&c!==wctx?{}:q&&q.off&&size===small?q:clean(m);den=e.c;   // the small version is enough: the large one stays in the storage. Covers and previews of slides take what is there, no cleaning starts for them
    if(den===undefined&&e.s){k=small/big;name=id+small;o=kept(name);if(o)return o;[src,den]=e.s}
    else if(den===undefined){for(const q of looks.keys())if(q.startsWith(id))return kept(q);look=raw(look);if(!lookOn(look))return p;name=of+lookKey(look)+at+small;o=kept(name);if(o)return o;k=small/big}   // not ready yet: the look without it
    else if(den===null){look=raw(look);if(!lookOn(look))return p}
    else if(size===small)[src,den]=smallOf(m,e);
  }
  o=Look.run(src,m.type==='video'?p:m,w*k,h*k,look,null,den,null,fr,mkOf(look,m,size));if(!o)return p;
  o.n=drawn;o.fix=fine&&!!den;looks.set(name,o);let sum=0;looks.forEach(q=>sum+=q.width*q.height);
  for(const now of[false,true])for(const[k,q]of looks){if(sum<=ROOM)break;if(q===o||q.fix||!now&&q.n>=drawn-1)continue;sum-=q.width*q.height;q.width=0;looks.delete(k)}   // first those that are not on the screen
  return o;
}
/* The whole photo is only worked out at up to 12 megapixels. Where that isn't enough (zoomed in, or a large export of a small part), the part that is visible is worked out again at the photo's own size and painted over it.
   near: layer -> the part {x,y,w,h: 0..1 of the photo, s: size, src, den: its cleaned copy, k: the look of c, c: the result} */
const near=new Map(),nearT=new WeakMap();
function noNear(m){for(const[L,e]of near)if(!m||L.m===m){near.delete(L);noNearE(e)}}
function nearL(c,L,x,y,dw,dh,p,fr){
  const m=L.m;if(p===m.el||m.type==='video'||before||!lookOn(L.look)||!(fine||c===cx))return null;
  const[w,h]=sz(m.el),big=Math.max(w,h),T=c.getTransform(),need=Math.max(dw,dh)*Math.hypot(T.a,T.b),have=Math.max(p.width,p.height);
  if(Math.min(big,need)<have*1.08){const e=!fine&&near.get(L);if(e){near.delete(L);noNearE(e)}return null}
  if(!fine&&!(onScr.get(L)||{}).near)return null;
  if(!fine&&have<Math.min(4290,big*Math.sqrt(12.3e6/(w*h))-2))return null;   // the whole comes first
  const I=T.inverse(),[W,Hh]=c.box||[c.canvas.width,c.canvas.height],q=[[0,0],[W,0],[0,Hh],[W,Hh]].map(([a,b])=>I.transformPoint({x:a,y:b})),X=q.map(p=>p.x),Y=q.map(p=>p.y);   // what the canvas shows, seen from the layer
  const x0=Math.max(x,-L.w/2,Math.min(...X)),x1=Math.min(x+dw,L.w/2,Math.max(...X)),y0=Math.max(y,-L.h/2,Math.min(...Y)),y1=Math.min(y+dh,L.h/2,Math.max(...Y));if(x1-x0<1e-3||y1-y0<1e-3)return null;
  const v={x:(x0-x)/dw,y:(y0-y)/dh,w:(x1-x0)/dw,h:(y1-y0)/dh},key=lookKey(L.look)+(fr||'');let e=near.get(L);
  const covers=e&&e.x<=v.x+1e-4&&e.y<=v.y+1e-4&&e.x+e.w>=v.x+v.w-1e-4&&e.y+e.h>=v.y+v.h-1e-4&&(e.s>=Math.min(big,need)*.93||e.max);
  if(covers&&e.k===key)return e;const old=e&&e.k===key?e:null;
  if(!fine&&!rested(L,[view.x,view.y,view.z,key].join(),nearT))return old;
  if(!covers){
    // a little more than is visible, so that moving a bit costs nothing. The rim (g) is only there for the tools that look around a point
    const nr=noisy(L),a={};let f,s=need>big*.6?big:Math.min(big,need*1.2);if(nr){s=big;while(s*.75>=Math.max(Math.min(big,need)*.93,have*1.3))s*=.75;s=Math.round(s)}   // with noise reduction only a few sizes, so that the kept squares fit again
    for(const o of fine?[0]:nr?[.12,0]:[.12]){a.x=Math.max(0,v.x-v.w*o);a.y=Math.max(0,v.y-v.h*o);a.w=Math.min(1,v.x+v.w*(1+o))-a.x;a.h=Math.min(1,v.y+v.h*(1+o))-a.y;f=Math.sqrt(12.3e6/(a.w*w*a.h*h));if(f*big>=s)break}
    const max=f*big<s;if(max)s=nr?Math.round(big*.95**Math.ceil(Math.log(f)/Math.log(.95))):f*big;if(s<have*1.08)return old;
    const k=s/big,fw=w*k,fh=h*k,g=Math.ceil(s/35),px=Math.floor(a.x*fw),py=Math.floor(a.y*fh),pw=Math.ceil((a.x+a.w)*fw)-px,ph=Math.ceil((a.y+a.h)*fh)-py,rx=Math.max(0,px-g),ry=Math.max(0,py-g),rw=Math.min(Math.round(fw),px+pw+g)-rx,rh=Math.min(Math.round(fh),py+ph+g)-ry;
    if(e){near.delete(L);noNearE(e)}else if(!fine){const may=l=>(onScr.get(l)||{}).near?1:0;for(const[l,q]of[...near].sort((a,b)=>may(a[0])-may(b[0])).slice(0,-1)){near.delete(l);noNearE(q)}}
    e={x:px/fw,y:py/fh,w:pw/fw,h:ph/fh,s,max,fw,fh,px,py,pw,ph,rx,ry,rw,rh,src:mkc(rw,rh)};near.set(L,e);const z=e.src.getContext('2d');z.imageSmoothingQuality='high';z.drawImage(m.el,rx/k,ry/k,rw/k,rh/k,0,0,rw,rh);e.src.big=big;
  }
  let look=L.look;
  if(noisy(L)){
    const c=cleans.get(m);if(c&&c.c===null)look=raw(look);
    else if(e.den===undefined){if(!e.p)e.p=cleaned(m,Math.round(e.fw),Math.round(e.fh),e.s/big,e.s/big,e.rx,e.ry,e.rw,e.rh,()=>near.get(L)===e).then(c=>{if(near.get(L)!==e){if(c)c.width=0;return}e.den=c;dirty=true});return null}
    else if(!e.den)return null;
  }
  const o=Look.run(e.src,m,e.rw,e.rh,look,null,e.den,{x:e.rx/e.fw,y:e.ry/e.fh,w:e.rw/e.fw,h:e.rh/e.fh,src:m.el},fr,mkOf(look,m,1e9));if(!o)return null;
  if(!e.c)e.c=mkc(e.pw,e.ph);const z=e.c.getContext('2d');z.globalCompositeOperation='copy';z.drawImage(o,e.rx-e.px,e.ry-e.py);o.width=0;e.k=key;return e;
}
function noNearE(e){[e.src,e.den,e.c].forEach(c=>{if(c)c.width=0})}
// before an export: every photo with noise reduction in this part is worked out, one after the other
async function readyFor(x0,w,s){
  const c=mkc(1,1).getContext('2d');c.setTransform(s,0,0,s,-x0*s,0);c.box=[w*s,H()*s];
  const l=layers.filter(L=>L.t==='p'&&noisy(L)&&shown(L.m)&&seenIn(L,x0,w));
  for(const[i,L]of l.entries()){if(exStop)return;exSpan=[i,i+1].map(v=>.6*v/l.length);await clean(L.m).p;drawL(c,L,false);const e=near.get(L);if(e&&e.p)await e.p}
}
// Steady video (see steady.js): the correction for the frame that is on screen now
let rawV=false;   // true while the user compares with the shaky original
function steadyOf(m){
  if(m.type!=='video'||!m.sb||!m.path)return null;const r=range(m),k=m.sb.amt+'|'+!!m.sb.f+'|'+r.s+'|'+r.e+'|'+m.path.id+'|'+m.sb.cap;
  if(m.solK!==k){m.solK=k;m.sol=Steady.solve(m.path,m.sb.amt,m.sb.f,r.s,r.e,1+(m.sb.cap||35)/100)}return m.sol;
}
function steadyAt(m){const o=rawV?null:steadyOf(m);if(!o)return null;return pic(m)===m.still?Steady.at(o,m.stT||0,false):Steady.at(o,m.hasF?m.mt:m.el.currentTime,!!m.hasF)}
/* Vignette follows the frame, not the photo, like Lightroom's. This says where a point of the photo (0..1) is in the frame, as Look.run wants it. x,y,dw,dh: the box of the photo, k: correction of a steady video.
   Rounded, so that a frame that rests gives the same numbers every time */
function frameOf(L,x,y,dw,dh,k){
  if(!L.look||!L.look.vg)return null;const W=(L.w-2*L.bw)/2,h=(L.h-2*L.bw)/2,a=k?k.z*k.s*Math.cos(k.r):1,b=k?k.z*k.s*Math.sin(k.r):0,X=x+dw/2+(k?k.z*k.x*dw:0),Y=y+dh/2+(k?k.z*k.y*dh:0);
  return[a*dw/W,-b*dh/W,(X-a*dw/2+b*dh/2)/W,b*dw/h,a*dh/h,(Y-b*dw/2-a*dh/2)/h].map(v=>Math.round(v*2000)/2000);
}
// paints the photo or video frame of L into the box x,y,dw,dh. plain: without the vignette (while cropping)
function put(c,L,x,y,dw,dh,plain){
  if(plain&&L.look&&L.look.vg)L={...L,look:{...L.look,vg:0}};
  const k=steadyAt(L.m),fr=frameOf(L,x,y,dw,dh,k),p=picL(c,L,dw*(k?k.z:1),dh*(k?k.z:1),fr);if(!k){c.drawImage(p,x,y,dw,dh);const e=nearL(c,L,x,y,dw,dh,p,fr);if(e)c.drawImage(e.c,x+dw*e.x,y+dh*e.y,dw*e.w,dh*e.h);return}
  c.save();c.beginPath();c.rect(x,y,dw,dh);c.clip();c.translate(x+dw/2,y+dh/2);c.scale(k.z,k.z);c.translate(k.x*dw,k.y*dh);c.rotate(k.r);c.scale(k.s,k.s);c.drawImage(p,-dw/2,-dh/2,dw,dh);c.restore();
}
const shown=m=>m.type==='video'?!!m.still||m.el.readyState>=2&&!m.el.paused:m.el.complete&&m.el.naturalWidth>0;
function waiting(c,m,iw,ih,u){
  c.fillStyle='#5b6577';c.fillRect(-iw/2,-ih/2,iw,ih);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';
  c.font='600 '+Math.min(60,u*.1)+'px sans-serif';c.fillText(m.bad?'Can’t be opened':m.hurt?'Repairing…':needTap.has(m)?'Tap to load':'Loading…',0,0);
  if(m.bad){c.font='500 '+Math.min(40,u*.065)+'px sans-serif';c.fillText('Tap to try again',0,Math.min(70,u*.12))}
}
function drawL(c,L,ui,al){
  c.save();c.globalAlpha=al==null?1:al;c.translate(L.X,L.Y);c.rotate(L.rot);c.scale(L.fx?-1:1,L.fy?-1:1);
  if(L.t==='t'){
    c.font='700 '+L.size+'px '+FONTS[L.f||'sans'];c.textAlign='center';c.textBaseline='middle';
    L.w=c.measureText(L.s||' ').width+30;L.h=L.size*1.3;c.fillStyle=L.color;c.fillText(L.s,0,0);
    if(ui&&!L.s){c.setLineDash([12,10]);c.lineWidth=4;c.strokeStyle='rgba(120,130,150,.8)';c.strokeRect(-L.w/2,-L.h/2,L.w,L.h)}
  }else{
    if(!L.m&&!ui&&!ghost){c.restore();return}   // empty frames are only a help while editing
    const b=L.bw,iw=L.w-2*b,ih=L.h-2*b,u=Math.min(L.w,L.h);
    if(L.sd&&L.m){   // soft shadow only: the shape itself is drawn far outside
      const T=c.getTransform(),z=Math.hypot(T.a,T.b),f=L.sd/100,far=30000;c.save();c.setTransform(T.a,T.b,T.c,T.d,T.e-far,T.f);
      c.shadowColor='rgba(0,0,0,'+(.2+.4*f)+')';c.shadowBlur=(14+70*f)*z;c.shadowOffsetX=far;c.shadowOffsetY=(4+22*f)*z;c.fillStyle='#000';rrect(c,-L.w/2,-L.h/2,L.w,L.h,L.r);c.fill();c.restore()}
    if(L.tr&&L.m)c.globalAlpha*=1-L.tr/100;
    if(b>0){rrect(c,-L.w/2,-L.h/2,L.w,L.h,L.r);if(L.tr&&iw>0&&ih>0){c.save();c.beginPath();
        const hole=new Path2D();hole.rect(-L.w/2,-L.h/2,L.w,L.h);if(hole.roundRect)hole.roundRect(-iw/2,-ih/2,iw,ih,Math.max(0,Math.min(L.r-b,iw/2,ih/2)));else hole.rect(-iw/2,-ih/2,iw,ih);c.clip(hole,'evenodd');rrect(c,-L.w/2,-L.h/2,L.w,L.h,L.r)}
      c.fillStyle=L.bc;c.fill();if(L.tr&&iw>0&&ih>0)c.restore()}
    if(iw>0&&ih>0){
      c.save();rrect(c,-iw/2,-ih/2,iw,ih,L.r-b);c.clip();
      if(L.m){const r=mrect(L);if(!r||!shown(L.m)){if(ui)waiting(c,L.m,iw,ih,u)}else{L.cx=cl(L.cx,-1,1);L.cy=cl(L.cy,-1,1);put(c,L,-r.dw/2+L.cx*r.mx,-r.dh/2+L.cy*r.my,r.dw,r.dh)}}
      else if(ui||ghost){c.fillStyle='rgba(120,130,150,.22)';c.fillRect(-iw/2,-ih/2,iw,ih);
        c.setLineDash([16,12]);c.lineWidth=5;c.strokeStyle='rgba(120,130,150,.9)';c.strokeRect(-iw/2+3,-ih/2+3,iw-6,ih-6);
        c.fillStyle='rgba(120,130,150,.95)';c.font='700 '+Math.min(110,u*.4)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('+',0,0)}
      c.restore();
    }
  }
  c.restore();
}
// t:'b' = background of one slide {c1,c2,k,n}: slide k of a blend that runs over n slides
function drawBack(c,L){
  const x=slideOf(L)*U;
  if(L.c2){const g=c.createLinearGradient(x-L.k*U,0,x+(L.n-L.k)*U,0);g.addColorStop(0,L.c1);g.addColorStop(1,L.c2);c.fillStyle=g}else c.fillStyle=L.c1;
  c.fillRect(x,0,U,H());
}
const K=()=>1/view.z;   // slide units per screen pixel
const TURN=15;   // radius of the button for turning, screen pixels
function handles(L){
  const k=K(),co=Math.cos(L.rot),si=Math.sin(L.rot),w=(x,y)=>({x:L.X+x*co-y*si,y:L.Y+x*si+y*co});
  // The button for turning is below the photo, or below the slide when the photo reaches over its edge: never on the picture. Without room for it, it is left out (two fingers still turn the photo).
  const out=(x0,y0,x1,y1)=>Math.min(si>1e-6?(L.X-x0)/si:si<-1e-6?(L.X-x1)/si:1e9,co>1e-6?(y1-L.Y)/co:co<-1e-6?(y0-L.Y)/co:1e9);   // how far down from the middle of the photo to the edge of a rectangle
  const m=TURN+2,seen=Math.max(0,Math.min(L.h/2,out(0,0,N*U,H()))),end=out(view.x+m*k,view.y+m*k,view.x+(cv.clientWidth-m)*k,view.y+(cv.clientHeight-m)*k),at=Math.min(seen+34*k,end),turning=drag&&drag.h&&drag.h.n==='rot'&&drag.L===L;
  // sx,sy: which side or corner it pulls. Side handles are left out when the photo is too small on screen to tell them apart.
  const hs=at>=seen+(TURN+6)*k||turning?[{n:'rot',...w(0,at)}]:[],add=(sx,sy)=>{const x=sx*L.w/2,y=sy*L.h/2,b=sx&&sy?0:Math.min(26*k,.36*(sx?L.h:L.w))/2;hs.push({n:'size',sx,sy,...w(x,y),a:w(x-(sy?b:0),y-(sx?b:0)),b:w(x+(sy?b:0),y+(sx?b:0))})};   // a,b: the two ends of the bar on a side
  for(const sx of[-1,1])for(const sy of[-1,1])add(sx,sy);
  if(L.t==='p'){if(L.h*view.z>76){add(-1,0);add(1,0)}if(L.w*view.z>76){add(0,-1);add(0,1)}}
  return hs;
}
// nearest handle under the finger; on small photos they reach less far inward, so the middle can still be dragged
function hitH(L,x,y){
  const k=K(),inside=hit(L,x,y),far=(inside?cl(Math.min(L.w,L.h)*view.z*.28,9,24):24)*k;let best=null,bd=far;
  for(const h of handles(L)){const a=h.a||h,b=h.b||h,vx=b.x-a.x,vy=b.y-a.y,q=vx*vx+vy*vy,t=q?cl(((x-a.x)*vx+(y-a.y)*vy)/q,0,1):0,d=Math.hypot(a.x+vx*t-x,a.y+vy*t-y);if(d<bd){bd=d;best=h}}return best;
}
// Pull one side or corner: the opposite side or corner stays exactly where it is.
function resizeFrom(g,l){
  const L=g.L,{sx,sy}=g.h,c=Math.cos(L.rot),s=Math.sin(L.rot),dx=l.x-g.sx,dy=l.y-g.sy,w0=g.w0,h0=g.h0;
  let w=w0+sx*(dx*c+dy*s),h=h0+sy*(-dx*s+dy*c),mw=1e9,mh=1e9;const fx=L.fx?-1:1,fy=L.fy?-1:1,a=g.anc;
  if(a){mw=sx*fx*a.ax+a.dw/2+w0/2+L.bw;mh=sy*fy*a.ay+a.dh/2+h0/2+L.bw}   // cropping: not past the edge of the photo
  if(sx&&sy){
    let r=(w*w0+h*h0)/(w0*w0+h0*h0);
    if(L.t==='t'){L.size=cl(g.s0*Math.max(.05,r),20,400);w=(w0-30)*L.size/g.s0+30;h=L.size*1.3}
    else{r=Math.max(r,60/Math.min(w0,h0));[w,h]=snapSize(g,w0*r,h0*r);if(a){const m=Math.min(1,mw/w,mh/h);if(m<1){w*=m;h*=m;guides=[]}}}
  }else{[w,h]=snapSize(g,w,h);if(sx&&w>mw||sy&&h>mh)guides=[];w=sx?cl(w,60,Math.max(60,mw)):w0;h=sy?cl(h,60,Math.max(60,mh)):h0}
  const ox=sx*(w-w0)/2,oy=sy*(h-h0)/2;
  L.w=w;L.h=h;L.X=g.X0+ox*c-oy*s;L.Y=g.Y0+ox*s+oy*c;
  if(a)applyAnchor(L,{kabs:a.kabs,ax:a.ax-fx*ox,ay:a.ay-fy*oy});
}
const loc=(L,x,y)=>{const dx=x-L.X,dy=y-L.Y,c=Math.cos(L.rot),s=Math.sin(L.rot);return{x:dx*c+dy*s,y:-dx*s+dy*c}};
const hit=(L,x,y,pad=0)=>{const p=loc(L,x,y);return Math.abs(p.x)<=L.w/2+pad&&Math.abs(p.y)<=L.h/2+pad};

/* ---------- drawing ---------- */
const turnI=new Path2D(IC.turn);
function turnBtn(c,h,k){   // the button under a selected photo: a white circle with an arrow
  c.save();c.translate(h.x,h.y);c.scale(k,k);c.beginPath();c.arc(0,0,TURN,0,7);c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=6*(c.canvas.width/(cv.clientWidth||1));c.fillStyle='#fff';c.fill();c.shadowColor='transparent';
  c.lineWidth=1;c.strokeStyle='rgba(0,0,0,.12)';c.stroke();c.scale(.72,.72);c.translate(-12,-12);c.lineWidth=2.2;c.lineCap=c.lineJoin='round';c.strokeStyle='#16181d';c.stroke(turnI);c.restore();
}
// Draws the region starting at (x0,y0) in slide units at scale s. ui=true is the editor view (guides, handles, crop overlay).
function drawR(c,x0,y0,s,ui){
  const Hh=H(),k=1/view.z;
  if(ui){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,c.canvas.width,c.canvas.height)}
  c.setTransform(s,0,0,s,-x0*s,-y0*s);
  if(st.grad){const g=c.createLinearGradient(0,0,N*U,0);g.addColorStop(0,st.bg);g.addColorStop(1,st.bg2);c.fillStyle=g}else c.fillStyle=st.bg;
  c.save();if(ui){c.shadowColor='rgba(0,0,0,.3)';c.shadowBlur=14*(c.canvas.width/(cv.clientWidth||1))}c.fillRect(0,0,N*U,Hh);c.restore();
  c.save();if(ui){c.beginPath();c.rect(0,0,N*U,Hh);c.clip()}
  layers.forEach(L=>{if(L.t==='b')drawBack(c,L)});   // slide backgrounds that came with a template, always at the very bottom
  const w=c.canvas.width/s,h=c.canvas.height/s;layers.forEach(L=>L.t!=='b'&&(L.t!=='p'||inBox(L,x0,y0,w,h))&&drawL(c,L,ui,lift&&ui&&L===lift.L?.3:1));
  c.restore();
  if(!ui)return;
  c.save();c.setLineDash([20*k,14*k]);c.lineWidth=2*k;c.strokeStyle='rgba(120,130,150,.8)';
  for(let j=1;j<N;j++){c.beginPath();c.moveTo(j*U,0);c.lineTo(j*U,Hh);c.stroke()}
  c.setLineDash([]);
  c.lineWidth=2*k;c.strokeStyle=ACC;guides.forEach(g=>{if(g.L){c.save();c.setLineDash([10*k,6*k]);c.lineWidth=3*k;c.strokeRect(g.L.X-g.L.w/2,g.L.Y-g.L.h/2,g.L.w,g.L.h);c.restore();return}c.beginPath();if(g.x!=null){c.moveTo(g.x,0);c.lineTo(g.x,Hh)}else{c.moveTo(0,g.y);c.lineTo(N*U,g.y)}c.stroke()});
  c.restore();
  // crop mode: show the whole photo faded outside the frame, full strength inside
  if(cropMode&&sel&&sel.t==='p'&&layers.includes(sel)){
    const L=sel,r=mrect(L);
    if(r){
      c.save();c.translate(L.X,L.Y);c.rotate(L.rot);c.scale(L.fx?-1:1,L.fy?-1:1);
      const ox=-r.dw/2+L.cx*r.mx,oy=-r.dh/2+L.cy*r.my;
      c.globalAlpha=.4;put(c,L,ox,oy,r.dw,r.dh,true);c.globalAlpha=1;
      c.save();rrect(c,-r.iw/2,-r.ih/2,r.iw,r.ih,L.r-L.bw);c.clip();put(c,L,ox,oy,r.dw,r.dh,true);c.restore();
      c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=1.5*k;
      for(let i=1;i<3;i++){c.beginPath();c.moveTo(-L.w/2+L.w*i/3,-L.h/2);c.lineTo(-L.w/2+L.w*i/3,L.h/2);c.moveTo(-L.w/2,-L.h/2+L.h*i/3);c.lineTo(L.w/2,-L.h/2+L.h*i/3);c.stroke()}
      c.lineWidth=2.5*k;c.strokeStyle='#fff';c.strokeRect(-L.w/2,-L.h/2,L.w,L.h);
      c.restore();
    }
  }
  if(sel&&videoTab())spotMark(c,sel,k);
  if(multi&&multi.length){
    c.lineWidth=3*k;c.strokeStyle=ACC;
    multi.forEach(L=>{c.save();c.translate(L.X,L.Y);c.rotate(L.rot);c.fillStyle='rgba(59,107,255,.14)';c.fillRect(-L.w/2,-L.h/2,L.w,L.h);c.strokeRect(-L.w/2,-L.h/2,L.w,L.h);c.restore()});
    const b=gbox();c.save();c.setLineDash([8*k,6*k]);c.lineWidth=2*k;c.strokeRect(b.X-b.w/2,b.Y-b.h/2,b.w,b.h);c.restore();
    gCorners(b).forEach(h=>{c.beginPath();c.arc(h.x,h.y,10*k,0,7);c.fillStyle='#fff';c.fill();c.stroke()});
  }
  if(sel&&!lift&&layers.includes(sel)&&masking())maskDraw(c,k);
  else if(sel&&!lift&&layers.includes(sel)){
    c.save();c.translate(sel.X,sel.Y);c.rotate(sel.rot);c.lineWidth=3*k;c.strokeStyle=ACC;c.strokeRect(-sel.w/2,-sel.h/2,sel.w,sel.h);c.restore();
    handles(sel).forEach(h=>{if(h.n==='rot'){turnBtn(c,h,k);return}if(!h.sx||!h.sy){c.save();c.lineCap='round';c.beginPath();c.moveTo(h.a.x,h.a.y);c.lineTo(h.b.x,h.b.y);c.lineWidth=15*k;c.strokeStyle=ACC;c.stroke();c.lineWidth=9*k;c.strokeStyle='#fff';c.stroke();c.restore();return}
      c.beginPath();c.arc(h.x,h.y,10*k,0,7);c.fillStyle='#fff';c.fill();c.lineWidth=3*k;c.strokeStyle=ACC;c.stroke()});
  }
  if(lift){
    const T=lift.tgt;
    const L=lift.L,f=.55;drawL(c,{...L,X:lift.x,Y:lift.y,w:L.w*f,h:L.h*f,rot:0,bw:L.bw*f,r:L.r*f},false,.85);
    if(T){   // the frame that will take it, and what happens there
      c.save();c.translate(T.X,T.Y);c.rotate(T.rot);c.lineWidth=8*k;c.strokeStyle=ACC;c.fillStyle='rgba(59,107,255,.22)';c.fillRect(-T.w/2,-T.h/2,T.w,T.h);c.strokeRect(-T.w/2+4*k,-T.h/2+4*k,T.w-8*k,T.h-8*k);
      const s=T.m?'Swap':'Place here';c.font='700 '+16*k+'px sans-serif';c.textAlign='center';c.textBaseline='middle';const w=c.measureText(s).width+24*k,y=-T.h/2+28*k;c.fillStyle='#2446d6';c.beginPath();c.roundRect?c.roundRect(-w/2,y-15*k,w,30*k,15*k):c.rect(-w/2,y-15*k,w,30*k);c.fill();c.fillStyle='#fff';c.fillText(s,0,y);c.restore()}
  }
}
const draw=(c,x0,s,ui)=>drawR(c,x0,0,s,ui);
// whether something of L can be seen between x0 and x0+w. Not when it only touches the edge, else the video of one slide made its neighbours videos too
const seenIn=(L,x0,w)=>{const b=bb(L);return Math.abs(L.X-(x0+w/2))<(w+b.w)/2-1&&Math.abs(L.Y-H()/2)<(H()+b.h)/2-1};
const vidsIn=(x0,w)=>[...new Set(layers.filter(L=>L.t==='p'&&L.m&&L.m.type==='video'&&seenIn(L,x0,w)).map(L=>L.m))];
// is any of L, or of its shadow, in this part of the slides?
const inBox=(L,x,y,w,h)=>{const b=bb(L),g=L.sd?120:2;return Math.abs(L.X-(x+w/2))<(w+b.w)/2+g&&Math.abs(L.Y-(y+h/2))<(h+b.h)/2+g};
/* Before the editor is drawn: which photos are on the screen and which of them may have a large version (see picL) without filling the memory. The selected one comes first, then the one that takes the most room on the screen.
   onScr: layer -> {big: may be worked out large, near: may be worked out even larger in the part that is visible (nearL)} */
let onScr=new Map();
function plan(){
  const w=cv.clientWidth/view.z,h=cv.clientHeight/view.z,k=view.z*cv.width/(cv.clientWidth||1),l=[];
  for(const L of layers)if(L.t==='p'&&inBox(L,view.x,view.y,w,h)){const b=bb(L),x=Math.min(L.X+b.w/2,view.x+w)-Math.max(L.X-b.w/2,view.x),y=Math.min(L.Y+b.h/2,view.y+h)-Math.max(L.Y-b.h/2,view.y);l.push([L,L===sel?1e9:Math.max(0,x)*Math.max(0,y)])}
  l.sort((a,b)=>b[1]-a[1]);onScr=new Map();let room=ROOM,n=2;const had=new Set();
  for(const[L]of l){
    const p={big:true,near:false};onScr.set(L,p);const r=lookOn(L.look)&&L.m.type!=='video'&&mrect(L);if(!r)continue;
    const[a,b]=sz(L.m.el),big=Math.max(a,b),need=Math.max(r.dw,r.dh)*k,size=need>SMALL?largeOf(a,b,need):SMALL,area=a*b*Math.min(1,size/big)**2,id=L.m.id+lookKey(L.look);
    if(!had.has(id)){p.big=room>=area;if(p.big){room-=area;had.add(id)}}
    if(p.big&&n&&Math.min(big,need)>=size*1.08){p.near=true;n--}
  }
}
/* What lies next to the screen is prepared when nothing else happens, small, so that it is there when it is swiped in. A photo whose noise reduction was never worked out waits until it is seen. */
let warmT=0;const wctx=mkc(1,1).getContext('2d');
function warm(){
  clearTimeout(warmT);warmT=setTimeout(async()=>{
    if(busy||fly||drag||pinch||[...fingers.values()].some(t=>performance.now()-t<15000)||cleaning())return;
    const w=cv.clientWidth/view.z,h=cv.clientHeight/view.z,k=view.z*cv.width/(cv.clientWidth||1),n=drawn;
    for(const L of layers)if(L.t==='p'&&!onScr.has(L)&&L.m&&lookOn(L.look)&&shown(L.m)&&inBox(L,view.x-w,view.y,3*w,h)){
      if(noisy(L)&&!cleans.has(L.m)){const c=await idbOp('readonly',s=>s.count(denOf(L.m.id))).catch(()=>0);if(n!==drawn)return;if(!c)continue;clean(L.m);return}   // when it is there the editor is drawn again and this goes on
      const t=performance.now();wctx.setTransform(k,0,0,k,0,0);drawL(wctx,L,false);if(performance.now()-t>6)return warm();
    }
  },400);
}
function render(){drawn++;plan();warm();const dpr=cv.width/(cv.clientWidth||1);drawR(cx,view.x,view.y,view.z*dpr,true);slideBtns();addBtn();frameBtns()}
function tick(now){stepFly(now);stepEdge(now);let pl=false;layers.forEach(L=>{if(L.m&&L.m.type==='video'&&!L.m.el.paused){pl=true;if(L.m.user&&!L.m.rec){looped(L.m);stepMix(L.m)}}});if(pl)trimHead();if((dirty||pl)&&!fine){render();dirty=false}requestAnimationFrame(tick)}   // fine: files are being made, which needs all the computing power. The window in front of the editor covers it

/* ---------- free zoom and pan ---------- */
// A slide has 12 px around it, or 8 above and 42 below, where its buttons are. On a low stage (a panel is open on the phone) the slide gets that room instead.
const roomK=()=>cl((cv.clientHeight-340)/44,0,1),lowPad=()=>34*roomK();   // lowPad: how much more there is below than above
const fz=(w,h)=>Math.min((cv.clientWidth-24)/w,(cv.clientHeight-24-26*roomK())/h);
const zMin=()=>Math.max(.02,Math.min(fz(N*U,H()),fz(U,H()))*.5);
// Where the view may rest at zoom z. Whatever fits the screen is locked to the centre, so swiping only goes left and right.
function bounds(z){
  const vw=cv.clientWidth/z,vh=(cv.clientHeight-lowPad())/z,p=12/z,e=.5/z,W=N*U,b={};
  if(W+2*p<=vw+e)b.x0=b.x1=W/2-vw/2;
  else if(U<=vw){b.x0=U/2-vw/2;b.x1=b.x0+(N-1)*U}
  else{b.x0=-p;b.x1=W-vw+p}
  b.x1+=Math.max(0,90/z-(b.x1+vw-W));   // room for the + after the last slide, also on the phone
  if(H()<=vh+e)b.y0=b.y1=H()/2-vh/2;else{b.y0=-p;b.y1=H()-vh+p}
  if(masking()){const x=sel.X-vw/2,y=sel.Y-vh/2;b.x0=Math.min(b.x0,x);b.x1=Math.max(b.x1,x);b.y0=Math.min(b.y0,y);b.y1=Math.max(b.y1,y)}   // a photo at the edge may rest in the middle
  return b;
}
function clampView(){const b=bounds(view.z);view.x=cl(view.x,b.x0,b.x1);view.y=cl(view.y,b.y0,b.y1)}
const rubber=(v,a,b)=>v<a?a+(v-a)*.3:v>b?b+(v-b)*.3:v;
let fly=null;const GLIDE=420;   // running view animation; how long a swipe keeps gliding (ms)
function stepFly(now){
  if(!fly)return;if(fly.t0==null)fly.t0=now;
  if(fly.v){   // momentum: slows down like a normal iPad scroll and stops at the ends
    const g=fly,k=1-Math.exp(-(now-g.t0)/GLIDE),q=bounds(view.z);
    view.x=cl(g.a.x+g.v.x*GLIDE*k,q.x0,q.x1);view.y=cl(g.a.y+g.v.y*GLIDE*k,q.y0,q.y1);
    if((1-k)*GLIDE*Math.hypot(g.v.x,g.v.y)*view.z<.5||(view.x===g.b.x&&view.y===g.b.y))fly=null;
    dirty=true;return;
  }
  const t=cl((now-fly.t0)/fly.d,0,1),e=1-Math.pow(1-t,3),a=fly.a,b=fly.b;
  view.x=a.x+(b.x-a.x)*e;view.y=a.y+(b.y-a.y)*e;view.z=a.z+(b.z-a.z)*e;if(t>=1)fly=null;dirty=true;
}
function flyTo(b,d=320){fly={a:{x:view.x,y:view.y,z:view.z},b,d,t0:null};dirty=true}
const fitZ=()=>Math.max(.02,fz(U,H()));
// Glide to slide i, keeping the current zoom (or the exact fit when the zoom is already about that)
function flySlide(i){
  if(!cv.clientWidth)return;
  const f=fitZ(),z=Math.abs(view.z/f-1)<.03?f:view.z,b=bounds(z),vw=cv.clientWidth/z;
  view.auto=z===f;if(view.auto)view.fit={x:i*U,y:0,w:U,h:H()};
  flyTo({z,x:cl(i*U+U/2-vw/2,b.x0,b.x1),y:cl(view.y,b.y0,b.y1)});
}
// End of a gesture. vx,vy: how fast the view was moving (slide units per ms). The view glides on and stops anywhere; it never jumps to a slide.
function settle(vx=0,vy=0){
  if(!cv.clientWidth)return;
  const z=view.z,b=bounds(z),vw=cv.clientWidth/z,vh=cv.clientHeight/z,inside=view.x>=b.x0&&view.x<=b.x1&&view.y>=b.y0&&view.y<=b.y1;
  const x=cl(view.x+vx*GLIDE,b.x0,b.x1),y=cl(view.y+vy*GLIDE,b.y0,b.y1);
  if(b.x0!==b.x1)act=cl(Math.floor((x+vw/2)/U),0,N-1);
  if(sel){const q=bb(sel);if(sel.X+q.w/2<x||sel.X-q.w/2>x+vw||sel.Y+q.h/2<y||sel.Y-q.h/2>y+vh)sel=null}   // scrolled out of sight
  // at slide size the place is remembered, so opening a panel rescales around it
  if(Math.abs(z/fitZ()-1)<.03){view.auto=true;view.fit={x:x+vw/2-U/2,y:0,w:U,h:H()}}else if(b.x0!==b.x1)view.auto=false;
  if(inside&&Math.hypot(vx,vy)*z>.05){flyTo({x,y,z});fly.v={x:vx,y:vy}}
  else if(Math.hypot(x-view.x,y-view.y)*z>.5)flyTo({x,y,z},380);
}
function fitRect(x0,y0,w,h){
  const sw=cv.clientWidth,sh=cv.clientHeight;if(!sw||!sh)return;
  const z=Math.max(.02,fz(w,h));
  fly=null;view.z=z;view.x=x0+w/2-sw/2/z;view.y=y0+h/2-(sh-lowPad())/2/z;view.auto=true;view.fit={x:x0,y:y0,w,h};clampView();dirty=true;   // clampView: slides that all fit on the screen stay in the middle
}
const fitSlide=i=>fitRect(i*U,0,U,H()),fitAll=()=>fitRect(0,0,N*U,H());
function zoomAt(f,px,py){
  if(!cv.clientWidth)return;fly=null;if(px==null){px=cv.clientWidth/2;py=cv.clientHeight/2}
  const lx=view.x+px/view.z,ly=view.y+py/view.z;
  view.z=cl(view.z*f,zMin(),ZMAX);view.x=lx-px/view.z;view.y=ly-py/view.z;view.auto=false;clampView();dirty=true;
}
function actFromView(){act=cl(Math.floor((view.x+cv.clientWidth/2/view.z)/U),0,N-1)}
function goSlide(i){act=cl(i,0,N-1);flySlide(act);sync()}
let lw=0,lh=0;
function resizeCv(){
  const r=$('stage').getBoundingClientRect(),w=Math.round(r.width),h=Math.round(r.height);if(w<20||h<20)return;closeMenu();sortGone();
  const dpr=Math.min(2,window.devicePixelRatio||1);
  if(fly){Object.assign(view,fly.b);fly=null}
  cv.style.width=w+'px';cv.style.height=h+'px';cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
  if(view.auto&&view.fit)fitRect(view.fit.x,view.fit.y,view.fit.w,view.fit.h);
  else if(lw){view.x+=(lw-w)/2/view.z;view.y+=(lh-h)/2/view.z;clampView()}
  lw=w;lh=h;dirty=true;if(ready){render();dirty=false}   // at once: a new size empties the canvas, and it would flash while the panel moves
}
new ResizeObserver(resizeCv).observe($('stage'));
$('zIn').onclick=()=>{zoomAt(1.3);actFromView();sync()};
$('zOut').onclick=()=>{zoomAt(1/1.3);actFromView();sync()};
$('zFit').onclick=()=>{if(view.auto&&view.fit&&view.fit.w===U&&Math.abs(view.fit.x-curSlide()*U)<2&&N>1)fitAll();else fitSlide(curSlide());sync()};

/* ---------- the buttons below each slide, and the + after the last one ---------- */
/* Below every slide: a handle (drag it to move the slide, tap it for the menu) and the menu button. They lie over the canvas and follow it. Hidden while something is selected,
   as the photo's own handles are there, and when the slide is zoomed in past the bottom. */
const sB=[];
function slideBtns(){
  const box=$('sBtns'),z=view.z,w=U*z,y=Math.round((H()-view.y)*z)+4,on=ready&&!sel&&!multi&&!lift&&w>=44&&y>0&&y<=cv.clientHeight-36;
  if(box.hidden===on)box.hidden=!on;if(!on||sortD)return;
  box.className=(N<2?'solo ':'')+(w<88&&N>1?'one':'');
  while(sB.length>N)sB.pop().remove();
  while(sB.length<N){
    const i=sB.length,d=document.createElement('div'),b=(c,ic,t)=>{const k=document.createElement('button');k.className='zc '+c;k.innerHTML=ico(ic,20);k.setAttribute('aria-label',t+' slide '+(i+1));d.appendChild(k);return k};
    d.className='sB';const g=b('sG','grip','Move'),m=b('sM','dots','Menu of');g.setAttribute('aria-haspopup','menu');m.setAttribute('aria-haspopup','menu');
    m.onclick=()=>slideMenu(i,m);g.onclick=()=>{if(performance.now()-sortT>400)slideMenu(i,g)};sortable(g,i);box.appendChild(d);sB.push(d)}
  sB.forEach((d,i)=>{const x=(i*U+U/2-view.x)*z,off=x<-60||x>cv.clientWidth+60,t='translate('+x.toFixed(1)+'px,'+y+'px) translateX(-50%)';if(d.hidden!==off)d.hidden=off;if(!off&&d._t!==t)d.style.transform=d._t=t});
}
// The round + beside the last slide, in the middle of the part that is visible: 54 wide with 18 on both sides, like SCRL. bounds() keeps these 90 free.
function addBtn(){
  const a=$('addS'),z=view.z,x=Math.round((N*U-view.x)*z)+18,t=Math.max(0,-view.y*z),b=Math.min(cv.clientHeight,(H()-view.y)*z),off=!ready||!!(sel||multi||lift)||U*z<44||b-t<54||x<0||x>cv.clientWidth-12,p='translate('+x+'px,'+Math.round((t+b)/2-27)+'px)';
  if(a.hidden!==off)a.hidden=off;if(!off&&a._t!==p)a.style.transform=a._t=p;
}
/* Moving a slide: all slides shrink into a row in the middle, the held one follows the finger to the left and right (#sort, pictures of the slides over the canvas), the others make room, and near an edge the row scrolls. */
let sortD=null,sortT=-1e9;
function sortable(g,i){
  let from=null,tm=0;
  const go=()=>{clearTimeout(tm);if(from&&!sortD)sortStart(i,from.x,from.x0)},end=ok=>{clearTimeout(tm);from=null;if(sortD)sortEnd(ok)};
  g.onpointerdown=e=>{if(e.button||from||sortD||N<2)return;try{g.setPointerCapture(e.pointerId)}catch(_){}from={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,id:e.pointerId};tm=setTimeout(go,220)};
  g.onpointermove=e=>{if(!from||e.pointerId!==from.id)return;from.x=e.clientX;from.y=e.clientY;if(sortD)sortMove(e.clientX);else if(Math.hypot(from.x-from.x0,from.y-from.y0)>6)go()};
  g.onpointerup=e=>{if(from&&e.pointerId===from.id)end(true)};g.onpointercancel=()=>end(false);g.addEventListener('contextmenu',e=>e.preventDefault());
}
function sortStart(i,px,x0){
  fly=null;closeMenu();sortGone();const r=$('stage').getBoundingClientRect(),W=cv.clientWidth,Hs=cv.clientHeight,z=view.z,w0=U*z,h0=H()*z,w=Math.min(w0,W/3.4,Hs*.6*U/H()),h=w*H()/U,box=document.createElement('div');box.id='sort';
  const el=[...Array(N).keys()].map(k=>{
    const x=(k*U-view.x)*z,near=x<W&&x+w0>0,c=mkc(near?Math.min(1100,w0*1.5):w*2,1),s=c.width/U;c.height=Math.round(H()*s);draw(c.getContext('2d'),k*U,s,false);
    c.style.width=w+'px';c.style.height=h+'px';c.style.transform=sortAt(x+w0/2,h0/2-view.y*z,w,h,w0/w);box.appendChild(c);return c});
  const x=px-r.left;sortD={i,to:i,box,el,w,h,p:w+12,W,x,s:x0-r.left-i*(w+12),l:r.left,yc:cl(h0/2-view.y*z,h/2+8,Hs-h/2-8)};
  $('stage').appendChild(box);el[i].classList.add('up');box.offsetWidth;navigator.vibrate&&navigator.vibrate(25);sortPlace();
  const d=sortD;setTimeout(()=>el[i].classList.add('free'),200);
  d.tm=setInterval(()=>{const last=d.s+(N-1)*d.p,v=d.x>W-60&&last>W-w/2-16?-9:d.x<60&&d.s<w/2+16?9:0;if(v){d.s+=v;sortPlace()}},16);
}
const sortAt=(x,y,w,h,s=1)=>'translate('+(x-w*s/2).toFixed(1)+'px,'+(y-h*s/2).toFixed(1)+'px) scale('+s.toFixed(4)+')';
function sortPlace(){
  const d=sortD;d.to=cl(Math.round((d.x-d.s)/d.p),0,N-1);
  slideOrder(d.i,d.to).forEach((k,n)=>{d.el[k].style.transform=k===d.i?sortAt(d.x,d.yc-6,d.w,d.h,1.08):sortAt(d.s+n*d.p,d.yc,d.w,d.h)});
}
function sortMove(px){sortD.x=px-sortD.l;sortPlace()}
function sortEnd(ok){
  const d=sortD;sortD=null;sortT=performance.now();clearInterval(d.tm);const to=ok?d.to:d.i,o=slideOrder(d.i,to);
  if(to!==d.i)moveSlides(o,to);else goSlide(to);
  if(fly){Object.assign(view,fly.b);fly=null}render();   // the real slides are already in place below the pictures, which now grow back to full size
  const z=view.z,w0=U*z;d.el[d.i].classList.remove('free');d.box.offsetWidth;o.forEach((k,n)=>d.el[k].style.transform=sortAt((n*U+U/2-view.x)*z,(H()/2-view.y)*z,d.w,d.h,w0/d.w));
  setTimeout(()=>d.box.remove(),230);
}
function sortGone(){if(sortD){clearInterval(sortD.tm);sortD=null;sortT=performance.now()}const b=$('sort');if(b)b.remove()}
/* ---------- the menu of a slide ---------- */
function closeMenu(){$('slMenu').hidden=$('slBack').hidden=true}
$('slBack').onclick=closeMenu;   // on click: any earlier, and the tap would also press what is behind it
function slideMenu(i,b){
  act=i;sync();const m=$('slMenu'),put=(ic,t,fn,o={})=>{const k=document.createElement('button');k.setAttribute('role','menuitem');k.innerHTML=ico(ic);k.append(t);k.disabled=!!o.off;if(o.red)k.className='danger';k.onclick=()=>{closeMenu();fn()};m.appendChild(k)},line=()=>m.appendChild(document.createElement('hr'));
  m.innerHTML='';put('addL','Add left',()=>addSlide(i));put('addR','Add right',()=>addSlide(i+1));line();put('dup','Duplicate',()=>dupSlide(i));line();
  put('mvL','Move left',()=>stepSlide(i,-1),{off:i<1});put('mvR','Move right',()=>stepSlide(i,1),{off:i>=N-1});line();put('trash',N>1?'Delete':'Clear slide',()=>delSlide(i),{red:1});
  $('slBack').hidden=m.hidden=false;const r=b.getBoundingClientRect(),w=m.offsetWidth,h=m.offsetHeight;
  m.style.left=cl(r.left+r.width/2-w/2,8,innerWidth-w-8)+'px';m.style.top=Math.max($('vh').getBoundingClientRect().width+8,r.top-h-8)+'px';
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('slMenu').hidden){e.stopImmediatePropagation();closeMenu()}});
const CUT=' A photo that ran across two slides is cut now. Undo puts it back.';
// does a photo or text run over the line in front of slide j?
const across=j=>layers.some(L=>{if(L.t==='b')return false;const q=bb(L);return L.X-q.w/2<j*U-20&&L.X+q.w/2>j*U+20});
function roomAt(j){const S=layers.map(slideOf);layers.forEach((L,n)=>{if(S[n]>=j)L.X+=U});N++}   // makes room for a new slide j
function addSlide(j){const cut=j>0&&j<N&&across(j);save();roomAt(j);sel=null;cropMode=false;goSlide(j);say('Slide added.'+(cut?CUT:''))}
function dupSlide(i){
  const cut=i<N-1&&across(i+1);save();const c=layers.filter(L=>slideOf(L)===i).map(L=>({...L,uid:0,X:L.X+U,pile:L.pile?{...L.pile}:L.pile}));
  roomAt(i+1);layers.push(...c);sel=null;cropMode=false;goSlide(i+1);say('Slide duplicated.'+(cut?CUT:''));
}
function stepSlide(i,d){const j=i+d;if(j>=0&&j<N)moveSlides(slideOrder(i,j),j)}
function delSlide(i){
  const n=N;save();const S=layers.map(slideOf);layers=layers.filter((L,k)=>S[k]!==i);layers.forEach(L=>{if(L.X>=(i+1)*U)L.X-=U});
  N=Math.max(1,N-1);sel=null;cropMode=false;goSlide(cl(i,0,N-1));say(n>1?'Slide '+(i+1)+' deleted. Undo brings it back.':'Slide cleared. Undo brings it back.');
}
// the old slide numbers in their new order, when slide i goes to place j
function slideOrder(i,j){const o=[...Array(N).keys()].filter(k=>k!==i);o.splice(j,0,i);return o}
function moveSlides(order,to){
  save();const at=[];order.forEach((s,n)=>at[s]=n);let cut=false;
  layers.forEach(L=>{const s=slideOf(L);if(L.t!=='b'){const q=bb(L),a=cl(Math.floor((L.X-q.w/2+20)/U),0,N-1),b=cl(Math.floor((L.X+q.w/2-20)/U),0,N-1);for(let k=a;k<=b;k++)if(at[k]-k!==at[s]-s)cut=true}L.X+=(at[s]-s)*U});
  sel=null;cropMode=false;goSlide(to);say(cut?'Moved. A photo that ran across two slides is cut now. Undo puts it back.':'Slide moved');
}
// scrolls only the row itself. scrollIntoView can also push the whole page up
function showIn(row,el){const q=row.getBoundingClientRect(),r=el.getBoundingClientRect();row.scrollLeft+=Math.min(0,r.left-q.left-10)+Math.max(0,r.right-q.right+10)}

/* ---------- sheets and toolbar ---------- */
const wide=()=>matchMedia('(min-width:700px)').matches;
function openTool(n){
  pickF=false;
  chosen=null;pickSlides();if(n==='layout')drawTemplates();
  tool=(tool===n&&!wide())?null:n;
  $('sheet').hidden=!tool;$('app').classList.toggle('tall',tool==='edit');
  document.querySelectorAll('[data-s]').forEach(d=>d.hidden=d.dataset.s!==tool);
  document.querySelectorAll('#bar button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.t===tool)));
  sheetSize();sync();
}
// Phone: how high the panel is. The person sets it with the handle, once for Edit, once for all others (share of the app's height, kept in 'ui'). ui.dd: which drop-downs in Edit are open.
let ui={};
const sheetK=()=>tool==='edit'?'tall':'rest';
function sheetSize(){const h=tool&&ui[sheetK()],a=$('app');$('grip').hidden=!tool;a.classList.toggle('sized',h>0);if(h>0)a.style.setProperty('--sh',h*100+'%')}
{ const p=$('grip'),a=$('app');let g=null,moved=false;
  p.onpointerdown=e=>{if(g||e.button)return;const h=$('sheet').offsetHeight;moved=false;g={id:e.pointerId,y:e.clientY,h,now:h,max:h+$('stage').offsetHeight-110,v:0,ly:e.clientY,t:e.timeStamp};p.setPointerCapture(e.pointerId)};
  p.onpointermove=e=>{if(!g||e.pointerId!==g.id)return;const d=e.clientY-g.y,dt=e.timeStamp-g.t;if(!moved&&Math.abs(d)<6)return;moved=true;
    if(dt>0){g.v=g.v*.4+(e.clientY-g.ly)/dt*.6;g.ly=e.clientY;g.t=e.timeStamp}
    g.now=cl(g.h-d,0,g.max);a.classList.add('sized');a.style.setProperty('--sh',g.now+'px')};
  p.onpointerup=e=>{if(!g||e.pointerId!==g.id)return;const q=g;g=null;if(!moved)return;
    if(q.now<70||(q.v>.75&&e.timeStamp-q.t<80)){openTool(tool);return}   // pulled to the bottom, or a quick pull down: close it, and keep the height for next time
    ui[sheetK()]=q.now/a.clientHeight;idbSet('ui',ui);sheetSize()};
  p.onpointercancel=()=>{g=null;sheetSize()};
  p.onclick=e=>{if(!(e.detail&&moved)&&tool)openTool(tool)};
}
document.querySelectorAll('#bar button').forEach(b=>b.onclick=()=>b.dataset.t==='add'?pickMedia():openTool(b.dataset.t));
// Add has no panel: it opens the device's own menu (library, camera, files) at once. L: the photo to replace. Must be called straight from a tap.
function pickMedia(L){repL=L||null;const f=$('file');f.value='';f.click()}
$('saveBtn').onclick=()=>openTool('export');
function paint(id){const b=$(id);if(!b._get)return;[...b.children].forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.v===String(b._get()))))}
const stT=()=>sel&&sel.t==='p'?sel:D;   // style target: the selected photo, or the preset for new photos
function sync(){
  if(multi){sel=null;cropMode=false;multi=multi.filter(L=>layers.includes(L));multiUI()}
  if(sel!==repL)repL=null;
  if(mat&&(sel||multi||tool!=='edit')){if(sel||multi)mat=null;else matEnd()}   // the person does something else
  $('app').classList.toggle('asking',!!mat);
  if(!sel||sel.t!=='p'||!sel.m)cropMode=false;
  const p=sel&&sel.t==='p',t=sel&&sel.t==='t';
  $('empty').hidden=layers.length>0;
  const lw=Math.min(46,38*U/H());$('lay').style.setProperty('--lw',lw+'px');$('lay').style.setProperty('--lh',lw*H()/U+'px');   // the pictures on the Layout buttons have the shape of the canvas
  $('multiBar').hidden=!multi;
  $('normBar').hidden=cropMode||!!multi;$('cropBar').hidden=!cropMode;
  $('ctxHint').hidden=!!sel;$('stage').classList.toggle('picked',!!sel||!!(multi&&multi.length));
  $('cCrop').hidden=!(p&&sel.m);
  const isV=!!(p&&sel.m&&sel.m.type==='video');$('cPlay').hidden=!isV;
  if(isV){need(sel.m);const on=sel.m.user;$('cPlay').firstChild.innerHTML=ico(on?'pause':'play');$('cPlay').querySelector('.lb').textContent=on?'Pause':'Play'}
  $('cTune').hidden=!(p&&sel.m);if(tool==='edit')editUI();
  $('cRep').hidden=!p;if(p)$('cRep').querySelector('.lb').textContent=sel.m?'Replace':'Add photo';$('cEdit').hidden=!t;
  ['dup','cPos','del'].forEach(id=>$(id).hidden=!sel);
  if(cropMode&&p){
    const q=sel.w/sel.h;let any=false;
    document.querySelectorAll('#cropBar .rc[data-k]').forEach(b=>{
      if(b.dataset.k==='free')return;
      const r=b.dataset.r==='o'?(()=>{const[mw,mh]=sel.m?sz(sel.m.el):[0,0];return mw?mw/mh:0})():+b.dataset.r;
      const on=!!r&&Math.abs(q-r)<.012;if(on)any=true;b.setAttribute('aria-pressed',String(on))});
    const f=document.querySelector('#cropBar .rc[data-k="free"]');if(f)f.setAttribute('aria-pressed',String(!any));
  }
  const T=stT();
  $('styTarget').textContent=p?'Editing the selected photo.':'No photo selected: this sets the style for new photos. Select a photo to change just that one.';
  $('selOnly').hidden=!p;$('selBtns').hidden=!p;defUI();
  $('bw').value=T.bw;$('bwV').textContent=Math.round(T.bw);$('rad').value=T.r;$('radV').textContent=Math.round(T.r);
  if(p){$('zoom').value=sel.cz;$('zoomV').textContent=sel.cz.toFixed(1)+'×';}
  if(t){$('tin').value=sel.s;$('tsize').value=sel.size;$('tsizeV').textContent=Math.round(sel.size);$('tcol').value=sel.color;$('tfont').value=sel.f||'sans'}
  $('textCtl').hidden=!t;$('noText').hidden=!!t;
  $('noPos').hidden=!!sel;$('posCtl').hidden=!sel;
  $('layTitle').textContent=N>1?'Layout for slide '+(curSlide()+1):'Layout';
  $('marginV').textContent=Math.round(st.margin);$('gapV').textContent=Math.round(st.gap);$('margin').value=st.margin;$('gap').value=st.gap;
  document.querySelectorAll('#sizes .chip').forEach(c=>c.setAttribute('aria-pressed',String(Math.abs(+c.dataset.a/+c.dataset.b-st.ra/st.rb)<1e-6)));
  if(document.activeElement!==$('ra'))$('ra').value=st.ra;if(document.activeElement!==$('rb'))$('rb').value=st.rb;
  $('rOut').textContent='Slides are '+U+' × '+H()+' px.';
  ['pano','snap'].forEach(paint);
  $('grad').checked=st.grad;
  const i=curSlide();$('mvL').disabled=i<=0;$('mvR').disabled=i>=N-1;
  $('undo').disabled=!hist.length;$('redo').disabled=!redo.length;
  if(N>1)$('title').textContent='Slide '+(i+1)+' of '+N;else if(!$('title').firstElementChild)$('title').innerHTML=LOGO;
  if(tool==='export')expUI();if(tool==='canvas')backUI();
  dirty=true;schedSave();
  maskView();
}

/* ---------- adding media ---------- */
function refit(m){layers.forEach(L=>{if(L.m===m&&L.auto){if(L.drop)atDrop(L);else if(inPile(L))toSlot(L,L.pile);else fitFrame(L,m);delete L.auto}});dirty=true;schedSave()}
function fitFrame(L,m){
  const[mw,mh]=sz(m.el),a=mw&&mh?mw/mh:.8,bw=U-2*st.margin,bh=H()-2*st.margin;
  let w=bw,h=w/a;if(h>bh){h=bh;w=h*a}L.w=w;L.h=h;
}
// New photos are piled on the current slide. L.pile remembers the spot; once the user moves or resizes the photo it no longer matches and is left alone.
const inPile=L=>{const p=L.pile,near=(a,b)=>Math.abs(a-b)<.5;return!!p&&!L.rot&&near(L.X-slideOf(L)*U,p.X)&&near(L.Y,p.Y)&&near(L.w,p.w)&&near(L.h,p.h)};
function toSlot(L,p){
  const[mw,mh]=L.m&&L.m.el?sz(L.m.el):[0,0],a=mw&&mh?mw/mh:.8,o=slideOf(L)*U;
  let w=p.s,h=w/a;if(h>p.s*1.2){h=p.s*1.2;w=h*a}
  const X=p.x+w/2,Y=p.y+h/2;
  Object.assign(L,{w,h,X:o+X,Y,pile:{x:p.x,y:p.y,s:p.s,X,Y,w,h}});
}
// One diagonal stack, however many there are: each photo sits a step right and down from the one before. More photos means smaller steps, never more piles.
function pileUp(i,P2){
  const n=P2.length,rest=layers.filter(L=>L.t==='p'&&L.m&&slideOf(L)===i&&!P2.includes(L)),m=Math.max(24,Math.min(st.margin,120));
  const W=U-2*m,Hh=H()-2*m,s=Math.min(W,Hh/1.2)*(n<=5?.56:.5),step=n>1?Math.min(150,(W-s)/(n-1),(Hh-s*1.2)/(n-1)):0;
  const bw=s+step*(n-1),bh=s*1.2+step*(n-1);
  // put the whole pile where it covers the least of what is already on the slide, centred when it makes no difference
  let best=null;
  for(let a=0;a<5;a++)for(let b=0;b<5;b++){
    const x=m+(W-bw)*a/4,y=m+(Hh-bh)*b/4;
    const c=rest.reduce((t,L)=>{const q=bb(L),X=L.X-i*U;return t+Math.max(0,Math.min(x+bw,X+q.w/2)-Math.max(x,X-q.w/2))*Math.max(0,Math.min(y+bh,L.Y+q.h/2)-Math.max(y,L.Y-q.h/2))},0)+Math.abs(a-2)+Math.abs(b-2);
    if(!best||c<best.c)best={c,x,y}}
  P2.forEach((L,j)=>{L.X=i*U+U/2;toSlot(L,{x:best.x+j*step,y:best.y+j*step,s})});
}
function addMedia(list,at){
  save();if(at){sel=null;const s=cl(Math.floor(at.x/U),0,N-1);if(s!==act){act=s;flySlide(s)}
    const T=list.length===1&&topHit(at.x,at.y);if(T&&T.t==='p'&&!T.m)sel=T}   // dropped on an empty frame: fill it
  const i=curSlide(),ms=[...list];let keep=null;
  const fill=(L,m)=>Object.assign(L,{m,cz:1,cx:0,cy:0,look:null});
  if(sel&&sel.t==='p'&&(!sel.m||sel===repL)){if(sel===repL)keep=sel;fill(sel,ms.shift())}   // Replace, or a selected empty frame
  if(ms.length){
    const old=layers.filter(L=>L.t==='p'&&slideOf(L)===i&&inPile(L)),fresh=ms.map(m=>mkP({m,X:i*U+U/2,Y:H()/2,auto:!sz(m.el)[0]}));
    const alone=fresh.length===1&&!layers.some(L=>L.t!=='b'&&slideOf(L)===i);
    layers.push(...fresh);
    if(at&&fresh.length===1){const L=fresh[0];L.drop={x:at.x,y:at.y};L.pile={};atDrop(L)}   // pile:{} = loose photo, arranged by hand
    else if(alone)fitFrame(fresh[0],fresh[0].m);else pileUp(i,[...old,...fresh]);
  }
  repL=null;sel=ms.length?null:keep;cropMode=false;sync();   // nothing stays selected, so the next swipe changes slides instead of moving a photo
}
/* Videos: iPhone loads no picture for a video until it plays, so each one is played silently for a moment and its first frame is kept as a still.
   If iOS refuses (Low Power Mode), it is tried again on the next tap. */
const bin=document.createElement('div');bin.id='vids';bin.setAttribute('aria-hidden','true');document.body.appendChild(bin);
const needTap=new Set();let primeQ=Promise.resolve();
/* Every loaded video costs the iPad a decoder and memory; with too many of them, healthy videos fail to load. So they are loaded one after the other, a failed one is tried again,
   and only KEEP stay loaded: the others are parked (m.cold), shown from their still, and loaded again when they are selected, played or exported. */
const KEEP=4;let useN=0;
const inEl=m=>!!m.el.getAttribute('src');
function openV(m){m.used=++useN;if(!inEl(m)){m.el.src=m.url;m.el.load()}}
function park(m){if(m.gone||!m.still||m.cold||m.user||m.rec||m.hold||!m.el.paused||!inEl(m)||sel&&sel.m===m)return;m.cold=true;m.el.removeAttribute('src');m.el.load()}
function spare(n=KEEP){const l=pool.filter(m=>m.type==='video'&&inEl(m)).sort((a,b)=>a.used-b.used);for(let i=0;i<l.length-n;i++)park(l[i])}
const need=m=>m.wp||(!m.gone&&!m.bad&&!m.hurt&&(!m.still||m.cold)?m.wp=prime(m).catch(()=>{}).finally(()=>{m.wp=null}):Promise.resolve());
// After an error: at the end of the queue, when the other videos are done and can be parked. True when there will be another try.
function again(m){
  m.tries=(m.tries||0)+1;m.again=m.tries<6;if(m.type==='video'){stopMix(m);m.el.removeAttribute('src');m.el.load();if(m.still)m.cold=true}
  const go=()=>sleep(150*m.tries).then(()=>reopen(m)).catch(()=>{});if(m.again){if(m.user||m.type!=='video')go();else primeQ=primeQ.then(go)}return m.again;
}
// Loads a photo or video again after an error, with a fresh copy from the database
async function reopen(m){
  if(m.wp)await m.wp;if(m.gone)return;if(m.tries>1)spare(0);
  const r=await idbGet('media:'+m.id).catch(()=>null);if(m.gone)return;
  if(r&&r.blob){URL.revokeObjectURL(m.url);m.blob=r.blob;m.url=URL.createObjectURL(r.blob)}
  m.again=false;if(m.type!=='video'){m.el.src=m.url;return}
  if(!m.hurt&&await isZip(m.blob)){m.hurt=true;await mend(m)}
  if(m.user){m.user=false;playVid(m)}else return need(m);
}
function retry(m){if(m.bad&&!m.gone){m.bad=false;m.tries=0;m.again=true;dirty=true;reopen(m)}}
cv.addEventListener('click',()=>{if(sel&&sel.m&&sel.m.bad)retry(sel.m)});
function grab(m){
  if(m.cold)return false;const v=m.el,w=v.videoWidth,h=v.videoHeight;if(!w||v.readyState<2)return false;
  const k=Math.min(1,1600/Math.max(w,h)),c=mkc(w*k,h*k),x=c.getContext('2d');x.drawImage(v,0,0,c.width,c.height);
  if(!x.getImageData(c.width>>1,c.height>>1,1,1).data[3])return false;   // nothing was painted yet
  m.still=c;m.sv=(m.sv||0)+1;m.stT=m.gT=v.currentTime;m.bad=false;needTap.delete(m);refit(m);return true;
}
async function prime(m){
  if(m.gone||m.bad||m.hurt||m.still&&!m.cold)return;const v=m.el;openV(m);if(!m.user)v.muted=true;
  try{await Promise.race([v.play(),sleep(5000).then(()=>{throw new Error('slow')})])}catch(e){
    await sleep(80);if(m.gone||m.again||m.bad)return;
    if(!m.user)v.pause();   // or it would start by itself later
    if(e.message==='slow'&&!m.still&&(m.tries||0)<3){again(m);return}
    m.cold=false;if(!m.still){needTap.add(m);dirty=true}return}
  if(m.cold){if(!m.user&&!m.gone){v.pause();await seekTo(v,m.stT||0)}if(m.again)return;m.cold=false;if(!m.user&&Math.abs((m.gT||0)-(m.stT||0))>.02)grab(m)}   // back to the picture that is shown
  else{
    for(let i=0;i<40&&!m.gone&&!m.again&&!grab(m);i++)await sleep(50);
    if(m.gone||m.again)return;
    if(!m.still)needTap.add(m);
    if(!m.user){v.pause();v.currentTime=range(m).s+.05}
  }
  if(m.gone)return;m.tries=0;if(scrub!=null&&trimM()===m)showAt(m,scrub);spare();
}
const wake=()=>{if(needTap.size){const l=[...needTap];needTap.clear();l.forEach(need)}};
document.addEventListener('pointerup',wake);document.addEventListener('click',wake);
function mkEl(m){
  const fail=()=>{
    if(m.gone||m.again||m.type==='video'&&!inEl(m))return;
    if(again(m))return;
    m.user=false;m.bad=true;needTap.delete(m);dirty=true;say('“'+m.name+'” can’t be opened on this device');sync()};
  if(m.type==='video'){
    const v=document.createElement('video');v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;
    ['muted','playsinline','webkit-playsinline'].forEach(a=>v.setAttribute(a,''));v.preload='auto';m.el=v;setRate(m);
    v.addEventListener('loadedmetadata',()=>{v._w=v.videoWidth;v._h=v.videoHeight;refit(m);if(!isFinite(v.duration))v.currentTime=1e7});   // some recordings only know their length after a look at the end
    v.addEventListener('durationchange',()=>{if(isFinite(v.duration)&&v.duration<1e6)m.dur=v.duration;if(sel&&sel.m===m&&videoTab())trimUI()});
    v.addEventListener('loadeddata',()=>grab(m));
    v.addEventListener('seeked',()=>{if(v.paused&&!m.rec)grab(m);trimHead()});
    v.addEventListener('pause',()=>{if(m.rec||m.gone)return;grab(m);const early=performance.now()-m.since<250;setTimeout(()=>{   // stopped by the iPad itself: right at the start it gets a second try, otherwise the button must say Play again
      if(!m.user||!v.paused||m.gone||m.rec||!inEl(m))return;const end=()=>{pauseVid(m);sync()};if(early&&!m.redo){m.redo=true;v.play().catch(end)}else end()},250)});
    v.addEventListener('error',fail);
    if(v.requestVideoFrameCallback){m.fr=0;const f=(_,d)=>{if(m.gone)return;m.fr++;m.mt=d.mediaTime;m.hasF=true;if(v.paused&&!m.rec&&m.still)grab(m);v.requestVideoFrameCallback(f)};v.requestVideoFrameCallback(f)}   // which frame is on screen
    bin.appendChild(v);primeQ=primeQ.then(()=>m.hurt?mend(m):0).then(()=>need(m)).catch(()=>{});
  }else{const im=new Image();im.onload=()=>refit(m);im.onerror=fail;im.src=m.url;m.el=im}
}
$('file').onchange=e=>{const files=[...e.target.files];e.target.value='';addFiles(files)};
const isVid=f=>f.type?f.type.startsWith('video/'):/\.(mov|mp4|m4v|webm)$/i.test(f.name);
const isImg=f=>f.type?f.type.startsWith('image/'):/\.(jpe?g|png|heic|heif|gif|webp|avif)$/i.test(f.name);
// Photos are stored as our own bytes: a dropped file may only be a temporary one. Videos are too big to hold in memory, so the browser copies those.
const ownCopy=async f=>isVid(f)?f:new Blob([await f.arrayBuffer()],{type:f.type});
// at: where the files were dropped (slide units), or nothing when they came from the Add button
async function addFiles(files,at){
  files=files.filter(f=>isVid(f)||isImg(f));if(!files.length)return;
  const wr=[],ms=files.map(f=>{
    const m={id:++mid,blob:f,url:URL.createObjectURL(f),name:f.name,type:isVid(f)?'video':'image',wr:true};
    mkEl(m);wr.push(ownCopy(f).then(blob=>idbSet('media:'+m.id,{id:m.id,name:m.name,type:m.type,blob}),()=>false).then(v=>{m.wr=false;return v}));pool.push(m);return m;
  });
  addMedia(ms,at);say(files.length+(files.length>1?' items added to this slide':' item added'));
  const ok=(await Promise.all([...wr,saveNow()])).every(Boolean);
  if(!ok)say('This device is out of storage for the app. Some items were not saved. Delete an old project to make room.');
}
/* Dragging photos in from another app (iPad: Photos next to momento). One photo lands under the finger, several are piled on that slide. */
function atDrop(L){
  const[mw,mh]=sz(L.m.el),a=mw&&mh?mw/mh:.8,s=Math.min(U,H()/1.2)*.5;let w=s,h=w/a;if(h>s*1.2){h=s*1.2;w=h*a}
  Object.assign(L,{w,h,X:L.drop.x,Y:L.drop.y});if(mw)L.drop=null;
}
const canDrop=()=>ready&&!busy&&!switching&&$('projects').hidden;
/* The drop goes to a real, invisible file field (#dropIn) laid over the page while something is dragged. iPadOS hands Photos items to a file field,
   but a page that reads the drop itself can get an empty list. */
const zone=document.createElement('input');zone.type='file';zone.multiple=true;zone.id='dropIn';zone.tabIndex=-1;zone.setAttribute('aria-hidden','true');document.body.appendChild(zone);
let leaveT=0,emptyT=0,dropAt=null;
const dropMark=on=>{clearTimeout(leaveT);zone.classList.toggle('on',on);$('stage').classList.toggle('drop',on)};
const onSlide=e=>{const r=cv.getBoundingClientRect(),l=toL(e);return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom&&l.x>=0&&l.x<N*U&&l.y>=0&&l.y<=H()?l:null};
function takeDrop(files,at){
  clearTimeout(emptyT);dropMark(false);if(!files.length)return false;
  const z=files.find(f=>/\.zip$/i.test(f.name)||f.type==='application/zip');if(z){openBackup(z);return true}   // a backup
  if(!files.some(f=>isVid(f)||isImg(f)))say('Only photos and videos can be dropped here'+(files[0].type?' (this was '+files[0].type+')':''));else addFiles(files,at);
  return true;
}
['dragenter','dragover'].forEach(n=>document.addEventListener(n,e=>{
  if(!canDrop()){e.preventDefault();if(e.dataTransfer)e.dataTransfer.dropEffect='none';return}
  dropMark(true);dropAt=onSlide(e);
  if(e.target!==zone){e.preventDefault();if(e.dataTransfer)e.dataTransfer.dropEffect='copy'}   // over the field the browser does the work
}));
document.addEventListener('dragleave',()=>{clearTimeout(leaveT);leaveT=setTimeout(()=>dropMark(false),400)});
document.addEventListener('drop',e=>{
  if(!canDrop()){e.preventDefault();dropMark(false);return}
  dropAt=onSlide(e);const files=[...e.dataTransfer.files];
  clearTimeout(emptyT);emptyT=setTimeout(()=>say('The other app sent no photos. Please use the Add button for these.'),8000);
  if(e.target===zone&&!files.length){dropMark(false);return}   // leave it to the field: 'change' follows
  e.preventDefault();if(!takeDrop(files,dropAt))say('Waiting for the photos…');
});
zone.addEventListener('change',()=>{const files=[...zone.files];zone.value='';takeDrop(files,dropAt)});
zone.addEventListener('click',e=>{e.preventDefault();dropMark(false)});
document.addEventListener('pointerdown',()=>{if(zone.classList.contains('on'))dropMark(false)},true);

/* ---------- storage (auto-save) ----------
   IndexedDB store 'kv':  p:<pid> project data   m:<pid> {id,updated,thumb}   media:<id> photo or video (ids are unique across projects)   cur last open pid */
// The app was called Frameroll until version 7.19. The storage, the lock and the file inside a backup keep that name, so projects and backups from before still open.
const idb=new Promise((res,rej)=>{const r=indexedDB.open('frameroll',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
// den: this is about the cleaned copies themselves. When there is no room for anything else, they give way: they can be made again
const idbOp=(mode,fn,den)=>idb.then(db=>new Promise((res,rej)=>{const tx=db.transaction('kv',mode),q=fn(tx.objectStore('kv'));tx.oncomplete=()=>res(q&&q.result);tx.onerror=tx.onabort=()=>rej(tx.error)})).catch(async e=>{
  if(den||mode==='readonly'||!e||e.name!=='QuotaExceededError')throw e;await idbOp('readwrite',s=>{s.delete(IDBKeyRange.bound('den:','den;'))},true);return idbOp(mode,fn,true)});
const idbSet=(k,v)=>idbOp('readwrite',s=>s.put(v,k)).then(()=>true,()=>false);
const idbGet=k=>idbOp('readonly',s=>s.get(k));
let saveT=0,pid=0,stored=false,switching=false,lastThumb=null;   // stored: this project already exists in the database
const projData=()=>({N,act,st:{...st},D:{...D},ex:{...ex},pool:pool.map(m=>m.id),layers:layers.map(L=>({...L,m:L.m?L.m.id:null})),mutes:Object.fromEntries(pool.map(m=>[m.id,!!m.mute])),trims:Object.fromEntries(pool.filter(m=>m.t0||m.len).map(m=>[m.id,[m.t0||0,m.len||0]])),vols:Object.fromEntries(pool.filter(m=>volOf(m)!==1).map(m=>[m.id,m.vol])),rates:Object.fromEntries(pool.filter(m=>rateOf(m)!==1).map(m=>[m.id,m.rate])),steady:Object.fromEntries(pool.filter(m=>m.sb).map(m=>[m.id,{...m.sb}]))});
// cover picture = the first slide. While its photos are still loading, the previous cover is kept.
function cover(){
  if(layers.some(L=>L.t==='p'&&L.m&&Math.abs(L.X-U/2)<(U+Math.hypot(L.w,L.h))/2&&!shown(L.m)&&!L.m.bad))return lastThumb;
  try{const s=Math.min(400/U,600/H()),c=mkc(U*s,H()*s);draw(c.getContext('2d'),0,s,false);return lastThumb=c.toDataURL('image/jpeg',.8)}catch(e){return lastThumb}
}
function schedSave(){if(!ready)return;clearTimeout(saveT);saveT=setTimeout(saveNow,700)}
function saveNow(){
  clearTimeout(saveT);if(!ready)return Promise.resolve(true);
  if(!stored&&!layers.length&&!pool.length&&N===1)return Promise.resolve(true);   // an untouched new project is not worth keeping
  const id=pid,p=projData(),m={id,updated:Date.now(),thumb:cover()};stored=true;
  return idbOp('readwrite',s=>{s.put(p,'p:'+id);s.put(m,'m:'+id);s.put(id,'cur')}).then(()=>{if(!document.hidden)tidy();return true},()=>false);
}
/* Photos and videos that are on no slide any more are deleted, as soon as Undo and Redo can't bring them back either: after 50 more steps, when another project is opened (leave),
   or when the app was closed, because the steps are not stored. Not while a second window is open, as the photo may still be on a slide there: every window holds the lock 'frameroll'. */
if(navigator.locks)navigator.locks.request('frameroll',{mode:'shared'},()=>new Promise(()=>{})).catch(()=>{});
const alone=async()=>{try{return(await navigator.locks.query()).held.filter(l=>l.name==='frameroll').length===1}catch(e){return false}};
function unused(leave){const k=new Set();(leave?[{layers}]:[{layers},...hist,...redo]).forEach(s=>s.layers.forEach(L=>L.m&&k.add(L.m)));return pool.filter(m=>!k.has(m)&&!m.wr&&!m.hurt)}   // wr, hurt: its file is just being written
async function tidy(leave){
  if(!unused(leave).length||!await alone()||!ready||busy)return;
  const id=pid,l=unused(leave);pool=pool.filter(m=>!l.includes(m));const p=projData();
  try{await idbOp('readwrite',s=>{s.put(p,'p:'+id);l.forEach(m=>{s.delete('media:'+m.id);s.delete('stab:'+m.id);s.delete(denOf(m.id))})})}
  catch(e){if(pid===id)pool.push(...l);return}   // nothing was deleted; the next save tries again
  l.forEach(dropM);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveNow()});
window.addEventListener('pagehide',()=>saveNow());
// Projects saved by version 6 and older: one project under 'proj' that owned every stored photo
async function migrate(){
  const old=await idbGet('proj');if(!old||!old.layers)return;
  const ids=(await idbOp('readonly',s=>s.getAllKeys())).map(String).filter(k=>k.startsWith('media:')).map(k=>+k.slice(6));
  await idbOp('readwrite',s=>{s.put({...old,pool:ids},'p:1');s.put({id:1,updated:Date.now(),thumb:null},'m:1');s.put(1,'cur');s.delete('proj')});
}
/* The user's own defaults for new projects: record 'defs' {margin,gap,bw,bc,r}. Projects that exist keep their own values. */
let defs={};const some=(o,k)=>Object.fromEntries(k.filter(n=>o[n]!=null).map(n=>[n,o[n]]));
const freshSet=()=>{Object.assign(st,ST0,some(defs,['margin','gap']));Object.assign(D,D0,some(defs,['bw','bc','r']))};
async function saveDefs(o,txt){defs={...defs,...o};say(await idbSet('defs',defs)?txt:'Couldn’t save. The device may be out of storage.');sync()}
function defUI(){
  const same=o=>Object.entries(o).every(([k,v])=>v===(defs[k]!=null?defs[k]:k in D0?D0[k]:ST0[k])),T=stT();
  [['layDef',same({margin:st.margin,gap:st.gap})],['useDef',same({bw:T.bw,bc:T.bc,r:T.r})&&D.bw===T.bw&&D.bc===T.bc&&D.r===T.r]].forEach(([id,on])=>{$(id).disabled=on;$(id).textContent=on?'This is the default':'Save as default'});
}
$('layDef').onclick=()=>saveDefs({margin:st.margin,gap:st.gap},'Saved. New projects start with this margin and gap.');
$('useDef').onclick=()=>{const{bw,bc,r}=stT();Object.assign(D,{bw,bc,r});schedSave();saveDefs({bw,bc,r},'Saved. New photos and new projects start with this style.')};
['margin','gap','bw','rad'].forEach(i=>$(i).addEventListener('input',defUI));
function dropM(m){stopMix(m);forget(m);m.gone=true;m.buf=m.fit=null;needTap.delete(m);m.el.onload=null;if(m.type==='video'){m.el.pause();m.el.removeAttribute('src');m.el.load();m.el.remove()}URL.revokeObjectURL(m.url)}
function blank(){
  pool.forEach(dropM);
  pool=[];layers=[];N=1;act=0;sel=null;multi=null;mat=null;repL=null;cropMode=false;lift=null;drag=null;dropLooks();lookSrc=null;lookThumbs='';film0=null;pickF=false;pinch=null;hist=[];redo=[];pending=null;guides=[];lastThumb=null;
  freshSet();
}
// Everything is read before the open project is touched, so a failed read leaves things as they are.
async function loadProject(id){
  const p=await idbGet('p:'+id);if(!p||!p.layers)throw new Error('missing');
  const recs=await Promise.all((p.pool||[]).map(k=>idbGet('media:'+k)));
  const hurt=await Promise.all(recs.map(r=>r&&r.blob&&r.type==='video'?isZip(r.blob):false));
  const paths=await Promise.all((p.pool||[]).map(k=>p.steady&&p.steady[k]?idbGet('stab:'+k):null)),meta=await idbGet('m:'+id);
  blank();
  recs.forEach((r,ri)=>{if(r&&r.blob){const m={...r,hurt:hurt[ri],url:URL.createObjectURL(r.blob),mute:!!(p.mutes&&p.mutes[r.id])};if(p.vols&&p.vols[r.id]!=null)m.vol=p.vols[r.id];if(p.rates&&p.rates[r.id])m.rate=p.rates[r.id];if(p.trims&&p.trims[r.id])[m.t0,m.len]=p.trims[r.id];const sp=paths[(p.pool||[]).indexOf(r.id)];if(sp){m.sb=p.steady[r.id];m.path=sp}mkEl(m);pool.push(m)}});
  N=p.N;act=p.act;Object.assign(st,p.st);Object.assign(D,p.D);Object.assign(ex,p.ex);mySize();
  layers=p.layers.map(L=>({fx:0,fy:0,...L,look:newLook(L.look),m:L.m?(pool.find(m=>m.id===L.m)||null):null}));
  pid=id;stored=true;lastThumb=meta&&meta.thumb||null;
}
const newPid=()=>Date.now();
function shownProject(){fitSlide(curSlide());sync()}
// id=null starts a new project
async function openProject(id){
  if(switching||busy)return;
  if(id===pid){closeProjects();return}
  switching=true;const was=pid;
  try{
    if(!await saveNow()){say('Couldn’t save this project, so it stays open. The device may be out of storage.');closeProjects();return}
    await tidy(true);ready=false;clearTimeout(saveT);
    if(id==null){blank();pid=newPid();stored=false}else await loadProject(id);
    ready=true;shownProject();closeProjects();
    if(id!=null){saveNow();tidyDen()}return true;
  }catch(e){
    console.error(e);
    if(!ready){   // the project that was open may be half gone from memory: bring it back, or go on under a new number, so that saving can never overwrite it
      let ok=false;try{await loadProject(was);ok=true}catch(_){}
      if(!ok){blank();pid=newPid();stored=false}ready=true;shownProject()}
    closeProjects();say('Couldn’t open that project ('+(e&&e.message||'unknown')+')')}
  finally{switching=false}
}
async function deleteProject(id){
  if(switching||busy)return;switching=true;
  if(id===pid){ready=false;clearTimeout(saveT)}   // no autosave may bring it back
  try{
    const p=await idbGet('p:'+id);
    await idbOp('readwrite',s=>{((p&&p.pool)||[]).forEach(k=>{s.delete('media:'+k);s.delete('stab:'+k);s.delete(denOf(k))});s.delete('p:'+id);s.delete('m:'+id)});
    if(id===pid){
      const next=(await projList())[0];
      let ok=false;if(next)try{await loadProject(next.id);ok=true}catch(e){}
      if(!ok){blank();pid=newPid();stored=false}
      ready=true;shownProject();
    }
  }catch(e){ready=true;say('Couldn’t delete that project')}
  finally{switching=false}
  await drawProjects();
}
async function projList(){
  const keys=(await idbOp('readonly',s=>s.getAllKeys())).map(String).filter(k=>k.startsWith('p:'));
  const l=await Promise.all(keys.map(async k=>(await idbGet('m:'+k.slice(2)))||{id:+k.slice(2),updated:0,thumb:null}));
  return l.sort((a,b)=>b.updated-a.updated);
}
async function drawProjects(){
  let l=[];try{l=await projList()}catch(e){}
  const g=$('projGrid');g.innerHTML='';
  const add=document.createElement('button');add.className='pjNew';add.setAttribute('aria-label','New project');add.innerHTML=ico('plus',34);add.onclick=()=>openProject(null);g.appendChild(add);
  l.forEach((m,n)=>{
    const d=document.createElement('div'),b=document.createElement('button'),x=document.createElement('button');d.className='pj';
    b.className='pjOpen';b.setAttribute('aria-label','Open project '+(n+1)+(m.updated?', edited '+new Date(m.updated).toLocaleString():''));
    if(m.id===pid)b.setAttribute('aria-current','true');
    if(m.thumb){const im=new Image();im.alt='';im.src=m.thumb;b.appendChild(im)}
    b.onclick=()=>openProject(m.id);
    x.className='pjDel';x.setAttribute('aria-label','Delete project '+(n+1));x.innerHTML=ico('trash',18);
    let arm=0;x.onclick=()=>{if(arm){clearTimeout(arm);deleteProject(m.id);return}
      x.classList.add('arm');x.textContent='Delete?';arm=setTimeout(()=>{arm=0;x.classList.remove('arm');x.innerHTML=ico('trash',18)},3500)};
    d.append(b,x);g.appendChild(d);
  });
}
async function showProjects(){
  if(switching)return;if(busy){say('Wait until the export is finished');return}
  pool.forEach(m=>{if(m.type==='video')pauseVid(m)});
  await saveNow();await drawProjects();$('projects').hidden=false;$('app').inert=true;$('projClose').focus({preventScroll:true});
}
function closeProjects(){$('projects').hidden=true;$('app').inert=false}
$('projBtn').onclick=$('newProj').onclick=showProjects;$('projClose').onclick=closeProjects;
async function startUp(){
  pid=newPid();
  try{
    await Promise.race([tmpGone(),sleep(800)]);   // left over when the app was closed while copying
    defs=await idbGet('defs')||{};ui=await idbGet('ui')||{};mySize();freshSet();await migrate();
    const keys=(await idbOp('readonly',s=>s.getAllKeys())).map(String);
    mid=Math.max(0,...keys.filter(k=>k.startsWith('media:')).map(k=>+k.slice(6)));
    const cur=await idbGet('cur');let ids=(await projList()).map(m=>m.id);if(ids.includes(cur))ids=[cur,...ids.filter(i=>i!==cur)];
    if(ids.length)await loadProject(ids[0]);
  }catch(e){say('Couldn’t open your last project. It is still under Projects.')}
}

/* ---------- backup files ----------
   A backup is an ordinary zip (nothing is compressed): frameroll.json plus every photo and video under media/. Blobs are put together without reading them into memory at once. */
const CRC=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=c&1?0xEDB88320^c>>>1:c>>>1;CRC[i]=c>>>0}
async function crcOf(blob,tick){let c=~0;for(let o=0;o<blob.size;o+=4e6){const a=new Uint8Array(await blob.slice(o,o+4e6).arrayBuffer());for(let i=0;i<a.length;i++)c=CRC[(c^a[i])&255]^c>>>8;if(tick)tick(a.length)}return~c>>>0}
const le=(...f)=>{const a=new Uint8Array(f.reduce((t,x)=>t+x[1],0)),d=new DataView(a.buffer);let o=0;f.forEach(([v,n])=>{n===4?d.setUint32(o,v,true):d.setUint16(o,v,true);o+=n});return a};
async function makeZip(files,tick){   // [{name,blob}]
  const enc=new TextEncoder(),out=[],dir=[],d=new Date(),tm=d.getHours()<<11|d.getMinutes()<<5|d.getSeconds()>>1,dt=(d.getFullYear()-1980)<<9|(d.getMonth()+1)<<5|d.getDate();let at=0,ds=0;
  for(const f of files){
    const n=enc.encode(f.name),c=await crcOf(f.blob,tick),s=f.blob.size,mid2=[[20,2],[2048,2],[0,2],[tm,2],[dt,2],[c,4],[s,4],[s,4],[n.length,2],[0,2]];
    out.push(le([0x04034b50,4],...mid2),n,f.blob);const h=le([0x02014b50,4],[20,2],...mid2,[0,2],[0,2],[0,2],[0,4],[at,4]);dir.push(h,n);ds+=h.length+n.length;at+=30+n.length+s;
  }
  if(at+ds>4.2e9)throw new Error('big');
  const z=new Blob([...out,...dir,le([0x06054b50,4],[0,2],[0,2],[files.length,2],[files.length,2],[ds,4],[at,4],[0,2])],{type:'application/zip'});if(z.size!==at+ds+22)throw new Error('size');return z;
}
/* A Blob of its own with the content of a zip entry. Never put a slice of a file into IndexedDB: Safari then stores the WHOLE file, and after a restart the video reads as garbage.
   Big ones go through a temporary file in the browser's private folder, so they don't have to fit into memory. */
let tmpN=0;const TMP='restore',tmpOf=new WeakMap();
async function tmpGone(b){try{const d=await navigator.storage.getDirectory(),l=[];if(b)l.push(tmpOf.get(b));else for await(const k of d.keys())if(k.startsWith(TMP))l.push(k);for(const n of l)if(n)await d.removeEntry(n)}catch(e){}}
async function solid(z,type,big=6e7){
  const whole=n=>{if(n!==z.size)throw new Error('cut')};
  const tmp=TMP+Date.now()+'-'+(++tmpN);
  if(z.size>big&&navigator.storage&&navigator.storage.getDirectory&&window.Worker){
    const u=URL.createObjectURL(new Blob([`let h,at=0;onmessage=async e=>{const d=e.data;try{
      if(d.n){const f=await(await navigator.storage.getDirectory()).getFileHandle(d.n,{create:true});h=await f.createSyncAccessHandle();await h.truncate(0);at=0}
      else if(d.b){if(h.write(d.b,{at})!==d.b.byteLength)throw new Error('full');at+=d.b.byteLength}else{await h.flush();await h.close()}postMessage('')}catch(x){postMessage(x.name+' '+x.message)}}`],{type:'text/javascript'})),w=new Worker(u);
    const ask=(m,t)=>new Promise((y,n)=>{w.onmessage=e=>e.data?n(new Error(e.data)):y();w.onerror=()=>n(new Error('worker'));w.postMessage(m,t||[])});
    try{
      await ask({n:tmp});let n=0;for await(const b of z.parts()){const k=b.byteLength;await ask({b},[b.buffer]);n+=k}await ask({});whole(n);
      const b=new Blob([await(await(await navigator.storage.getDirectory()).getFileHandle(tmp)).getFile()],{type});tmpOf.set(b,tmp);return b;
    }catch(e){if(/quota|full/i.test(e.message))throw new Error('full');if(e.message==='cut')throw e}   // otherwise try it in memory
    finally{w.terminate();URL.revokeObjectURL(u)}
  }
  const l=[];let n=0;for await(const b of z.parts()){l.push(new Blob([b]));n+=b.byteLength}whole(n);return new Blob(l,{type});
}
const isZip=async b=>{try{return new DataView(await b.slice(0,4).arrayBuffer()).getUint32(0,true)===0x04034b50}catch(e){return false}};
/* Reads a backup from entry to entry instead of by its table of contents. Up to 7.10, videos over 150 MB were stored as a slice, and Safari kept the whole backup file in their place.
   Such a record (r.blob.size is right, but the content is the backup from its first byte) still holds the video, and a backup made from it has whole backups where its videos should be. */
async function walkZip(f,p=0){
  const o=new Map(),at=async(a,n)=>new DataView(await f.slice(a,a+n).arrayBuffer()),sig=async a=>{const d=await at(a,4);return d.byteLength<4?0:d.getUint32(0,true)};
  for(;;){
    const h=await at(p,30);if(h.byteLength<30||h.getUint32(0,true)!==0x04034b50)break;
    const cs=h.getUint32(18,true),size=h.getUint32(22,true),nl=h.getUint16(26,true),s=p+30+nl+h.getUint16(28,true),name=new TextDecoder().decode(await f.slice(p+30,p+30+nl).arrayBuffer());
    if(h.getUint16(8,true))break;   // packed by another program
    let e={size,parts:async function*(){for(let i=0;i<cs;i+=8e6)yield new Uint8Array(await f.slice(s+i,s+Math.min(cs,i+8e6)).arrayBuffer())}},next=s+cs;
    if(!name.endsWith('.json')&&await sig(s)===0x04034b50){const q=await walkZip(f,s);e=[...q.o.values()].find(x=>x.size===size);next=q.end}
    if(e)o.set(name,e);p=next}
  while(await sig(p)===0x02014b50){const d=await at(p,46);p+=46+d.getUint16(28,true)+d.getUint16(30,true)+d.getUint16(32,true)}
  return{o,end:await sig(p)===0x06054b50?p+22:p};
}
async function healthy(r){   // a record from the database -> the video itself, or null when it can't be saved
  if(r.type!=='video'||!await isZip(r.blob))return r.blob;
  try{const e=[...(await walkZip(r.blob)).o.values()].find(x=>x.size===r.blob.size);if(!e)return null;
    const b=await solid(e,r.blob.type);if(await isZip(b))return null;
    if(!await idbSet('media:'+r.id,{...r,blob:b}))return b;   // no room to keep it: good for now, tried again next time
    tmpGone(b);return(await idbGet('media:'+r.id)).blob}catch(e){console.error(e);return null}
}
async function mend(m){
  const r=await idbGet('media:'+m.id).catch(()=>null),b=r&&r.blob&&await healthy(r);m.hurt=false;if(m.gone)return;
  if(b){URL.revokeObjectURL(m.url);m.blob=b;m.url=URL.createObjectURL(b);say('A video that an older version had damaged is repaired')}
  else{m.bad=true;say('“'+m.name+'” is damaged and can’t be repaired. Select it and tap Replace.')}dirty=true;
}
const twin=async(a,b)=>{const t=async x=>new Uint8Array(await new Blob([await x.slice(0,32).arrayBuffer(),await x.slice(-32).arrayBuffer()]).arrayBuffer()).join();return a.size===b.size&&await t(a)===await t(b)};
async function readZip(f){   // name -> {size, parts()}
  const tail=new DataView(await f.slice(Math.max(0,f.size-66000)).arrayBuffer());let e=tail.byteLength-22;while(e>=0&&tail.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error('nozip');
  const size=tail.getUint32(e+12,true),off=tail.getUint32(e+16,true),d=new DataView(await f.slice(off,off+size).arrayBuffer()),dec=new TextDecoder(),o=new Map();
  if(size&&(d.byteLength<4||d.getUint32(0,true)!==0x02014b50)){const w=(await walkZip(f)).o;if(w.size)return w}
  for(let p=0;p+46<=d.byteLength&&d.getUint32(p,true)===0x02014b50;){
    const how=d.getUint16(p+10,true),cs=d.getUint32(p+20,true),nl=d.getUint16(p+28,true),at=d.getUint32(p+42,true),name=dec.decode(new Uint8Array(d.buffer,p+46,nl));
    o.set(name,{size:d.getUint32(p+24,true),parts:async function*(){   // the content, piece by piece
      const h=new DataView(await f.slice(at,at+30).arrayBuffer()),s=at+30+h.getUint16(26,true)+h.getUint16(28,true);
      if(!how){for(let i=0;i<cs;i+=8e6)yield new Uint8Array(await f.slice(s+i,s+Math.min(cs,i+8e6)).arrayBuffer());return}
      if(how!==8||typeof DecompressionStream==='undefined')throw new Error('packed');
      const r=f.slice(s,s+cs).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();for(;;){const q=await r.read();if(q.done)return;yield q.value}}});
    p+=46+nl+d.getUint16(p+30,true)+d.getUint16(p+32,true)}
  return o;
}
let bkFileOut=null,bkStop=false,bkIds=[];
const mb=n=>n<1e6?Math.max(1,Math.round(n/1e3))+' KB':n<1e9?(n/1e6).toFixed(n<1e7?1:0)+' MB':(n/1e9).toFixed(1)+' GB';
function bkShow(t,txt,p,done){$('bkTitle').textContent=t;$('bkTxt').textContent=txt;$('bkBar').parentElement.hidden=p==null;$('bkBar').style.width=(p||0)*100+'%';$('bkSave').hidden=done!=='save';$('bkClose').hidden=done==='wait';$('bkClose').textContent=done==='ok'?'OK':done==='save'?'Close':'Cancel';$('bkBox').hidden=false}
$('bkClose').onclick=()=>{bkStop=true;bkFileOut=null;$('bkBox').hidden=true};
async function backUp(ids){
  if(busy||switching)return;bkStop=false;bkFileOut=null;bkIds=ids;bkShow('Making the backup','Collecting your photos and videos…',0);
  try{
    if(!await saveNow())throw new Error('save');
    const J={app:'frameroll',v:1,made:Date.now(),projects:[],templates:[],looks:myLooks,lens,defs},files=[],ext=b=>({'image/jpeg':'jpg','image/png':'png','image/heic':'heic','image/webp':'webp','image/gif':'gif','video/mp4':'mp4','video/quicktime':'mov','video/webm':'webm'})[b.type]||'bin';
    const keys=(await idbOp('readonly',s=>s.getAllKeys())).map(String);if(ids===null){bkIds=ids=keys.filter(k=>k.startsWith('p:')).map(k=>+k.slice(2));J.templates=(await Promise.all(keys.filter(k=>k.startsWith('t:')).map(idbGet))).filter(Boolean)}
    let lost=0;
    for(const id of ids){
      const data=await idbGet('p:'+id),meta=await idbGet('m:'+id);if(!data)continue;const q={id,updated:meta&&meta.updated||0,thumb:meta&&meta.thumb||null,data,media:[],stab:{}};
      const on=new Set(data.layers.map(L=>L.m));data.pool=(data.pool||[]).filter(k=>on.has(k));   // not what was taken off the slides
      for(const k of data.pool){const r=await idbGet('media:'+k);if(r&&r.blob)r.blob=await healthy(r);if(!r||!r.blob){lost++;continue}const name='media/'+k+'.'+ext(r.blob);q.media.push({id:k,name:r.name,type:r.type,mime:r.blob.type,file:name});files.push({name,blob:r.blob});const sp=data.steady&&data.steady[k]&&await idbGet('stab:'+k);if(sp)q.stab[k]=sp}
      J.projects.push(q);if(bkStop)return;
    }
    if(!J.projects.length){bkShow('Nothing to back up yet','Add some photos to a project first.',null,'ok');return}
    files.unshift({name:'frameroll.json',blob:new Blob([JSON.stringify(J)],{type:'application/json'})});
    const all=files.reduce((t,f)=>t+f.blob.size,0);let n=0;
    const z=await makeZip(files,k=>{if(bkStop)throw new Error('stop');n+=k;bkShow('Making the backup',mb(n)+' of '+mb(all),n/all)});if(bkStop)return;
    const d=new Date(),p2=v=>String(v).padStart(2,'0');bkFileOut=new File([z],'momento backup '+d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())+' '+p2(d.getHours())+'.'+p2(d.getMinutes())+'.zip',{type:'application/zip'});
    bkShow(lost?'Your backup is ready, but not complete':'Your backup is ready',J.projects.length+(J.projects.length>1?' projects, ':' project, ')+mb(z.size)+'. Tap below, then choose Save to Files. iCloud Drive keeps it safe even if this iPad or iPhone is lost.'+' If you tap the file in the Files app it gets unpacked; that is not needed.'+(lost?' '+lost+(lost>1?' photos or videos':' photo or video')+' could not be read and are missing in it.':''),null,'save');
  }catch(e){if(!bkStop&&e.message!=='stop')bkShow('The backup didn’t work',e.message==='big'?'It would be larger than 4 GB. Please back up your projects one at a time.':'Something could not be read or saved. Nothing in the app was changed.',null,'ok')}
}
$('bkSave').onclick=async()=>{
  const f=bkFileOut;if(!f)return;
  const done=()=>{const t={};bkIds.forEach(i=>t[i]=Date.now());idbGet('backed').then(o=>idbSet('backed',{...o,...t})).then(backUI)};
  try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});done();$('bkBox').hidden=true;say('Backup saved');return}}catch(e){if(e&&e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);done();$('bkBox').hidden=true;say('Backup downloaded');
};
$('bkOne').onclick=$('bkExp').onclick=()=>backUp([pid]);$('bkAll').onclick=()=>backUp(null);$('bkOpen').onclick=()=>$('bkFile').click();
$('bkFile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)openBackup(f)};
// Always adds; projects that are already here are never replaced.
async function openBackup(f){
  if(busy||switching)return;bkStop=false;bkShow('Opening the backup','Reading the file…',0,'wait');const wrote=[];let made=[];switching=true;
  try{
    if(/^(image|video)\//.test(f.type)||/\.(png|jpe?g|heic|mov|mp4|webm)$/i.test(f.name))throw new Error('pic');if(/\.json$/i.test(f.name))throw new Error('unpacked');
    const z=await readZip(f),name=[...z.keys()].find(k=>/(^|\/)frameroll\.json$/.test(k)&&!k.startsWith('__MACOSX'));if(!name)throw new Error('nozip');
    const root=name.slice(0,-14),J=JSON.parse(await(await solid(z.get(name),'',Infinity)).text());if(J.app!=='frameroll'||!Array.isArray(J.projects))throw new Error('nozip');if(J.v>1)throw new Error('new');
    const keys=new Set((await idbOp('readonly',s=>s.getAllKeys())).map(String)),total=J.projects.reduce((t,p)=>t+p.media.length,0);let n=0,lost=0;
    for(const p of J.projects){
      let id=p.id;while(!id||keys.has('p:'+id)||id===pid)id=Date.now()+Math.floor(Math.random()*1e6);keys.add('p:'+id);const map={};
      for(const q of p.media){
        const g=z.get(root+q.file);if(!g){lost++;continue}const b=await solid(g,q.mime);if(q.type==='video'&&await isZip(b)){lost++;await tmpGone(b);continue}const nid=++mid;
        const l=[['media:'+nid,{id:nid,name:q.name,type:q.type,blob:b}]];if(p.stab&&p.stab[q.id])l.push(['stab:'+nid,p.stab[q.id]]);
        for(const[k,v]of l){if(!await idbSet(k,v))throw new Error('full');wrote.push(k)}map[q.id]=nid;if(!await twin((await idbGet('media:'+nid)).blob,b))throw new Error('copy');if(tmpOf.has(b))await tmpGone(b);bkShow('Opening the backup','Copying photo or video '+(++n)+' of '+total,n/Math.max(1,total),'wait')}
      const re=o=>Object.fromEntries(Object.entries(o||{}).filter(([k])=>map[k]).map(([k,v])=>[map[k],v])),d=p.data;
      const data={...d,pool:(d.pool||[]).map(k=>map[k]).filter(Boolean),layers:d.layers.map(L=>({...L,m:L.m?map[L.m]||null:null})),mutes:re(d.mutes),trims:re(d.trims),vols:re(d.vols),rates:re(d.rates),steady:re(d.steady)};
      for(const[k,v]of[['p:'+id,data],['m:'+id,{id,updated:p.updated||Date.now(),thumb:p.thumb}]]){if(!await idbSet(k,v))throw new Error('full');wrote.push(k)}made.push(id);
    }
    for(const t of J.templates||[])if(!keys.has('t:'+t.id))await idbSet('t:'+t.id,t);
    const lk=new Set(myLooks.map(lookKey));(J.looks||[]).map(newLook).forEach(k=>{if(!lk.has(lookKey(k)))myLooks=[...myLooks,k]});idbSet('looks',myLooks);lens=[...new Set([...lens,...(J.lens||[])])];idbSet('lens',lens);if(J.defs&&!Object.keys(defs).length&&J.projects.length>1){defs=J.defs;idbSet('defs',defs)}
    switching=false;bkShow(made.length>1?made.length+' projects are back':'Your project is back',(made.length>1?'You find them under Projects.':'It opens now.')+' Your other projects were not changed.'+(lost?' '+lost+(lost>1?' photos or videos are':' photo or video is')+' missing or damaged in this backup.':''),null,'ok');
    if(made.length>1)await drawProjects();else if(made.length&&!await openProject(made[0]))bkShow('Your project is saved, but didn’t open','You find it under Projects. If it doesn’t open there either, please send me a picture of this message.',null,'ok');
  }catch(e){
    console.error(e);if(wrote.length)await idbOp('readwrite',s=>wrote.forEach(k=>s.delete(k))).catch(()=>{});   // all or nothing
    tmpGone();const zip='Choose the zip file that “Back up this project” made. ';
    bkShow('This backup can’t be opened',e.message==='full'?'There is not enough free space on this device. Nothing was changed.':e.message==='new'?'It was made with a newer version. Close and reopen the app to update it, then try again.':e.message==='pic'?'This is a finished picture or video from Export. It can’t be turned back into a project. '+zip:e.message==='unpacked'?'This backup was unpacked. '+zip+'If you only have the folder, hold it in the Files app and choose Compress, then open that zip.':e.message==='cut'?'The file is not complete. If it is in iCloud Drive, wait until it has finished downloading, then try again.':e.message==='nozip'?'This file is not a momento backup, or it is not complete. '+zip:'Something went wrong while reading it. Nothing was changed. (Details: '+(e.name||'')+' '+(e.message||e)+')',null,'ok');
  }finally{switching=false}
}
async function backUI(){let t=0;try{t=(await idbGet('backed')||{})[pid]||0}catch(e){}$('bkNote').textContent=t?'Last backup of this project: '+new Date(t).toLocaleString([],{dateStyle:'medium',timeStyle:'short'})+'.':'No backup of this project yet. Clearing Safari’s data would erase it.'}
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});   // asks the browser not to clear the projects by itself

/* ---------- pointer interaction ---------- */
/* The + of every empty frame is a real button over the canvas (like the Add button), because the photo menu opens only from a click. Any other touch on it belongs to the canvas: tapOnly().
   Safari on iPhone and iPad drops a click when something new to tap (a toolbar) appears between touching and the click. So nothing is shown before it: see waitFill(). */
const fB=[];let fP=null;   // fP: the finger on a + (of a frame, or the one after the last slide)
function frameBtns(){
  const z=view.z;let n=0;
  if(ready&&!multi&&!lift&&!cropMode)for(const L of layers){
    if(L.t!=='p'||L.m)continue;const w=Math.min(64,Math.min(L.w,L.h)*z*.44),x=(L.X-view.x)*z,y=(L.Y-view.y)*z;
    if(w<28||x<-w||y<-w||x>cv.clientWidth+w||y>cv.clientHeight+w||topHit(L.X,L.Y)!==L||sel&&sel!==L&&hitH(sel,L.X,L.Y))continue;
    const b=fB[n]||(fB[n]=frameBtn()),t='translate('+(x-w/2).toFixed(1)+'px,'+(y-w/2).toFixed(1)+'px)',s=w.toFixed(1)+'px';n++;b._L=L;if(b._t!==t)b.style.transform=b._t=t;if(b._s!==s)b.style.width=b.style.height=b._s=s;if(b.hidden)b.hidden=false}
  for(;n<fB.length;n++)if(!fB[n].hidden)fB[n].hidden=true;
}
// For a button over the canvas that only wants the tap: a finger that moves, is one of two, or (with hold) stays longer than that goes on to the canvas.
function tapOnly(b,down,gone,hold=0){
  b.onpointerdown=e=>{if(e.button)return;down();const p={pointerId:e.pointerId,clientX:e.clientX,clientY:e.clientY,timeStamp:e.timeStamp};
    if(fP||P.size){gone();cv.onpointerdown(p);return}   // a second finger
    try{b.setPointerCapture(e.pointerId)}catch(_){}fP={...p,held:hold,give:gone,tm:hold?setTimeout(giveF,hold):0}};
  b.onpointermove=e=>{if(fP&&e.pointerId===fP.pointerId&&Math.hypot(e.clientX-fP.clientX,e.clientY-fP.clientY)>6){fP.held=0;giveF();cv.onpointermove(e)}};
  b.onpointerup=b.onpointercancel=e=>{if(fP&&e.pointerId===fP.pointerId){clearTimeout(fP.tm);fP=null}};
}
{ let ok=true;tapOnly($('addS'),()=>{ok=true},()=>{ok=false});$('addS').onclick=()=>{if(ok)addSlide(N);ok=true} }
function frameBtn(){
  const b=document.createElement('button');b.className='fB';b.setAttribute('aria-label','Add a photo to this frame');let L=null;
  tapOnly(b,()=>{L=b._L},()=>{L=null},250);
  b.onclick=()=>{const q=L||fillL;L=fillL=null;if(q)fillFrame(q)};
  $('fBtns').appendChild(b);return b;
}
function giveF(){const q=fP;fP=null;if(q){clearTimeout(q.tm);q.give();cv.onpointerdown(q)}}
let fillL=null,fillT=0;
function fillFrame(L){clearTimeout(fillT);if(!layers.includes(L)||L.m)return;sel=L;act=slideOf(L);pickMedia();sync()}
function waitFill(L){sel=fillL=L;dirty=true;clearTimeout(fillT);fillT=setTimeout(()=>{fillL=null;sync()},500)}   // an empty frame was tapped: the click comes next
const P=new Map();let drag=null,pinch=null,lp=0,didPinch=false;
const toXY=(px,py)=>{const b=cv.getBoundingClientRect();return{x:view.x+(px-b.left)/view.z,y:view.y+(py-b.top)/view.z,k:1/view.z}};
const toL=e=>toXY(e.clientX,e.clientY);
const topHit=(x,y,not)=>{for(let i=layers.length-1;i>=0;i--)if(layers[i]!==not&&layers[i].t!=='b'&&hit(layers[i],x,y))return layers[i];return null};
function inImage(L,x,y){const r=mrect(L);if(!r)return false;const p=loc(L,x,y),sx=L.fx?-1:1,sy=L.fy?-1:1;
  return Math.abs(p.x-sx*L.cx*r.mx)<=r.dw/2&&Math.abs(p.y-sy*L.cy*r.my)<=r.dh/2}
// keep the photo exactly where it is while the crop frame changes size
function anchorOf(L){const r=mrect(L);return r?{ax:L.cx*r.mx,ay:L.cy*r.my,dw:r.dw,dh:r.dh,kabs:r.dw/sz(L.m.el)[0]}:null}
function applyAnchor(L,a){
  if(!a)return;const[mw,mh]=sz(L.m.el),iw=L.w-2*L.bw,ih=L.h-2*L.bw;if(iw<=0||ih<=0)return;
  L.cz=cl(a.kabs/Math.max(iw/mw,ih/mh),1,6);const r=mrect(L);
  L.cx=r.mx>1?cl(a.ax/r.mx,-1,1):0;L.cy=r.my>1?cl(a.ay/r.my,-1,1):0;
}
function startPinch(){
  const[a,b]=[...P.values()];clearTimeout(lp);maskStop();lift=null;drag=null;guides=[];didPinch=true;view.auto=false;
  const mid2=toXY((a.x+b.x)/2,(a.y+b.y)/2),pa=toXY(a.x,a.y),pb=toXY(b.x,b.y),d=Math.hypot(a.x-b.x,a.y-b.y),an=Math.atan2(b.y-a.y,b.x-a.x);
  const both=L=>L&&hit(L,pa.x,pa.y,40*K())&&hit(L,pb.x,pb.y,40*K());
  if(sel&&cropMode&&sel.t==='p'&&sel.m&&both(sel)){save();pinch={k:'crop',d,cz:sel.cz}}
  else if(sel&&!cropMode&&!masking()&&both(sel)){save();pinch={k:'layer',d,a:an,w:sel.w,h:sel.h,rot:sel.rot,size:sel.size}}
  else pinch={k:'view',d,z:view.z,px:mid2.x,py:mid2.y};
}
cv.onpointerdown=e=>{
  if(fP&&fP.pointerId!==e.pointerId){fP.held=0;giveF()}const hold=450-(e.held||0);
  try{cv.setPointerCapture(e.pointerId)}catch(_){}P.set(e.pointerId,{x:e.clientX,y:e.clientY});
  clearTimeout(lp);clearTimeout(fillT);fillL=null;
  if(P.size===2){startPinch();return}
  if(P.size>2)return;
  didPinch=false;const wasFly=!!fly;fly=null;   // touching a gliding view stops it
  const l=toL(e);
  if(pickF&&sel&&hit(sel,l.x,l.y)){pickF=false;setSpot(l.x,l.y);P.delete(e.pointerId);return}
  if(multi){
    const b=multi.length?gbox():null,m={L:multi[0],sx:l.x,sy:l.y,cx:e.clientX,cy:e.clientY,px:e.clientX,py:e.clientY,moved:false,sv:false,grp:multi.map(L=>({L,X:L.X,Y:L.Y,w:L.w,h:L.h,s:L.size})),box:b};
    const c=b&&gCorners(b).map(h=>({...h,d:Math.hypot(h.x-l.x,h.y-l.y)*view.z})).sort((p,q)=>p.d-q.d)[0];
    if(c&&c.d<26){drag={...m,gz:c};return}
    if(multi.some(L=>hit(L,l.x,l.y))){drag={...m,mv:1,X0:b.X,Y0:b.Y};return}
    drag={pan:1,L:topHit(l.x,l.y),wasFly,sx:l.x,sy:l.y,vx:view.x,vy:view.y,cx:e.clientX,cy:e.clientY,tr:[{t:e.timeStamp,x:e.clientX,y:e.clientY}],moved:false};return;
  }
  if(maskDown(e,l))return;const mask=masking();
  if(sel&&!mask){const h=hitH(sel,l.x,l.y);
    if(h){drag={h,L:sel,sx:l.x,sy:l.y,X0:sel.X,Y0:sel.Y,w0:sel.w,h0:sel.h,s0:sel.size,sv:false,anc:cropMode&&sel.t==='p'?anchorOf(sel):null};return}}
  if(cropMode&&sel&&sel.t==='p'&&sel.m){
    drag={crop:1,L:sel,sx:l.x,sy:l.y,cx:e.clientX,cy:e.clientY,c0x:sel.cx,c0y:sel.cy,moved:false,sv:false};return}
  // Only a photo that is already selected moves under the finger. Anything else: swipe = change slides, tap = select, hold = pick up.
  // On the selected photo: dragging moves it freely, holding still first picks it up, to be placed in a frame or swapped.
  if(sel&&!mask&&hit(sel,l.x,l.y)){if(sel.t==='p')lp=setTimeout(()=>{const T=topHit(l.x,l.y);pickUp(T&&T.t==='p'?T:sel,l)},hold);   // the photo you see there, also when the selected one lies under it
    drag={mv:1,L:sel,sx:l.x,sy:l.y,X0:sel.X,Y0:sel.Y,cx:e.clientX,cy:e.clientY,px:e.clientX,py:e.clientY,moved:false,sv:false};return}
  const L=topHit(l.x,l.y);
  drag={pan:1,L,wasFly,sx:l.x,sy:l.y,vx:view.x,vy:view.y,cx:e.clientX,cy:e.clientY,tr:[{t:e.timeStamp,x:e.clientX,y:e.clientY}],moved:false};
  if(L&&L.t==='p'&&!mask&&!mat)lp=setTimeout(()=>pickUp(L,l),hold);
};
function pickUp(L,l){
  if(!drag||drag.moved||P.size!==1||!layers.includes(L))return;
  const d=drag,lay=layers.some(f=>f!==L&&f.t==='p'&&(f.si!=null||!f.m));drag=null;cropMode=false;sel=L;act=slideOf(L);lift={L,x:l.x,y:l.y,cx:d.cx,cy:d.cy,px:d.cx,py:d.cy,tgt:null,moved:false};
  navigator.vibrate&&navigator.vibrate(25);say(lay?'Drop it on another photo to swap them, or on an empty frame':L.pile?'Drop it where you want it':'Drop it where you want it, or on another photo to swap');sync();
}
/* What a held photo would be dropped on. On a slide with a layout that is the photo you see under the finger, framed or loose, whatever overlaps; a tiny nudge doesn't count.
   Photos of an untouched pile are looked through: for an empty frame under them always, for any frame when the held photo belongs to the pile too.
   Without a layout, loose photos only swap when they lie apart: overlapping ones are being arranged by hand.
   g.stay: a layout photo let go over its own frame, or in the gap or margin beside it, keeps its place. */
function dropOn(g,l){
  const far=Math.hypot(g.px-g.cx,g.py-g.cy)>36,laid=i=>layers.some(f=>f.t==='p'&&f.si!=null&&slideOf(f)===i);
  const find=()=>{
    let pile=null,top=true;
    for(let i=layers.length-1;i>=0;i--){
      const T=layers[i];if(T===g.L||T.t!=='p'||!hit(T,l.x,l.y))continue;
      if(!T.m)return g.L.m&&(top||far)?T:pile;
      if(T.si!=null)return pile||(far?T:null);
      if(!laid(slideOf(T))){if(!T.pile&&!g.L.pile&&!overlap(T,g.L))return T}
      else if(!inPile(T))return pile||(far?T:null);
      else if(!inPile(g.L)&&far)pile=pile||T;
      top=false}
    return pile};
  const T=find();g.stay=!T&&g.L.si!=null&&hit(g.L,l.x,l.y,Math.max(st.gap,st.margin)+1);return T;
}
/* Two photos change places. Frames keep their size, border and angle. A loose photo takes the shape of the picture it gets, unless it was cropped. */
function swapPics(A,B){
  const own=L=>{const[w,h]=L.m?sz(L.m.el):[0,0];return L.si==null&&w>0&&L.cz<1.01&&Math.abs(L.w/L.h/(w/h)-1)<.03},mixed=(A.si==null)!==(B.si==null),free=mixed?[A,B].filter(own):[];
  for(const k of['m','cz','cx','cy','look','fx','fy']){const t=A[k];A[k]=B[k];B[k]=t}
  if(mixed)[A,B].forEach(L=>{L.cz=1;L.cx=L.cy=0});
  free.forEach(L=>{const[w,h]=L.m?sz(L.m.el):[0,0];if(!w)return;const a=L.w*L.h;L.w=Math.sqrt(a*w/h);L.h=a/L.w});
  A.auto=B.auto=false;A.pile=B.pile=null;
}
function panMove(e){
  const d=drag,b=bounds(view.z);
  if(!d.ax){   // decide the direction once: sideways swipes never drift up or down
    const ax=Math.abs(e.clientX-d.cx),ay=Math.abs(e.clientY-d.cy);
    d.ax=b.y0===b.y1||ax>1.5*ay?'x':ay>1.5*ax?'y':'xy';d.cx=e.clientX;d.cy=e.clientY}
  if(d.ax!=='y')view.x=rubber(d.vx-(e.clientX-d.cx)/view.z,b.x0,b.x1);
  if(d.ax!=='x')view.y=rubber(d.vy-(e.clientY-d.cy)/view.z,b.y0,b.y1);
  d.tr.push({t:e.timeStamp,x:e.clientX,y:e.clientY});while(d.tr.length>2&&e.timeStamp-d.tr[0].t>90)d.tr.shift();
  dirty=true;
}
function panEnd(d,t){
  const a=d.tr[0],z=d.tr[d.tr.length-1],dt=a&&z?z.t-a.t:0,live=dt>0&&t-z.t<60;
  settle(live&&d.ax!=='y'?-(z.x-a.x)/dt/view.z:0,live&&d.ax!=='x'?-(z.y-a.y)/dt/view.z:0);
}
// carrying a photo to the left or right edge of the screen scrolls to the neighbouring slides
let edgeT=0;
function stepEdge(now){
  const g=lift||(drag&&drag.mv&&drag.moved?drag:null),dt=Math.min(40,now-edgeT);edgeT=now;if(!g)return;
  const r=cv.getBoundingClientRect(),d=g.px>r.right-34&&g.px>g.cx+16?1:g.px<r.left+34&&g.px<g.cx-16?-1:0;if(!d)return;
  const b=bounds(view.z),x=cl(view.x+d*dt*.55/view.z,b.x0,b.x1);if(x===view.x)return;
  view.x=x;view.auto=false;g.edged=true;carry(g);dirty=true;
}
function carry(g){
  const l=toXY(g.px,g.py);
  if(g===lift){
    g.tgt=dropOn(g,l);if(g.tgt){g.x=l.x;g.y=l.y;guides=[]}else[g.x,g.y]=snapMove(g.L,l.x,l.y,l.k);return}
  if(g.grp){
    const[x,y]=snapMove(g.box,g.X0+l.x-g.sx,g.Y0+l.y-g.sy,l.k,multi);g.grp.forEach(o=>{o.L.X=o.X+x-g.X0;o.L.Y=o.Y+y-g.Y0});return}
  const[nx,ny]=snapMove(g.L,g.X0+l.x-g.sx,g.Y0+l.y-g.sy,l.k);g.L.X=nx;g.L.Y=ny;
}
function overlap(a,b){const p=bb(a),q=bb(b);return Math.abs(a.X-b.X)<(p.w+q.w)/2-4&&Math.abs(a.Y-b.Y)<(p.h+q.h)/2-4}
// Straight photos and texts on the same slide (or reaching into it) that others can line up with. An untouched pile is left out: its many edges would catch everything.
// L may lie across two slides: then the photos of both count.
const mates=(L,not)=>{const a=cl(Math.floor((L.X-L.w/2+20)/U),0,N-1)*U,b=(cl(Math.floor((L.X+L.w/2-20)/U),0,N-1)+1)*U;return layers.filter(o=>o.t!=='b'&&!not.includes(o)&&!o.rot&&!inPile(o)&&o.X+o.w/2>a+20&&o.X-o.w/2<b-20)};
// Two fingers always turn a little: ignore the first few degrees, and settle on straight.
function twist(rot,d){
  d=Math.atan2(Math.sin(d),Math.cos(d));const q=Math.PI/2,free=.14;
  let r=Math.abs(d)<free?rot:rot+d-Math.sign(d)*free;const n=Math.round(r/q);if(st.snap&&Math.abs(r-n*q)<.07)r=n%4===0?0:n*q;return r;
}
// Two-finger resizing grows from the middle: catch on a mate's width or height, or when an edge reaches a mate's or the slide's edge.
function snapPinch(L,w,h){
  guides=[];if(!st.snap||L.rot)return[w,h];
  const T=(4+st.snap*4)*K(),c=[],m=mates(L,[L]);let b=null;
  const ex=x=>c.push({r:2*Math.abs(x-L.X)/w,d:Math.abs(2*Math.abs(x-L.X)-w)/2,g:{x}}),ey=y=>c.push({r:2*Math.abs(y-L.Y)/h,d:Math.abs(2*Math.abs(y-L.Y)-h)/2,g:{y}});
  for(let j=0;j<=N;j++)ex(j*U);ey(0);ey(H());
  m.forEach(o=>{ex(o.X-o.w/2);ex(o.X+o.w/2);ey(o.Y-o.h/2);ey(o.Y+o.h/2);if(o.t==='p')c.push({r:o.w/w,d:Math.abs(o.w-w)/2-.01},{r:o.h/h,d:Math.abs(o.h-h)/2-.01})});
  c.forEach(q=>{if(q.d<T&&q.r*Math.min(w,h)>=60&&(!b||q.d<b.d))b=q});
  if(b){w*=b.r;h*=b.r;if(b.g)guides.push(b.g);m.forEach(o=>{if(o.t==='p'&&(Math.abs(o.w-w)<.5||Math.abs(o.h-h)<.5))guides.push({L:o})})}
  return[w,h];
}
function snapMove(L,nx,ny,k,not=[L]){
  guides=[];if(!st.snap||L.rot)return[nx,ny];
  const T=st.snap*4*k,xc=[],xe=[],yc=[H()/2],ye=[0,H()],own=t=>Math.abs(t*2/U-Math.round(t*2/U))<1e-6;   // own: a line of the slide itself; it beats other photos
  for(let j=0;j<=N;j++){xe.push(j*U);if(j<N)xc.push(j*U+U/2);if(j&&j<N)xc.push(j*U)}   // the middle can also sit exactly between two slides
  mates({X:nx,w:L.w},not).forEach(o=>{xe.push(o.X-o.w/2,o.X+o.w/2);xc.push(o.X);ye.push(o.Y-o.h/2,o.Y+o.h/2);yc.push(o.Y)});
  const pick=(pairs,ax)=>{let best=null;
    for(const[v,list]of pairs)for(const t of list){const d=t-v,s=Math.abs(d)+((ax==='x'?own(t):t===0||t===H()||t===H()/2)?0:T);if(Math.abs(d)<T&&(!best||s<best.s))best={d,t,s}}
    if(best)guides.push(ax==='x'?{x:best.t}:{y:best.t});return best?best.d:0};
  const dx=pick([[nx,xc],[nx-L.w/2,xe],[nx+L.w/2,xe]],'x'),dy=pick([[ny,yc],[ny-L.h/2,ye],[ny+L.h/2,ye]],'y');
  return[nx+dx,ny+dy];
}
// While resizing: the dragged edge catches on slide edges and on other photos' edges, and the size catches on the width or height of another photo.
function snapSize(g,w,h){
  guides=[];const L=g.L,{sx,sy}=g.h;if(!st.snap||L.rot||L.t!=='p')return[w,h];
  const T=st.snap*6*K(),fx=g.X0-sx*g.w0/2,fy=g.Y0-sy*g.h0/2,xs=[],ys=[];
  if(sx)for(let j=0;j<=N;j++)xs.push({w:sx*(j*U-fx),x:j*U});
  if(sy)for(const y of[0,H()])ys.push({h:sy*(y-fy),y});
  mates(L,[L]).forEach(o=>{
    if(sx){for(const x of[o.X-o.w/2,o.X+o.w/2])xs.push({w:sx*(x-fx),x});if(o.t==='p')xs.push({w:o.w,x:fx+sx*o.w,L:o})}
    if(sy){for(const y of[o.Y-o.h/2,o.Y+o.h/2])ys.push({h:sy*(y-fy),y});if(o.t==='p')ys.push({h:o.h,y:fy+sy*o.h,L:o})}});
  let bx=null,by=null;const less=(d,b)=>d<T&&(!b||d<b.d-.01);
  xs.forEach(c=>{const d=Math.abs(c.w-w);if(c.w>=60&&less(d,bx))bx={...c,d}});
  ys.forEach(c=>{const d=Math.abs(c.h-h);if(c.h>=60&&less(d,by))by={...c,d}});
  if(sx&&sy){if(bx&&by){if(bx.d<by.d)by=null;else bx=null}   // a corner keeps the shape, so only one side can decide
    const r=bx?bx.w/g.w0:by?by.h/g.h0:0;if(r){w=g.w0*r;h=g.h0*r}}
  else{if(bx)w=bx.w;if(by)h=by.h}
  // name every photo that now has the same width or height
  const hitB=bx||by;if(hitB){guides.push(bx?{x:bx.x}:{y:by.y});mates(L,[L]).forEach(o=>{if(o.t==='p'&&(bx&&Math.abs(o.w-w)<.5||by&&Math.abs(o.h-h)<.5))guides.push({L:o})})}
  return[w,h];
}
cv.onpointermove=e=>{
  const p=P.get(e.pointerId);if(!p)return;
  if(P.size===2&&pinch){
    P.set(e.pointerId,{x:e.clientX,y:e.clientY});const[a,b]=[...P.values()],d=Math.hypot(a.x-b.x,a.y-b.y),r=d/pinch.d,an=Math.atan2(b.y-a.y,b.x-a.x);
    if(pinch.k==='crop'&&sel)sel.cz=cl(pinch.cz*r,1,6);
    else if(pinch.k==='layer'&&sel){
      if(sel.t==='t'){sel.size=cl(pinch.size*r,20,400);sel.rot=twist(pinch.rot,an-pinch.a)}
      else{sel.rot=twist(pinch.rot,an-pinch.a);[sel.w,sel.h]=snapPinch(sel,Math.max(60,pinch.w*r),Math.max(60,pinch.h*r))}}
    else if(pinch.k==='view'){
      const rc=cv.getBoundingClientRect(),mx=(a.x+b.x)/2-rc.left,my=(a.y+b.y)/2-rc.top;
      view.z=cl(pinch.z*r,zMin(),ZMAX);view.x=pinch.px-mx/view.z;view.y=pinch.py-my/view.z;const q=bounds(view.z);if(q.y0===q.y1)view.y=q.y0}
    dirty=true;return}
  const l=toL(e);
  if(lift){lift.px=e.clientX;lift.py=e.clientY;if(Math.hypot(lift.px-lift.cx,lift.py-lift.cy)>8)lift.moved=true;carry(lift);dirty=true;return}
  if(!drag)return;
  if(drag.mk){maskMove(e,l);return}
  if(drag.h){
    const L=drag.L;
    if(!drag.sv){save();drag.sv=true}
    if(drag.h.n==='size')resizeFrom(drag,l);
    else{let r=Math.atan2(l.y-L.Y,l.x-L.X)-Math.PI/2;const qq=Math.PI/2,n=Math.round(r/qq)*qq;if(st.snap&&Math.abs(r-n)<.03)r=n;L.rot=r}
    dirty=true;return;
  }
  if(!drag.moved&&Math.hypot(e.clientX-drag.cx,e.clientY-drag.cy)>8){drag.moved=true;clearTimeout(lp)}
  if(!drag.moved)return;
  if(drag.pan){panMove(e);return}
  const L=drag.L;if(!drag.sv){save();drag.sv=true}
  if(drag.gz){groupSize(drag,l);dirty=true;return}
  if(drag.crop){
    const r=mrect(L);if(r){const dx=l.x-drag.sx,dy=l.y-drag.sy,c=Math.cos(L.rot),s=Math.sin(L.rot),ldx=(dx*c+dy*s)*(L.fx?-1:1),ldy=(-dx*s+dy*c)*(L.fy?-1:1);
      if(r.mx>1)L.cx=drag.c0x+ldx/r.mx;if(r.my>1)L.cy=drag.c0y+ldy/r.my}
  }else{
    drag.px=e.clientX;drag.py=e.clientY;carry(drag);
  }
  dirty=true;
};
function endPtr(e){
  clearTimeout(lp);
  const cancel=e.type==='pointercancel';
  if(lift){
    const g=lift,{L,tgt}=g,inside=g.x>=0&&g.x<=N*U&&g.y>=0&&g.y<=H();lift=null;P.delete(e.pointerId);say('');
    if(g.moved&&inside&&!cancel){
      if(tgt||!g.stay)save();
      if(tgt&&!tgt.m){
        Object.assign(tgt,{m:L.m,cz:1,cx:0,cy:0,look:L.look,fx:L.fx,fy:L.fy});act=slideOf(tgt);sel=null;   // nothing stays selected after placing: the next touch belongs to the photo you see there
        if(L.auto)L.auto=false;
        if(L.si!=null)L.m=null;else layers=layers.filter(q=>q!==L);   // a layout frame stays behind, empty
      }else if(tgt){swapPics(L,tgt);sel=null;act=slideOf(tgt);say('Swapped')}
      else if(!g.stay){L.X=g.x;L.Y=g.y;act=slideOf(L)}
    }
    if(g.edged)settle();
    sync();return;
  }
  const d=drag;P.delete(e.pointerId);
  if(P.size<2&&pinch){pinch=null;guides=[]}
  if(P.size)return;
  drag=null;guides=[];
  if(didPinch){didPinch=false;actFromView();settle();sync();return}
  if(!d){sync();return}
  if(d.mk){maskUp(d,e);return}
  if(d.pan){
    if(d.moved){panEnd(d,e.timeStamp);sync();return}
    if(d.wasFly||cancel){settle();sync();return}
    if(multi){pick(d.L);return}
    if(mat){if(cancel)sync();else matchTo(d.L);return}
    cropMode=false;sel=d.L;if(sel)act=slideOf(sel);else if(d.sx>=0&&d.sx<N*U)act=cl(Math.floor(d.sx/U),0,N-1);
    if(!cancel&&sel&&sel.t==='p'&&!sel.m)waitFill(sel);else sync();return;
  }
  if(d.crop&&!d.moved&&!inImage(d.L,d.sx,d.sy))cropMode=false;   // tap outside the photo leaves crop mode
  if(d.grp){
    if(d.moved){if(d.mv)act=slideOf(gbox());if(d.edged)settle();sync()}else if(d.mv&&!cancel)pick(topHit(d.sx,d.sy));else sync();
    return}
  if(d.mv&&layers.includes(d.L)){
    act=slideOf(d.L);
    if(d.moved){if(d.edged)settle();}
    else if(!cancel){   // tap: another photo on top gets selected, the same one is let go
      const T=topHit(d.sx,d.sy);
      if(T&&T!==d.L){sel=T;act=slideOf(T)}
      else if(d.L.t==='p'&&!d.L.m){waitFill(d.L);return}
      else sel=null;
    }
  }
  sync();
}
cv.onpointerup=endPtr;cv.onpointercancel=endPtr;
cv.onclick=()=>{const L=fillL;fillL=null;if(L)fillFrame(L)};   // beside the + of an empty frame
let wT=0;
$('stage').addEventListener('wheel',e=>{
  e.preventDefault();
  if(cropMode&&sel&&sel.t==='p'){sel.cz=cl(sel.cz*Math.exp(-e.deltaY*(e.ctrlKey?.01:.0015)),1,6);dirty=true;clearTimeout(wT);wT=setTimeout(sync,200);return}
  if(Math.abs(e.deltaX)>Math.abs(e.deltaY)&&!e.ctrlKey){
    fly=null;const b=bounds(view.z);view.x=cl(view.x+e.deltaX/view.z,b.x0,b.x1);dirty=true;
    clearTimeout(wT);wT=setTimeout(()=>{settle();sync()},140);return}
  const rc=cv.getBoundingClientRect();
  zoomAt(Math.exp(-e.deltaY*(e.ctrlKey?.01:.0015)),e.clientX-rc.left,e.clientY-rc.top);
  clearTimeout(wT);wT=setTimeout(()=>{settle();sync()},200);
},{passive:false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('keydown',e=>{
  if(!$('projects').hidden){if(e.key==='Escape')closeProjects();return}
  if(/INPUT|SELECT|TEXTAREA/.test((e.target||{}).tagName||''))return;
  if(multi){if(e.key==='Escape')endMulti();else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();$('mDel').onclick()}return}
  if(e.key==='Escape'){if(cropMode)cropMode=false;else sel=null;sync()}
  else if((e.key==='Delete'||e.key==='Backspace')&&sel){e.preventDefault();if(masking()){const m=mkM();if(m){save();setMs(msOf(sel).filter(q=>q!==m));sync()}}else $('del').onclick()}
});

/* ---------- context bar and crop bar ---------- */
$('cCrop').onclick=()=>{if(sel&&sel.t==='p'&&sel.m){cropMode=true;sync();say('Drag to reposition. Pick a shape below.')}};
(function(){
  const bar=$('cropBar');
  const done=document.createElement('button');done.className='rc done';done.innerHTML=ico('check',18)+'Done';done.onclick=()=>{cropMode=false;sync()};bar.appendChild(done);
  const mk=(label,key,r,fn)=>{const b=document.createElement('button');b.className='rc';b.textContent=label;b.dataset.k=key;b.dataset.r=r;b.onclick=fn;bar.appendChild(b)};
  mk('Free','free','0',()=>say('Drag the frame handles to resize freely'));
  mk('Original','o','o',()=>frameRatio('o'));
  CROPR.forEach(([n,a,b])=>mk(n,n,a/b,()=>frameRatio(a/b)));
  const c=document.createElement('div');c.className='crx';
  c.innerHTML='<input type="number" id="cra" step="any" min="0.1" inputmode="decimal" placeholder="W" aria-label="Custom width ratio">:<input type="number" id="crb" step="any" min="0.1" inputmode="decimal" placeholder="H" aria-label="Custom height ratio">';
  bar.appendChild(c);
  ['cra','crb'].forEach(id=>$(id).onchange=()=>{const a=+$('cra').value,b=+$('crb').value;if(a>0&&b>0)frameRatio(a/b)});
})();
function frameRatio(r){
  const L=sel;if(!L||L.t!=='p')return;let q=r;
  if(r==='o'){if(!L.m)return;const[mw,mh]=sz(L.m.el);if(!mw)return;q=mw/mh}
  const r0=mrect(L);if(!r0)return;
  save();const anc=anchorOf(L);
  // same visible area, new shape, but never larger than the photo itself, so the photo stays put and the frame just crops it
  let iw=Math.sqrt(r0.iw*r0.ih*q),ih=iw/q;const f=Math.min(1,r0.dw/iw,r0.dh/ih);iw*=f;ih*=f;
  L.w=iw+2*L.bw;L.h=ih+2*L.bw;applyAnchor(L,anc);sync();
}
$('cRep').onclick=()=>{if(sel)pickMedia(sel)};
$('cEdit').onclick=()=>{if(tool!=='text')openTool('text');setTimeout(()=>$('tin').focus(),60)};
$('cPos').onclick=()=>{if(tool!=='position')openTool('position')};
$('dup').onclick=()=>{if(!sel)return;save();const c={...sel,uid:0,X:sel.X+50,Y:sel.Y+50};layers.push(c);sel=c;sync()};
$('del').onclick=()=>{if(!sel)return;save();layers=layers.filter(L=>L!==sel);sel=null;sync()};
/* ---------- several at once ---------- */
// multi = null (off) or the list of picked layers, in the order they were picked
const gbox=()=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;multi.forEach(L=>{const q=bb(L);a=Math.min(a,L.X-q.w/2);c=Math.max(c,L.X+q.w/2);b=Math.min(b,L.Y-q.h/2);d=Math.max(d,L.Y+q.h/2)});return{X:(a+c)/2,Y:(b+d)/2,w:c-a,h:d-b,rot:0}};
const gCorners=b=>[[-1,-1],[1,-1],[-1,1],[1,1]].map(([sx,sy])=>({sx,sy,x:b.X+sx*b.w/2,y:b.Y+sy*b.h/2}));
const tagged=L=>{L.uid=L.uid||Math.random();return L};   // lets undo find the picked layers again
function pick(L){if(L){if(multi.includes(L))multi=multi.filter(q=>q!==L);else multi=[...multi,tagged(L)]}sync()}
function endMulti(){multi=null;sync()}
function groupSize(g,l){
  const{sx,sy}=g.gz,b=g.box,w=b.w+sx*(l.x-g.sx),h=b.h+sy*(l.y-g.sy);let r=(w*b.w+h*b.h)/(b.w*b.w+b.h*b.h),lo=.02,hi=50;
  g.grp.forEach(o=>{if(o.L.t==='t'){lo=Math.max(lo,20/o.s);hi=Math.min(hi,400/o.s)}else lo=Math.max(lo,60/Math.min(o.w,o.h))});
  r=cl(r,Math.min(lo,1),Math.max(hi,1));const fx=b.X-sx*b.w/2,fy=b.Y-sy*b.h/2;   // the opposite corner stays
  g.grp.forEach(o=>{const L=o.L;L.X=fx+(o.X-fx)*r;L.Y=fy+(o.Y-fy)*r;
    if(L.t==='t'){L.size=o.s*r;L.w=(o.w-30)*r+30;L.h=L.size*1.3}else{L.w=o.w*r;L.h=o.h*r}});
}
function multiUI(){
  const n=multi.length;$('mCount').textContent=n?n+' selected':'Tap photos';
  $('mCopy').disabled=$('mDel').disabled=!n;$('mTune').disabled=!multi.some(L=>L.t==='p'&&L.m);$('mSame').disabled=multi.filter(L=>L.t==='p').length<2;$('mSpace').disabled=n<3;
}
$('cSel').onclick=()=>{multi=sel?[tagged(sel)]:[];sync()};
$('mDone').onclick=endMulti;
$('mAll').onclick=()=>{
  const i=curSlide(),on=layers.filter(L=>slideOf(L)===i&&(L.t==='t'||L.t==='p'&&L.m)),all=on.length&&on.every(L=>multi.includes(L));
  multi=all?multi.filter(L=>!on.includes(L)):[...multi,...on.filter(L=>!multi.includes(L)).map(tagged)];
  if(!on.length)say('There is nothing on this slide yet');sync()};
$('mCopy').onclick=()=>{if(!multi.length)return;save();const c=layers.filter(L=>multi.includes(L)).map(L=>tagged({...L,uid:0,X:L.X+50,Y:L.Y+50}));layers.push(...c);multi=c;sync()};
$('mDel').onclick=()=>{if(!multi.length)return;save();const n=multi.length;layers=layers.filter(L=>!multi.includes(L));multi=[];sync();say(n+' deleted. Undo brings them back.')};
$('mSame').onclick=()=>{const p=multi.filter(L=>L.t==='p');if(p.length<2)return;save();p.slice(1).forEach(L=>{L.w=p[0].w;L.h=p[0].h});sync();say('Same size as the first one you picked')};
$('mSpace').onclick=()=>{
  if(multi.length<3)return;save();
  const xs=multi.map(L=>L.X),ys=multi.map(L=>L.Y),hor=Math.max(...xs)-Math.min(...xs)>=Math.max(...ys)-Math.min(...ys),A=hor?'X':'Y',S=hor?'w':'h';
  const l=[...multi].sort((a,b)=>a[A]-b[A]),z=l.map(L=>bb(L)[S]),n=l.length,from=l[0][A]-z[0]/2,to=l[n-1][A]+z[n-1]/2;
  const gap=(to-from-z.reduce((a,b)=>a+b,0))/(n-1);let p=from;l.forEach((L,i)=>{L[A]=p+z[i]/2;p+=z[i]+gap});sync();
};
// Called straight from a tap, as iOS only allows sound then.
function playVid(m){
  if(m.hurt){say('This video is being repaired. Please wait a moment.');return}
  pool.forEach(o=>{if(o!==m&&o.user)pauseVid(o)});   // iPhone and iPad play one video with sound at a time: starting a second one stops the first
  const v=m.el,r=range(m),t=m.cold||!inEl(m)?m.stT||0:v.currentTime;m.user=true;m.since=performance.now();m.redo=false;if(m.bad){retry(m);return}if(m.again)return;
  const go=t<r.s-.1||t>=r.e-.05?r.s:t;   // where to start
  if(m.cold||!inEl(m)||!v.readyState){openV(m);m.cold=false;if(go>.2)v.addEventListener('loadeddata',()=>{if(m.user)v.currentTime=go},{once:true})}   // a place chosen before it is loaded can leave Safari's player stuck
  else if(go!==t)v.currentTime=go;m.used=++useN;scrub=null;v.removeAttribute('muted');v.loop=true;setRate(m);applySound(m);
  const p=v.play();if(p)p.then(()=>{if(!m.user&&!m.rec)v.pause()},e=>{if(m.gone||!m.user||m.again||m.bad||e&&e.name==='AbortError')return;v.muted=true;v.play().then(()=>say('Playing without sound. Tap Pause, then Play again.'),()=>{m.user=false;sync()})});
}
function pauseVid(m){m.user=false;stopMix(m);m.el.pause()}
function togglePlay(){
  // Only the selected video. Goes by what the user started (m.user), not by el.paused: a video that is only loading its first picture is not paused either.
  const m=trimM();if(!m)return;if(m.user)pauseVid(m);else playVid(m);sync();
}
$('cPlay').onclick=$('lkPlay').onclick=togglePlay;

/* ---------- edit sheet: the groups Video, Light, Color, Effects and Mask, with drop-downs ---------- */
let eTab='light',lastTab='light';   // the group that was chosen last, and the last one that photos have too
const tabNow=()=>{const t=eTab==='video'&&!trimM()?lastTab:eTab;return t==='mask'&&!maskOk()?'light':t},videoTab=()=>tool==='edit'&&tabNow()==='video';
const DD0=['len','light','color','fx','mkL'],isOpen=id=>ui.dd&&id in ui.dd?ui.dd[id]:DD0.includes(id);
function toggle(id){ui.dd={...ui.dd,[id]:!isOpen(id)};idbSet('ui',ui);editUI()}
document.querySelectorAll('[data-dd]').forEach(d=>{
  const b=document.createElement('div'),h=document.createElement('button'),id=d.dataset.dd;b.className='ddb';b.append(...d.childNodes);h.className='ddh';h.innerHTML='<span>'+d.dataset.n+'</span><i></i>';d.append(h,b);
  h.onclick=()=>{toggle(id);if(!isOpen(id))return;   // what opened below the edge moves into view, but its name never moves out
    const s=$('sheet'),q=s.getBoundingClientRect(),r=d.getBoundingClientRect(),H1=$('hist'),up=q.top+$('eTabs').offsetHeight+(videoTab()||H1.hidden?0:H1.offsetHeight+4),low=q.bottom-($('lookBtns').hidden?0:$('lookBtns').offsetHeight);s.scrollTop+=Math.max(0,Math.min(r.bottom-low,r.top-up))}});
document.querySelectorAll('#eTabs button').forEach(b=>b.onclick=()=>{eTab=b.dataset.tab;if(eTab==='video')audioOn();else lastTab=eTab;editUI();$('sheet').scrollTop=0});   // audioOn: the level slider may need it, and iPhone allows it only from a tap
$('cTune').onclick=$('mTune').onclick=()=>{const v=trimM();if(v)audioOn();if(tool==='edit')return;eTab=v?'video':lastTab;openTool('edit')};
function editUI(){
  const T=lookT(),v=trimM(),t=tabNow(),L=T[0],on=T.length>0;
  $('noLook').hidden=on||!!mat;$('matAsk').hidden=!mat;$('eTabs').hidden=!on;$('trimCtl').hidden=t!=='video';$('lookCtl').hidden=!on||t==='video'||t==='mask';$('maskCtl').hidden=!on||t!=='mask';$('lookBtns').hidden=!on||t==='video';$('lookBtns').classList.toggle('one',t==='mask');if(!on)return;
  document.querySelectorAll('[data-g]').forEach(d=>d.hidden=d.dataset.g!==t);
  document.querySelectorAll('.ddh').forEach(h=>{const o=isOpen(h.parentNode.dataset.dd);h.setAttribute('aria-expanded',String(o));h.nextSibling.hidden=!o});
  document.querySelectorAll('.ln[data-sub]').forEach(b=>{const o=isOpen(b.dataset.sub);b.setAttribute('aria-expanded',String(o));b.closest('.ls').nextSibling.hidden=!o});
  document.querySelectorAll('#eTabs button').forEach(b=>{b.hidden=b.dataset.tab==='video'&&!v||b.dataset.tab==='mask'&&!maskOk();b.setAttribute('aria-selected',String(b.dataset.tab===t))});
  if(t==='video')trimUI();else if(t==='mask')maskUI();else lookUI();dots();maskView();
}
// a dot on every drop-down and group in which something was changed
function dots(){
  const L=lookT()[0],m=trimM();if(!L)return;const lk=L.look||{},mm=mkM(),any=id=>MSL[id]?!!mm&&!!mm.look&&MSL[id].some(([k])=>mm.look[k]):id==='len'?!!m&&!!m.len:id==='speed'?!!m&&rateOf(m)!==1:id==='sound'?!!m&&(m.mute||volOf(m)!==1):id==='steady'?!!m&&!!m.sb:!!ddKeys[id]&&ddKeys[id].some(k=>LOOK_CURVES.includes(k)?curveOn(lk[k]):lookGet(L,k)),all={};
  document.querySelectorAll('[data-dd]').forEach(d=>{const u=!!any(d.dataset.dd),g=d.parentNode.dataset.g||'video';all[g]=all[g]||u;d.firstChild.classList.toggle('used',u)});
  all.mask=!!msOf(sel).length;document.querySelectorAll('#eTabs button').forEach(b=>b.classList.toggle('used',!!all[b.dataset.tab]));
}
/* Until version 7.18 Temperature, Tint, Sharpening and Grain worked on scales of their own. Looks saved then get the values that look the same now, once: lv marks the new ones. */
const LV=2,newLook=k=>{if(!k||k.lv)return k;const q={...k,lv:LV},f=(n,g)=>{if(q[n])q[n]=Math.round(g(q[n],Math.abs(q[n])/100))};f('te',(v,a)=>v*(v>0?.23+.17*a:.21+.07*a));f('ti',(v,a)=>v*(.34+.09*a));f('sp',v=>Math.min(150,v*4));f('gr',v=>Math.min(100,v*1.55));return q};
/* light, color, effects */
const lookT=()=>(multi||(sel?[sel]:[])).filter(L=>L.t==='p'&&L.m);
const HUES=[['Red','#e04545'],['Orange','#ea8a34'],['Yellow','#e3cf3c'],['Green','#4cb354'],['Aqua','#45bdbd'],['Blue','#3f6fe0'],['Purple','#8a4fd8'],['Magenta','#d64bb0']];
// [key, name, lowest, highest, step, the slider it belongs to: it is then folded away below that one]
const LSL={lLight:[['ex','Exposure',-5,5,.01],['co','Contrast'],['hi','Highlights'],['sh','Shadows'],['wh','Whites'],['bl','Blacks']],lColor:[['te','Temperature'],['ti','Tint'],['vi','Vibrance'],['sa','Saturation']],
  lMix:[['h','Hue'],['s','Saturation'],['l','Luminance']],lGrade:[['g1l','Shadows'],['g2l','Midtones'],['g3l','Highlights'],['gb','Blending',0],['gB','Balance']],
  lFx:[['tx','Texture'],['cl','Clarity'],['dh','Dehaze'],['vg','Vignette'],['gr','Grain',0],['gz','Size',0,100,1,'gr'],['go','Roughness',0,100,1,'gr'],['tr','Transparency',0,90],['sd','Shadow',0]],lDet:[['sp','Sharpening',0,150],['sR','Radius',.5,3,.1,'sp'],['sD','Detail',0,100,1,'sp'],['sM','Masking',0,100,1,'sp'],['nr','Noise reduction',0],['nc','Color noise',0]]};
const ddKeys={light:LSL.lLight.map(l=>l[0]),curve:LOOK_CURVES,color:LSL.lColor.map(l=>l[0]),mix:LOOK_FX.filter(k=>/^[hsl]\d$/.test(k)),grade:LOOK_FX.filter(k=>/^g\d[sl]$/.test(k)),fx:['tx','cl','dh','vg','gr','tr','sd'],det:['sp','nr','nc']};
const LP=[['Original',{}],['Bright',{ex:.35,sh:28,hi:-25,vi:14}],['Vivid',{co:16,vi:38,hi:-28,sh:18,cl:12,dh:6}],['Warm',{te:9,ti:2,co:8,hi:-22,vi:12}],['Cool',{te:-6,co:8,hi:-10,s1:-10}],
  ['Golden',{te:7,hi:-30,sh:20,g3h:42,g3s:26,g1h:28,g1s:12,l1:12,h2:-22}],['Film',{co:-8,hi:-30,sa:-10,te:2,gr:34,gz:30,cu:[[0,.075],[.28,.25],[.72,.76],[1,.955]],g1h:205,g1s:14,g3h:45,g3s:12}],['Matte',{sa:-14,hi:-20,cl:-8,cu:[[0,.12],[.25,.27],[.75,.76],[1,.94]]}],
  ['Teal & orange',{co:10,g1h:200,g1s:34,g3h:36,g3s:26,h5:-28,s1:12,s3:-30}],['Moody',{ex:-.25,co:14,hi:-42,sh:-6,sa:-14,s3:-40,h3:18,l3:-20,te:-2,vg:-24,g1h:215,g1s:16}],['Crisp',{cl:24,tx:30,dh:10,sp:80,vi:10}],['Soft',{cl:-34,hi:-12,sh:16,te:2,ex:.12}],
  ['B & W',{sa:-100,co:20,hi:-15,bl:-10,cl:12}],['B & W film',{sa:-100,gr:52,gz:35,go:60,cl:10,cu:[[0,.07],[.25,.2],[.75,.82],[1,.96]]}]].map(([n,k])=>[n,{...k,lv:LV}]);
let myLooks=[],lookSrc=null,lookThumbs='',histT=0,hueI=1,chan='cu';idbGet('looks').then(l=>{if(Array.isArray(l))myLooks=l.map(newLook);if(tool==='edit')editUI()},()=>{});
const isFx=k=>k==='tr'||k==='sd',lookGet=(L,k)=>isFx(k)?L[k]||0:lookVal(L.look,k);
function lookSet(o){lookT().forEach(L=>{const q={};let any=false;for(const k in o)if(isFx(k))L[k]=o[k];else{q[k]=o[k];any=true}if(any)L.look={...L.look,...q,lv:LV}});dirty=true;lookNums()}
const dbl=(el,fn)=>{let last=0;el.addEventListener('click',()=>{const t=Date.now();if(t-last<400){fn();last=0}else last=t})};
Object.entries(LSL).forEach(([box,l])=>l.forEach(([k,name,min=-100,max=100,step=1,of])=>{
  const d=document.createElement('div'),mixK=box==='lMix',key=()=>mixK?k+hueI:k;d.className='ls';d.innerHTML='<button class="ln">'+name+'</button><input type="range" aria-label="'+name+'" min="'+min+'" max="'+max+'" step="'+step+'" value="0" class="k-'+k+'"><button class="v" aria-label="Reset '+name+'"></button>';
  const i=d.querySelector('input'),reset=()=>{save();lookSet({[key()]:LOOK_DEF[k]||0});schedSave()};i._k=key;i.dataset.tk='k-'+k;
  i.addEventListener('pointerdown',()=>save());i.addEventListener('keydown',e=>{if(e.key.startsWith('Arrow'))save()});i.oninput=()=>{if(k==='nr'||k==='nc')lookT().forEach(L=>{const e=L.m&&cleans.get(L.m);if(e&&e.c===null)forget(L.m)});lookSet({[key()]:+i.value})};i.onchange=()=>schedSave();
  dbl(d.querySelector('.ln'),reset);dbl(d.querySelector('.v'),reset);let to=$(box);
  if(of){to=to.querySelector('[data-of='+of+']');if(!to){to=document.createElement('div');to.className='sub';to.dataset.of=of;$(box).appendChild(to);const b=to.previousSibling.querySelector('.ln');b.dataset.sub=of;b.appendChild(document.createElement('i'));b.addEventListener('click',()=>toggle(of))}}to.appendChild(d);slide(i,{def:LOOK_DEF[k]||0,start:save,pow:k==='ex'?1.7:min<0?1.25:1.15,nudge:k==='ex'?.05:step})}));
HUES.forEach(([n,c],i)=>{const b=document.createElement('button');b.style.background=c;b.setAttribute('aria-label',n);b.onclick=()=>{hueI=i;lookNums()};$('lDots').appendChild(b)});
[['cu','All','#8a93a3'],['cr','Red','#e04545'],['cg','Green','#4cb354'],['cb','Blue','#3f6fe0']].forEach(([k,n,c])=>{const b=document.createElement('button');b.textContent=n;b.dataset.v=k;b.onclick=()=>{chan=k;lookNums()};dbl(b,()=>{save();lookSet({[k]:null});schedSave()});$('lCh').appendChild(b)});
function lookNums(){
  noiseNote();const T=lookT(),L=T[0],lk=L&&L.look||{};
  document.querySelectorAll('#lookCtl .ls input').forEach(i=>{const k=i._k(),v=L?lookGet(L,k):0;if(+i.value!==v)i.value=v;i._paint();i.closest('.ls').querySelector('.v').textContent=k==='ex'?(v>0?'+':'')+v.toFixed(2):k==='sR'?v.toFixed(1):(v>0&&+i.min<0?'+':'')+Math.round(v)});
  const now=lookKey(presetOf(lk));document.querySelectorAll('.lp').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.k===now)));
  dots();
  [...$('lDots').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===hueI)));[...$('lCh').children].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===chan)));
  const m=$('lMix').querySelectorAll('input'),c=HUES[hueI][1];const G=(i,g)=>i.parentNode.style.setProperty('--g',g);G(m[0],'linear-gradient(90deg,'+HUES[(hueI+7)%8][1]+','+c+','+HUES[(hueI+1)%8][1]+')');G(m[1],'linear-gradient(90deg,#999,'+c+')');G(m[2],'linear-gradient(90deg,#222,'+c+',#fff)');
  const mine=myLooks.some(k=>lookKey(k)===now);$('lSave').textContent=mine?'Remove preset':'Save as preset';$('lSave').disabled=!L||!mine&&!lookOn(presetOf(lk));
  if(isOpen('curve'))drawCurve();if(isOpen('grade'))wheels.forEach(w=>w());
  cancelAnimationFrame(histT);histT=requestAnimationFrame(histo);
}
function lookUI(){
  const T=lookT(),t=tabNow();if(!T.length)return;lookFilm();
  $('lookN').hidden=T.length<2;$('lookN').textContent='Changes apply to all '+T.length+' selected.';
  $('hist').hidden=t==='light'&&isOpen('curve');   // the curve has it behind it
  $('lookVid').hidden=Look.ok();
  if(Look.ok()&&shown(T[0].m)){
    const m=T[0].m,p=m.type==='video'?m.still||m.el:m.el,v=m.type==='video'?m.sv||0:0;
    if(!lookSrc||lookSrc.m!==m||lookSrc.v!==v){const[w,h]=sz(m.el),k=200/Math.max(w,h),c=mkc(Math.max(1,w*k),Math.max(1,h*k)),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(p,0,0,c.width,c.height);c.big=Math.max(w,h);lookSrc={m,c,v}}
    const sig=m.id+'/'+pid+'/'+myLooks.map(lookKey).join('/');
    if(sig!==lookThumbs&&t==='light'&&isOpen('pre')){lookThumbs=sig;const g=$('lPre'),q=lookSrc.c;g.innerHTML='';
      [...LP,...myLooks.map((k,i)=>['Mine '+(i+1),k])].forEach(([n,k])=>{const b=document.createElement('button'),z=Math.max(120/q.width,120/q.height),w=q.width*z/60,h=q.height*z/60,o=lookOn(k)?Look.run(q,q,q.width,q.height,{...k,nr:0,nc:0},null,null,null,[w,0,-w/2,0,h,-h/2]):q,c=mkc(120,120),x=c.getContext('2d');
        x.drawImage(o||q,60-q.width*z/2,60-q.height*z/2,q.width*z,q.height*z);b.className='lp';b.dataset.k=lookKey(k);b.append(c,n);
        b.onclick=()=>{save();lookT().forEach(L=>applyLook(L,k));sync()};g.appendChild(b)})}
  }
  lookNums();
}
let bars=null;   // histogram of the picture as it looks now, also behind the curve
function histo(){
  const L=lookT()[0],c=$('hist'),x=c.getContext('2d');if(tool!=='edit'||videoTab()||!L||!lookSrc||lookSrc.m!==L.m)return;const q=lookSrc.c,o=lookOn(L.look)&&Look.run(q,q,q.width,q.height,raw(L.look),null,null,null,null,mkOf(L.look,L.m,0))||q;
  const t=mkc(q.width,q.height),y=t.getContext('2d',{willReadFrequently:true});y.drawImage(o,0,0);const d=y.getImageData(0,0,t.width,t.height).data,B=64,H3=[0,1,2].map(()=>new Float32Array(B));
  for(let i=0;i<d.length;i+=4)for(let k=0;k<3;k++)H3[k][d[i+k]>>2]++;
  const all=H3.flatMap(h=>[...h.subarray(1,B-1)]).sort((a,b)=>a-b),top=Math.max(1,all[Math.floor(all.length*.985)]);
  bars=(x,w,h)=>{x.globalCompositeOperation='lighter';['#c83c3c','#3ca050','#3c64dc'].forEach((col,k)=>{x.fillStyle=col;x.beginPath();x.moveTo(0,h);for(let i=0;i<B;i++)x.lineTo(i/(B-1)*w,h-Math.min(1,H3[k][i]/top)*(h-6));x.lineTo(w,h);x.fill()});x.globalCompositeOperation='source-over'};
  x.fillStyle='#14181f';x.fillRect(0,0,c.width,c.height);bars(x,c.width,c.height);if(isOpen('curve'))drawCurve();
}
/* tone curve */
const PAD=24,curveOf=()=>{const L=lookT()[0],p=L&&L.look&&L.look[chan];return p?p.map(q=>[...q]):[[0,0],[1,1]]};
function drawCurve(){
  const c=$('lCurve'),x=c.getContext('2d'),S=c.width,w=S-2*PAD,X=v=>PAD+v*w,Y=v=>S-PAD-v*w,p=curveOf(),f=curveFn(p);x.fillStyle='#14181f';x.fillRect(0,0,S,S);
  if(bars){x.save();x.globalAlpha=.3;x.translate(PAD,PAD);bars(x,w,w);x.restore()}
  x.strokeStyle='rgba(255,255,255,.16)';x.lineWidth=2;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(X(i/4),PAD);x.lineTo(X(i/4),S-PAD);x.moveTo(PAD,Y(i/4));x.lineTo(S-PAD,Y(i/4));x.stroke()}
  x.beginPath();x.moveTo(X(0),Y(0));x.lineTo(X(1),Y(1));x.stroke();
  x.strokeStyle={cu:'#fff',cr:'#ff6b6b',cg:'#6bd47a',cb:'#7da2ff'}[chan];x.lineWidth=5;x.beginPath();for(let i=0;i<=100;i++)x[i?'lineTo':'moveTo'](X(i/100),Y(f(i/100)));x.stroke();
  p.forEach(q=>{x.beginPath();x.arc(X(q[0]),Y(q[1]),12,0,7);x.fillStyle='#fff';x.fill()});
}
{
  const c=$('lCurve');let g=null,last={t:0,i:-1};const pos=e=>{const b=c.getBoundingClientRect(),k=c.width/b.width,w=c.width-2*PAD;return[cl(((e.clientX-b.left)*k-PAD)/w,0,1),cl(1-((e.clientY-b.top)*k-PAD)/w,0,1)]};
  c.onpointerdown=e=>{if(!lookT().length)return;e.preventDefault();try{c.setPointerCapture(e.pointerId)}catch(_){}
    const q=pos(e),p=curveOf(),near=p.map((a,i)=>[Math.hypot(a[0]-q[0],a[1]-q[1]),i]).sort((a,b)=>a[0]-b[0])[0];let i=near[1];save();
    if(near[0]<.09){if(e.timeStamp-last.t<400&&last.i===i&&i>0&&i<p.length-1){p.splice(i,1);lookSet({[chan]:p});last.t=0;schedSave();return}last={t:e.timeStamp,i}}
    else{if(p.length>9)return;i=p.findIndex(a=>a[0]>q[0]);if(i<=0)i=q[0]<=p[0][0]?0:p.length-1;else p.splice(i,0,q);last={t:e.timeStamp,i:-1}}
    g={p,i,dx:p[i][0]-q[0],dy:p[i][1]-q[1]};lookSet({[chan]:p})};
  c.onpointermove=e=>{if(!g)return;const q=pos(e),p=g.p,i=g.i,lo=i?p[i-1][0]+.03:0,hi=i<p.length-1?p[i+1][0]-.03:1;p[i]=[cl(q[0]+g.dx,lo,hi),cl(q[1]+g.dy,0,1)];lookSet({[chan]:p.map(a=>[...a])})};
  c.onpointerup=c.onpointercancel=()=>{if(g){g=null;schedSave()}};
}
/* color grading wheels */
const wheels=[['g1','Shadows'],['g2','Midtones'],['g3','Highlights']].map(([k,n])=>{
  const d=document.createElement('div'),c=mkc(240,240),x=c.getContext('2d'),R=108;d.className='wh';c.setAttribute('role','img');c.setAttribute('aria-label',n+' color');d.append(c,n);$('lWheels').appendChild(d);
  const disc=mkc(240,240),y=disc.getContext('2d'),im=y.createImageData(240,240);
  for(let j=0;j<240;j++)for(let i=0;i<240;i++){const a=i-120,b=j-120,r=Math.hypot(a,b)/R;if(r>1.02)continue;const h=(Math.atan2(-b,a)/Math.PI*180+360)%360,o=4*(j*240+i),f=n=>{const q=(n+h/60)%6;return 1-Math.min(1,r)*.85*Math.max(0,Math.min(q,4-q,1))};im.data[o]=255*f(5)*.9;im.data[o+1]=255*f(3)*.9;im.data[o+2]=255*f(1)*.9;im.data[o+3]=255*cl((1.01-r)*R,0,1)}
  y.putImageData(im,0,0);let g=false,last=0;
  const show=()=>{const L=lookT()[0],h=L?lookGet(L,k+'h')*Math.PI/180:0,s=L?lookGet(L,k+'s')/100:0;x.clearRect(0,0,240,240);x.drawImage(disc,0,0);x.lineWidth=6;x.strokeStyle='#fff';x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.arc(120+Math.cos(h)*s*R,120-Math.sin(h)*s*R,13,0,7);x.fill();x.stroke()};
  const go=e=>{const b=c.getBoundingClientRect(),a=((e.clientX-b.left)/b.width*240-120)/R,q=(120-(e.clientY-b.top)/b.height*240)/R,r=Math.hypot(a,q);lookSet({[k+'h']:Math.round((Math.atan2(q,a)/Math.PI*180+360)%360),[k+'s']:r<.07?0:Math.round(Math.min(1,r)*100)})};
  c.onpointerdown=e=>{e.preventDefault();try{c.setPointerCapture(e.pointerId)}catch(_){}save();if(e.timeStamp-last<350){last=0;lookSet({[k+'h']:0,[k+'s']:0,[k+'l']:0});schedSave();return}last=e.timeStamp;g=true;go(e)};
  c.onpointermove=e=>{if(g)go(e)};c.onpointerup=c.onpointercancel=()=>{if(g){g=false;schedSave()}};return show;
});
function holdBtn(b,set){const off=()=>{set(false);dirty=true};b.addEventListener('pointerdown',e=>{e.preventDefault();set(true);dirty=true;try{b.setPointerCapture(e.pointerId)}catch(_){}});['pointerup','pointercancel','lostpointercapture'].forEach(n=>b.addEventListener(n,off));b.oncontextmenu=e=>e.preventDefault()}
holdBtn($('lBefore'),v=>{before=v});
$('lAuto').onclick=()=>{   // every picture gets its own values
  const T=lookT().filter(L=>shown(L.m));if(!T.length)return;save();
  T.forEach(L=>{const m=L.m,[w,h]=sz(m.el),k=200/Math.max(w,h),c=mkc(Math.max(1,w*k),Math.max(1,h*k));c.getContext('2d').drawImage(m.type==='video'?m.still||m.el:m.el,0,0,c.width,c.height);L.look={...L.look,...Look.auto(c),lv:LV}});
  sync();say('Light and color set automatically. Change anything you like.')};
$('lReset').onclick=()=>{save();lookT().forEach(L=>{L.look=null;L.tr=0;L.sd=0});sync()};
$('lSave').onclick=()=>{const L=lookT()[0];if(!L)return;const k=lookKey(presetOf(L.look||{})),had=myLooks.some(q=>lookKey(q)===k);myLooks=had?myLooks.filter(q=>lookKey(q)!==k):[...myLooks,{...presetOf(L.look)}];idbSet('looks',myLooks);lookUI();say(had?'Preset removed':'Saved. You find it at the end of Presets.')};
$('lAll').onclick=()=>{const L=lookT()[0];if(!L)return;save();let n=0;layers.forEach(q=>{if(q.t==='p'&&q.m){q.tr=L.tr;q.sd=L.sd;applyLook(q,L.look);n++}});sync();say('Used on '+n+(n>1?' items':' item')+'. Undo takes it back.')};

/* Match: these photos take on the mood of another one. mat = the photos that change, while the app waits for a tap on the one with the mood. Nothing is selected then, so a swipe goes to the other slides */
let mat=null,matWas=null,matching=false;   // matWas: what was selected before, to go back to
const matEnd=back=>{if(!mat)return;const T=mat.filter(L=>layers.includes(L));mat=null;if(back&&T.length){act=slideOf(T[0]);flySlide(act)}if(matWas)multi=matWas;else sel=T[0]||null;matWas=null};
$('lMatch').onclick=()=>{const T=lookT().filter(L=>shown(L.m));if(!T.length||matching)return;
  if(!Look.ok()){say('This device can’t change looks here.');return}
  if(!layers.some(L=>L.t==='p'&&L.m&&(T.length>1||L!==T[0]))){say('Add the photo that has the mood you like first.');return}
  mat=T;matWas=multi;multi=null;sel=null;sync();$('sheet').scrollTop=0};
$('matNo').onclick=()=>{matEnd(true);sync()};
// the visible part of a photo, small: as it looks now, or without any look
function smallOne(L,plain){
  const r=mrect(L),z=220/Math.max(r.iw,r.ih),c=mkc(Math.max(1,Math.round(r.iw*z)),Math.max(1,Math.round(r.ih*z))),x=c.getContext('2d',{willReadFrequently:true}),b=[-r.dw/2+L.cx*r.mx,-r.dh/2+L.cy*r.my,r.dw,r.dh];
  x.imageSmoothingQuality='high';x.scale(z,z);x.translate(r.iw/2,r.ih/2);if(plain)x.drawImage(pic(L.m),...b);else put(x,L,...b);return c;
}
async function matchTo(R){
  if(!R||R.t!=='p'||!R.m||!shown(R.m)||!mrect(R)){say('Tap a photo.');sync();return}
  const T=mat.filter(L=>L!==R&&layers.includes(L)&&mrect(L));if(!T.length){say('That is the photo you want to change. Tap another one.');sync();return}
  // the panel opens again under the finger: the click that follows this tap must not press what appears there
  const no=e=>{e.stopPropagation();e.preventDefault()};addEventListener('click',no,true);setTimeout(()=>removeEventListener('click',no,true),350);
  matEnd(true);matching=true;sync();const out=[];
  try{const want=Match.mood(smallOne(R));
    for(const L of T){
      say('Matching'+(T.length>1?' '+(out.length+1)+' of '+T.length:'')+'…',true);await new Promise(r=>setTimeout(r,30));
      const c=smallOne(L,true),o=mkc(c.width,c.height),x=o.getContext('2d',{willReadFrequently:true}),base={...presetOf(L.look)||{},nr:0,nc:0,vg:0,gr:0};Match.keys.forEach(k=>delete base[k]);   // the own curve, mix and effects stay and count
      out.push([L,L.m,await Match.find(k=>{const q=Look.run(c,c,c.width,c.height,{...base,...k});if(!q)throw new Error('no picture');x.drawImage(q,0,0,o.width,o.height);return o},want)])}
    const ok=out.filter(([L,m])=>layers.includes(L)&&L.m===m);if(ok.length){save();ok.forEach(([L,,k])=>{L.look={...L.look,...k,lv:LV}});say('Matched. Change anything you like, Undo takes it back.')}else say('');
  }catch(e){say('That didn’t work. Please try again.')}
  matching=false;sync();
}

/* ---------- edit sheet: the Mask group ----------
   Photos only, one at a time. The masks are in L.look.ms (mask.js says what they are). Everything here replaces that list, never changes it, so undo works.
   mk: which mask and which of its parts is chosen (ids), tool: waits for a finger on the photo, op: what the next part does ('' makes a new mask), menu: the nine tools are shown, tint: the red
   erase: the brush takes away what it painted, box: Objects by drawing a rectangle. The steps and names are those of Lightroom on the iPad (Objects: of Lightroom on a computer, the iPad has none yet) */
const mkNone=()=>({uid:0,m:0,c:0,tool:null,op:'',menu:false,tint:false,erase:false,box:false,cur:null}),mkMost=16;
let mk=mkNone();
const brush={size:35,f:60,w:100},brushR=()=>3+Math.pow(brush.size/100,1.6)*150;   // radius on the screen: zoomed in, the same brush paints finer
const MKT={sub:['Subject','person'],sky:['Sky','cloud'],bg:['Background','back'],obj:['Objects','object'],br:['Brush','brush'],lin:['Linear Gradient','linear'],rad:['Radial Gradient','radial'],col:['Color Range','drop'],lum:['Luminance Range','lum']};
const maskOk=()=>!!sel&&sel.t==='p'&&!!sel.m&&sel.m.type!=='video'&&!multi,masking=()=>tool==='edit'&&tabNow()==='mask'&&!cropMode&&shown(sel.m)&&Look.ok();
const msOf=L=>L&&L.look&&L.look.ms||[],mkM=()=>msOf(sel).find(m=>m.id===mk.m),mkC=()=>{const m=mkM();return m&&m.p.find(c=>c.id===mk.c)},mkId=()=>1+Math.floor(Math.random()*1e9),r4=v=>Math.round(v*1e4)/1e4;
const presetOf=k=>{if(!k||!k.ms)return k;const{ms,...q}=k;return q};   // a look without its masks
function applyLook(L,k){const ms=msOf(L);L.look=ms.length?{...presetOf(k)||{lv:LV},ms}:k?{...presetOf(k)}:null}
function setMs(l,L=sel){const k={...L.look||{},lv:LV,ms:l};if(!l.length)delete k.ms;L.look=k;dirty=true}
const setM=(o,id=mk.m)=>setMs(msOf(sel).map(m=>m.id===id?{...m,...o}:m)),setC=(o,id=mk.c)=>{const m=mkM();if(m)setM({p:m.p.map(c=>c.id===id?{...c,...o}:c)})};
// a place on the slide <-> a place in the photo (0..1), whatever the crop, angle and mirroring
function maskOut(L,x,y){const r=mrect(L),a=(-r.dw/2+L.cx*r.mx+x*r.dw)*(L.fx?-1:1),b=(-r.dh/2+L.cy*r.my+y*r.dh)*(L.fy?-1:1),c=Math.cos(L.rot),s=Math.sin(L.rot);return{x:L.X+a*c-b*s,y:L.Y+a*s+b*c}}
function maskIn(L,X,Y){const r=mrect(L),p=loc(L,X,Y);return[(p.x*(L.fx?-1:1)+r.dw/2-L.cx*r.mx)/r.dw,(p.y*(L.fy?-1:1)+r.dh/2-L.cy*r.my)/r.dh]}
// Masks need a large picture: the view goes to the photo, and back to where it was afterwards. On the phone the row of photo tools makes room too
let mkSeen=null;
function maskView(){
  const on=masking(),u=on?tagged(sel).uid:0;if(!on)$('mkSide').hidden=true;$('app').classList.toggle('masking',on);if(on?mkSeen&&mkSeen.u===u:!mkSeen)return;if(!cv.clientWidth)return;
  const go=f=>{const z=Math.max(.02,fz(f.w,f.h));view.auto=true;view.fit=f;flyTo({z,x:f.x+f.w/2-cv.clientWidth/2/z,y:f.y+f.h/2-(cv.clientHeight-lowPad())/2/z})};
  if(on){const q=bb(sel);mkSeen={u,was:mkSeen?mkSeen.was:{x:view.x,y:view.y,z:view.z,auto:view.auto,fit:view.fit}};go({x:sel.X-q.w/2,y:sel.Y-q.h/2,w:q.w,h:q.h})}
  else{const w=mkSeen.was;mkSeen=null;if(!w.auto||!w.fit){view.auto=false;flyTo({x:w.x,y:w.y,z:w.z})}else go(w.fit.w===U?{x:act*U,y:0,w:U,h:H()}:w.fit)}
}
function mkFit(){   // the chosen mask still has to be there, after undo or when another photo was selected
  if(!maskOk())return;const u=tagged(sel).uid;if(mk.uid!==u)mk={...mkNone(),uid:u};const l=msOf(sel);
  if(!l.some(m=>m.id===mk.m)){const m=l[l.length-1];mk.m=m?m.id:0;mk.c=0;if(mk.op)mk={...mk,op:'',tool:null}}
  const m=mkM();if(m&&!m.p.some(c=>c.id===mk.c))mk.c=m.p.length?m.p[m.p.length-1].id:0;if(!l.length){if(!mk.menu)mk={...mk,menu:true,op:'',auto:true}}else if(mk.auto)mk={...mk,menu:false,auto:false,tool:null}
}
// a new part, or a list of them: a new mask, or added to or taken from the chosen one
function mkAddPart(c,saved){
  if(!saved)save();const all=[].concat(c).map(c=>({...c,id:mkId()})),m=mk.op&&mkM();c=all[all.length-1];
  if(m){setM({p:[...m.p.filter(q=>q.k!=='br'||q.s.length),...all.map(c=>({...c,op:mk.op}))]});if(!Object.values(m.look||{}).some(Boolean))mk.tint=true}
  else{const l=msOf(sel),n=1+Math.max(0,...l.map(m=>+((m.n||'').match(/^Mask (\d+)$/)||[0,0])[1])),q={id:mkId(),n:'Mask '+n,look:{},p:all.map((c,i)=>i?{...c,op:'+'}:c)};setMs([...l,q]);mk.m=q.id;mk.tint=true}
  mk.c=c.id;mk.op='';mk.tool=null;mk.menu=mk.auto=false;return c;
}
function mkPick(k){   // one of the nine tools
  if(!mk.op&&msOf(sel).length>=mkMost){say('A photo can have '+mkMost+' masks.');return}mk.tool=k;mk.erase=false;
  if(k==='br')mkAddPart({k:'br',s:[]});
  else if(k==='lum'){mkAddPart({k:'lum',r:[45,60,100,100]});say('Tap the photo to choose a brightness, or drag the handles.')}
  else if(k==='obj')$('msg').hidden=true;   // the panel says how
  else if(k==='lin')say('Drag over the photo: all of it where you start, nothing where you stop.');
  else if(k==='rad')say('Drag over the photo, from the middle outwards.');
  else if(k==='col')say('Tap a color in the photo.');
  else mkSmart(k);
  sync();
}
/* what a network finds. The answer is kept per photo, so Background after Subject comes at once: all, and for the subject a list of everyone and everything that stands out. Each becomes a part of its own, so one can be removed */
const smartD=new Map();let smartN=0;
const brushOn=()=>mk.tool==='obj'?!mk.box:!mk.menu&&!mk.tool&&!!mkC()&&mkC().k==='br';   // the round brush is in hand
async function mkSmart(k,pts,r,rect){
  const L=sel,m=L.m,u=mk.uid,op=mk.op,at=mk.m,net=k==='obj'?'object':k==='sky'?'sky':'subject',id=m.id+'|'+net,name={subject:'subject',sky:'sky',object:'object'}[net],me=++smartN;let d=k==='obj'?null:smartD.get(id);
  if(!d){
    say('Finding the '+name+'…',true);const[w,h]=sz(m.el),a=await MaskNet.run(net,m.el,w,h,pts,r,rect);if(me!==smartN)return;mk.path=null;dirty=true;
    if(!a){say('That didn’t work ('+(MaskNet.why||'unknown')+'). The first time it needs the internet.');mk.tool=null;sync();return}
    if(!a.found){say(k==='obj'?'No object found there. Try again, or use the Brush.':'No '+name+' found in this photo.');if(k!=='obj')mk.tool=null;sync();return}
    const f=q=>Masks.pack(q.a,q.w,q.h);d={all:f(a),each:(a.each||[]).map(f)};if(k!=='obj')smartD.set(id,d);say('')}
  if(!masking()||mk.uid!==u||sel.m!==m)return;   // the person went on to something else
  mk.op=op;if(op)mk.m=at;let l=k==='sub'&&op!=='&'&&d.each.length?d.each:[d.all];
  if(op&&k==='sub'){const p=(mkM()||{p:[]}).p;l=l.filter(d=>!p.some((c,j)=>c.k==='sub'&&c.d===d&&!c.inv&&(j?c.op||'+':'+')===op));if(!l.length){mk={...mk,op:'',tool:null,menu:false};say('Everything that stands out is '+(op==='-'?'taken away':'selected')+' already. For something else, use Objects.');sync();return}}   // what is in the mask already does not come twice
  mkAddPart(l.map(d=>({k,d})));sync();
}
/* ---- fingers on the photo */
const mkSize=()=>{const[w,h]=sz(sel.m.el);return[w,h,Math.max(w,h)]};
function mkGeo(c){   // a gradient in points of the photo: middle, direction, distance
  const[W,Hh]=mkSize(),a=[c.a[0]*W,c.a[1]*Hh],b=[c.b[0]*W,c.b[1]*Hh],d=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...d)||1;return{W,Hh,a,b,l,u:[d[0]/l,d[1]/l],m:[(a[0]+b[0])/2,(a[1]+b[1])/2]};
}
const mkPx=()=>1/view.z*mkSize()[0]/mrect(sel).dw;   // points of the photo per point of the screen
function maskHandles(){
  const c=mkC();if(!c||mk.menu)return[];const out=(n,x,y,o)=>({n,...maskOut(sel,x,y),...o}),q=mkPx();
  if(c.k==='lin'){const g=mkGeo(c),t=[g.m[0]-g.u[1]*64*q,g.m[1]+g.u[0]*64*q];return[out('move',g.m[0]/g.W,g.m[1]/g.Hh),out('turn',t[0]/g.W,t[1]/g.Hh)]}
  if(c.k==='rad'){const[W,Hh,B]=mkSize(),t=(c.a||0)*Math.PI/180,co=Math.cos(t),si=Math.sin(t),p=(n,x,y,o)=>out(n,c.c[0]+(x*co-y*si)/W,c.c[1]+(x*si+y*co)/Hh,o),a=c.r[0]*B,b=c.r[1]*B;
    return[out('move',...c.c),p('r0',a,0,{s:1}),p('r0',-a,0,{s:-1}),p('r1',0,b,{s:1}),p('r1',0,-b,{s:-1}),p('turn',a*.72+20*q,b*.72+20*q)]}
  return[];
}
function mkHit(l){   // what the finger is on: of all pins and lines in reach the nearest one
  const z=view.z,o=maskHandles().map(h=>({...h,d:Math.hypot(h.x-l.x,h.y-l.y)*z/26})),c=mkC();
  if(c&&c.k==='lin'&&!mk.menu&&hit(sel,l.x,l.y)){const g=mkGeo(c),[x,y]=maskIn(sel,l.x,l.y),q=mkPx(),s=((x*g.W-g.m[0])*g.u[0]+(y*g.Hh-g.m[1])*g.u[1])/q,e=g.l/2/q;[['a',s+e],['b',s-e],['turn',s]].forEach(([n,d])=>o.push({n,d:Math.abs(d)/18}))}
  return o.filter(h=>h.d<1).sort((a,b)=>a.d-b.d)[0]||null;
}
function maskDown(e,l){   // true: the finger belongs to a mask tool
  if(!masking())return false;mkFit();const c=mkC(),p=maskIn(sel,l.x,l.y),on=hit(sel,l.x,l.y),t=mk.tool,g={mk:1,id:e.pointerId,p,was:sel.look,c0:c,cx:e.clientX,cy:e.clientY,moved:false,sv:false};
  if(t==='lin'||t==='rad'){if(!on)return false;drag={...g,k:t,make:true};return true}
  if(t==='col'){if(!on)return false;drag={...g,k:t,pts:[p]};return true}
  const h=mkHit(l);if(h){drag={...g,k:'h',h,l};return true}
  if(t==='obj'){if(!on)return false;mk.path=null;mk.cur=mk.box?null:l;drag={...g,k:'obj',pts:[p],path:true,box:mk.box,r:r4(brushR()*mkPx()/mkSize()[2]*1e2)/1e2};return true}
  if(brushOn()&&on){save();const s={r:r4(brushR()*mkPx()/mkSize()[2]*1e2)/1e2,f:brush.f,w:brush.w,p:p.map(r4)};if(mk.erase)s.e=1;drag={...g,k:'br',s,sv:true,last:p};mk.cur=l;setC({s:[...c.s,s]});return true}
  if(!c||mk.menu||!on)return false;
  if(c.k==='col'||c.k==='lum'){drag={...g,k:c.k,more:true,pts:[p]};return true}
  return false;
}
function maskMove(e,l){
  const d=drag;if(e.pointerId!==d.id)return;if(!d.moved&&Math.hypot(e.clientX-d.cx,e.clientY-d.cy)<(d.k==='br'?1.5:5))return;d.moved=true;$('stage').classList.add('busyMk');const p=maskIn(sel,l.x,l.y),[W,Hh,B]=mkSize();
  if(d.k==='br'){
    const f=.15*d.s.r*B,add=(x,y)=>{const q=maskIn(sel,...Object.values(toXY(x,y)).slice(0,2));if(Math.hypot((q[0]-d.last[0])*W,(q[1]-d.last[1])*Hh)>=f){d.s.p.push(r4(q[0]),r4(q[1]));d.last=q}};
    const more=e.getCoalescedEvents?e.getCoalescedEvents():[];(more.length?more:[e]).forEach(q=>add(q.clientX,q.clientY));mk.cur=l;const c=mkC();if(c)setC({s:[...c.s]});return}
  if(d.pts){if(d.box)d.pts[1]=p;else d.pts.push(p);mk.cur=d.k==='obj'&&!d.box?l:null;d.path=true;dirty=true;return}
  const a=d.p,dx=(p[0]-a[0])*W,dy=(p[1]-a[1])*Hh;
  if(d.make){
    const o=d.k==='lin'?{k:'lin',a:a.map(r4),b:p.map(r4)}:{k:'rad',c:a.map(r4),r:[Math.max(.01,Math.abs(dx),Math.abs(dy)*.35)/B,Math.max(.01,Math.abs(dy),Math.abs(dx)*.35)/B].map(r4),a:0,f:50};
    if(Math.hypot(dx,dy)<12*mkPx())return;if(!d.sv){d.sv=true;d.id2=mkAddPart(o).id;$('msg').hidden=true}else setC(o,d.id2);return}
  if(!d.sv){save();d.sv=true}const c=d.c0,n=d.h.n,R=(x,y,t)=>[x*Math.cos(t)-y*Math.sin(t),x*Math.sin(t)+y*Math.cos(t)];
  if(c.k==='lin'){
    const g=mkGeo(c),P=q=>[r4(q[0]/W),r4(q[1]/Hh)];
    if(n==='move')setC({a:P([g.a[0]+dx,g.a[1]+dy]),b:P([g.b[0]+dx,g.b[1]+dy])});
    else if(n==='turn'){const t=Math.atan2(p[1]*Hh-g.m[1],p[0]*W-g.m[0])-Math.atan2(a[1]*Hh-g.m[1],a[0]*W-g.m[0]),f=q=>{const v=R(q[0]-g.m[0],q[1]-g.m[1],t);return P([g.m[0]+v[0],g.m[1]+v[1]])};setC({a:f(g.a),b:f(g.b)})}
    else{const s=dx*g.u[0]+dy*g.u[1],k=n==='a'?Math.min(s,g.l-.01*B):Math.max(s,.01*B-g.l),q=g[n];setC({[n]:P([q[0]+g.u[0]*k,q[1]+g.u[1]*k])})}
  }else{
    const t=(c.a||0)*Math.PI/180,m=[c.c[0]*W,c.c[1]*Hh];
    if(n==='move')setC({c:[r4(c.c[0]+dx/W),r4(c.c[1]+dy/Hh)]});
    else if(n==='turn'){const v=Math.atan2(p[1]*Hh-m[1],p[0]*W-m[0])-Math.atan2(a[1]*Hh-m[1],a[0]*W-m[0]);let q=(c.a||0)+v*180/Math.PI;q-=360*Math.round(q/360);if(Math.abs(q-90*Math.round(q/90))<2.5)q=90*Math.round(q/90);setC({a:Math.round(q*10)/10})}
    else{const i=+n[1],v=R(dx,dy,-t)[i]*d.h.s/B,r=[...c.r];r[i]=r4(Math.max(.01,r[i]+v));setC({r})}
  }
}
function maskUp(d,e){
  mk.cur=null;$('stage').classList.remove('busyMk');const cancel=e.type==='pointercancel';
  if(d.pts&&!cancel){
    if(d.k==='obj'){
      if(d.box){const[a,b]=d.pts,q=[0,1].map(i=>cl(Math.min(a[i],(b||a)[i]),0,1)),z=[0,1].map(i=>cl(Math.max(a[i],(b||a)[i]),0,1)-q[i]);if(z[0]<.015||z[1]<.015)say('Draw a rectangle around the object.');else{mk.path=d;mkSmart('obj',null,0,[...q,...z])}}
      else{const n=d.pts.length,l=Array.from({length:Math.min(n,40)},(_,i)=>d.pts[Math.round(i*(n-1)/Math.max(1,Math.min(n,40)-1))]);mk.path=d;mkSmart('obj',l,d.r)}}
    else{const el=sel.m.el,n=d.pts.length,l=n>4?[0,.25,.5,.75,1].map(q=>d.pts[Math.round(q*(n-1))]):[d.p];
      if(d.k==='col'){const s=l.map(p=>Masks.pick(el,cl(p[0],0,.999),cl(p[1],0,.999)));if(d.more){save();setC({s:[...mkC().s,...s].slice(-10)})}else mkAddPart({k:'col',s,f:50})}
      else{const v=l.map(p=>Masks.light(el,cl(p[0],0,.999),cl(p[1],0,.999))),a=Math.min(...v),b=Math.max(...v);save();setC({r:[a-25,a-10,b+10,b+25].map(v=>Math.round(cl(v,0,100)))})}}
  }
  if(d.make&&!d.sv&&!cancel)say(d.k==='lin'?'Drag over the photo to draw the gradient.':'Drag from the middle outwards to draw it.');
  sync();
}
function maskStop(){   // a second finger came: whatever the first one did is taken back
  const d=drag;if(!d||!d.mk)return;mk.cur=null;$('stage').classList.remove('busyMk');if(d.sv){sel.look=d.was;const s=hist.pop();if(d.make&&s){mk.tool=d.k;mkFit()}}drag=null;dirty=true;
}
/* ---- what is drawn over the photo: the red, pins and lines, the brush */
const tints=new WeakMap();
function tintOf(m){
  const r=Masks.raster(m,sel.m.el,1024);let c=tints.get(r);if(c)return c;const q=tints.last,x0=q&&q.width===r.w&&q.height===r.h?q:mkc(r.w,r.h),x=x0.getContext('2d'),i=x.createImageData(r.w,r.h),d=new Uint32Array(i.data.buffer);
  for(let j=0;j<d.length;j++)d[j]=(r.a[j]*.55|0)<<24|0x1e1ef0;x.putImageData(i,0,0);if(tints.of)tints.delete(tints.of);tints.last=x0;tints.of=r;tints.set(r,x0);return x0;
}
function maskDraw(c,k){
  mkFit();const L=sel,r=mrect(L),m=mkM(),p=mkC();if(!r)return;c.save();c.translate(L.X,L.Y);c.rotate(L.rot);
  c.lineWidth=1.5*k;c.strokeStyle='#2f6bff';c.strokeRect(-L.w/2,-L.h/2,L.w,L.h);
  c.scale(L.fx?-1:1,L.fy?-1:1);const x0=-r.dw/2+L.cx*r.mx,y0=-r.dh/2+L.cy*r.my;c.save();rrect(c,-r.iw/2,-r.ih/2,r.iw,r.ih,L.r-L.bw);c.clip();
  if(mk.tint&&m&&!before&&!(mk.menu&&!mk.op)){c.imageSmoothingQuality='high';c.drawImage(tintOf(m),x0,y0,r.dw,r.dh)}
  const line=(f,w=1.6)=>{c.beginPath();f();c.lineWidth=(w+2)*k;c.strokeStyle='rgba(0,0,0,.35)';c.stroke();c.lineWidth=w*k;c.strokeStyle='#fff';c.stroke()};
  if(p&&!mk.menu&&!before&&!mk.adj){
    if(p.k==='lin'){const g=mkGeo(p),e=r.dw/g.W,q=t=>[x0+t[0]*e,y0+t[1]*e],far=3*Math.max(r.dw,r.dh);[[g.a,1.6],[g.m,2.4],[g.b,1.6]].forEach(([t,w])=>{const[x,y]=q(t);line(()=>{c.moveTo(x-g.u[1]*far,y+g.u[0]*far);c.lineTo(x+g.u[1]*far,y-g.u[0]*far)},w)})}
    if(p.k==='rad'){const[W,Hh,B]=mkSize(),e=r.dw/W,x=x0+p.c[0]*r.dw,y=y0+p.c[1]*r.dh,a=(p.a||0)*Math.PI/180;line(()=>c.ellipse(x,y,p.r[0]*B*e,p.r[1]*B*e,a,0,7));if(p.f>3){c.setLineDash([5*k,6*k]);line(()=>c.ellipse(x,y,p.r[0]*B*e*(1-p.f/100),p.r[1]*B*e*(1-p.f/100),a,0,7),1.2);c.setLineDash([])}}
  }
  const P=drag&&drag.mk&&drag.pts&&drag.path?drag:mk.path;   // what was painted over to find an object, as wide as the brush
  if(P&&P.box){const[a,b]=P.pts;if(b){c.setLineDash([7*k,5*k]);line(()=>c.rect(x0+a[0]*r.dw,y0+a[1]*r.dh,(b[0]-a[0])*r.dw,(b[1]-a[1])*r.dh),2);c.setLineDash([])}}
  else if(P){c.beginPath();P.pts.forEach((q,i)=>{const X=x0+q[0]*r.dw,Y=y0+q[1]*r.dh;if(!i)c.moveTo(X,Y);c.lineTo(X+(i?0:.01),Y)});c.lineCap=c.lineJoin='round';c.lineWidth=P.r?2*P.r*mkSize()[2]*r.dw/mkSize()[0]:4*k;c.strokeStyle=P.r?'rgba(240,30,30,.5)':'#fff';c.stroke();c.lineCap='butt';c.lineJoin='miter'}
  c.restore();c.restore();
  if(!mk.menu&&!before&&!mk.adj)maskHandles().forEach(h=>{const b=h.n==='move',t=h.n==='turn';c.save();c.translate(h.x,h.y);c.beginPath();c.arc(0,0,(b?9:t?13:8)*k,0,7);c.fillStyle=b?'#2f6bff':'#fff';c.shadowColor='rgba(0,0,0,.4)';c.shadowBlur=5*(c.canvas.width/(cv.clientWidth||1));c.fill();c.shadowColor='transparent';c.lineWidth=2.4*k;c.strokeStyle=b?'#fff':'#2f6bff';c.stroke();
    if(t){c.scale(k*.62,k*.62);c.translate(-12,-12);c.lineWidth=2.6;c.lineCap=c.lineJoin='round';c.strokeStyle='#16181d';c.stroke(turnI)}c.restore()});
  if(mk.cur&&brushOn()){const q=mk.cur==='mid'?{x:L.X,y:L.Y}:mk.cur,R=brushR()*k;c.save();c.translate(q.x,q.y);line(()=>c.arc(0,0,R,0,7));if(mk.tool!=='obj'&&brush.f>3)line(()=>c.arc(0,0,R*(.25+.75*(1-brush.f/100)),0,7),1);c.restore()}
}
/* ---- the panel */
function mkSlider(box,k,name,min,max,step,o){   // o: get, set, start, end, def
  const d=document.createElement('div');d.className='ls';d.innerHTML='<button class="ln">'+name+'</button><input type="range" aria-label="'+name+'" min="'+min+'" max="'+max+'" step="'+step+'" value="0" class="k-'+k+'"><button class="v" aria-label="Reset '+name+'"></button>';
  const i=d.querySelector('input'),v=d.querySelector('.v'),show=()=>{const q=o.get();if(q==null)return;if(+i.value!==q)i.value=q;i._paint();v.textContent=k==='ex'?(q>0?'+':'')+q.toFixed(2):(q>0&&min<0?'+':'')+Math.round(q)},reset=()=>{o.start();o.set(o.def||0);show();if(o.end)o.end()};
  i.dataset.tk='k-'+k;i.addEventListener('keydown',e=>{if(e.key.startsWith('Arrow'))o.start()});i.oninput=()=>{o.set(+i.value);show()};i.onchange=()=>{if(o.end)o.end();schedSave()};dbl(d.querySelector('.ln'),reset);dbl(v,reset);
  $(box).appendChild(d);slide(i,{def:o.def||0,start:o.start,pow:k==='ex'?1.7:min<0?1.25:1,nudge:k==='ex'?.05:step});i._show=show;i._row=d;return i;
}
const MSL={mkL:[['ex','Exposure',-5,5,.01],['co','Contrast'],['hi','Highlights'],['sh','Shadows'],['wh','Whites'],['bl','Blacks']],mkK:[['te','Temperature'],['ti','Tint'],['sa','Saturation'],['hu','Hue',-180,180]],mkF:[['tx','Texture'],['cl','Clarity'],['dh','Dehaze']],mkD:[['nr','Noise reduction'],['sp','Sharpness']]};
Object.entries(MSL).forEach(([id,l])=>l.forEach(([k,n,a=-100,b=100,s=1])=>mkSlider(id+'S',k,n,a,b,s,{get:()=>{const m=mkM();return m?((m.look||{})[k]||0)*(k==='hu'?1.8:1):null},start:()=>{save();mk.tint=false;mk.adj=true;mkShowUI()},end:()=>{mk.adj=false;dirty=true},set:v=>{const m=mkM();if(!m)return;if(k==='nr'){const e=cleans.get(sel.m);if(e&&e.c===null)forget(sel.m)}setM({look:{...m.look,[k]:k==='hu'?v/1.8:v}});dots()}})));
const PSL=[['f','Feather',0,100,'rad'],['cf','Refine',0,100,'col']].map(([k,n,a,b,t])=>[mkSlider('mkPart',k,n,a,b,1,{def:50,get:()=>(mkC()||{}).f,start:save,set:v=>setC({f:v})}),t]);
// the round buttons of the brush at the left edge of the photo: a finger on one, then up or down
const brushSay=()=>document.querySelectorAll('#mkSide [data-k]').forEach(b=>{const k=b.dataset.k;if(k==='erase'){b.setAttribute('aria-pressed',String(mk.erase));return}const v=Math.round(brush[{size:'size',feather:'f',flow:'w'}[k]]);b.lastChild.textContent=v;b.setAttribute('aria-valuenow',v)});
[['size','Size','bSize',1],['feather','Feather','bFeather',0],['flow','Flow','bFlow',1],['erase','Eraser','eraser']].forEach(([k,n,ic,lo])=>{
  const b=document.createElement('button'),q={size:'size',feather:'f',flow:'w'}[k];b.dataset.k=k;b.setAttribute('aria-label',n);b.innerHTML=ico(ic,20)+(q?'<span></span>':'');$('mkSide').appendChild(b);if(!q){b.onclick=()=>{mk.erase=!mk.erase;brushSay()};return}
  b.setAttribute('role','slider');b.setAttribute('aria-valuemin',lo);b.setAttribute('aria-valuemax',100);let g=null;const set=v=>{brush[q]=Math.round(cl(v,lo,100));mk.cur='mid';brushSay();dirty=true},end=()=>{if(!g)return;g=null;b.classList.remove('act');mk.cur=null;dirty=true;ui.brush={...brush};idbSet('ui',ui)};
  b.onpointerdown=e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}g={y:e.clientY,v:brush[q]};b.classList.add('act');set(brush[q])};b.onpointermove=e=>{if(g)set(g.v+(g.y-e.clientY)/2)};b.onpointerup=b.onpointercancel=end;
  b.onkeydown=e=>{const d={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();e.stopPropagation();set(brush[q]+d*5);mk.cur=null}};
});
Object.entries(MKT).forEach(([k,[n,ic]])=>{const b=document.createElement('button');b.dataset.k=k;b.innerHTML=ico(ic,24);b.append(n);b.onclick=()=>mkPick(k);$('mkTools').appendChild(b)});
const mkShowUI=()=>$('mkShow').setAttribute('aria-pressed',String(mk.tint));
$('mkShow').onclick=()=>{mk.tint=!mk.tint;mkShowUI();dirty=true};$('mkNew').onclick=()=>{mk.menu=true;mk.op='';mk.tool=null;sync()};$('mkBack').onclick=()=>{smartN++;mk.menu=false;mk.op='';mk.tool=null;$('msg').hidden=true;sync()};
document.querySelectorAll('#mkHow button').forEach(b=>b.onclick=()=>{mk.box=b.dataset.v==='box';sync()});
// a menu at a button, like the one of the slides
function popMenu(b,items){
  const m=$('slMenu');m.innerHTML='';items.forEach(q=>{if(!q){m.appendChild(document.createElement('hr'));return}const[ic,t,fn,red]=q,k=document.createElement('button');k.setAttribute('role','menuitem');k.innerHTML=ico(ic);k.append(t);if(red)k.className='danger';k.onclick=()=>{closeMenu();fn()};m.appendChild(k)});
  $('slBack').hidden=m.hidden=false;const r=b.getBoundingClientRect(),w=m.offsetWidth,h=m.offsetHeight,top=$('vh').getBoundingClientRect().width+8;m.style.left=cl(r.right-w,8,innerWidth-w-8)+'px';m.style.top=(r.bottom+h+8<innerHeight?r.bottom+4:Math.max(top,r.top-h-4))+'px';
}
const mkCopy=(m,o)=>({...m,id:mkId(),p:m.p.map(c=>({...c,id:mkId()})),...o});
function mkMenu(m,b){
  const l=()=>msOf(sel),i=l().findIndex(q=>q.id===m.id),put=(q,o)=>{if(l().length>=mkMost){say('A photo can have '+mkMost+' masks.');return}save();const n=1+Math.max(0,...l().map(m=>+((m.n||'').match(/^Mask (\d+)$/)||[0,0])[1])),c=mkCopy(q,{n:'Mask '+n,...o});setMs([...l().slice(0,i+1),c,...l().slice(i+1)]);mk.m=c.id;mk.c=0;sync()};
  popMenu(b,[['edit','Rename',()=>{mkRename(i)}],['dup','Duplicate',()=>put(m,{})],['dup','Duplicate and invert',()=>{put(m,{inv:!m.inv,look:{}});mk.tint=true;sync()}],['swap','Invert',()=>{save();setM({inv:!m.inv},m.id);sync()}],
    ['undo','Reset sliders',()=>{save();setM({look:{}},m.id);sync()}],null,['trash','Delete',()=>{save();setMs(l().filter(q=>q.id!==m.id));sync()},1]]);
}
function mkRename(i){   // the name becomes a field, right in the list
  const b=document.querySelector('#mkList [data-m="'+i+'"]'),m=msOf(sel)[i];if(!b||!m)return;const f=document.createElement('input');f.type='text';f.maxLength=40;f.value=m.n||'';f.setAttribute('aria-label','Name of this mask');b.after(f);b.hidden=true;f.focus();f.select();
  const end=ok=>{if(!f.isConnected)return;f.onblur=null;const n=f.value.trim();f.remove();mkSig='';if(ok&&n&&n!==m.n){save();setM({n},m.id)}sync()};f.onblur=()=>end(true);f.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')end(true);if(e.key==='Escape')end(false)};
}
function mkPartMenu(c,j,b){
  const m=mkM(),put=o=>{save();setC(o,c.id);sync()};
  popMenu(b,[['swap','Invert',()=>put({inv:!c.inv})],...(j?[c.op==='-'?['plus','Change to Add',()=>put({op:'+'})]:['minus','Change to Subtract',()=>put({op:'-'})],...(c.op==='&'?[]:[['same','Change to Intersect',()=>put({op:'&'})]])]:[]),null,['trash','Delete',()=>{save();const p=m.p.filter(q=>q.id!==c.id);if(p.length){if(!j)p[0]={...p[0],op:'+'};setM({p})}else setMs(msOf(sel).filter(q=>q.id!==m.id));sync()},1]]);
}
let mkSig='';const mkThumbs=new WeakMap();
function mkThumb(m){
  const r=Masks.raster(m,sel.m.el,1024),old=mkThumbs.get(r);if(old)return old;const c=mkc(80,80),x=c.getContext('2d'),i=x.createImageData(80,80),k=Math.max(r.w,r.h)/80,ox=(80-r.w/k)/2,oy=(80-r.h/k)/2;
  for(let y=0;y<80;y++)for(let q=0;q<80;q++){const u=Math.floor((q-ox)*k),v=Math.floor((y-oy)*k),j=4*(y*80+q),on=u>=0&&v>=0&&u<r.w&&v<r.h,g=on?r.a[v*r.w+u]:0;i.data[j]=i.data[j+1]=i.data[j+2]=on?28+g*.89:0;i.data[j+3]=on?255:0}
  x.putImageData(i,0,0);const s=c.toDataURL();mkThumbs.set(r,s);return s;
}
// a part that was found, as a small picture: that shows which one it is
const mkOne=new WeakMap(),mkPic=c=>{let m=mkOne.get(c);if(!m)mkOne.set(c,m={id:'p'+c.id,p:[c]});return mkThumb(m)};
function maskUI(){
  mkFit();const L=sel,l=msOf(L),m=mkM(),c=mkC(),t=mk.menu,O=mk.tool==='obj',B=brushOn();
  $('mkTitle').textContent=mk.op&&m?(mk.op==='-'?'Subtract from ':'Add to ')+m.n:O?'Objects':'Create new mask';$('mkBack').hidden=!l.length&&!O;$('mkTop').hidden=!t;$('mkTools').hidden=!t||O;$('mkBody').hidden=!!t;
  $('mkObj').hidden=!O;[...$('mkHow').children].forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.v==='box')===mk.box)));$('mkTip').textContent=mk.box?'Draw a rectangle around an object.':'Paint over an object, or tap it.';
  $('mkSide').hidden=!B;$('mkSide').classList.toggle('one',O);brushSay();
  document.querySelectorAll('#mkTools button').forEach(b=>b.setAttribute('aria-pressed',String(mk.tool===b.dataset.k)));if(t){dirty=true;return}
  const no=q=>{let n=0;for(const m of l)for(const c of m.p){if(c.k===q.k)n++;if(c===q)return MKT[c.k][0].replace('Objects','Object')+' '+n}},btn=(cls,ic,name,fn)=>{const b=document.createElement('button');b.className=cls;b.innerHTML=ico(ic,20);b.setAttribute('aria-label',name);b.onclick=()=>fn(b);return b},th=l.map(mkThumb),sig=JSON.stringify([l.map(q=>[q.id,q.n,q.off,q.inv]),mk.m,mk.c,m&&m.p.map(q=>[q.id,q.k,q.op,q.inv])])+th.map(s=>s.length+s.slice(-60)).join();
  if(sig!==mkSig){
    mkSig=sig;const box=$('mkList');box.innerHTML='';
    l.forEach((q,i)=>{
      const on=q.id===mk.m,d=document.createElement('div'),b=document.createElement('button'),im=new Image();d.className='mkRow'+(on?' on':'')+(q.off?' off':'');b.dataset.m=i;b.setAttribute('aria-pressed',String(on));im.src=th[i];im.alt='';const s=document.createElement('span');s.textContent=q.n||'Mask';b.append(im,s);let held=0;b.onpointerdown=()=>{held=0;clearTimeout(b._t);b._t=setTimeout(()=>{held=1;mkMenu(q,b)},480)};b.onpointerup=b.onpointercancel=b.onpointerleave=()=>clearTimeout(b._t);b.oncontextmenu=e=>e.preventDefault();b.onclick=()=>{if(held){held=0;return}if(mk.m!==q.id){mk.m=q.id;mk.c=0;mk.erase=false}sync()};
      d.append(b,btn('mkEye',q.off?'eyeOff':'eye',(q.off?'Show ':'Hide ')+(q.n||'mask'),()=>{save();setM({off:!q.off},q.id);sync()}),btn('mkM','dots','Menu of '+(q.n||'mask'),b=>mkMenu(q,b)));box.appendChild(d);if(!on)return;
      const P=document.createElement('div');P.id='mkParts';q.p.forEach((c,j)=>{const e=document.createElement('div'),n=document.createElement('button');e.dataset.p=j;e.className='mkP'+(c.id===mk.c?' on':'');n.className='mkPn';if(['sub','obj'].includes(c.k)){const i=new Image();i.src=mkPic(c);i.alt='';n.append(i)}else n.innerHTML=ico(MKT[c.k][1],20);n.append((j?{'-':'− ','&':'∩ '}[c.op]||'+ ':'')+no(c)+(c.inv?' (inverted)':''));n.setAttribute('aria-pressed',String(c.id===mk.c));n.onclick=()=>{mk.c=c.id;mk.erase=false;sync()};e.append(n,btn('mkM','dots','Menu of '+MKT[c.k][0],b=>mkPartMenu(c,j,b)));P.appendChild(e)});
      const a=document.createElement('div');a.className='row';[['mkAdd','plus','Add','+'],['mkSub','minus','Subtract','-']].forEach(([id,ic,n,op])=>{const b=document.createElement('button');b.className='b';b.id=id;b.innerHTML=ico(ic,18);b.append(n);b.onclick=()=>{mk.op=op;mk.menu=true;mk.tool=null;sync()};a.appendChild(b)});P.appendChild(a);box.appendChild(P)});
  }
  mkShowUI();const k=c?c.k:'';PSL.forEach(([i,t])=>{i._row.hidden=t!==k;if(t===k)i._show()});$('mkLumB').hidden=k!=='lum';$('mkCols').hidden=k!=='col';
  if(k==='lum')mkLumUI();if(k==='col'){const b=$('mkCols');b.innerHTML='';c.s.forEach((s,i)=>{const d=document.createElement('button');d.style.background='lab('+s.join(' ')+')';d.setAttribute('aria-label','Remove this color');d.onclick=()=>{if(c.s.length<2)return;save();setC({s:c.s.filter((_,j)=>j!==i)});sync()};b.appendChild(d)});b.append(c.s.length<2?'Tap the photo to add more colors':'Tap one to remove it')}
  $('mkPart').hidden=!['rad','col','lum'].includes(k);document.querySelectorAll('#mkSet input').forEach(i=>i._show());mkNote();dirty=true;
}
function mkNote(){const n=$('mkNr'),e=sel&&sel.m&&noisy(sel)&&cleans.get(sel.m);n.hidden=!(e&&e.c===null);if(!n.hidden)n.textContent='Noise reduction didn’t work on this device ('+(Denoise.why||'unknown')+'). Move the slider to try again.'}
/* Luminance range: a bar from dark to bright. The round handles are the ends of what is fully selected, the small ones where it has faded out */
function mkLumUI(){const c=mkC(),h=$('mkLum').querySelectorAll('i');if(!c||!c.r)return;c.r.forEach((v,i)=>h[i].style.left=v+'%');const f=$('mkLum').querySelector('b');f.style.left=c.r[0]+'%';f.style.width=c.r[3]-c.r[0]+'%';$('mkLumV').textContent=Math.round(c.r[1])+' – '+Math.round(c.r[2])}
{ const b=$('mkLum');let g=null;const X=e=>{const r=b.getBoundingClientRect();return cl((e.clientX-r.left)/r.width*100,0,100)};
  b.onpointerdown=e=>{const c=mkC();if(!c||!c.r)return;e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}const r=b.getBoundingClientRect(),x=X(e),low=e.clientY>r.top+r.height*.62,i=(low?[0,3]:[1,2,0,3]).map(i=>[Math.abs(c.r[i]-x)+(low||i===1||i===2?0:4),i]).sort((a,b)=>a[0]-b[0])[0][1];save();g={i,x,r:c.r}};
  b.onpointermove=e=>{if(!g)return;const r=[...g.r],i=g.i,d=X(e)-g.x;r[i]=cl(r[i]+d,0,100);if(i===1){r[1]=Math.min(r[1],r[2]);r[0]=Math.min(r[1],Math.max(0,g.r[0]+r[1]-g.r[1]))}else if(i===2){r[2]=Math.max(r[1],r[2]);r[3]=Math.max(r[2],Math.min(100,g.r[3]+r[2]-g.r[2]))}else if(i)r[3]=Math.max(r[2],r[3]);else r[0]=Math.min(r[0],r[1]);setC({r:r.map(v=>Math.round(v))});mkLumUI()};
  b.onpointerup=b.onpointercancel=()=>{if(g){g=null;sync()}} }

/* ---------- edit sheet: the Video group ---------- */
const trimM=()=>sel&&sel.t==='p'&&sel.m&&sel.m.type==='video'?sel.m:null,sec=t=>t<60?t.toFixed(1)+' s':Math.floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0');
let lens=[];idbGet('lens').then(l=>{if(Array.isArray(l))lens=l;if(videoTab())trimUI()},()=>{});   // the user's own lengths, shared by all projects
// the length bar is finer for short lengths, so a long recording can still be cut to exactly 3.5 s
const lenTo=(v,d)=>.3+(d-.3)*Math.pow(v/1000,2),lenFrom=(l,d)=>d>.3?1000*Math.sqrt(cl((l-.3)/(d-.3),0,1)):0;
let scrub=null;
function showAt(m,t){if(m.user)return;scrub=t;if(m.cold||!inEl(m)){m.stT=t;need(m);return}const go=()=>{if(scrub==null||m.gone||m.user)return;const x=scrub;scrub=null;m.el.currentTime=x};if(!m.el.seeking)go();else m.el.addEventListener('seeked',go,{once:true})}
function setTrim(m,s,l){
  const d=range(m).d;if(!d)return;l=cl(Math.round(l*10)/10,.3,d);s=cl(Math.round(s*10)/10,0,Math.max(0,d-l));
  m.len=l>=d-.05?0:l;m.t0=m.len?s:0;
  if(m.user)looped(m);else showAt(m,m.t0+.05);trimUI();schedSave();
}
function trimUI(){
  const m=trimM();if(!m)return;speedUI();soundUI();
  const r=range(m),l=r.e-r.s;if(!r.d){$('trimSum').textContent='Loading the video…';return}
  $('tLen').value=lenFrom(l,r.d);$('tLenV').textContent=sec(l);$('tStart').max=Math.max(.1,r.d-l);$('tStart').value=r.s;$('tStart').disabled=l>=r.d-.05;$('tLen')._paint();$('tStart')._paint();$('tStartV').textContent=sec(r.s);
  $('filmWin').dataset.l=sec(l);$('trimSum').textContent='Plays '+sec(r.s)+' to '+sec(r.e)+' of '+sec(r.d)+(rateOf(m)!==1?', '+sec(l/rateOf(m))+' at '+rateTxt(m):'');
  const w=$('filmWin');w.style.left=r.s/r.d*100+'%';w.style.width=l/r.d*100+'%';
  $('tPlay').textContent=m.user?'Pause':'Play this part';
  const box=$('tPre');box.innerHTML='';
  [...new Set([3,5,10,15,...lens])].sort((a,b)=>a-b).forEach(v=>{const b=document.createElement('button');b.textContent=sec(v).replace('.0 s',' s');b.setAttribute('aria-pressed',String(Math.abs(v-l)<.05));
    b.onclick=()=>{setTrim(m,m.t0||0,v);if(v>r.d+.05)say('This video is only '+sec(r.d)+', so all of it is used')};box.appendChild(b)});
  const mine=lens.some(v=>Math.abs(v-l)<.05);$('tSave').textContent=mine?'Remove preset '+sec(l):'Save '+sec(l)+' as preset';$('tSave').disabled=!mine&&[3,5,10,15].some(v=>Math.abs(v-l)<.05);
  film(m);trimHead();steadyUI();dots();
}
// the white line: where the video is now, in the group Video and above the looks
const nowOf=m=>m.user?m.el.currentTime:scrub!=null?scrub:m.cold||!inEl(m)?m.stT||0:m.el.currentTime;
function trimHead(){
  const m=trimM();if(!m||tool!=='edit')return;const d=range(m).d,t=nowOf(m),x=d?cl(t/d,0,1)*100+'%':'0';
  if(videoTab()){$('filmHead').style.left=x;$('filmHead').dataset.t=sec(t)}else{$('lkHead').style.left=x;$('lkT').textContent=sec(t)}
}
// moving it: the slide shows the picture at that place, with the look and everything else
function scrubTo(m,box,e){const b=box.getBoundingClientRect(),d=range(m).d;if(!d||!b.width)return;if(m.user){pauseVid(m);sync()}showAt(m,cl((e.clientX-b.left)/b.width*d,0,Math.max(0,d-.05)));trimHead()}
const scrubEnd=()=>{const m=trimM(),go=()=>{lookThumbs='';sync();schedSave()};if(m&&(m.el.seeking||m.wp))m.el.addEventListener('seeked',()=>setTimeout(go,30),{once:true});else go()};   // the presets then show this moment too
{ const f=$('lkFilm');let g=null;
  f.onpointerdown=e=>{const m=trimM();if(!m)return;try{f.setPointerCapture(e.pointerId)}catch(_){}g=m;scrubTo(m,f,e)};
  f.onpointermove=e=>{if(g&&trimM()===g)scrubTo(g,f,e)};f.onpointerup=f.onpointercancel=()=>{if(g){g=null;scrubEnd()}};
}
function lookFilm(){
  const m=trimM();$('lkVid').hidden=!m;if(!m)return;const r=range(m),w=$('lkWin');film(m,'lkFilm');trimHead();
  w.hidden=!r.d||r.e-r.s>=r.d-.05;if(r.d){w.style.left=r.s/r.d*100+'%';w.style.width=(r.e-r.s)/r.d*100+'%'}
  $('lkPlay').innerHTML=ico(m.user?'pause':'play');$('lkPlay').setAttribute('aria-label',m.user?'Pause':'Play');
}
$('tLen').oninput=e=>{const m=trimM();if(m&&range(m).d)setTrim(m,m.t0||0,lenTo(+e.target.value,range(m).d))};
$('tStart').oninput=e=>{const m=trimM();if(m){const r=range(m);setTrim(m,+e.target.value,r.e-r.s)}};
[['tLenA',0,-.1],['tLenB',0,.1],['tStA',-.1,0],['tStB',.1,0]].forEach(([id,a,b])=>$(id).onclick=()=>{const m=trimM();if(m){const r=range(m);setTrim(m,r.s+a,r.e-r.s+b)}});
slide($('tLen'),{nudge:0});slide($('tStart'),{nudge:.1});
$('tPlay').onclick=()=>{const m=trimM();if(m){if(m.user)pauseVid(m);else{if(m.cold||!inEl(m))m.stT=range(m).s;else m.el.currentTime=range(m).s;playVid(m)}sync()}};
$('tFull').onclick=()=>{const m=trimM();if(m)setTrim(m,0,1e9)};
$('tSave').onclick=()=>{const m=trimM();if(!m)return;const r=range(m),l=Math.round((r.e-r.s)*10)/10,had=lens.some(v=>Math.abs(v-l)<.05);lens=had?lens.filter(v=>Math.abs(v-l)>=.05):[...lens,l];idbSet('lens',lens);trimUI();say(had?'Preset removed':'Saved. Tap it to give any video this length.')};
$('tAll').onclick=()=>{
  const m=trimM();if(!m)return;const r=range(m),l=r.e-r.s,vs=[...new Set(layers.filter(L=>L.t==='p'&&L.m&&L.m.type==='video').map(L=>L.m))];let short=0;
  vs.forEach(v=>{if(v===m)return;const q=range(v);if(!q.d)return;if(q.d<l-.05)short++;v.len=l>=q.d-.05?0:l;v.t0=v.len?Math.min(v.t0||0,q.d-l):0;if(v.user)return;if(v.cold){v.stT=v.t0+.05;primeQ=primeQ.then(()=>need(v))}else v.el.currentTime=v.t0+.05});
  schedSave();say(vs.length<2?'This is the only video in the project':'All '+vs.length+' videos now play '+sec(l)+(short?'. '+short+' shorter than that '+(short>1?'play':'plays')+' in full':''));
};
// small pictures behind the start bar, taken from a separate copy so the slide itself does not flicker
async function film(m,id='film'){
  const box=$(id).querySelector('canvas');if(box._m===m)return;box._m=m;const x=box.getContext('2d'),n=8,w=box.width/n,h=box.height;x.fillStyle='#5b6577';x.fillRect(0,0,box.width,h);
  if(m.film){x.drawImage(m.film,0,0);return}
  const cover=(s,sw,sh,i)=>{const k=Math.max(w/sw,h/sh);x.save();x.beginPath();x.rect(i*w,0,w,h);x.clip();x.drawImage(s,i*w+w/2-sw*k/2,h/2-sh*k/2,sw*k,sh*k);x.restore()};
  if(m.still)for(let i=0;i<n;i++)cover(m.still,m.still.width,m.still.height,i);
  const v=document.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.preload='auto';v.src=m.url;bin.appendChild(v);
  try{
    await Promise.race([v.play(),sleep(4000).then(()=>{throw 0})]);v.pause();const d=range(m).d;
    for(let i=0;i<n;i++){if(m.gone||box._m!==m)return;await seekTo(v,d*(i+.5)/n);await sleep(30);if(box._m!==m)return;if(v.videoWidth)cover(v,v.videoWidth,v.videoHeight,i)}
    m.film=mkc(box.width,h);m.film.getContext('2d').drawImage(box,0,0);
  }catch(e){}finally{v.pause();v.removeAttribute('src');v.load();v.remove();if(!m.film&&box._m===m)box._m=null}
}
{ // the ends cut, everywhere else moves the white line
  const f=$('film');let g=null;
  f.onpointerdown=e=>{const m=trimM();if(!m)return;try{f.setPointerCapture(e.pointerId)}catch(_){}const r=range(m),b=f.getBoundingClientRect(),s=r.s;if(!r.d)return;
    const xa=e.clientX-b.left-r.s/r.d*b.width,xb=e.clientX-b.left-r.e/r.d*b.width,w=xa-xb,inn=Math.min(18,w/3),end=xa<inn&&xa>-22?-1:xb>-inn&&xb<22?1:0;
    if(end){g={m,x:e.clientX,s,l:r.e-r.s,k:r.d/b.width,end};return}
    g={m};scrubTo(m,f,e)};
  f.onpointermove=e=>{
    if(!g||trimM()!==g.m)return;const d=g.end?(e.clientX-g.x)*g.k:0,D=range(g.m).d;
    if(g.end<0){const s=cl(g.s+d,0,g.s+g.l-.3);setTrim(g.m,s,g.s+g.l-s)}   // left handle: the end stays
    else if(g.end>0){const l=cl(g.l+d,.3,D-g.s);setTrim(g.m,g.s,l);showAt(g.m,Math.max(g.s,g.s+l-.08))}   // right handle: the start stays, the slide shows the last picture
    else scrubTo(g.m,f,e)};
  f.onpointerup=f.onpointercancel=()=>{if(!g)return;if(g.end>0)showAt(g.m,range(g.m).s+.05);g=null;scrubEnd()};
}

/* ---------- steady a shaky video (engine: steady.js) ----------
   m.sb {amt,f} = how steady, and whether one spot is held. m.path = the measured camera movement, stored under stab:<id>. The video file itself never changes. */
const SMAX=60;let film0=null,pickF=false,scan=null;   // film0: small grey frames of the last video that was measured, to follow a spot without playing it again
const covered=(p,r)=>!!p&&p.a<=r.s+.3&&p.b>=r.e-.3;
function steadyUI(){
  const m=trimM();if(!m)return;const r=range(m),on=!!(m.sb&&m.path),old=on&&!covered(m.path,r),busyM=!!scan,o=on?steadyOf(m):null,long=r.e-r.s>SMAX;
  $('sCtl').hidden=!on||busyM;$('sGo').hidden=on&&!old&&!busyM;$('sGo').textContent=busyM?'Stop':old?'Measure the new part':'Make it steady';$('sGo').disabled=!busyM&&long;
  $('sNote').textContent=busyM?scan.txt:long?'This works on parts of up to '+SMAX+' seconds. Choose a shorter length above first.':old?'You changed the part of the video. Tap below to measure it again.':
    pickF?'Now tap the thing in the video that should stay steady.':on?(o&&o.z>1.004?'The picture is enlarged by '+Math.round((o.z-1)*100)+'% to hide the moving edges.':'')+(m.sb.f&&m.path.f&&m.path.f.lost>.25?' The spot is hard to follow. Try one with clear edges.':''):'Plays the video once to measure how the camera shakes, then takes the shake out. Your original stays as it is.';
  if(on){if(document.activeElement!==$('sAmt'))$('sAmt').value=m.sb.amt;$('sAmt')._paint();$('sAmtV').textContent=m.sb.amt;$('sCap').value=m.sb.cap||35;$('sCap')._paint();$('sCapV').textContent=(m.sb.cap||35)+'%';$('sAll').setAttribute('aria-pressed',String(!m.sb.f&&!pickF));$('sSpot').setAttribute('aria-pressed',String(!!m.sb.f||pickF))}
  dirty=true;
}
const scanSay=t=>{if(scan){scan.txt=t;$('sNote').textContent=t}};
// Plays the chosen part once in a hidden copy and keeps small grey pictures of it; then measures the movement between them.
async function measure(m){
  const r=range(m),[mw,mh]=sz(m.el),k=256/Math.max(mw,mh),W=Math.round(mw*k),H1=Math.round(mh*k),c=mkc(W,H1),x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';
  const job=scan={m,txt:'Measuring the movement… 0%'},v=document.createElement('video');v.muted=true;v.defaultMuted=true;v.playsInline=true;['muted','playsinline'].forEach(a=>v.setAttribute(a,''));v.preload='auto';v.src=m.url;bin.appendChild(v);
  const F=[],T=[],steps=[];let P0=null,mt=null,err='';busy=true;steadyUI();
  const work=ms=>{const t=performance.now();while(steps.length<F.length-1&&performance.now()-t<ms){const i=steps.length;if(!P0)P0=Steady.pyramid(F[i],W,H1);const Q=Steady.pyramid(F[i+1],W,H1);steps.push(Steady.between(P0,Q));P0=Q}};
  try{
    const p=v.play();await Promise.race([p,sleep(6000).then(()=>{throw new Error('slow')})]);v.pause();await seekTo(v,r.s);
    if(v.requestVideoFrameCallback){const f=(_,d)=>{mt=d.mediaTime;v.requestVideoFrameCallback(f)};v.requestVideoFrameCallback(f)}
    await v.play();let idle=performance.now(),lastT=-1;
    await new Promise(res=>{const f=()=>{
      if(scan!==job||m.gone){res();return}
      const t=mt!=null?mt:v.currentTime;
      if(t>=r.s-.05&&t<=r.e+.05&&v.readyState>=2&&(lastT<0||t-lastT>.029)){lastT=t;idle=performance.now();x.drawImage(v,0,0,W,H1);const d=x.getImageData(0,0,W,H1).data,g=new Uint8Array(W*H1);for(let i=0;i<g.length;i++)g[i]=(d[4*i]*54+d[4*i+1]*183+d[4*i+2]*19)>>8;F.push(g);T.push(t);scanSay('Measuring the movement… '+Math.round(cl((t-r.s)/(r.e-r.s),0,1)*90)+'%')}
      if(v.ended||v.currentTime>=r.e||lastT>0&&t<lastT-.2){res();return}
      if(performance.now()-idle>5000){err='The video stopped playing. Please try again.';res();return}
      work(5);requestAnimationFrame(f)};f()});
    v.pause();while(scan===job&&!m.gone&&steps.length<F.length-1){work(25);scanSay('Measuring the movement… '+Math.round(90+10*steps.length/F.length)+'%');await sleep(0)}
    if(scan!==job||m.gone)return false;
    if(!err&&F.length<8)err='There is not enough video to measure.';if(err){say(err);return false}
    film0={m,F,W,H:H1,T,steps};m.path={id:Date.now(),a:r.s,b:r.e,W,H:H1,T,...Steady.path(steps)};idbSet('stab:'+m.id,m.path);return true;
  }catch(e){if(scan===job)say('This video could not be measured. Please try again.');return false}
  finally{if(scan===job)scan=null;busy=false;v.pause();v.removeAttribute('src');v.load();v.remove()}
}
$('sGo').onclick=async()=>{
  if(scan){scan=null;steadyUI();return}const m=trimM();if(!m||busy)return;pauseVid(m);
  const spot=m.sb&&m.sb.f&&m.path&&m.path.f;if(await measure(m)){m.sb={amt:60,...m.sb,f:0};say(spot?'Measured. Please choose your spot again.':'Done. Use the slider to choose how steady.');schedSave();sync()}
  steadyUI();
};
$('sAmt').oninput=e=>{const m=trimM();if(m&&m.sb){m.sb.amt=Math.round(+e.target.value);steadyUI()}};$('sAmt').onchange=()=>schedSave();
$('sCap').oninput=e=>{const m=trimM();if(m&&m.sb){m.sb.cap=Math.round(+e.target.value);steadyUI()}};$('sCap').onchange=()=>schedSave();
slide($('sAmt'),{def:60});slide($('sCap'),{def:35});
$('sOff').onclick=()=>{const m=trimM();if(!m)return;m.sb=null;m.path=null;m.sol=null;m.solK='';pickF=false;idbOp('readwrite',s=>s.delete('stab:'+m.id)).catch(()=>{});sync();say('The video is back to normal')};
$('sAll').onclick=()=>{const m=trimM();if(m&&m.sb){m.sb.f=0;pickF=false;steadyUI();schedSave()}};
$('sSpot').onclick=()=>{const m=trimM();if(!m||!m.sb)return;pauseVid(m);pickF=true;sync();if(wide())say('Tap the thing in the video that should stay steady')};
holdBtn($('sRaw'),v=>{rawV=v});
// where a tap on the slide falls in the original picture (pixels of the small frames), and back
function picPos(L,x,y){
  const r=mrect(L),p=loc(L,x,y),W=L.m.path.W,H1=L.m.path.H,u=((L.fx?-p.x:p.x)-L.cx*r.mx)/r.dw*W,v=((L.fy?-p.y:p.y)-L.cy*r.my)/r.dh*H1,k=steadyAt(L.m);if(!k)return[u+W/2,v+H1/2];
  const a=u/k.z-k.x*W,b=v/k.z-k.y*H1,c=Math.cos(k.r)/k.s,s=Math.sin(k.r)/k.s;return[c*a+s*b+W/2,-s*a+c*b+H1/2];
}
async function setSpot(x,y){
  const L=sel,m=trimM();if(!m||!m.path||busy)return;const[px,py]=picPos(L,x,y),t=m.stT||0;
  if(!film0||film0.m!==m||film0.T[0]!==m.path.T[0]){const q=m.sb;if(!await measure(m)){steadyUI();return}m.sb=q}
  const{F,W,H:H1,T,steps}=film0;let i=0;while(i<T.length-1&&T[i+1]<=t+.004)i++;
  const job=scan={m,txt:'Following the spot… 0%'};busy=true;steadyUI();let n=0,r=null;
  try{const g=Steady.follow(F,W,H1,steps,i,cl(px,4,W-4),cl(py,4,H1-4));for(;;){const t0=performance.now();do r=g.next();while(!r.done&&++n&&performance.now()-t0<25);if(r.done||scan!==job||m.gone)break;scanSay('Following the spot… '+Math.round(n/F.length*100)+'%');await sleep(0)}}
  finally{busy=false}
  const ok=scan===job&&r&&r.done&&!m.gone;if(scan===job)scan=null;
  if(ok){m.path={...m.path,id:Date.now(),f:r.value};m.sb={...m.sb,f:1};idbSet('stab:'+m.id,m.path);say(r.value.lost>.25?'This spot is hard to follow. Try one with clear edges.':'The spot stays steady now. Tap Play this part to see it.');schedSave()}
  steadyUI();
}
// ring around the spot that is held
function spotMark(c,L,k){
  const m=L.m;if(!m||!m.sb||!m.sb.f||!m.path||!m.path.f||scan)return;const r=mrect(L),s=steadyAt(m),o=steadyOf(m);if(!r||!s||!o)return;
  const W=m.path.W,H1=m.path.H,i=cl(m.path.T.indexOf(o.T[s.i]),0,m.path.T.length-1),u=m.path.f.x[i]-W/2,v=m.path.f.y[i]-H1/2,co=Math.cos(s.r)*s.s,si=Math.sin(s.r)*s.s;
  const X=s.z*(co*u-si*v+s.x*W)/W*r.dw+L.cx*r.mx,Y=s.z*(si*u+co*v+s.y*H1)/H1*r.dh+L.cy*r.my;if(Math.abs(X)>r.iw/2||Math.abs(Y)>r.ih/2)return;
  c.save();c.translate(L.X,L.Y);c.rotate(L.rot);c.scale(L.fx?-1:1,L.fy?-1:1);c.lineWidth=5*k;c.strokeStyle='rgba(0,0,0,.45)';c.beginPath();c.arc(X,Y,16*k,0,7);c.stroke();c.lineWidth=2.5*k;c.strokeStyle='#fff';c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(X,Y,2.5*k,0,7);c.fill();c.restore();
}

/* ---------- position sheet ---------- */
const bb=L=>{const c=Math.abs(Math.cos(L.rot)),s=Math.abs(Math.sin(L.rot));return{w:L.w*c+L.h*s,h:L.w*s+L.h*c}};
const sx0=L=>slideOf(L)*U;
function scaleTo(L,f){if(L.t==='t')L.size=cl(L.size*f,20,400);else{L.w*=f;L.h*=f}}
function zmove(d){const i=layers.indexOf(sel);if(i<0)return;layers.splice(i,1);const n=layers.length;layers.splice(cl(d===2?n:d===-2?0:i+d,0,n),0,sel)}
const POS={
  pArr:[['Forward','up',()=>zmove(1)],['Backward','down',()=>zmove(-1)],['To front','tofront',()=>zmove(2)],['To back','toback',()=>zmove(-2)]],
  pAl:[['Left','aL',L=>{L.X=sx0(L)+bb(L).w/2}],['Center','aC',L=>{L.X=sx0(L)+U/2}],['Right','aR',L=>{L.X=sx0(L)+U-bb(L).w/2}],
       ['Top','aT',L=>{L.Y=bb(L).h/2}],['Middle','aM',L=>{L.Y=H()/2}],['Bottom','aB',L=>{L.Y=H()-bb(L).h/2}]],
  pFill:[['Fill slide','fillS',L=>{const m=st.margin,s=sx0(L);
           if(L.t==='p'){L.rot=0;L.w=U-2*m;L.h=H()-2*m}else scaleTo(L,Math.min((U-2*m)/bb(L).w,(H()-2*m)/bb(L).h));L.X=s+U/2;L.Y=H()/2}],
         ['Fit slide','fitS',L=>{const m=st.margin,s=sx0(L);scaleTo(L,Math.min((U-2*m)/bb(L).w,(H()-2*m)/bb(L).h));L.X=s+U/2;L.Y=H()/2}],
         ['Fill width','fillW',L=>{const m=st.margin,s=sx0(L);if(L.t==='p'){L.rot=0;L.w=U-2*m}else scaleTo(L,(U-2*m)/bb(L).w);L.X=s+U/2}],
         ['Fill height','fillH',L=>{const m=st.margin;if(L.t==='p'){L.rot=0;L.h=H()-2*m}else scaleTo(L,(H()-2*m)/bb(L).h);L.Y=H()/2}]],
  pFlip:[['Flip horizontal','flipH',L=>{L.fx=L.fx?0:1}],['Flip vertical','flipV',L=>{L.fy=L.fy?0:1}]]
};
Object.keys(POS).forEach(box=>POS[box].forEach(([label,ic,fn])=>{
  const b=document.createElement('button');b.className='chip';b.setAttribute('aria-label',label);b.innerHTML=ico(ic,24)+'<span>'+label+'</span>';
  b.onclick=()=>{if(!sel)return;save();if(box==='pArr')fn();else fn(sel);sync()};$(box).appendChild(b);
}));

/* ---------- style sheet ---------- */
$('zoom').oninput=e=>{if(sel&&sel.t==='p'){sel.cz=+e.target.value;$('zoomV').textContent=sel.cz.toFixed(1)+'×';dirty=true}};
$('bw').oninput=e=>{stT().bw=+e.target.value;$('bwV').textContent=e.target.value;dirty=true};
$('rad').oninput=e=>{stT().r=+e.target.value;$('radV').textContent=e.target.value;dirty=true};
['zoom','bw','rad'].forEach(id=>{$(id).onchange=()=>{schedSave()};$(id).addEventListener('pointerdown',()=>save())});
$('allStyle').onclick=()=>{const T=stT();save();layers.forEach(L=>{if(L.t==='p'){L.bw=T.bw;L.bc=T.bc;L.r=T.r}});sync();say('Applied to all photos')};
$('resetCrop').onclick=()=>{if(sel&&sel.t==='p'){save();sel.cz=1;sel.cx=0;sel.cy=0;sync()}};
$('clear').onclick=()=>{if(sel&&sel.t==='p'){save();sel.m=null;sync()}};
function setMute(m,q){m.mute=q;applySound(m);sync()}
/* Sound level, 0 to 200%. iPhone and iPad don't let a web app change a video's volume, and no browser goes above 100%. In those cases the video plays silently and
   its sound, decoded from the file, plays next to it through a volume control (m.mix). At 100% the video simply plays its own sound. */
let volLocked=(()=>{const a=document.createElement('video');a.volume=.5;return a.volume!==.5})();
const volOf=m=>m.vol==null?1:m.vol;
function stopMix(m){if(m.mix){try{m.mix.n.stop()}catch(e){}m.mix.g.disconnect();m.mix=null}}
function applySound(m){
  const k=volOf(m),v=m.el;if(!m.user||m.rec){stopMix(m);return}
  if(m.mute||!k){stopMix(m);v.muted=true;return}
  if(k>1||volLocked&&k!==1){audioOn();if(ac&&m.buf!==null){v.muted=true;if(m.mix)m.mix.g.gain.value=k;else startMix(m);return}}
  stopMix(m);v.muted=false;if(!volLocked)v.volume=Math.min(1,k);
}
async function startMix(m){
  if(m.mixing)return;m.mixing=true;if(m.buf===undefined)m.buf=await decodeSound(m);const F=m.buf&&!m.gone?await fitSound(m,m.buf):null;m.mixing=false;
  if(m.gone||!m.user||m.rec||m.mute||m.mix)return;if(!m.buf){m.buf=null;applySound(m);say('This video has no sound that can be made louder or softer.');return}
  if(volOf(m)===1||!volOf(m)||volOf(m)<1&&!volLocked){applySound(m);return}
  const n=playFit(F),g=ac.createGain(),at=cl(F.s+(m.el.currentTime-F.r0)*F.u,F.s,F.e-.01);g.gain.value=volOf(m);n.connect(g);g.connect(ac.destination);n.start(0,at);
  m.mix={...F,n,g,at,t:ac.currentTime,made:performance.now()};
}
// keeps the separate sound in step with the picture
function stepMix(m){
  const x=m.mix;if(!x)return;const len=x.e-x.s,v=m.el;if(performance.now()-x.made<600||v.seeking)return;
  let d=Math.abs(((x.at-x.s+(ac.currentTime-x.t)*x.k)%len+len)%len-(v.currentTime-x.r0)*x.u);d=Math.min(d,Math.abs(len-d));if(d>.12||x.key!==fitKey(m)){stopMix(m);startMix(m)}
}
/* Speed: m.rate, 0.25 to 4. The video element keeps the pitch by itself. Sound that plays apart from the picture (own level, exports) is stretched here first. */
const rateOf=m=>m.rate||1,rateTxt=m=>+rateOf(m).toFixed(2)+'×';
function setRate(m){const v=m.el,k=rateOf(m);v.preservesPitch=v.webkitPreservesPitch=true;if(v.defaultPlaybackRate!==k)v.defaultPlaybackRate=k;if(v.playbackRate!==k)v.playbackRate=k}
const fitKey=m=>{const r=range(m);return rateOf(m)+'|'+r.s+'|'+r.e};
/* What to play for the used part of a video at its speed: b buffer, s..e its loop, k speed of the buffer, r0 start in the video, u buffer seconds per video second */
async function fitSound(m,b){
  const r=range(m),q=rateOf(m),key=fitKey(m),end=r.d?r.e:b.duration;if(q===1)return{b,s:r.s,e:Math.min(r.e,b.duration),k:1,r0:r.s,u:1,key};
  if((end-r.s)/q>240)return{b,s:r.s,e:Math.min(r.e,b.duration),k:q,r0:r.s,u:1,key};   // very long: would need too much memory, so the pitch changes
  if(!m.fit||m.fit.key!==key){const o=await stretch(b,r.s,end,q);m.fit={b:o,s:0,e:o.duration,k:1,r0:r.s,u:1/q,key}}return m.fit;
}
function playFit(F){const n=ac.createBufferSource();n.buffer=F.b;n.playbackRate.value=F.k;n.loop=true;n.loopStart=F.s;n.loopEnd=F.e;return n}
// Longer or shorter at the same pitch (WSOLA): overlapping pieces, each taken from where it fits best onto the piece before
async function stretch(b,from,to,q){
  const R=b.sampleRate,a=Math.round(from*R),L=Math.max(1,Math.round((to-from)*R)),n=Math.max(1,Math.round(L/q)),C=Math.min(2,b.numberOfChannels),W=2*Math.round(R*.021),h=W/2,S=Math.round(R*.011),o=ac.createBuffer(C,n,R);
  const I=[...Array(C)].map((_,c)=>{const x=new Float32Array(L+2*W+2*S);x.set(b.getChannelData(c).subarray(a,a+L));return x}),O=I.map(()=>new Float32Array(n+2*W)),M=C>1?I[0].map((v,i)=>v+I[1][i]):I[0],win=new Float32Array(W),Z=Math.max(0,L-W);   // Z: last place a whole piece can come from
  for(let i=0;i<W;i++)win[i]=.5-.5*Math.cos(2*Math.PI*i/W);
  const like=(p,t,st)=>{let s=0,e=1e-6;for(let i=0;i<h;i+=st){const v=M[p+i];s+=v*M[t+i];e+=v*v}return s/Math.sqrt(e)};
  let prev=0;
  for(let j=0,k=0;j<n+h;j+=h,k++){
    let p=Math.min(Z,Math.round(j*q));
    if(k){const t=prev+h,lo=Math.max(0,p-S),hi=Math.min(Z,p+S);let best=-1e9,at=p;for(let i=lo;i<=hi;i+=6){const v=like(i,t,6);if(v>best){best=v;at=i}}const m0=at;for(let i=Math.max(lo,m0-5);i<=Math.min(hi,m0+5);i++){const v=like(i,t,2);if(i===Math.max(lo,m0-5)||v>best){best=v;at=i}}p=at}
    for(let c=0;c<C;c++){const x=I[c],y=O[c];for(let i=0;i<W&&j+i<y.length;i++)y[j+i]+=x[p+i]*(k||i>=h?win[i]:1)}
    prev=p;if(k%400===399)await sleep(0);
  }
  O.forEach((y,c)=>o.copyToChannel(y.subarray(0,n),c));return o;
}
const RATES=[.25,.5,.75,1,1.5,2,3,4];
RATES.forEach(k=>{const b=document.createElement('button');b.textContent=k+'×';b.onclick=()=>{const m=trimM();if(m){newRate(m,k);sync()}};$('spPre').appendChild(b)});
function newRate(m,k,moving){m.rate=cl(Math.round(k*100)/100,.25,4);setRate(m);if(m.mix)stopMix(m);if(!moving)applySound(m)}
function speedUI(){
  const m=trimM();if(!m)return;const k=rateOf(m),r=range(m),l=(r.e-r.s)/k;
  $('spd').value=Math.log2(k);$('spd')._paint();$('spdV').textContent=rateTxt(m);[...$('spPre').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(RATES[i]===k)));
  $('spNote').textContent=r.d?(k===1?'Normal speed. Lasts '+sec(l)+'.':'Lasts '+sec(l)+' instead of '+sec(r.e-r.s)+'.')+(l>180?' Exports stop after 3 minutes.':''):'Loading the video…';
}
$('spd').oninput=()=>{const m=trimM();if(m){newRate(m,Math.pow(2,+$('spd').value),true);speedUI()}};$('spd').onchange=()=>{const m=trimM();if(m)applySound(m);sync()};
slide($('spd'),{def:0,nudge:.05});
$('spEvery').onclick=()=>{const m=trimM();if(!m)return;const l=pool.filter(q=>q.type==='video');l.forEach(q=>newRate(q,rateOf(m)));sync();say(l.length>1?'All '+l.length+' videos play at '+rateTxt(m)+' now':'This is the only video in the project')};
const sndM=()=>trimM();
function soundUI(){
  const m=sndM();if(!m)return;const k=Math.round(volOf(m)*100);$('vol').value=k;$('vol')._paint();$('volV').textContent=k+'%';$('sndCtl').classList.toggle('off',!!m.mute);
  $('sMute').textContent=m.mute?'Turn sound on':'Mute';$('sNoteV').textContent=m.mute?'This video is muted.':k>100?'Above 100% loud parts can sound rough.':'';
}
$('vol').oninput=()=>{const m=sndM();if(!m)return;m.vol=Math.round(+$('vol').value)/100;m.mute=false;applySound(m);soundUI()};$('vol').onchange=()=>sync();
slide($('vol'),{def:100,nudge:5});
$('sMute').onclick=()=>{const m=sndM();if(m)setMute(m,!m.mute)};
$('sEvery').onclick=()=>{const m=sndM();if(!m)return;let n=0;pool.forEach(q=>{if(q.type==='video'){q.vol=m.vol;q.mute=m.mute;applySound(q);n++}});sync();say(n>1?'All '+n+' videos use this level now':'This is the only video in the project')};
const COLORS=['#ffffff','#f3ead8','#111111','#e8c4c4','#c9d8f0'];
const allBack=()=>{layers=layers.filter(L=>L.t!=='b')};   // choosing a background applies to every slide, also those from a template
function swatches(id,label,get,set){
  const sw=$(id),ci=document.createElement('input');
  COLORS.forEach(c=>{const b=document.createElement('button');b.style.background=c;b.setAttribute('aria-label',label+' '+c);b.onclick=()=>{set(c);ci.value=c;sync()};sw.appendChild(b)});
  ci.type='color';ci.value=get();ci.setAttribute('aria-label','Custom '+label.toLowerCase());ci.oninput=()=>{set(ci.value,true)};ci.onchange=()=>{sync()};sw.appendChild(ci);
}
swatches('bsw','Border color',()=>'#ffffff',(c,live)=>{if(!live)save();stT().bc=c;dirty=true});
swatches('sw','Background',()=>st.bg,(c,live)=>{if(!live)save();allBack();st.bg=c;dirty=true});

/* ---------- layout sheet ---------- */
const LAY={'Single':[1],'2 side by side':[2],'2 stacked':[1,1],'1 + 2':[1,2],'2 + 1':[2,1],'3 rows':[1,1,1],'2 × 2':[2,2],'2 × 3':[2,2,2]};
Object.keys(LAY).forEach(k=>{
  const b=document.createElement('button');b.className='chip';b.setAttribute('aria-label',k);
  const m=document.createElement('div');m.className='mini';
  LAY[k].forEach(c=>{const r=document.createElement('div');r.className='mr';for(let i=0;i<c;i++)r.appendChild(document.createElement('i'));m.appendChild(r)});
  const s=document.createElement('span');s.textContent=k;b.append(m,s);b.onclick=()=>applyLayout(LAY[k]);$('lay').appendChild(b);
});
function slots(i,rows){
  const M=st.margin,G=st.gap,w=U-2*M,h=H()-2*M,rh=(h-G*(rows.length-1))/rows.length,out=[];
  rows.forEach((c,ri)=>{const cw=(w-G*(c-1))/c;for(let ci=0;ci<c;ci++)out.push({X:i*U+M+ci*(cw+G)+cw/2,Y:M+ri*(rh+G)+rh/2,w:cw,h:rh})});return out;
}
// Photos are never moved or removed: the layout only lays empty frames under them, replacing the empty frames of the previous layout.
function applyLayout(rows){
  const i=curSlide(),any=layers.some(L=>L.t==='p'&&L.m&&slideOf(L)===i);
  save();
  layers=layers.filter(L=>!(L.t==='p'&&!L.m&&L.si!=null&&slideOf(L)===i));
  layers.forEach(L=>{if(L.m&&slideOf(L)===i)L.si=null});   // photos from the previous layout are loose now
  layers.unshift(...slots(i,rows).map((s,j)=>mkP({...s,si:j})));
  sel=null;cropMode=false;
  say(any?'Frames added behind your photos. Drop photos on them, or tap Arrange my photos.':'Layout applied');
  sync();
}
// Only on request: loose photos of this slide go into its empty frames, in reading order. The rest stay where they are.
$('arrange').onclick=()=>{
  const i=curSlide(),on=layers.filter(L=>L.t==='p'&&slideOf(L)===i),by=L=>[Math.round((L.Y-L.h/2)/60),L.X-L.w/2];
  const fr=on.filter(L=>!L.m&&L.si!=null).sort((a,b)=>a.si-b.si);
  const ph=on.filter(L=>L.m&&L.si==null&&L.w<U*1.3).sort((a,b)=>{const p=by(a),q=by(b);return p[0]-q[0]||p[1]-q[1]});
  if(!ph.length){say('There are no loose photos on this slide to arrange');return}
  if(!fr.length){say('Pick a layout above first');return}
  save();const n=Math.min(fr.length,ph.length),left=ph.length-n;
  for(let j=0;j<n;j++){
    const f=fr[j],L=ph[j];layers=layers.filter(q=>q!==L);layers[layers.indexOf(f)]=L;
    Object.assign(L,{X:f.X,Y:f.Y,w:f.w,h:f.h,si:f.si,rot:0,cz:1,cx:0,cy:0,pile:null,auto:false},f.tpl?{rot:f.rot,bw:f.bw,bc:f.bc,r:f.r,tpl:1}:{});   // a template frame brings its own border and angle
  }
  sel=null;cropMode=false;sync();
  say(left?left+(left>1?' photos didn’t fit and stay on the slide':' photo didn’t fit and stays on the slide'):'Photos arranged');
};
/* ---------- my templates ---------- */
// t:<id> {id,N,h,ra,rb,layers,thumb}: frames, text and slide backgrounds, never the photos themselves
function makeTemplate(ids){   // ids: the chosen slides, in order
  const n=ids.length,pos=i=>ids.indexOf(i),got=layers.filter(L=>L.t!=='b'&&pos(slideOf(L))>=0);if(!got.length)return null;
  const by=L=>[pos(slideOf(L)),Math.round((L.Y-L.h/2)/60),L.X-L.w/2],order=got.filter(L=>L.t==='p').sort((a,b)=>{const p=by(a),q=by(b);return p[0]-q[0]||p[1]-q[1]||p[2]-q[2]});
  const at=L=>({X:L.X+(pos(slideOf(L))-slideOf(L))*U,uid:0,pile:null,drop:null,auto:false}),backs=[];
  ids.forEach((i,k)=>{
    const own=layers.find(L=>L.t==='b'&&slideOf(L)===i);
    backs.push(own?{...own,X:k*U+U/2}:{t:'b',X:k*U+U/2,Y:0,w:0,h:0,rot:0,c1:st.bg,c2:st.grad?st.bg2:null,k:i,n:N})});
  return{id:Date.now(),N:n,h:H(),ra:st.ra,rb:st.rb,layers:[...backs,...got.map(L=>L.t==='p'?{...L,...at(L),m:null,look:null,cz:1,cx:0,cy:0,fx:0,fy:0,si:order.indexOf(L),tpl:1}:{...L,...at(L)})]};
}
function tplThumb(t){
  const s=Math.min(200/t.h,1400/(t.N*U)),c=mkc(t.N*U*s,t.h*s),keep=[N,layers,st.h];
  [N,layers,st.h]=[t.N,t.layers,t.h];ghost=true;
  try{drawR(c.getContext('2d'),0,0,s,false);const x=c.getContext('2d');x.strokeStyle='rgba(120,130,150,.8)';x.lineWidth=2/s;for(let i=1;i<t.N;i++){x.beginPath();x.moveTo(i*U,0);x.lineTo(i*U,t.h);x.stroke()}}
  finally{[N,layers,st.h]=keep;ghost=false}
  return c.toDataURL('image/png');
}
async function saveTemplate(ids){
  const t=makeTemplate(ids);if(!t){say('Nothing to save yet. Add photos or a layout first.');return}
  t.thumb=tplThumb(t);
  if(await idbSet('t:'+t.id,t))say('Saved to My templates');else say('Couldn’t save. The device may be out of storage.');
  drawTemplates();
}
let chosen=null;   // slides ticked for the next template
function pickSlides(){
  $('tNew').hidden=!!chosen;$('tPick').hidden=!chosen;if(!chosen)return;chosen=new Set([...chosen].filter(i=>i<N));
  const g=$('tSlides');g.innerHTML='';
  for(let i=0;i<N;i++){const b=document.createElement('button'),s=Math.min(1,150/H()),c=mkc(U*s,H()*s);draw(c.getContext('2d'),i*U,s,false);
    b.className='tSl';b.setAttribute('aria-label','Slide '+(i+1));b.setAttribute('aria-pressed',String(chosen.has(i)));b.appendChild(c);b.onclick=()=>{if(chosen.has(i))chosen.delete(i);else chosen.add(i);pickSlides()};g.appendChild(b)}
  $('tSave2').disabled=!chosen.size;$('tSave2').textContent=chosen.size>1?'Save '+chosen.size+' slides':'Save slide';$('tAllS').textContent=chosen.size===N?'None':'All slides';
}
$('tNew').onclick=()=>{chosen=new Set([curSlide()]);pickSlides()};
$('tAllS').onclick=()=>{chosen=chosen.size===N?new Set():new Set(Array(N).keys());pickSlides()};
$('tCancel').onclick=()=>{chosen=null;pickSlides()};
$('tSave2').onclick=async()=>{const l=[...chosen].sort((a,b)=>a-b);chosen=null;pickSlides();await saveTemplate(l)};
async function drawTemplates(){
  let l=[];try{const k=(await idbOp('readonly',s=>s.getAllKeys())).map(String).filter(k=>k.startsWith('t:'));l=(await Promise.all(k.map(idbGet))).filter(Boolean).sort((a,b)=>b.id-a.id)}catch(e){}
  const g=$('tpls');g.innerHTML='';$('tplNote').hidden=l.length>0;
  l.forEach((t,n)=>{
    const d=document.createElement('div'),b=document.createElement('button'),x=document.createElement('button'),im=new Image();d.className='tpl';
    im.alt='';im.src=t.thumb;b.className='tplUse';b.setAttribute('aria-label','Use template '+(n+1)+', '+t.N+(t.N>1?' slides':' slide'));b.appendChild(im);b.onclick=()=>useTemplate(t);
    x.className='pjDel';x.setAttribute('aria-label','Delete template '+(n+1));x.innerHTML=ico('trash',16);
    let arm=0;x.onclick=async()=>{if(arm){clearTimeout(arm);try{await idbOp('readwrite',s=>{s.delete('t:'+t.id)})}catch(e){say('Couldn’t delete that template')}drawTemplates();return}
      x.classList.add('arm');x.textContent='Delete?';arm=setTimeout(()=>{arm=0;x.classList.remove('arm');x.innerHTML=ico('trash',16)},3500)};
    d.append(b,x);g.appendChild(d)});
}
// Adds new slides after the current one; nothing that is already there changes. An untouched project takes over the template's ratio instead.
function useTemplate(t){
  save();const fresh=N===1&&!layers.some(L=>L.t!=='b');let j=0;
  if(fresh){layers=[];N=0;st.h=t.h;st.ra=t.ra;st.rb=t.rb}
  else{
    j=curSlide()+1;
    while(j<N&&across(j))j++;   // never cut through a photo that runs over two slides
    layers.forEach(L=>{if(L.X>=j*U)L.X+=t.N*U})}
  const fy=H()/t.h,s=Math.min(1,fy);
  layers.push(...t.layers.map(o=>{
    const L={...o};L.X+=j*U;if(L.t==='b')return L;
    L.X=(slideOf0(o)+j)*U+U/2+(o.X-slideOf0(o)*U-U/2)*s;L.Y*=fy;L.w*=s;L.h*=s;if(L.t==='t')L.size*=s;else{L.bw*=s;L.r*=s}return L}));
  N+=t.N;sel=null;multi=null;cropMode=false;view.auto=false;
  if(fresh){act=0;fitSlide(0);sync()}else goSlide(j);
  say('Template added. Fill the frames by hand, or tap Arrange my photos.');
}
const slideOf0=L=>Math.floor(L.X/U);
$('margin').oninput=e=>{st.margin=+e.target.value;$('marginV').textContent=st.margin};
$('gap').oninput=e=>{st.gap=+e.target.value;$('gapV').textContent=st.gap};
function seg(id,list,get,set){const b=$(id);b._get=get;list.forEach(([v,l])=>{const x=document.createElement('button');x.textContent=l;x.dataset.v=v;x.onclick=()=>{set(v);sync()};b.appendChild(x)});return b}
seg('pano',[['2','2 slides'],['3','3 slides'],['4','4 slides']],()=>'',v=>{
  if(!sel||sel.t!=='p'){say('Select a photo first');return}
  save();const k=+v,i=curSlide();while(N<i+k)N++;
  Object.assign(sel,{w:k*U-2*st.margin,h:H()-2*st.margin,X:i*U+k*U/2,Y:H()/2,rot:0,cx:0,cy:0});
  fitRect(i*U,0,k*U,H())});
$('delS').onclick=()=>delSlide(curSlide());$('mvL').onclick=()=>stepSlide(curSlide(),-1);$('mvR').onclick=()=>stepSlide(curSlide(),1);

/* ---------- text sheet ---------- */
const onSel=f=>{if(sel){f(sel);dirty=true}};
$('addT').onclick=()=>{save();const i=curSlide(),L={t:'t',s:'Your text',f:'sans',X:i*U+U/2,Y:H()/2,w:300,h:150,rot:0,fx:0,fy:0,size:Math.round(U/9),color:'#111111'};layers.push(L);sel=L;sync();$('tin').focus();$('tin').select()};
$('tin').oninput=e=>onSel(L=>{L.s=e.target.value});
$('tin').onchange=schedSave;
$('tsize').oninput=e=>onSel(L=>{L.size=+e.target.value;$('tsizeV').textContent=L.size});
$('tcol').oninput=e=>onSel(L=>{L.color=e.target.value});
['tsize','tcol'].forEach(id=>{$(id).onchange=()=>{schedSave()};$(id).addEventListener('pointerdown',()=>save())});
$('tfont').onchange=e=>onSel(L=>{save();L.f=e.target.value});

/* ---------- canvas sheet ---------- */
RATIOS.forEach(([n,a,b])=>{
  const c=document.createElement('button');c.className='chip';c.dataset.a=a;c.dataset.b=b;
  const m=Math.max(a,b),ar=document.createElement('div');ar.className='ar';ar.style.width=Math.round(30*a/m)+'px';ar.style.height=Math.round(30*b/m)+'px';
  const s=document.createElement('span');s.textContent=n;const d=document.createElement('small');d.textContent=a+':'+b;
  c.append(ar,s,d);c.onclick=()=>setRatio(a,b);$('sizes').appendChild(c);
});
function setRatio(a,b){
  a=+a;b=+b;if(!(a>0)||!(b>0))return;
  const h=Math.round(cl(U*b/a,360,3240));st.ra=a;st.rb=b;
  if(h===H()){sync();return}
  save();const fy=h/H();
  layers.forEach(L=>{if(L.t==='b')return;L.Y*=fy;const s=Math.min(1,fy);L.w*=s;L.h*=s;if(L.t==='t')L.size*=s;else{L.bw*=s;L.r*=s}});
  st.h=h;fitSlide(curSlide());sync();
}
let rT=0;
['ra','rb'].forEach(id=>{$(id).oninput=()=>{clearTimeout(rT);rT=setTimeout(()=>setRatio($('ra').value,$('rb').value),450)};$(id).onchange=()=>{clearTimeout(rT);setRatio($('ra').value,$('rb').value)}});
$('rSwap').onclick=()=>setRatio(st.rb,st.ra);
$('grad').onchange=e=>{save();allBack();st.grad=e.target.checked;sync()};
$('bg2').oninput=e=>{st.bg2=e.target.value;dirty=true};$('bg2').onchange=()=>sync();
seg('snap',[['0','Off'],['1','Light'],['2','Normal']],()=>st.snap,v=>{st.snap=+v});

/* ---------- video and sound ---------- */
/* The part of a video that is used: m.t0 = start, m.len = length in seconds (none = to the end) */
function range(m){const d=isFinite(m.el.duration)&&m.el.duration||m.dur||0;if(!d)return{s:0,e:1e9,d:0};const s=cl(m.t0||0,0,Math.max(0,d-.3)),e=Math.min(d,s+Math.max(.3,m.len||d));return{s,e,d}}
const looped=m=>{const r=range(m),v=m.el;if(r.d&&!v.seeking&&(v.currentTime>=r.e-.02&&r.e<r.d-.05||v.currentTime<r.s-.15))v.currentTime=r.s};

/* ---------- export ---------- */
seg('xf',[['car','Carousel'],['long','Long image'],['vid','Scroll video']],()=>ex.fmt,v=>{ex.fmt=v;pending=null});
seg('xs',[['one','This slide'],['all','All slides']],()=>ex.scope,v=>{ex.scope=v;pending=null});
seg('xt',[['png','PNG'],['jpg','JPG']],()=>ex.type,v=>{ex.type=v;pending=null});
// Resolution: how many pixels wide a slide is. Videos stop at 2160 (4K), more than that can't be recorded.
const mySize=()=>{if(PXS.some(([v])=>v===ui.px))ex.q=ui.px/U};   // the size chosen last on this device, for all projects
const PXS=[[1080,'Full HD'],[1440,'2K'],[2160,'4K'],[3240,'Largest']];
seg('xq',PXS.map(([v])=>[v,v]),()=>Math.round(ex.q*U),v=>{ex.q=v/U;ui.px=v;idbSet('ui',ui);pending=null});PXS.forEach(([,l],i)=>{const s=document.createElement('small');s.textContent=l;$('xq').children[i].append(s)});
seg('xd',[['5','5 s'],['8','8 s'],['12','12 s'],['20','20 s']],()=>ex.dur,v=>{ex.dur=+v;pending=null});
['xf','xs','xt','xq','xd'].forEach(id=>{const b=$(id);const g=b._get;b._get=()=>String(g())});
$('xsnd').onchange=e=>{ex.snd=e.target.checked};
const vmime=()=>typeof MediaRecorder==='undefined'?null:['video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));
const exList=()=>ex.scope==='all'?[...Array(N).keys()]:[curSlide()];
/* The largest picture iPhone and iPad can make is 8192 x 8192 points, before iOS 18 only a quarter of that. A picture that is too big comes out empty, so paper() tries it and takes the smaller one then. */
const BIG=8192*8192;
const qScale=(w,h,most=BIG)=>Math.min(ex.q,16000/w,Math.sqrt(most/(w*h))),vScale=()=>Math.min(ex.q,2160/U),even=v=>2*Math.round(v/2);
function paper(w,h){
  for(const m of[BIG,4096*4096]){const q=qScale(w,h,m),c=mkc(w*q,h*q);if(c.width*c.height<=4096*4096)return[c,q];
    const x=c.getContext('2d');x.fillRect(c.width-1,c.height-1,1,1);if(x&&x.getImageData(c.width-1,c.height-1,1,1).data[3]){x.clearRect(0,0,c.width,c.height);return[c,q]}c.width=0}
}
function expUI(){
  ['xf','xs','xt','xq','xd'].forEach(paint);
  const car=ex.fmt==='car',lg=ex.fmt==='long',vd=ex.fmt==='vid';
  $('xScope').hidden=!car;$('xImg').hidden=vd;$('xVid').hidden=!vd;
  $('xs').children[1].textContent='All slides ('+N+')';
  const t=ex.type.toUpperCase(),vx=(vmime()||'').includes('mp4')?'MP4':'WebM';
  let s='';
  if(car){const l=exList(),nv=l.filter(i=>vidsIn(i*U,U).length).length,q=qScale(U,H());
    s='Saves '+l.length+(l.length>1?' files, each ':' file, ')+Math.round(U*q)+' × '+Math.round(H()*q)+' px '+t+'.'+(nv?' '+nv+(nv>1?' slides contain':' slide contains')+' video and will save as '+vx+' instead ('+U*vScale()+' px wide).':'')}
  else if(lg){const q=qScale(N*U,H());s='Saves 1 image: all '+N+' slides joined, '+Math.round(N*U*q)+' × '+Math.round(H()*q)+' px '+t+'. Videos appear as still frames.'}
  else{s=N<2?'Add a second slide first. The video scrolls across your slides.':'Saves 1 '+vx+' video, '+even(U*vScale())+' × '+even(H()*vScale())+' px: the view slides across all '+N+' slides over '+ex.dur+' seconds, like SCRL’s panoramic video.'}
  $('xsum').textContent=s;$('doShare').disabled=$('doDl').disabled=busy||(vd&&N<2);$('doShare').textContent=busy?'Preparing…':'Save to Photos or Share';
  if(pending&&!busy&&pending.key!==exKey())pending=null;const r=pending&&pending.late;$('xReady').hidden=!r;if(r)$('xReady').textContent='Ready: '+pending.length+(pending.length>1?' files':' file')+'. Tap once more to save '+(pending.length>1?'them':'it')+'.';
  $('xsnd').parentElement.hidden=!(layers.some(L=>L.m&&L.m.type==='video')&&!lg);
}
const seekTo=(v,t)=>new Promise(r=>{if(Math.abs(v.currentTime-t)<.001)return r();const ok=()=>{clearTimeout(z);r()},z=setTimeout(ok,4000);v.addEventListener('seeked',ok,{once:true});v.currentTime=t});
// the same, and the picture of that place can really be painted: 'seeked' may come a moment before. A video that stays at the same picture says nothing more, hence the limit
async function seekShown(v,t){
  if(!v.requestVideoFrameCallback){await seekTo(v,t);return}
  let id=0;const there=new Promise(r=>{const f=(_,d)=>{if(d.mediaTime<=t+.002&&t-d.mediaTime<.045)r();else id=v.requestVideoFrameCallback(f)};id=v.requestVideoFrameCallback(f)});await seekTo(v,t);await Promise.race([there,sleep(90)]);v.cancelVideoFrameCallback(id);
}
const toBlob=(c,type)=>new Promise(r=>type==='jpg'?c.toBlob(r,'image/jpeg',.95):c.toBlob(r,'image/png'));
// Sound for exports is decoded from the file and played straight into the recording, so it does not depend on the silent switch or on the video element.
function audioOn(){
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return;if(!ac)ac=new A();
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}if(ac.resume)ac.resume();
}
let decoded=new Map();   // only filled while exporting
async function soundOf(m){
  if(m.mute||!volOf(m))return null;if(m.buf)return m.buf;if(decoded.has(m))return decoded.get(m);const b=await decodeSound(m);decoded.set(m,b);return b;
}
const toSound=async f=>{try{const a=await f.arrayBuffer();return await new Promise((y,n)=>{const p=ac.decodeAudioData(a,y,n);if(p&&p.catch)p.catch(n)})}catch(e){return null}};   // null: no sound track, or a format that can't be decoded this way
const decodeSound=async m=>m.blob.size<15e7?toSound(m.blob):null;
/* Video exports. filmVideo() makes them picture by picture (film.js): nothing is skipped, however long a picture takes, and the app doesn't have to keep up with the video.
   Where that isn't possible, liveVideo() records while the video plays. */
let filmWhy='';   // why a video of the last export was recorded live, so that the user can tell
async function recVideo(...a){
  try{return await filmVideo(...a)}catch(e){if(exStop||e.message==='stop')throw new Error('stop');filmWhy=e.message||''+e;console.warn('recorded live:',filmWhy)}
  return liveVideo(...a);
}
// the sound of all videos together, or null
async function filmSound(vids,total){
  const l=vids.filter(m=>ex.snd&&!m.mute&&volOf(m)&&(!m.film||m.film.sound));if(!l.length)return null;if(!ac)throw new Error('no sound here');
  const c=new OfflineAudioContext(2,Math.max(1,Math.round(total*48000)),48000);
  for(const m of l){let b=await soundOf(m);if(!b&&m.film){const f=m.film.soundFile();if(f)b=await toSound(f)}if(!b)throw new Error('sound can’t be read');const F=await fitSound(m,b),n=c.createBufferSource(),g=c.createGain();n.buffer=F.b;n.playbackRate.value=F.k;n.loop=true;n.loopStart=F.s;n.loopEnd=F.e;g.gain.value=volOf(m);n.connect(g);g.connect(c.destination);n.start(0,F.s)}
  return c.startRendering();
}
// times: when the pictures of the export appear. Those of the longest video, at most about 30 a second. With several videos, or slowly played ones, at even steps. Then every video is asked a little later (mid, in its own time): right at the edge between two pictures it gives now this one and now that
function filmTimes(vids,total,moving){
  const len=m=>{const r=range(m);return r.d?(r.e-r.s)/rateOf(m):0},m=vids.slice().sort((a,b)=>len(b)-len(a))[0];let step=1/30;
  if(m&&m.film){
    const r=range(m),l=[];for(const t of m.film.times)if(t>=r.s-1e-3&&t<r.e-1e-3){const v=Math.max(0,(t-r.s)/rateOf(m));if(!l.length||v-l[l.length-1]>1/32)l.push(v)}
    const gap=l.length>1?(l[l.length-1]-l[0])/(l.length-1):1;if(gap<1/20){if(vids.length<2&&!moving){l[0]=0;return{times:l.filter(t=>t<total-.005),mid:0}}step=gap}
  }
  return{times:Array.from({length:Math.max(1,Math.floor(total/step+.1))},(_,i)=>i*step),mid:1/120};
}
const tinyOf=(p,turn=0,w=p.width,h=p.height)=>{const c=mkc(24,24),x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(p,0,0,w,h,0,0,24,24);return x.getImageData(0,0,24,24).data},
  apart=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)if(i%4<3)s+=Math.abs(a[i]-b[i]);return s/(a.length*.75)};
async function filmVideo(W,Hh,vids,total,frame,moving){
  await Film.findVideo(W,Hh,30,8e6);   // first, because the rest takes time
  const src=[];
  pool.forEach(m=>{if(m.user)pauseVid(m)});vids.forEach(m=>m.hold=true);await Promise.all(vids.map(need));
  vids.forEach(m=>{m.hold=false;m.user=false;stopMix(m);m.rec=true;m.el.pause();m.el.muted=true});
  try{
    for(const m of vids){
      const r=range(m),had=[m.hasF,m.mt];let g=null;m.film=null;
      // straight from the file, which is quick. The first picture has to look like the one of the video element, else (colors, format) the element is asked for every picture
      try{
        const f=await Film.open(m.blob),[w,h]=sz(m.el),c=mkc(w,h),x=c.getContext('2d'),fr=f.frames();
        const at=async t=>{const p=await fr.at(t),q=f.turn%180,a=q?h:w,b=q?w:h;x.setTransform(1,0,0,1,w/2,h/2);x.rotate(f.turn*Math.PI/180);x.drawImage(p,-a/2,-b/2,a,b);m.fx=c;m.mt=p.timestamp/1e6};
        g={at,end(){fr.close();c.width=0}};src.push([m,g,had]);if(Math.abs(f.w/f.h-w/h)>.03)throw new Error('shape');await at(r.s);const own=tinyOf(c);m.fx=null;await seekTo(m.el,m.mt+.004);let d;for(let i=0;i<8&&(!i||d>9);i++){if(i)await sleep(60);d=apart(own,tinyOf(m.el,0,w,h))}if(d>9)throw new Error('looks different: '+d.toFixed(1));m.film=f;   // the element can need a moment to show the new place
      }catch(e){
        console.warn('pictures from the video element:',e.message);if(g)g.end();else src.push([m,null,had]);m.fx=null;
        src[src.length-1][1]={at:async(t,t0)=>{await seekShown(m.el,t);m.mt=t0},end(){}};
      }
    }
    const{times,mid}=filmTimes(vids,total,moving),snd=await filmSound(vids,total),c=mkc(W,Hh),ctx=c.getContext('2d');let first=null;
    const blob=await Film.make({W,H:Hh,rate:30,bits:Math.min(4e7,8e6*Math.max(1,W*Hh/1.5e6)),times,total,sound:snd,alive:()=>!exStop,draw:async i=>{
      const t=times[i];for(const[m,g]of src){const r=range(m),len=r.e-r.s;const v=r.s+(r.d?(t*rateOf(m)+1e-6)%len:t*rateOf(m));await g.at(Math.min(v+mid,r.e-.001),v);m.hasF=true;m.fr=(m.fr||0)+1}
      frame(ctx,t);if(!i)first=tinyOf(c);exP=Math.max(exP,(i+1)/times.length*.98);return c;
    }});
    await filmCheck(blob,W,Hh,total,first);return{blob,ext:'mp4'};
  }finally{src.forEach(([m,g,had])=>{if(g)g.end();[m.hasF,m.mt]=had;m.fx=null;m.film=null});vids.forEach(m=>{m.rec=false;m.el.currentTime=range(m).s+.05});spare()}
}
// The finished file is opened once: it must play, be as long as it should and begin with the right picture
async function filmCheck(blob,W,Hh,total,first){
  const v=document.createElement('video'),url=URL.createObjectURL(blob);v.muted=true;v.playsInline=true;v.preload='auto';bin.appendChild(v);
  try{
    await new Promise((y,n)=>{const z=setTimeout(y,5000);v.onerror=()=>n(new Error('the file can’t be played'));v.onloadeddata=()=>{clearTimeout(z);y()};v.src=url;v.load()});
    if(v.readyState<2)return;   // not shown without a tap: then it can't be compared
    if(v.videoWidth!==W||v.videoHeight!==Hh||Math.abs(v.duration-total)>.3)throw new Error(`the file is ${v.videoWidth} x ${v.videoHeight}, ${v.duration} s`);
    const d=apart(first,tinyOf(v,0,W,Hh));if(d>9)throw new Error('the file looks different: '+d.toFixed(1));
  }finally{v.removeAttribute('src');v.load();v.remove();URL.revokeObjectURL(url)}
}
async function liveVideo(W,Hh,vids,total,frame){
  const mime=vmime();if(!mime)throw new Error('Video export isn’t supported in this browser.');
  const c=mkc(W,Hh),ctx=c.getContext('2d'),src=[],extra=[];let dest=null;
  if(ex.snd&&ac&&vids.some(m=>!m.mute)){
    dest=ac.createMediaStreamDestination();
    for(const m of vids){
      const b=await soundOf(m),r=range(m),g=ac.createGain();g.gain.value=volOf(m);g.connect(dest);if(b)src.push([await fitSound(m,b),g]);
      else if(!m.mute&&volOf(m)){const v=document.createElement('video');v.playsInline=true;v.preload='auto';v.src=m.url;bin.appendChild(v);setRate({el:v,rate:m.rate});try{ac.createMediaElementSource(v).connect(g);extra.push([v,r])}catch(e){v.remove()}}   // plan B: a second copy that only gives the sound
    }}
  const stream=c.captureStream(30);if(dest)dest.stream.getAudioTracks().forEach(t=>stream.addTrack(t));
  const rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:Math.min(4e7,8e6*Math.max(1,W*Hh/1.5e6))}),chunks=[],nodes=[];
  rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};const stopped=new Promise(r=>rec.onstop=r);
  pool.forEach(m=>{if(m.user)pauseVid(m)});vids.forEach(m=>m.hold=true);await Promise.all(vids.map(need));
  vids.forEach(m=>{m.hold=false;m.user=false;stopMix(m);m.rec=true;m.el.pause();m.el.muted=true;m.el.loop=true;setRate(m)});
  try{
    await Promise.all([...vids.map(m=>seekTo(m.el,range(m).s)),...extra.map(([v,r])=>seekTo(v,r.s))]);frame(ctx,0);rec.start();
    await Promise.all([...vids.map(m=>m.el.play()),...extra.map(([v])=>v.play().catch(()=>{}))]);
    src.forEach(([F,g])=>{const n=playFit(F);n.connect(g);n.start(0,F.s);nodes.push(n)});
    const t0=performance.now();
    await new Promise(res=>{const f=()=>{const t=(performance.now()-t0)/1000;exP=Math.max(exP,Math.min(1,t/total));if(t>=total||exStop){res();return}vids.forEach(looped);extra.forEach(([v,r])=>{if(v.currentTime>=r.e||v.ended){v.currentTime=r.s;v.play().catch(()=>{})}});frame(ctx,t);requestAnimationFrame(f)};f()});
    rec.stop();await stopped;
  }finally{nodes.forEach(n=>{try{n.stop()}catch(e){}});extra.forEach(([v])=>{v.pause();v.remove()});vids.forEach(m=>{m.rec=false;m.el.pause();m.el.currentTime=range(m).s+.05});spare()}
  return{blob:new Blob(chunks,{type:mime.split(';')[0]}),ext:mime.includes('mp4')?'mp4':'webm'};
}
// a slide lasts as long as its longest video; shorter ones repeat
const slideLen=vids=>Math.min(180,Math.max(...vids.map(m=>{const r=range(m);return r.d?(r.e-r.s)/rateOf(m):10})));
async function renderSlide(i){
  const vids=vidsIn(i*U,U),v=vScale();dropLooks();await readyFor(i*U,U,vids.length?v:qScale(U,H()));
  if(!vids.length){const[c,q]=paper(U,H());exP=.6;await exStep();draw(c.getContext('2d'),i*U,q,false);exP=.8;await exStep();return{blob:await toBlob(c,ex.type),ext:ex.type}}
  return recVideo(even(U*v),even(H()*v),vids,slideLen(vids),ctx=>draw(ctx,i*U,v,false));
}
async function renderLong(){
  const[c,q]=paper(N*U,H());await readyFor(0,N*U,q);draw(c.getContext('2d'),0,q,false);
  return{blob:await toBlob(c,ex.type),ext:ex.type};
}
async function renderScroll(){
  const v=vScale();await readyFor(0,N*U,v);
  const D2=ex.dur,vids=vidsIn(0,N*U),span=(N-1)*U;
  return recVideo(even(U*v),even(H()*v),vids,D2,(ctx,t)=>{
    const p=cl((t-.5)/(D2-1),0,1),e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;draw(ctx,e*span,v,false)},true);
}
// everything the files depend on: what was made is only used again while none of it has changed
const exKey=()=>JSON.stringify({...projData(),act:ex.fmt==='car'&&ex.scope==='one'?curSlide():0});
/* The window over the editor while files are made, and with the button when they are ready. It shows a small still picture of the slide that is being made, drawn once per slide so that it costs next to nothing,
   and around it how far this slide is. exP: 0..1, set by whoever does the work; exSpan: which part of it the noise reduction of one photo takes. */
let exStop=false,exP=0,exSpan=[0,0],exLen=1;
const painted=()=>Promise.race([new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0))),sleep(100)]);   // the screen shows what was changed; 100: the app is in the background
function exShow(t,txt,go){
  $('exTitle').textContent=t;$('exTxt').textContent=txt;$('exTxt').hidden=!txt;$('exRing').style.strokeDashoffset=exLen*(1-exP);$('exGo').hidden=!go;$('exNo').textContent=go?'Close':'Cancel';if(go){$('exGo').textContent=go.text;$('exGo').onclick=go.fn}$('exBox').hidden=false;
}
const exStep=()=>{$('exRing').style.strokeDashoffset=exLen*(1-exP);return painted()};
function exPic(x0,w){
  const s=Math.min(Math.min(300,innerWidth-90)/w,Math.min(innerHeight*.42,380)/H()),c=$('exCv'),d=Math.min(2,window.devicePixelRatio||1),W=w*s,h=H()*s,a=W+16,b=h+16,r=9;c.width=Math.round(W*d);c.height=Math.round(h*d);c.style.width=W+'px';c.style.height=h+'px';
  try{draw(c.getContext('2d'),x0,s*d,false)}catch(e){}
  const p=`M${a/2} 2H${a-2-r}a${r} ${r} 0 0 1 ${r} ${r}V${b-2-r}a${r} ${r} 0 0 1 ${-r} ${r}H${2+r}a${r} ${r} 0 0 1 ${-r} ${-r}V${2+r}a${r} ${r} 0 0 1 ${r} ${-r}Z`;[...$('exPic').querySelectorAll('path')].forEach(q=>q.setAttribute('d',p));
  exLen=2*(a+b-8)-8*r+2*Math.PI*r;$('exRing').style.strokeDasharray=exLen;exP=0;
}
$('exNo').onclick=()=>{exStop=true;$('exBox').hidden=true};
async function makeFiles(){
  exStop=false;exP=0;filmWhy='';const t0=performance.now();let head='',txt='',quick=true;   // quick: a single picture, which is mostly done before anyone could read this
  const tell=()=>{if(!exStop&&(!quick||performance.now()-t0>600))exShow(head,txt)},step=(t,n,x0,w)=>{head=t;txt=n;exPic(x0,w);tell();return painted()},tick=setInterval(tell,200);
  audioOn();vidsIn(0,N*U).forEach(pauseVid);
  busy=true;fine=true;pending=null;const keep=sel,keepCrop=cropMode;sel=null;cropMode=false;lift=null;sync();
  const files=[];
  try{
    if(ex.fmt==='car'){const l=exList();quick=l.length<2&&!vidsIn(l[0]*U,U).length;
      for(let n=0;n<l.length;n++){const i=l[n];await step(l.length>1?'Preparing slide '+(n+1)+' of '+l.length:'Preparing your slide',vidsIn(i*U,U).length?'It has a video, which takes a little longer. Keep this screen open.':'',i*U,U);
        const{blob,ext}=await renderSlide(i);if(exStop)throw new Error('stop');files.push({name:'slide-'+String(i+1).padStart(2,'0')+'.'+ext,blob});exP=1;tell()}}
    else if(ex.fmt==='long'){await step('Preparing your picture','All '+N+' slides in one.',0,N*U);const{blob,ext}=await renderLong();files.push({name:'carousel-long.'+ext,blob})}
    else{quick=false;await step('Preparing your video','It will be '+ex.dur+' seconds long. Keep this screen open.',0,U);const{blob,ext}=await renderScroll();files.push({name:'carousel-scroll.'+ext,blob})}
    const t=Date.now();for(let n=0;n<files.length;n++){if(exStop)break;const f=files[n];f.t=t-(files.length-1-n)*1000;f.blob=await Stamp.put(f.blob,f.name.split('.').pop(),new Date(f.t))}   // one second after the other, in the order of the slides
    if(exStop)throw new Error('stop');pending=files;
  }catch(e){if(!exStop)say((e&&e.message)||'Couldn’t export')}
  clearInterval(tick);$('exBox').hidden=true;decoded=new Map();
  busy=false;fine=false;dropLooks();sel=keep;cropMode=keepCrop;if(pending)pending.key=exKey();sync();
}
/* One tap makes the files and hands them on. iPhone and iPad open their sheet only within 5 seconds after a tap; what takes longer (a video, many slides) waits for one more, with a window in the middle of the screen. */
async function deliver(share){
  if(busy)return;const made=!pending||pending.key!==exKey();if(made)await makeFiles();if(!pending)return;
  const n=pending.length,wait=()=>{pending.late=true;sync();exShow(n>1?'Your '+n+' files are ready':'Your file is ready','One more tap: iPhone and iPad open the next screen only right after a tap.'+(filmWhy?' (The video was recorded live: '+filmWhy+'.)':''),{text:$(share?'doShare':'doDl').textContent,fn:()=>deliver(share)})},go=()=>{if(pending)pending.late=false;$('exBox').hidden=true;sync()};
  if(made&&navigator.userActivation&&!navigator.userActivation.isActive)return wait();
  if(!share){go();dlFiles();return}
  const fs=pending.map(f=>new File([f.blob],f.name,{type:f.blob.type,lastModified:f.t}));
  try{
    if(navigator.canShare&&navigator.canShare({files:fs})){await navigator.share({files:fs});go();say('Done');return}
  }catch(e){if(e&&e.name==='AbortError'){go();say('');return}if(made&&e&&e.name==='NotAllowedError')return wait()}
  go();say('Sharing isn’t available here. Downloading instead.');dlFiles();
}
function dlFiles(){
  (pending||[]).forEach((f,i)=>setTimeout(()=>{const a=document.createElement('a');a.href=URL.createObjectURL(f.blob);a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)},i*400));
}
$('doShare').onclick=()=>deliver(true);$('doDl').onclick=()=>deliver(false);

/* ---------- start ---------- */
// The page of an installed app can be too short by the status bar (see html.full in style.css). #vh is as high as 100vh and as wide as the status bar is high.
function wholeScreen(){
  if(document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName)&&document.activeElement.type!=='range')return;   // the keyboard is open
  const r=$('vh').getBoundingClientRect(),gap=Math.round(r.height)-document.documentElement.clientHeight;if(Math.abs(gap)<2)return;   // no difference (any more): nothing to change
  document.documentElement.classList.toggle('full',!!(navigator.standalone||matchMedia('(display-mode:standalone)').matches)&&r.width>0&&Math.abs(gap-r.width)<2);
}
wholeScreen();addEventListener('resize',()=>{wholeScreen();setTimeout(wholeScreen,400)});
matchMedia('(min-width:700px)').addEventListener('change',()=>{if(wide()&&!tool)openTool('layout');else{sheetSize();sync()}});
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
startUp().then(()=>{ready=true;resizeCv();if(wide())openTool('layout');else sync();fitSlide(act);tick();tidyDen()});
