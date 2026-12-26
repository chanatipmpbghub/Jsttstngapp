/* Noise reduction that keeps the structure: a small network that has learned to tell grain from texture (see PROJECT.md).
   It runs on the main processor of this device, in several workers at once; no picture leaves it. The trained numbers are in denoise.bin, the program that uses them in denoise.wasm (source: tests/build/denoise.c).
   The graphics chip would be faster, but on a real iPad it gave nothing back, and nobody can see why. This way the result is the same everywhere.
   Denoise.run(source, w, h, alive, tell) gives a cleaned copy of size w x h, or null when alive() is false or something went wrong; Denoise.why then says what. tell(share) reports how far it is. */
const Denoise=typeof document==='undefined'?null:(()=>{
  const M=64,TW=2200,TH=720;   // border around every part that is worked out but thrown away, and the largest part itself
  let files=null,crew=[],line=Promise.resolve(),n=0,nap=0;const api={run,why:''};
  const get=u=>fetch(u).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return r.arrayBuffer()});
  function hire(f){   // one worker, with a promise for each thing it is asked to do
    const w=new Worker('denoise.js');let job=null;const end=(k,v)=>{const j=job;job=null;if(j){clearTimeout(j.z);j[k](v)}};
    w.onmessage=e=>e.data.err?end('no',new Error(e.data.err)):end('yes',e.data);w.onerror=e=>{e.preventDefault&&e.preventDefault();end('no',new Error(e.message||'worker'))};
    const ask=(m,t)=>new Promise((yes,no)=>{job={yes,no,z:setTimeout(()=>end('no',new Error('too slow')),120000)};w.postMessage(m,t)});
    return{ask,end:()=>w.terminate(),ready:ask({net:f[0],wasm:f[1]})};
  }
  function rest(){crew.forEach(w=>w.end());crew=[]}
  const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  async function work(src,w,h,alive,tell){
    if(typeof Worker==='undefined'||typeof WebAssembly==='undefined')throw new Error('no WebAssembly');
    const f=await(files=files||Promise.all([get('denoise.bin'),get('denoise.wasm')]).catch(e=>{files=null;throw e}));if(!alive())return null;
    const parts=[],nx=Math.ceil(w/TW),ny=Math.ceil(h/TH),at=(i,k,s)=>Math.round(s*i/k);
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=at(i,nx,w),y=at(j,ny,h),a=at(i+1,nx,w),b=at(j+1,ny,h),x0=Math.max(0,x-M),y0=Math.max(0,y-M);parts.push({x,y,w:a-x,h:b-y,x0,y0,W:Math.min(w,a+M)-x0,H:Math.min(h,b+M)-y0})}
    const c=navigator.hardwareConcurrency||4,k=Math.min(parts.length,c>4?Math.min(6,c-2):c);while(crew.length<k)crew.push(hire(f));
    const s=cv(w,h),o=cv(w,h),x=s.getContext('2d',{willReadFrequently:true}),z=o.getContext('2d');let next=0,done=0;
    try{
      x.imageSmoothingQuality='high';x.drawImage(src,0,0,w,h);
      await Promise.all(crew.slice(0,k).map(async e=>{
        await e.ready;
        while(next<parts.length&&alive()){
          const p=parts[next++],b=x.getImageData(p.x0,p.y0,p.W,p.H).data.buffer,r=await e.ask({b,w:p.W,h:p.H,from:p.y-p.y0,rows:p.h,sx:p.x0,sy:p.y},[b]);
          z.putImageData(new ImageData(new Uint8ClampedArray(r.b),p.W,p.h),p.x0,p.y,p.x-p.x0,0,p.w,p.h);tell(++done/parts.length);
        }}));
      if(done===parts.length)return o;o.width=0;return null;
    }catch(e){rest();o.width=0;throw e}finally{s.width=0}
  }
  // The workers and their memory are only kept while there is something to do
  function run(src,w,h,alive=()=>true,tell=()=>{}){
    n++;clearTimeout(nap);const r=line.then(()=>{if(!alive())return null;api.why='';return work(src,Math.round(w),Math.round(h),alive,tell)}).catch(e=>{console.error(e);api.why=String(e&&e.message||e);return null}).finally(()=>{if(!--n)nap=setTimeout(rest,4000)});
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
  const part=({b,w,h,from,rows,sx,sy})=>{
    m.back(low);const p=m.take(4*w*h),o=m.take(4*w*rows);if(!p||!o)throw new Error('memory');new Uint8Array(m.memory.buffer,p,4*w*h).set(new Uint8Array(b));
    const e=m.begin(p,w,h,...net.n,from)||m.rows(o,rows,sx,sy);if(e)throw new Error(e===2?'memory':'rows');return{b:m.memory.buffer.slice(o,o+4*w*rows)};
  };
  self.onmessage=async e=>{try{const r=e.data.wasm?await load(e.data):part(e.data);self.postMessage(r,r.b?[r.b]:[])}catch(x){self.postMessage({err:String(x&&x.message||x)})}};
}
