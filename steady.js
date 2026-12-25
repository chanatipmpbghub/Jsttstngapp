'use strict';
/* Steadying shaky videos. Works on small grey copies of the frames (Uint8Array, W x H); no browser functions in here, so it can be tested on its own.
   1. between(): follows about a hundred corners from one frame to the next and finds the camera movement most of them agree on (shift, turn, zoom).
   2. follow(): follows one chosen spot through all frames.
   3. solve(): the wanted camera path is a smoothed copy of the real one. The difference is the correction for each frame, plus one zoom that hides the edges. */
const Steady=(()=>{
  function pyramid(g,W,H){
    let d=new Float32Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,l=x?i-1:i,r=x<W-1?i+1:i,u=y?i-W:i,b=y<H-1?i+W:i;d[i]=(4*g[i]+2*(g[l]+g[r]+g[u]+g[b])+g[y?l-W:l]+g[y?r-W:r]+g[y<H-1?l+W:l]+g[y<H-1?r+W:r])/16}
    const o=[{d,w:W,h:H}];for(let k=0;k<3;k++){const p=o[k],w=p.w>>1,h=p.h>>1;if(w<24||h<24)break;d=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=2*y*p.w+2*x;d[y*w+x]=(p.d[i]+p.d[i+1]+p.d[i+p.w]+p.d[i+p.w+1])/4}o.push({d,w,h})}
    return o;
  }
  const px=(p,x,y)=>{x=x<0?0:x>p.w-1.001?p.w-1.001:x;y=y<0?0:y>p.h-1.001?p.h-1.001:y;const i=x|0,j=y|0,a=x-i,b=y-j,k=j*p.w+i;return(p.d[k]*(1-a)+p.d[k+1]*a)*(1-b)+(p.d[k+p.w]*(1-a)+p.d[k+p.w+1]*a)*b};
  // how well a spot can be followed: strong structure in two directions
  function score(p,x,y){let a=0,b=0,c=0;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const k=(y+j)*p.w+x+i,gx=p.d[k+1]-p.d[k-1],gy=p.d[k+p.w]-p.d[k-p.w];a+=gx*gx;b+=gx*gy;c+=gy*gy}return(a+c-Math.sqrt((a-c)*(a-c)+4*b*b))/200}
  function corners(P,x0,y0,x1,y1,nx,ny){
    const p=P[0],o=[],cw=(x1-x0)/nx,ch=(y1-y0)/ny;
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){let best=3,bx=0,by=0;
      for(let y=Math.max(8,Math.round(y0+j*ch));y<Math.min(p.h-8,y0+(j+1)*ch);y+=2)for(let x=Math.max(8,Math.round(x0+i*cw));x<Math.min(p.w-8,x0+(i+1)*cw);x+=2){const s=score(p,x,y);if(s>best){best=s;bx=x;by=y}}
      if(bx)o.push([bx,by])}
    return o;
  }
  // Lucas-Kanade: where did the patch around (x,y) in A go in B? Coarse to fine. Returns [dx,dy] or null.
  function track(A,B,x,y,R=5,g0=null,from=A.length-1){
    let u=g0?g0[0]/(1<<from):0,v=g0?g0[1]/(1<<from):0;
    for(let l=from;l>=0;l--){
      const a=A[l],b=B[l],s=1<<l,X=(x+.5)/s-.5,Y=(y+.5)/s-.5,n=2*R+1,I=new Float32Array(n*n),GX=new Float32Array(n*n),GY=new Float32Array(n*n);let xx=0,xy=0,yy=0,e=0;
      for(let j=-R,k=0;j<=R;j++)for(let i=-R;i<=R;i++,k++){I[k]=px(a,X+i,Y+j);const gx=(px(a,X+i+1,Y+j)-px(a,X+i-1,Y+j))/2,gy=(px(a,X+i,Y+j+1)-px(a,X+i,Y+j-1))/2;GX[k]=gx;GY[k]=gy;xx+=gx*gx;xy+=gx*gy;yy+=gy*gy}
      const det=xx*yy-xy*xy;if(det<n*n*.5){if(l)continue;return null}
      for(let it=0;it<12;it++){let p=0,q=0;e=0;for(let j=-R,k=0;j<=R;j++)for(let i=-R;i<=R;i++,k++){const d=I[k]-px(b,X+i+u,Y+j+v);p+=d*GX[k];q+=d*GY[k];e+=Math.abs(d)}
        const du=(yy*p-xy*q)/det,dv=(xx*q-xy*p)/det;u+=du;v+=dv;if(Math.abs(du)+Math.abs(dv)<.01)break}
      if(l){u*=2;v*=2}else if(e/(n*n)>14||!(Math.abs(u)<a.w/3)||!(Math.abs(v)<a.h/3))return null;
    }
    return x+u<2||y+v<2||x+u>B[0].w-3||y+v>B[0].h-3?null:[u,v];
  }
  // shift, turn and zoom about the middle that fits the pairs best (least squares): q = z*R*p + t
  function fit(l){
    let n=l.length,px=0,py=0,qx=0,qy=0;l.forEach(m=>{px+=m[0];py+=m[1];qx+=m[2];qy+=m[3]});px/=n;py/=n;qx/=n;qy/=n;let a=0,b=0,d=0;
    l.forEach(m=>{const x=m[0]-px,y=m[1]-py,X=m[2]-qx,Y=m[3]-qy;a+=x*X+y*Y;b+=x*Y-y*X;d+=x*x+y*y});if(d<1e-6)return null;a/=d;b/=d;return{a,b,x:qx-a*px+b*py,y:qy-b*px-a*py};
  }
  const off=(m,t)=>Math.hypot(t.a*m[0]-t.b*m[1]+t.x-m[2],t.b*m[0]+t.a*m[1]+t.y-m[3]);
  function between(A,B){
    const W=A[0].w,H=A[0].h,l=[];corners(A,0,0,W,H,W>=H?13:8,W>=H?8:13).forEach(([x,y])=>{const d=track(A,B,x,y);if(d)l.push([x-W/2,y-H/2,x+d[0]-W/2,y+d[1]-H/2])});
    const none={x:0,y:0,r:0,s:0,ok:false};if(l.length<6)return none;let best=null,bn=0,seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
    for(let i=0;i<90;i++){const p=l[rnd()*l.length|0],q=l[rnd()*l.length|0];if(Math.hypot(p[0]-q[0],p[1]-q[1])<W*.12)continue;const t=fit([p,q]);if(!t||Math.abs(Math.hypot(t.a,t.b)-1)>.15)continue;let n=0;l.forEach(m=>{const e=off(m,t);if(e<.7)n+=1-e*.5});if(n>bn){bn=n;best=t}}
    if(!best)return none;for(const lim of[.8,.6,.5]){const g=l.filter(m=>off(m,best)<lim);if(g.length<5)break;best=fit(g)||best;bn=g.length}
    if(bn<Math.max(5,l.length*.25))return none;   // a cut, or a blurred frame
    return{x:best.x,y:best.y,r:Math.atan2(best.b,best.a),s:Math.log(Math.hypot(best.a,best.b)),ok:true};
  }
  // steps between frames -> position over time
  function path(steps){const o={x:[0],y:[0],r:[0],s:[0]};steps.forEach((d,i)=>{for(const k in o)o[k].push(o[k][i]+d[k])});return o}
  // One spot (pixels) of frame i0 through all frames. steps: camera movement, used where the spot can't be seen. Yields now and then so the page can breathe.
  function*follow(frames,W,H,steps,i0,x0,y0){
    const n=frames.length,X=new Array(n),Y=new Array(n),R=Math.max(12,Math.round(Math.max(W,H)*.075));X[i0]=x0;Y[i0]=y0;let lost=0;
    for(const dir of[1,-1]){
      let A=pyramid(frames[i0],W,H),x=x0,y=y0;const ref=A;
      for(let i=i0+dir;i>=0&&i<n;i+=dir){
        const B=pyramid(frames[i],W,H),st=steps[dir>0?i-1:i],l=corners(A,x-R,y-R,x+R,y+R,5,5).map(([a,b])=>track(A,B,a,b)).filter(Boolean),med=k=>{const s=l.map(d=>d[k]).sort((a,b)=>a-b);return s[s.length>>1]};
        let d=null;if(l.length>=4){const a=med(0),b=med(1),g=l.filter(q=>Math.hypot(q[0]-a,q[1]-b)<.9);if(g.length>=3)d=[g.reduce((t,q)=>t+q[0],0)/g.length,g.reduce((t,q)=>t+q[1],0)/g.length]}
        if(!d){lost++;const c=Math.cos(st.r)*Math.exp(st.s),s=Math.sin(st.r)*Math.exp(st.s),u=x-W/2,v=y-H/2;d=dir>0?[c*u-s*v+st.x-u,s*u+c*v+st.y-v]:[-st.x,-st.y]}
        x+=d[0];y+=d[1];
        // compare with the first picture of the spot, so small errors don't add up
        if(x>10&&y>10&&x<W-10&&y<H-10){const q=track(ref,B,x0,y0,9,[x-x0,y-y0],0);if(q&&Math.hypot(x0+q[0]-x,y0+q[1]-y)<2){x=x0+q[0];y=y0+q[1]}}
        x=Math.min(W*1.5,Math.max(-W*.5,x));y=Math.min(H*1.5,Math.max(-H*.5,y));X[i]=x;Y[i]=y;A=B;yield i;
      }
    }
    return{x:X,y:Y,lost:lost/Math.max(1,n-1)};
  }
  // weighted straight-line fit around each moment: takes out the shake but keeps an even pan as it is
  function smooth(T,v,sg){
    const n=T.length,o=new Array(n);let a=0,b=0;
    for(let i=0;i<n;i++){while(T[a]<T[i]-3*sg)a++;while(b<n&&T[b]<=T[i]+3*sg)b++;let s=0,st=0,stt=0,sv=0,stv=0;
      for(let j=a;j<b;j++){const t=T[j]-T[i],w=Math.exp(-t*t/(2*sg*sg));s+=w;st+=w*t;stt+=w*t*t;sv+=w*v[j];stv+=w*t*v[j]}const d=s*stt-st*st;o[i]=d>1e-9*s*s?(stt*sv-st*stv)/d:sv/s}
    return o;
  }
  // zoom needed so that a moved and turned W x H picture still fills its frame
  function need(W,H,x,y,r,s){const c=Math.cos(r),n=Math.sin(r),e=Math.exp(s),bx=c*x+n*y,by=-n*x+c*y;let u=1e9;
    for(const i of[-1,1])for(const j of[-1,1]){const X=i*W/2,Y=j*H/2,ax=c*X+n*Y,ay=-n*X+c*Y;u=Math.min(u,ax>0?(W/2*e+bx)/ax:(W/2*e-bx)/-ax,ay>0?(H/2*e+by)/ay:(H/2*e-by)/-ay)}return u>.05?1/u:20}
  /* p: {W,H,T,x,y,r,s, f:{x,y}} ; amt 0..100 ; spot: hold the chosen spot instead of the whole picture ; a,b: the part of the video that is used ; cap: largest zoom.
     Result: per frame x,y (parts of the width/height), r, s, and the zoom z. */
  function solve(p,amt,spot,a,b,cap=1.35){
    const{W,H}=p,I=[];p.T.forEach((t,i)=>{if(t>=a-.05&&t<=b+.05)I.push(i)});if(I.length<3||!(amt>0))return null;
    const T=I.map(i=>p.T[i]),n=T.length,sg=.1*Math.pow(35,amt/100),get=v=>I.map(i=>v[i]),r=get(p.r),s=get(p.s),sr=smooth(T,r,sg),ss=smooth(T,s,sg),dr=sr.map((v,i)=>v-r[i]),ds=ss.map((v,i)=>v-s[i]),use=spot&&p.f;
    const x=get(use?p.f.x:p.x),y=get(use?p.f.y:p.y),sx=smooth(T,x,sg),sy=smooth(T,y,sg);
    const at=(i,f)=>{const R=dr[i]*f,S=ds[i]*f;if(!use)return[(sx[i]-x[i])*f,(sy[i]-y[i])*f,R,S];
      const u=x[i]-W/2,v=y[i]-H/2,e=Math.exp(S),c=Math.cos(R)*e,q=Math.sin(R)*e;return[u+(sx[i]-x[i])*f-(c*u-q*v),v+(sy[i]-y[i])*f-(q*u+c*v),R,S]};
    // where the correction would need more zoom than allowed it is weakened, gently and around that moment only
    const fr=T.map((_,i)=>{if(need(W,H,...at(i,1))<=cap)return 1;let lo=0,hi=1;for(let k=0;k<12;k++){const m=(lo+hi)/2;if(need(W,H,...at(i,m))<=cap)lo=m;else hi=m}return lo});
    const win=(v,f)=>v.map((_,i)=>{const l=[];for(let j=i;j>=0&&T[i]-T[j]<=.5;j--)l.push(v[j]);for(let j=i+1;j<n&&T[j]-T[i]<=.5;j++)l.push(v[j]);return f(l)});
    const soft=fr.some(f=>f<1)?win(win(fr,l=>Math.min(...l)),l=>l.reduce((a,b)=>a+b,0)/l.length):fr;
    const o={T,x:[],y:[],r:[],s:[],z:1};for(let i=0;i<n;i++){const q=at(i,soft[i]);o.z=Math.max(o.z,need(W,H,...q));o.x.push(q[0]/W);o.y.push(q[1]/H);o.r.push(q[2]);o.s.push(q[3])}
    o.z=Math.min(cap*1.01,o.z*1.004);return o;
  }
  // correction at time t. exact: t is the time stamp of the frame itself; otherwise the frame shown is the last one before t.
  function at(o,t,exact){
    const T=o.T,n=T.length;let a=0,b=n-1;t+=.004;if(t<=T[0])b=0;else if(t>=T[b])a=b;else while(b-a>1){const m=(a+b)>>1;if(T[m]<=t)a=m;else b=m}
    const i=t>=T[n-1]?n-1:a,j=Math.min(n-1,i+1),f=exact&&j>i?Math.min(1,Math.max(0,(t-.004-T[i])/(T[j]-T[i]))):0,k=v=>v[i]+(v[j]-v[i])*f;return{i,x:k(o.x),y:k(o.y),r:k(o.r),s:Math.exp(k(o.s)),z:o.z};
  }
  return{pyramid,between,path,follow,solve,at,need};
})();
