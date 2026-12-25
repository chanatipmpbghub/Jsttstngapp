'use strict';
const APP_VERSION='6.0.0';

/* ---------- icons ---------- */
const IC={plus:'M12 5v14M5 12h14',minus:'M5 12h14',layout:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',text:'M4 7V5h16v2M12 5v14M9 19h6',style:'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',frame:'M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3',grid:'M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18',crop:'M6 2v14a2 2 0 0 0 2 2h14M2 6h14a2 2 0 0 1 2 2v14',swap:'M17 1l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3',edit:'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',copy:'M9 9h11v11H9zM5 15H4V4h11v1',up:'M12 19V5M5 12l7-7 7 7',down:'M12 5v14M19 12l-7 7-7-7',trash:'M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6',play:'M7 4l13 8-13 8z',pause:'M8 4v16M16 4v16',undo:'M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',redo:'M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3',left:'M15 18l-6-6 6-6',right:'M9 18l6-6-6-6',check:'M5 13l4 4L19 7',
move:'M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20',tofront:'M12 20V8M6 14l6-6 6 6M5 4h14',toback:'M12 4v12M6 10l6 6 6-6M5 20h14',
aL:'M4 3v18M8 7h12M8 14h8',aC:'M12 3v18M5 7h14M8 14h8',aR:'M20 3v18M4 7h12M8 14h8',aT:'M3 4h18M7 8v12M14 8v8',aM:'M3 12h18M7 5v14M14 8v8',aB:'M3 20h18M7 4v12M14 8v8',
flipH:'M12 3v18M7 8l-5 4 5 4zM17 8l5 4-5 4z',flipV:'M3 12h18M8 7l4-5 4 5zM8 17l4 5 4-5z',fillS:'M3 3h18v18H3zM7 7h10v10H7z',fitS:'M3 3h18v18H3zM8 9h8v6H8z',fillW:'M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4',fillH:'M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4'};
const ico=(n,sz=22)=>'<svg viewBox="0 0 24 24" width="'+sz+'" height="'+sz+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+IC[n]+'"/></svg>';
document.querySelectorAll('[data-ic]').forEach(e=>{e.innerHTML=ico(e.dataset.ic)});

/* ---------- constants and state ---------- */
const RATIOS=[['Post',4,5],['Square',1,1],['Portrait',3,4],['Story',9,16],['Tall',2,3],['Tall',1,2],['Classic',5,4],['Photo',4,3],['Photo',3,2],['Wide',16,9],['Landscape',1.91,1],['Card',5,7]];
const CROPR=[['1:1',1,1],['4:5',4,5],['3:4',3,4],['2:3',2,3],['9:16',9,16],['16:9',16,9],['4:3',4,3],['3:2',3,2],['5:7',5,7],['1.91:1',1.91,1]];
const ACC='#3b6bff',U=1080,ZMAX=2.5;
const st={h:1350,ra:4,rb:5,bg:'#ffffff',bg2:'#f3ead8',grad:false,margin:40,gap:16,snap:1};   // project-wide settings
const ex={fmt:'car',scope:'all',type:'png',q:1,dur:8,snd:true};                                // export settings
const D={bw:0,bc:'#ffffff',r:0};                                                               // style preset for NEW photos
const view={z:.3,x:0,y:0,auto:true,fit:null};                                                   // free zoom/pan of the editor canvas
const FONTS={sans:'"Bricolage Grotesque",system-ui,sans-serif',serif:'Georgia,"Times New Roman",serif',mono:'ui-monospace,Menlo,Consolas,monospace',script:'"Snell Roundhand","Brush Script MT",cursive'};
let pending=null,mid=0,ready=false;
let N=1,act=0,layers=[],pool=[],sel=null,cropMode=false,lift=null,guides=[],hist=[],redo=[],tool=null,dirty=true,busy=false,ac=null,toastT=0;
const $=id=>document.getElementById(id),cv=$('cv'),cx=cv.getContext('2d');
const H=()=>st.h,cl=(v,a,b)=>Math.min(b,Math.max(a,v)),sleep=ms=>new Promise(r=>setTimeout(r,ms));
function say(t,sticky){const m=$('msg');clearTimeout(toastT);if(!t){m.hidden=true;return}m.textContent=t;m.hidden=false;if(!sticky)toastT=setTimeout(()=>m.hidden=true,3200)}
const sz=el=>el.tagName==='VIDEO'?[el.videoWidth,el.videoHeight]:[el.naturalWidth,el.naturalHeight];
const curSlide=()=>cl(act,0,N-1),slideOf=L=>cl(Math.floor(L.X/U),0,N-1);
$('ver').textContent='Frameroll v'+APP_VERSION;

/* ---------- history ---------- */
const snap=()=>({N,layers:layers.map(l=>({...l}))});
function save(){hist.push(snap());if(hist.length>50)hist.shift();redo=[]}
function restore(s){N=s.N;layers=s.layers;sel=null;lift=null;cropMode=false;act=cl(act,0,N-1);sync()}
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
function drawL(c,L,ui,al){
  c.save();c.globalAlpha=al==null?1:al;c.translate(L.X,L.Y);c.rotate(L.rot);c.scale(L.fx?-1:1,L.fy?-1:1);
  if(L.t==='t'){
    c.font='700 '+L.size+'px '+FONTS[L.f||'sans'];c.textAlign='center';c.textBaseline='middle';
    L.w=c.measureText(L.s||' ').width+30;L.h=L.size*1.3;c.fillStyle=L.color;c.fillText(L.s,0,0);
    if(ui&&!L.s){c.setLineDash([12,10]);c.lineWidth=4;c.strokeStyle='rgba(120,130,150,.8)';c.strokeRect(-L.w/2,-L.h/2,L.w,L.h)}
  }else{
    const b=L.bw,iw=L.w-2*b,ih=L.h-2*b,u=Math.min(L.w,L.h);
    if(b>0){rrect(c,-L.w/2,-L.h/2,L.w,L.h,L.r);c.fillStyle=L.bc;c.fill()}
    if(iw>0&&ih>0){
      c.save();rrect(c,-iw/2,-ih/2,iw,ih,L.r-b);c.clip();
      if(L.m){const r=mrect(L);if(r){L.cx=cl(L.cx,-1,1);L.cy=cl(L.cy,-1,1);c.drawImage(L.m.el,-r.dw/2+L.cx*r.mx,-r.dh/2+L.cy*r.my,r.dw,r.dh)}}
      else if(ui){c.fillStyle='rgba(120,130,150,.22)';c.fillRect(-iw/2,-ih/2,iw,ih);
        c.setLineDash([16,12]);c.lineWidth=5;c.strokeStyle='rgba(120,130,150,.9)';c.strokeRect(-iw/2+3,-ih/2+3,iw-6,ih-6);
        c.fillStyle='rgba(120,130,150,.95)';c.font='700 '+Math.min(110,u*.4)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('+',0,0)}
      c.restore();
    }
  }
  c.restore();
}
const K=()=>1/view.z;   // slide units per screen pixel
function handles(L){
  const k=K(),co=Math.cos(L.rot),si=Math.sin(L.rot),w=(x,y)=>({x:L.X+x*co-y*si,y:L.Y+x*si+y*co});
  const hs=[{n:'br',...w(L.w/2,L.h/2)},{n:'rot',...w(0,-L.h/2-60*k)}];
  if(L.t==='p')hs.push({n:'r',...w(L.w/2,0)},{n:'b',...w(0,L.h/2)});
  return hs;
}
const hitH=(L,x,y)=>{const k=K();return(handles(L).find(h=>Math.hypot(h.x-x,h.y-y)<24*k)||{}).n};
const loc=(L,x,y)=>{const dx=x-L.X,dy=y-L.Y,c=Math.cos(L.rot),s=Math.sin(L.rot);return{x:dx*c+dy*s,y:-dx*s+dy*c}};
const hit=(L,x,y,pad=0)=>{const p=loc(L,x,y);return Math.abs(p.x)<=L.w/2+pad&&Math.abs(p.y)<=L.h/2+pad};

/* ---------- drawing ---------- */
// Draws the region starting at (x0,y0) in slide units at scale s. ui=true is the editor view (guides, handles, crop overlay).
function drawR(c,x0,y0,s,ui){
  const Hh=H(),k=1/view.z;
  if(ui){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,c.canvas.width,c.canvas.height)}
  c.setTransform(s,0,0,s,-x0*s,-y0*s);
  if(st.grad){const g=c.createLinearGradient(0,0,N*U,0);g.addColorStop(0,st.bg);g.addColorStop(1,st.bg2);c.fillStyle=g}else c.fillStyle=st.bg;
  c.save();if(ui){c.shadowColor='rgba(0,0,0,.3)';c.shadowBlur=14*(c.canvas.width/(cv.clientWidth||1))}c.fillRect(0,0,N*U,Hh);c.restore();
  c.save();if(ui){c.beginPath();c.rect(0,0,N*U,Hh);c.clip()}
  layers.forEach(L=>drawL(c,L,ui,lift&&ui&&L===lift.L?.3:1));
  c.restore();
  if(!ui)return;
  c.save();c.setLineDash([20*k,14*k]);c.lineWidth=2*k;c.strokeStyle='rgba(120,130,150,.8)';
  for(let j=1;j<N;j++){c.beginPath();c.moveTo(j*U,0);c.lineTo(j*U,Hh);c.stroke()}
  c.setLineDash([]);
  if(N>1){c.lineWidth=4*k;c.strokeStyle='rgba(59,107,255,.5)';c.strokeRect(curSlide()*U+2*k,2*k,U-4*k,Hh-4*k)}
  c.lineWidth=2*k;c.strokeStyle=ACC;guides.forEach(g=>{c.beginPath();if(g.x!=null){c.moveTo(g.x,0);c.lineTo(g.x,Hh)}else{c.moveTo(0,g.y);c.lineTo(N*U,g.y)}c.stroke()});
  c.restore();
  // crop mode: show the whole photo faded outside the frame, full strength inside
  if(cropMode&&sel&&sel.t==='p'&&layers.includes(sel)){
    const L=sel,r=mrect(L);
    if(r){
      c.save();c.translate(L.X,L.Y);c.rotate(L.rot);c.scale(L.fx?-1:1,L.fy?-1:1);
      const ox=-r.dw/2+L.cx*r.mx,oy=-r.dh/2+L.cy*r.my;
      c.globalAlpha=.4;c.drawImage(L.m.el,ox,oy,r.dw,r.dh);c.globalAlpha=1;
      c.save();rrect(c,-r.iw/2,-r.ih/2,r.iw,r.ih,L.r-L.bw);c.clip();c.drawImage(L.m.el,ox,oy,r.dw,r.dh);c.restore();
      c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=1.5*k;
      for(let i=1;i<3;i++){c.beginPath();c.moveTo(-L.w/2+L.w*i/3,-L.h/2);c.lineTo(-L.w/2+L.w*i/3,L.h/2);c.moveTo(-L.w/2,-L.h/2+L.h*i/3);c.lineTo(L.w/2,-L.h/2+L.h*i/3);c.stroke()}
      c.lineWidth=2.5*k;c.strokeStyle='#fff';c.strokeRect(-L.w/2,-L.h/2,L.w,L.h);
      c.restore();
    }
  }
  if(sel&&!lift&&layers.includes(sel)){
    c.save();c.translate(sel.X,sel.Y);c.rotate(sel.rot);c.lineWidth=3*k;c.strokeStyle=ACC;c.strokeRect(-sel.w/2,-sel.h/2,sel.w,sel.h);c.restore();
    handles(sel).forEach(h=>{c.beginPath();c.arc(h.x,h.y,12*k,0,7);c.fillStyle='#fff';c.fill();c.lineWidth=3*k;c.strokeStyle=ACC;c.stroke()});
  }
  if(lift){
    const T=lift.tgt;
    if(T){c.save();c.translate(T.X,T.Y);c.rotate(T.rot);c.lineWidth=8*k;c.strokeStyle=ACC;c.strokeRect(-T.w/2,-T.h/2,T.w,T.h);c.restore()}
    const L=lift.L,f=.55;drawL(c,{...L,X:lift.x,Y:lift.y,w:L.w*f,h:L.h*f,rot:0,bw:L.bw*f,r:L.r*f},false,.85);
  }
}
const draw=(c,x0,s,ui)=>drawR(c,x0,0,s,ui);
const vidsIn=(x0,w)=>[...new Set(layers.filter(L=>L.t==='p'&&L.m&&L.m.type==='video'&&Math.abs(L.X-(x0+w/2))<w/2+Math.hypot(L.w,L.h)/2).map(L=>L.m))];
function render(){const dpr=cv.width/(cv.clientWidth||1);drawR(cx,view.x,view.y,view.z*dpr,true)}
function tick(){const pl=layers.some(L=>L.m&&L.m.type==='video'&&!L.m.el.paused);if(dirty||pl){render();dirty=false}requestAnimationFrame(tick)}

/* ---------- free zoom and pan ---------- */
const fz=(w,h)=>Math.min((cv.clientWidth-24)/w,(cv.clientHeight-24)/h);
const zMin=()=>Math.max(.02,Math.min(fz(N*U,H()),fz(U,H()))*.5);
function clampView(){
  const vw=cv.clientWidth/view.z,vh=cv.clientHeight/view.z;
  view.x=cl(view.x,-vw*.7,Math.max(-vw*.7,N*U-vw*.3));view.y=cl(view.y,-vh*.7,Math.max(-vh*.7,H()-vh*.3));
}
function fitRect(x0,y0,w,h){
  const sw=cv.clientWidth,sh=cv.clientHeight;if(!sw||!sh)return;
  const z=Math.max(.02,Math.min((sw-24)/w,(sh-24)/h));
  view.z=z;view.x=x0+w/2-sw/2/z;view.y=y0+h/2-sh/2/z;view.auto=true;view.fit={x:x0,y:y0,w,h};clampView();dirty=true;
}
const fitSlide=i=>fitRect(i*U,0,U,H()),fitAll=()=>fitRect(0,0,N*U,H());
function zoomAt(f,px,py){
  if(!cv.clientWidth)return;if(px==null){px=cv.clientWidth/2;py=cv.clientHeight/2}
  const lx=view.x+px/view.z,ly=view.y+py/view.z;
  view.z=cl(view.z*f,zMin(),ZMAX);view.x=lx-px/view.z;view.y=ly-py/view.z;view.auto=false;clampView();dirty=true;
}
function actFromView(){act=cl(Math.floor((view.x+cv.clientWidth/2/view.z)/U),0,N-1)}
function goSlide(i){
  act=cl(i,0,N-1);
  if(view.auto&&view.fit&&view.fit.w===U)fitSlide(act);
  else{const vw=cv.clientWidth/view.z,vh=cv.clientHeight/view.z;view.x=act*U+U/2-vw/2;view.y=H()/2-vh/2;view.auto=false;clampView()}
  sync();
}
let lw=0,lh=0;
function resizeCv(){
  const r=$('stage').getBoundingClientRect(),w=Math.round(r.width),h=Math.round(r.height);if(w<20||h<20)return;
  const dpr=Math.min(2,window.devicePixelRatio||1);
  cv.style.width=w+'px';cv.style.height=h+'px';cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
  if(view.auto&&view.fit)fitRect(view.fit.x,view.fit.y,view.fit.w,view.fit.h);
  else if(lw){view.x+=(lw-w)/2/view.z;view.y+=(lh-h)/2/view.z;clampView()}
  lw=w;lh=h;dirty=true;
}
new ResizeObserver(resizeCv).observe($('stage'));
$('zIn').onclick=()=>{zoomAt(1.3);actFromView();sync()};
$('zOut').onclick=()=>{zoomAt(1/1.3);actFromView();sync()};
$('zFit').onclick=()=>{if(view.auto&&view.fit&&view.fit.w===U&&N>1)fitAll();else fitSlide(curSlide());actFromView();sync()};
$('prev').onclick=()=>{sel=null;goSlide(curSlide()-1)};$('next').onclick=()=>{sel=null;goSlide(curSlide()+1)};

/* ---------- strip, tray ---------- */
function strip(){
  const s=$('strip');s.innerHTML='';
  for(let i=0;i<N;i++){
    const b=document.createElement('button');b.className='th';b.setAttribute('aria-label','Slide '+(i+1));
    if(i===curSlide())b.setAttribute('aria-current','true');
    const c=document.createElement('canvas'),sc=Math.min(1,54*2/H());c.width=Math.round(U*sc);c.height=Math.round(H()*sc);draw(c.getContext('2d'),i*U,sc,false);
    b.appendChild(c);b.onclick=()=>{sel=null;cropMode=false;goSlide(i)};s.appendChild(b);
  }
  const a=document.createElement('button');a.className='addS';a.setAttribute('aria-label','Add slide');a.innerHTML=ico('plus');
  a.onclick=()=>{save();N++;sel=null;goSlide(N-1)};s.appendChild(a);
  const cur=s.querySelector('[aria-current]');if(cur)cur.scrollIntoView({block:'nearest',inline:'nearest'});
  if(tool==='grid'){const g=$('grid');g.innerHTML='';
    for(let i=0;i<N;i++){const c=document.createElement('canvas'),sc=300/U;c.width=300;c.height=Math.round(H()*sc);draw(c.getContext('2d'),i*U,sc,false);g.appendChild(c)}}
}
function trayR(){
  const t=$('tray');t.innerHTML='';
  pool.forEach(m=>{const b=document.createElement('button');b.setAttribute('aria-label','Use '+m.name);
    const e=document.createElement(m.type==='video'?'video':'img');
    if(m.type==='video'){e.muted=true;e.playsInline=true;e.preload='metadata';e.src=m.url+'#t=0.1'}else e.src=m.url;
    b.appendChild(e);b.onclick=()=>put(m);t.appendChild(b)});
}

/* ---------- sheets and toolbar ---------- */
const wide=()=>matchMedia('(min-width:700px)').matches;
function openTool(n){
  tool=(tool===n&&!wide())?null:n;
  $('sheet').hidden=!tool;
  document.querySelectorAll('[data-s]').forEach(d=>d.hidden=d.dataset.s!==tool);
  document.querySelectorAll('#bar button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.t===tool)));
  sync();
}
document.querySelectorAll('#bar button').forEach(b=>b.onclick=()=>openTool(b.dataset.t));
$('saveBtn').onclick=()=>openTool('export');
function paint(id){const b=$(id);if(!b._get)return;[...b.children].forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.v===String(b._get()))))}
const stT=()=>sel&&sel.t==='p'?sel:D;   // style target: the selected photo, or the preset for new photos
function sync(){
  if(!sel||sel.t!=='p'||!sel.m)cropMode=false;
  const p=sel&&sel.t==='p',t=sel&&sel.t==='t';
  $('empty').hidden=layers.length>0;
  $('normBar').hidden=cropMode;$('cropBar').hidden=!cropMode;
  $('ctxHint').hidden=!!sel;
  $('cCrop').hidden=!(p&&sel.m);
  $('cPlay').hidden=!(p&&sel.m&&sel.m.type==='video');
  $('cRep').hidden=!p;$('cEdit').hidden=!t;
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
  $('selOnly').hidden=!p;$('selBtns').hidden=!p;$('useDef').hidden=!p;
  $('bw').value=T.bw;$('bwV').textContent=Math.round(T.bw);$('rad').value=T.r;$('radV').textContent=Math.round(T.r);
  if(p){$('zoom').value=sel.cz;$('zoomV').textContent=sel.cz.toFixed(1)+'×';$('soundL').hidden=!(sel.m&&sel.m.type==='video');if(sel.m)$('sound').checked=!sel.m.mute}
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
  $('prev').hidden=i<=0;$('next').hidden=i>=N-1;
  $('undo').disabled=!hist.length;$('redo').disabled=!redo.length;
  $('title').textContent=N>1?'Slide '+(i+1)+' of '+N:'Frameroll';
  if(tool==='export')expUI();
  dirty=true;strip();schedSave();
}

/* ---------- adding media ---------- */
function refit(m){layers.forEach(L=>{if(L.m===m&&L.auto){fitFrame(L,m);delete L.auto}});dirty=true;strip()}
function fitFrame(L,m){
  const[mw,mh]=sz(m.el),a=mw&&mh?mw/mh:.8,bw=U-2*st.margin,bh=H()-2*st.margin;
  let w=bw,h=w/a;if(h>bh){h=bh;w=h*a}L.w=w;L.h=h;
}
function newSlideFor(){
  let i=-1;for(let s=act;s<N;s++){if(!layers.some(L=>L.t==='p'&&slideOf(L)===s)){i=s;break}}
  if(i<0){N++;i=N-1}return i;
}
function put(m){
  save();
  if(sel&&sel.t==='p'){Object.assign(sel,{m,cz:1,cx:0,cy:0});sync();return}
  const e=layers.find(L=>L.t==='p'&&!L.m&&slideOf(L)===act)||layers.find(L=>L.t==='p'&&!L.m);
  if(e){Object.assign(e,{m,cz:1,cx:0,cy:0});sel=e;goSlide(slideOf(e));return}
  const i=newSlideFor(),L=mkP({m,X:i*U+U/2,Y:H()/2,auto:true});fitFrame(L,m);layers.push(L);sel=L;goSlide(i);
}
function mkEl(m){
  if(m.type==='video'){const v=document.createElement('video');v.muted=true;v.loop=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.src=m.url;
    v.addEventListener('loadeddata',()=>{v.currentTime=.05;refit(m)});v.addEventListener('seeked',()=>{dirty=true;strip()});m.el=v}
  else{const im=new Image();im.onload=()=>refit(m);im.src=m.url;m.el=im}
}
$('file').onchange=e=>{
  const files=[...e.target.files];
  files.forEach(f=>{
    const m={id:++mid,blob:f,url:URL.createObjectURL(f),name:f.name,type:f.type.startsWith('video/')?'video':'image'};
    mkEl(m);idbSet('media:'+m.id,{id:m.id,name:m.name,type:m.type,blob:f});
    pool.push(m);if(files.length>1)sel=null;put(m);
  });
  e.target.value='';trayR();if(files.length){say(files.length+(files.length>1?' items added':' item added'));if(!wide()&&tool==='add')openTool('add')}
};

/* ---------- storage (auto-save) ---------- */
const idb=new Promise((res,rej)=>{const r=indexedDB.open('frameroll',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const idbOp=(mode,fn)=>idb.then(db=>new Promise((res,rej)=>{const tx=db.transaction('kv',mode),q=fn(tx.objectStore('kv'));tx.oncomplete=()=>res(q&&q.result);tx.onerror=()=>rej(tx.error)}));
const idbSet=(k,v)=>idbOp('readwrite',s=>s.put(v,k)).catch(()=>{});
const idbGet=k=>idbOp('readonly',s=>s.get(k)).catch(()=>undefined);
let saveT=0;
const projData=()=>({N,act,st,D,ex,layers:layers.map(L=>({...L,m:L.m?L.m.id:null})),mutes:Object.fromEntries(pool.map(m=>[m.id,!!m.mute]))});
function schedSave(){if(!ready)return;clearTimeout(saveT);saveT=setTimeout(()=>idbSet('proj',projData()),700)}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&ready){clearTimeout(saveT);idbSet('proj',projData())}});
async function restoreProj(){
  try{
    const p=await idbGet('proj');if(!p||!p.layers)return;
    const keys=await idbOp('readonly',s=>s.getAllKeys());
    for(const k of keys.filter(k=>String(k).startsWith('media:'))){const r=await idbGet(k);
      if(r&&r.blob){const m={...r,url:URL.createObjectURL(r.blob),mute:!!(p.mutes&&p.mutes[r.id])};mid=Math.max(mid,r.id);mkEl(m);pool.push(m)}}
    N=p.N;act=p.act;Object.assign(st,p.st);Object.assign(D,p.D);Object.assign(ex,p.ex);
    layers=p.layers.map(L=>({fx:0,fy:0,...L,m:L.m?(pool.find(m=>m.id===L.m)||null):null}));
    trayR();if(layers.length)say('Restored your last project');
  }catch(e){}
}
let npArm=0;
$('newProj').onclick=async()=>{
  const b=$('newProj');
  if(!npArm){npArm=1;b.textContent='Tap again to erase everything';setTimeout(()=>{npArm=0;b.textContent='Start a new project'},4000);return}
  npArm=0;b.textContent='Start a new project';
  try{const db=await idb;await new Promise(r=>{const tx=db.transaction('kv','readwrite');tx.objectStore('kv').clear();tx.oncomplete=r;tx.onerror=r})}catch(e){}
  pool.forEach(m=>URL.revokeObjectURL(m.url));pool=[];layers=[];N=1;act=0;sel=null;cropMode=false;hist=[];redo=[];pending=null;trayR();fitSlide(0);sync();say('New project');
};

/* ---------- pointer interaction ---------- */
const P=new Map();let drag=null,pinch=null,lp=0,didPinch=false;
const toXY=(px,py)=>{const b=cv.getBoundingClientRect();return{x:view.x+(px-b.left)/view.z,y:view.y+(py-b.top)/view.z,k:1/view.z}};
const toL=e=>toXY(e.clientX,e.clientY);
const topHit=(x,y,not)=>{for(let i=layers.length-1;i>=0;i--)if(layers[i]!==not&&hit(layers[i],x,y))return layers[i];return null};
function inImage(L,x,y){const r=mrect(L);if(!r)return false;const p=loc(L,x,y),sx=L.fx?-1:1,sy=L.fy?-1:1;
  return Math.abs(p.x-sx*L.cx*r.mx)<=r.dw/2&&Math.abs(p.y-sy*L.cy*r.my)<=r.dh/2}
// keep the photo exactly where it is while the crop frame changes size
function anchorOf(L){const r=mrect(L);return r?{ax:L.cx*r.mx,ay:L.cy*r.my,kabs:r.dw/sz(L.m.el)[0]}:null}
function applyAnchor(L,a){
  if(!a)return;const[mw,mh]=sz(L.m.el),iw=L.w-2*L.bw,ih=L.h-2*L.bw;if(iw<=0||ih<=0)return;
  L.cz=cl(a.kabs/Math.max(iw/mw,ih/mh),1,6);const r=mrect(L);
  L.cx=r.mx>1?cl(a.ax/r.mx,-1,1):0;L.cy=r.my>1?cl(a.ay/r.my,-1,1):0;
}
function startPinch(){
  const[a,b]=[...P.values()];clearTimeout(lp);lift=null;drag=null;didPinch=true;
  const mid2=toXY((a.x+b.x)/2,(a.y+b.y)/2),pa=toXY(a.x,a.y),pb=toXY(b.x,b.y),d=Math.hypot(a.x-b.x,a.y-b.y),an=Math.atan2(b.y-a.y,b.x-a.x);
  const both=L=>L&&hit(L,pa.x,pa.y,40*K())&&hit(L,pb.x,pb.y,40*K());
  if(sel&&cropMode&&sel.t==='p'&&sel.m&&both(sel)){save();pinch={k:'crop',d,cz:sel.cz}}
  else if(sel&&!cropMode&&both(sel)){save();pinch={k:'layer',d,a:an,w:sel.w,h:sel.h,rot:sel.rot,size:sel.size}}
  else pinch={k:'view',d,z:view.z,px:mid2.x,py:mid2.y};
}
cv.onpointerdown=e=>{
  try{cv.setPointerCapture(e.pointerId)}catch(_){}P.set(e.pointerId,{x:e.clientX,y:e.clientY});
  clearTimeout(lp);
  if(P.size===2){startPinch();return}
  if(P.size>2)return;
  didPinch=false;
  const l=toL(e);
  if(sel){const h=hitH(sel,l.x,l.y);
    if(h){drag={h,L:sel,w0:sel.w,h0:sel.h,s0:sel.size,sv:false,anc:cropMode&&sel.t==='p'?anchorOf(sel):null};return}}
  if(cropMode&&sel&&sel.t==='p'&&sel.m){
    drag={crop:1,L:sel,sx:l.x,sy:l.y,cx:e.clientX,cy:e.clientY,c0x:sel.cx,c0y:sel.cy,moved:false,sv:false};return}
  const L=topHit(l.x,l.y);
  if(L){
    if(L!==sel)cropMode=false;
    sel=L;act=slideOf(L);
    drag={mv:1,L,sx:l.x,sy:l.y,X0:L.X,Y0:L.Y,cx:e.clientX,cy:e.clientY,moved:false,sv:false};
    if(L.t==='p')lp=setTimeout(()=>{if(drag&&!drag.moved&&P.size===1){lift={L,x:l.x,y:l.y,tgt:null};drag=null;navigator.vibrate&&navigator.vibrate(25);say('Drop on another photo to swap');dirty=true}},450);
  }else{
    sel=null;cropMode=false;
    if(l.x>=0&&l.x<N*U)act=cl(Math.floor(l.x/U),0,N-1);
    drag={pan:1,vx:view.x,vy:view.y,cx:e.clientX,cy:e.clientY,moved:false};
  }
  sync();
};
function snapMove(L,nx,ny,k){
  guides=[];if(!st.snap||L.rot)return[nx,ny];
  const T=st.snap*4*k,xc=[],xe=[];
  for(let j=0;j<=N;j++){xe.push(j*U);if(j<N)xc.push(j*U+U/2)}
  const pick=(pairs,ax)=>{let best=null;
    for(const[v,list]of pairs)for(const t of list){const d=t-v;if(Math.abs(d)<T&&(!best||Math.abs(d)<Math.abs(best.d)))best={d,t}}
    if(best)guides.push(ax==='x'?{x:best.t}:{y:best.t});return best?best.d:0};
  const dx=pick([[nx,xc],[nx-L.w/2,xe],[nx+L.w/2,xe]],'x'),dy=pick([[ny,[H()/2]],[ny-L.h/2,[0]],[ny+L.h/2,[H()]]],'y');
  return[nx+dx,ny+dy];
}
cv.onpointermove=e=>{
  const p=P.get(e.pointerId);if(!p)return;
  if(P.size===2&&pinch){
    P.set(e.pointerId,{x:e.clientX,y:e.clientY});const[a,b]=[...P.values()],d=Math.hypot(a.x-b.x,a.y-b.y),r=d/pinch.d,an=Math.atan2(b.y-a.y,b.x-a.x);
    if(pinch.k==='crop'&&sel)sel.cz=cl(pinch.cz*r,1,6);
    else if(pinch.k==='layer'&&sel){
      if(sel.t==='t'){sel.size=cl(pinch.size*r,20,400);sel.rot=pinch.rot+an-pinch.a}
      else{sel.w=Math.max(60,pinch.w*r);sel.h=Math.max(60,pinch.h*r);sel.rot=pinch.rot+an-pinch.a}}
    else if(pinch.k==='view'){
      const rc=cv.getBoundingClientRect(),mx=(a.x+b.x)/2-rc.left,my=(a.y+b.y)/2-rc.top;
      view.z=cl(pinch.z*r,zMin(),ZMAX);view.x=pinch.px-mx/view.z;view.y=pinch.py-my/view.z;view.auto=false;clampView()}
    dirty=true;return}
  const l=toL(e);
  if(lift){lift.x=l.x;lift.y=l.y;lift.tgt=topHit(l.x,l.y,lift.L);if(lift.tgt&&lift.tgt.t!=='p')lift.tgt=null;dirty=true;return}
  if(!drag)return;
  if(drag.h){
    const L=drag.L,q=loc(L,l.x,l.y),lx=q.x,ly=q.y;
    if(!drag.sv){save();drag.sv=true}
    if(drag.h==='r')L.w=Math.max(60,2*lx);
    else if(drag.h==='b')L.h=Math.max(60,2*ly);
    else if(drag.h==='br'){const a=drag.w0/2,b=drag.h0/2,r=Math.max(.1,(lx*a+ly*b)/(a*a+b*b));
      if(L.t==='t')L.size=cl(drag.s0*r,20,400);else{L.w=drag.w0*r;L.h=drag.h0*r}}
    else if(drag.h==='rot'){let r=Math.atan2(l.y-L.Y,l.x-L.X)+Math.PI/2;const qq=Math.PI/2,n=Math.round(r/qq)*qq;if(st.snap&&Math.abs(r-n)<.03)r=n;L.rot=r}
    if(drag.anc&&drag.h!=='rot')applyAnchor(L,drag.anc);
    dirty=true;return;
  }
  if(!drag.moved&&Math.hypot(e.clientX-drag.cx,e.clientY-drag.cy)>8){drag.moved=true;clearTimeout(lp)}
  if(!drag.moved)return;
  if(drag.pan){view.x=drag.vx-(e.clientX-drag.cx)/view.z;view.y=drag.vy-(e.clientY-drag.cy)/view.z;view.auto=false;clampView();dirty=true;return}
  const L=drag.L;if(!drag.sv){save();drag.sv=true}
  if(drag.crop){
    const r=mrect(L);if(r){const dx=l.x-drag.sx,dy=l.y-drag.sy,c=Math.cos(L.rot),s=Math.sin(L.rot),ldx=(dx*c+dy*s)*(L.fx?-1:1),ldy=(-dx*s+dy*c)*(L.fy?-1:1);
      if(r.mx>1)L.cx=drag.c0x+ldx/r.mx;if(r.my>1)L.cy=drag.c0y+ldy/r.my}
  }else{
    const[nx,ny]=snapMove(L,drag.X0+l.x-drag.sx,drag.Y0+l.y-drag.sy,l.k);L.X=nx;L.Y=ny;
  }
  dirty=true;
};
function endPtr(e){
  clearTimeout(lp);
  if(lift){
    const{L,tgt}=lift;lift=null;
    if(tgt){save();for(const k of['m','cz','cx','cy']){const t=L[k];L[k]=tgt[k];tgt[k]=t}say('Swapped')}else say('');
    P.delete(e.pointerId);sync();return;
  }
  const d=drag,tap=d&&!d.moved&&d.mv&&P.size===1;
  P.delete(e.pointerId);
  if(P.size<2)pinch=null;
  if(!P.size){
    drag=null;guides=[];
    if(d&&d.crop&&!d.moved&&!inImage(d.L,d.sx,d.sy))cropMode=false;   // tap outside the photo leaves crop mode
    if(d&&d.L&&d.mv&&layers.includes(d.L))act=slideOf(d.L);
    if((d&&d.pan&&d.moved)||didPinch){actFromView();didPinch=false}
    if(tap&&d.L.t==='p'&&!d.L.m&&tool!=='add')openTool('add');else sync();
  }
}
cv.onpointerup=endPtr;cv.onpointercancel=endPtr;
let wT=0;
cv.addEventListener('wheel',e=>{
  e.preventDefault();
  if(cropMode&&sel&&sel.t==='p'){sel.cz=cl(sel.cz*Math.exp(-e.deltaY*(e.ctrlKey?.01:.0015)),1,6);dirty=true;clearTimeout(wT);wT=setTimeout(sync,200);return}
  const rc=cv.getBoundingClientRect();
  zoomAt(Math.exp(-e.deltaY*(e.ctrlKey?.01:.0015)),e.clientX-rc.left,e.clientY-rc.top);
  clearTimeout(wT);wT=setTimeout(()=>{actFromView();sync()},200);
},{passive:false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('keydown',e=>{
  if(/INPUT|SELECT|TEXTAREA/.test((e.target||{}).tagName||''))return;
  if(e.key==='Escape'){if(cropMode)cropMode=false;else sel=null;sync()}
  else if((e.key==='Delete'||e.key==='Backspace')&&sel){e.preventDefault();$('del').onclick()}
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
$('cRep').onclick=()=>{if(tool!=='add')openTool('add');say('Tap a photo below to replace this one')};
$('cEdit').onclick=()=>{if(tool!=='text')openTool('text');setTimeout(()=>$('tin').focus(),60)};
$('cPos').onclick=()=>{if(tool!=='position')openTool('position')};
$('dup').onclick=()=>{if(!sel)return;save();const c={...sel,X:sel.X+50,Y:sel.Y+50};layers.push(c);sel=c;sync()};
$('del').onclick=()=>{if(!sel)return;save();layers=layers.filter(L=>L!==sel);sel=null;sync()};
function togglePlay(){
  const v=vidsIn(view.x,cv.clientWidth/view.z);if(!v.length)return;
  const play=v.every(m=>m.el.paused);
  v.forEach(m=>{if(play){route(m);m.el.loop=true;m.el.play()}else m.el.pause()});
  $('cPlay').querySelector('.lb').textContent=play?'Pause':'Play';
}
$('cPlay').onclick=togglePlay;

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
['zoom','bw','rad'].forEach(id=>{$(id).onchange=()=>{strip();schedSave()};$(id).addEventListener('pointerdown',()=>save())});
$('useDef').onclick=()=>{if(!sel||sel.t!=='p')return;D.bw=sel.bw;D.bc=sel.bc;D.r=sel.r;say('New photos will use this style');schedSave()};
$('allStyle').onclick=()=>{const T=stT();save();layers.forEach(L=>{if(L.t==='p'){L.bw=T.bw;L.bc=T.bc;L.r=T.r}});sync();say('Applied to all photos')};
$('resetCrop').onclick=()=>{if(sel&&sel.t==='p'){save();sel.cz=1;sel.cx=0;sel.cy=0;sync()}};
$('clear').onclick=()=>{if(sel&&sel.t==='p'){save();sel.m=null;sync()}};
$('sound').onchange=e=>{if(sel&&sel.m){sel.m.mute=!e.target.checked;if(sel.m.gain)sel.m.gain.gain.value=sel.m.mute?0:1;schedSave()}};
const COLORS=['#ffffff','#f3ead8','#111111','#e8c4c4','#c9d8f0'];
function swatches(id,label,get,set){
  const sw=$(id),ci=document.createElement('input');
  COLORS.forEach(c=>{const b=document.createElement('button');b.style.background=c;b.setAttribute('aria-label',label+' '+c);b.onclick=()=>{set(c);ci.value=c;sync()};sw.appendChild(b)});
  ci.type='color';ci.value=get();ci.setAttribute('aria-label','Custom '+label.toLowerCase());ci.oninput=()=>{set(ci.value,true)};ci.onchange=()=>{sync()};sw.appendChild(ci);
}
swatches('bsw','Border color',()=>'#ffffff',(c,live)=>{if(!live)save();stT().bc=c;dirty=true});
swatches('sw','Background',()=>st.bg,(c,live)=>{if(!live)save();st.bg=c;dirty=true});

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
function applyLayout(rows){
  const i=curSlide(),S=slots(i,rows);
  const on=layers.filter(L=>L.t==='p'&&slideOf(L)===i&&L.w<U*1.3);
  save();
  on.sort((a,b)=>(a.si??99)-(b.si??99)||Math.round(a.Y/150)-Math.round(b.Y/150)||a.X-b.X);
  const order=on.filter(L=>L.m).concat(on.filter(L=>!L.m));
  S.forEach((s,j)=>{let L=order[j];if(!L){L=mkP();layers.push(L)}Object.assign(L,s,{rot:0,cz:1,cx:0,cy:0,si:j})});
  let gone=0;order.slice(S.length).forEach(L=>{if(L.m)gone++;layers.splice(layers.indexOf(L),1)});
  sel=null;cropMode=false;
  say(gone?gone+(gone>1?' photos don’t fit and were taken off the slide. They’re still in the Add tray.':' photo doesn’t fit and was taken off the slide. It’s still in the Add tray.'):'Layout applied');
  sync();
}
$('margin').oninput=e=>{st.margin=+e.target.value;$('marginV').textContent=st.margin};
$('gap').oninput=e=>{st.gap=+e.target.value;$('gapV').textContent=st.gap};
function seg(id,list,get,set){const b=$(id);b._get=get;list.forEach(([v,l])=>{const x=document.createElement('button');x.textContent=l;x.dataset.v=v;x.onclick=()=>{set(v);sync()};b.appendChild(x)});return b}
seg('pano',[['2','2 slides'],['3','3 slides'],['4','4 slides']],()=>'',v=>{
  if(!sel||sel.t!=='p'){say('Select a photo first');return}
  save();const k=+v,i=curSlide();while(N<i+k)N++;
  Object.assign(sel,{w:k*U-2*st.margin,h:H()-2*st.margin,X:i*U+k*U/2,Y:H()/2,rot:0,cx:0,cy:0});
  fitRect(i*U,0,k*U,H())});
$('delS').onclick=()=>{
  save();const i=curSlide();
  layers=layers.filter(L=>slideOf(L)!==i);
  layers.forEach(L=>{if(L.X>=(i+1)*U)L.X-=U});
  N=Math.max(1,N-1);sel=null;goSlide(cl(i,0,N-1));
};
function moveS(d){const i=curSlide(),j=i+d;if(j<0||j>=N)return;save();
  layers.forEach(L=>{const s=slideOf(L);if(s===i)L.X+=d*U;else if(s===j)L.X-=d*U});sel=null;goSlide(j)}
$('mvL').onclick=()=>moveS(-1);$('mvR').onclick=()=>moveS(1);

/* ---------- text sheet ---------- */
const onSel=f=>{if(sel){f(sel);dirty=true}};
$('addT').onclick=()=>{save();const i=curSlide(),L={t:'t',s:'Your text',f:'sans',X:i*U+U/2,Y:H()/2,w:300,h:150,rot:0,fx:0,fy:0,size:Math.round(U/9),color:'#111111'};layers.push(L);sel=L;sync();$('tin').focus();$('tin').select()};
$('tin').oninput=e=>onSel(L=>{L.s=e.target.value});
$('tin').onchange=()=>strip();
$('tsize').oninput=e=>onSel(L=>{L.size=+e.target.value;$('tsizeV').textContent=L.size});
$('tcol').oninput=e=>onSel(L=>{L.color=e.target.value});
['tsize','tcol'].forEach(id=>{$(id).onchange=()=>{strip();schedSave()};$(id).addEventListener('pointerdown',()=>save())});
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
  layers.forEach(L=>{L.Y*=fy;const s=Math.min(1,fy);L.w*=s;L.h*=s;if(L.t==='t')L.size*=s;else{L.bw*=s;L.r*=s}});
  st.h=h;fitSlide(curSlide());sync();
}
let rT=0;
['ra','rb'].forEach(id=>{$(id).oninput=()=>{clearTimeout(rT);rT=setTimeout(()=>setRatio($('ra').value,$('rb').value),450)};$(id).onchange=()=>{clearTimeout(rT);setRatio($('ra').value,$('rb').value)}});
$('rSwap').onclick=()=>setRatio(st.rb,st.ra);
$('grad').onchange=e=>{save();st.grad=e.target.checked;sync()};
$('bg2').oninput=e=>{st.bg2=e.target.value;dirty=true};$('bg2').onchange=()=>sync();
seg('snap',[['0','Off'],['1','Light'],['2','Normal']],()=>st.snap,v=>{st.snap=+v});

/* ---------- video and sound ---------- */
function route(m){
  if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();
  if(!m.src){m.src=ac.createMediaElementSource(m.el);m.gain=ac.createGain();m.gain.gain.value=m.mute?0:1;m.src.connect(m.gain);m.gain.connect(ac.destination)}
  m.el.muted=false;ac.resume&&ac.resume();
}

/* ---------- export ---------- */
seg('xf',[['car','Carousel'],['long','Long image'],['vid','Scroll video']],()=>ex.fmt,v=>{ex.fmt=v;pending=null});
seg('xs',[['one','This slide'],['all','All slides']],()=>ex.scope,v=>{ex.scope=v;pending=null});
seg('xt',[['png','PNG'],['jpg','JPG']],()=>ex.type,v=>{ex.type=v;pending=null});
seg('xq',[['1','Standard'],['2','Sharp 2×']],()=>ex.q,v=>{ex.q=+v;pending=null});
seg('xd',[['5','5 s'],['8','8 s'],['12','12 s'],['20','20 s']],()=>ex.dur,v=>{ex.dur=+v;pending=null});
['xf','xs','xt','xq','xd'].forEach(id=>{const b=$(id);const g=b._get;b._get=()=>String(g())});
$('xsnd').onchange=e=>{ex.snd=e.target.checked};
const vmime=()=>typeof MediaRecorder==='undefined'?null:['video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));
const exList=()=>ex.scope==='all'?[...Array(N).keys()]:[curSlide()];
function qScale(w,h){return Math.min(ex.q,16000/w,100e6/(w*h))}
function expUI(){
  const car=ex.fmt==='car',lg=ex.fmt==='long',vd=ex.fmt==='vid';
  $('xScope').hidden=!car;$('xImg').hidden=vd;$('xVid').hidden=!vd;
  $('xs').children[1].textContent='All slides ('+N+')';
  const t=ex.type.toUpperCase(),vx=(vmime()||'').includes('mp4')?'MP4':'WebM';
  let s='';
  if(car){const l=exList(),nv=l.filter(i=>vidsIn(i*U,U).length).length,q=ex.q;
    s='Saves '+l.length+(l.length>1?' files':' file')+', each '+Math.round(U*q)+' × '+Math.round(H()*q)+' px '+t+'.'+(nv?' '+nv+(nv>1?' slides contain':' slide contains')+' video and will save as '+vx+' instead (recorded in real time, 1080 px wide).':'')}
  else if(lg){const q=qScale(N*U,H());s='Saves 1 image: all '+N+' slides joined, '+Math.round(N*U*q)+' × '+Math.round(H()*q)+' px '+t+'. Videos appear as still frames.'}
  else{s=N<2?'Add a second slide first. The video scrolls across your slides.':'Saves 1 '+vx+' video, '+U+' × '+H()+' px: the view slides across all '+N+' slides over '+ex.dur+' seconds, like SCRL’s panoramic video. It records in real time.'}
  $('xsum').textContent=s;$('doExp').disabled=busy||(vd&&N<2);$('doExp').textContent=busy?'Exporting…':'Export';
  $('xReady').hidden=!pending;if(pending)$('xReadyTxt').textContent='Ready: '+pending.length+(pending.length>1?' files':' file')+'. Tap below to save '+(pending.length>1?'them':'it')+'.';
  $('xsnd').parentElement.hidden=!(layers.some(L=>L.m&&L.m.type==='video')&&!lg);
}
const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.round(h);return c};
const seek0=v=>new Promise(r=>{if(v.currentTime<.001)return r();v.addEventListener('seeked',()=>r(),{once:true});v.currentTime=0});
const toBlob=(c,type)=>new Promise(r=>type==='jpg'?c.toBlob(r,'image/jpeg',.95):c.toBlob(r,'image/png'));
async function recVideo(W,Hh,vids,loop,frame,done){
  const mime=vmime();if(!mime)throw new Error('Video export isn’t supported in this browser.');
  const c=mkc(W,Hh),ctx=c.getContext('2d'),audio=ex.snd&&vids.length>0;
  vids.forEach(m=>{route(m);m.el.pause();m.el.loop=loop;m.gain.disconnect()});
  let dest=null;if(audio){dest=ac.createMediaStreamDestination();vids.forEach(m=>m.gain.connect(dest))}
  const stream=c.captureStream(30);if(dest)dest.stream.getAudioTracks().forEach(t=>stream.addTrack(t));
  const rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:8e6}),chunks=[];
  rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};const stopped=new Promise(r=>rec.onstop=r);
  try{
    await Promise.all(vids.map(m=>seek0(m.el)));frame(ctx,0);rec.start();
    await Promise.all(vids.map(m=>m.el.play()));const t0=performance.now();
    await new Promise(res=>{const f=()=>{const t=(performance.now()-t0)/1000;frame(ctx,t);if(done(t)||t>180)res();else requestAnimationFrame(f)};f()});
    await sleep(200);rec.stop();await stopped;
  }finally{vids.forEach(m=>{m.gain.disconnect();m.gain.connect(ac.destination);m.el.loop=true;m.el.currentTime=.05})}
  return{blob:new Blob(chunks,{type:mime.split(';')[0]}),ext:mime.includes('mp4')?'mp4':'webm'};
}
async function renderSlide(i){
  const vids=vidsIn(i*U,U);
  if(!vids.length){const q=ex.q,c=mkc(U*q,H()*q);draw(c.getContext('2d'),i*U,q,false);return{blob:await toBlob(c,ex.type),ext:ex.type}}
  return recVideo(U,H(),vids,false,(ctx)=>draw(ctx,i*U,1,false),()=>vids.every(m=>m.el.ended));
}
async function renderLong(){
  const q=qScale(N*U,H()),c=mkc(N*U*q,H()*q);draw(c.getContext('2d'),0,q,false);
  return{blob:await toBlob(c,ex.type),ext:ex.type};
}
async function renderScroll(){
  const D2=ex.dur,vids=vidsIn(0,N*U),span=(N-1)*U;
  return recVideo(U,H(),vids,true,(ctx,t)=>{
    const p=cl((t-.5)/(D2-1),0,1),e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;draw(ctx,e*span,1,false)},t=>t>=D2);
}
$('doExp').onclick=async()=>{
  if(busy)return;
  busy=true;pending=null;const keep=sel,keepCrop=cropMode;sel=null;cropMode=false;lift=null;sync();
  const files=[];
  try{
    if(ex.fmt==='car'){const l=exList();
      for(let n=0;n<l.length;n++){const i=l[n];
        say('Preparing '+(n+1)+' of '+l.length+(vidsIn(i*U,U).length?' (video records in real time)':'')+'…',true);
        const{blob,ext}=await renderSlide(i);files.push({name:'slide-'+String(i+1).padStart(2,'0')+'.'+ext,blob})}}
    else if(ex.fmt==='long'){say('Preparing image…',true);const{blob,ext}=await renderLong();files.push({name:'carousel-long.'+ext,blob})}
    else{say('Recording scroll video for '+ex.dur+' seconds. Keep this screen open…',true);const{blob,ext}=await renderScroll();files.push({name:'carousel-scroll.'+ext,blob})}
    pending=files;say('Ready. Tap Save to Photos.');
  }catch(e){say((e&&e.message)||'Couldn’t export')}
  busy=false;sel=keep;cropMode=keepCrop;sync();
};
async function shareFiles(){
  if(!pending)return;
  const fs=pending.map(f=>new File([f.blob],f.name,{type:f.blob.type}));
  try{
    if(navigator.canShare&&navigator.canShare({files:fs})){await navigator.share({files:fs});say('Done');return}
  }catch(e){if(e&&e.name==='AbortError'){say('');return}}
  say('Sharing isn’t available here. Downloading instead.');dlFiles();
}
function dlFiles(){
  (pending||[]).forEach((f,i)=>setTimeout(()=>{const a=document.createElement('a');a.href=URL.createObjectURL(f.blob);a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)},i*400));
}
$('doShare').onclick=shareFiles;$('doDl').onclick=dlFiles;

/* ---------- start ---------- */
matchMedia('(min-width:700px)').addEventListener('change',()=>{if(wide()&&!tool)openTool('add');else sync()});
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
restoreProj().then(()=>{ready=true;resizeCv();if(wide()||!layers.length)openTool('add');else sync();fitSlide(act);tick()});
