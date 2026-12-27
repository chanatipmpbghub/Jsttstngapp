/* Noise reduction that keeps the structure: a small network that has learned to tell grain from texture (see PROJECT.md).
   It runs on the main processor of this device, in several workers at once; no picture leaves it. The trained numbers are in denoise.bin, the program that uses them in denoise.wasm (source: tests/build/denoise.c).
   The graphics chip would be faster, but on a real iPad it gave nothing back, and nobody can see why. This way the result is the same everywhere.
   Denoise.run(source, w, h, alive, tell, all) gives a cleaned copy of size w x h, or null when alive() is false or something went wrong; Denoise.why then says what. tell(share) reports how far it is.
   all: when the source is only a part of a photo, {src: the whole photo, k: how much larger the source is than in it, w, h: size of the photo}. How much noise there is, is always measured on the whole photo. */
const Denoise=typeof document==='undefined'?null:(()=>{
  const M=64,TW=2200,TH=720;   // border around every part that is worked out but thrown away, and the largest part itself
  let files=null,crew=[],line=Promise.resolve(),n=0,nap=0;const api={run,why:''};
  const get=u=>fetch(u).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return r.arrayBuffer()});
  function hire(f){   // one worker, with a promise for each thing it is asked to do
    const w=new Worker('denoise.js');let job=null;const end=(k,v)=>{const j=job;job=null;if(j){clearTimeout(j.z);j[k](v)}};
    w.onmessage=e=>e.data.err?end('no',new Error(e.data.err)):end('yes',e.data);w.onerror=e=>{e.preventDefault&&e.preventDefault();end('no',new Error(e.message||'worker'))};
    const ask=(m,t)=>new Promise((yes,no)=>{job={yes,no,z:setTimeout(()=>end('no',new Error('too slow')),120000)};w.postMessage(m,t)});
    const ready=ask({net:f[0],wasm:f[1]});ready.catch(()=>{});return{ask,end:()=>w.terminate(),ready};
  }
  function rest(){crew.forEach(w=>w.end());crew=[]}
  const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  // up to nine pieces of the photo next to each other, to measure the noise on
  function sheet({src,k,w,h}){
    const S=512,W=Math.min(S,Math.round(w*k)),H=Math.min(S,Math.round(h*k)),nx=Math.min(3,Math.ceil(w*k/S)),ny=Math.min(3,Math.ceil(h*k/S)),c=cv(W*nx,H*ny),x=c.getContext('2d',{willReadFrequently:true}),at=(i,n,a,b)=>n>1?i*(a-b)/(n-1):0;x.imageSmoothingQuality='high';
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)x.drawImage(src,Math.round(at(i,nx,w,W/k)),Math.round(at(j,ny,h,H/k)),W/k,H/k,i*W,j*H,W,H);
    const d=x.getImageData(0,0,c.width,c.height).data.buffer,r={sheet:d,w:c.width,h:c.height,W,H};c.width=0;return r;
  }
  async function work(src,w,h,alive,tell,all){
    if(typeof Worker==='undefined'||typeof WebAssembly==='undefined')throw new Error('no WebAssembly');
    const f=await(files=files||Promise.all([get('denoise.bin'),get('denoise.wasm')]).catch(e=>{files=null;throw e}));if(!alive())return null;
    const parts=[],nx=Math.ceil(w/TW),ny=Math.ceil(h/TH),at=(i,k,s)=>Math.round(s*i/k);
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=at(i,nx,w),y=at(j,ny,h),a=at(i+1,nx,w),b=at(j+1,ny,h),x0=Math.max(0,x-M),y0=Math.max(0,y-M);parts.push({x,y,w:a-x,h:b-y,x0,y0,W:Math.min(w,a+M)-x0,H:Math.min(h,b+M)-y0})}
    const c=navigator.hardwareConcurrency||4,k=Math.min(parts.length,c>4?Math.min(6,c-2):c);while(crew.length<k)crew.push(hire(f));
    const s=cv(w,h),o=cv(w,h),x=s.getContext('2d',{willReadFrequently:true}),z=o.getContext('2d');let next=0,done=0;
    try{
      x.imageSmoothingQuality='high';x.drawImage(src,0,0,w,h);const q=sheet(all||{src:s,k:1,w,h});await crew[0].ready;const{map,keep}=await crew[0].ask(q,[q.sheet]);
      await Promise.all(crew.slice(0,k).map(async e=>{
        await e.ready;
        while(next<parts.length&&alive()){
          const p=parts[next++],b=x.getImageData(p.x0,p.y0,p.W,p.H).data.buffer,r=await e.ask({b,w:p.W,h:p.H,from:p.y-p.y0,rows:p.h,sx:p.x0,sy:p.y,map,keep},[b]);
          z.putImageData(new ImageData(new Uint8ClampedArray(r.b),p.W,p.h),p.x0,p.y,p.x-p.x0,0,p.w,p.h);tell(++done/parts.length);
        }}));
      if(done===parts.length)return o;o.width=0;return null;
    }catch(e){rest();o.width=0;throw e}finally{s.width=0}
  }
  // The workers and their memory are only kept while there is something to do
  function run(src,w,h,alive=()=>true,tell=()=>{},all){
    n++;clearTimeout(nap);const r=line.then(()=>{if(!alive())return null;api.why='';return work(src,Math.round(w),Math.round(h),alive,tell,all)}).catch(e=>{console.error(e);api.why=String(e&&e.message||e);return null}).finally(()=>{if(!--n)nap=setTimeout(rest,4000)});
    line=r;return r;
  }
  return api;
})();
// ---- the same file as a worker
if(typeof document==='undefined'){
  let m=null,net=null,low=0;
  /* denoise.bin: length of the description (4 bytes), the description, then per layer a scale for every output channel, its bias, and the weights as bytes */
  const load=async({net:b,wasm})=>{
    m=(await WebAssembly.instantiate(wasm,{})).instance.exports;const n=new DataView(b).getUint32(0,true);net=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));let at=4+n;
    const f=k=>{const v=new Float32Array(b.slice(at,at+4*k));at+=4*k;return v},far=m.take(4e6);if(!far)throw new Error('memory');
    net.layers.forEach((l,j)=>{const s=f(l.o),bias=f(l.o),c=l.i*l.k*l.k,q=new Int8Array(b,at,l.o*c),F=new Float32Array(m.memory.buffer,far,l.o*c+l.o);at+=q.length;
      for(let o=0;o<l.o;o++)for(let i=0;i<c;i++)F[o*c+i]=q[o*c+i]*s[o];F.set(bias,l.o*c);if(m.layer(j,l.i,l.o,l.k,far,far+4*l.o*c))throw new Error('memory')});
    low=m.mark();return{};
  };
  /* How much noise a photo has, per brightness (KN). Fine leaves and grain look alike in one place, so squares of 16 x 16 all over the photo are compared: grain is the same everywhere, structure isn't. net.lv, a tiny network, tells the two apart
     from how strong the finest structure is in the calmest 2, 5, 10, 25 and 50 % of the squares (trained on photos with known noise, like the large one).
     keep: how much of the finest grain comes back at the end. Lightroom leaves some of it where there is little, and nothing at ISO 12800. Finest structure in the calm places: .45 and .65 steps of 255 in two photos where it leaves some, 1.6 at ISO 12800
     map: for every brightness 0..255 what the network gets in the fourth byte: 255/4 * log2(1 + noise in steps of 255) */
  const KN=[0,8,18,30,46,68,100,145,190,225,255],PC=[2,5,10,25,50],lg=v=>Math.log2(Math.sqrt(Math.max(0,v))+.05);
  const pct=(l,ps)=>{const s=Float64Array.from(l).sort();return ps.map(p=>{const i=(s.length-1)*p/100,k=Math.floor(i);return s[k]+(s[Math.min(k+1,s.length-1)]-s[k])*(i-k)})};
  const measure=({sheet,w,h,W,H})=>{
    m.back(low);const p=m.take(4*w*h),nx=w>>4,ny=h>>4,n=6*nx*ny,o=m.take(4*n+16);if(!p||!o)throw new Error('memory');new Uint8Array(m.memory.buffer,p,4*w*h).set(new Uint8Array(sheet));
    const f=new Float32Array(n),at=m.mark(),all=[],rim=(i,n)=>{const a=16*i%n;return n>64&&(a<16||a>n-32)};
    for(let c=0;c<3;c++){m.back(at);if(m.tones(p,w,h,c,0,o))throw new Error('memory');const g=new Float32Array(m.memory.buffer,o,n);for(let i=0;i<n;i++)f[i]+=g[i]/3}
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)if(!rim(i,W)&&!rim(j,H)){const q=6*(j*nx+i);all.push([f[q],lg(f[q+1]),lg(f[q+2]),f[q+3]])}
    let good=all.filter(q=>q[3]<.1),v=[];if(good.length<12)good=all;
    const col=(l,k)=>l.map(q=>q[k]),whole=good.length?[...pct(col(good,1),PC),...pct(col(good,2),PC),...pct(good.map(q=>q[1]-q[2]),[10,50])]:[];
    KN.forEach((k,j)=>{const a=(KN[Math.max(0,j-1)]+k)/2,b=(KN[Math.min(KN.length-1,j+1)]+k)/2,l=good.filter(q=>q[0]>=a&&q[0]<=b);if(l.length<12)return;
      let x=[...pct(col(l,1),PC),...pct(col(l,2),PC),...whole,Math.log2((k+12)/80),Math.log2(l.length/200)/3];net.lv.forEach(([W,b],i)=>{x=W.map((r,j)=>{const s=r.reduce((s,v,c)=>s+v*x[c],b[j]);return i<net.lv.length-1?Math.max(0,s):s})});v.push([k,Math.max(0,2**x[0]-.05)])});
    if(!v.length)v.push([0,0]);
    const map=new Uint8Array(256);for(let t=0;t<256;t++){let j=v.findIndex(q=>q[0]>t);const a=v[j<0?v.length-1:Math.max(0,j-1)],b=v[j<0?v.length-1:j],s=a[1]+(b===a?0:(b[1]-a[1])*(t-a[0])/(b[0]-a[0]));map[t]=Math.round(255/4*Math.log2(1+Math.min(15,s)))}
    const f0=good.length?2**pct(col(good,2),[10])[0]:0,x0=Math.max(0,Math.min(1,(f0-.65)/.45));return{map,noise:v,keep:1-x0*x0*(3-2*x0)};
  };
  const part=({b,w,h,from,rows,sx,sy,map,keep})=>{
    m.back(low);m.grain(keep);const p=m.take(4*w*h),o=m.take(4*w*rows),t=m.take(256);if(!p||!o||!t)throw new Error('memory');new Uint8Array(m.memory.buffer,p,4*w*h).set(new Uint8Array(b));new Uint8Array(m.memory.buffer,t,256).set(map);
    const at=m.mark(),e=m.tones(p,w,h,-1,t,0)||(m.back(at),m.begin(p,w,h,...net.n,from))||m.rows(o,rows,sx,sy);if(e)throw new Error(e===2?'memory':'rows');return{b:m.memory.buffer.slice(o,o+4*w*rows)};
  };
  self.onmessage=async e=>{try{const d=e.data,r=d.wasm?await load(d):d.sheet?measure(d):part(d);self.postMessage(r,r.b?[r.b]:[])}catch(x){self.postMessage({err:String(x&&x.message||x)})}};
}
