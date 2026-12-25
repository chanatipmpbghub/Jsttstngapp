// Developer-only check of the photo looks: node tests/look.mjs. Measures what every slider does on a grey ramp, at a hard edge, on texture and on colours.
import path from 'node:path';import{createRequire}from'node:module';import{fileURLToPath}from'node:url';
const{chromium}=createRequire(import.meta.url)('playwright'),here=path.dirname(fileURLToPath(import.meta.url)),br=await chromium.launch(),pg=await br.newPage();await pg.goto('about:blank');await pg.addScriptTag({path:path.join(here,'../look.js')});
const r=await pg.evaluate(()=>{
  const mk=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),d=x.createImageData(w,h);for(let y=0;y<h;y++)for(let i=0;i<w;i++){const v=f(i,y);d.data.set([...(Array.isArray(v)?v:[v,v,v]),255],4*(y*w+i))}x.putImageData(d,0,0);return c};
  const px=(c,x,y,n=1)=>{const d=c.getContext('2d').getImageData(x,y,n,n).data,o=[0,0,0];for(let i=0;i<d.length;i+=4)for(let k=0;k<3;k++)o[k]+=d[i+k]*4/d.length;return o};
  const go=(c,l)=>Look.run(c,{},c.width,c.height,l),out={};
  // a staircase from black to white: 21 steps
  const S=21,wedge=mk(S*96,300,x=>Math.round(Math.floor(x/96)*12.75)),curve=(l,w=wedge)=>{const c=go(w,l);return[...Array(S).keys()].map(i=>px(c,i*96+36,140,24)[0])};out.none=curve({ex:0});
  for(const k of LOOK_KEYS.slice(0,6))for(const s of[-1,1])out[k+(s>0?'+':'-')]=curve({[k]:k==='ex'?s:100*s});out.ex5=curve({ex:5});out.exm5=curve({ex:-5});out.small=[curve({ex:.05}),curve({hi:-3}),curve({sh:3}),curve({co:3}),curve({wh:3}),curve({bl:-3})];
  const dull=mk(S*96,300,x=>Math.round(70+Math.floor(x/96)*5));out.dull=[curve({ex:0},dull),curve({wh:100},dull),curve({bl:-100},dull),curve({co:60},dull)];
  out.lr=Object.fromEntries(Object.entries({ex:.5,co:40,hi:35,sh:35,wh:35,bl:35}).map(([k,v])=>[k,[v,-v].map(q=>curve({[k]:q}).filter((_,i)=>i%2===0&&i&&i<20))]));
  out.combo=curve({ex:.7,co:30,hi:-80,sh:70,wh:20,bl:-20});
  // a smooth ramp must stay smooth and never turn back
  const ramp=mk(1024,64,x=>x/4);out.ramp={};for(const[n,l]of Object.entries({sh:{sh:100},hi:{hi:-100},both:{sh:100,hi:-100},all:{sh:100,hi:-100,co:100,bl:-100,wh:100}})){const c=go(ramp,l),v=[...Array(60).keys()].map(i=>px(c,20+i*16,20,8)[0]);out.ramp[n]=Math.min(...v.map((a,i)=>i?a-v[i-1]:9))}
  // dark area against a bright one: no glow next to the edge
  const edge=mk(1024,512,x=>x<512?50:225),e=go(edge,{sh:100,hi:-100});out.edge=[px(e,40,250,8)[0],px(e,440,250,8)[0],px(e,496,250,8)[0],px(e,520,250,8)[0],px(e,580,250,8)[0],px(e,980,250,8)[0]];
  // fine texture in the dark keeps its strength
  const tex=mk(512,512,(x,y)=>40+((x>>1)+(y>>1)&1)*12),t=go(tex,{sh:100}),a=px(t,256,256,2)[0],b=px(t,258,256,2)[0],B=px(tex,256,256,2)[0],C=px(tex,258,256,2)[0];out.tex=[Math.abs(Math.log2(B/C)),Math.abs(Math.log2(a/b))];
  const col=(rgb,l)=>px(go(mk(32,32,()=>rgb),l),4,4,24).map(Math.round);
  out.col={warm:col([128,128,128],{te:100}),cool:col([128,128,128],{te:-100}),magenta:col([128,128,128],{ti:100}),bw:col([200,90,40],{sa:-100}),satSkin:col([205,150,125],{vi:100}),satBlue:col([110,130,160],{vi:100}),red2:col([230,40,40],{ex:2}),blue:col([30,60,200],{ex:1.5})};
  const chart=[[220,50,50],[230,140,50],[225,215,60],[60,180,70],[60,190,190],[60,90,220],[140,70,210],[220,70,180]],mix=l=>chart.map(q=>col(q,l));
  out.mix={none:mix({ex:0,s0:.001}),blueSat:mix({s5:-100}),greenHue:mix({h3:100}),orangeLum:mix({l1:80})};
  out.grey=col([128,128,128],{h0:100,s0:100,l0:100,s5:100});
  out.grade={sh:[40,128,215].map(v=>col([v,v,v],{g1h:220,g1s:80})),hi:[40,128,215].map(v=>col([v,v,v],{g3h:40,g3s:80})),mid:[40,128,215].map(v=>col([v,v,v],{g2l:80}))};
  out.curve=curve({cu:[[0,0],[.25,.15],[.75,.85],[1,1]]});out.red=col([128,128,128],{cr:[[0,0],[.5,.7],[1,1]]});
  const ed=(l)=>{const c=go(edge,l);return[40,470,500,508,516,524,560,980].map(x=>px(c,x-4,250,8)[0])};out.halo={cl:ed({cl:100}),tx:ed({tx:100})};
  const dv=c=>{const d=c.getContext('2d').getImageData(100,100,200,200).data;let s=0,q=0,n=0;for(let i=0;i<d.length;i+=4){s+=d[i];q+=d[i]*d[i];n++}return Math.sqrt(q/n-(s/n)**2)};
  let sd=3;const rn=()=>(sd=sd*16807%2147483647)/2147483647,noisy=mk(400,400,()=>{const v=120+(rn()-.5)*50;return[v+(rn()-.5)*50,v,v+(rn()-.5)*50]}),grain=mk(400,400,()=>120+(rn()-.5)*50),soft=mk(400,400,(x,y)=>128+18*Math.sin(x/9)*Math.sin(y/9));
  out.det={n0:dv(grain),nr:dv(go(grain,{nr:80})),nc:(()=>{const c=go(noisy,{nc:100}),p=(c,x)=>c.getContext('2d').getImageData(x,150,1,1).data,f=c=>{let s=0;for(let x=100;x<300;x++){const d=p(c,x);s+=Math.abs(d[0]-d[2])}return s/200};return[f(noisy),f(c)]})(),t0:dv(soft),cl:dv(go(soft,{cl:100})),clm:dv(go(soft,{cl:-100})),gr:dv(go(mk(400,400,()=>128),{gr:60}))};
  const hazy=mk(400,300,(x,y)=>{const a=y/300,s=((x>>4)+(y>>4)&1)*90+40;return[s*a+205*(1-a),s*a+210*(1-a),s*a+215*(1-a)]}),hz=go(hazy,{dh:70});const con=(c,y)=>Math.abs(px(c,164,y,6)[0]-px(c,180,y,6)[0]);out.haze=[con(hazy,84),con(hz,84),con(go(hazy,{dh:-60}),84)];
  const dark=mk(200,150,(x,y)=>20+x/4),bright=mk(200,150,(x,y)=>170+x/3);out.auto=[Look.auto(dark),Look.auto(bright)];
  const lv={};Look.run(edge,null,512,256,{sh:50},lv);const lc=Look.run(edge,null,512,256,{sh:50},lv),cp=document.createElement('canvas');cp.width=512;cp.height=256;cp.getContext('2d').drawImage(lc,0,0);out.live=[px(cp,40,100,8)[0],px(Look.run(edge,{},512,256,{sh:50}),40,100,8)[0]];
  const big=mk(4000,3000,(x,y)=>(x^y)&255),t0=performance.now();go(big,{sh:50});out.ms12=performance.now()-t0;const mid=mk(1400,1050,(x,y)=>(x^y)&255),key={};Look.run(mid,key,1400,1050,{sh:50});const t1=performance.now();for(let i=0;i<5;i++)Look.run(mid,key,1400,1050,{sh:50+i});out.msPreview=(performance.now()-t1)/5;return out});
await br.close();if(process.argv[2]==='-v')console.log(JSON.stringify(r,(k,v)=>typeof v==='number'?+v.toFixed(1):v,0).replace(/],/g,'],\n'));
let bad=0;const ok=(c,t,x='')=>{console.log((c?'ok   ':'FAIL ')+t,c?'':JSON.stringify(x));if(!c)bad++},at=(k,i)=>r[k][i]-r.none[i],big=(k)=>r[k].map((v,i)=>Math.abs(v-r.none[i])),peak=k=>{const d=big(k);return d.indexOf(Math.max(...d))/20};
ok(r.none.every((v,i)=>Math.abs(v-Math.round(i*12.75))<1.2),'nothing set changes nothing',r.none);
for(const k of['ex','co','hi','sh','wh','bl'])for(const s of'+-')ok(r[k+s].every((v,i,a)=>!i||v>=a[i-1]-.6),k+s+' keeps the order of tones',r[k+s]);
// Measured in Lightroom: brightness 26,51,77,102,128,153,179,204,230 of a photo after one slider was moved (areas of even brightness)
const LR={ex:[.5,[35,66,97,127,155,181,204,224,242],[20,40,60,81,103,125,151,180,212]],co:[40,[17,41,67,95,127,158,189,214,236],[35,62,86,108,130,148,170,194,224]],hi:[35,[26,52,78,104,128,161,192,219,245],[26,51,76,100,121,145,166,188,212]],sh:[35,[39,68,92,110,131,155,181,205,230],[17,37,64,95,126,151,178,203,229]],wh:[35,[26,52,78,104,131,157,184,210,236],[26,50,75,99,124,147,169,195,223]],bl:[35,[30,58,85,111,137,160,182,205,230],[16,43,70,97,125,150,177,203,230]]};
for(const k in LR)for(const i of[1,2]){const got=r.lr[k][i-1],off=Math.max(...got.map((v,j)=>Math.abs(v-LR[k][i][j])));ok(off<6,k+(i===1?' +':' -')+LR[k][0]+' looks like Lightroom (largest difference '+off.toFixed(1)+' of 255)',[got,LR[k][i]])}
ok(r['ex-'][20]>230&&r['ex-'][10]<100,'exposure -1 darkens the middle, white stays bright',r['ex-']);ok(r.ex5[4]>225&&r.exm5[16]<45&&r.exm5[20]<110,'exposure goes all the way both ways',[r.ex5,r.exm5]);
ok(r['co-'][0]<2&&r['co-'][20]>253&&at('co-',4)>8&&at('co-',16)<-8,'less contrast: softer, but black stays black and white stays white',r['co-']);ok(r['hi-'][20]>205&&at('hi-',18)<-30,'Highlights calms bright tones without turning white grey',r['hi-']);ok(at('sh+',4)>32&&r['sh+'][0]<3,'Shadows opens the dark and keeps black',r['sh+']);
ok(r['wh-'][20]>225&&at('wh-',16)<-25&&at('wh-',4)>-6,'Whites -100 calms the bright end, white stays bright',r['wh-']);
ok(r.small.every((c,i)=>{const m=Math.max(...c.map((v,j)=>Math.abs(v-r.none[j])));return m>.25&&m<5}),'small steps are small but visible',r.small.map(c=>Math.max(...c.map((v,j)=>Math.abs(v-r.none[j])))));
const D=r.dull;ok(D[1][20]>D[0][20]+45&&D[2][0]<D[0][0]-25,'in a dull picture Whites and Blacks reach for its own brightest and darkest tones',D);ok(D[3][20]>D[0][20]+8&&D[3][0]<D[0][0]-8,'and contrast turns around its own middle',D[3]);
ok(r['ex+'][20]>253&&r['ex+'][18]<254,'and brings only the very brightest tones to white',r['ex+']);
ok(peak('sh+')<=.4&&at('sh+',4)>25&&Math.abs(at('sh+',15))<4,'Shadows works in the dark, not in the light',r['sh+']);ok(peak('hi-')>=.65&&at('hi-',17)<-20&&Math.abs(at('hi-',6))<4,'Highlights works in the light, not in the dark',r['hi-']);
ok(peak('wh+')>=.75&&at('wh+',4)<6&&r['wh+'][18]>250,'Whites moves the bright end',r['wh+']);ok(peak('bl-')<=.25&&Math.abs(at('bl-',17))<6&&r['bl-'][1]<3,'Blacks moves the dark end',r['bl-']);
ok(at('co+',4)<-10&&at('co+',16)>8&&Math.abs(at('co+',10))<8,'Contrast spreads around the middle',r['co+']);
ok(Object.values(r.ramp).every(v=>v>-.8),'gradients never reverse, also with everything pushed',r.ramp);
ok(Math.abs(r.edge[1]-r.edge[0])<9&&Math.abs(r.edge[2]-r.edge[0])<9&&Math.abs(r.edge[3]-r.edge[5])<9&&Math.abs(r.edge[4]-r.edge[5])<9,'no glow along a hard edge',r.edge);ok(r.tex[1]>r.tex[0]*.8,'texture stays when shadows are lifted',r.tex);
const c=r.col;ok(c.warm[0]>c.warm[1]&&c.warm[1]>c.warm[2]+15&&c.cool[2]>c.cool[0]+15&&c.magenta[1]<c.magenta[0]-10,'temperature and tint',c);ok(Math.max(...c.bw)-Math.min(...c.bw)<2,'saturation -100 is black and white');
const st=v=>(Math.max(...v)-Math.min(...v))/Math.max(...v);ok(st(c.satBlue)/st([110,130,160])>st(c.satSkin)/st([205,150,125])+.05,'vibrance is gentler on skin',c);ok(c.red2[0]>c.red2[1]&&c.red2[1]>=c.red2[2]-2&&c.blue[2]>c.blue[1]&&c.blue[1]>c.blue[0],'bright colours keep their hue',c);
const hue=v=>{const M=Math.max(...v),m=Math.min(...v),d=M-m||1;return 60*(M===v[0]?((v[1]-v[2])/d+6)%6:M===v[1]?(v[2]-v[0])/d+2:(v[0]-v[1])/d+4)},same=(a,b,x)=>a.every((v,i)=>x.includes(i)||v.every((q,j)=>Math.abs(q-b[i][j])<7)),M=r.mix;
ok(M.none.flat().every((v,i)=>Math.abs(v-[220,50,50,230,140,50,225,215,60,60,180,70,60,190,190,60,90,220,140,70,210,220,70,180][i])<3),'the mixer at zero changes nothing',M.none);
ok(st(M.blueSat[5])<.2&&same(M.blueSat,M.none,[5,6]),'mixer: blue loses its color, the others stay',M.blueSat);ok(hue(M.greenHue[3])-hue(M.none[3])>15&&same(M.greenHue,M.none,[2,3,4]),'mixer: green moves towards aqua',M.greenHue);ok(M.orangeLum[1][1]>M.none[1][1]+12&&same(M.orangeLum,M.none,[0,1,2]),'mixer: only orange gets brighter',M.orangeLum);
ok(Math.max(...r.grey)-Math.min(...r.grey)<3,'mixer leaves grey alone',r.grey);
const G=r.grade,tone=v=>v[2]-v[0];ok(tone(G.sh[0])>12&&Math.abs(tone(G.sh[2]))<4&&tone(G.hi[2])<-12&&Math.abs(tone(G.hi[0]))<4,'color grading: shadows and highlights take their own color',G);ok(G.mid[1][0]-128>12&&G.mid[1][0]-128>G.mid[0][0]-40,'grading: brightness of the midtones',G);
ok(r.curve[5]<r.none[5]-12&&r.curve[15]>r.none[15]+12&&Math.abs(r.curve[0])<2&&r.curve[20]>253,'tone curve',r.curve);ok(r.red[0]>165&&Math.abs(r.red[1]-128)<4,'red curve touches only red',r.red);
ok(Object.values(r.halo).every(h=>h.slice(1,3).every(v=>Math.abs(v-h[0])<8)&&h.slice(5,7).every(v=>Math.abs(v-h[7])<9)),'clarity and texture do not glow at hard edges',r.halo);
const d=r.det;ok(d.nr<d.n0*.5&&d.nc[1]<d.nc[0]*.45,'noise reduction',d);ok(d.cl>d.t0*1.25&&d.clm<d.t0*.8,'clarity both ways',d);ok(d.gr>3&&d.gr<25,'grain',d.gr);ok(r.haze[1]>r.haze[0]*1.5&&r.haze[2]<r.haze[0],'dehaze both ways',r.haze);
ok(r.auto[0].ex>.5&&r.auto[0].sh>10&&r.auto[1].ex<-.1&&r.auto[1].sh===0,'Auto lifts a dark picture and calms a bright one',r.auto);ok(Math.abs(r.live[0]-r.live[1])<3,'video frames look the same as photos',r.live);
console.log('12 MP photo '+Math.round(r.ms12)+' ms, preview '+Math.round(r.msPreview)+' ms (no graphics chip here; a real device is much faster)');console.log(bad?bad+' failed':'all passed');process.exit(bad?1:0);
