/* Noise reduction that keeps the structure: a small network that has learned to tell grain from texture (see PROJECT.md).
   It runs on the graphics chip of this device; no picture leaves it. The trained numbers are in denoise.bin.
   Denoise.run(source, w, h, alive) gives a cleaned copy of size w x h, or null when this device can't do it or alive() is false. */
const Denoise=(()=>{
  const M=64,T=768;   // border around every tile that is worked out but thrown away, and the tile itself
  let cv=null,gl=null,bad=false,net=null,loading=null,progs=new Map(),tx=null,line=Promise.resolve();
  const VS='#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0,1);}';
  // the file: length of the description (4 bytes), the description, then per layer a scale for every output channel, its bias, and the weights as bytes
  async function load(){
    const b=await(await fetch('denoise.bin')).arrayBuffer(),n=new DataView(b).getUint32(0,true),d=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));let at=4+n;
    const f=k=>{const v=new Float32Array(b.slice(at,at+4*k));at+=4*k;return v};
    for(const l of d.layers){const s=f(l.o),bias=f(l.o),q=new Int8Array(b,at,l.o*l.i*l.k*l.k);at+=q.length;l.w=(o,i,y,x)=>o<l.o&&i<l.i?q[((o*l.i+i)*l.k+y)*l.k+x]*s[o]:0;l.b=o=>o<l.o?bias[o]:0}
    return d;
  }
  function start(){
    if(gl&&!gl.isContextLost())return true;if(bad)return false;
    cv=document.createElement('canvas');gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false});progs=new Map();tx=null;if(net)net.layers.forEach(l=>l.u=null);
    if(!gl||!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'))||gl.getParameter(gl.MAX_DRAW_BUFFERS)<4){bad=true;gl=null;return false}
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    return true;
  }
  function program(key,src){
    let p=progs.get(key);if(p)return p;p=gl.createProgram();
    for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,src()]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));gl.attachShader(p,x)}
    gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
    gl.useProgram(p);const u={p};for(const n of['org','lim','siz','lo','to'])u[n]=gl.getUniformLocation(p,n);['src','add'].forEach((n,i)=>gl.uniform1i(gl.getUniformLocation(p,n),i));for(let i=0;i<4;i++){const k=gl.getUniformBlockIndex(p,'W'+i);if(k!==gl.INVALID_INDEX)gl.uniformBlockBinding(p,k,i)}
    progs.set(key,u);return u;
  }
  /* One layer for up to 4 x 4 channels at once. inp: 'img' the picture (size halved), 'down' halves the size, 'up' doubles it, '' keeps it.
     relu: what falls below 0 becomes 0. add: the values of another layer are added */
  const layer=(S,k,out,inp,relu,add)=>()=>{
    const s=[],K=k*k*S,r=[...Array(out).keys()];
    s.push('#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DArray;',inp==='img'?'uniform sampler2D src;':'uniform sampler2DArray src;','uniform sampler2DArray add;uniform ivec2 org,lim;uniform vec2 siz;uniform int lo;');
    r.forEach(i=>s.push(`layout(std140) uniform W${i}{mat4 m${i}[${K}];vec4 b${i};};layout(location=${i}) out vec4 o${i};`));
    s.push('void main(){ivec2 p=ivec2(gl_FragCoord.xy),q;vec4 v;'+r.map(i=>`vec4 s${i}=b${i};`).join(''));let n=0;const use=()=>{s.push(r.map(i=>`s${i}+=m${i}[${n}]*v;`).join(''));n++};
    if(inp==='up')for(let z=0;z<S;z++){s.push(`v=texture(src,vec3(min((gl_FragCoord.xy*.5),vec2(lim)+.5)/siz,${z}));`);use()}
    else{const st=inp?2:1,o=inp==='img'?-1:inp==='down'?0:-(k-1)/2;
      for(let y=0;y<k;y++)for(let x=0;x<k;x++){
        s.push(inp==='img'?`q=clamp(p*2+org+ivec2(${x+o},${y+o}),ivec2(0),lim);v=vec4(texelFetch(src,q,0).rgb-.5,0.);`:`q=clamp(p*${st}+ivec2(${x+o},${y+o}),ivec2(0),lim);`);
        if(inp==='img')use();else for(let z=0;z<S;z++){s.push(`v=texelFetch(src,ivec3(q,${z}),0);`);use()}}}
    s.push(r.map(i=>(add?`s${i}+=texelFetch(add,ivec3(p,lo+${i}),0);`:'')+`o${i}=${relu?`max(s${i},0.)`:`s${i}`};`).join('')+'}');return s.join('\n');
  };
  /* The end, at full size, in three steps. join: the difference is put on the picture; the fourth value says how much color noise that was.
     even (2, then 4 pixels wide): the network leaves soft color blotches of a few pixels. Colors next to each other become more alike where they differ by no more than the noise that was found there,
     and never across an edge in brightness. So a photo without color noise keeps its colors. The brightness isn't touched.
     The last step gives the picture its transparency back; a trace of noise hides the 256 steps in smooth areas. */
  const HEAD='#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DArray;uniform sampler2DArray src;uniform sampler2D add;uniform ivec2 org,lim,to;uniform int lo;out vec4 o;\nfloat Y(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}\n';
  const join=()=>HEAD+`void main(){ivec2 g=ivec2(gl_FragCoord.xy);vec3 s=texelFetch(add,min(g+org,lim),0).rgb;int k=(g.x&1)+2*(g.y&1);g/=2;
vec3 d=vec3(texelFetch(src,ivec3(g,0),0)[k],texelFetch(src,ivec3(g,1),0)[k],texelFetch(src,ivec3(g,2),0)[k]),c=clamp(s+d,0.,1.);d=c-s;d=(d-Y(d))*64.;o=vec4(c,dot(d,d));}`;
  const even=(st,end)=>()=>HEAD+`float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec4 at(ivec2 p){return texelFetch(src,ivec3(clamp(p,ivec2(0),${end?'org':'lim'}),0),0);}
void main(){ivec2 f=ivec2(gl_FragCoord.xy),g=${end?'ivec2(f.x,lo-1-f.y)+lim':'f'};vec4 m=at(g);float n=m.a,b=Y(m.rgb);vec3 C=m.rgb-b,s=vec3(0);
${end?'':'n=0.;for(int j=-2;j<3;j++)for(int i=-2;i<3;i++)n+=at(g+3*ivec2(i,j)).a;n=sqrt(n/25.)/64.;'}
float w=0.,k=1.1*n+.0008;k=.5/(k*k);
for(int j=-2;j<3;j++)for(int i=-2;i<3;i++){vec3 c=at(g+${st}*ivec2(i,j)).rgb;float y=Y(c),e;c-=y;vec3 d=c-C;y-=b;e=(i==0?6.:abs(i)==1?4.:1.)*(j==0?6.:abs(j)==1?4.:1.)*exp(-dot(d,d)*k-y*y*78.);s+=e*c;w+=e;}
s=s/w+b;${end?'ivec2 p=ivec2(f.x,lo-1-f.y)+to;float a=texelFetch(add,min(p,textureSize(add,0)-1),0).a;o=vec4(clamp(s+(hash(vec2(p))-.5)/255.,0.,1.)*a,a);':'o=vec4(s,n);'}}`;
  const sheet=(n,layers)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);for(const q of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D_ARRAY,q,gl.LINEAR);for(const q of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D_ARRAY,q,gl.CLAMP_TO_EDGE);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY,1,gl.RGBA16F,n,n,layers);return{t,n,layers,f:[]}};
  // where a pass draws to: four layers of a sheet at once
  function aim(d,at,n){
    let f=d.f[at];if(!f){f=d.f[at]=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);for(let i=0;i<n;i++)gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,d.t,0,at+i);gl.drawBuffers([...Array(n).keys()].map(i=>gl.COLOR_ATTACHMENT0+i));
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error('no drawing to numbers')}
    gl.bindFramebuffer(gl.FRAMEBUFFER,f);
  }
  function weights(l,S,out){   // as 4 x 4 blocks, in the order the shader reads them
    const k=l.k,v=new Float32Array(16*k*k*S+4);let n=0;
    for(let y=0;y<k;y++)for(let x=0;x<k;x++)for(let z=0;z<S;z++)for(let i=0;i<4;i++)for(let o=0;o<4;o++)v[n++]=l.w(out*4+o,z*4+i,y,x);
    for(let o=0;o<4;o++)v[n++]=l.b(out*4+o);const b=gl.createBuffer();gl.bindBuffer(gl.UNIFORM_BUFFER,b);gl.bufferData(gl.UNIFORM_BUFFER,v,gl.STATIC_DRAW);return b;
  }
  function pass(l,inp,src,dst,w,h,sw,sh,o={}){   // w,h: size of the result, sw,sh: of what is read
    const S=Math.ceil(l.i/4),O=Math.ceil(l.o/4);if(!l.u)l.u=[...Array(O).keys()].map(i=>weights(l,S,i));
    gl.activeTexture(gl.TEXTURE0);if(inp==='img')gl.bindTexture(gl.TEXTURE_2D,src);else gl.bindTexture(gl.TEXTURE_2D_ARRAY,src.t);if(o.add){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D_ARRAY,o.add.t)}
    gl.viewport(0,0,w,h);
    for(let at=0;at<O;at+=4){
      const n=Math.min(4,O-at),u=program([S,l.k,n,inp,!!o.relu,!!o.add].join(),layer(S,l.k,n,inp,o.relu,o.add));gl.useProgram(u.p);
      aim(dst,at,n);for(let i=0;i<n;i++)gl.bindBufferBase(gl.UNIFORM_BUFFER,i,l.u[at+i]);
      gl.uniform2i(u.org,...(o.org||[0,0]));gl.uniform2i(u.lim,sw-1,sh-1);gl.uniform2f(u.siz,src.n||1,src.n||1);gl.uniform1i(u.lo,at);gl.drawArrays(gl.TRIANGLES,0,3);
    }
  }
  function tile(img,W,H,x,y,w,h){   // x,y,w,h: the part that is wanted
    const x0=Math.max(0,x-M),y0=Math.max(0,y-M),up=v=>Math.ceil(v/8)*8,rw=up(Math.min(W,x+w+M)-x0),rh=up(Math.min(H,y+h+M)-y0),[a,b,d]=net.c.map(v=>v/4),L=net.layers;let i=0;
    if(!tx){const n=T+2*M;tx=[[a,2],[b,4],[d,8]].map(([k,q])=>[0,1,2].map(()=>sheet(n/q,k)));tx.push(sheet(n/2,3),[sheet(n,1),sheet(n,1)])}
    const[A,B,D,out,big]=tx,z=[[rw/2,rh/2],[rw/4,rh/4],[rw/8,rh/8]];
    const blocks=(s,at,n)=>{for(let j=0;j<n;j++){const[p,q,r]=[s[0],s[1],s[2]],e=z[at];pass(L[i++],'',p,q,...e,...e,{relu:1});pass(L[i++],'',q,r,...e,...e,{add:p});s[0]=r;s[2]=p}};   // the result is always in s[0]
    pass(L[i++],'img',img,A[0],...z[0],W,H,{relu:1,org:[x0,y0]});blocks(A,0,net.n[0]);
    pass(L[i++],'down',A[0],B[0],...z[1],...z[0],{relu:1});blocks(B,1,net.n[1]);
    pass(L[i++],'down',B[0],D[0],...z[2],...z[1],{relu:1});blocks(D,2,net.n[2]);
    pass(L[i++],'up',D[0],B[1],...z[1],...z[2],{add:B[0]});[B[0],B[1]]=[B[1],B[0]];blocks(B,1,net.n[3]);
    pass(L[i++],'up',B[0],A[1],...z[0],...z[1],{add:A[0]});[A[0],A[1]]=[A[1],A[0]];blocks(A,0,net.n[4]);
    pass(L[i++],'',A[0],out,...z[0],...z[0]);
    const read=(t,p)=>{gl.useProgram(p.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,t.t);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,img)},[one,two]=big;
    let u=program('join',join);read(out,u);aim(one,0,1);gl.viewport(0,0,rw,rh);gl.uniform2i(u.org,x0,y0);gl.uniform2i(u.lim,W-1,H-1);gl.drawArrays(gl.TRIANGLES,0,3);
    u=program('even2',even(2));read(one,u);aim(two,0,1);gl.uniform2i(u.lim,rw-1,rh-1);gl.drawArrays(gl.TRIANGLES,0,3);
    u=program('even4',even(4,true));read(two,u);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,cv.height-h,w,h);
    gl.uniform2i(u.to,x,y);gl.uniform2i(u.lim,x-x0,y-y0);gl.uniform2i(u.org,rw-1,rh-1);gl.uniform1i(u.lo,cv.height);gl.drawArrays(gl.TRIANGLES,0,3);
  }
  async function work(src,w,h,alive){
    if(!net)net=await(loading=loading||load().catch(e=>{loading=null;throw e}));
    if(!alive()||!start())return null;const m=Math.min(8192,gl.getParameter(gl.MAX_TEXTURE_SIZE));if(Math.max(w,h)>m)return null;
    const o=document.createElement('canvas');o.width=w;o.height=h;const x=o.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(src,0,0,w,h);
    const img=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,img);for(const q of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,q,gl.NEAREST);for(const q of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,o);if(cv.width!==T||cv.height!==T)cv.width=cv.height=T;x.globalCompositeOperation='copy';let ok=true;
    try{
      for(let q=0;ok&&q<h;q+=T)for(let p=0;ok&&p<w;p+=T){
        const a=Math.min(T,w-p),b=Math.min(T,h-q);tile(img,w,h,p,q,a,b);x.save();x.beginPath();x.rect(p,q,a,b);x.clip();x.drawImage(cv,0,0,a,b,p,q,a,b);x.restore();
        await new Promise(r=>setTimeout(r));ok=alive()&&!gl.isContextLost();   // between the tiles the app can move on
      }
    }finally{gl.deleteTexture(img)}
    if(!ok){o.width=0;return null}return o;
  }
  // big sheets are only kept while there is something to do
  function rest(){if(gl&&tx){tx.flat().forEach(d=>{d.f.forEach(f=>gl.deleteFramebuffer(f));gl.deleteTexture(d.t)});tx=null;cv.width=cv.height=1}}
  let n=0;
  const run=(src,w,h,alive=()=>true)=>{n++;const r=line.then(()=>work(src,Math.round(w),Math.round(h),alive)).catch(e=>{console.error(e);return null}).finally(()=>{if(!--n)rest()});line=r;return r};
  return{run,ok:()=>!!start()};
})();
