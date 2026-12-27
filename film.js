/* Videos made picture by picture, so that no picture is ever skipped, however long one takes to draw. The browser's own encoders (WebCodecs) do the work; reading and writing the MP4 file is done here.
   Film.open(blob) reads an MP4 or MOV: {w, h, turn, times, sound, frames(), soundFile()}. frames().at(t) gives the picture (a VideoFrame) that is shown at t seconds.
   Film.make({W,H,rate,bits,times,total,draw,sound,alive}) makes an MP4: draw(i) paints picture i and returns the canvas, times: when each picture appears, sound: an AudioBuffer or null. Both throw when something isn't supported. */
const Film=(()=>{
  const u8=(...l)=>{l=l.map(p=>typeof p==='string'?Uint8Array.from(p,c=>c.charCodeAt(0)):p);const o=new Uint8Array(l.reduce((s,p)=>s+p.length,0));let a=0;for(const p of l){o.set(p,a);a+=p.length}return o};
  const n4=(...v)=>{const o=new Uint8Array(v.length*4),d=new DataView(o.buffer);v.forEach((x,i)=>d.setUint32(i*4,x>>>0));return o},n2=(...v)=>{const o=new Uint8Array(v.length*2),d=new DataView(o.buffer);v.forEach((x,i)=>d.setUint16(i*2,x&65535));return o};
  const box=(name,...l)=>{const b=u8(...l);return u8(n4(b.length+8),name,b)},full=(name,v,f,...l)=>box(name,n4(v<<24|f),...l),bytes=b=>ArrayBuffer.isView(b)?new Uint8Array(b.buffer,b.byteOffset,b.byteLength):new Uint8Array(b);

  /* ---- reading ---- */
  const U4=(m,a)=>(m[a]<<24|m[a+1]<<16|m[a+2]<<8|m[a+3])>>>0,U2=(m,a)=>m[a]<<8|m[a+1],nam=(m,a)=>String.fromCharCode(m[a],m[a+1],m[a+2],m[a+3]);
  // the boxes between a and e: [name, start of the content, end]
  const boxes=(m,a,e)=>{const l=[];while(a+8<=e){let n=U4(m,a),h=8;if(n===1){n=U4(m,a+8)*2**32+U4(m,a+12);h=16}else if(!n)n=e-a;if(n<h||a+n>e)break;l.push([nam(m,a+4),a+h,a+n]);a+=n}return l};
  const find=(m,b,...path)=>{for(const p of path){if(!b)return null;b=boxes(m,b[1],b[2]).find(x=>x[0]===p)}return b||null};
  const hex=v=>v.toString(16).padStart(2,'0'),two=v=>String(v).padStart(2,'0');
  function codecOf(m,s){   // s: the sample entry
    const l=boxes(m,s[1]+78,s[2]),get=n=>{const b=l.find(x=>x[0]===n);return b&&m.slice(b[1],b[2])},c=get('avcC'),v=get('hvcC'),p=get('vpcC'),a=get('av1C');
    if(c)return{codec:'avc1.'+hex(c[1])+hex(c[2])+hex(c[3]),description:c};
    if(v){let f=U4(v,2),r=0;for(let i=0;i<32;i++)r=r*2+(f>>>i&1);const t=[...v.slice(6,12)];while(t.length&&!t[t.length-1])t.pop();
      return{codec:['hvc1',['','A','B','C'][v[1]>>6]+(v[1]&31),r.toString(16),(v[1]&32?'H':'L')+v[12],...t.map(x=>x.toString(16))].join('.'),description:v}}
    if(p)return{codec:'vp09.'+[p[4],p[5],p[6]>>4].map(two).join('.')};
    if(a)return{codec:'av01.'+(a[1]>>5)+'.'+two(a[1]&31)+(a[2]&128?'H':'M')+'.'+(a[2]&64?a[2]&32?'12':'10':'08')};
    throw new Error('codec '+s[0]);
  }
  // where every picture or piece of sound lies in the file
  function places(m,sb){
    const sz=find(m,sb,'stsz'),n=U4(m,sz[1]+8),one=U4(m,sz[1]+4),size=i=>one||U4(m,sz[1]+12+4*i),off=new Float64Array(n),x=find(m,sb,'stsc'),o=find(m,sb,'stco')||find(m,sb,'co64'),big=o[0]==='co64',k=U4(m,x[1]+4),ch=U4(m,o[1]+4);let i=0,r=0;
    for(let c=0;c<ch&&i<n;c++){while(r+1<k&&U4(m,x[1]+8+12*(r+1))<=c+1)r++;let at=big?U4(m,o[1]+8+8*c)*2**32+U4(m,o[1]+12+8*c):U4(m,o[1]+8+4*c);for(let j=U4(m,x[1]+12+12*r);j>0&&i<n;j--){off[i]=at;at+=size(i++)}}
    return{n,size,off};
  }
  async function open(blob){
    let m=null;const read=async(a,n)=>new Uint8Array(await blob.slice(a,a+n).arrayBuffer());
    for(let at=0;at+8<=blob.size;){const h=await read(at,16);let n=U4(h,0);if(n===1)n=U4(h,8)*2**32+U4(h,12);else if(!n)n=blob.size-at;if(n<8)break;if(nam(h,4)==='moov'){m=await read(at,n);break}at+=n}
    if(!m)throw new Error('no moov');
    const top=['moov',8,m.length],mv=find(m,top,'mvhd'),mts=U4(m,mv[1]+(m[mv[1]]?20:12)),kind=t=>{const h=find(m,t,'mdia','hdlr');return h?nam(m,h[1]+8):''},tr=boxes(m,8,m.length).filter(b=>b[0]==='trak'),t=tr.find(t=>kind(t)==='vide');
    if(!t||find(m,top,'mvex'))throw new Error('no plain video track');
    const md=find(m,t,'mdia','mdhd'),ts=U4(m,md[1]+(m[md[1]]?20:12)),sb=find(m,t,'mdia','minf','stbl'),tb=n=>find(m,sb,n),sd=tb('stsd'),en=boxes(m,sd[1]+8,sd[2]);if(en.length!==1)throw new Error('several formats');
    const conf=codecOf(m,en[0]),w=U2(m,en[0][1]+24),h=U2(m,en[0][1]+26);
    // how the picture has to be turned
    const tk=find(m,t,'tkhd'),mx=tk[1]+(m[tk[1]]?52:40),I=a=>U4(m,a)|0,a=Math.sign(I(mx)),b=Math.sign(I(mx+4)),c=Math.sign(I(mx+12)),d=Math.sign(I(mx+16)),turn={'1,0,0,1':0,'0,1,-1,0':90,'-1,0,0,-1':180,'0,-1,1,0':270}[[a,b,c,d].join()];if(turn==null)throw new Error('mirrored');
    // where the film begins: files can start with a pause or skip the first pictures
    let shift=0;const el=find(m,t,'edts','elst');if(el){const v=m[el[1]],k=U4(m,el[1]+4),z=v?20:12;let real=0;for(let i=0;i<k;i++){const p=el[1]+8+i*z,len=v?U4(m,p)*2**32+U4(m,p+4):U4(m,p),at=v?I(p+8)*2**32+U4(m,p+12):I(p+4),speed=I(p+(v?16:8));if(at===-1)shift+=len/mts;else{if(real++||speed!==65536)throw new Error('cut film');shift-=at/ts}}}
    // the table of pictures
    const{n,size,off}=places(m,sb),pts=new Float64Array(n),key=new Uint8Array(n);if(!n)throw new Error('empty');
    {const x=tb('stts');let i=0,at=0;for(let k=0;k<U4(m,x[1]+4);k++){const c=U4(m,x[1]+8+8*k),d=U4(m,x[1]+12+8*k);for(let j=0;j<c&&i<n;j++){pts[i++]=at;at+=d}}}
    {const x=tb('ctts');if(x){let i=0;for(let k=0;k<U4(m,x[1]+4);k++){const c=U4(m,x[1]+8+8*k),d=I(x[1]+12+8*k);for(let j=0;j<c&&i<n;j++)pts[i++]+=d}}}
    for(let i=0;i<n;i++)pts[i]=pts[i]/ts+shift;
    {const x=tb('stss');if(x)for(let k=0;k<U4(m,x[1]+4);k++)key[U4(m,x[1]+8+4*k)-1]=1;else key.fill(1)}
    const times=Float64Array.from(pts).sort();
    return{w:turn%180?h:w,h:turn%180?w:h,turn,times,codec:conf.codec,sound:tr.some(t=>kind(t)==='soun'),frames,soundFile};

    // only the sound, as a small file of its own: a long video is too large to be read as a whole for that
    function soundFile(){
      for(const t of tr)if(kind(t)==='soun'){
        const sb=find(m,t,'mdia','minf','stbl'),d=find(m,sb,'stsd'),e=boxes(m,d[1]+8,d[2])[0];if(e[0]!=='mp4a')continue;const{n,size,off}=places(m,sb),h=find(m,t,'mdia','mdhd'),ts=U4(m,h[1]+(m[h[1]]?20:12)),x=find(m,sb,'stts'),durs=[],sizes=[],chunks=[],parts=[];
        for(let k=0;k<U4(m,x[1]+4);k++)for(let j=U4(m,x[1]+8+8*k);j>0;j--)durs.push(U4(m,x[1]+12+8*k));
        const el=find(m,t,'edts','elst'),lead=el&&U4(m,el[1]+4)===1&&!m[el[1]]?Math.max(0,I(el[1]+12)):0;let at=0;
        for(let i=0;i<n;){let j=i,z=0;while(j<n&&off[j]===off[i]+z){z+=size(j);sizes.push(size(j));j++}chunks.push([i,j-i,at]);parts.push(blob.slice(off[i],off[i]+z));at+=z;i=j}
        const len=Math.round((durs.reduce((a,b)=>a+b,0)-lead)/ts*TS),A={ts,durs,sizes,chunks,head:full('smhd',0,0,n4(0)),entry:m.slice(e[1]-8,e[2])},head=()=>u8(box('ftyp',blob.type.includes('quicktime')?'qt  ':'isom',n4(512),'isomqt  mp41'),box('moov',full('mvhd',0,0,n4(0,0,TS,len,65536),n2(256,0),n4(0,0),UNIT,n4(0,0,0,0,0,0),n4(2)),track(1,'soun',len,lead,A)),n4(at+8),'mdat'),q=head().length;
        chunks.forEach(c=>{c[2]+=q});return new Blob([head(),...parts],{type:'audio/mp4'});
      }
      return null;
    }

    function frames(){
      let dec=null,q=[],next=0,fed=0,came=0,ended=false,last=null,err=null,wake=null,buf=null,b0=0;
      const data=async i=>{const a=off[i],s=size(i);if(!buf||a<b0||a+s>b0+buf.length){b0=a;buf=await read(a,Math.max(s,3e6))}return buf.subarray(a-b0,a-b0+s)};
      const close=()=>{q.forEach(f=>f.close());q=[];if(dec&&dec.state!=='closed')dec.close();dec=null};
      async function start(t){
        close();let k=0;for(let i=0;i<n;i++)if(key[i]&&pts[i]<=t+1e-3&&pts[i]>=pts[k])k=i;while(!key[k]&&k<n-1)k++;   // the last complete picture before t: the others only describe changes
        next=k;fed=came=0;ended=false;err=null;const c={...conf,codedWidth:w,codedHeight:h};if(!(await VideoDecoder.isConfigSupported(c)).supported)throw new Error('cannot read '+conf.codec);
        const me=dec=new VideoDecoder({output:f=>{if(me!==dec){f.close();return}came++;q.push(f);if(wake)wake()},error:e=>{if(me===dec){err=e;if(wake)wake()}}});dec.configure(c);
      }
      return{close,async at(t){
        if(!dec||t<last-1e-3)await start(t);last=t;
        for(;;){
          if(err)throw err;while(q.length>1&&q[1].timestamp/1e6<=t+2e-3)q.shift().close();
          if(q.length>1||ended&&q.length)return q[0];if(ended)throw new Error('no picture');
          if(next<n&&fed-came<30&&dec.decodeQueueSize<8){const i=next++,d=await data(i);if(!dec)throw new Error('closed');fed++;dec.decode(new EncodedVideoChunk({type:key[i]?'key':'delta',timestamp:Math.round(pts[i]*1e6),data:d}));continue}
          if(next>=n){await dec.flush();ended=true;continue}
          const c=came;await new Promise((y,no)=>{const z=setTimeout(()=>no(new Error('reading stopped')),6000);wake=()=>{clearTimeout(z);wake=null;y()};if(came>c||err)wake()});
        }
      }};
    }
  }

  /* ---- writing ---- */
  const TS=90000,runs=l=>{const o=[];for(const v of l){const e=o[o.length-1];if(e&&e[1]===v)e[0]++;else o.push([1,v])}return o};
  const UNIT=n4(65536,0,0,0,65536,0,0,0,0x40000000);
  function track(id,k,len,lead,s){   // s: {ts, kind, entry, sizes, durs, shifts, keys, chunks: [first, count, place], w, h, head}
    const table=box('stbl',full('stsd',0,0,n4(1),s.entry),(r=>full('stts',0,0,n4(r.length,...r.flat())))(runs(s.durs)),...s.shifts&&s.shifts.some(Boolean)?[(r=>full('ctts',0,0,n4(r.length,...r.flat())))(runs(s.shifts))]:[],...s.keys?[full('stss',0,0,n4(s.keys.length,...s.keys))]:[],
      (r=>full('stsc',0,0,n4(r.length,...r.flat())))(s.chunks.map((c,i)=>[i+1,c[1],1]).filter((c,i,l)=>!i||l[i-1][1]!==c[1])),full('stsz',0,0,n4(0,s.sizes.length,...s.sizes)),full('stco',0,0,n4(s.chunks.length,...s.chunks.map(c=>c[2]))));
    return box('trak',full('tkhd',0,3,n4(0,0,id,0,len,0,0),n2(0,0,k==='soun'?256:0,0),UNIT,n4((s.w||0)*65536,(s.h||0)*65536)),box('edts',full('elst',0,0,n4(1,len,lead,65536))),
      box('mdia',full('mdhd',0,0,n4(0,0,s.ts,s.durs.reduce((a,b)=>a+b,0)),n2(0x55c4,0)),full('hdlr',0,0,n4(0),k,n4(0,0,0),(k==='vide'?'Video':'Sound')+'\0'),box('minf',s.head,box('dinf',full('dref',0,0,n4(1),full('url ',0,1))),table)));
  }
  function mp4(v,a,total){
    // Pictures can be stored in another order than they are shown. stored: when each one is due for reading, shift: how much later it is shown
    const show=v.l.map(c=>Math.round(c.t*TS)),due=show.slice().sort((x,y)=>x-y),lag=Math.max(0,...due.map((d,i)=>d-show[i])),end=Math.round(total*TS);
    const V={ts:TS,w:v.W,h:v.H,durs:due.map((d,i)=>Math.max(1,(i+1<due.length?due[i+1]:end)-d)),shifts:show.map((s,i)=>s-due[i]+lag),sizes:v.l.map(c=>c.d.length),keys:v.l.map((c,i)=>c.key?i+1:0).filter(Boolean),chunks:[],head:full('vmhd',0,1,n2(0,0,0,0)),
      entry:box(v.name,n4(0),n2(0,1),n4(0,0,0,0),n2(v.W,v.H),n4(72<<16,72<<16,0),n2(1),new Uint8Array(32),n2(24,65535),box(v.conf,v.desc),...v.color?[box('colr','nclx',n2(1,1,v.color),new Uint8Array([0]))]:[])};
    const A=a&&{ts:a.rate,durs:a.l.map(()=>a.step),sizes:a.l.map(c=>c.length),chunks:[],head:full('smhd',0,0,n4(0)),entry:box(a.name,n4(0),n2(0,1),n4(0,0),n2(a.ch,16),n4(0),n4(a.rate*65536),a.box)};
    // half a second of pictures, half a second of sound, and so on
    const parts=[];let i=0,j=0,at=0;const take=(T,l,from,to,get)=>{if(to<=from)return;T.chunks.push([from,to-from,at]);for(let k=from;k<to;k++){const d=get(l[k]);parts.push(d);at+=d.length}};
    for(let s=.5;i<v.l.length||A&&j<a.l.length;s+=.5){let e=i;while(e<v.l.length&&due[e]<s*TS)e++;take(V,v.l,i,e,c=>c.d);i=e;if(A){let e=j;while(e<a.l.length&&e*a.step<s*a.rate)e++;take(A,a.l,j,e,c=>c);j=e}if(s>total+60)break}
    const head=()=>u8(box('ftyp','isom',n4(512),'isomiso2avc1mp41'),box('moov',full('mvhd',0,0,n4(0,0,TS,end,65536),n2(256,0),n4(0,0),UNIT,n4(0,0,0,0,0,0),n4(A?3:2)),track(1,'vide',end,lag,V),...A?[track(2,'soun',end,a.lead,A)]:[]),n4(at+8),'mdat');
    const z=head().length;[V,A].forEach(T=>T&&T.chunks.forEach(c=>{c[2]+=z}));return new Blob([head(),...parts],{type:'video/mp4'});
  }
  const wait=(e,max)=>new Promise(r=>{const f=()=>e.encodeQueueSize<=max||e.state==='closed'?r():setTimeout(f,2);f()});
  async function findVideo(W,H,rate,bits){
    if(typeof VideoEncoder==='undefined'||typeof VideoFrame==='undefined')throw new Error('no VideoEncoder');
    for(const codec of['avc1.640033','avc1.640034','avc1.640028','avc1.4d0033','avc1.42e033','avc1.42e028']){const c={codec,width:W,height:H,bitrate:Math.round(bits),framerate:rate,latencyMode:'quality',avc:{format:'avc'}};try{if((await VideoEncoder.isConfigSupported(c)).supported)return c}catch(e){}}
    throw new Error('no H.264 at this size');
  }
  async function findSound(rate,ch){
    if(typeof AudioEncoder==='undefined')throw new Error('no AudioEncoder');
    for(const codec of['mp4a.40.2','opus']){const c={codec,sampleRate:rate,numberOfChannels:ch,bitrate:192000};try{if((await AudioEncoder.isConfigSupported(c)).supported)return c}catch(e){}}
    throw new Error('no sound encoder');
  }
  async function encodeSound(b,alive){
    const rate=b.sampleRate,ch=Math.min(2,b.numberOfChannels),c=await findSound(rate,ch),l=[];let err=null,desc=null;
    const enc=new AudioEncoder({output:(k,m)=>{const d=new Uint8Array(k.byteLength);k.copyTo(d);l.push(d);if(m&&m.decoderConfig&&m.decoderConfig.description)desc=bytes(m.decoderConfig.description)},error:e=>{err=e}});enc.configure(c);
    for(let i=0;i<b.length&&!err;i+=9600){
      if(!alive()){enc.close();throw new Error('stop')}const n=Math.min(9600,b.length-i),d=new Float32Array(n*ch);for(let k=0;k<ch;k++)d.set(b.getChannelData(k).subarray(i,i+n),k*n);
      const a=new AudioData({format:'f32-planar',sampleRate:rate,numberOfFrames:n,numberOfChannels:ch,timestamp:Math.round(i/rate*1e6),data:d});enc.encode(a);a.close();await wait(enc,20);
    }
    if(err)throw err;await enc.flush();enc.close();if(err)throw err;if(!l.length)throw new Error('no sound came');
    if(c.codec==='opus'){const h=desc&&desc.length>=19?desc:null,pre=h?h[10]|h[11]<<8:312;return{l,rate:48000,ch,step:960,lead:pre,name:'Opus',box:box('dOps',new Uint8Array([0,ch]),n2(pre),n4(rate),n2(0),new Uint8Array([0]))}}
    // AAC. The description is written here, because Safari's was wrong for a while (WebKit bug 302253). Encoders put a little silence in front, which the player has to skip: seen from how much more came out than went in
    const f=[96000,88200,64000,48000,44100,32000,24000,22050,16000,12000,11025,8000].indexOf(rate);if(f<0)throw new Error('sample rate');const more=l.length*1024-b.length,lead=more>=2112?2112:more>=1024?1024:0;
    const asc=new Uint8Array([2<<3|f>>1,(f&1)<<7|ch<<3]),tag=(t,...p)=>{const d=u8(...p);return u8(new Uint8Array([t,128,128,128,d.length]),d)};
    return{l,rate,ch,step:1024,lead,name:'mp4a',box:full('esds',0,0,tag(3,n2(0),new Uint8Array([0]),tag(4,new Uint8Array([0x40,0x15,0,0,0]),n4(192000,192000),tag(5,asc)),tag(6,new Uint8Array([2]))))};
  }
  async function make({W,H,rate=30,bits,times,total,draw,sound,alive=()=>true}){
    const c=await findVideo(W,H,rate,bits),a=sound?await encodeSound(sound,alive):null,l=[];let err=null,desc=null,color=0;
    const enc=new VideoEncoder({output:(k,m)=>{const d=new Uint8Array(k.byteLength);k.copyTo(d);l.push({d,t:k.timestamp/1e6,key:k.type==='key'});const g=m&&m.decoderConfig;if(g&&g.description&&!desc){desc=bytes(g.description).slice();const x=g.colorSpace&&g.colorSpace.matrix;color=x==='bt709'?1:x==='smpte170m'||x==='bt470bg'?6:0}},error:e=>{err=e}});
    enc.configure(c);let key=-9;
    try{
      for(let i=0;i<times.length;i++){
        if(!alive())throw new Error('stop');const p=await draw(i);if(err)throw err;const t=times[i],e=i+1<times.length?times[i+1]:total,f=new VideoFrame(p,{timestamp:Math.round(t*1e6),duration:Math.round((e-t)*1e6),alpha:'discard'}),k=t-key>=2;if(k)key=t;enc.encode(f,{keyFrame:k});f.close();await wait(enc,3);
      }
      if(err)throw err;await enc.flush();if(err)throw err;
    }finally{if(enc.state!=='closed')enc.close()}
    if(l.length!==times.length||!desc)throw new Error('pictures are missing: '+l.length+' of '+times.length);
    return mp4({W,H,l,name:'avc1',conf:'avcC',desc,color},a,total);
  }
  return{open,make,findVideo,findSound};
})();
if(typeof module!=='undefined')module.exports=Film;
