// Developer-only: node tests/points.mjs [file]. 36 colors, 107 settings: what Lightroom made of them (tests/lightroom/points.json, from its own export of our test chart) against what the app makes of them.
import fs from 'node:fs';import path from 'node:path';import{createRequire}from'node:module';import{fileURLToPath}from'node:url';
const{chromium}=createRequire(import.meta.url)('playwright'),here=path.dirname(fileURLToPath(import.meta.url)),D=JSON.parse(fs.readFileSync(path.join(here,'lightroom/points.json'))),b=await chromium.launch(),p=await b.newPage();
await p.goto('about:blank');await p.addScriptTag({path:process.argv[2]||path.join(here,'../look.js')});
const got=await p.evaluate(({colors,looks})=>{const S=24,c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});c.width=480;c.height=800;   // mostly grey: with much white in it Lightroom's Whites does less
  // The grey below makes the whole picture as bright as the chart was: some tools look at that
  const lin=v=>v<=10?v/3294.6:((v/255+.055)/1.055)**2.4,up=q=>{const[r,g,b]=q.map(lin);return(.3*(.5293*r+.3301*g+.1406*b)+.7*(.0983*r+.8735*g+.0283*b))**(1/2.2)},n=c.width*c.height/S/S,m=(.5458*n-colors.reduce((s,q)=>s+up(q),0))/(n-colors.length);let g=0;while(up([g,g,g])<m)g++;
  x.fillStyle=`rgb(${g},${g},${g})`;x.fillRect(0,0,c.width,c.height);colors.forEach((q,i)=>{x.fillStyle=`rgb(${q})`;x.fillRect(i%6*S,Math.floor(i/6)*S,S,S)});
  const K={};return looks.map(([l])=>{const k={...l,lv:2};for(const n of['cu','cr','cg','cb'])if(k[n])k[n]=k[n].map(q=>q.map(v=>v/255));const d=Look.run(c,K,c.width,c.height,k).getContext('2d');
    return colors.flatMap((_,i)=>{const e=d.getImageData(i%6*S+4,Math.floor(i/6)*S+4,16,16).data;return[0,1,2].map(j=>{let s=0;for(let k=j;k<e.length;k+=4)s+=e[k];return s/256})})})},D);

await b.close();let bad=0,all=0;D.looks.forEach(([l,want],i)=>{const e=want.map((v,j)=>Math.abs(v-got[i][j])),m=e.reduce((a,b)=>a+b)/e.length,w=e.indexOf(Math.max(...e));all+=m/D.looks.length;const n=JSON.stringify(l).replace(/["{}]/g,'');
  if(m>=4.2){bad++;console.log('FAIL '+n+' is off by '+m.toFixed(1)+' of 255, most: '+D.colors[w/3|0]+' becomes '+got[i].slice((w/3|0)*3,(w/3|0)*3+3).map(Math.round)+', in Lightroom '+want.slice((w/3|0)*3,(w/3|0)*3+3))}else if(process.argv[2]||process.argv[3])console.log('ok   '+n+' '+m.toFixed(2))});
const good=all<1.6;console.log((good?'ok   ':'FAIL ')+'all '+D.looks.length+' settings together are off by '+all.toFixed(2)+' of 255 ('+(100-all/2.55).toFixed(2)+' % the same)');if(!good)bad++;console.log(bad?bad+' failed':'all passed');process.exit(bad?1:0);
