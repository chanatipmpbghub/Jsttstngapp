'use strict';
/* Masks, as in Lightroom: a mask selects a part of a photo and has settings of its own, which come on top of those of the whole photo. This file says which points a mask selects; look.js applies the settings, app.js has the tools.
   A look (look.js) keeps them in ms, a list of
     {id, n: name, off: hidden, inv: inverted, look: its settings (MASK_KEYS), p: the parts it is made of, one after the other}
   A part: {k: kind, id, op: '+' add (the first one always), '-' subtract, '&' intersect, inv: inverted, ...}. Places are 0..1 of the photo, sizes are parts of its long side, so a mask fits any size and follows crop and flips.
     lin  a, b: everything on the far side of a is selected, nothing beyond b, less and less in between         rad  c: middle, r: both radii, a: angle in degrees, f: Feather 0..100
     br   s: strokes {r: radius, f: Feather, w: Flow, e: eraser, p: [x,y,x,y,...]}                             lum  r: four brightnesses 0..100: nothing below the first, all from the second to the third, nothing above the last
     col  s: colors that were tapped (pick()), f: Refine 0..100                                                sub sky bg obj  d: what a network found (masknet.js), as text (pack()). bg is the subject the other way round
   Nothing in here is ever changed: an edit makes new objects. That is how the results below are kept, and undo needs no more than the old list. */
const MASK_KEYS=['ex','co','hi','sh','wh','bl','te','ti','sa','hu','tx','cl','dh','nr','sp'];
const Masks=(()=>{
  const ids=new WeakMap();let last=0;const idOf=o=>{let i=ids.get(o);if(!i)ids.set(o,i=++last);return i};
  const live=m=>!m.off&&m.p.length>0&&!!m.look&&MASK_KEYS.some(k=>m.look[k]),on=ms=>!!ms&&ms.some(live);
  const key=ms=>on(ms)?ms.filter(live).map(m=>'m'+idOf(m.p)+(m.inv?'i':'')+':'+MASK_KEYS.map(k=>m.look[k]||0)).join(';'):'';
  const S=(t)=>t<=0?0:t>=1?1:t*t*(3-2*t);   // how a selection fades
  // ---- the photo itself, for the tools that look at it
  const pix=[];
  function pixels(el,W,H){
    let q=pix.find(q=>q.el===el&&q.W===W&&q.H===H);if(q)return q;const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(el,0,0,W,H);
    q={el,W,H,d:x.getImageData(0,0,W,H).data};c.width=0;pix.unshift(q);pix.length=Math.min(pix.length,2);return q;
  }
  const LI=Float32Array.from({length:256},(_,i)=>i<=10?i/3294.6:Math.pow((i/255+.055)/1.055,2.4)),CB=Float32Array.from({length:4097},(_,i)=>{const t=i/4096;return t>.008856?Math.cbrt(t):7.787*t+16/116});
  function lab(r,g,b,o){const R=LI[r],G=LI[g],B=LI[b],x=CB[(R*.4339+G*.3762+B*.1899)*4096|0],y=CB[(R*.2126+G*.7152+B*.0722)*4096|0],z=CB[(R*.0178+G*.1095+B*.8729)*4096|0];o[0]=116*y-16;o[1]=500*(x-y);o[2]=200*(y-z);return o}
  function pick(el,x,y){   // the color at a place: the average of what is under a finger tip
    const w=el.naturalWidth||el.width,h=el.naturalHeight||el.height,k=Math.min(1,400/Math.max(w,h)),q=pixels(el,Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k))),X=Math.min(q.W-1,x*q.W|0),Y=Math.min(q.H-1,y*q.H|0),s=[0,0,0],o=[];let n=0;
    for(let v=Math.max(0,Y-1);v<=Math.min(q.H-1,Y+1);v++)for(let u=Math.max(0,X-1);u<=Math.min(q.W-1,X+1);u++){const i=4*(v*q.W+u);lab(q.d[i],q.d[i+1],q.d[i+2],o);for(let j=0;j<3;j++)s[j]+=o[j];n++}
    return s.map(v=>Math.round(v/n*10)/10);
  }
  function light(el,x,y){const[l]=pick(el,x,y),Y=l>8?Math.pow((l+16)/116,3):l/903.3;return 100*(Y<=.0031308?12.92*Y:1.055*Math.pow(Y,1/2.4)-.055)}   // its brightness, 0..100, on the scale of the Luminance range
  // ---- what a network found, as text: runs of the same value (32 steps), first width and height
  function pack(a,w,h){
    const b=[];let i=0;const n=w*h;while(i<n){const v=Math.round(a[i]*31/255);let j=i+1;while(j<n&&Math.round(a[j]*31/255)===v)j++;let l=j-i;i=j;if(l<8)b.push(v<<3|l);else{b.push(v<<3);while(l>127){b.push(l&127|128);l>>>=7}b.push(l)}}
    let s='';for(let i=0;i<b.length;i+=4096)s+=String.fromCharCode(...b.slice(i,i+4096));return w+','+h+','+btoa(s);
  }
  function unpack(d){
    const[w,h,t]=d.split(','),s=atob(t),a=new Uint8Array(w*h);let i=0,n=0;while(i<s.length){const c=s.charCodeAt(i++);let l=c&7;if(!l){let k=0,q;do{q=s.charCodeAt(i++);l|=(q&127)<<k;k+=7}while(q&128)}a.fill((c>>3)*255/31,n,n+l);n+=l}
    return{w:+w,h:+h,a};
  }
  // ---- the parts, each as W x H numbers 0..255
  const each=(W,H,f)=>{const o=new Uint8Array(W*H);for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++)o[i]=255*f(x+.5,y+.5)+.5;return o};
  /* How they fade is measured in Lightroom, in thousandths (a grey card with masks, tests/lightroom/set3.py; tests/maskcore.mjs has points of it). LIN: at every tenth of the way. RAD and DAB, for Feather 0, 25, 50, 75, 100: at which
     distance from the middle (in radii) as much is selected as AMT says. A circle goes on to 1.41 of its radius, as in Lightroom */
  const AMT=[1,.99,.95,.9,.8,.7,.6,.5,.4,.3,.2,.1,.05,.02,.005,0],LIN=[1000,962,872,740,587,437,289,168,74,18,0],
    RAD=[Array(16).fill(998),[370,452,581,658,745,805,852,894,932,965,1001,1051,1098,1162,1256,1360],[130,234,397,493,596,668,727,788,848,910,988,1099,1185,1278,1360,1410],[0,47,127,225,385,512,609,697,775,853,946,1073,1168,1263,1344,1410],[0,31,73,132,233,331,426,530,635,742,871,1034,1144,1246,1324,1410]],
    DAB=[[720,785,842,864,888,905,921,935,948,961,972,984,992,1000,1009,1018],[450,588,716,756,800,837,870,895,916,935,954,973,985,995,1006,1018],[120,275,379,536,630,695,746,789,831,873,910,948,968,984,997,1018],[0,147,257,308,366,417,477,548,623,690,774,868,919,955,984,1008],[0,3,53,93,153,202,242,281,324,375,438,537,639,768,872,987]];
  function through(X,Y){   // a smooth curve through points that never overshoots (Fritsch, Butland)
    const n=X.length,h=[],d=[],m=[];for(let i=0;i<n-1;i++){h[i]=X[i+1]-X[i];d[i]=(Y[i+1]-Y[i])/h[i]}
    for(let i=0;i<n;i++)if(!i||i>n-2){const a=i?n-2:0,b=i?n-3:1,v=((2*h[a]+h[b])*d[a]-h[a]*d[b])/(h[a]+h[b]);m[i]=v*d[a]<=0?0:d[a]*d[b]<=0&&Math.abs(v)>3*Math.abs(d[a])?3*d[a]:v}else{const a=2*h[i]+h[i-1],b=h[i]+2*h[i-1];m[i]=d[i-1]*d[i]<=0?0:(a+b)/(a/d[i-1]+b/d[i])}
    return x=>{if(x<=X[0])return Y[0];if(x>=X[n-1])return Y[n-1];let i=0;while(x>X[i+1])i++;const t=(x-X[i])/h[i],u=1-t;return u*u*((1+2*t)*Y[i]+t*h[i]*m[i])+t*t*((1+2*u)*Y[i+1]-u*h[i]*m[i+1])};
  }
  // how much is selected at a distance, for any Feather. soft: the least width of the edge
  function fade(T,f,soft){const F=[0,25,50,75,100],g=cl100(f);let last=-1;return through(AMT.map((_,i)=>last=Math.max(last+1e-5,through(F,T.map(t=>t[i]))(g)/1000+soft*(i/15-.5))),AMT)}
  const cl100=v=>Math.min(100,Math.max(0,v||0)),even=through(LIN.map((_,i)=>i/10),LIN.map(v=>v/1000)),EVEN=Float32Array.from({length:1025},(_,i)=>even(i/1024));
  function lin(c,W,H){const ax=c.a[0]*W,ay=c.a[1]*H,dx=c.b[0]*W-ax,dy=c.b[1]*H-ay,q=Math.max(1e-6,dx*dx+dy*dy);return each(W,H,(x,y)=>EVEN[Math.min(1024,Math.max(0,((x-ax)*dx+(y-ay)*dy)/q*1024+.5))|0])}
  function rad(c,W,H){
    const L=Math.max(W,H),t=(c.a||0)*Math.PI/180,co=Math.cos(t),si=Math.sin(t),rx=Math.max(.5,c.r[0]*L),ry=Math.max(.5,c.r[1]*L),X=c.c[0]*W,Y=c.c[1]*H,f=fade(RAD,c.f,Math.min(.5,3/Math.min(rx,ry))),k=Uint8Array.from({length:1025},(_,i)=>255*f(i/640)+.5),o=new Uint8Array(W*H);
    for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){const u=x+.5-X,v=y+.5-Y,p=(u*co+v*si)/rx,q=(v*co-u*si)/ry,d=p*p+q*q;if(d<2.5)o[i]=k[Math.sqrt(d)*640+.5|0]}return o;
  }
  function lum(c,W,H,el){const{d}=pixels(el,W,H),[a,b,e,f]=c.r,t=new Uint8Array(256*4),o=new Uint8Array(W*H);for(let i=0;i<1024;i++){const v=i/1020*100;t[i]=255*Math.min(v<b?a<b?S((v-a)/(b-a)):0:1,v>e?f>e?S((f-v)/(f-e)):0:1)+.5}for(let i=0;i<o.length;i++)o[i]=t[(d[4*i]*.2126+d[4*i+1]*.7152+d[4*i+2]*.0722)*4|0];return o}
  function col(c,W,H,el){
    const{d}=pixels(el,W,H),o=new Uint8Array(W*H),q=[0,0,0],far=5+45*Math.pow((c.f==null?50:c.f)/100,1.5),s=c.s;let p=-1,pv=0;
    for(let i=0;i<o.length;i++){const r=d[4*i],g=d[4*i+1],b=d[4*i+2],k=r<<16|g<<8|b;if(k!==p){p=k;lab(r,g,b,q);let m=1e9;for(const a of s){const l=(q[0]-a[0])*.45,u=q[1]-a[1],v=q[2]-a[2];m=Math.min(m,l*l+u*u+v*v)}pv=255*(1-S((Math.sqrt(m)/far-.5)/.9))+.5}o[i]=pv}
    return o;
  }
  /* Brush: dabs along the stroke, a quarter of the radius apart. Every dab lets less of the unselected rest through, so slow or repeated painting adds up. Measured in Lightroom: Flow 100
     selects all at once, 50 a ninth per dab, which makes about half in one pass, and 20 a 35th. What is painted already is kept (br), so a longer stroke costs only its new dabs */
  const br=new Map();
  function brush(c,W,H){
    const id=c.id+'|'+W+'|'+H;let e=br.get(id);const same=e&&e.s.length<=c.s.length&&e.s.every((s,i)=>s===c.s[i]);
    if(!same)e={s:[],m:new Float32Array(W*H),A:new Float32Array(W*H),o:new Uint8Array(W*H),b:null,at:0};else br.delete(id);br.set(id,e);if(br.size>6)br.delete(br.keys().next().value);
    const L=Math.max(W,H);
    // one dab at x,y into A, k times as much as usual; gives the box it touched
    const dab=(A,x,y,k)=>{const R=e.R,t=e.t,x0=Math.max(0,Math.floor(x-R)),x1=Math.min(W,Math.ceil(x+R)+1),y0=Math.max(0,Math.floor(y-R)),y1=Math.min(H,Math.ceil(y+R)+1),z=512/R/R;if(x0>=x1||y0>=y1)return null;
      for(let v=y0;v<y1;v++){const a=(v+.5-y)**2;for(let u=x0,i=v*W+x0;u<x1;u++,i++){const q=((u+.5-x)**2+a)*z;if(q<512)A[i]+=k*t[q|0]}}return[x0,y0,x1,y1]};
    const grow=(b,d)=>b?[Math.min(b[0],d[0]),Math.min(b[1],d[1]),Math.max(b[2],d[2]),Math.max(b[3],d[3])]:d;
    const shut=()=>{const b=e.b,s=e.s[e.s.length-1];if(!b)return;if(e.tip){dab(e.A,...e.tip);e.tip=null}for(let y=b[1];y<b[3];y++)for(let i=y*W+b[0],n=y*W+b[2];i<n;i++)if(e.A[i]){const k=Math.exp(-e.A[i]);e.m[i]=s.e?e.m[i]*k:1-(1-e.m[i])*k;e.A[i]=0}e.b=null};   // a finished stroke
    for(let n=Math.max(0,e.s.length-1);n<c.s.length;n++){
      const s=c.s[n];if(n>=e.s.length){shut();e.s.push(s);e.at=0;const R=1.02*Math.max(.7,s.r*L),f=fade(DAB,s.f,0),w=cl100(s.w)/100,a=w/(8.655-8.929*w+1.274*w*w);e.R=R;e.t=Float32Array.from({length:513},(_,i)=>-Math.log(Math.max(1e-18,1-a*f(1.02*Math.sqrt(i/512)))))}
      const p=s.p,g=.25/1.02*e.R,old=e.at===p.length;let d=null;const put=(x,y,k)=>{const b=dab(e.A,x,y,k);if(b)d=grow(d,b)};
      if(!e.at){e.x=p[0]*W;e.y=p[1]*H;e.rest=0;put(e.x,e.y,1);e.at=2}
      for(;e.at<p.length;e.at+=2){const x=p[e.at]*W,y=p[e.at+1]*H,l=Math.hypot(x-e.x,y-e.y);let a=g-e.rest;for(;a<=l;a+=g)put(e.x+(x-e.x)*a/l,e.y+(y-e.y)*a/l,1);e.rest=l-(a-g);e.x=x;e.y=y}
      // the last dab lies at the finger and counts as much as the way since the one before; when the stroke goes on it is taken away again
      if(!old||d){
        const T=e.T||(e.T=new Float32Array(W*H)),k=e.rest/g;let t=null;if(e.tip){d=grow(d,e.tip.box);e.tip=null}if(k>0){t=dab(T,e.x,e.y,k);if(t){e.tip=[e.x,e.y,k];e.tip.box=t;d=grow(d,t)}}
        if(d){e.b=grow(e.b,d);for(let y=d[1];y<d[3];y++)for(let i=y*W+d[0],q=y*W+d[2];i<q;i++){const k=Math.exp(-e.A[i]-T[i]);e.o[i]=255*(s.e?e.m[i]*k:1-(1-e.m[i])*k)+.5}}
        if(t)for(let y=t[1];y<t[3];y++)T.fill(0,y*W+t[0],y*W+t[2]);
      }
    }
    return e.o;
  }
  /* What a network found is a small, soft map. A guided filter (He, Sun, Tang) makes it as sharp as the photo: near its edge every point goes to the side whose color it has. Worked out on a copy of the thing that is at most 1000 points wide, used at full size */
  function mean(a,R,W,H){
    const t=new Float32Array(W*H),o=new Float32Array(W*H);
    for(let y=0;y<H;y++){let s=0,q=0;const r=y*W;for(let i=0;i<Math.min(R,W);i++){s+=a[r+i];q++}for(let i=0;i<W;i++){if(i+R<W){s+=a[r+i+R];q++}if(i-R-1>=0){s-=a[r+i-R-1];q--}t[r+i]=s/q}}
    const c=new Float32Array(W);let q=0;for(let y=0;y<Math.min(R,H);y++){for(let i=0;i<W;i++)c[i]+=t[y*W+i];q++}
    for(let y=0;y<H;y++){if(y+R<H){const r=(y+R)*W;for(let i=0;i<W;i++)c[i]+=t[r+i];q++}if(y-R-1>=0){const r=(y-R-1)*W;for(let i=0;i<W;i++)c[i]-=t[r+i];q--}const r=y*W;for(let i=0;i<W;i++)o[r+i]=c[i]/q}
    return o;
  }
  function grow(a,w,h,W,H,f=1){   // a small picture of numbers, larger
    const o=new Float32Array(W*H),X=new Int32Array(W),Xf=new Float32Array(W);for(let x=0;x<W;x++){const v=Math.min(w-1,Math.max(0,(x+.5)*w/W-.5));X[x]=Math.min(w-2,v|0);Xf[x]=v-X[x]}
    for(let y=0;y<H;y++){const v=Math.min(h-1,Math.max(0,(y+.5)*h/H-.5)),i=Math.min(h-2,v|0)*w,g=v-Math.min(h-2,v|0);for(let x=0,n=y*W;x<W;x++,n++){const j=i+X[x],e=Xf[x],p=a[j]+(a[j+1]-a[j])*e,q=a[j+w]+(a[j+w+1]-a[j+w])*e;o[n]=(p+(q-p)*g)*f}}
    return o;
  }
  function sharp(q,W,H,el){
    const o=new Uint8Array(W*H);let x0=q.w,y0=q.h,x1=-1,y1=-1;for(let y=0,i=0;y<q.h;y++)for(let x=0;x<q.w;x++,i++)if(q.a[i]>8){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(x1<0)return o;
    // only the part of the photo with the thing in it, so a small thing gets as many points as a large one
    const pad=.05*Math.max((x1-x0+1)/q.w*W,(y1-y0+1)/q.h*H)+4,X0=Math.max(0,Math.floor(x0/q.w*W-pad)),Y0=Math.max(0,Math.floor(y0/q.h*H-pad)),X1=Math.min(W,Math.ceil((x1+1)/q.w*W+pad)),Y1=Math.min(H,Math.ceil((y1+1)/q.h*H+pad)),BW=X1-X0,BH=Y1-Y0;
    const k=Math.min(1,1000/Math.max(BW,BH)),w=Math.max(4,Math.round(BW*k)),h=Math.max(4,Math.round(BH*k)),n=w*h,D=pixels(el,W,H).d,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';
    const nw=el.naturalWidth||el.width,nh=el.naturalHeight||el.height;g.drawImage(el,X0/W*nw,Y0/H*nh,BW/W*nw,BH/H*nh,0,0,w,h);const d=g.getImageData(0,0,w,h).data;c.width=0;
    const P=new Float32Array(n);for(let y=0,i=0;y<h;y++){const v=Math.min(q.h-1,Math.max(0,(Y0+(y+.5)/h*BH)/H*q.h-.5)),a=Math.min(q.h-2,v|0),e=v-a;for(let x=0;x<w;x++,i++){const u=Math.min(q.w-1,Math.max(0,(X0+(x+.5)/w*BW)/W*q.w-.5)),b=Math.min(q.w-2,u|0),f=u-b,j=a*q.w+b,t=q.a[j]+(q.a[j+1]-q.a[j])*f,z=q.a[j+q.w]+(q.a[j+q.w+1]-q.a[j+q.w])*f;P[i]=(t+(z-t)*e)/255}}
    const I=[0,1,2].map(j=>{const a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=d[4*i+j]/255;return a}),mul=(a,b)=>{const o=new Float32Array(n);for(let i=0;i<n;i++)o[i]=a[i]*b[i];return o};
    const R=Math.max(2,Math.round(Math.max(w,h)/90)),E=.0004,f=a=>mean(a,R,w,h),mI=I.map(f),mP=f(P),cP=I.map(a=>f(mul(a,P))),V=[[0,0],[0,1],[0,2],[1,1],[1,2],[2,2]].map(([a,b])=>f(mul(I[a],I[b]))),A=[0,1,2].map(()=>new Float32Array(n)),B=new Float32Array(n);
    for(let i=0;i<n;i++){
      const r=mI[0][i],g=mI[1][i],b=mI[2][i],p=mP[i],a=V[0][i]-r*r+E,c=V[1][i]-r*g,e=V[2][i]-r*b,s=V[3][i]-g*g+E,t=V[4][i]-g*b,u=V[5][i]-b*b+E,x=cP[0][i]-r*p,y=cP[1][i]-g*p,z=cP[2][i]-b*p,c0=s*u-t*t,c1=e*t-c*u,c2=c*t-e*s,D=a*c0+c*c1+e*c2;
      const A0=(c0*x+c1*y+c2*z)/D,A1=(c1*x+(a*u-e*e)*y+(c*e-a*t)*z)/D,A2=(c2*x+(c*e-a*t)*y+(a*s-c*c)*z)/D;A[0][i]=A0;A[1][i]=A1;A[2][i]=A2;B[i]=p-A0*r-A1*g-A2*b}
    const[a0,a1,a2,b0]=[...A,B].map(v=>grow(f(v),w,h,BW,BH));
    for(let y=0,i=0;y<BH;y++)for(let x=0,j=(Y0+y)*W+X0;x<BW;x++,i++,j++)o[j]=255*S(((a0[i]*D[4*j]+a1[i]*D[4*j+1]+a2[i]*D[4*j+2])/255+b0[i]-.2)/.6)+.5;
    return o;
  }
  const found=[];   // sharp() takes a moment: the last ones are kept, a mask can have many
  function find(c,W,H,el){let q=found.find(q=>q.d===c.d&&q.el===el&&q.W===W&&q.H===H);if(!q){q={d:c.d,el,W,H,o:sharp(unpack(c.d),W,H,el)};found.unshift(q);let s=0;for(let i=0;i<found.length;i++){s+=found[i].o.length;if(i>1&&s>6e7){found.length=i;break}}}return q.o}
  const kinds={lin,rad,br:brush,lum,col,sub:find,sky:find,bg:find,obj:find};
  // ---- a whole mask. N: its longest side. Kept until one of its parts changes
  const done=new Map(),elId=el=>idOf(el);
  function raster(m,el,N){
    const w=el.naturalWidth||el.width,h=el.naturalHeight||el.height,k=Math.min(N,Math.max(w,h,512))/Math.max(w,h),W=Math.max(2,Math.round(w*k)),H=Math.max(2,Math.round(h*k)),id=elId(el)+'|'+m.id+'|'+W+'|'+H,v=idOf(m.p)+(m.inv?'i':'');let e=done.get(id);if(e&&e.v===v&&m.id!=null){done.delete(id);done.set(id,e);return e}
    const o=new Uint8Array(W*H);
    m.p.forEach((c,j)=>{const a=kinds[c.k](c,W,H,el),x=!!c.inv!==(c.k==='bg')?255:0,op=j?c.op||'+':'+',n=o.length;   // x: the other way round
      if(!j&&!x)o.set(a);else if(op==='+')for(let i=0;i<n;i++){const q=a[i]^x;o[i]=o[i]?q?255-((255-o[i])*(255-q)/255+.5|0):o[i]:q}
      else{const y=op==='-'?255-x:x;for(let i=0;i<n;i++)if(o[i])o[i]=(o[i]*(a[i]^y)+127)/255}});
    if(m.inv)for(let i=0;i<o.length;i++)o[i]=255-o[i];
    e={w:W,h:H,a:o,v};done.set(id,e);let sum=0;done.forEach(q=>sum+=q.a.length);for(const[k,q]of done){if(sum<6e7)break;if(q!==e){sum-=q.a.length;done.delete(k)}}
    return e;
  }
  // for Look.run: the masks that count, with what they select. el: the photo
  const get=(ms,el,N)=>on(ms)?ms.filter(live).map(m=>({look:m.look,r:raster(m,el,N)})):null;
  return{on,key,raster,get,pick,light,pack,unpack,S};
})();
