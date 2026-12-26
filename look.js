'use strict';
/* Looks for photos and videos: Lightroom-style tools, run on the graphics chip (WebGL 2). All values are plain numbers in one flat object.
   Light    ex -5..5 (stops), co hi sh wh bl -100..100          Color    te ti vi sa -100..100
   Effects  tx texture, cl clarity, dh dehaze -100..100; vg vignette (drawn by app.js, it follows the frame); gr grain, gz its size, go its roughness 0..100
   Detail   sp sharpening 0..150, sR its radius .5..3, sD detail, sM masking 0..100; nr noise, nc color noise 0..100
   Mix      h0..h7, s0..s7, l0..l7: hue, saturation, luminance of red orange yellow green aqua blue purple magenta, -100..100
   Grade    g1h g1s g1l (shadows), g2. (midtones), g3. (highlights): hue 0..360, strength 0..100, brightness -100..100; gb blending 0..100, gB balance -100..100
   Curves   cu (all), cr cg cb: lists of points [x,y], 0..1

   How it keeps detail: Highlights, Shadows, Clarity and Dehaze do not look at each pixel alone. An edge-aware "base" picture (guided filter) says how bright
   the area around a pixel is. The whole area is lifted or lowered by the same amount, so texture stays and edges don't glow.
   Tone changes are applied the way Adobe's DNG software does it: the curve goes on the strongest and weakest channel and the middle one follows, so hues stay.
   Color is worked out like in Lightroom too: in ProPhoto primaries and in "scene light", that is before the film curve that Exposure moves tones along.
   There its tools are simple: Temperature is a gain per channel, Saturation +100 doubles the saturation, haze is something to subtract. All fitted to one photo edited in both (PROJECT.md). */
const LOOK_DEF={gb:50,gz:25,go:50,sR:1,sD:25},LOOK_CURVES=['cu','cr','cg','cb'];
const LOOK_FX=['ex','co','hi','sh','wh','bl','te','ti','vi','sa','tx','cl','dh','vg','gr','sp','nr','nc',...[..."hsl"].flatMap(c=>[0,1,2,3,4,5,6,7].map(i=>c+i)),'g1s','g2s','g3s','g1l','g2l','g3l'];
const LOOK_KEYS=[...LOOK_FX,'gz','go','sR','sD','sM','gb','gB','g1h','g2h','g3h'];
const lookVal=(k,n)=>k&&k[n]!=null?k[n]:LOOK_DEF[n]||0;
// Light sliders grow stronger towards their ends: small changes stay small, the last part reaches far. v: -1..1
const far=v=>v*(1+.5*v*v);
const curveOn=p=>!!p&&p.some(([x,y])=>Math.abs(x-y)>.002);
const lookOn=k=>!!k&&(LOOK_FX.some(n=>k[n])||LOOK_CURVES.some(n=>curveOn(k[n])));
const lookKey=k=>LOOK_KEYS.map(n=>lookVal(k,n)).join()+LOOK_CURVES.map(n=>k&&curveOn(k[n])?JSON.stringify(k[n]):'').join('|');
// smooth curve through the points that never overshoots (monotone cubic)
function curveFn(p){
  if(!curveOn(p))return x=>x;const n=p.length,d=[],m=[];
  for(let i=0;i<n-1;i++)d.push((p[i+1][1]-p[i][1])/Math.max(1e-4,p[i+1][0]-p[i][0]));
  for(let i=0;i<n;i++)m.push(i===0?d[0]:i===n-1?d[n-2]:d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]));
  return x=>{if(x<=p[0][0])return p[0][1];if(x>=p[n-1][0])return p[n-1][1];let i=0;while(x>p[i+1][0])i++;
    const h=p[i+1][0]-p[i][0],t=(x-p[i][0])/h,t2=t*t,t3=t2*t;return Math.min(1,Math.max(0,(2*t3-3*t2+1)*p[i][1]+(t3-2*t2+t)*h*m[i]+(3*t2-2*t3)*p[i+1][1]+(t3-t2)*h*m[i+1]))};
}
const Look=(()=>{
  const VS='#version 300 es\nin vec2 p;out vec2 t;void main(){t=p*.5+.5;t.y=1.-t.y;gl_Position=vec4(p,0,1);}';
  const FS=`#version 300 es
precision highp float;
uniform sampler2D img,ab,lut;uniform float ex,hi,sh,vi,sa,tx,cl,dh,gr,gz,go,sp,sR,sD,sM,nr,nc,rel,seed;uniform vec2 px;uniform vec3 air,wb,mx[8],g1,g2,g3;uniform bool sceneOn,wbOn,mixOn,gradeOn;in vec2 t;out vec4 o;
const vec3 W=vec3(.2126,.7152,.0722);const float PI=3.14159265;
vec3 lin(vec3 c){return mix(c/12.92,pow((max(c,0.)+.055)/1.055,vec3(2.4)),step(.04045,c));}
vec3 enc(vec3 c){return mix(c*12.92,1.055*pow(max(c,1e-6),vec3(1./2.4))-.055,step(.0031308,c));}
float up(float y){return pow(max(y,0.),1./2.2);}
float dn(float v){return pow(max(v,0.),2.2);}
float luma(vec3 c){return dot(c,W);}
// brighten with a soft shoulder: middle tones move by full stops, white stays white instead of clipping
float shoulder(float y,float g,float n){return g<=1.?y*g:g*y/pow(1.+(pow(g,n)-1.)*pow(max(y,0.),n),1./n);}
vec4 row(float v,float y){return texture(lut,vec2(clamp(v,0.,1.)*(1023./1024.)+.5/1024.,y));}
// Exposure: a film curve from table(), on the engine's tone scale (gamma 2.2)
float ec(float v){return row(v,.5).r;}
float expo(float y){return ex==0.?y:dn(ec(up(y)));}
// from a brightness to the light in front of the camera and back
float scene(float y){float v=up(max(y,1e-7));return exp2(1.585*log2(v)-.795*log2(1.229-pow(min(v,1.),4.243)));}
float paper(float q){return dn(row((log2(max(q,1e-9))+16.)/17.7,.8333).r);}
// new strongest and weakest channel; the middle one keeps its place between them
vec3 spread(vec3 c,float a,float b,float a1,float b1){float r=a-b;return r<1e-6?vec3(a1):b1+(c-b)*(a1-b1)/r;}
float top(vec3 c){return max(c.r,max(c.g,c.b));}
float low(vec3 c){return min(c.r,min(c.g,c.b));}
vec4 lk(float v){return row(v,.1667);}
// colours that got too bright move towards white of the same brightness, so hues don't flip
vec3 fitc(vec3 c,float y){y=clamp(y,0.,1.);float m=top(c);if(m>1.)c=mix(y+(c-y)*(1.-y)/max(m-y,1e-5),min(c,1.),.45);float l=low(c);if(l<0.)c=y+(c-y)*y/max(y-l,1e-5);return clamp(c,0.,1.);}
vec3 lab(vec3 c){vec3 q=pow(max(mat3(.4122214708,.2119034982,.0883024619,.5363325363,.6806995451,.2817188376,.0514459929,.1073969566,.6299787005)*c,0.),vec3(1./3.));
  return mat3(.2104542553,1.9779984951,.0259040371,.7936177850,-2.4285922050,.7827717662,-.0040720468,.4505937099,-.8086757660)*q;}
vec3 unlab(vec3 l){vec3 q=mat3(1.,1.,1.,.3963377774,-.1055613458,-.0894841775,.2158037573,-.0638541728,-1.2914855480)*l;q=q*q*q;
  return mat3(4.0767416621,-1.2684380046,-.0041960863,-3.3077115913,2.6097574011,-.7034186147,.2309699292,-.3413193965,1.7076147010)*q;}
vec3 at(vec2 d,float l){return textureLod(img,t+d*px,l).rgb;}
vec3 blur(float r){float l=max(0.,log2(r*.7));vec3 s=at(vec2(0),l)*1.2;float w=1.2;
  for(int i=0;i<6;i++){float a=float(i)*PI/3.;s+=at(vec2(cos(a),sin(a))*r*.75,l);a+=PI/6.;s+=at(vec2(cos(a),sin(a))*r*1.5,l)*.45;w+=1.45;}return s/w;}
const vec3 PW=vec3(.288,.712,0.);const mat3 PRO=mat3(.5293,.0983,.0169,.3301,.8735,.1177,.1406,.0283,.8654),RGB=mat3(2.03417,-0.22864,-0.00863,-0.72740,1.23164,-0.15331,-0.30670,-0.00313,1.16195);
float hueOf(vec3 c,float M,float m){float e=max(M-m,1e-9);return M==c.r?mod((c.g-c.b)/e,6.):M==c.g?(c.b-c.r)/e+2.:(c.r-c.g)/e+4.;}
vec3 satTo(vec3 c,float M,float S,float n){return M-(M-c)*n/max(S,1e-6);}   // new saturation (0..1), strongest channel kept
vec3 light(vec3 c){c=PRO*c;float M=top(c),m=low(c);return max(spread(c,M,m,scene(M),scene(m)),1e-9);}   // to scene light
// after a change of saturation: the brightness Y it had before. Blue hardly counts for the brightness, so without a limit a pure blue would be lifted without end
vec3 keep(vec3 q,float Y){float k=Y/max(dot(q,PW),1e-9);return q*(k>1.?1.+(k-1.)/(1.+(k-1.)/.5):k);}
// color of a pixel in scene light; z: how much haze is around it
vec3 develop(vec3 c,float z){
  vec3 q=light(c);float M,m,v=up(luma(c));
  if(dh!=0.){vec3 H=light(lin(air*z));M=top(H);
    if(dh>0.)q=max(q-.749*pow(dh,.892)*min(1.,1.35/M)*H,q*.02)*(1.+.077*dh);
    else q=q*(1.+.212*dh)+pow(-dh,1.611)*(.028+2.56*pow(scene(dn(z)),.734))*H/M;}
  if(wbOn)q*=wb;
  if(mixOn||vi!=0.||sa!=0.){
    M=top(q);m=low(q);float S=1.-m/M,h=hueOf(q,M,m),Y=dot(q,PW);
    if(mixOn){
      if(h>5.8)h-=6.;float P[9]=float[9](-.2,.48,.92,1.57,3.15,4.,4.5,5.1,5.8);vec3 u=vec3(0);
      for(int i=0;i<8;i++)if(h>=P[i]&&h<=P[i+1]){float f=(h-P[i])/(P[i+1]-P[i]);u=mix(mx[i],mx[(i+1)%8],f*f*(3.-2.*f));}
      if(u.x!=0.){h=mod(h+u.x*.53+6.,6.);q=m+(M-m)*clamp(abs(mod(h+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);Y=dot(q,PW);}
      if(u.y>0.){float n=min(S*(1.+u.y*smoothstep(0.,.35,v)*(1.-.6*smoothstep(.6,.97,v))),max(S,.8));q=satTo(q,M,S,n);q=keep(q,Y);S=n;}
      else if(u.y<0.){float n=S*max(0.,1.+u.y*.97);q=satTo(q,M,S,n)*(2.-S)/(2.-n);S=n;}
      if(u.z!=0.){float z=min(.72,v*(.35+1.5*S))*smoothstep(0.,.35,S)*(1.-.2*smoothstep(.93,1.,v));if(u.z<0.){float n=min(S*(1.-.6*u.z*smoothstep(.55,.95,v)),max(S,.9));q=satTo(q,M,S,n);q=keep(q,Y);S=n;q*=1.+u.z*z;}else q*=1.+u.z*z*(1.+.5*z);}
      M=top(q);Y=dot(q,PW);if(h>3.)h-=6.;}
    else if(h>3.)h-=6.;
    if(vi>0.){float n=min(1.,S*(1.+2.*pow(vi,1.5)*(.1+.9*smoothstep(.026,.37,v)-.457*smoothstep(.6,.95,v))*(1.-.483*smoothstep(-1.5,-.7,h)*(1.-smoothstep(.3,.95,h)))*pow(1.-S,1.573)));
      q=satTo(q,M,S,n);q=keep(q,Y*exp2(.34*(n-S)));S=n;M=top(q);Y=dot(q,PW);}
    else if(vi<0.){float n=S*max(0.,1.-pow(-vi,.936)*(1.-.472*(1.-exp(-7.25*max(S-.377,0.)))));q=satTo(q,M,S,n);q=keep(q,Y*exp2(1.042*(n-S)));S=n;M=top(q);Y=dot(q,PW);}
    if(sa!=0.){float n=S*(1.+sa);if(sa>0.){float r=S*sa/max(1.1-S,1e-3);n=S+S*sa/sqrt(1.+r*r);}q=satTo(q,M,S,min(n,1.));q=keep(q,Y);}
  }
  M=top(q);m=low(q);return clamp(RGB*spread(q,M,m,paper(M),paper(m)),0.,1.);}
vec3 calm(vec3 c){   // noise reduction: averages neighbours of similar brightness
  float y=luma(c),st=max(1.,rel*1.1),s1=.012+.09*nr,sy=y,wy=1.,wc=1.;vec3 cc=c-y;float rc=st*(1.5+2.5*nc),lc=max(0.,log2(rc)-.5);vec3 sc=cc;
  for(int i=0;i<20;i++){float k=float(i)+.5,r=sqrt(k/20.),a=k*2.399963;vec2 d=vec2(cos(a),sin(a))*r;
    if(nr>0.){float q=luma(at(d*st*3.,0.)),w=exp(-(q-y)*(q-y)/(2.*s1*s1))*exp(-r*r);sy+=q*w;wy+=w;}
    if(nc>0.){vec3 v=at(d*rc*2.6,lc);float q=luma(v),w=exp(-(q-y)*(q-y)*60.);sc+=(v-q)*w;wc+=w;}}
  return mix(y,sy/wy,min(1.,nr*2.5))+mix(cc,sc/wc,min(1.,nc*1.6));}
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y)-.5;}
void main(){
  vec4 s=textureLod(img,t,0.);vec3 g=s.rgb;vec4 k=texture(ab,t);
  if(nr>0.||nc>0.)g=calm(g);
  if(sceneOn){vec3 w=blur(9.*rel),e=abs(g-w);g=mix(w,g,smoothstep(.8,2.6,255.*top(e)));}   // a photo knows only 256 steps per channel. Strong color tools would show them as rings in a sky, so where nothing else happens the steps are smoothed first
  float v0=up(luma(lin(g))),b=clamp(k.x*v0+k.y,0.,1.),d=0.,q;
  float bs=b,vs=v0;if(ex!=0.||wbOn){bs=ec(b);vs=ec(v0);}
  float wS=(1.-smoothstep(-.2,.68,bs))*(1.-smoothstep(.1,1.3,vs)),wH=smoothstep(.375,.94,bs),wA=vs/(vs+.126);   // how much this area belongs to the shadows and to the highlights; a bright spot in a dark area follows less
  // Sharpening, Texture and Clarity: small, medium and large structure. All work on the brightness, d: how much it changes
  float y0=luma(s.rgb),add=0.;
  if(sp>0.){
    q=y0-luma(blur(max(.5,.77*rel*(.85+.15*sR))));float e=1.;
    if(sM>0.){vec2 r=vec2(max(1.,rel),0.);float f=length(vec2(luma(at(r,0.))-luma(at(-r,0.)),luma(at(r.yx,0.))-luma(at(-r.yx,0.))));e=mix(1.,smoothstep(.06*sM*sM,.01+.55*sM*sM*sM,f),min(1.,2.5*sM));}
    d+=sp*min(sqrt(sR),1.4)*(.23+.23*(1.-exp(-4.8*sD)))*(q>0.?1.:.65)*clamp(q,-.25,.25)*smoothstep(.002,.03,abs(q))*e;}
  if(tx!=0.){q=y0-luma(blur(4.4*rel));d+=tx*q*(tx>0.?q>0.?.68/(1.+q/.17):.4/(1.-q/.05):q>0.?.33/(1.+q/.5):.15);}
  if(cl>0.){q=v0-b;q=cl*(.148*(.463-b)*min(b/.12,1.)+.437*pow(v0+.01,.462)*pow(1.02-v0,.203)*q/sqrt(q*q+.0064)*(q>0.?1.:.667));d+=q;add=q*.62;}
  else if(cl<0.){q=v0-up(luma(lin(blur(26.*rel))));d-=pow(-cl,.8)*q*min(1.,q>0.?.63*pow(v0+.01,.23):3.07*pow(v0+.01,1.93));}
  vec3 c=lin(g);if(d!=0.){float r=clamp((v0+d-add)/max(v0,.012),.05,8.);c=pow(max(pow(c,vec3(1./2.2))*r+add,0.),vec3(2.2));}
  // Exposure, then Shadows and Highlights decided by the area
  float M=top(c),m=low(c),f=hi*(1.+.2*hi*hi);
  if(hi<0.){float w=1.056*f*wH,r=.183*hi*wA;c=spread(c,M,m,M*exp2(w*(1.-.734*smoothstep(.75,1.,up(M)))+r),m*exp2(w*(1.-.734*smoothstep(.75,1.,up(m)))+r));M=top(c);m=low(c);}   // calmed before brightening, so a bright sky keeps its colour
  if(sceneOn){c=develop(c,clamp(k.z*v0+k.w,0.,1.));M=top(c);m=low(c);}   // color and haze; with Exposure in the same step when both change the light (wb)
  if(ex!=0.&&!wbOn)c=spread(c,M,m,expo(M),expo(m));
  if(sh!=0.)c*=exp2(sh>0.?sh*(5.2-1.35*sh)*wS*vs/(vs+.018):sh*(4.8+1.05*sh)*wS);
  if(hi>0.){float g=exp2(.948*f*smoothstep(.462,.922,bs)+.209*hi*wA);M=top(c);m=low(c);c=spread(c,M,m,shoulder(M,g,4.8),shoulder(m,g,4.8));}
  vec3 v=pow(max(c,0.),vec3(1./2.2));
  // Contrast, Whites, Blacks and the curves: one table
  M=min(top(v),1.);m=min(low(v),1.);v=spread(min(v,1.),M,m,lk(M).r,lk(m).r);v=vec3(lk(v.r).g,lk(v.g).b,lk(v.b).a);
  c=pow(max(v,0.),vec3(2.2));
  if(gradeOn){vec3 l=lab(c),w=row(up(luma(c)),.5).gba;float x=clamp(l.x,0.,1.);l.yz+=(g1.xy*w.x+g2.xy*w.y+g3.xy*w.z)*smoothstep(0.,.18,x)*(1.-.75*smoothstep(.9,1.,x));c=unlab(l);c=fitc(c,luma(c));}
  c=enc(clamp(c,0.,1.));
  if(gr>0.){vec2 p=t/px/rel/(.6+.85*gz)+seed;float n=noise(p);if(go<.5)n-=(.5-go)*.5*(noise(p+vec2(1,0))+noise(p-vec2(1,0))+noise(p+vec2(0,1))+noise(p-vec2(0,1)));else n+=(go-.5)*2.6*noise(p*1.1+7.);c+=n*gr*.147;}
  // a trace of noise against banding in skies
  c+=(hash(gl_FragCoord.xy)-.5)/255.;o=vec4(clamp(c,0.,1.)*s.a,s.a);
}`;
  const F1=['ex','hi','sh','vi','sa','tx','cl','dh','gr','gz','go','sp','sR','sD','sM','nr','nc'];
  const MORE=[.5,.45,1.1,1.1,1,1,.8,.6];   // color mixer, Saturation +100: how much each color gains. Lightroom is gentle with reds and oranges (skin)
  let cv=null,gl=null,U={},bad=false,max=4096,lutT=null,lutK='',liveT=null,held=[];
  const tex=mip=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const q of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);return t};
  function start(){
    if(gl&&!gl.isContextLost())return true;if(bad)return false;
    cv=document.createElement('canvas');gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false});lutT=liveT=null;lutK='';held=[];if(!gl){bad=true;return false}
    const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x};
    try{
      const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(p,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
      U={};['img','ab','lut','rel','seed','px','air','wb','mx','g1','g2','g3','sceneOn','wbOn','mixOn','gradeOn',...F1].forEach(n=>U[n]=gl.getUniformLocation(p,n));gl.uniform1i(U.img,0);gl.uniform1i(U.ab,1);gl.uniform1i(U.lut,2);max=Math.min(8192,gl.getParameter(gl.MAX_TEXTURE_SIZE));
    }catch(e){console.error(e);bad=true;gl=null;return false}
    return true;
  }
  /* Guided filter of the brightness (x,y) and of the haze (z,w), both guided by the brightness: smooth inside areas, sharp at edges.
     air = colour of the haze: the average of the haziest spots. */
  function base(src,w,h,N){
    const k=N/Math.max(w,h),W=Math.max(2,Math.round(w*k)),H=Math.max(2,Math.round(h*k)),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(src,0,0,W,H);
    const d=x.getImageData(0,0,W,H).data,n=W*H,I=new Float32Array(n),D=new Float32Array(n);
    for(let i=0;i<n;i++){I[i]=Math.pow(.2126*LIN[d[4*i]]+.7152*LIN[d[4*i+1]]+.0722*LIN[d[4*i+2]],1/2.2);D[i]=Math.min(d[4*i],d[4*i+1],d[4*i+2])/255}
    const rank=(a,q)=>a[Math.min(n-1,Math.floor(q*n))],DS=Float32Array.from(D).sort(),IS=Float32Array.from(I).sort(),st={lo:rank(IS,.005),mid:rank(IS,.5),hi:rank(IS,.995)},cut=rank(DS,.99),air=[0,0,0];let q=0;for(let i=0;i<n;i++)if(D[i]>=cut){q++;for(let j=0;j<3;j++)air[j]+=d[4*i+j]/255}for(let j=0;j<3;j++)air[j]=Math.max(.35,air[j]/q);
    const R=Math.max(3,Math.round(Math.max(W,H)/18)),t=new Float32Array(n),box=a=>{
      const o=new Float32Array(n);
      for(let y=0;y<H;y++){let s=0,q=0;for(let i=0;i<Math.min(R,W);i++){s+=a[y*W+i];q++}for(let i=0;i<W;i++){if(i+R<W){s+=a[y*W+i+R];q++}if(i-R-1>=0){s-=a[y*W+i-R-1];q--}t[y*W+i]=s/q}}
      for(let i=0;i<W;i++){let s=0,q=0;for(let y=0;y<Math.min(R,H);y++){s+=t[y*W+i];q++}for(let y=0;y<H;y++){if(y+R<H){s+=t[(y+R)*W+i];q++}if(y-R-1>=0){s-=t[(y-R-1)*W+i];q--}o[y*W+i]=s/q}}
      return o};
    for(let i=0;i<n;i++)D[i]=Math.min(1,Math.min(d[4*i]/air[0],d[4*i+1]/air[1],d[4*i+2]/air[2])/255);
    const mI=box(I),mII=box(I.map(v=>v*v)),mD=box(D),mID=box(I.map((v,i)=>v*D[i])),A=new Float32Array(n),B=new Float32Array(n),E=new Float32Array(n),G=new Float32Array(n),eps=.012;
    for(let i=0;i<n;i++){const va=Math.max(0,mII[i]-mI[i]*mI[i]);A[i]=va/(va+eps);B[i]=mI[i]*(1-A[i]);E[i]=(mID[i]-mI[i]*mD[i])/(va+eps);G[i]=mD[i]-E[i]*mI[i]}
    const l=[A,B,E,G].map(box),o=new Float32Array(n*4);for(let i=0;i<n;i++)for(let j=0;j<4;j++)o[4*i+j]=l[j][i];return{o,W,H,air,st};
  }
  const LIN=new Float32Array(256);for(let i=0;i<256;i++){const v=i/255;LIN[i]=v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)}
  /* The Light tools as one table, fitted to the same photo developed in Lightroom (see PROJECT.md). Tones are on a gamma 2.2 scale.
     Exposure: film(v) is a tone in stops as film sees it: every step of Exposure moves all tones by the same amount along that curve, so white stays white until it is pulled far down. */
  const one=v=>Math.min(1,Math.max(0,v)),film=v=>1.585*Math.log2(Math.max(v,1e-5))-.795*Math.log2(1.229-Math.pow(v,4.243)),FILM=Array.from({length:1024},(_,i)=>film(i/1023));
  function unfilm(h){if(h>=FILM[1023])return 1;if(h<=FILM[1])return Math.pow(2,(h-FILM[1])/1.585)/1023;let a=1,b=1023;while(b-a>1){const c=a+b>>1;if(FILM[c]<=h)a=c;else b=c}return(a+(h-FILM[a])/(FILM[b]-FILM[a]))/1023}
  const expo=(v,ex)=>ex?v>0?unfilm(film(Math.min(1,v))+ex):0:v;
  /* Color grading: how much a tone belongs to the shadows, midtones and highlights, and what their brightness sliders do. x: how far a tone is from black (or from white).
     Blending 0, 50 and 100 are three measured slopes; Balance bends the scale, so that one zone grows and the other shrinks. */
  function graded(k){
    const b=lookVal(k,'gb')/100,B=(k.gB||0)/100,[s,m,h]=[1,2,3].map(i=>(k['g'+i+'l']||0)/100),A=Math.abs(B);
    const zone=x=>{x*=255;const z=Math.exp(-.693*Math.pow(x/79,3)),q=1/(1+Math.pow(x/83,3.2)),w=Math.max(0,1-Math.pow(x/220,1.5));return b<.5?z+(q-z)*b*2:q+(w-q)*(b*2-1)};
    const bend=(x,B,wide)=>B>0?Math.pow(x,Math.pow(wide,B)):Math.pow((x+.03*A)/(1+.03*A),Math.pow(5,B));
    const zones=v=>[zone(bend(v,-B,3.6)),Math.exp(-.693*Math.pow((Math.pow(v,Math.pow(3.1,-B))*255-134)/(47+10*b),2))*(1-A*(B<0?.34:.7)),zone(bend(1-v,B,3))];
    return{zones,tone:v=>{if(!s&&!m&&!h)return v;const[a,c,e]=zones(v);v+=.082*m*c;
      if(s>0)v+=.1*s*a;else if(s<0)v*=1-.74*Math.pow(-s,1.45)*Math.pow(a,1.6);
      if(h<0)v+=.118*h*e;else if(h>0)v=1-(1-v)*(1-.84*Math.pow(h,1.3)*Math.pow(e,1.6));return one(v)}};
  }
  /* Temperature and Tint (-1..1) as stops for red, green and blue light: the weakest channel stays about where it is, so the picture gets brighter, as in Lightroom */
  function white(T,I){
    let a=0,b=0,o=0,t=Math.abs(T),i=Math.abs(I);
    if(T>0){a=.587*t/(1+.807*t);b=-1.997*t/(1+.76*t);o=.133*t*t}else{a=-.587*t*(1-.323*t);b=1.997*t*(1+.22*t);o=.661*t**4}
    if(I>0){a+=.24*i*(1+1.069*i);b+=.629*i*(1+.581*i+.638*i**3);o+=.006*i*i}else{a-=.24*i*(1+1.955*i);b-=.629*i*(1+.481*i);o+=.145*i*i}
    const m=Math.min(a,0,b)-o;return[a-m,-m,b-m];
  }
  // Whites and Blacks adapt to the picture: they reach for its own brightest and darkest tones. s: {lo,mid,hi} of the picture
  function table(k,s,ex){
    const co=far((k.co||0)/100),w=(k.wh||0)/100,wh=w>0?w*(1+w*w):far(w),bl=far((k.bl||0)/100),lim=(v,a,b)=>Math.min(b,Math.max(a,v)),hi=lim(expo(s.hi,ex),.6,1),lo=lim(expo(s.lo,ex)-.06,0,.25),f=LOOK_CURVES.map(n=>curveFn(k[n])),o=new Float32Array(12288),G=graded(k);let last=0;
    for(let i=0;i<1024;i++){
      const x=i/1023;let v=x;
      if(co)v+=co>0?2.71*co*(v-.51)*Math.pow(v,1.206)*Math.pow(1-v,1.183):2.03*co*(v-.511)*Math.pow(v,1.084)*Math.pow(1-v,1.061);v=one(v);   // S-curve; black stays black and white stays white
      if(wh){const q=one(v/hi);v=one(v+(wh>0?.0773*wh*(2.5-1.5*hi)*Math.pow(q,1.543):hi*wh*(1.064*Math.pow(q,3.353)*Math.pow(1-q,1.131)+.0396*q*q*q*q)))}
      if(bl)v=one(v+bl*(bl>0?1.39*Math.pow(v,1.575)*Math.pow(1-v,2.519):.1*Math.pow(one((1-v)/(1-lo)),1.261)+.808*Math.pow(1-v,32.5)));
      v=last=Math.max(last,v);   // a brighter tone never ends up darker than a darker one
      o[4*i]=f[0](v);for(let j=1;j<4;j++)o[4*i+j]=G.tone(f[j](x));
      o[4096+4*i]=expo(x,ex);const z=G.zones(x);for(let j=0;j<3;j++)o[4097+4*i+j]=z[j];
      o[8192+4*i]=unfilm(x*17.7-16);
    }
    return o;
  }
  // a hue of the colour wheel as a direction in OKLab, the colour space of the shader
  function tint(h,s){
    const f=n=>{const q=(n+h/60)%6;return LIN[Math.round(255*(1-Math.max(0,Math.min(q,4-q,1))))]},r=f(5),g=f(3),b=f(1),c=v=>Math.cbrt(v);
    const L=c(.4122*r+.5363*g+.0514*b),M=c(.2119*r+.6807*g+.1074*b),S=c(.0883*r+.2817*g+.63*b),x=1.978*L-2.4286*M+.4506*S,y=.0259*L+.7828*M-.8087*S,z=Math.hypot(x,y)||1;return[x/z*s*.0013,y/z*s*.0013,0];
  }
  const bases=new WeakMap();
  /* src: image, video or canvas. key: object the base is remembered for (null: work it out each time). Returns a new canvas of size w x h, or null when this device can't do it.
     live: an object kept per video. The result is then the shared drawing surface, to be copied right away. */
  function run(src,key,w,h,look,live){
    if(!start())return null;const k=Math.min(1,max/Math.max(w,h));w=Math.max(1,Math.round(w*k));h=Math.max(1,Math.round(h*k));
    const now=held.find(q=>key&&q.key===key&&q.src===src&&q.w===w&&q.h===h);let img=now&&now.img,ab=now&&now.ab,air=now&&now.air,sta=now&&now.st;
    if(!now){
      let c=live&&live.c;if(!c||c.width!==w||c.height!==h){c=document.createElement('canvas');c.width=w;c.height=h;if(live)live.c=c}
      const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(src,0,0,w,h);   // also applies the photo's rotation and colour profile
      let b=key&&bases.get(key);if(!b){b=base(c,w,h,live?128:256);if(key)bases.set(key,b)}air=b.air;sta=b.st;
      if(live){air=live.air=live.air?live.air.map((v,i)=>v+(b.air[i]-v)*.08):b.air;const a=live.st||b.st;sta=live.st={};for(const i in a)sta[i]=a[i]+(b.st[i]-a[i])*.08}   // haze colour and brightness of the whole may only drift slowly, or a video would flicker
      gl.activeTexture(gl.TEXTURE0);if(live){img=(liveT=liveT||[tex(1),tex()])[0];gl.bindTexture(gl.TEXTURE_2D,img)}else img=tex(1);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);
      gl.activeTexture(gl.TEXTURE1);if(live){ab=liveT[1];gl.bindTexture(gl.TEXTURE_2D,ab)}else ab=tex();
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,b.W,b.H,0,gl.RGBA,gl.FLOAT,b.o);
      if(!live)c.width=0;
      if(key&&!live&&w*h<3e6){held.push({key,src,w,h,img,ab,air,st:sta});if(held.length>4){const q=held.shift();gl.deleteTexture(q.img);gl.deleteTexture(q.ab)}}   // while a slider moves only the last step below is repeated
      else if(!live)key=null;
    }
    if(cv.width!==w)cv.width=w;if(cv.height!==h)cv.height=h;gl.viewport(0,0,w,h);
    gl.activeTexture(gl.TEXTURE2);const te=(look.te||0)/100,ti=(look.ti||0)/100,ex=look.ex||0,W=te||ti?white(te,ti):null,light=ex+(W?.2*W[0]+.75*W[1]+.05*W[2]:0),lk=[light,...['co','wh','bl','g1l','g2l','g3l','gB'].map(n=>look[n]||0),lookVal(look,'gb')].join()+[sta.lo,sta.mid,sta.hi].map(v=>v.toFixed(3))+JSON.stringify(LOOK_CURVES.map(n=>look[n]||0));if(!lutT)lutT=tex();gl.bindTexture(gl.TEXTURE_2D,lutT);
    if(lk!==lutK){lutK=lk;gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,1024,3,0,gl.RGBA,gl.FLOAT,table(look,sta,light))}
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,img);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,ab);
    F1.forEach(n=>gl.uniform1f(U[n],lookVal(look,n)/(n==='ex'||n==='sR'?1:100)));gl.uniform1i(U.wbOn,W?1:0);gl.uniform3fv(U.wb,(W||[0,0,0]).map(v=>Math.pow(2,v+ex)));
    const mx=[0,1,2,3,4,5,6,7].flatMap(i=>[..."hsl"].map(c=>(look[c+i]||0)/100*(c==='s'&&look[c+i]>0?MORE[i]:1))),mixOn=mx.some(Boolean);gl.uniform3fv(U.mx,mx);gl.uniform1i(U.mixOn,mixOn?1:0);gl.uniform1i(U.sceneOn,mixOn||W||look.dh||look.vi||look.sa?1:0);
    const G=[1,2,3].map(i=>tint(look['g'+i+'h']||0,look['g'+i+'s']||0));G.forEach((v,i)=>gl.uniform3fv(U['g'+(i+1)],v));gl.uniform1i(U.gradeOn,G.some(v=>v.some(Boolean))?1:0);
    gl.uniform2f(U.px,1/w,1/h);gl.uniform1f(U.rel,Math.max(w,h)/1400);gl.uniform1f(U.seed,live?(live.n=((live.n||0)+37)%997):0);gl.uniform3fv(U.air,air);
    gl.drawArrays(gl.TRIANGLES,0,3);if(!now&&!live&&!key){gl.deleteTexture(img);gl.deleteTexture(ab)}if(gl.isContextLost())return null;if(live)return cv;
    const o=document.createElement('canvas');o.width=w;o.height=h;o.getContext('2d').drawImage(cv,0,0);return o;
  }
  // Starting point like Lightroom's Auto: from the brightness distribution of a small copy of the picture
  function auto(c){
    const d=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,c.width,c.height).data,n=d.length/4,v=new Float32Array(n);let sat=0;
    for(let i=0;i<n;i++){const r=d[4*i],g=d[4*i+1],b=d[4*i+2],a=Math.max(r,g,b);v[i]=Math.pow(.2126*LIN[r]+.7152*LIN[g]+.0722*LIN[b],1/2.2);sat+=a?(a-Math.min(r,g,b))/a:0}
    v.sort();const p=q=>v[Math.min(n-1,Math.floor(q*n))],cl=(x,a,b)=>Math.round(Math.min(b,Math.max(a,x))),mid=.6*p(.5)+.2*p(.25)+.2*p(.75);
    const ex=Math.min(1.8,Math.max(-.6,.62*(film(.47)-film(Math.max(.03,mid)))*(p(.9)>.75?.6:1))),e=q=>expo(p(q),ex);   // brightness after that exposure
    return{ex:Math.round(ex*20)/20,co:cl((.52-(e(.9)-e(.1)))*60,0,25),hi:cl(-(e(.95)-.78)*330,-85,0),sh:cl((.3-e(.12))*190,0,50),wh:cl((.97-e(.995))*110,-15,35),bl:cl((.03-e(.005))*190,-35,10),vi:cl((.42-sat/n)*60,4,22),sa:0};
  }
  return{run,ok:start,auto};
})();
