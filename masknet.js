/* The smart selections of masks: Subject, Sky and Object. Three small networks (files masknet-*.bin, see tests/build/masknet.py) run on the main processor of this device, in one worker; no picture leaves it.
   MaskNet.run(kind, source, w, h, tap) gives {w, h, a, found}: for every point of a small picture (w x h) how sure it is, 0..255, or null when it didn't work; MaskNet.why then says why.
   kind: 'subject' (what stands out), 'sky', 'object' (what is at the tap). tap: list of points [x, y] (0..1 of the photo) that were touched, r: how wide they were painted (radius, part of the longer side), rect: instead of points a rectangle [x, y, w, h] around the thing. */
const MaskNet=typeof document==='undefined'?null:(()=>{
  let w=null,job=null,line=Promise.resolve(),nap=0,n=0;const api={run,why:''},files={},size={subject:320,object:512,sky:513};
  const get=u=>files[u]=files[u]||fetch(u).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return r.arrayBuffer()}).catch(e=>{delete files[u];throw e});
  const end=(k,v)=>{const j=job;job=null;if(j){clearTimeout(j.z);j[k](v)}},quit=()=>{if(w)w.terminate();w=null};
  function hire(){w=new Worker('masknet.js');w.has=new Set();w.onmessage=e=>e.data.err?end('no',new Error(e.data.err)):end('yes',e.data);w.onerror=e=>{e.preventDefault&&e.preventDefault();end('no',new Error(e.message||'worker'))}}
  const ask=(m,t)=>new Promise((yes,no)=>{job={yes,no,z:setTimeout(()=>end('no',new Error('too slow')),60000)};w.postMessage(m,t)});
  // one look of a network at a part of the photo, box [x, y, w, h] in 0..1. Every network gets a square, as it learned it
  async function look(kind,src,sw,sh,box=[0,0,1,1],tap){
    if(!w)hire();if(!w.has.has(kind)){const[net,wasm]=await Promise.all([get('masknet-'+kind+'.bin'),get('masknet.wasm')]);await ask({kind,net,wasm});w.has.add(kind)}
    const S=size[kind],c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';
    let q=src,[X,Y,W,H]=[box[0]*sw,box[1]*sh,box[2]*sw,box[3]*sh];   // a much larger photo first gets halved: Safari skips points otherwise
    for(let k=0;W>2*S&&H>2*S&&k<6;k++){const h=document.createElement('canvas');h.width=Math.round(W/2);h.height=Math.round(H/2);const g=h.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(q,X,Y,W,H,0,0,h.width,h.height);if(q!==src)q.width=0;q=h;X=Y=0;W=h.width;H=h.height}
    x.drawImage(q,X,Y,W,H,0,0,S,S);if(q!==src)q.width=0;const b=x.getImageData(0,0,S,S).data.buffer;c.width=0;
    return ask({kind,b,w:S,h:S,tap:tap&&tap.map(p=>[(p[0]-box[0])/box[2],(p[1]-box[1])/box[3]])},[b]);
  }
  const at=(m,x,y)=>{const u=Math.min(m.w-1,Math.max(0,x*m.w-.5)),v=Math.min(m.h-1,Math.max(0,y*m.h-.5)),i=Math.min(m.w-2,u|0),j=Math.min(m.h-2,v|0),e=u-i,f=v-j,k=j*m.w+i,a=m.a;return(a[k]*(1-e)+a[k+1]*e)*(1-f)+(a[k+m.w]*(1-e)+a[k+m.w+1]*e)*f};
  function paper(sw,sh){const k=640/Math.max(sw,sh);return{w:Math.max(2,Math.round(sw*k)),h:Math.max(2,Math.round(sh*k))}}
  // towards the sides of a closer look the selection fades out, unless the photo itself ends there
  const ease=t=>t>=1?1:t*t*(3-2*t),rim=(b,u,v,e)=>ease(Math.min(b[0]>0?u/e:1,b[0]+b[2]<.999?(1-u)/e:1,b[1]>0?v/e:1,b[1]+b[3]<.999?(1-v)/e:1));
  const lay=(q,m,b=[0,0,1,1])=>{const a=new Uint8Array(q.w*q.h);for(let y=0,i=0;y<q.h;y++)for(let x=0;x<q.w;x++,i++){const u=((x+.5)/q.w-b[0])/b[2],v=((y+.5)/q.h-b[1])/b[3];if(u>=0&&v>=0&&u<=1&&v<=1)a[i]=at(m,u,v)*rim(b,u,v,.16)}return{...q,a}},area=m=>{let n=0;for(const v of m.a)n+=v>127;return n/m.a.length};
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
  // a closer look at one thing, with the Object network. It only counts when it is about the same thing
  async function closer(o,t,src,sw,sh,tap,like){
    const box=room(t,o,.22);if(box[2]*box[3]>.7)return null;const m=await look('object',src,sw,sh,box,tap),x0=Math.floor(box[0]*o.w),x1=Math.ceil((box[0]+box[2])*o.w),y0=Math.floor(box[1]*o.h),y1=Math.ceil((box[1]+box[3])*o.h),r={x0,x1,y0,y1,a:new Uint8Array((x1-x0)*(y1-y0))};let both=0,one=0;
    for(let y=y0,i=0;y<y1;y++)for(let x=x0;x<x1;x++,i++){const X=((x+.5)/o.w-box[0])/box[2],Y=((y+.5)/o.h-box[1])/box[3],v=at(m,X,Y)*rim(box,Math.min(1,Math.max(0,X)),Math.min(1,Math.max(0,Y)),.08),u=o.a[y*o.w+x]>127&&(!t.id||o.id[y*o.w+x]===t.id);r.a[i]=v;both+=u&&v>127;one+=u||v>127}
    return both/Math.max(1,one)>like?r:null;
  }
  // what is inside a rectangle: the Object network asked for its middle, or for what the Subject network sees in it. The one that fills the rectangle best counts
  async function inside(o,src,sw,sh,[x,y,w,h]){
    const g=.25,x0=Math.max(0,x-w*g),y0=Math.max(0,y-h*g),box=[x0,y0,Math.min(1,x+w*(1+g))-x0,Math.min(1,y+h*(1+g))-y0];let best=null,top=0;
    const take=m=>{const q=lay(o,m,box),l=things(q).l;if(!l.length)return null;const t=l[0],I=Math.max(0,Math.min(x+w,t.x1/o.w)-Math.max(x,t.x0/o.w))*Math.max(0,Math.min(y+h,t.y1/o.h)-Math.max(y,t.y0/o.h)),f=I/(w*h+(t.x1-t.x0)*(t.y1-t.y0)/o.w/o.h-I);if(f>top){top=f;best=q}return t};
    take(await look('object',src,sw,sh,box,[[x+w*.5,y+h*.4],[x+w*.5,y+h*.6]]));if(top<.75){const t=take(await look('subject',src,sw,sh,box));if(t)take(await look('object',src,sw,sh,box,[t.p]));
      if(top<.6){const e=w*sw>h*sh;take(await look('object',src,sw,sh,box,[.2,.4,.6,.8].map(f=>e?[x+w*f,y+h/2]:[x+w/2,y+h*f])))}}   // a line along it: for one thing among many
    return best&&top>.15?best:lay(o,{w:2,h:2,a:[0,0,0,0]});   // almost nothing of the rectangle: there is no thing with clear edges in it
  }
  async function work(kind,src,sw,sh,tap,brush=0,rect){
    if(typeof Worker==='undefined'||typeof WebAssembly==='undefined')throw new Error('no WebAssembly');
    let o=null;const Q=paper(sw,sh);if(rect){o=await inside(Q,src,sw,sh,rect);o.found=area(o)>.0001;return o}
    if(kind==='object'&&tap.length>1){   // what was painted also says how large the thing is: look closer from the start. When the thing goes on beyond that, look again with more around it
      const X=tap.map(p=>p[0]),Y=tap.map(p=>p[1]),B=brush*Math.max(sw,sh)*.6,t={x0:Math.max(0,Math.min(...X)-B/sw),y0:Math.max(0,Math.min(...Y)-B/sh),x1:Math.min(1,Math.max(...X)+B/sw),y1:Math.min(1,Math.max(...Y)+B/sh)},own=(t.x1-t.x0)*(t.y1-t.y0);
      if(Math.max(t.x1-t.x0,t.y1-t.y0)>.05)for(const e of[.45,1.1,2.4]){const box=room(t,{w:1,h:1},e,0),m=await look(kind,src,sw,sh,box,tap),q=lay(Q,m,box);if(!o)o=q;const out=cut(m,box);if(out<.06){if(area(q)<14*own)o=q;break}if(box[2]*box[3]>.9)break}
    }
    if(!o)o=lay(Q,await look(kind,src,sw,sh,undefined,tap));
    if(kind==='object'){
      o.found=area(o)>.0002;if(!o.found)return o;const q=things(o),k=q.l.filter(t=>tap.some(p=>q.id[Math.min(o.h-1,p[1]*o.h|0)*o.w+Math.min(o.w-1,p[0]*o.w|0)]===t.id)),big=k.reduce((s,t)=>s+t.n,0),l=k.length?q.l.filter(t=>k.includes(t)||t.n>.3*big):q.l,t={x0:1e9,y0:1e9,x1:0,y1:0};if(!l.length){o.found=false;return o}const ids=new Set(l.map(t=>t.id));for(let i=0;i<o.a.length;i++)if(q.id[i]&&!ids.has(q.id[i]))o.a[i]=0;   // what was not touched and is small does not belong to it
      l.forEach(e=>{t.x0=Math.min(t.x0,e.x0);t.y0=Math.min(t.y0,e.y0);t.x1=Math.max(t.x1,e.x1);t.y1=Math.max(t.y1,e.y1)});o.id=q.id;const r=await closer(o,t,src,sw,sh,tap,.55);if(r){o.a.fill(0);put(o,r)}
    }else if(kind==='subject'){
      const q=things(o),l=q.l.filter(t=>t.n>q.l[0].n*.04).slice(0,5);o.found=!!q.l.length&&q.l[0].n>o.w*o.h*.002;if(!o.found)return o;o.id=q.id;
      for(const t of l){const r=await closer(o,t,src,sw,sh,[t.p],.72);if(r){for(let i=0;i<o.a.length;i++)if(q.id[i]===t.id)o.a[i]=0;put(o,r)}}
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
  if(kind==='object'){   // the fourth channel marks what was touched: dots, or a line through all of them
    const x=new Float32Array(4*n),dot=(u,v)=>{for(let y=Math.max(0,Math.ceil(v-2));y<=Math.min(h-1,v+2);y++)for(let q=Math.max(0,Math.ceil(u-2));q<=Math.min(w-1,u+2);q++)if((q-u)**2+(y-v)**2<=2.6)x[4*(y*w+q)+3]=1};
    for(let i=0;i<4*n;i++)if((i&3)<3)x[i]=d[i]/255;const p=tap.map(t=>[Math.min(w-1,Math.max(0,t[0]*w-.5)),Math.min(h-1,Math.max(0,t[1]*h-.5))]);
    p.forEach((a,i)=>{const b=p[i+1]||a,l=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])));for(let j=0;j<=l;j++)dot(a[0]+(b[0]-a[0])*j/l,a[1]+(b[1]-a[1])*j/l)});
    const r=e.run(kind,x,h,w,4);return{w:r.w,h:r.h,a:Uint8Array.from(r.a,v=>255*Math.min(1,Math.max(0,v))+.5)};
  }
  const x=new Float32Array(3*n);let f;
  if(kind==='sky'){   // dark photos are lifted first: the network learned with that, and stars at night are a sky too
    const H=new Uint32Array(256),A=new Uint32Array(256);for(let i=0;i<4*n;i+=4){const r=d[i],g=d[i+1],b=d[i+2];H[Math.max(r,g,b)]++;A[r]++;A[g]++;A[b]++}
    const q=(T,p)=>{let s=0,t=0;for(const v of T)t+=v;for(let i=0;i<256;i++){s+=T[i];if(s>=p*t)return i/255}return 1},M=q(H,.5),g=M<.35?Math.min(1,Math.max(.35,Math.log(.5)/Math.log(Math.max(M,.004)))):1,top=Math.max(Math.pow(q(A,.995),g),.3);f=v=>Math.min(1,Math.pow(v/255,g)/top)*2-1;f=[f,f,f];
  }else{let t=1;for(let i=0;i<4*n;i+=4)t=Math.max(t,d[i],d[i+1],d[i+2]);f=[[.485,.229],[.456,.224],[.406,.225]].map(([a,b])=>v=>(v/t-a)/b)}
  const L=f.map(f=>Float32Array.from({length:256},(_,i)=>f(i)));let o=null,W,Hh;
  for(let side=0;side<2;side++){   // as it is and mirrored: the mean of both is steadier
    for(let y=0,i=0;y<h;y++)for(let q=0;q<w;q++,i++){const j=4*(y*w+(side?w-1-q:q));x[3*i]=L[0][d[j]];x[3*i+1]=L[1][d[j+1]];x[3*i+2]=L[2][d[j+2]]}
    const r=e.run(kind,x,h,w,3);W=r.w;Hh=r.h;o=o||new Float32Array(W*Hh);for(let y=0;y<Hh;y++)for(let q=0;q<W;q++){const v=r.a[y*W+(side?W-1-q:q)];o[y*W+q]+=kind==='sky'?1/(1+Math.exp(-v)):v}
  }
  return{w:W,h:Hh,a:Uint8Array.from(o,v=>127.5*v+.5)};
}
if(typeof document==='undefined'&&typeof importScripts==='function'){
  let e=null;
  onmessage=async({data:m})=>{try{
    if(m.net){if(!e)e=maskEngine((await WebAssembly.instantiate(m.wasm,{})).instance.exports);e.load(m.kind,m.net);postMessage({ok:1})}
    else{const r=maskSee(e,m);postMessage(r,[r.a.buffer])}
  }catch(q){postMessage({err:String(q&&q.message||q)})}};
}
if(typeof module!=='undefined')module.exports={maskEngine,maskSee};
