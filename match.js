/* Match: gives one photo the mood of another. It looks at the finished picture, not at its settings, so the picked photo can come straight from a camera.
   mood(canvas): the mood in 15 numbers. find(render, want): the values of Light, Color and Grade (shadows and highlights) that bring a photo there.
   Two photos of one place never look the same in these numbers, even without any edit: one shows more sky, the other a dark door. How far they usually lie apart was measured on both halves of 1,200 public photos (Open Images);
   W turns a difference into steps of that size. So a difference that other contents explain changes little, a real one is followed. The second number of K says how far each slider usually goes. */
const Match=(()=>{
  const LIN=Float32Array.from({length:256},(_,i)=>i<11?i/3294.6:Math.pow((i/255+.055)/1.055,2.4)),cl=(v,a,b)=>Math.min(b,Math.max(a,v));
  // seven steps of brightness from the darkest to the brightest parts, how strong the colors are (2), the tint of dark, middle and bright parts (6; gray things count most: their color comes from the light, not from the thing). All in OKLab
  function mood(c){
    const w=c.width,h=c.height,d=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data,n=w*h,L=new Float32Array(n),A=new Float32Array(n),B=new Float32Array(n);
    for(let i=0;i<n;i++){const r=LIN[d[4*i]],g=LIN[d[4*i+1]],b=LIN[d[4*i+2]],l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
      L[i]=.2104542553*l+.793617785*m-.0040720468*s;A[i]=1.9779984951*l-2.428592205*m+.4505937099*s;B[i]=.0259040371*l+.7827717662*m-.808675766*s}
    const o=L.slice().sort(),q=p=>o[Math.min(n-1,p*n|0)],t=[.05,.15,.3,.5,.7,.85,.95].map(q),C=new Float32Array(n);let cm=0;for(let i=0;i<n;i++)cm+=C[i]=Math.hypot(A[i],B[i]);const cs=C.slice().sort();
    const z=[[0,q(.33)],[q(.33),q(.67)],[q(.67),2]].flatMap(([a,b])=>{let s=0,x=0,y=0;for(let i=0;i<n;i++)if(L[i]>=a&&L[i]<b){const k=1/(1+(C[i]/.05)**2);s+=k;x+=k*A[i];y+=k*B[i]}return s?[x/s,y/s]:[0,0]});
    return[...t,cm/n,cs[.85*n|0],...z];
  }
  const W=[
    [21.0,-15.4,1.8,0.2,0.8,-0.8,0.2,-1.7,0.9,4.0,-8.1,2.5,2.3,2.0,1.0],
    [0.0,18.0,-12.8,1.4,-0.0,-0.3,0.1,-3.0,0.3,0.9,-14.9,5.5,5.4,0.6,1.8],
    [0.0,0.0,14.9,-12.7,1.9,-0.4,-0.5,-3.7,2.5,-1.9,-6.3,4.2,-0.4,-1.9,-2.0],
    [0.0,0.0,0.0,15.0,-13.1,1.6,-0.4,-7.7,3.6,-2.2,-6.5,8.0,-5.4,0.4,2.1],
    [0.0,0.0,0.0,0.0,15.0,-12.7,1.3,1.4,-2.9,0.2,-5.8,3.1,-2.0,-0.1,1.3],
    [0.0,0.0,0.0,0.0,0.0,15.5,-13.5,1.0,-0.7,-4.4,-3.2,2.6,-1.1,0.3,-0.2],
    [0.0,0.0,0.0,0.0,0.0,0.0,12.4,7.8,-4.2,-5.3,-2.3,2.6,-1.4,6.5,12.2],
    [0.0,0.0,0.0,0.0,0.0,0.0,0.0,106.4,-37.3,-2.3,-9.6,-4.2,-15.9,-0.5,-11.3],
    [0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,49.7,-5.5,-3.9,-6.5,-10.2,-1.3,-7.8],
    [0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,96.7,-14.7,-24.2,2.5,1.9,1.1],
    [0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,84.7,3.6,-20.6,0.6,0.2],
    [0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,81.8,-10.3,-28.2,-1.7],
    [0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,68.7,-2.0,-23.4],
    [0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,92.6,-15.3],
    [0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,66.1]],K=[['ex',.6],['co',28],['hi',40],['sh',40],['wh',18],['bl',20],['te',25],['ti',13],['vi',22],['sa',16],['x1',8],['y1',8],['x3',7],['y3',7]],LIM={ex:2.5,te:80,ti:60,x1:35,y1:35,x3:35,y3:35};
  const look=p=>{const k={lv:2};K.forEach(([n],i)=>{if(n.length===2&&/[xy]\d/.test(n))return;k[n]=n==='ex'?Math.round(p[i]*100)/100:Math.round(p[i])});for(const g of['1','3']){const x=p[K.findIndex(a=>a[0]==='x'+g)],y=p[K.findIndex(a=>a[0]==='y'+g)];k['g'+g+'h']=Math.round((Math.atan2(y,x)/Math.PI*180+360)%360);k['g'+g+'s']=Math.round(Math.hypot(x,y))}return k};
  // How much this pair can be compared, 1 = as two halves of a photo usually. The differences e are what the sliders can do (J, in usual steps) plus what other contents do (size 1/t); t with the best odds, given how it varies among photos
  function believe(e,J,mid,sd){
    const N=e.length;let best=-1e9,at=1;for(let l=-1.2;l<=2.01;l+=.1){const t=Math.exp(l),C=e.map((_,i)=>e.map((_,j)=>J.reduce((s,a)=>s+a[i]*a[j],0)+(i===j?1/t/t:0))),y=e.slice();let ld=0;   // C = A A', solved by Cholesky
      for(let i=0;i<N;i++){for(let j=0;j<=i;j++){let v=C[i][j];for(let k=0;k<j;k++)v-=C[i][k]*C[j][k];C[i][j]=i===j?Math.sqrt(Math.max(v,1e-12)):v/C[j][j]}let v=y[i];for(let k=0;k<i;k++)v-=C[i][k]*y[k];y[i]=v/C[i][i];ld+=Math.log(C[i][i])}
      const o=-.5*y.reduce((s,v)=>s+v*v,0)-ld-.5*((-l-mid)/sd)**2;if(o>best){best=o;at=t}}
    return at;
  }
  // render(look) gives the photo with these values as a small canvas. want: mood() of the picked one. Steps toward the smallest rest (Levenberg-Marquardt), with a pause after each, so the app stays alive
  async function find(render,want,{reg=1,turns=5,trust=0,mid=-.28,sd=.55}={}){
    const N=K.length,f=p=>mood(render(look(p))),err=m=>{const d=m.map((v,i)=>v-want[i]);return W.map(r=>trust*r.reduce((s,v,i)=>s+v*d[i],0))},cost=(e,p)=>e.reduce((s,v)=>s+v*v,0)+reg*p.reduce((s,v,i)=>s+(v/K[i][1])**2,0);
    let p=K.map(()=>0);const m0=f(p);if(!trust){trust=1;const e0=err(m0),J=K.map(([n,s],j)=>{const d=s*.18,q=p.slice();q[j]+=d;const g=err(f(q));return g.map((v,i)=>(v-e0[i])/.18)});trust=believe(e0,J,mid,sd)}
    let e=err(m0),best=cost(e,p),lam=.3;
    for(let t=0;t<turns;t++){
      await new Promise(r=>setTimeout(r));
      const J=K.map(([n,s],j)=>{const d=s*.18,q=p.slice();q[j]+=d;const g=err(f(q));return g.map((v,i)=>(v-e[i])/.18)});   // per scale of the slider
      const M=J.map((a,i)=>J.map((b,j)=>a.reduce((s,v,k)=>s+v*b[k],0)+(i===j?reg:0))),r=J.map((a,j)=>-a.reduce((s,v,k)=>s+v*e[k],0)-reg*p[j]/K[j][1]);let moved=false;
      for(let k=0;k<4;k++){
        const A=M.map((a,i)=>[...a.map((v,j)=>i===j?v*(1+lam)+1e-7:v),r[i]]);for(let i=0;i<N;i++){let b=i;for(let j=i+1;j<N;j++)if(Math.abs(A[j][i])>Math.abs(A[b][i]))b=j;[A[i],A[b]]=[A[b],A[i]];for(let j=i+1;j<N;j++){const m=A[j][i]/A[i][i];for(let l=i;l<=N;l++)A[j][l]-=m*A[i][l]}}
        const x=Array(N).fill(0);for(let i=N;i--;){let s=A[i][N];for(let j=i+1;j<N;j++)s-=A[i][j]*x[j];x[i]=s/A[i][i]}
        const q=p.map((v,i)=>{const m=LIM[K[i][0]]||100;return cl(v+x[i]*K[i][1],-m,m)}),g=err(f(q)),c=cost(g,q);
        if(c<best){const gain=best-c;p=q;e=g;best=c;lam*=.4;moved=gain>best*.004;break}lam*=4}
      if(!moved)break}
    return look(p);
  }
  const api={mood,find,keys:['ex','co','hi','sh','wh','bl','te','ti','vi','sa','g1h','g1s','g3h','g3s']};return api;
})();
