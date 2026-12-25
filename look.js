'use strict';
/* Photo looks: Lightroom-style light and colour controls, run on the graphics chip (WebGL 2).
   Look values: ex -5..5 (stops), all others -100..100: co hi sh wh bl te ti vi sa.

   How it keeps detail: Highlights and Shadows do not look at each pixel alone. An edge-aware "base" picture (guided filter, worked out once per photo at
   small size) says how bright the area around a pixel is. The whole area is lifted or lowered by the same amount, so texture stays and edges don't glow. */
const LOOK_KEYS=['ex','co','hi','sh','wh','bl','te','ti','vi','sa'];
const lookOn=k=>!!k&&LOOK_KEYS.some(n=>k[n]);
const Look=(()=>{
  const VS='#version 300 es\nin vec2 p;out vec2 t;void main(){t=p*.5+.5;t.y=1.-t.y;gl_Position=vec4(p,0,1);}';
  const FS=`#version 300 es
precision highp float;
uniform sampler2D img,ab;uniform float ex,co,hi,sh,wh,bl,te,ti,vi,sa;in vec2 t;out vec4 o;
const vec3 W=vec3(.2126,.7152,.0722);
vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
vec3 enc(vec3 c){return mix(c*12.92,1.055*pow(max(c,1e-6),vec3(1./2.4))-.055,step(.0031308,c));}
float up(float y){return pow(max(y,0.),1./2.2);}
float dn(float v){return pow(max(v,0.),2.2);}
// brighten with a soft shoulder: middle tones move by full stops, white stays white instead of clipping
float expo(float y){float g=exp2(ex);if(g<=1.)return y*g;const float n=2.5;return g*y/pow(1.+(pow(g,n)-1.)*pow(max(y,0.),n),1./n);}
// colours that got too bright move towards white of the same brightness, so hues don't flip
vec3 fitc(vec3 c,float y){y=clamp(y,0.,1.);float m=max(c.r,max(c.g,c.b));if(m>1.)c=mix(y+(c-y)*(1.-y)/max(m-y,1e-5),min(c,1.),.45);float l=min(c.r,min(c.g,c.b));if(l<0.)c=y+(c-y)*y/max(y-l,1e-5);return clamp(c,0.,1.);}
void main(){
  vec4 s=texture(img,t);vec3 c=lin(s.rgb);
  // white balance, brightness kept
  if(te!=0.||ti!=0.){vec3 g=vec3(exp2(.38*te+.10*ti),exp2(-.22*ti),exp2(-.55*te+.10*ti));float y0=dot(c,W);c*=g;float y1=dot(c,W);c*=y0/max(y1,1e-6);}
  float y=dot(c,W),Y=y;
  vec2 k=texture(ab,t).rg;float b=clamp(k.x*up(dot(lin(s.rgb),W))+k.y,0.,1.);
  Y=expo(Y);b=up(expo(dn(b)));
  // Shadows and Highlights, decided by the area
  float ws=1.-smoothstep(.06,.62,b),wh_=smoothstep(.42,.95,b);
  Y*=exp2(sh*(sh>0.?1.7:1.5)*ws);
  float hg=exp2(hi*(hi>0.?.75:1.02)*wh_);
  Y=hg>1.?hg*Y/pow(1.+(pow(hg,3.)-1.)*pow(Y,3.),1./3.):Y*hg;
  float v=up(Y);
  // Contrast: S-curve around the middle
  const float m=.48;
  if(co>0.){float g=exp2(.62*co);v=v<m?m*pow(v/m,g):1.-(1.-m)*pow(max(1.-v,0.)/(1.-m),g);}else v=m+(v-m)*(1.+.38*co);
  // Whites and Blacks move the two ends
  float q=clamp(v,0.,1.);v+=.24*wh*q*q*q;q=1.-q;v+=.125*bl*q*q*q*q*q*q;
  Y=dn(clamp(v,0.,1.));
  c=y>1e-5?c*(Y/y):vec3(Y);
  // Vibrance: mostly dull colours, gently on skin; Saturation: everything
  if(vi!=0.||sa!=0.){
    float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),sat=(mx-mn)/max(mx,1e-5);
    vec3 e=(c-mn)/max(mx-mn,1e-5);float skin=(1.-smoothstep(.12,.34,abs(e.g-.42)))*step(e.b,.25)*step(.9,e.r);
    float f=(1.+sa)*(1.+vi*(vi>0.?(1.-sat)*(1.-.55*skin)*1.1:(1.-.45*sat)));c=Y+(c-Y)*max(f,0.);}
  c=enc(fitc(c,Y));
  // a trace of noise against banding in skies
  float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;
  o=vec4(clamp(c+n/255.,0.,1.)*s.a,s.a);
}`;
  let cv=null,gl=null,U={},bad=false,max=4096;
  function start(){
    if(gl&&!gl.isContextLost())return true;if(bad)return false;
    cv=document.createElement('canvas');gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false});if(!gl){bad=true;return false}
    const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x};
    try{
      const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(p,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
      U={};['img','ab',...LOOK_KEYS].forEach(n=>U[n]=gl.getUniformLocation(p,n));gl.uniform1i(U.img,0);gl.uniform1i(U.ab,1);max=Math.min(8192,gl.getParameter(gl.MAX_TEXTURE_SIZE));
    }catch(e){console.error(e);bad=true;gl=null;return false}
    return true;
  }
  // guided filter of the photo's brightness with itself, at 256 px: smooth inside areas, sharp at edges
  function base(src,w,h){
    const k=256/Math.max(w,h),W=Math.max(2,Math.round(w*k)),H=Math.max(2,Math.round(h*k)),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(src,0,0,W,H);
    const d=x.getImageData(0,0,W,H).data,n=W*H,I=new Float32Array(n),lut=new Float32Array(256);for(let i=0;i<256;i++){const v=i/255;lut[i]=v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)}
    for(let i=0;i<n;i++)I[i]=Math.pow(.2126*lut[d[4*i]]+.7152*lut[d[4*i+1]]+.0722*lut[d[4*i+2]],1/2.2);
    const R=Math.max(3,Math.round(Math.max(W,H)/18)),box=a=>{
      const t=new Float32Array(n),o=new Float32Array(n);
      for(let y=0;y<H;y++){let s=0,q=0;for(let i=0;i<Math.min(R,W);i++){s+=a[y*W+i];q++}for(let i=0;i<W;i++){if(i+R<W){s+=a[y*W+i+R];q++}if(i-R-1>=0){s-=a[y*W+i-R-1];q--}t[y*W+i]=s/q}}
      for(let i=0;i<W;i++){let s=0,q=0;for(let y=0;y<Math.min(R,H);y++){s+=t[y*W+i];q++}for(let y=0;y<H;y++){if(y+R<H){s+=t[(y+R)*W+i];q++}if(y-R-1>=0){s-=t[(y-R-1)*W+i];q--}o[y*W+i]=s/q}}
      return o};
    const mI=box(I),mII=box(I.map(v=>v*v)),A=new Float32Array(n),B=new Float32Array(n),eps=.012;
    for(let i=0;i<n;i++){const va=Math.max(0,mII[i]-mI[i]*mI[i]);A[i]=va/(va+eps);B[i]=mI[i]*(1-A[i])}
    const a=box(A),b=box(B),o=new Float32Array(n*2);for(let i=0;i<n;i++){o[2*i]=a[i];o[2*i+1]=b[i]}return{o,W,H};
  }
  const bases=new WeakMap();
  // src: image or canvas, key: object the base is remembered for. Returns a new canvas of size w x h, or null when this device can't do it.
  function run(src,key,w,h,look){
    if(!start())return null;const k=Math.min(1,max/Math.max(w,h));w=Math.max(1,Math.round(w*k));h=Math.max(1,Math.round(h*k));
    const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(src,0,0,w,h);   // also applies the photo's rotation and colour profile
    let b=bases.get(key);if(!b){b=base(c,w,h);bases.set(key,b)}
    cv.width=w;cv.height=h;gl.viewport(0,0,w,h);
    const tx=[0,1].map(i=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);for(const q of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE);for(const q of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,q,gl.LINEAR);return t});
    gl.activeTexture(gl.TEXTURE0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
    gl.activeTexture(gl.TEXTURE1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RG16F,b.W,b.H,0,gl.RG,gl.FLOAT,b.o);
    LOOK_KEYS.forEach(n=>gl.uniform1f(U[n],(look[n]||0)/(n==='ex'?1:100)));
    gl.drawArrays(gl.TRIANGLES,0,3);tx.forEach(t=>gl.deleteTexture(t));if(gl.isContextLost())return null;
    x.globalCompositeOperation='copy';x.drawImage(cv,0,0);x.globalCompositeOperation='source-over';return c;
  }
  return{run,ok:start};
})();
