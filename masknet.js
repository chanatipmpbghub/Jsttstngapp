/* The smart selections of masks: Subject, Sky and Object. Four small networks (files masknet-*.bin, see tests/build/masknet.py; Object has one for a tap or a thin line and one, paint, for what was painted over) run on the main processor of this device, in one worker; no picture leaves it.
   MaskNet.run(kind, source, w, h, tap, r, rect) gives {w, h, a, found}: for every point of a small picture (w x h) how sure it is, 0..255, or null when it didn't work; MaskNet.why then says why.
   kind: 'subject' (what stands out), 'sky', 'object' (what is at the tap). tap: list of points [x, y] (0..1 of the photo) that were touched, r: how wide they were painted (radius, part of the longer side), rect: instead of points a rectangle [x, y, w, h] around the thing.
   'subject' also gives each: a list of {w, h, a}, one for every person or thing that stands out. */
const MaskNet=typeof document==='undefined'?null:(()=>{
  let w=null,job=null,line=Promise.resolve(),nap=0,n=0;const api={run,why:''},files={},size={subject:320,object:512,paint:512,sky:513};
  const get=u=>files[u]=files[u]||fetch(u).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return r.arrayBuffer()}).catch(e=>{delete files[u];throw e});
  const end=(k,v)=>{const j=job;job=null;if(j){clearTimeout(j.z);j[k](v)}},quit=()=>{if(w)w.terminate();w=null};
  function hire(){w=new Worker('masknet.js');w.has=new Set();w.onmessage=e=>e.data.err?end('no',new Error(e.data.err)):end('yes',e.data);w.onerror=e=>{e.preventDefault&&e.preventDefault();end('no',new Error(e.message||'worker'))}}
  const ask=(m,t)=>new Promise((yes,no)=>{job={yes,no,z:setTimeout(()=>end('no',new Error('too slow')),60000)};w.postMessage(m,t)});
  // one look of a network at a part of the photo, box [x, y, w, h] in 0..1. Every network gets a square, as it learned it
  let hand=false;   // true: the thing was painted over by hand, so the network for that is asked
  async function look(kind,src,sw,sh,box=[0,0,1,1],tap,gone){
    if(hand&&kind==='object')kind='paint';
    if(!w)hire();if(!w.has.has(kind)){const[net,wasm]=await Promise.all([get('masknet-'+kind+'.bin'),get('masknet.wasm')]);await ask({kind,net,wasm});w.has.add(kind)}
    const S=size[kind],c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';
    let q=src,[X,Y,W,H]=[box[0]*sw,box[1]*sh,box[2]*sw,box[3]*sh];   // a much larger photo first gets halved: Safari skips points otherwise
    for(let k=0;W>2*S&&H>2*S&&k<6;k++){const h=document.createElement('canvas');h.width=Math.round(W/2);h.height=Math.round(H/2);const g=h.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(q,X,Y,W,H,0,0,h.width,h.height);if(q!==src)q.width=0;q=h;X=Y=0;W=h.width;H=h.height}
    x.drawImage(q,X,Y,W,H,0,0,S,S);if(q!==src)q.width=0;if(gone)wipe(x,S,gone);const b=x.getImageData(0,0,S,S).data.buffer;c.width=0;
    return ask({kind,b,w:S,h:S,once:!!gone,tap:tap&&tap.map(p=>p&&[(p[0]-box[0])/box[2],(p[1]-box[1])/box[3]])},[b]);
  }
  // takes what was found already out of the picture: the hole is filled with the soft colors around it, so the network sees what else stands out. gone: a map of the whole photo
  function wipe(x,S,m){
    const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]},[c,g]=mk(m.w,m.h),i=g.createImageData(m.w,m.h);for(let k=0;k<m.a.length;k++)i.data[4*k+3]=m.a[k]>60?255:0;g.putImageData(i,0,0);
    const[p,y]=mk(S,S),e=S*.012;y.drawImage(x.canvas,0,0);y.globalCompositeOperation='destination-out';for(const[u,v]of[[0,0],[e,0],[-e,0],[0,e],[0,-e],[e,e],[-e,-e],[e,-e],[-e,e]])y.drawImage(c,u,v,S,S);
    x.clearRect(0,0,S,S);x.imageSmoothingQuality='high';for(let n=4;n<S;n*=2){const[t,z]=mk(n,n);z.imageSmoothingQuality='high';z.drawImage(p,0,0,n,n);x.drawImage(t,0,0,S,S);t.width=0}x.drawImage(p,0,0);p.width=c.width=0;
  }
  const at=(m,x,y)=>{const u=Math.min(m.w-1,Math.max(0,x*m.w-.5)),v=Math.min(m.h-1,Math.max(0,y*m.h-.5)),i=Math.min(m.w-2,u|0),j=Math.min(m.h-2,v|0),e=u-i,f=v-j,k=j*m.w+i,a=m.a;return(a[k]*(1-e)+a[k+1]*e)*(1-f)+(a[k+m.w]*(1-e)+a[k+m.w+1]*e)*f};
  function paper(sw,sh,l=640){const k=l/Math.max(sw,sh);return{w:Math.max(2,Math.round(sw*k)),h:Math.max(2,Math.round(sh*k))}}
  // towards the sides of a closer look the selection fades out, unless the photo itself ends there
  const ease=t=>t>=1?1:t*t*(3-2*t),rim=(b,u,v,e)=>ease(Math.min(b[0]>0?u/e:1,b[0]+b[2]<.999?(1-u)/e:1,b[1]>0?v/e:1,b[1]+b[3]<.999?(1-v)/e:1));
  const FINE=1600,lay=(q,m,b=[0,0,1,1],e=.16)=>{const a=new Uint8Array(q.w*q.h);for(let y=0,i=0;y<q.h;y++)for(let x=0;x<q.w;x++,i++){const u=((x+.5)/q.w-b[0])/b[2],v=((y+.5)/q.h-b[1])/b[3];if(u>=0&&v>=0&&u<=1&&v<=1)a[i]=at(m,u,v)*rim(b,u,v,e)}return{...q,a}},area=m=>{let n=0;for(const v of m.a)n+=v>127;return n/m.a.length};
  // how much of the sides of a closer look (not where the photo ends) is selected: then the thing goes on outside
  const cut=(m,b)=>{let n=0,s=0;const f=(i,on)=>{if(on){n++;s+=m.a[i]>127}};for(let i=0;i<m.w;i++){f(i,b[1]>0);f((m.h-1)*m.w+i,b[1]+b[3]<.999)}for(let i=0;i<m.h;i++){f(i*m.w,b[0]>0);f(i*m.w+m.w-1,b[0]+b[2]<.999)}return s/Math.max(1,n)};
  // separate things in a map: for each the box, the size and its innermost point
  function things(m){
    const{w,h,a}=m,id=new Int32Array(w*h),R=[],st=[],far=new Float32Array(w*h);
    for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++)far[i]=a[i]>127?Math.min(x&&y?Math.min(far[i-1],far[i-w]):0,1e9)+1:0;
    for(let y=h-1,i=w*h-1;y>=0;y--)for(let x=w-1;x>=0;x--,i--)if(far[i])far[i]=Math.min(far[i],(x<w-1&&y<h-1?Math.min(far[i+1],far[i+w]):0)+1);
    for(let i=0;i<w*h;i++){if(a[i]<128||id[i])continue;const t={x0:w,y0:h,x1:0,y1:0,n:0,far:0,id:R.length+1};id[i]=t.id;st.push(i);while(st.length){const j=st.pop(),x=j%w,y=(j-x)/w;t.n++;t.x0=Math.min(t.x0,x);t.x1=Math.max(t.x1,x);t.y0=Math.min(t.y0,y);t.y1=Math.max(t.y1,y);if(far[j]>t.far){t.far=far[j];t.p=[(x+.5)/w,(y+.5)/h]}
      if(x&&a[j-1]>127&&!id[j-1]){id[j-1]=t.id;st.push(j-1)}if(x<w-1&&a[j+1]>127&&!id[j+1]){id[j+1]=t.id;st.push(j+1)}if(y&&a[j-w]>127&&!id[j-w]){id[j-w]=t.id;st.push(j-w)}if(y<h-1&&a[j+w]>127&&!id[j+w]){id[j+w]=t.id;st.push(j+w)}}R.push(t)}
    return{l:R.filter(t=>t.n>w*h*.0004).sort((p,q)=>q.n-p.n),id};
  }
  const room=(t,m,e,one=1)=>{const W=(t.x1-t.x0+one)/m.w,H=(t.y1-t.y0+one)/m.h,s=Math.max(W,H),g=Math.max(.16-s,0)/2+e*s,x=Math.max(0,t.x0/m.w-g),y=Math.max(0,t.y0/m.h-g);return[x,y,Math.min(1,(t.x1+one)/m.w+g)-x,Math.min(1,(t.y1+one)/m.h+g)-y]};
  // a look at box, and with more around it on the sides where the thing goes on
  async function wide(kind,src,sw,sh,box,tap){
    let m=null;for(let k=0;k<3;k++){
      if(box[2]*box[3]>.8)return[m,m?m.box:box];m=await look(kind,src,sw,sh,box,tap);m.box=box;let g=[0,0,0,0];const{w,h,a}=m,e=Math.round(w*.03);for(let i=0;i<h;i++){g[0]+=a[i*w+e]>127;g[1]+=a[i*w+w-1-e]>127}for(let i=0;i<w;i++){g[2]+=a[e*w+i]>127;g[3]+=a[(h-1-e)*w+i]>127}
      const[x,y,W,H]=box,X=x+W,Y=y+H;g=g.map((v,i)=>v>.02*(i<2?h:w)?.3:0);const x0=Math.max(0,x-g[0]*W),y0=Math.max(0,y-g[2]*H),n=[x0,y0,Math.min(1,X+g[1]*W)-x0,Math.min(1,Y+g[3]*H)-y0];if(n[2]-W<.01&&n[3]-H<.01)break;box=n}
    return[m,m.box];
  }
  // a closer look at one thing, with the Object network. It only counts when it is about the same thing
  async function closer(o,t,src,sw,sh,tap,like){
    const[m,box]=await wide('object',src,sw,sh,room(t,o,.22),tap);if(!m)return null;const x0=Math.floor(box[0]*o.w),x1=Math.ceil((box[0]+box[2])*o.w),y0=Math.floor(box[1]*o.h),y1=Math.ceil((box[1]+box[3])*o.h),r={x0,x1,y0,y1,a:new Uint8Array((x1-x0)*(y1-y0))};let both=0,one=0;
    for(let y=y0,i=0;y<y1;y++)for(let x=x0;x<x1;x++,i++){const X=((x+.5)/o.w-box[0])/box[2],Y=((y+.5)/o.h-box[1])/box[3],v=at(m,X,Y)*rim(box,Math.min(1,Math.max(0,X)),Math.min(1,Math.max(0,Y)),.08),u=o.a[y*o.w+x]>127&&(!t.id||o.id[y*o.w+x]===t.id);r.a[i]=v;both+=u&&v>127;one+=u||v>127}
    return both/Math.max(1,one)>like?{r,m,box}:null;
  }
  // one more look from a little closer: the mean of two answers follows the edge better than one. Beyond the sides of that look the first answer stays
  async function again(o,t,Q,src,sw,sh,tap){
    const b=room(t,Q,.1),m=await look('object',src,sw,sh,b,tap);
    for(let y=0,i=0;y<o.h;y++)for(let x=0;x<o.w;x++,i++){const u=((x+.5)/o.w-b[0])/b[2],v=((y+.5)/o.h-b[1])/b[3];if(u>0&&v>0&&u<1&&v<1){const k=rim(b,u,v,.08)/2;o.a[i]=o.a[i]*(1-k)+at(m,u,v)*k}}
  }
  // somebody in front or behind often comes along in part, and there the network is unsure. Asked for that place, it shows the other one: one that leaves out what was touched and lies mostly outside of the thing
  async function apart(o,src,sw,sh,tap){
    for(let k=0;k<2;k++){
      const n=o.a.reduce((s,v)=>s+(v>127),0),u=things({...o,a:o.a.map(v=>v>50&&v<225?255:0)}).l.sort((a,b)=>b.far-a.far)[0],t=whole(o);if(!u||!t||u.n<.01*n||u.far<.006*Math.max(o.w,o.h))return;
      const b=room(t,o,.5),y=lay(o,await look('object',src,sw,sh,b,[u.p]),b,.08);if(tap.some(p=>p&&at(y,...p)>127)||share(y.a,o.a)>.5)return;
      // only the piece around that place, and only where the other answer is the surer one
      const{w,h}=o,st=[Math.min(h-1,u.p[1]*h|0)*w+Math.min(w-1,u.p[0]*w|0)],out=new Uint8Array(w*h),go=i=>{if(!out[i]&&o.a[i]&&y.a[i]>127&&y.a[i]>o.a[i]+8){out[i]=1;st.push(i)}};let c=0;while(st.length){const i=st.pop(),x=i%w;c++;if(x)go(i-1);if(x<w-1)go(i+1);if(i>=w)go(i-w);if(i<w*h-w)go(i+w)}
      if(c>.35*n)return;for(let i=0;i<w*h;i++)if(out[i])o.a[i]=0;if(c<.01*n)return;
    }
  }
  // the last look at a thing, as fine as the network saw it: the smaller the thing, the finer the map. Pieces that have nothing to do with o (the thing, found before) are left out
  function fine(o,m,box,sw,sh){
    const k=Math.max(box[2]*sw,box[3]*sh)/Math.max(sw,sh),q=lay(paper(sw,sh,Math.round(Math.min(FINE,Math.max(640,m.w/k)))),m,box,.08),t=things(q),on=new Set();
    for(let y=0,i=0;y<q.h;y++)for(let x=0;x<q.w;x++,i++)if(t.id[i]&&o.a[((y+.5)*o.h/q.h|0)*o.w+((x+.5)*o.w/q.w|0)]>127)on.add(t.id[i]);
    for(let i=0;i<q.a.length;i++)if(t.id[i]&&!on.has(t.id[i]))q.a[i]=0;return q;
  }
  // what is inside a rectangle: the Object network asked for its middle, or for what the Subject network sees in it. The one that fills the rectangle best counts
  async function inside(o,src,sw,sh,[x,y,w,h]){
    const g=.25,x0=Math.max(0,x-w*g),y0=Math.max(0,y-h*g),box=[x0,y0,Math.min(1,x+w*(1+g))-x0,Math.min(1,y+h*(1+g))-y0];let best=null,top=0;
    const take=m=>{const q=lay(o,m,box),l=things(q).l;if(!l.length)return null;const t=l[0],I=Math.max(0,Math.min(x+w,t.x1/o.w)-Math.max(x,t.x0/o.w))*Math.max(0,Math.min(y+h,t.y1/o.h)-Math.max(y,t.y0/o.h)),f=I/(w*h+(t.x1-t.x0)*(t.y1-t.y0)/o.w/o.h-I);if(f>top){top=f;best=q}return t};
    take(await look('object',src,sw,sh,box,[[x+w*.5,y+h*.4],[x+w*.5,y+h*.6]]));if(top<.75){const t=take(await look('subject',src,sw,sh,box));if(t)take(await look('object',src,sw,sh,box,[t.p]));
      if(top<.6){const e=w*sw>h*sh;take(await look('object',src,sw,sh,box,[.2,.4,.6,.8].map(f=>e?[x+w*f,y+h/2]:[x+w/2,y+h*f])))}}   // a line along it: for one thing among many
    return best&&top>.15?best:lay(o,{w:2,h:2,a:[0,0,0,0]});   // almost nothing of the rectangle: there is no thing with clear edges in it
  }
  // the painted area: the line, as wide as the brush, and what it goes around
  function paint(Q,tap,r){
    const{w,h}=Q,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.lineCap=x.lineJoin='round';x.lineWidth=Math.max(2,2*r*Math.max(w,h));x.beginPath();if(tap.length<2)tap=[tap[0],[tap[0][0]+1e-3,tap[0][1]]];tap.forEach(p=>x.lineTo(p[0]*w,p[1]*h));x.stroke();
    const d=x.getImageData(0,0,w,h).data,a=new Uint8Array(w*h).fill(255),st=[],go=i=>{if(a[i]&&d[4*i+3]<128){a[i]=0;st.push(i)}};c.width=0;for(let i=0;i<w;i++){go(i);go(w*h-1-i)}for(let i=0;i<h;i++){go(i*w);go(i*w+w-1)}
    while(st.length){const i=st.pop(),q=i%w;if(q)go(i-1);if(q<w-1)go(i+1);if(i>=w)go(i-w);if(i<w*h-w)go(i+w)}return{w,h,a};
  }
  const along=(l,Q,f)=>{const d=l.slice(1).map((p,i)=>Math.hypot((p[0]-l[i][0])*Q.w,(p[1]-l[i][1])*Q.h));let r=f*d.reduce((a,b)=>a+b,0),i=0;while(i<d.length-1&&r>d[i])r-=d[i++];const t=Math.min(1,r/(d[i]||1)),a=l[i],b=l[i+1]||a;return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]};   // the point after the part f of a line
  const share=(a,b)=>{let n=0,s=0;for(let i=0;i<a.length;i++)if(a[i]>127){n++;s+=b[i]>127}return s/Math.max(1,n)};   // how much of a lies in b
  // how much a line winds: 1 for a straight one, 2 and more when an area was painted over or gone around. A dab that hardly moves counts as a tap
  function turns(l,Q,r){const p=l.map(q=>[q[0]*Q.w,q[1]*Q.h]),d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.ceil(p.length/60),s=p.filter((_,i)=>i%n<1||i===p.length-1);let far=1e-3;s.forEach((a,i)=>{for(let j=0;j<i;j++)far=Math.max(far,d(a,s[j]))});return far<1.6*r*Math.max(Q.w,Q.h)?1:s.slice(1).reduce((v,q,i)=>v+d(q,s[i]),0)/far}
  /* What was painted over or gone around is meant, also when it is small or only a part of something. The network paint learned that from rough strokes: it gets the whole line.
     A thin line means the whole thing it is drawn in. There, and without the file of paint, the network object is asked. That one takes every point of the line for a part of the thing, so grass under it came along (up to 7.29). It is asked for the innermost point of what was painted instead.
     When most of the answer was painted, that is the thing, and what else was painted may be a second one. Otherwise the line was drawn inside something larger: then the line is asked, without the pieces that lie beside the thing */
  // a single tap doesn't tell how large the thing is: one look at the whole photo and one from close by. The surer answer counts, and the one that doesn't go on outside of its picture
  async function touch(Q,src,sw,sh,tap){
    const L=Math.max(sw,sh),w=Math.min(1,.35*L/sw),h=Math.min(1,.35*L/sh),[x,y]=tap[0];let best=null,top=-9;
    for(const b of[[0,0,1,1],[Math.max(0,Math.min(1-w,x-w/2)),Math.max(0,Math.min(1-h,y-h/2)),w,h]]){const m=await look('object',src,sw,sh,b,tap);let n=0,s=0,hi=0,lo=0;for(const v of m.a){if(v>127){n++;s+=v}hi+=v>200;lo+=v>50}const f=n?.9*hi/lo+1.24*s/n/255-1.32*cut(m,b):-5;if(f>top){top=f;best=lay(Q,m,b)}}
    return best;
  }
  async function stroke(Q,src,sw,sh,tap,brush){
    const P=paint(Q,tap,brush),t=things(P).l[0]||{x0:0,y0:0,x1:Q.w-1,y1:Q.h-1},own=(t.x1-t.x0)*(t.y1-t.y0)/Q.w/Q.h;
    const ask=async(pts,far=[.45,1.1,2.4])=>{let o=null;if(Math.max((t.x1-t.x0)/Q.w,(t.y1-t.y0)/Q.h)>.05)for(const e of far){const box=room(t,Q,e),m=await look('object',src,sw,sh,box,pts),q=lay(Q,m,box);if(!o)o=q;const out=cut(m,box);if(out<.06){if(area(q)<14*own)o=q;break}if(box[2]*box[3]>.9)break}return o||lay(Q,await look('object',src,sw,sh,undefined,pts))};   // it goes on outside of the box: look again with more around it
    if(!t.p)return{o:await ask(tap),tap};
    // what else was painted, away from o, may be one or two more things
    const more=async(o,pts,least)=>{for(let k=0;k<2;k++){const rest={...Q,a:P.a.map((v,i)=>o.a[i]>40?0:v)},n=things(rest).l.sort((a,b)=>b.far-a.far)[0];if(!n||n.far<.45*brush*Math.max(Q.w,Q.h)||n.far<.3*t.far)break;const q=await ask([n.p]);if(share(q.a,P.a)<.8||share(q.a,o.a)>.4||area(q)<least*area(o))break;o.a=o.a.map((v,i)=>Math.max(v,q.a[i]));pts.push(null,n.p)}return pts};
    if(turns(tap,Q,brush)>1.5&&await get('masknet-paint.bin').then(()=>true,()=>false)){hand=true;const o=await ask(tap);hand=false;if(share(o.a,P.a)>.4){const pts=await more(o,[t.p],.3);hand=pts.length<2;return{o,tap:hand?tap:pts,P:paint(Q,tap,brush*1.5).a}}}
    let pts=[t.p],o=await ask(pts);
    // that point may lie beside the thing, for a wide line along its side. Then other points of the line are asked too, and the answer that fits best what was painted counts
    const fit=o=>{const i=share(o.a,P.a),c=share(P.a,o.a);return Math.max(i&&c?1/(1/i+1/c-1):0,c*c/2)};
    if(share(P.a,o.a)<(share(o.a,P.a)>.55?.3:.6))for(const f of[.5,.2,.8]){const p=along(tap,Q,f),q=await ask([p]);if(fit(q)>fit(o)){o=q;pts=[p]}if(share(P.a,o.a)>=(share(o.a,P.a)>.55?.3:.6))break}
    if(share(P.a,o.a)<.6){const q=await ask(pts,[.1]);if(fit(q)>fit(o)+.05)o=q}   // a small thing on a larger one is seen better from close by
    if(share(o.a,P.a)>.55){
      await more(o,pts,.1);
      return{o,tap:pts,P:paint(Q,tap,brush*1.5).a};
    }
    const on=share(P.a,o.a);if(on<.6&&fit(o)>.3)return{o,tap:pts,P:paint(Q,tap,brush*1.5).a};
    if(on>.6&&on<.97){pts=[];const w=Q.w;let was=false;tap.forEach((p,i)=>{const b=tap[i+1]||p,n=Math.max(1,Math.ceil(Math.hypot((b[0]-p[0])*w,(b[1]-p[1])*Q.h)/3));for(let k=0;k<n;k++){const x=p[0]+(b[0]-p[0])*k/n,y=p[1]+(b[1]-p[1])*k/n,v=o.a[Math.min(Q.h-1,y*Q.h|0)*w+Math.min(w-1,x*w|0)]>127;if(v)pts.push([x,y]);else if(was)pts.push(null);was=v}});if(!pts.some(Boolean))pts=[t.p]}else pts=tap;
    return{o:await ask(pts),tap:pts};
  }
  /* Everyone and everything that stands out, one by one: o.each is a list of maps, the clearest first, o.a all of them together. The Subject network gives one map for the whole photo. Two people side by side are one piece in it, and somebody
     behind a large face is often missing. So every piece is asked who is in its middle (Object network) and falls apart when that is only a part of it; then what was found is wiped out and the Subject network looks again */
  async function crowd(o,src,sw,sh){
    const{w,h}=o,n=w*h,big=things(o).l,all=[],ask=async(t,p)=>{const b=room(t,o,.3);return lay(o,await look('object',src,sw,sh,b,[p]),b)};
    const q=things(o),near=(a,b)=>1/(1/Math.max(1e-6,share(a,b))+1/Math.max(1e-6,share(b,a))-1);   // near: how much two maps are the same, 0..1
    for(const t of big.slice(0,5)){
      if(t.n<.04*big[0].n)continue;const id=q.id[Math.min(h-1,t.p[1]*h|0)*w+Math.min(w-1,t.p[0]*w|0)],R=new Uint8Array(n);for(let i=0;i<n;i++)if(q.id[i]===id)R[i]=255;
      let z=await ask(t,t.p),got=share(R,z.a);const L=[],own=()=>L.length>1?deal(R,L,o):[R.map((v,i)=>v?o.a[i]:0)],next=()=>things({w,h,a:R.map((v,i)=>L.some(y=>y.a[i]>60)?0:v)}).l.filter(u=>u.n>.1*t.n&&u.far>.25*t.far).sort((a,b)=>b.far-a.far)[0];
      // where it is unsure there may be somebody else: asked for that place, the answer leaves the middle of the first one out
      const u=things({w,h,a:R.map((v,i)=>v&&z.a[i]<215?255:0)}).l.sort((a,b)=>b.far-a.far)[0];
      if(u&&u.n>.03*t.n){const y=await ask(t,u.p);if(at(y,...t.p)<60&&share(y.a,R)>.75&&share(R,y.a)>.08){
        // where both answers are sure, the clearly surer one gets the place. As sure as each other: the one behind, but only what hangs together with it
        const both=new Uint8Array(n);for(let i=0;i<n;i++)if(z.a[i]>127&&y.a[i]>127){if(z.a[i]>y.a[i]+40)y.a[i]=0;else both[i]=y.a[i]>z.a[i]+40?1:2}
        const c=things({w,h,a:y.a.map(v=>v>127?255:0)}).id,home=c[Math.min(h-1,u.p[1]*h|0)*w+Math.min(w-1,u.p[0]*w|0)];for(let i=0;i<n;i++)if(both[i]){if(both[i]===2&&c[i]!==home)y.a[i]=0;else z.a[i]=0}L.push(z,y);
        const m=next();if(!m){all.push(...own());continue}z=await ask(t,m.p);got=share(R,z.a)}}
      if(!L.length&&near(z.a,R)>.72&&got>.85){all.push(z.a);continue}   // one thing, and seen closer up
      for(let k=0;k<6;k++){if(share(z.a,R)<.75||got<.1||L.some(y=>share(z.a,y.a)>.3))break;L.push(z);const m=next();if(!m)break;z=await ask(t,m.p);got=share(R,z.a)}
      all.push(...own());
    }
    o.a=new Uint8Array(n);all.forEach(a=>{for(let i=0;i<n;i++)if(a[i]>o.a[i])o.a[i]=a[i]});
    // who else
    for(let k=0;k<4&&all.length<8;k++){
      const m=lay(o,await look('subject',src,sw,sh,undefined,undefined,o)),l=things(m).l.filter(t=>{const a=(t.x1-t.x0+1)/(t.y1-t.y0+1);return t.n>Math.max(.004*n,.06*big[0].n)&&t.n<1.6*big[0].n&&a<4.5&&a>1/4.5});let on=0;   // ground and long rows in the background are no subject
      for(const t of l.slice(0,3)){const z=await ask(t,t.p),T=new Uint8Array(n),q=things(m);const id=q.id[Math.min(h-1,t.p[1]*h|0)*w+Math.min(w-1,t.p[0]*w|0)];let s=0,c=0;for(let i=0;i<n;i++)if(q.id[i]===id){T[i]=255;s+=m.a[i];c++}
        if(s/c<190||near(z.a,T)<.6||share(z.a,o.a)>.25)continue;all.push(z.a);o.a=o.a.map((v,i)=>Math.max(v,z.a[i]));on++}
      if(!on)break;
    }
    // every point belongs to one of them. Then a closer look at each, as fine as it gets, that keeps out of the places of the others
    const who=owner(all,w,h);o.each=[];for(let k=0;k<all.length;k++){
      const me={w,h,a:Uint8Array.from(who,(v,i)=>v===k?o.a[i]:0)},t=whole(me);if(!t)continue;const free={w,h,a:Uint8Array.from(who,(v,i)=>v<0||v===k||i%w&&who[i-1]===k||(i+1)%w&&who[i+1]===k||who[i-w]===k||who[i+w]===k?255:0)};
      const[m,b]=await wide('object',src,sw,sh,room(t,o,.12),[t.p]),same=!!m&&near(lay(o,m,b,.08).a,me.a)>.7,q=fine(me,same?m:me,same?b:[0,0,1,1],sw,sh);
      for(let y=0,i=0;y<q.h;y++)for(let x=0;x<q.w;x++,i++){const u=(x+.5)/q.w,v=(y+.5)/q.h;q.a[i]=Math.min(at(free,u,v),same?.4*q.a[i]+.6*at(me,u,v):q.a[i])}
      o.each.push(q);
    }
    if(o.each.length){const g=paper(sw,sh,Math.max(...o.each.map(q=>Math.max(q.w,q.h))));g.a=new Uint8Array(g.w*g.h);for(const q of o.each)for(let y=0,i=0;y<g.h;y++)for(let x=0;x<g.w;x++,i++){const v=at(q,(x+.5)/g.w,(y+.5)/g.h);if(v>g.a[i])g.a[i]=v}Object.assign(o,g)}
    return o;
  }
  // which of the maps every point belongs to: the surest one. A small piece that mostly touches another one goes to that one
  function owner(all,w,h){
    const n=w*h,who=new Int8Array(n).fill(-1);for(let i=0;i<n;i++){let b=127;all.forEach((a,k)=>{if(a[i]>b){b=a[i];who[i]=k}})}
    all.forEach((_,k)=>{const{id}=things({w,h,a:Uint8Array.from(who,v=>v===k?255:0)}),c=[];let top=0;
      for(let i=0;i<n;i++)if(id[i]){const e=c[id[i]]=c[id[i]]||{n:0,s:0,v:all.map(()=>0)};top=Math.max(top,++e.n);for(const j of[i%w?i-1:-1,(i+1)%w?i+1:-1,i-w,i+w])if(j>=0&&j<n&&who[j]!==k){e.s++;if(who[j]>=0)e.v[who[j]]++}}
      for(let i=0;i<n;i++){const e=c[id[i]];if(!id[i]||e.n>.15*top)continue;const m=Math.max(...e.v);if(m>.3*e.s)who[i]=e.v.indexOf(m)}});
    return who;
  }
  // one box around all pieces of a thing that count, with the innermost point of the largest
  function whole(m){const l=things(m).l;if(!l.length)return null;const t={...l[0]};for(const e of l)if(e.n>.03*l[0].n){t.x0=Math.min(t.x0,e.x0);t.y0=Math.min(t.y0,e.y0);t.x1=Math.max(t.x1,e.x1);t.y1=Math.max(t.y1,e.y1)}return t}
  // gives every point of a piece R to one of the things L in it: to the one that is surest, the rest to the nearest one. They overlap a little, or a thin line would stay between them
  function deal(R,L,o){
    const{w,h}=o,n=w*h,who=new Int8Array(n).fill(-1);let q=[];for(let i=0;i<n;i++)if(R[i]){let b=127;L.forEach((z,k)=>{if(z.a[i]>b){b=z.a[i];who[i]=k}});if(who[i]>=0)q.push(i)}
    while(q.length){const z=[];for(const i of q){const x=i%w;for(const j of[x?i-1:-1,x<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<n&&R[j]&&who[j]<0){who[j]=who[i];z.push(j)}}q=z}
    return L.map((_,k)=>{let m=who.map(v=>v===k?1:0);for(let t=0;t<3;t++){const z=m.slice();for(let i=0;i<n;i++)if(!m[i]&&R[i]){const x=i%w;if(x&&m[i-1]||x<w-1&&m[i+1]||m[i-w]||m[i+w])z[i]=1}m=z}return Uint8Array.from(m,(v,i)=>v?o.a[i]:0)});
  }
  async function work(kind,src,sw,sh,tap,brush=0,rect){
    if(typeof Worker==='undefined'||typeof WebAssembly==='undefined')throw new Error('no WebAssembly');
    let o=null,P=null;hand=false;const Q=paper(sw,sh);if(rect){o=await inside(Q,src,sw,sh,rect);o.found=area(o)>.0001;return o}
    if(kind==='object'&&tap.length>1){const q=await stroke(Q,src,sw,sh,tap,brush);o=q.o;tap=q.tap;P=q.P}
    if(kind==='object'&&!o)o=await touch(Q,src,sw,sh,tap);if(!o)o=lay(Q,await look(kind,src,sw,sh));
    if(kind==='object'){
      o.found=area(o)>.0002;if(!o.found)return o;const q=things(o),k=q.l.filter(t=>tap.some(p=>p&&q.id[Math.min(o.h-1,p[1]*o.h|0)*o.w+Math.min(o.w-1,p[0]*o.w|0)]===t.id)),big=k.reduce((s,t)=>s+t.n,0),l=k.length?q.l.filter(t=>k.includes(t)||t.n>.3*big):q.l,t={x0:1e9,y0:1e9,x1:0,y1:0};if(!l.length){o.found=false;return o}const ids=new Set(l.map(t=>t.id));for(let i=0;i<o.a.length;i++)if(q.id[i]&&!ids.has(q.id[i]))o.a[i]=0;   // what was not touched and is small does not belong to it
      l.forEach(e=>{t.x0=Math.min(t.x0,e.x0);t.y0=Math.min(t.y0,e.y0);t.x1=Math.max(t.x1,e.x1);t.y1=Math.max(t.y1,e.y1)});o.id=q.id;const r=await closer(o,t,src,sw,sh,tap,.55);if(r){const q=fine(o,r.m,r.box,sw,sh);Object.assign(o,q);await again(o,t,Q,src,sw,sh,tap);if(!hand)await apart(o,src,sw,sh,tap)}
      if(P)for(let y=0,i=0;y<o.h;y++)for(let x=0;x<o.w;x++,i++)if(o.a[i]&&o.a[i]<235&&P[((y+.5)*Q.h/o.h|0)*Q.w+((x+.5)*Q.w/o.w|0)]<128)o.a[i]=255*ease(Math.max(0,o.a[i]-128)/107);   // where nothing was painted, a doubt counts as no
    }else if(kind==='subject'){
      const l=things(o).l;o.found=!!l.length&&l[0].n>o.w*o.h*.002;if(o.found)await crowd(o,src,sw,sh);
    }else{if(kind==='sky')heaven(o);o.found=area(o)>.004}
    return o;
  }
  // Water that mirrors the sky and dark corners look like sky to the network. They lie well below the real one; what shows through a tree lies right under it
  function heaven(o){
    const{w,h,a}=o,q=things(o),l=q.l,main=l.find(t=>t.y0<h*.3)||l[0];if(!main)return o;
    const end=new Int32Array(w).fill(-1);for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++)if(q.id[i]===main.id)end[x]=y;
    for(const t of l){
      if(t===main)continue;const g=[];for(let x=t.x0;x<=t.x1;x++)for(let y=t.y0;y<=t.y1;y++)if(q.id[y*w+x]===t.id){g.push(end[x]<0||end[x]>y?0:y-end[x]);break}
      if(g.sort((a,b)=>a-b)[g.length>>1]<h*.06)continue;
      const st=[];for(let y=t.y0;y<=t.y1;y++)for(let x=t.x0;x<=t.x1;x++)if(q.id[y*w+x]===t.id){a[y*w+x]=0;st.push(y*w+x)}   // and its soft rim
      while(st.length){const j=st.pop(),x=j%w,y=(j-x)/w;for(const k of[x&&j-1,x<w-1&&j+1,y&&j-w,y<h-1&&j+w])if(k&&a[k]&&a[k]<128){a[k]=0;st.push(k)}}
    }
    return o;
  }
  api.heaven=heaven;const put=(o,r)=>{const W=r.x1-r.x0;for(let y=r.y0,i=0;y<r.y1;y++)for(let x=r.x0;x<r.x1;x++,i++){const j=y*o.w+x;if(r.a[i]>o.a[j])o.a[j]=r.a[i]}};
  function run(kind,src,sw,sh,tap,brush,rect){
    n++;clearTimeout(nap);const r=line.then(()=>{api.why='';return work(kind,src,sw,sh,tap,brush,rect)}).catch(e=>{console.warn(e);api.why=String(e&&e.message||e);quit();return null}).finally(()=>{if(!--n)nap=setTimeout(quit,20000)});
    line=r;return r;
  }
  return api;
})();
// ---- the same file as a worker
function maskEngine(m){   // m: what masknet.wasm offers
  const nets={},F=(p,n)=>new Float32Array(m.memory.buffer,p,n),need=p=>{if(!p)throw new Error('memory');return p};
  function load(kind,b){
    const n=new DataView(b).getUint32(0,true),net=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));let at=4+n;
    net.W=[];
    net.ops.forEach(o=>{if(o[0]!=='c'&&o[0]!=='d')return;const[q,,,I,O,k]=o,c=(q==='c'?I:1)*k*k,Y=(O+7)&~7,A=net.bits>8?Int16Array:Int8Array,z=A.BYTES_PER_ELEMENT*c*O,s=new Float32Array(b.slice(at,at+4*O)),B=need(m.take(4*Y)),w=need(m.take(4*c*(q==='c'?Y:O)));
      F(B,Y).fill(0);F(B,O).set(new Float32Array(b.slice(at+4*O,at+8*O)));const r=new A(b.slice(at+8*O,at+8*O+z)),f=F(w,c*(q==='c'?Y:O));at+=8*O+z;let n=0;
      if(q==='c')for(let j=0;j<O;j+=8)for(let i=0;i<c;i++)for(let l=j;l<j+8;l++)f[n++]=l<O?r[l*c+i]*s[l]:0;else for(let i=0;i<c;i++)for(let l=0;l<O;l++)f[n++]=r[l*c+i]*s[l];net.W.push([w,B])});
    nets[kind]=net;
  }
  // x: h x w points of c numbers. Gives {h, w, c, a}
  function run(kind,x,h,w,c){
    const net=nets[kind],low=m.mark(),T=[],free=[],last={};let j=0;
    const out=o=>o[{c:2,d:2,'+':3,'*':3,g:2,r:3,'&':2,m:2,s:2}[o[0]]],ins=o=>o[0]==='&'?o[1]:o[0]==='+'||o[0]==='*'?[o[1],o[2]]:[o[1]];
    net.ops.forEach((o,i)=>ins(o).forEach(t=>{last[t]=i}));last[net.out]=1e9;
    const make=(h,w,c)=>{const n=4*(h*w*c+8);let k=-1;free.forEach((f,i)=>{if(f.n>=n&&(k<0||f.n<free[k].n))k=i});const f=k>=0&&free[k].n<n*3?free.splice(k,1)[0]:{p:need(m.take(n)),n};return{h,w,c,p:f.p,f}};
    T[0]=make(h,w,c);F(T[0].p,x.length).set(x);
    // how much rim a filter needs: as TensorFlow does it, or the same on all sides
    const rim=(n,k,s,d,same)=>{const u=Math.ceil(n/s),t=Math.max((u-1)*s+(k-1)*d+1-n,0);return[u,same?(k-1)*d>>1:t>>1]};
    net.ops.forEach((o,i)=>{
      const q=o[0],a=T[q==='&'?o[1][0]:o[1]];let y;
      if(q==='c'||q==='d'){const[,,,,O,k,s,d,r,same]=o,[oh,pt]=rim(a.h,k,s,d,same),[ow,pl]=rim(a.w,k,s,d,same),[W,B]=net.W[j++];y=make(oh,ow,O);if(q==='c'?m.conv(a.p,a.h,a.w,a.c,y.p,oh,ow,O,k,s,d,pt,pl,W,B,r):m.deep(a.p,a.h,a.w,a.c,y.p,oh,ow,k,s,d,pt,pl,W,B,r))throw new Error('memory')}
      else if(q==='+'){y=make(a.h,a.w,a.c);m.add(a.p,T[o[2]].p,y.p,a.h*a.w*a.c)}
      else if(q==='*'){y=make(a.h,a.w,a.c);m.times(a.p,T[o[2]].p,y.p,a.h*a.w,a.c)}
      else if(q==='g'){y=make(1,1,a.c);m.mean(a.p,a.h*a.w,a.c,y.p)}
      else if(q==='r'){const l=T[o[2]]||{h,w};y=make(l.h,l.w,a.c);m.size(a.p,a.h,a.w,a.c,y.p,l.h,l.w,o[4])}
      else if(q==='m'){y=make(Math.ceil(a.h/2),Math.ceil(a.w/2),a.c);m.most(a.p,a.h,a.w,a.c,y.p,y.h,y.w)}
      else if(q==='s'){y=make(a.h,a.w,a.c);const n=a.h*a.w*a.c,s=F(a.p,n),d=F(y.p,n);for(let i=0;i<n;i++)d[i]=1/(1+Math.exp(-s[i]))}
      else{const l=o[1].map(t=>T[t]),C=l.reduce((s,t)=>s+t.c,0);y=make(a.h,a.w,C);let at=0;l.forEach(t=>{m.beside(t.p,t.h*t.w,t.c,y.p,C,at);at+=t.c})}
      T[out(o)]=y;for(const t of new Set(ins(o)))if(last[t]===i)free.push(T[t].f);
    });
    const r=T[net.out],a=F(r.p,r.h*r.w*r.c).slice();m.back(low);return{h:r.h,w:r.w,c:r.c,a};
  }
  return{load,run,has:k=>!!nets[k]};
}
/* from the points of a photo (0..255, four per point) to what a network wants, and back to one number 0..255 per point */
function maskSee(e,m){
  const{kind,w,h,tap}=m,d=new Uint8Array(m.b),n=w*h;
  if(kind==='object'||kind==='paint'){   // the fourth channel marks what was touched: dots, or a line through all of them
    const x=new Float32Array(4*n),dot=(u,v)=>{for(let y=Math.max(0,Math.ceil(v-2));y<=Math.min(h-1,v+2);y++)for(let q=Math.max(0,Math.ceil(u-2));q<=Math.min(w-1,u+2);q++)if((q-u)**2+(y-v)**2<=2.6)x[4*(y*w+q)+3]=1};
    for(let i=0;i<4*n;i++)if((i&3)<3)x[i]=d[i]/255;const p=tap.map(t=>t&&[Math.min(w-1,Math.max(0,t[0]*w-.5)),Math.min(h-1,Math.max(0,t[1]*h-.5))]);
    p.forEach((a,i)=>{if(!a)return;const b=p[i+1]||a,l=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])));for(let j=0;j<=l;j++)dot(a[0]+(b[0]-a[0])*j/l,a[1]+(b[1]-a[1])*j/l)});
    const r=e.run(kind,x,h,w,4);return{w:r.w,h:r.h,a:Uint8Array.from(r.a,v=>255*Math.min(1,Math.max(0,v))+.5)};
  }
  const x=new Float32Array(3*n);let f;
  if(kind==='sky'){   // dark photos are lifted first: the network learned with that, and stars at night are a sky too
    const H=new Uint32Array(256),A=new Uint32Array(256);for(let i=0;i<4*n;i+=4){const r=d[i],g=d[i+1],b=d[i+2];H[Math.max(r,g,b)]++;A[r]++;A[g]++;A[b]++}
    const q=(T,p)=>{let s=0,t=0;for(const v of T)t+=v;for(let i=0;i<256;i++){s+=T[i];if(s>=p*t)return i/255}return 1},M=q(H,.5),g=M<.35?Math.min(1,Math.max(.35,Math.log(.5)/Math.log(Math.max(M,.004)))):1,top=Math.max(Math.pow(q(A,.995),g),.3);f=v=>Math.min(1,Math.pow(v/255,g)/top)*2-1;f=[f,f,f];
  }else{let t=1;for(let i=0;i<4*n;i+=4)t=Math.max(t,d[i],d[i+1],d[i+2]);f=[[.485,.229],[.456,.224],[.406,.225]].map(([a,b])=>v=>(v/t-a)/b)}
  const L=f.map(f=>Float32Array.from({length:256},(_,i)=>f(i)));let o=null,W,Hh;
  const sides=m.once?1:2;for(let side=0;side<sides;side++){   // as it is and mirrored: the mean of both is steadier
    for(let y=0,i=0;y<h;y++)for(let q=0;q<w;q++,i++){const j=4*(y*w+(side?w-1-q:q));x[3*i]=L[0][d[j]];x[3*i+1]=L[1][d[j+1]];x[3*i+2]=L[2][d[j+2]]}
    const r=e.run(kind,x,h,w,3);W=r.w;Hh=r.h;o=o||new Float32Array(W*Hh);for(let y=0;y<Hh;y++)for(let q=0;q<W;q++){const v=r.a[y*W+(side?W-1-q:q)];o[y*W+q]+=kind==='sky'?1/(1+Math.exp(-v)):v}
  }
  return{w:W,h:Hh,a:Uint8Array.from(o,v=>255/sides*v+.5)};
}
if(typeof document==='undefined'&&typeof importScripts==='function'){
  let e=null;
  onmessage=async({data:m})=>{try{
    if(m.net){if(!e)e=maskEngine((await WebAssembly.instantiate(m.wasm,{})).instance.exports);e.load(m.kind,m.net);postMessage({ok:1})}
    else{const r=maskSee(e,m);postMessage(r,[r.a.buffer])}
  }catch(q){postMessage({err:String(q&&q.message||q)})}};
}
if(typeof module!=='undefined')module.exports={maskEngine,maskSee};
