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
// The far ends of Highlights and Blacks, measured in Lightroom in even areas of a sunset over dark hills: [color before, after]
// a sunset from top to bottom in 22 steps: average color before, and in Lightroom's export with Dehaze 100
const DUSK=[[[240,211,172],[233,175,77]],[[251,217,173],[254,187,69]],[[254,218,167],[255,191,54]],[[254,217,161],[255,193,43]],[[254,214,151],[255,192,25]],[[254,202,132],[254,177,0]],[[249,184,112],[244,156,0]],[[246,171,101],[240,142,0]],[[231,150,96],[221,114,0]],[[186,123,87],[158,77,1]],[[166,115,83],[138,73,19]],[[115,79,60],[77,32,6]],[[100,70,53],[65,28,7]],[[108,75,55],[82,43,18]],[[87,64,49],[64,36,20]],[[75,56,42],[58,34,20]],[[22,14,8],[11,4,1]],[[14,9,6],[7,3,0]],[[12,8,5],[6,3,0]],[[9,6,3],[5,2,1]],[[4,3,2],[2,1,1]],[[4,3,2],[1,1,0]]];
const SUN=[[{hi:-100},[[[255,210,157],[203,156,90]],[[255,231,185],[208,180,116]],[[244,191,152],[200,145,101]],[[255,195,149],[206,143,88]],[[130,100,81],[121,93,75]],[[48,39,31],[47,38,29]]]],
  [{bl:-100},[[[255,210,157],[255,200,128]],[[213,174,146],[204,153,111]],[[140,98,76],[99,52,19]],[[110,72,54],[58,17,1]],[[74,55,41],[11,0,1]],[[43,35,27],[0,0,0]]]]];
const r=await pg.evaluate(({LRC,LRS,SUN,DUSK})=>{
  const mk=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),d=x.createImageData(w,h);for(let y=0;y<h;y++)for(let i=0;i<w;i++){const v=f(i,y);d.data.set([...(Array.isArray(v)?v:[v,v,v]),255],4*(y*w+i))}x.putImageData(d,0,0);return c};
  const mkc2=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  const px=(c,x,y,n=1)=>{const d=c.getContext('2d').getImageData(x,y,n,n).data,o=[0,0,0];for(let i=0;i<d.length;i+=4)for(let k=0;k<3;k++)o[k]+=d[i+k]*4/d.length;return o};
  const go=(c,l)=>Look.run(c,{},c.width,c.height,l),out={};
  // a staircase from black to white: 21 steps
  const S=21,wedge=mk(S*96,300,x=>Math.round(Math.floor(x/96)*12.75)),curve=(l,w=wedge)=>{const c=go(w,l);return[...Array(S).keys()].map(i=>px(c,i*96+36,140,24)[0])};out.none=curve({ex:0});
  for(const k of LOOK_KEYS.slice(0,6))for(const s of[-1,1])out[k+(s>0?'+':'-')]=curve({[k]:k==='ex'?s:100*s});out.ex5=curve({ex:5});out.exm5=curve({ex:-5});out.small=[curve({ex:.05}),curve({hi:-3}),curve({sh:3}),curve({co:3}),curve({wh:3}),curve({bl:-3})];
  const dull=mk(S*96,300,x=>Math.round(70+Math.floor(x/96)*5));out.dull=[curve({ex:0},dull),curve({wh:100},dull),curve({bl:-100},dull),curve({co:60},dull)];
  out.lr=Object.fromEntries(Object.entries({ex:.5,co:40,hi:35,sh:35,wh:35,bl:35}).map(([k,v])=>[k,[v,-v].map(q=>curve({[k]:q}).filter((_,i)=>i%2===0&&i&&i<20))]));
  out.combo=curve({ex:.7,co:30,hi:-80,sh:70,wh:20,bl:-20});
  // whole areas in the colors of a sunset over dark hills. The strip at the side stands for the rest of the photo: Blacks looks for its darkest tone
  // the four colors of the sky side by side, below them the land with the two dark ones: Highlights depends on how bright the whole photo is
  out.sun=SUN.map(([l,L])=>{const o=go(mk(900,600,(x,y)=>x<8?[4,3,2]:L[y<250?Math.min(3,Math.floor(x/225)):x<250?4:5][0]),l);return L.map((_,i)=>px(o,i<4?i*225+100:i<5?113:560,i<4?100:420,24))});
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
  // grain: how strong it is, how much points next to each other and 3 apart have in common. w: 2864 and 1844 are the widths Lightroom was measured at, for a photo of 6240 points
  const film=(l,w=2864,v=128)=>{const c=go(mk(w,150,()=>v),{gr:100,...l}).getContext('2d').getImageData(20,20,1000,110).data,n=110000,q=(x,y)=>c[4*(y*1000+x)];let m=0,a=0,b=0,d=0,k=0;for(let i=0;i<n;i++)m+=c[4*i]/n;for(let y=0;y<110;y++)for(let x=0;x<997;x++){const e=q(x,y)-m;a+=e*e;b+=e*(q(x+1,y)-m);d+=e*(q(x+3,y)-m);k++}return[Math.sqrt(a/k),b/a,d/a,m]};
  out.gr={a25:film({}),a0:film({gz:0}),a100:film({gz:100}),even:film({go:0}),rough:film({go:100}),big:film({gz:100,go:100}),half:film({gr:50}),dark:film({},2864,60),light:film({},2864,190),black:film({gz:0,go:0},2864,30),f25:film({},1844),f0:film({gz:0},1844),f100:film({gz:100},1844),fe:film({go:0},1844),fr:film({go:100},1844),sun:film({},2124)};
  // a big grain also softens the photo: how much is left of waves 25 and 48 points long
  const left=(l,n)=>{const c=mk(2864,150,x=>128+50*Math.sin(6.2832*x/n)),e=k=>{const d=k.getContext('2d').getImageData(200,20,2400,110).data;let a=0,b=0;for(let y=0;y<110;y++)for(let x=0;x<2400;x++){const v=d[4*(y*2400+x)];a+=v*Math.sin(6.2832*(x+200)/n);b+=v*Math.cos(6.2832*(x+200)/n)}return Math.hypot(a,b)};return e(go(c,l))/e(c)};
  out.gs=[left({gr:100,gz:100},25),left({gr:100,gz:100},48),left({gr:50,gz:100},25),left({gr:100},25)];
  // sharpening: how much waves of a size get stronger. f: waves per pixel of the photo, y: brightness, big: long side of a photo that is shown 1400 points wide
  const wave=(l,f,y,big=1400)=>{const fr=f*big/1400,g=[];for(const an of[.1,.8]){const c=mk(1400,120,(x,z)=>y+(y<30?3:6)*Math.sin(6.2832*fr*(x*Math.cos(an)+z*Math.sin(an))));c.big=big;const e=k=>{const d=k.getContext('2d').getImageData(200,20,1000,80).data;let a=0,b=0;for(let z=0;z<80;z++)for(let x=0;x<1000;x++){const q=6.2832*fr*((x+200)*Math.cos(an)+(z+20)*Math.sin(an)),v=d[4*(z*1000+x)];a+=v*Math.sin(q);b+=v*Math.cos(q)}return Math.hypot(a,b)};g.push(e(go(c,l))/e(c))}return(g[0]+g[1])/2};
  const S1={sp:150};out.sw={mid:[.109,.172,.25].map(f=>wave(S1,f,125)),dark:wave(S1,.203,11),low:wave(S1,.203,32),zoom:[.109,.172,.25].map(f=>wave(S1,f,125,2035)),far:wave(S1,.06,125,6240)};
  out.so={half:wave({sp:75},.172,125),thin:wave({sp:150,sR:.5},.172,125),wide:wave({sp:150,sR:3},.06,125),wide1:wave(S1,.06,125),d0:wave({sp:150,sD:0},.172,125),d100:wave({sp:150,sD:100},.172,125),mask:wave({sp:150,sM:80},.172,125)};
  const rim=(l,big=1400)=>{const c=mk(1400,120,x=>x<700?70:180);c.big=big;const d=go(c,l).getContext('2d').getImageData(0,60,1400,1).data,v=[...Array(1400).keys()].map(x=>d[4*x]);return[Math.max(...v)-180,70-Math.min(...v),v.filter((q,x)=>x<690&&Math.abs(q-70)>3||x>709&&Math.abs(q-180)>3).length]};out.se=rim(S1);
  // Dehaze: the same scene (dark near hills, checks further away, open sky) in warm, cool and grey haze. d: how much haze lies over it, from 0 at the bottom to 1 in the sky
  const fog=(A,l)=>{const c=mk(400,600,(x,y)=>{const d=y<150?1:y<450?(450-y)/330:0,s=((x>>4)+(y>>4)&1)*(y<480?60:104)+(y<480?22:2);return[0,1,2].map(i=>A[i]*d+s*(1-d))}),o=l?go(c,l):c;return{sky:px(o,190,60,20).slice(0,3),far:px(o,196,200,60).slice(0,3),mid:px(o,196,320,60).slice(0,3),near:px(o,196,540,60).slice(0,3),con:[212,300].map(y=>{const a=px(o,164,y,4),b=px(o,180,y,4);return Math.abs(a[1]-b[1])})}};
  out.fog=[[236,186,120],[176,200,226],[214,214,212]].map(A=>[0,{dh:100},{dh:-100},{dh:50}].map(l=>fog(A,l)));
  // Dehaze -100 on dark leaves in front of a mountain in fog: some of the fog spills over them. In Lightroom a hedge of 34,48,20 becomes 135,141,120 there (this drawing only imitates that photo; in the photo itself the app is 3 levels off)
  {const c=mk(900,600,(x,y)=>y<170?[240,242,239]:y<400?((x>>5)+(y>>5)&1?[136,143,125]:[181,183,175]):y<520&&x>60&&x<420?((x>>2)*7+(y>>2)*13)%5<2?[61,69,35]:[22,29,15]:[150,152,146]),o=go(c,{dh:-100});out.hedge=[...Array(24).keys()].map(i=>px(o,110+i%8*36,425+(i>>3)*30,10)).reduce((a,v)=>a.map((q,j)=>q+v[j]/24),[0,0,0])}
  // Dehaze on a drawn scene (hills in fog, sky, one dark thing, a pale strip at the very bottom). The numbers in HAZE come from the rule that was fitted to ten pictures exported from Lightroom
  {const c=mk(480,320,(x,y)=>{const a=Math.pow(Math.min(1,Math.max(0,(300-y)/260)),1.5);return y>=312?[150,150,150]:x>=300&&x<360&&y>=150&&y<240?[14,16,12]:((x/24|0)+(y/24|0)&1?[60,80,50]:[130,120,90]).map((v,i)=>Math.floor(v*(1-a)+[214,220,208][i]*a+.5))});
    out.mist=[-100,-50,50,100].map(dh=>{const o=go(c,{dh});return[[100,20],[204,60],[108,108],[132,108],[204,204],[228,204],[330,195],[310,160],[204,300],[180,300]].map(([x,y])=>px(o,x,y,5).slice(0,3))})}
  // Dehaze 100 on a sunset: the colors of a real one from top to bottom (DUSK: before, and in Lightroom), with a sun as large as in the photo at the right
  {const c=mk(900,600,(x,y)=>{const r=Math.hypot(x-840,(y-90)*1.3);if(r<20)return[255,255,250];if(r<75)return[254,254,215-(r-20)*1.4];const k=Math.min(DUSK.length-1.001,y/600*21),i=Math.floor(k),f=k-i;return DUSK[i][0].map((v,j)=>v+(DUSK[i+1][0][j]-v)*f)}),o=go(c,{dh:100});out.dusk=DUSK.slice(1,-1).map((q,i)=>px(o,300,Math.round((i+1)*600/21)-2,4).slice(0,3))}
  // Clarity: sky over land, both with fine structure; and the same fine structure alone and between strong contrasts
  const land=(sky,gnd)=>{const c=mk(600,600,(x,y)=>(y<300?sky:gnd)+(((x>>3)+(y>>3)&1)?4:-4)),o=go(c,{cl:100});return[[c,120],[o,120],[c,470],[o,470]].map(([c,y])=>px(c,250,y,64)[0])};
  // Sharpening on a soft slope: rounded to whole steps with a trace of noise (nothing there), and with a real structure of 3 steps
  // Clarity below 0: small bright and dark spots on tones from dark to bright, and the edge of a dark area
  {const c=mk(480,320,(x,y)=>{const u=x%60,w=y%60,v=u>25&&u<34&&w>25&&w<34?((x/60|0)+(y/60|0)&1?12:238):x>=200&&x<300&&y>=200?18:Math.floor(40+190*x/479+.5);return[v,Math.floor(v*.94+.5),Math.floor(v*.8+.5)]}),pt=[[30,30],[90,30],[150,90],[210,90],[270,30],[330,30],[390,30],[450,30],[60,60],[98,30],[218,90],[281,30],[342,30],[400,30],[196,280],[204,280],[296,260],[304,260],[210,270],[270,270]];
    out.mild=[c,go(c,{cl:-100}),go(c,{cl:-50})].map(o=>pt.flatMap(([x,y])=>px(o,x-1,y-1,3).slice(0,3)))}
  // sharpening on a fine pattern in six tones (left to right) and three strengths (top to bottom), at the photo's own pixels
  {const c=mk(240,180,(x,y)=>Math.max(0,Math.min(255,Math.floor([20,45,85,125,170,215][Math.floor(x/40)]+[4,12,30][Math.floor(y/60)]*((x*x*3+y*y*5+x*y*7)%11-5)/5+.5)))),pt=[0,1,2].flatMap(r=>[0,1,2,3,4,5].flatMap(q=>[[20+40*q,30+60*r],[23+40*q,31+60*r]]));
    out.fine=[{},{sp:50},{sp:150},{sp:100,sR:2},{sp:100,sD:75},{sp:100,sM:60}].map(l=>{const d=(l.sp?go(c,l):c).getContext('2d').getImageData(0,0,240,180).data;return pt.map(([x,y])=>d[4*(y*240+x)+1])})}
  out.step=[0,3].map(k=>{let z=7;const r=()=>(z=(z*16807)%2147483647)/2147483647,c=mk(300,300,(x,y)=>Math.floor(110+x*.12+y*.05+r()+k*(r()*2-1))),f=c=>{const d=c.getContext('2d').getImageData(20,20,260,200).data;let q=0,n=0;for(let y=1;y<199;y++)for(let x=1;x<259;x++){const i=4*(y*260+x)+1,v=d[i]-(d[i-4]+d[i+4]+d[i-1040]+d[i+1040])/4;q+=v*v;n++}return Math.sqrt(q/n)};return f(go(c,{sp:150}))/f(c)});
  // Texture on brown ground with fine structure, bright spots and dark gaps: how much red and blue of each change; and how dark ground as a whole ends up
  {const br=(m,n)=>{const c=document.createElement('canvas');c.width=c.height=600;const x=c.getContext('2d');for(let v=0;v<150;v++)for(let u=0;u<150;u++){const s=1+n*((u+v&1)?1:-1);x.fillStyle=`rgb(${m.map(q=>Math.round(q*s))})`;x.fillRect(4*u,4*v,4,4)}return c},c=br([140,100,60],.09),o=go(c,{tx:100}),D=[[302,302],[306,302]].map(([x,y])=>{const a=px(c,x-1,y-1,2),b=px(o,x-1,y-1,2);return[0,2].map(i=>b[i]-a[i])}),k=br([26,24,20],.4),q=go(k,{tx:100});
    out.txc={dark:D[0],bright:D[1],ground:[px(k,250,250,96)[1],px(q,250,250,96)[1]]}}
  // Clarity 100 on a sunset (bright sky, wide dark land with fine structure): brightness of sky and land before and after, and how much the structure of the land grows. The same without the bright sky
  {const sun=sky=>mk(900,600,(x,y)=>{const n=((x>>2)+(y>>2)&1)*8-4;return y<270?sky+n/2:34+n}),dev=c=>{const d=c.getContext('2d').getImageData(300,430,240,120).data;let q=0,z=0,n=0;for(let i=0;i<d.length;i+=4){z+=d[i];q+=d[i]*d[i];n++}return[Math.sqrt(q/n-(z/n)**2),z/n]},m=c=>[px(c,300,60,64)[0],...dev(c)];
    out.sunset=[225,60].flatMap(s=>{const c=sun(s);return[m(c),m(go(c,{cl:100}))]})}
  // Clarity next to Dehaze: how much brighter it makes dark land under a bright sky, and what happens to the fine structure there
  {const c=mk(600,600,(x,y)=>(y<300?225:45)+(((x>>3)+(y>>3)&1)?4:-4)),m=l=>px(go(c,l),250,470,64)[0],f=l=>{const d=go(c,l).getContext('2d').getImageData(200,470,192,1).data;let q=0,z=0;for(let x=0;x<192;x++){z+=d[4*x];q+=d[4*x]**2}return Math.sqrt(q/192-(z/192)**2)};
    out.cldh=[m({cl:40})-m({}),m({cl:40,dh:40})-m({dh:40}),f({dh:40}),f({cl:40,dh:40})]}
  const fine=(strong,l={cl:100},k=2)=>{const c=mk(600,600,(x,y)=>128+((x>>k)&1?5:-5)+(strong?((x>>(3*k-1))+(y>>(3*k-1))&1?60:-60):0)),o=go(c,l),f=c=>{const d=c.getContext('2d').getImageData(200,304,192,1).data;let s=0;for(let x=0;x<188;x++)if(k<2?(x&3)<2:(x&31)>5&&(x&31)<22)s+=Math.abs(d[4*x]-d[4*(x+(1<<k))]);return s};return f(o)/f(c)};
  out.cla={hills:land(217,150),deep:land(235,38),fine:fine(0),busy:fine(1),tx:[100,-100].flatMap(tx=>[fine(0,{tx},1),fine(1,{tx},1)]),half:(()=>{const c=mk(600,600,(x,y)=>y<300?235:38);return[0,50,100].map(cl=>px(go(c,{cl}),250,470,64)[0])})()};
  // Vignette on grey 125, along a side and towards a corner; e: distance from the center, 1 is the middle of a side
  {const g=mk(900,600,()=>125),v=(vg,e,d)=>px(go(g,{vg}),Math.round(450+450*e*(d?Math.SQRT1_2:1))-2,Math.round(300+(d?300*e*Math.SQRT1_2:0))-2,4)[1];out.vg=[-100,-50,100].map(a=>[[.7,0],[.85,0],[.85,1],[.99,0],[.99,1],[1.15,1]].map(([e,d])=>v(a,e,d)))}
  const hazy=mk(400,300,(x,y)=>{const a=y/300,s=((x>>4)+(y>>4)&1)*90+40;return[s*a+205*(1-a),s*a+210*(1-a),s*a+215*(1-a)]}),hz=go(hazy,{dh:70});const con=(c,y)=>{const a=px(c,164,y,6)[0],b=px(c,180,y,6)[0];return Math.abs(a-b)/(a+b)};out.haze=[con(hazy,84),con(hz,84),con(go(hazy,{dh:-60}),84)];
  const dark=mk(200,150,(x,y)=>20+x/4),bright=mk(200,150,(x,y)=>170+x/3);out.auto=[Look.auto(dark),Look.auto(bright)];
  const lv={};Look.run(edge,null,512,256,{sh:50},lv);const lc=Look.run(edge,null,512,256,{sh:50},lv),cp=document.createElement('canvas');cp.width=512;cp.height=256;cp.getContext('2d').drawImage(lc,0,0);out.live=[px(cp,40,100,8)[0],px(Look.run(edge,{},512,256,{sh:50}),40,100,8)[0]];
  // a part of a photo comes out exactly as it does within the whole, with every tool that looks around a point
  {const W=1600,H=1200,z=mk(W,H,(x,y)=>{const a=y/H,s=((x>>5)+(y>>5)&1)*60+((x^y)&7)*3;return[s*a+225*(1-a),s*a+190*(1-a),s*a+160*(1-a)]}),q=mkc2(700,520);q.getContext('2d').drawImage(z,-500,-380);q.big=W;const D=(c,x,y)=>c.getContext('2d').getImageData(x,y,400,240).data;
    out.part=[{cl:70,dh:40,sh:40},{tx:80,sp:100},{cl:-70},{gr:60},{gr:70,gz:90},{te:40,vi:40,hi:-80}].map(l=>{const a=D(Look.run(z,{},W,H,l),650,520),b=D(Look.run(q,{},700,520,l,null,null,{x:500/W,y:380/H,w:700/W,h:520/H,src:z}),150,140);let s=0;for(let i=0;i<a.length;i++)s+=Math.abs(a[i]-b[i]);return s/a.length})}
  const big=mk(4000,3000,(x,y)=>(x^y)&255),t0=performance.now();go(big,{sh:50});out.ms12=performance.now()-t0;const mid=mk(1400,1050,(x,y)=>(x^y)&255),key={};Look.run(mid,key,1400,1050,{sh:50});const t1=performance.now();for(let i=0;i<5;i++)Look.run(mid,key,1400,1050,{sh:50+i});out.msPreview=(performance.now()-t1)/5;return out},{LRC,LRS,SUN,DUSK});
await br.close();if(process.argv[2]==='-v')console.log(JSON.stringify(r,(k,v)=>typeof v==='number'?+v.toFixed(1):v,0).replace(/],/g,'],\n'));
let bad=0;const ok=(c,t,x='')=>{console.log((c?'ok   ':'FAIL ')+t,c?'':JSON.stringify(x));if(!c)bad++},at=(k,i)=>r[k][i]-r.none[i],big=(k)=>r[k].map((v,i)=>Math.abs(v-r.none[i])),peak=k=>{const d=big(k);return d.indexOf(Math.max(...d))/20};
ok(r.none.every((v,i)=>Math.abs(v-Math.round(i*12.75))<1.2),'nothing set changes nothing',r.none);
for(const k of['ex','co','hi','sh','wh','bl'])for(const s of'+-')ok(r[k+s].every((v,i,a)=>!i||v>=a[i-1]-.6),k+s+' keeps the order of tones',r[k+s]);
// Measured in Lightroom: brightness 26,51,77,102,128,153,179,204,230 of a photo after one slider was moved (areas of even brightness)
const LR={ex:[.5,[35,66,97,127,155,181,204,224,242],[20,40,60,81,103,125,151,180,212]],co:[40,[17,41,67,95,127,158,189,214,236],[35,62,86,108,130,148,170,194,224]],hi:[35,[26,52,78,104,128,161,192,219,245],[26,51,76,100,121,145,166,188,212]],sh:[35,[39,68,92,110,131,155,181,205,230],[17,37,64,95,126,151,178,203,229]],wh:[35,[26,52,78,104,131,157,184,210,236],[26,50,75,99,124,147,169,195,223]],bl:[35,[30,58,85,111,137,160,182,205,230],[16,43,70,97,125,150,177,203,230]]};
for(const k in LR)for(const i of[1,2]){const got=r.lr[k][i-1],off=Math.max(...got.map((v,j)=>Math.abs(v-LR[k][i][j])));ok(off<6,k+(i===1?' +':' -')+LR[k][0]+' looks like Lightroom (largest difference '+off.toFixed(1)+' of 255)',[got,LR[k][i]])}
ok(r.part.every(v=>v<1.2),'a part of a photo looks as it does within the whole',r.part);
SUN.forEach(([l,L],n)=>{const off=L.map(([,e],i)=>Math.max(...e.map((v,j)=>Math.abs(v-r.sun[n][i][j]))));ok(Math.max(...off)<18&&off.reduce((a,b)=>a+b)/off.length<10,JSON.stringify(l).replace(/["{}]/g,'')+' looks like Lightroom in a sunset (off by at most '+off.map(v=>v.toFixed(0))+' of 255)',r.sun[n])});
ok(r['ex-'][20]>230&&r['ex-'][10]<100,'exposure -1 darkens the middle, white stays bright',r['ex-']);ok(r.ex5[4]>225&&r.exm5[16]<45&&r.exm5[20]<110,'exposure goes all the way both ways',[r.ex5,r.exm5]);
ok(r['co-'][0]<2&&r['co-'][20]>253&&at('co-',4)>8&&at('co-',16)<-8,'less contrast: softer, but black stays black and white stays white',r['co-']);ok(r['hi-'][20]>205&&at('hi-',18)<-30,'Highlights calms bright tones without turning white grey',r['hi-']);ok(at('sh+',4)>32&&r['sh+'][0]<3,'Shadows opens the dark and keeps black',r['sh+']);
ok(r['wh-'][20]>225&&at('wh-',16)<-18&&at('wh-',4)>-6,'Whites -100 calms the bright end, white stays bright',r['wh-']);
ok(r.small.every((c,i)=>{const m=Math.max(...c.map((v,j)=>Math.abs(v-r.none[j])));return m>.25&&m<5}),'small steps are small but visible',r.small.map(c=>Math.max(...c.map((v,j)=>Math.abs(v-r.none[j])))));
// and the colors, the same way
{let sum=0;LRS.forEach(([l,e],n)=>{const off=e.reduce((s,v,i)=>s+Math.abs(v-r.lrc[n][i]),0)/e.length;sum+=off;ok(off<7,JSON.stringify(l).replace(/["{}]/g,'')+' colors like Lightroom (off by '+off.toFixed(1)+' of 255 on average)',[r.lrc[n],e])});ok(sum/LRS.length<2.5,'all color sliders together are off by '+(sum/LRS.length).toFixed(1)+' of 255')}
ok(Object.values(r.sky).every(v=>v<5),'a sky keeps its smooth colors with strong settings',r.sky);ok(Object.values(r.tear).every(v=>v<45),'no color tears away from its neighbours',r.tear);
const D=r.dull;ok(D[1][20]>D[0][20]+45&&D[2][0]<D[0][0]-25,'in a dull picture Whites and Blacks reach for its own brightest and darkest tones',D);ok(D[3][20]>D[0][20]+8&&D[3][0]<D[0][0]-8,'and contrast turns around its own middle',D[3]);
ok(r['ex+'][20]>253&&r['ex+'][18]<254,'and brings only the very brightest tones to white',r['ex+']);
ok(peak('sh+')<=.4&&at('sh+',4)>25&&Math.abs(at('sh+',15))<4,'Shadows works in the dark, not in the light',r['sh+']);ok(peak('hi-')>=.65&&at('hi-',17)<-20&&Math.abs(at('hi-',4))<4,'Highlights works in the light, not in the dark',r['hi-']);
ok(peak('wh+')>=.55&&at('wh+',4)<7&&r['wh+'][18]>250,'Whites moves the bright half',r['wh+']);ok(peak('bl-')<=.25&&Math.abs(at('bl-',17))<10&&r['bl-'][1]<3,'Blacks moves the dark end',r['bl-']);
ok(at('co+',4)<-10&&at('co+',16)>8&&Math.abs(at('co+',11))<8,'Contrast spreads around the middle',r['co+']);
ok(Object.values(r.ramp).every(v=>v>-.8),'gradients never reverse, also with everything pushed',r.ramp);
ok(Math.abs(r.edge[1]-r.edge[0])<9&&Math.abs(r.edge[2]-r.edge[0])<9&&Math.abs(r.edge[3]-r.edge[5])<9&&Math.abs(r.edge[4]-r.edge[5])<9,'no glow along a hard edge',r.edge);ok(r.tex[1]>r.tex[0]*.8,'texture stays when shadows are lifted',r.tex);
const c=r.col;ok(c.warm[0]>c.warm[1]&&c.warm[1]>c.warm[2]+15&&c.cool[2]>c.cool[0]+15&&c.magenta[1]<c.magenta[0]-10,'temperature and tint',c);ok(Math.max(...c.bw)-Math.min(...c.bw)<2,'saturation -100 is black and white');
const st=v=>(Math.max(...v)-Math.min(...v))/Math.max(...v);ok(st(c.satBlue)/st([110,130,160])>st(c.satSkin)/st([205,150,125])+.05,'vibrance is gentler on skin',c);ok(c.red2[0]>c.red2[1]&&c.red2[1]>=c.red2[2]-2&&c.blue[2]>c.blue[1]&&c.blue[1]>c.blue[0],'bright colours keep their hue',c);
const hue=v=>{const M=Math.max(...v),m=Math.min(...v),d=M-m||1;return 60*(M===v[0]?((v[1]-v[2])/d+6)%6:M===v[1]?(v[2]-v[0])/d+2:(v[0]-v[1])/d+4)},same=(a,b,x)=>a.every((v,i)=>x.includes(i)||v.every((q,j)=>Math.abs(q-b[i][j])<7)),M=r.mix;
ok(M.none.flat().every((v,i)=>Math.abs(v-[220,50,50,230,140,50,225,215,60,60,180,70,60,190,190,60,90,220,140,70,210,220,70,180][i])<3),'the mixer at zero changes nothing',M.none);
ok(st(M.blueSat[5])<.2&&same(M.blueSat,M.none,[4,5,6]),'mixer: blue loses its color, colors that hold no blue stay',M.blueSat);ok(hue(M.greenHue[3])-hue(M.none[3])>15&&same(M.greenHue,M.none,[2,3,4]),'mixer: green moves towards aqua',M.greenHue);ok(M.orangeLum[1][1]>M.none[1][1]+12&&same(M.orangeLum,M.none,[0,1,2]),'mixer: only orange gets brighter',M.orangeLum);
ok(Math.max(...r.grey)-Math.min(...r.grey)<3,'mixer leaves grey alone',r.grey);
const G=r.grade,tone=v=>v[2]-v[0];ok(tone(G.sh[0])>12&&Math.abs(tone(G.sh[2]))<.1*tone(G.sh[0])&&tone(G.hi[2])<-12&&Math.abs(tone(G.hi[0]))<-.1*tone(G.hi[2]),'color grading: shadows and highlights take their own color',G);ok(G.mid[1][0]-128>12&&G.mid[1][0]-128>G.mid[0][0]-40,'grading: brightness of the midtones',G);
ok(r.curve[5]<r.none[5]-12&&r.curve[15]>r.none[15]+12&&Math.abs(r.curve[0])<2&&r.curve[20]>253,'tone curve',r.curve);ok(r.red[0]>165&&r.red[1]>104&&r.red[1]<122&&Math.abs(r.red[2]-128)<4,'red curve: more red, a little less green (Lightroom works in wider primaries), blue stays',r.red);
ok(r.halo.tx.slice(1,3).every(v=>Math.abs(v-r.halo.tx[0])<8)&&r.halo.tx.slice(5,7).every(v=>Math.abs(v-r.halo.tx[7])<9),'texture does not glow at hard edges',r.halo);
ok(r.cldh[0]>1&&r.cldh[0]<3&&r.cldh[1]<.45*r.cldh[0]&&r.cldh[3]>r.cldh[2]*1.05,'next to Dehaze, Clarity hardly lifts dark land any more, but keeps its structure',r.cldh);
// Lightroom adds about 60 % of what Texture changes to all colors alike, so bright leaves get paler, not browner
{const[a,b]=[r.txc.dark,r.txc.bright];ok(b[0]>2&&a[0]<-2&&b[1]>.58*b[0]&&b[1]<.95*b[0]&&a[1]<.58*a[0],'texture makes bright spots paler, not more coloured',r.txc);ok(r.txc.ground[1]>=r.txc.ground[0]-.1,'texture does not make dark ground darker',r.txc)}
// a real sunset exported from Lightroom: land of 31 gains 5 (7.21 made it 26 brighter, 7.25 13), a sky of 220 to 230 loses 9 to 14 (7.25: 1 to 6), the structure of the land doubles; a photo with little contrast changes less
{const[a,b,c,d]=r.sunset;ok(b[2]-a[2]<7.5&&b[2]-a[2]>1&&a[0]-b[0]<20&&a[0]-b[0]>5,'Clarity 100 leaves the dark land of a sunset dark and its sky bright',r.sunset);ok(b[1]/a[1]>1.75&&b[1]/a[1]<2.6&&d[1]/c[1]<b[1]/a[1]*.85&&d[1]/c[1]>1.15,'and doubles its structure, more than in a photo with little contrast',r.sunset)}
// Lightroom's Clarity +100 makes the last bit before a mountain ridge 13 to 40 brighter than the sky further away
ok(r.halo.cl.slice(1,4).every(v=>Math.abs(v-r.halo.cl[0])<30)&&r.halo.cl.slice(4,7).every(v=>Math.abs(v-r.halo.cl[7])<40),'clarity: edges glow no more than in Lightroom',r.halo);
// measured in Lightroom with five photos: hills under a light sky get darker (the difference grows), but black ground under a bright sky gets lighter and the sky darker (a very large difference shrinks). Fine structure doubles, less so between strong contrasts
{const c=r.cla,[a,b,d,e]=c.hills,[f,g,h,i]=c.deep;ok(d-e>4&&d-e<20&&Math.abs(b-a)<18,'clarity: hills stand out against the sky',c);ok(i-h>7&&i-h<30&&f-g>3&&f-g<25,'clarity: sky and dark ground come closer',c.deep);
ok(c.fine>1.5&&c.fine<2.5&&c.busy>1.05&&c.busy<c.fine*.85,'clarity: fine structure grows, less between strong contrasts',[c.fine,c.busy]);const x=c.tx;ok(x[0]>1.4&&x[0]<1.9&&x[2]<.55&&x[2]>.2,'texture: soft, fine structure changes a lot',x);ok(x[1]<1.25&&x[3]>.75,'texture: between strong contrasts it hardly changes',x);ok(r.step[0]<1.5&&r.step[1]>2.5,'sharpening lifts structure, but not the rounding to 256 steps',r.step);const q=(c.half[1]-c.half[0])/(c.half[2]-c.half[0]);ok(q>.4&&q<.6,'clarity: half way does half',c.half)}
const d=r.det;ok(d.nr<d.n0*.5&&d.nc[1]<d.nc[0]*.45,'noise reduction',d);ok(d.cl>d.t0*1.25&&d.clm<d.t0*.8,'clarity both ways',d);ok(d.gr>.8&&d.gr<25,'grain',d.gr);{const g=r.gr,is=(n,sd,a,b,q=.15)=>Math.abs(g[n][0]/sd-1)<q&&(a==null||Math.abs(g[n][1]-a)<.13)&&(b==null||Math.abs(g[n][2]-b)<.13);
ok(is('a25',14.5,.54,-.02)&&is('a0',24.5,-.06,0)&&is('a100',12.5,.82,.42),'grain at 100 like in Lightroom, at Size 25, 0 and 100',g);ok(is('even',19.4,.36,-.09)&&is('rough',20.9,.7,.04)&&is('big',18.5,.9,.61),'and Roughness 0 and 100',g);
ok(is('f25',7.8,null,null,.25)&&is('f0',7.4,null,null,.25)&&is('f100',8.7,null,null,.25)&&is('fe',8.5,null,null,.25)&&is('fr',13.5,null,null,.25),'zoomed out it is finer and weaker, as there',g);ok(is('sun',7.8,.15,0,.12)&&is('f25',7.8,.07,0,.12)&&Math.abs(g.f100[1]-.57)<.14&&g.f0[1]<.13&&g.fe[1]<-.1,'and with a whole photo on the screen it is single fine dots, not blotches',[g.sun,g.f25,g.f100,g.f0,g.fe]);ok(Math.abs(g.half[0]/g.a25[0]-.5)<.05&&Math.abs(g.dark[0]/g.light[0]-1)<.08&&Math.abs(g.a25[3]-128)<1&&g.black[3]>52&&g.black[3]<76,'half the grain at 50, the same in dark and bright tones; very strong grain lifts black',g);
const q=r.gs;ok(q[0]>.3&&q[0]<.48&&q[1]>.7&&q[1]<.88&&q[2]>.85&&q[3]>.95,'grain of Size 100 softens the photo, Size 25 does not',q)}
{const MILD=[[238,224,190,12,11,10,12,11,10,238,224,190,238,224,190,12,11,10,238,224,190,12,11,10,64,60,51,79,74,63,126,118,101,151,142,121,176,165,141,199,187,159,118,111,94,18,17,14,18,17,14,161,151,129,12,11,10,238,224,190],[184,166,115,12,11,10,12,11,10,202,184,134,208,190,141,12,11,10,222,204,161,12,11,10,64,60,51,77,72,62,140,131,113,157,148,127,173,163,138,202,190,162,104,98,83,18,17,14,18,17,14,146,136,115,12,11,10,177,159,108],[211,193,145,12,11,10,12,11,10,219,202,157,222,205,161,12,11,10,229,213,173,12,11,10,64,60,51,78,73,62,134,126,109,155,146,125,174,164,139,200,189,161,109,103,87,18,17,14,18,17,14,152,142,120,12,11,10,207,189,141]],e=MILD.map((l,i)=>l.map((v,j)=>Math.abs(v-r.mild[i][j])));ok(e[0].every(v=>v<1.5),'the spots for Clarity are drawn as planned',e[0]);
  ok(e.slice(1).every(q=>q.reduce((a,b)=>a+b)/q.length<1.5&&Math.max(...q)<6),'Clarity -100 and -50 follow the rule measured in Lightroom ('+e.slice(1).map(q=>(q.reduce((a,b)=>a+b)/q.length).toFixed(1)+', at most '+Math.max(...q).toFixed(0)).join('; ')+' of 255)',r.mild)}
{   // what the rule found in Lightroom's exports gives here (five settings on one photo, and one of 26 megapixels). The first row is the pattern itself
  const FINE=[[16,23,44,42,85,82,123,128,173,168,212,215,18,15,33,55,83,75,125,115,165,180,225,210,20,20,39,33,55,109,119,101,170,146,203,239],[16,24,44,40,86,79,122,133,178,167,209,216,18,15,31,69,82,65,128,105,163,193,234,208,21,21,37,32,47,135,116,79,177,124,199,246],[16,28,41,39,92,66,121,148,193,166,196,221,18,15,31,88,71,58,138,78,165,212,241,210,24,24,36,34,47,154,90,68,194,100,206,248],[16,25,44,40,87,77,119,137,182,164,207,217,19,15,31,77,87,62,130,99,154,201,237,199,22,22,42,31,47,145,124,74,182,115,180,247],[16,30,41,39,95,63,123,152,196,168,191,223,18,16,31,90,65,58,143,75,174,214,241,219,26,26,36,42,47,156,82,67,200,100,221,248],[16,24,44,41,86,80,123,130,175,168,211,216,18,15,31,76,80,61,130,96,164,200,237,209,22,22,36,32,47,147,107,70,185,108,201,247]],e=FINE.map((l,i)=>l.map((v,j)=>Math.abs(v-r.fine[i][j])));ok(e[0].every(v=>v<2),'the pattern for sharpening is drawn as planned');
  ok(e.slice(1).every(q=>q.reduce((a,b)=>a+b)/q.length<1.2&&Math.max(...q)<8),'Sharpening, Radius, Detail and Masking follow the rule measured in Lightroom ('+e.slice(1).map(q=>(q.reduce((a,b)=>a+b)/q.length).toFixed(1)+', at most '+Math.max(...q)).join('; ')+' of 255)')}
{const g=r.sw,o=r.so,near=(v,t,q=.12)=>v.every((a,i)=>Math.abs(a/t[i]-1)<q),LR=[1.7,3,4.84];ok(near(g.mid,LR),'sharpening lifts fine structure 1.7, 3 and 4.8 times',g.mid);ok(near(g.zoom,LR,.17),'also when the photo is shown smaller',g.zoom);ok(g.far>1.05&&g.far<1.25,'and hardly when it is shown much smaller',g.far);ok(g.dark<1.45&&g.low>1.5&&g.low<2.1,'dark tones are sharpened little',g);
ok(o.half>1.5&&o.half<1.8&&o.thin<g.mid[1]*.92&&o.wide>o.wide1*1.03&&o.d0<g.mid[1]*.85&&o.d100>g.mid[1]*1.05&&o.mask<1.15,'amount, radius, detail and masking',o);ok(r.se[0]<50&&r.se[1]<30&&r.se[2]===0,'no wide or harsh halos at edges',r.se)}
// As in Lightroom the color of the haze is a paler version of the haziest spot of this photo. Everything moves away from it or, below 0, towards it. So grey haze keeps its color, and an orange sky gets paler below 0 and stronger
// above (in a real sunset exported from Lightroom 187,125,88 becomes 228,213,200 at -100 and 161,79,3 at 100)
{const far=(a,b)=>Math.max(...a.map((v,i)=>Math.abs(v-b[i]))),F=r.fog,hue=c=>Math.max(...c)-Math.min(...c);
ok(F.every(([o,p,m],i)=>i===2?far(o.sky,p.sky)<3&&far(o.sky,m.sky)<3:hue(m.sky)<.45*hue(o.sky)&&hue(p.sky)>1.3*hue(o.sky)),'grey haze keeps its color; colored haze gets paler below 0 and stronger above',F.map(f=>f.map(v=>v.sky)));
ok(F.every(([o,,m])=>far(m.far,m.sky)<16&&far(m.mid,m.sky)<far(o.mid,o.sky)*.75),'below 0 the distance disappears in the haze',F.map(f=>[f[2].sky,f[2].far,f[0].mid,f[2].mid]));
ok(F.every(([o,p])=>p.con[1]>o.con[1]*1.35&&p.con[0]>o.con[0]*1.5&&far(p.far,o.sky)>far(o.far,o.sky)*1.5),'above 0 it clears the distance',F.map(f=>f.slice(0,2).map(v=>[v.con,v.far])));
ok(F.every(([o,p])=>far(o.near,p.near)<8),'close by, where there is no haze, nothing changes',F.map(f=>[f[0].near,f[1].near]));
ok(F.every(([o,p,,h])=>{const a=far(h.far,o.far),b=far(p.far,o.far);return a>b*.2&&a<b*.65}),'half way does about half',F.map(f=>[f[0].far,f[3].far,f[1].far]))}
{const e=r.dusk.map((q,i)=>Math.max(...q.map((v,j)=>Math.abs(v-DUSK[i+1][1][j]))));ok(e.reduce((a,b)=>a+b)/e.length<5.5&&Math.max(...e)<28,'Dehaze 100 looks like Lightroom in a sunset (off by at most '+e.map(Math.round)+' of 255)',r.dusk)}
{const HAZE=[[217,219,215,217,219,215,215,217,213,213,216,211,199,200,192,188,193,184,69,71,66,69,71,66,194,194,185,148,157,142],[215,220,211,209,213,203,197,199,188,185,192,181,173,170,154,141,152,135,31,33,28,31,33,28,161,157,138,99,115,91],
  [213,220,205,198,204,184,165,163,133,121,139,109,134,124,92,66,85,55,8,10,6,8,10,6,110,97,60,42,66,28],[211,221,202,192,199,170,139,133,83,62,91,39,116,104,63,28,55,4,3,5,1,3,5,1,88,71,13,22,49,1]],
  e=r.mist.map((q,i)=>q.flat().map((v,j)=>Math.abs(v-HAZE[i][j])));ok(e.every(q=>Math.max(...q)<11&&q.reduce((a,b)=>a+b)/30<2.5),'Dehaze -100, -50, 50 and 100 follow the rule measured in Lightroom (off by '+e.map(q=>(q.reduce((a,b)=>a+b)/30).toFixed(1)+', at most '+Math.max(...q).toFixed(0)).join('; ')+' of 255)',r.mist.map(q=>q.flat().map(Math.round).join()))}
ok(r.hedge.every((v,j)=>Math.abs(v-[135,141,120][j])<21),'Dehaze -100 lays the fog over dark leaves in front of it, like Lightroom ('+r.hedge.map(Math.round)+', there 135,141,120)',r.hedge);
// measured in Lightroom with a photo
{const L=[[107,83,83,46,46,13],[115,99,99,77,77,53],[130,150,150,196,196,241]],e=r.vg.map((q,i)=>Math.max(...q.map((v,j)=>Math.abs(v-L[i][j]))));ok(e.every(v=>v<7),'Vignette -100, -50 and 100 like Lightroom (off by at most '+e.map(Math.round)+' of 255)',r.vg)}
ok(r.haze[1]>r.haze[0]*1.5&&r.haze[2]<r.haze[0],'dehaze both ways',r.haze);
ok(r.auto[0].ex>.5&&r.auto[0].sh>10&&r.auto[1].ex<-.1&&r.auto[1].sh===0,'Auto lifts a dark picture and calms a bright one',r.auto);ok(Math.abs(r.live[0]-r.live[1])<3,'video frames look the same as photos',r.live);
console.log('12 MP photo '+Math.round(r.ms12)+' ms, preview '+Math.round(r.msPreview)+' ms (no graphics chip here; a real device is much faster)');console.log(bad?bad+' failed':'all passed');process.exit(bad?1:0);
