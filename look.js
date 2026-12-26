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
uniform sampler2D img,ab,lut,cf;uniform float ex,hi,sh,vi,sa,tx,cl,dh,gr,gz,go,sp,sR,sD,sM,nr,nc,rel,per,seed,ct;uniform vec2 px;uniform vec4 part;uniform vec3 air,wb,mx[8],g1,g2,g3;uniform bool sceneOn,wbOn,mixOn,gradeOn;in vec2 t;out vec4 o;
const vec3 W=vec3(.2126,.7152,.0722);const float PI=3.14159265;
vec3 lin(vec3 c){return mix(c/12.92,pow((max(c,0.)+.055)/1.055,vec3(2.4)),step(.04045,c));}
vec3 enc(vec3 c){return mix(c*12.92,1.055*pow(max(c,1e-6),vec3(1./2.4))-.055,step(.0031308,c));}
float up(float y){return pow(max(y,0.),1./2.2);}
float dn(float v){return pow(max(v,0.),2.2);}
float luma(vec3 c){return dot(c,W);}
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
vec3 light(vec3 c){float M=top(c),m=low(c);return max(spread(c,M,m,scene(M),scene(m)),1e-9);}   // from ProPhoto to scene light
// after a change of saturation: the brightness Y it had before. Blue hardly counts for the brightness, so without a limit a pure blue would be lifted without end
vec3 keep(vec3 q,float Y){float k=Y/max(dot(q,PW),1e-9);return q*(k>1.?1.+(k-1.)/(1.+(k-1.)/.5):k);}
// color of a pixel in scene light; z: how much haze lies over it
vec3 develop(vec3 c,float z){
  vec3 q=light(c);float M,m,v=up(dot(c,PW));
  if(dh>0.){vec3 a=air-q;q=air-a/max(1.-dh*(.965-.085*dh)*pow(z,1.055),top(a/max(air-(.17+.28*min(1.,top(q)/top(air)))*q,1e-6)));}   // away from the color of the haze, the more haze the stronger. No channel falls below 17 % (bright sky: 45 %) of what it was: then the whole pixel gets less, so it keeps its hue
  else if(dh<0.)q=air+(q-air)*pow(1.-.87*z,4.5*pow(-dh,1.75))*(1.-.013*pow(-dh,1.75));   // or deeper into it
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
  M=top(q);m=low(q);return max(spread(q,M,m,paper(M),paper(m)),0.);}
// g times the light in front of the camera (so a film curve keeps white from tearing off), then r times as bright
vec3 lit(vec3 c,float g,float r){float M=top(c),m=low(c);return spread(c,M,m,paper(scene(M)*g)*r,paper(scene(m)*g)*r);}
vec3 calm(vec3 c){   // noise reduction: averages neighbours of similar brightness
  float y=luma(c),st=max(1.,rel*1.1),s1=.012+.09*nr,sy=y,wy=1.,wc=1.;vec3 cc=c-y;float rc=st*(1.5+2.5*nc),lc=max(0.,log2(rc)-.5);vec3 sc=cc;
  for(int i=0;i<20;i++){float k=float(i)+.5,r=sqrt(k/20.),a=k*2.399963;vec2 d=vec2(cos(a),sin(a))*r;
    if(nr>0.){float q=luma(at(d*st*3.,0.)),w=exp(-(q-y)*(q-y)/(2.*s1*s1))*exp(-r*r);sy+=q*w;wy+=w;}
    if(nc>0.){vec3 v=at(d*rc*2.6,lc);float q=luma(v),w=exp(-(q-y)*(q-y)*60.);sc+=(v-q)*w;wc+=w;}}
  return mix(y,sy/wy,min(1.,nr*2.5))+mix(cc,sc/wc,min(1.,nc*1.6));}
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
/* Film grain as in Lightroom (all numbers fitted to it, PROJECT.md): random dots, each spread out by a narrow and a wide bell. Size makes both wider, Roughness mixes them:
   subtracted the grain is even, added it gets clumps. It belongs to the photo's own points, so in a small picture (rel) it is finer and, where points are averaged, weaker.
   x: 1 zoomed in, 0 when the whole photo is on the screen. There Lightroom's grain is single fine dots of about half the strength (measured on two photos, 7 pictures). */
float film(){
  float g=rel*.2244,x=smoothstep(.36,.45,g),T=(.377+2.345*gz)*mix(.69,1.,x),f=mix(.25,.1,x)/g,a=length(vec2(1.556*T,f)),b=length(vec2(2.558*T,f)),k=1.5*a;
  vec2 C=go<.5?mix(vec2(213.2,-207.7),vec2(95.,-29.7),go*2.):mix(vec2(95.,-29.7),vec2(91.6,49.1),go*2.-1.),p=(t+part.xy/part.zw)/px/(g*k)+seed,i=floor(p+.5),q=p-i,n=vec2(0),w=vec2(0),e=-.5*k*k/vec2(a*a,b*b);
  for(int v=-3;v<=3;v++)for(int u=-3;u<=3;u++){vec2 j=vec2(u,v),z=j-q,h=exp(dot(z,z)*e);n+=h*(hash(i+j)-.5);w+=h;}
  return dot(C,n/w)/k*3.46/255.*mix(.475,1.,x)*(gz<.25?.693+1.23*gz:1.+1.704*(gz-.25));}
// makes a color q brighter (or darker) the way Lightroom's Clarity does: mostly like more light in the scene, which keeps dark land warm, and 30 % alike in all colors
vec3 clear(vec3 c,float q){float y=max(up(luma(c)),.012),y1=max(0.,y+q);vec3 p=PRO*c,x=lit(p,clamp(scene(dn(max(y1,.004)))/scene(dn(y)),.02,50.),1.);x*=min(3.,dn(y1)/max(luma(RGB*x),1e-6));
  return RGB*pow(max(mix(pow(max(x,0.),vec3(1./2.2)),pow(max(p,0.),vec3(1./2.2))+q,.3),0.),vec3(2.2));}
// Clarity above 0 works on the light of the scene, on a scale u where equal steps look about equal (CU in the script part). e: factor and offset of the area. Returns how much the brightness v changes
float clar(vec2 e,float v){float x=clamp(v,0.,1.),u=pow(x,.6096)*pow(1.229-pow(x,4.243),-.3058)/1.5693;return row(u+cl*(e.x*u+e.y+ct*row(u,.8333).b),.8333).g-x;}
void main(){
  vec4 s=textureLod(img,t,0.);vec3 g=s.rgb;vec2 T=part.xy+t*part.zw;vec4 k=texture(ab,T);
  if(nr>0.||nc>0.)g=calm(g);
  if(sceneOn){vec3 w=blur(9.*rel),e=abs(g-w);g=mix(w,g,smoothstep(.8,2.6,255.*top(e)));}   // a photo knows only 256 steps per channel. Strong color tools would show them as rings in a sky, so where nothing else happens the steps are smoothed first
  float v0=up(luma(lin(g))),b=clamp(k.x*v0+k.y,0.,1.),d=0.,q;
  float bs=b,vs=v0;if(ex!=0.||wbOn){bs=ec(b);vs=ec(v0);}
  float wS=(1.-smoothstep(-.088,.638,bs))*(1.-smoothstep(.3,1.2,vs));   // how much this area belongs to the shadows; a bright spot in a dark area follows less
  // Sharpening, Texture and Clarity: small, medium and large structure. All work on the brightness, d: how much it changes
  float y0=luma(s.rgb),add=0.,cq=0.;
  if(sp>0.){   // like Lightroom: lifts the finest structure of the photo's own pixels, hardly in dark tones, without wide halos. per: how large one pixel of the photo is here
    float a=0.,b=0.,z=0.,e=1.,p=per*per;vec3 h[2]=vec3[2](vec3(-2.*y0),vec3(-2.*y0));for(int i=0;i<4;i++){float k=float(i)*PI/2.;vec2 r=vec2(cos(k),sin(k));vec3 l=vec3(luma(at(r,0.)),luma(at(r+vec2(-r.y,r.x),0.)),luma(at(r*2.,0.)));a+=l.x;b+=l.y;z+=l.z;h[i%2]+=l;}
    if(sM>0.){vec2 r=vec2(max(1.,rel),0.);float f=length(vec2(luma(at(r,0.))-luma(at(-r,0.)),luma(at(r.yx,0.))-luma(at(-r.yx,0.))));e=mix(1.,smoothstep(.06*sM*sM,.01+.55*sM*sM*sM,f),min(1.,2.5*sM));}
    q=min(1.,pow(sR,.54))*p*(.831*(4.*y0-a)+.361*p*(20.*y0-8.*a+2.*b+z))*smoothstep(.65,1.6,255.*sqrt((dot(h[0],h[0])+dot(h[1],h[1]))/36.));   // h: how far neighbours are off a straight slope. Less than one of the 256 steps is no structure, only rounding
    if(sR>1.)q+=1.66*(pow(sR,.54)-1.)/(sR*sR)*min(1.,sR*sR*p/.49)*(y0-luma(blur(max(.7,sR*per))));
    q*=sp*(.392+.392*(1.-exp(-4.8*sD)))*min(3.3*(y0+a+b)/9.,1.05)*e;p=q/(q>0.?.19:.105);q/=sqrt(1.+p*p);d+=q;add+=.5*q;}
  if(tx!=0.){   // Texture: the less contrast there is around a spot, the more it changes. So a smooth distant hill gains (or loses) a lot, busy leaves and hard edges hardly anything
    float m=luma(blur(4.6*rel)),e=0.,n=0.,y=y0,h=max(v0,.03);for(int i=0;i<12;i++){float k=(float(i)+.5)/12.,a=(float(i)+.5)*2.399963,w=exp(-k);q=luma(at(vec2(cos(a),sin(a))*sqrt(k)*9.*rel,0.))-m;e+=w*q*q;n+=w;}
    if(tx>0.){vec2 r=vec2(.7*max(per,1.),0.);y=mix(y0,.25*(luma(at(r,0.))+luma(at(-r,0.))+luma(at(r.yx,0.))+luma(at(-r.yx,0.))),.3);}   // the very finest structure (noise) grows less
    e=sqrt(e/n);q=tx*(y-m)*(tx>0.?.637/(1.+pow(e/.083,1.96))*(1.+1.09*max(0.,v0-.4)):.682/(1.+pow(e/.064,1.67))*(1.+1.47*max(0.,v0-.4)));
    if(tx>0.){q=h*(exp(clamp(q/h,-3.,1.2))-1.);}d+=q;add+=q*(tx>0.?.6:.4);}   // in proportion to the tone, so dark ground does not get darker; and 60 % (below 0: 40 %) alike in all colors, so bright leaves get paler, not browner
  if(cl>0.){vec2 e=texture(cf,T).xy;float w=clar(e,b);q=(clar(e,v0)-w)*(1.-.9*max(0.,dh))+w*exp(-1.5*max(0.,dh));cq=q;}   // w: what the whole area gets. Next to Dehaze there is less of both in Lightroom
  else if(cl<0.){q=v0-up(luma(lin(blur(26.*rel))));d-=pow(-cl,.8)*q*min(1.,q>0.?.63*pow(v0+.01,.23):3.07*pow(v0+.01,1.93));}
  vec3 c=lin(g);if(d!=0.){float r=clamp((v0+d-add)/max(v0,.012),.05,8.);c=pow(max(pow(c,vec3(1./2.2))*r+add,0.),vec3(2.2));}
  if(cq!=0.)c=clear(c,cq);
  /* The Light tools work in ProPhoto primaries. Highlights and Shadows are more or less exposure for the bright and the dark areas: Highlights -100 takes one stop, whichever photo */
  c=PRO*max(c,0.);float M,m,hg=exp2(1.071*hi*smoothstep(.487,.907,bs)),hr=exp2(.283*hi*vs/(vs+.273));
  if(hi<0.)c=lit(c,hg,hr);   // calmed before brightening, so a bright sky keeps its colour
  if(sceneOn){float z=0.;if(dh!=0.)z=clamp(k.z*sqrt(min(1.,low(light(PRO*lin(g)))/low(air)))+k.w,0.,1.);c=develop(c,z);}   // color and haze; with Exposure in the same step when both change the light (wb)
  if(ex!=0.&&!wbOn){M=top(c);m=low(c);c=spread(c,M,m,expo(M),expo(m));}
  if(sh!=0.)c=lit(c,exp2(2.48*sh*wS),1.);
  if(hi>0.)c=lit(c,hg,hr);
  vec3 v=pow(max(c,0.),vec3(1./2.2));
  // Contrast, Whites, Blacks and the curves: one table
  M=min(top(v),1.);m=min(low(v),1.);v=spread(min(v,1.),M,m,lk(M).r,lk(m).r);
  v=pow(clamp(RGB*pow(max(v,0.),vec3(2.2)),0.,1.),vec3(1./2.2));v=vec3(lk(v.r).g,lk(v.g).b,lk(v.b).a);
  c=pow(max(v,0.),vec3(2.2));
  if(gradeOn){vec3 l=lab(c),w=row(up(luma(c)),.5).gba;float x=clamp(l.x,0.,1.);l.yz+=(g1.xy*w.x+g2.xy*w.y+g3.xy*w.z)*smoothstep(0.,.18,x)*(1.-.75*smoothstep(.9,1.,x));c=unlab(l);c=fitc(c,luma(c));}
  c=enc(clamp(c,0.,1.));
  if(gr>0.)c+=gr*film()+gr*gr*max(0.,1.-4.*gz)*mix(.157,.067,min(1.,2.*go))*(1.-c/.745)*smoothstep(0.,.07,c);   // very fine grain is so strong that it can't go below black: dark areas get lighter
  // a trace of noise against banding in skies
  c+=(hash(gl_FragCoord.xy)-.5)/255.;o=vec4(clamp(c,0.,1.)*s.a,s.a);
}`;
  // Grain above Size 25 softens the photo as well: one direction at a time. dir: one point, s: how wide
  const VB='#version 300 es\nin vec2 p;out vec2 t;void main(){t=p*.5+.5;gl_Position=vec4(p,0,1);}',FB=`#version 300 es
precision highp float;uniform sampler2D img;uniform vec2 dir;uniform float s;in vec2 t;out vec4 o;
void main(){vec4 c=texture(img,t);float w=1.;for(int i=0;i<16;i++){float x=float(i)*2.+1.5;if(x>3.2*s+1.)break;float a=exp(-(x-.5)*(x-.5)/(2.*s*s)),b=exp(-(x+.5)*(x+.5)/(2.*s*s)),k=a+b;vec2 d=dir*(x-.5+b/k);c+=(texture(img,t+d)+texture(img,t-d))*k;w+=2.*k;}o=c/w;}`;
  let main=null,softP=null,softU={},softT=null,fb=null;
  function soften(img,w,h,s){
    if(!softT||softT.w!==w||softT.h!==h){if(softT)softT.t.forEach(q=>gl.deleteTexture(q));softT={w,h,t:[tex(),tex(1)]};softT.t.forEach(q=>{gl.bindTexture(gl.TEXTURE_2D,q);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)})}
    gl.useProgram(softP);gl.uniform1f(softU.s,s);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
    [img,softT.t[0]].forEach((q,i)=>{gl.bindTexture(gl.TEXTURE_2D,q);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,softT.t[i],0);gl.uniform2f(softU.dir,i?0:1/w,i?1/h:0);gl.drawArrays(gl.TRIANGLES,0,3)});
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(main);gl.bindTexture(gl.TEXTURE_2D,softT.t[1]);gl.generateMipmap(gl.TEXTURE_2D);
  }
  const F1=['ex','hi','sh','vi','sa','tx','cl','dh','gr','gz','go','sp','sR','sD','sM','nr','nc'];
  const MORE=[.5,.45,1.1,1.1,1,1,.8,.6];   // color mixer, Saturation +100: how much each color gains. Lightroom is gentle with reds and oranges (skin)
  let cv=null,gl=null,U={},bad=false,max=4096,lutT=null,lutK='',liveT=null,claT=null,claK=null,held=[];
  const tex=mip=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const q of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);return t};
  function start(){
    if(gl&&!gl.isContextLost())return true;if(bad)return false;
    cv=document.createElement('canvas');gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false});lutT=liveT=softT=claT=claK=null;lutK='';held=[];if(!gl){bad=true;return false}
    const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x};
    try{
      const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));return p};
      softP=prog(VB,FB);['dir','s'].forEach(n=>softU[n]=gl.getUniformLocation(softP,n));fb=gl.createFramebuffer();const p=main=prog(VS,FS);gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
      U={};['img','ab','lut','cf','rel','per','seed','ct','px','part','air','wb','mx','g1','g2','g3','sceneOn','wbOn','mixOn','gradeOn',...F1].forEach(n=>U[n]=gl.getUniformLocation(p,n));gl.uniform1i(U.img,0);gl.uniform1i(U.ab,1);gl.uniform1i(U.lut,2);gl.uniform1i(U.cf,3);max=Math.min(8192,gl.getParameter(gl.MAX_TEXTURE_SIZE));
    }catch(e){console.error(e);bad=true;gl=null;return false}
    return true;
  }
  function box(a,R,W,H){   // mean over a square
    const n=W*H,o=new Float32Array(n),t=new Float32Array(n);
    for(let y=0;y<H;y++){let s=0,q=0;for(let i=0;i<Math.min(R,W);i++){s+=a[y*W+i];q++}for(let i=0;i<W;i++){if(i+R<W){s+=a[y*W+i+R];q++}if(i-R-1>=0){s-=a[y*W+i-R-1];q--}t[y*W+i]=s/q}}
    for(let i=0;i<W;i++){let s=0,q=0;for(let y=0;y<Math.min(R,H);y++){s+=t[y*W+i];q++}for(let y=0;y<H;y++){if(y+R<H){s+=t[(y+R)*W+i];q++}if(y-R-1>=0){s-=t[(y-R-1)*W+i];q--}o[y*W+i]=s/q}}
    return o;
  }
  /* Two guided filters: smooth inside areas, sharp at edges. x,y: the brightness, guided by itself. z,w: the haze, guided by the darkest channel.
     Haze as Lightroom sees it (found with five photos in different light, PROJECT.md): somewhere close to every point something is dark or strongly coloured, so what the darkest channel
     still shows around it is haze. air = colour of the haze: the average of the haziest thousandth of the photo, in scene light. */
  function bright(src,N,w=src.naturalWidth||src.videoWidth||src.width,h=src.naturalHeight||src.videoHeight||src.height){   // a small copy, longest side N, and its brightness
    const k=N/Math.max(w,h),W=Math.max(2,Math.round(w*k)),H=Math.max(2,Math.round(h*k)),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(src,0,0,W,H);
    const d=x.getImageData(0,0,W,H).data,I=new Float32Array(W*H);for(let i=0;i<I.length;i++)I[i]=Math.pow(.2126*LIN[d[4*i]]+.7152*LIN[d[4*i+1]]+.0722*LIN[d[4*i+2]],1/2.2);
    return{d,W,H,I};
  }
  function base(src,w,h,N,fog=true){
    const{d,W,H,I}=bright(src,N,w,h),n=W*H,t=new Float32Array(n),L=Math.max(W,H);
    const rank=(a,q)=>a[Math.min(n-1,Math.floor(q*n))],IS=Float32Array.from(I).sort(),st={lo:rank(IS,.005),mid:rank(IS,.5),hi:rank(IS,.995)},air=[1,1,1];
    // a: guide, b: what gets smoothed. Gives factor and offset: smooth = factor*guide+offset
    const guided=(a,b,R,eps)=>{const f=g=>box(g,R,W,H),mA=f(a),mAA=f(a.map(v=>v*v)),mB=a===b?mA:f(b),mAB=a===b?mAA:f(a.map((v,i)=>v*b[i])),F=new Float32Array(n),O=new Float32Array(n);for(let i=0;i<n;i++){F[i]=(mAB[i]-mA[i]*mB[i])/(Math.max(0,mAA[i]-mA[i]*mA[i])+eps);O[i]=mB[i]-F[i]*mA[i]}return[f(F),f(O)]};
    const l=guided(I,I,Math.max(3,Math.round(L/18)),.012);
    if(fog){
      const S=new Float32Array(3*n),D=new Float32Array(n),R=Math.max(1,Math.round(L*.013)),least=a=>{const o=new Float32Array(n);
        for(let y=0;y<H;y++)for(let i=0;i<W;i++){let m=9;for(let j=Math.max(0,i-R);j<=Math.min(W-1,i+R);j++)m=Math.min(m,a[y*W+j]);t[y*W+i]=m}
        for(let y=0;y<H;y++)for(let i=0;i<W;i++){let m=9;for(let j=Math.max(0,y-R);j<=Math.min(H-1,y+R);j++)m=Math.min(m,t[j*W+i]);o[y*W+i]=m}return o};
      for(let i=0;i<n;i++){const r=LIN[d[4*i]],g=LIN[d[4*i+1]],b=LIN[d[4*i+2]],p=[.5293*r+.3301*g+.1406*b,.0983*r+.8735*g+.0283*b,.0169*r+.1177*g+.8654*b],M=Math.max(...p),m=Math.min(...p),A=scene(M),B=scene(m),q=(A-B)/Math.max(M-m,1e-6);D[i]=B;for(let j=0;j<3;j++)S[3*i+j]=B+(p[j]-m)*q}   // light() of the shader
      const E=least(D),cut=rank(Float32Array.from(E).sort(),.999),s=[0,0,0];let q=0;for(let i=0;i<n;i++)if(E[i]>=cut){q++;for(let j=0;j<3;j++)s[j]+=S[3*i+j]}
      const top=Math.max(...s)/q;for(let j=0;j<3;j++)air[j]=Math.max(.05,.1*top,s[j]/q);const lo=Math.min(...air);
      l.push(...guided(D.map(v=>Math.sqrt(Math.min(1,v/lo))),least(D.map((v,i)=>Math.min(1,S[3*i]/air[0],S[3*i+1]/air[1],S[3*i+2]/air[2]))),Math.max(3,Math.round(L*.065)),.008))}
    const o=new Float32Array(n*4);l.forEach((a,j)=>{for(let i=0;i<n;i++)o[4*i+j]=a[i]});return{o,W,H,air,st,I};
  }
  const SCENE=Float32Array.from({length:4097},(_,i)=>{const v=Math.pow(Math.max(1e-7,i*i/4096/4096),1/2.2);return Math.pow(2,1.585*Math.log2(v)-.795*Math.log2(1.229-Math.pow(v,4.243)))}),scene=y=>SCENE[Math.round(Math.sqrt(Math.min(1,Math.max(0,y)))*4096)];   // scene() of the shader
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
    const co=far((k.co||0)/100),w=(k.wh||0)/100,wh=w>0?w*(1+w*w):far(w),bl=far(Math.max(0,k.bl||0)/100),lim=(v,a,b)=>Math.min(b,Math.max(a,v)),hi=lim(expo(s.hi,ex),.6,1),lo=lim(expo(s.lo,ex)-.06,0,.25),f=LOOK_CURVES.map(n=>curveFn(k[n])),o=new Float32Array(12288),G=graded(k);let last=0;
    // Blacks below 0 takes the same amount of scene light from every tone, with a soft end at black: .015 at -35 and .125 at -100 in two photos
    const bm=Math.max(0,-(k.bl||0)/100),B=bm*(.0324+.0926*bm*bm+(lo&&Math.pow(2,film(lo)))),toe=.637+1.098*(1-bm);
    for(let i=0;i<1024;i++){
      const x=i/1023;let v=x;
      if(co)v+=co>0?2.301*co*(v-.49)*Math.pow(v,1.203)*Math.pow(1-v,1.163):1.838*co*(v-.481)*Math.pow(v,1.071)*Math.pow(1-v,1.088);v=one(v);   // S-curve; black stays black and white stays white
      if(wh){const q=one(v/hi);v=one(v+(wh>0?.0773*wh*(2.5-1.5*hi)*Math.pow(q,1.543):hi*wh*(1.064*Math.pow(q,3.353)*Math.pow(1-q,1.131)+.0396*q*q*q*q)))}
      if(bl>0)v=one(v+bl*1.39*Math.pow(v,1.575)*Math.pow(1-v,2.519));
      if(B&&v>0){const q=Math.pow(2,film(v));v=unfilm(Math.log2(Math.max(1e-9,q-B*(1-Math.exp(-Math.pow(q/(toe*B),1.164))))))}
      v=last=Math.max(last,v);   // a brighter tone never ends up darker than a darker one
      o[4*i]=f[0](v);for(let j=1;j<4;j++)o[4*i+j]=G.tone(f[j](x));
      o[4096+4*i]=expo(x,ex);const z=G.zones(x);for(let j=0;j<3;j++)o[4097+4*i+j]=z[j];
      o[8192+4*i]=unfilm(x*17.7-16);o[8193+4*i]=CUI[i];o[8194+4*i]=between(CT,x);
    }
    return o;
  }
  // a hue of the colour wheel as a direction in OKLab, the colour space of the shader
  function tint(h,s){
    const f=n=>{const q=(n+h/60)%6;return LIN[Math.round(255*(1-Math.max(0,Math.min(q,4-q,1))))]},r=f(5),g=f(3),b=f(1),c=v=>Math.cbrt(v);
    const L=c(.4122*r+.5363*g+.0514*b),M=c(.2119*r+.6807*g+.1074*b),S=c(.0883*r+.2817*g+.63*b),x=1.978*L-2.4286*M+.4506*S,y=.0259*L+.7828*M-.8087*S,z=Math.hypot(x,y)||1;return[x/z*s*.0013,y/z*s*.0013,0];
  }
  /* Clarity above 0 as in Lightroom, a "local Laplacian" (Paris, Hasinoff, Kautz; quick version by Aubry): each structure size, up to half the photo, is handled by itself. Small differences grow, large ones
     shrink, so hills stand out against the sky while black ground stays black. Three things matter, found with six photos: it happens in the light of the scene (scale CU, white is 1), it is stronger in a photo
     with a lot of contrast (spread .21 is the middle), and a tone curve comes on top (CT), weaker in such a photo. Worked out on a small picture; returned as factor and offset per area, so the full photo keeps its fine detail. */
  const CU=v=>Math.pow(v,.6096)*Math.pow(1.229-Math.pow(v,4.243),-.3058)/1.5693,CUI=new Float32Array(1024),between=(T,d)=>{const k=Math.max(1,T.findIndex(q=>q[0]>=d)),[a,b]=T[k-1],[c,e]=T[k];return b+(e-b)*(d-a)/(c-a)};
  for(let i=1,v=0;i<1024;i++){let a=v,b=1;for(let k=0;k<24;k++){const m=(a+b)/2;if(CU(m)<i/1023)a=m;else b=m}CUI[i]=v=b}
  const GROW=[[0,0],[.03,.0412],[.07,.102],[.13,.1344],[.21,.0308],[.32,-.0448],[.48,-.0657],[.7,-.1971],[1,-.2182]],GR=Float32Array.from({length:513},(_,i)=>between(GROW,i/512)),
    CT=[[0,0],[.06,.0617],[.125,.023],[.2,.0085],[.3,.0011],[.42,-.0017],[.55,-.0097],[.7,-.0475],[.85,-.0553],[1,0]];
  function clarity({W,H,I}){
    const N=W*H;let a0=0,a1=0;for(let i=0;i<N;i++){const u=I[i]=CU(I[i]);a0+=u;a1+=u*u}const much=Math.max(.55,Math.sqrt(Math.max(0,a1/N-a0*a0/N/N))/.21),ST=GROW[1][1]/GROW[1][0];   // ST: slope of GROW at 0
    const n=Math.max(1,Math.round(Math.log2(Math.max(W,H)))-1),S=[[W,H]];for(let i=0;i<n;i++)S.push(S[i].map(v=>Math.ceil(v/2)));
    const down=(a,[w,h],[W2,H2])=>{const t=new Float32Array(W2*h),o=new Float32Array(W2*H2),c=(v,m)=>v<0?0:v>m?m:v;
        for(let x=0;x<W2;x++){const p=2*x,l2=c(p-2,w-1),l=c(p-1,w-1),r=c(p+1,w-1),r2=c(p+2,w-1);for(let y=0;y<h;y++){const q=y*w;t[y*W2+x]=(a[q+l2]+a[q+r2]+4*(a[q+l]+a[q+r])+6*a[q+p])/16}}
        for(let y=0;y<H2;y++){const p=2*y*W2,l2=c(2*y-2,h-1)*W2,l=c(2*y-1,h-1)*W2,r=c(2*y+1,h-1)*W2,r2=c(2*y+2,h-1)*W2;for(let x=0;x<W2;x++)o[y*W2+x]=(t[l2+x]+t[r2+x]+4*(t[l+x]+t[r+x])+6*t[p+x])/16}return o},
      up=(a,[w,h],[W2,H2])=>{const t=new Float32Array(W2*h),o=new Float32Array(W2*H2);
        for(let x=0;x<W2;x++){const i=x>>1,r=Math.min(w-1,i+1),l=Math.max(0,i-1);for(let y=0;y<h;y++){const q=y*w;t[y*W2+x]=x&1?(a[q+i]+a[q+r])/2:(a[q+l]+6*a[q+i]+a[q+r])/8}}
        for(let y=0;y<H2;y++){const i=(y>>1)*W2,r=Math.min(h-1,(y>>1)+1)*W2,l=Math.max(0,(y>>1)-1)*W2;for(let x=0;x<W2;x++)o[y*W2+x]=y&1?(t[i+x]+t[r+x])/2:(t[l+x]+6*t[i+x]+t[r+x])/8}return o};
    const P=[I],sum=[];for(let l=0;l<n;l++){P.push(down(P[l],S[l],S[l+1]));sum.push(new Float32Array(P[l].length))}
    for(let k=0;k<=8;k++){const g=k/8;let a=I.map(v=>{const d=v-g;return d<0?-GR[Math.round(-d*512)]:GR[Math.round(d*512)]});   // what grows or shrinks around the tone g; each spot then uses its own two nearest tones
      for(let l=0;l<n;l++){const b=down(a,S[l],S[l+1]),u=up(b,S[l+1],S[l]),p=P[l],o=sum[l];for(let i=0;i<p.length;i++){const w=1-Math.abs(p[i]-g)*8;if(w>0)o[i]+=w*(a[i]-u[i])}a=b}}
    let e=sum[n-1];for(let l=n-2;l>=0;l--){const u=up(e,S[l+1],S[l]),o=sum[l];for(let i=0;i<o.length;i++)u[i]+=o[i];e=u}
    const f=g=>box(g,2,W,H),m=f(I),mm=f(I.map(v=>v*v)),me=f(e),ie=f(I.map((v,i)=>v*e[i])),A=new Float32Array(N),B=new Float32Array(N),o=new Float32Array(N*4);
    for(let i=0;i<N;i++){A[i]=much*(ie[i]-m[i]*me[i]+.0005*ST)/(Math.max(0,mm[i]-m[i]*m[i])+.0005);B[i]=much*me[i]-A[i]*m[i]}
    const a=f(A),b=f(B);for(let i=0;i<N;i++){o[4*i]=a[i];o[4*i+1]=b[i]}return{o,W,H,tone:Math.min(1.6,1/much)};
  }
  const bases=new WeakMap();
  /* src: image, video or canvas. key: object the base is remembered for (null: work it out each time). Returns a new canvas of size w x h, or null when this device can't do it.
     live: an object kept per video. The result is then the shared drawing surface, to be copied right away.
     den: a copy without noise (denoise.js), mixed in by Noise reduction and Color noise. src.big: the photo's own size, when src is a small copy
     part: src is only this part of the photo {x,y,w,h: 0..1, src: the whole photo}. It comes out as it would look within the whole */
  function run(src,key,w,h,look,live,den,part){
    if(!start())return null;const k=Math.min(1,max/Math.max(w,h));w=Math.max(1,Math.round(w*k));h=Math.max(1,Math.round(h*k));
    // 50 does 72 % of what 100 does, as in Lightroom. Colored noise goes completely.
    const nv=den?lookVal(look,'nr')/100:0,nr=nv*(1.88-.88*nv),nc=den?Math.max(nr,Math.min(1,1.6*nv),lookVal(look,'nc')/100):0,dk=den?nr+'/'+nc:'',P=part||{x:0,y:0,w:1,h:1},full=Math.max(w/P.w,h/P.h),now=held.find(q=>key&&!part&&q.key===key&&q.src===src&&q.w===w&&q.h===h&&q.dk===dk);let img=now&&now.img,ab=now&&now.ab,air=now&&now.air,sta=now&&now.st,b=now&&now.b;
    if(!now){
      let c=live&&live.c;if(!c||c.width!==w||c.height!==h){c=document.createElement('canvas');c.width=w;c.height=h;if(live)live.c=c}
      const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(src,0,0,w,h);   // also applies the photo's rotation and colour profile
      if(den){   // everything after this works with the cleaned picture, also Sharpening
        x.globalCompositeOperation='source-atop';if(nr){x.globalAlpha=nr;x.drawImage(den,0,0,w,h)}if(nc>nr){x.globalCompositeOperation='color';x.globalAlpha=(nc-nr)/(1-nr);x.drawImage(den,0,0,w,h)}
      }
      b=key&&bases.get(key);if(!b){const q=part?part.src:c;b=base(q,q.naturalWidth||q.width,q.naturalHeight||q.height,live?128:256,!live||!!look.dh);if(key)bases.set(key,b)}air=b.air;sta=b.st;
      if(live){air=live.air=live.air?live.air.map((v,i)=>v+(b.air[i]-v)*.08):b.air;const a=live.st||b.st;sta=live.st={};for(const i in a)sta[i]=a[i]+(b.st[i]-a[i])*.08}   // haze colour and brightness of the whole may only drift slowly, or a video would flicker
      gl.activeTexture(gl.TEXTURE0);if(live){img=(liveT=liveT||[tex(1),tex()])[0];gl.bindTexture(gl.TEXTURE_2D,img)}else img=tex(1);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);
      gl.activeTexture(gl.TEXTURE1);if(live){ab=liveT[1];gl.bindTexture(gl.TEXTURE_2D,ab)}else ab=tex();
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,b.W,b.H,0,gl.RGBA,gl.FLOAT,b.o);
      if(!live)c.width=0;
      if(key&&!live&&!part&&w*h<3e6){if(den)held=held.filter(q=>{if(q.key!==key||!q.dk||q.w!==w)return true;gl.deleteTexture(q.img);gl.deleteTexture(q.ab)});held.push({key,src,w,h,dk,img,ab,air,st:sta,b});if(held.length>4){const q=held.shift();gl.deleteTexture(q.img);gl.deleteTexture(q.ab)}}   // while a slider moves only the last step below is repeated
      else if(!live)key=null;
    }
    if(cv.width!==w)cv.width=w;if(cv.height!==h)cv.height=h;gl.viewport(0,0,w,h);
    gl.activeTexture(gl.TEXTURE2);const te=(look.te||0)/100,ti=(look.ti||0)/100,ex=look.ex||0,W=te||ti?white(te,ti):null,light=ex+(W?.2*W[0]+.75*W[1]+.05*W[2]:0),lk=[light,...['co','wh','bl','g1l','g2l','g3l','gB'].map(n=>look[n]||0),lookVal(look,'gb')].join()+[sta.lo,sta.mid,sta.hi].map(v=>v.toFixed(3))+JSON.stringify(LOOK_CURVES.map(n=>look[n]||0));if(!lutT)lutT=tex();gl.bindTexture(gl.TEXTURE_2D,lutT);
    if(lk!==lutK){lutK=lk;gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,1024,3,0,gl.RGBA,gl.FLOAT,table(look,sta,light))}
    if(look.cl>0){gl.activeTexture(gl.TEXTURE3);if(!claT)claT=tex();else gl.bindTexture(gl.TEXTURE_2D,claT);const q=b.cl=b.cl||clarity(live?b:bright(part?part.src:src,512));if(claK!==q){claK=q;gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,q.W,q.H,0,gl.RGBA,gl.FLOAT,q.o)}gl.uniform1f(U.ct,q.tone)}
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,img);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,ab);
    F1.forEach(n=>gl.uniform1f(U[n],den&&(n==='nr'||n==='nc')?0:lookVal(look,n)/(n==='ex'||n==='sR'?1:100)));if(look.dh>0&&look.cl>0)gl.uniform1f(U.dh,Math.min(1,look.dh/100*(1+.0075*look.cl)));   // Clarity makes Dehaze a little stronger, as in Lightroom
    gl.uniform1f(U.per,Math.min(1,full/(src.big||Math.max(src.naturalWidth||src.videoWidth||src.width,src.naturalHeight||src.videoHeight||src.height))));gl.uniform1i(U.wbOn,W?1:0);gl.uniform3fv(U.wb,(W||[0,0,0]).map(v=>Math.pow(2,v+ex)));
    const mx=[0,1,2,3,4,5,6,7].flatMap(i=>[..."hsl"].map(c=>(look[c+i]||0)/100*(c==='s'&&look[c+i]>0?MORE[i]:1))),mixOn=mx.some(Boolean);gl.uniform3fv(U.mx,mx);gl.uniform1i(U.mixOn,mixOn?1:0);gl.uniform1i(U.sceneOn,mixOn||W||look.dh||look.vi||look.sa?1:0);
    const G=[1,2,3].map(i=>tint(look['g'+i+'h']||0,look['g'+i+'s']||0));G.forEach((v,i)=>gl.uniform3fv(U['g'+(i+1)],v));gl.uniform1i(U.gradeOn,G.some(v=>v.some(Boolean))?1:0);
    gl.uniform2f(U.px,1/w,1/h);gl.uniform4f(U.part,P.x,P.y,P.w,P.h);gl.uniform1f(U.rel,full/1400);gl.uniform1f(U.seed,live?(live.n=((live.n||0)+37)%997):0);gl.uniform3fv(U.air,air);
    const so=11.9*Math.pow(lookVal(look,'gr')/100,1.7)*Math.max(0,lookVal(look,'gz')-25)/75*full/6240;if(so>.25){gl.activeTexture(gl.TEXTURE0);soften(img,w,h,so)}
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
