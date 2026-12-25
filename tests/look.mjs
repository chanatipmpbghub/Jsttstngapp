// Developer-only check of the photo looks: node tests/look.mjs. Measures what every slider does on a grey ramp, at a hard edge, on texture and on colours.
import path from 'node:path';import{createRequire}from'node:module';import{fileURLToPath}from'node:url';
const{chromium}=createRequire(import.meta.url)('playwright'),here=path.dirname(fileURLToPath(import.meta.url)),br=await chromium.launch(),pg=await br.newPage();await pg.goto('about:blank');await pg.addScriptTag({path:path.join(here,'../look.js')});
const r=await pg.evaluate(()=>{
  const mk=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),d=x.createImageData(w,h);for(let y=0;y<h;y++)for(let i=0;i<w;i++){const v=f(i,y);d.data.set([...(Array.isArray(v)?v:[v,v,v]),255],4*(y*w+i))}x.putImageData(d,0,0);return c};
  const px=(c,x,y,n=1)=>{const d=c.getContext('2d').getImageData(x,y,n,n).data,o=[0,0,0];for(let i=0;i<d.length;i+=4)for(let k=0;k<3;k++)o[k]+=d[i+k]*4/d.length;return o};
  const go=(c,l)=>Look.run(c,{},c.width,c.height,l),out={};
  // flat areas of one brightness each: 21 steps, every one 64 px wide
  const S=21,flat=[...Array(S).keys()].map(i=>mk(48,48,()=>Math.round(i*12.75)));
  const curve=l=>flat.map(c=>px(go(c,l),8,8,32)[0]);out.none=curve({ex:0});
  for(const k of LOOK_KEYS.slice(0,6))for(const s of[-1,1])out[k+(s>0?'+':'-')]=curve({[k]:k==='ex'?s:100*s});
  out.combo=curve({ex:.7,co:30,hi:-80,sh:70,wh:20,bl:-20});
  // a smooth ramp must stay smooth and never turn back
  const ramp=mk(1024,64,x=>x/4);out.ramp={};for(const[n,l]of Object.entries({sh:{sh:100},hi:{hi:-100},both:{sh:100,hi:-100},all:{sh:100,hi:-100,co:100,bl:-100,wh:100}})){const c=go(ramp,l),v=[...Array(60).keys()].map(i=>px(c,20+i*16,20,8)[0]);out.ramp[n]=Math.min(...v.map((a,i)=>i?a-v[i-1]:9))}
  // dark area against a bright one: no glow next to the edge
  const edge=mk(1024,512,x=>x<512?50:225),e=go(edge,{sh:100,hi:-100});out.edge=[px(e,40,250,8)[0],px(e,440,250,8)[0],px(e,496,250,8)[0],px(e,520,250,8)[0],px(e,580,250,8)[0],px(e,980,250,8)[0]];
  // fine texture in the dark keeps its strength
  const tex=mk(512,512,(x,y)=>40+((x>>1)+(y>>1)&1)*12),t=go(tex,{sh:100}),a=px(t,256,256,2)[0],b=px(t,258,256,2)[0],B=px(tex,256,256,2)[0],C=px(tex,258,256,2)[0];out.tex=[Math.abs(Math.log2(B/C)),Math.abs(Math.log2(a/b))];
  const col=(rgb,l)=>px(go(mk(32,32,()=>rgb),l),4,4,24).map(Math.round);
  out.col={warm:col([128,128,128],{te:100}),cool:col([128,128,128],{te:-100}),magenta:col([128,128,128],{ti:100}),bw:col([200,90,40],{sa:-100}),satSkin:col([205,150,125],{vi:100}),satBlue:col([110,130,160],{vi:100}),red2:col([230,40,40],{ex:2}),blue:col([30,60,200],{ex:1.5})};
  const big=mk(4000,3000,(x,y)=>(x^y)&255),t0=performance.now();go(big,{sh:50});out.ms12=performance.now()-t0;const mid=mk(1400,1050,(x,y)=>(x^y)&255),key={};Look.run(mid,key,1400,1050,{sh:50});const t1=performance.now();for(let i=0;i<5;i++)Look.run(mid,key,1400,1050,{sh:50+i});out.msPreview=(performance.now()-t1)/5;return out});
await br.close();if(process.argv[2]==='-v')console.log(JSON.stringify(r,(k,v)=>typeof v==='number'?+v.toFixed(1):v,0).replace(/],/g,'],\n'));
let bad=0;const ok=(c,t,x='')=>{console.log((c?'ok   ':'FAIL ')+t,c?'':JSON.stringify(x));if(!c)bad++},at=(k,i)=>r[k][i]-r.none[i],big=(k)=>r[k].map((v,i)=>Math.abs(v-r.none[i])),peak=k=>{const d=big(k);return d.indexOf(Math.max(...d))/20};
ok(r.none.every((v,i)=>Math.abs(v-Math.round(i*12.75))<1.2),'nothing set changes nothing',r.none);
for(const k of['ex','co','hi','sh','wh','bl'])for(const s of'+-')ok(r[k+s].every((v,i,a)=>!i||v>=a[i-1]-.6),k+s+' keeps the order of tones',r[k+s]);
ok(Math.abs(r['ex+'][8]-(1.055*Math.pow(2*Math.pow((102/255+.055)/1.055,2.4),1/2.4)-.055)*255)<9,'exposure +1 is about one stop in the middle',r['ex+'][8]);ok(r['ex+'][20]>253&&r['ex+'][19]<254,'and does not clip bright tones',r['ex+']);
ok(peak('sh+')<=.4&&at('sh+',4)>25&&Math.abs(at('sh+',15))<4,'Shadows works in the dark, not in the light',r['sh+']);ok(peak('hi-')>=.65&&at('hi-',17)<-20&&Math.abs(at('hi-',6))<4,'Highlights works in the light, not in the dark',r['hi-']);
ok(peak('wh+')>=.75&&at('wh+',4)<3&&r['wh+'][19]>250,'Whites moves the bright end',r['wh+']);ok(peak('bl-')<=.25&&Math.abs(at('bl-',14))<2&&r['bl-'][1]<3,'Blacks moves the dark end',r['bl-']);
ok(at('co+',4)<-10&&at('co+',16)>8&&Math.abs(at('co+',9))<8,'Contrast spreads around the middle',r['co+']);
ok(Object.values(r.ramp).every(v=>v>-.8),'gradients never reverse, also with everything pushed',r.ramp);
ok(Math.abs(r.edge[1]-r.edge[0])<9&&Math.abs(r.edge[2]-r.edge[0])<9&&Math.abs(r.edge[3]-r.edge[5])<9&&Math.abs(r.edge[4]-r.edge[5])<9,'no glow along a hard edge',r.edge);ok(r.tex[1]>r.tex[0]*.8,'texture stays when shadows are lifted',r.tex);
const c=r.col;ok(c.warm[0]>c.warm[1]&&c.warm[1]>c.warm[2]+15&&c.cool[2]>c.cool[0]+15&&c.magenta[1]<c.magenta[0]-10,'temperature and tint',c);ok(Math.max(...c.bw)-Math.min(...c.bw)<2,'saturation -100 is black and white');
const st=v=>(Math.max(...v)-Math.min(...v))/Math.max(...v);ok(st(c.satBlue)/st([110,130,160])>st(c.satSkin)/st([205,150,125])+.05,'vibrance is gentler on skin',c);ok(c.red2[0]>c.red2[1]&&c.red2[1]>=c.red2[2]-2&&c.blue[2]>c.blue[1]&&c.blue[1]>c.blue[0],'bright colours keep their hue',c);
console.log('12 MP photo '+Math.round(r.ms12)+' ms, preview '+Math.round(r.msPreview)+' ms (no graphics chip here; a real device is much faster)');console.log(bad?bad+' failed':'all passed');process.exit(bad?1:0);
