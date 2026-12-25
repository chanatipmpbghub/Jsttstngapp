// Developer-only check of the video steadying: node tests/steady.mjs. A drawn scene is filmed by a pretend shaky camera whose real movement is known.
import fs from 'node:fs';import path from 'node:path';import{fileURLToPath}from'node:url';
const S=new Function(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)),'../steady.js'),'utf8')+';return Steady')();
let bad=0,seed=5;const ok=(c,t,x='')=>{console.log((c?'ok   ':'FAIL ')+t,c?'':JSON.stringify(x));if(!c)bad++},rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const W=256,H=144,B=768,big=new Float32Array(B*B).fill(110);
for(let k=0;k<900;k++){const x=rnd()*B|0,y=rnd()*B|0,w=5+rnd()*34|0,h=5+rnd()*34|0,v=30+rnd()*195;for(let j=y;j<Math.min(B,y+h);j++)for(let i=x;i<Math.min(B,x+w);i++)big[j*B+i]=v}
const look=(x,y)=>{x=Math.min(B-2,Math.max(0,x));y=Math.min(B-2,Math.max(0,y));const i=x|0,j=y|0,a=x-i,b=y-j,k=j*B+i;return(big[k]*(1-a)+big[k+1]*a)*(1-b)+(big[k+B]*(1-a)+big[k+B+1]*a)*b};
// hand shake: a few slow waves and a little jitter. pan: the camera also moves on purpose.
const n=120,T=[...Array(n).keys()].map(i=>i/30),wave=(a,p)=>T.map((t,i)=>a*(Math.sin(t*9.1+p)+.6*Math.sin(t*17.3+2*p)+.4*Math.sin(t*31+p*3))),cx=wave(3.2,1),cy=wave(2.6,2),cr=wave(.008,3),pan=T.map(t=>14*t);
const obj=i=>[60+26*T[i]+wave0[i],78];const wave0=wave(1.5,5);   // a textured ball that walks through the scene
const film=i=>{const g=new Uint8Array(W*H),c=Math.cos(cr[i]),s=Math.sin(cr[i]),[ox,oy]=obj(i);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const u=x-W/2,v=y-H/2,X=c*u-s*v+cx[i]+pan[i],Y=s*u+c*v+cy[i],dx=X+W/2-ox-pan[i]*0,dy=Y+H/2-oy;
  g[y*W+x]=Math.max(0,Math.min(255,(dx*dx+dy*dy<22*22?look(500+dx,90+dy)*.8+40:look(X+300,Y+380))+(rnd()-.5)*8))}return g};
const fr=T.map((_,i)=>film(i)),t0=performance.now();let P=S.pyramid(fr[0],W,H);const st=[];for(let i=1;i<n;i++){const Q=S.pyramid(fr[i],W,H);st.push(S.between(P,Q));P=Q}const ms=(performance.now()-t0)/n;
ok(st.every(s=>s.ok),'every frame is followed',st.filter(s=>!s.ok).length);
// true position of a point of the scene in each frame
const see=(i,X,Y)=>{const c=Math.cos(cr[i]),s=Math.sin(cr[i]),a=X-cx[i]-pan[i],b=Y-cy[i];return[c*a+s*b,-s*a+c*b]};
const p={W,H,T,...S.path(st)},shake=v=>{let s=0;for(let i=1;i<v.length-1;i++)s+=Math.hypot(v[i+1][0]-2*v[i][0]+v[i-1][0],v[i+1][1]-2*v[i][1]+v[i-1][1]);return s/(v.length-2)};
const after=(o,i,q)=>{const c=Math.cos(o.r[i])*Math.exp(o.s[i]),s=Math.sin(o.r[i])*Math.exp(o.s[i]);return[o.z*(c*q[0]-s*q[1]+o.x[i]*W),o.z*(s*q[0]+c*q[1]+o.y[i]*H)]};
const pts=[[0,0],[60,-30],[-50,40]],raw=pts.map(([a,b])=>shake(T.map((_,i)=>see(i,a+28,b)))),got={};
for(const amt of[20,60,100]){const o=S.solve(p,amt,false,0,4);got[amt]={z:o.z,k:Math.max(...pts.map(([a,b],j)=>shake(T.map((_,i)=>after(o,i,see(i,a+28,b))))/raw[j]))};
  let hole=0;T.forEach((_,i)=>{if(S.need(W,H,o.x[i]*W,o.y[i]*H,o.r[i],o.s[i])>o.z+1e-6)hole++});ok(!hole&&o.z<=1.365,'steadiness '+amt+': no empty edges',{hole,z:o.z})}
ok(got[60].k<.12&&got[100].k<.12,'more than 85% of the shake is gone',got);ok(got[20].k>got[60].k&&got[20].z<=got[60].z+.01,'the slider goes from a little to a lot',got);
const o60=S.solve(p,60,false,0,4),e=T.map((_,i)=>after(o60,i,see(i,28,0))),speed=(e[90][0]-e[30][0])/2/o60.z;ok(Math.abs(speed+14)<2.5,'a slow pan is kept',speed);
// one spot: the ball
const s0=i=>{const[x,y]=obj(i),c=Math.cos(cr[i]),s=Math.sin(cr[i]),a=x-W/2-cx[i]-pan[i],b=y-H/2-cy[i];return[c*a+s*b+W/2,-s*a+c*b+H/2]};
const g=S.follow(fr,W,H,st,20,...s0(20));let r;do r=g.next();while(!r.done);p.f=r.value;const miss=T.map((_,i)=>Math.hypot(p.f.x[i]-s0(i)[0],p.f.y[i]-s0(i)[1]));ok(Math.max(...miss)<1.5&&p.f.lost<.05,'the chosen spot is followed',{max:Math.max(...miss),lost:p.f.lost});
const rel=i=>{const q=s0(i);return[q[0]-W/2,q[1]-H/2]},b0=shake(T.map((_,i)=>rel(i))),of=S.solve(p,70,true,0,4),b1=shake(T.map((_,i)=>after(of,i,rel(i)))),b2=shake(T.map((_,i)=>after(o60,i,rel(i))));ok(b1<b0*.15&&b1<b2,'and stays steadier than with the whole picture',{b0,b1,b2});
ok(S.solve(p,0,false,0,4)===null,'0 changes nothing');ok(S.at(o60,2.0167,true).i===60&&Math.abs(S.at(o60,2.01,false).x-o60.x[60])<1e-9,'the right frame for a moment');
const flat=new Uint8Array(W*H).fill(90),q=S.between(S.pyramid(flat,W,H),S.pyramid(flat,W,H));ok(!q.ok&&q.x===0,'an empty picture is left alone');
console.log('zoom '+Object.entries(got).map(([k,v])=>k+': '+v.z.toFixed(2)+'x, shake left '+Math.round(v.k*100)+'%').join('; ')+'; '+ms.toFixed(1)+' ms per frame');console.log(bad?bad+' failed':'all passed');process.exit(bad?1:0);
