// Developer-only check of the photo looks: node tests/look.mjs. Measures what every slider does on a grey ramp, at a hard edge, on texture and on colours.
import path from 'node:path';import{createRequire}from'node:module';import{fileURLToPath}from'node:url';
const{chromium}=createRequire(import.meta.url)('playwright'),here=path.dirname(fileURLToPath(import.meta.url)),br=await chromium.launch(),pg=await br.newPage();await pg.goto('about:blank');await pg.addScriptTag({path:path.join(here,'../look.js')});
// Measured in Lightroom: ten colors of one photo, and what each setting made of them (sliders at the ends and halfway)
const LRC=[[23,15,9],[154,142,109],[120,70,35],[214,201,170],[115,110,86],[51,50,35],[236,229,209],[191,171,133],[83,62,15],[196,206,206]];
const LRS=[
  [{te:40},[37,21,7,216,173,101,173,93,21,255,221,168,176,145,76,86,70,28,255,240,209,245,197,128,127,86,10,240,229,201]],
  [{te:100},[56,31,4,254,195,97,220,115,20,255,228,170,225,174,65,124,94,10,255,243,212,255,210,130,175,111,13,255,237,200]],
  [{te:-50},[18,18,24,126,160,195,109,82,90,194,213,234,79,128,168,25,61,81,223,234,248,166,189,214,70,74,56,193,214,248]],
  [{te:-80},[7,21,47,132,173,243,96,95,149,206,222,255,72,143,228,3,72,140,237,242,255,173,200,249,47,86,103,216,225,255]],
  [{ti:40},[25,14,12,167,138,131,128,67,46,224,199,191,127,108,103,58,50,43,242,228,226,202,169,156,91,62,23,208,205,222]],
  [{ti:100},[30,12,25,186,135,201,147,59,95,229,198,238,150,102,173,72,45,84,242,226,250,216,167,218,108,56,59,216,204,250]],
  [{ti:-40},[24,18,8,156,161,105,127,83,30,214,218,168,117,129,82,52,60,32,235,240,210,192,191,129,87,73,11,199,222,204]],
  [{ti:-100},[23,29,6,128,209,100,132,122,20,189,245,172,85,180,70,30,93,18,220,253,210,165,230,131,84,110,11,186,245,202]],
  [{vi:40},[22,15,9,160,142,100,122,70,29,220,201,162,119,113,79,52,51,32,239,230,206,198,172,122,85,63,9,195,207,206]],
  [{vi:100},[23,15,8,170,145,55,130,67,12,230,202,126,126,116,41,54,53,25,244,230,192,210,172,70,89,64,7,185,209,206]],
  [{vi:-40},[20,16,12,139,131,112,104,70,51,203,194,176,104,101,88,47,46,38,230,225,214,175,163,142,73,58,31,198,203,204]],
  [{vi:-100},[17,16,16,113,112,108,80,63,57,182,181,176,86,85,83,40,40,40,220,219,217,149,145,138,58,51,40,200,200,200]],
  [{sa:40},[24,14,6,158,140,92,130,66,11,220,199,150,117,111,74,52,50,27,240,229,198,198,169,108,87,62,6,194,207,206]],
  [{sa:100},[27,13,3,164,140,59,143,63,12,230,198,101,119,111,52,52,51,14,246,228,173,208,167,49,92,61,7,188,209,206]],
  [{sa:-40},[20,15,12,150,142,123,107,74,58,210,202,185,113,110,97,51,50,41,234,229,219,184,173,153,77,63,40,200,205,206]],
  [{sa:-100},[16,16,16,142,142,142,82,82,82,203,203,203,110,110,110,49,49,49,230,230,230,174,174,174,65,65,65,204,204,204]],
  [{h1:100},[20,18,9,154,142,109,106,95,35,214,201,170,115,111,86,51,50,34,237,229,209,190,172,133,79,67,15,196,206,206]],
  [{h1:-100},[23,10,10,154,141,108,124,28,48,215,200,170,115,111,86,51,50,34,237,229,209,194,169,134,85,56,16,196,206,206]],
  [{s1:100},[23,14,8,154,141,108,125,62,11,215,201,170,115,111,86,51,50,34,237,229,209,192,170,130,83,62,11,196,206,206]],
  [{s1:-100},[16,15,13,153,142,109,78,74,74,214,201,171,115,111,86,51,50,34,237,229,209,189,170,136,76,60,26,196,206,206]],
  [{l1:100},[23,15,9,154,142,109,156,95,55,215,202,172,115,111,86,51,50,34,237,230,209,196,176,140,88,66,16,196,206,206]],
  [{l1:-100},[22,14,9,153,141,108,79,43,17,214,199,169,115,111,86,51,50,34,237,229,209,186,165,127,77,58,14,196,206,206]],
  [{h2:100},[21,16,9,125,148,106,119,70,34,185,208,167,92,114,83,38,51,33,216,234,208,162,182,130,63,71,11,196,206,206]],
  [{h2:-100},[23,13,9,164,121,109,120,69,35,225,182,170,124,99,85,56,46,35,244,217,210,202,148,133,90,42,14,196,206,206]],
  [{s2:100},[22,15,9,163,139,54,120,70,34,225,198,123,119,111,47,52,50,27,242,228,189,202,168,81,84,61,7,196,206,206]],
  [{s2:-100},[21,14,10,130,130,130,119,70,36,192,191,191,102,101,99,45,45,42,222,222,222,163,161,158,61,53,43,196,206,206]],
  [{l2:100},[22,15,9,187,174,144,121,70,35,244,235,218,136,130,102,55,54,37,252,250,243,226,209,181,100,76,21,196,206,206]],
  [{l2:-100},[22,15,9,110,100,73,119,69,34,136,119,76,95,90,68,47,46,32,178,162,104,125,106,71,65,48,10,196,206,206]],
  [{g1l:100},[49,43,38,158,146,115,128,86,60,215,202,173,120,117,98,72,72,59,237,229,210,193,173,138,98,80,45,197,207,207]],
  [{g1l:-100},[3,1,2,149,135,100,107,49,16,213,199,166,107,101,69,23,23,7,237,229,208,190,167,126,62,40,7,194,205,204]],
  [{g2l:100},[23,15,9,175,164,130,139,79,35,217,207,185,137,131,98,54,53,35,237,230,213,201,185,157,93,69,14,204,210,211]],
  [{g2l:-100},[22,15,9,132,119,89,102,62,34,210,192,153,94,91,74,49,48,34,236,228,204,179,154,109,74,57,17,188,200,199]],
  [{g3l:100},[22,15,9,166,150,114,126,72,35,243,227,189,121,116,88,52,51,35,254,250,237,217,189,140,85,64,15,223,234,233]],
  [{g3l:-100},[22,15,9,147,135,105,115,68,34,188,178,157,111,107,85,50,50,34,208,201,184,173,157,129,81,61,15,175,181,182]],
  [{g1l:50,gb:0},[37,30,24,154,142,109,122,78,49,214,201,170,115,112,91,62,62,48,237,229,209,191,171,133,90,71,32,196,206,206]],
  [{g1l:-50,gb:100},[14,9,5,145,131,95,106,56,24,213,198,163,102,98,71,38,37,24,236,228,208,188,164,122,68,49,9,193,204,203]],
  [{g2l:100,gb:100},[23,15,9,176,164,130,141,81,37,220,210,188,138,132,101,56,56,37,238,231,216,204,188,157,96,72,13,206,213,213]],
  [{g2l:-50,gB:-100},[22,15,9,152,140,108,119,69,35,207,195,166,114,110,86,51,50,34,232,223,203,186,167,132,83,62,15,192,199,199]],
  [{g3l:-100,gb:0},[22,15,9,152,141,109,119,70,34,189,180,160,115,111,86,51,50,34,208,201,185,175,161,134,83,62,15,177,182,183]],
  [{g3l:-50,gB:100},[22,15,9,140,128,97,108,63,33,198,185,156,102,99,77,47,46,33,221,213,193,176,156,120,74,56,16,182,190,190]]];
const r=await pg.evaluate(({LRC,LRS})=>{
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
  out.lrc=LRS.map(([l])=>LRC.flatMap(q=>col(q,l)));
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
  // a sky that slowly gets more colorful (one of 256 steps every 18 points): strong color tools must not show the steps as rings
  const sky=(H,V)=>mk(1400,300,x=>{const S=.3*x/1400,f=n=>{const k=(n+H/60)%6;return Math.round(255*V*(1-S*Math.max(0,Math.min(k,4-k,1))))};return[f(5),f(3),f(1)]}),step=(H,V,l)=>{const e=go(sky(H,V),l).getContext('2d').getImageData(0,100,1400,100).data,m=[];for(let i=20;i<1380;i++){const q=[0,0,0];for(let y=0;y<100;y+=2)for(let j=0;j<3;j++)q[j]+=e[4*(y*1400+i)+j]/50;m.push(q)}return Math.max(...m.slice(1).map((v,i)=>Math.max(...v.map((c,j)=>Math.abs(c-m[i][j])))))};
  out.sky={sa:step(45,.94,{sa:100}),yellow:step(45,.94,{l2:-100}),blue:step(210,.94,{l5:-100}),dh:step(200,.85,{dh:100}),vi:step(200,.85,{vi:100})};
  // all colors at full strength next to each other
  const wheel=mk(720,300,(x,y)=>{const S=y/299,f=n=>{const k=(n+x/120)%6;return 204*(1-S*Math.max(0,Math.min(k,4-k,1)))};return[f(5),f(3),f(1)]}),tear=l=>{const d=go(wheel,l).getContext('2d').getImageData(0,0,720,300).data;let m=0;for(let y=0;y<299;y++)for(let i=0;i<719;i++)for(let j=0;j<3;j++){const o=4*(y*720+i)+j;m=Math.max(m,Math.abs(d[o]-d[o+4]),Math.abs(d[o]-d[o+2880]))}return m};
  out.tear={none:tear({ex:0,s0:.001}),sa:tear({sa:100}),vi:tear({vi:100}),te:tear({te:-100}),mix:tear({s0:100,s1:100,s2:100,s3:100,s4:100,s5:100,s6:100,s7:100})};
  // grain: how strong it is in dark, middle and bright tones, and how much neighbouring points have in common (size, roughness)
  const plain=v=>mk(400,400,()=>v),gst=c=>{const d=c.getContext('2d').getImageData(50,50,300,300).data,v=[];for(let i=0;i<d.length;i+=4)v.push(d[i]);const m=v.reduce((a,b)=>a+b)/v.length;let q=0,k=0;for(let i=0;i<v.length-1;i++){q+=(v[i]-m)**2;if(i%300<299)k+=(v[i]-m)*(v[i+1]-m)}return[Math.sqrt(q/v.length),k/q]},film=(l,v=128)=>{const c=go(mk(1844,400,()=>v),l);return gst(c)};
  out.gr={half:film({gr:50}),full:film({gr:100}),dark:film({gr:50},40),light:film({gr:50},215),fine:film({gr:50,gz:0}),coarse:film({gr:50,gz:100}),even:film({gr:50,go:0}),rough:film({gr:50,go:100})};
  // sharpening: a soft edge, faint grain and a fine line, on a picture of 1400 points
  const sharp=mk(1400,300,(x,y)=>x<400?Math.round(128+(rn()-.5)*6):x<800?90+80/(1+Math.exp((600-x)/.5)):x%8<2?150:110),en=(c,x)=>{const d=c.getContext('2d').getImageData(x,100,200,60).data;let s=0;for(let i=0;i<d.length-4;i+=4)if((i/4+1)%200)s+=(d[i]-d[i+4])**2;return Math.sqrt(s/12000)},shp=l=>{const c=go(sharp,l);return[en(c,100),en(c,500),en(c,1000)]};
  out.sp={none:shp({ex:0,tx:.001}),a:shp({sp:100}),max:shp({sp:150}),thin:shp({sp:100,sR:.5}),wide:shp({sp:100,sR:3}),d0:shp({sp:100,sD:0}),d100:shp({sp:100,sD:100}),mask:shp({sp:100,sM:60}),edge:shp({sp:100,sM:100})};
  const hazy=mk(400,300,(x,y)=>{const a=y/300,s=((x>>4)+(y>>4)&1)*90+40;return[s*a+205*(1-a),s*a+210*(1-a),s*a+215*(1-a)]}),hz=go(hazy,{dh:70});const con=(c,y)=>{const a=px(c,164,y,6)[0],b=px(c,180,y,6)[0];return Math.abs(a-b)/(a+b)};out.haze=[con(hazy,84),con(hz,84),con(go(hazy,{dh:-60}),84)];
  const dark=mk(200,150,(x,y)=>20+x/4),bright=mk(200,150,(x,y)=>170+x/3);out.auto=[Look.auto(dark),Look.auto(bright)];
  const lv={};Look.run(edge,null,512,256,{sh:50},lv);const lc=Look.run(edge,null,512,256,{sh:50},lv),cp=document.createElement('canvas');cp.width=512;cp.height=256;cp.getContext('2d').drawImage(lc,0,0);out.live=[px(cp,40,100,8)[0],px(Look.run(edge,{},512,256,{sh:50}),40,100,8)[0]];
  const big=mk(4000,3000,(x,y)=>(x^y)&255),t0=performance.now();go(big,{sh:50});out.ms12=performance.now()-t0;const mid=mk(1400,1050,(x,y)=>(x^y)&255),key={};Look.run(mid,key,1400,1050,{sh:50});const t1=performance.now();for(let i=0;i<5;i++)Look.run(mid,key,1400,1050,{sh:50+i});out.msPreview=(performance.now()-t1)/5;return out},{LRC,LRS});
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
// and the colors, the same way
{let sum=0;LRS.forEach(([l,e],n)=>{const off=e.reduce((s,v,i)=>s+Math.abs(v-r.lrc[n][i]),0)/e.length;sum+=off;ok(off<7,JSON.stringify(l).replace(/["{}]/g,'')+' colors like Lightroom (off by '+off.toFixed(1)+' of 255 on average)',[r.lrc[n],e])});ok(sum/LRS.length<2.5,'all color sliders together are off by '+(sum/LRS.length).toFixed(1)+' of 255')}
ok(Object.values(r.sky).every(v=>v<5),'a sky keeps its smooth colors with strong settings',r.sky);ok(Object.values(r.tear).every(v=>v<45),'no color tears away from its neighbours',r.tear);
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
const G=r.grade,tone=v=>v[2]-v[0];ok(tone(G.sh[0])>12&&Math.abs(tone(G.sh[2]))<.1*tone(G.sh[0])&&tone(G.hi[2])<-12&&Math.abs(tone(G.hi[0]))<-.1*tone(G.hi[2]),'color grading: shadows and highlights take their own color',G);ok(G.mid[1][0]-128>12&&G.mid[1][0]-128>G.mid[0][0]-40,'grading: brightness of the midtones',G);
ok(r.curve[5]<r.none[5]-12&&r.curve[15]>r.none[15]+12&&Math.abs(r.curve[0])<2&&r.curve[20]>253,'tone curve',r.curve);ok(r.red[0]>165&&Math.abs(r.red[1]-128)<4,'red curve touches only red',r.red);
ok(r.halo.tx.slice(1,3).every(v=>Math.abs(v-r.halo.tx[0])<8)&&r.halo.tx.slice(5,7).every(v=>Math.abs(v-r.halo.tx[7])<9),'texture does not glow at hard edges',r.halo);
// Lightroom's Clarity +100 makes the last bit before a mountain ridge 13 to 40 brighter than the sky further away
ok(r.halo.cl.slice(1,4).every(v=>Math.abs(v-r.halo.cl[0])<30)&&r.halo.cl.slice(4,7).every(v=>Math.abs(v-r.halo.cl[7])<40),'clarity: edges glow no more than in Lightroom',r.halo);
const d=r.det;ok(d.nr<d.n0*.5&&d.nc[1]<d.nc[0]*.45,'noise reduction',d);ok(d.cl>d.t0*1.25&&d.clm<d.t0*.8,'clarity both ways',d);ok(d.gr>3&&d.gr<25,'grain',d.gr);{const g=r.gr;ok(g.half[0]>3.4&&g.half[0]<5&&g.full[0]>7&&g.full[0]<9.2,'grain as strong as in Lightroom (4.2 at 50, 8 at 100)',g);ok(Math.abs(g.dark[0]/g.light[0]-1)<.12,'grain is the same in dark and bright tones',g);ok(g.fine[1]<.12&&g.half[1]>.12&&g.half[1]<.35&&g.coarse[1]>.45,'grain size',g);ok(g.even[1]<-.1&&g.rough[0]>g.half[0]*1.4,'grain roughness: even at 0, stronger and wilder at 100',g)}
{const g=r.sp,x=(k,i)=>g[k][i]/g.none[i];ok(x('a',2)>1.1&&x('a',2)<1.6&&x('max',2)>x('a',2)&&x('a',1)>1.012,'sharpening is visible, but never harsh',g);ok(x('a',0)<1.25,'sharpening leaves faint grain alone',g);ok(x('wide',1)>x('a',1)&&x('thin',2)<x('a',2),'sharpening radius',g);ok(x('d100',2)>x('a',2)&&x('d0',2)<x('a',2),'sharpening detail',g);ok(x('mask',0)<1.03&&x('mask',2)>1.05&&x('edge',2)<x('a',2),'sharpening mask: only edges',g)}
ok(r.haze[1]>r.haze[0]*1.5&&r.haze[2]<r.haze[0],'dehaze both ways',r.haze);
ok(r.auto[0].ex>.5&&r.auto[0].sh>10&&r.auto[1].ex<-.1&&r.auto[1].sh===0,'Auto lifts a dark picture and calms a bright one',r.auto);ok(Math.abs(r.live[0]-r.live[1])<3,'video frames look the same as photos',r.live);
console.log('12 MP photo '+Math.round(r.ms12)+' ms, preview '+Math.round(r.msPreview)+' ms (no graphics chip here; a real device is much faster)');console.log(bad?bad+' failed':'all passed');process.exit(bad?1:0);
