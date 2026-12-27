/* Exported files get a date inside, because the Photos app sorts by it: pictures by Exif DateTimeOriginal, videos by the time in their header (mvhd). Without one, a picture counts from the moment it is saved,
   but a video from the moment it was recorded, so the videos of a carousel came before its pictures.
   Stamp.put(blob, 'png' | 'jpg' | 'mp4' | ..., date) gives the same file with that date. What it doesn't know, it gives back as it is. */
const Stamp=(()=>{
  const enc=s=>Uint8Array.from(s,c=>c.charCodeAt(0)),p2=v=>String(v).padStart(2,'0'),be=(v,n)=>Array.from({length:n},(_,i)=>Math.floor(v/2**(8*(n-1-i)))%256),read=async(b,a,n)=>new Uint8Array(await b.slice(a,a+n).arrayBuffer()),u32=(b,i)=>((b[i]<<24)|(b[i+1]<<16)|(b[i+2]<<8)|b[i+3])>>>0,name=(b,i)=>String.fromCharCode(b[i],b[i+1],b[i+2],b[i+3]);
  const zone=d=>{const m=-d.getTimezoneOffset(),a=Math.abs(m);return(m<0?'-':'+')+p2(a/60|0)+':'+p2(a%60)},day=(d,s)=>[d.getFullYear(),p2(d.getMonth()+1),p2(d.getDate())].join(s),time=d=>[d.getHours(),d.getMinutes(),d.getSeconds()].map(p2).join(':');
  // Exif is a small TIFF file: a list of entries of 12 bytes, texts longer than 4 bytes stand behind it
  function exif(d){
    const t=day(d,':')+' '+time(d),z=zone(d),list=(at,l,more)=>{let end=at+2+12*l.length+4;const a=be(l.length,2),b=[];l.forEach(([tag,v])=>{if(typeof v==='number'){a.push(...be(tag,2),...be(4,2),...be(1,4),...be(v,4));return}
      const s=[...enc(v),0];a.push(...be(tag,2),...be(2,2),...be(s.length,4));if(s.length<=4)a.push(...s,...Array(4-s.length).fill(0));else{if((end+b.length)%2)b.push(0);a.push(...be(end+b.length,4));b.push(...s)}});return[...a,...be(0,4),...b]};
    const one=at=>list(8,[[0x0132,t],[0x8769,at]]),n=8+one(0).length;return Uint8Array.from([0x4d,0x4d,0,42,0,0,0,8,...one(n),...list(n,[[0x9003,t],[0x9004,t],[0x9010,z],[0x9011,z],[0x9012,z],[0x9291,'000'],[0x9292,'000']])]);
  }
  let T=null;const crc=b=>{if(!T)T=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});let c=0xffffffff;for(const v of b)c=T[(c^v)&255]^(c>>>8);return(c^0xffffffff)>>>0};
  async function png(b,d){
    const chunk=(n,v)=>{const q=Uint8Array.from([...enc(n),...v]);return Uint8Array.from([...be(v.length,4),...q,...be(crc(q),4)])},out=[b.slice(0,8)],iso=day(d,'-')+'T'+time(d)+zone(d);
    for(let at=8;at<b.size;){
      const h=await read(b,at,30),n=12+u32(h,0),k=name(h,4);
      if(k==='IDAT')return new Blob([...out,chunk('eXIf',exif(d)),chunk('iTXt',enc('XML:com.adobe.xmp\0\0\0\0\0<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:exif="http://ns.adobe.com/exif/1.0/" xmlns:photoshop="http://ns.adobe.com/photoshop/1.0/" exif:DateTimeOriginal="'+iso+'" photoshop:DateCreated="'+iso+'"/></rdf:RDF></x:xmpmeta>')),b.slice(at)],{type:b.type});
      if(k!=='eXIf'&&!(k==='iTXt'&&name(h,8)==='XML:'))out.push(b.slice(at,at+n));at+=n;
    }
    return b;
  }
  async function jpg(b,d){
    const x=[...enc('Exif\0\0'),...exif(d)],own=Uint8Array.from([0xff,0xe1,...be(x.length+2,2),...x]),out=[b.slice(0,2)];let at=2,put=false;
    for(;;){
      const h=await read(b,at,10);if(h[0]!==0xff)return b;const app=h[1]>=0xe0&&h[1]<=0xef||h[1]===0xfe,n=2+h[2]*256+h[3];
      if(!put&&h[1]!==0xe0){out.push(own);put=true}   // right behind the JFIF mark
      if(!app)return new Blob([...out,b.slice(at)],{type:b.type});
      if(!(h[1]===0xe1&&name(h,4)==='Exif'))out.push(b.slice(at,at+n));at+=n;
    }
  }
  async function mp4(b,d){
    const s=Math.floor(d/1000)+2082844800;   // MP4 counts from 1904
    const walk=(m,a,e)=>{while(a+8<=e){const n=u32(m,a),k=name(m,a+4);if(n<8||a+n>e)return;if(k==='trak'||k==='mdia')walk(m,a+8,a+n);else if(k==='mvhd'||k==='tkhd'||k==='mdhd'){const w=m[a+8]?8:4;m.set(be(s,w),a+12);m.set(be(s,w),a+12+w)}a+=n}};
    for(let at=0;at+8<=b.size;){
      const h=await read(b,at,16);let n=u32(h,0);if(n===1)n=u32(h,8)*2**32+u32(h,12);if(!n)n=b.size-at;if(n<8)return b;
      if(name(h,4)==='moov'){const m=await read(b,at,n);walk(m,8,m.length);return new Blob([b.slice(0,at),m,b.slice(at+n)],{type:b.type})}at+=n;
    }
    return b;
  }
  const put=async(b,ext,d)=>{try{const f={png,jpg,mp4}[ext];return f?await f(b,d):b}catch(e){console.error(e);return b}};
  return{put};
})();
if(typeof module!=='undefined')module.exports=Stamp;
