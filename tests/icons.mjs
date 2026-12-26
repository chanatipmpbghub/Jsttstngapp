// Developer-only: draws the app's icons from the logo in index.html. Run after changing the logo: node tests/icons.mjs
import fs from 'node:fs';import path from 'node:path';import{createRequire}from'node:module';import{fileURLToPath}from'node:url';
const{chromium}=createRequire(import.meta.url)('playwright'),root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const d=c=>html.match(new RegExp(`class="${c}"[^>]* d="([^"]+)"`))[1],mark=d('lg-m'),play=d('lg-p'),first=mark.slice(0,mark.indexOf('Z')+1);
const stops=(...a)=>a.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join(''),s=.68*1024/283.5;   // the mark takes 68 % of the width, as in the design
const svg=dark=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="100%" height="100%" style="display:block"><defs>
<linearGradient id="b" x1="0" y1="0" x2="0" y2="1">${dark?stops([0,'#45413d'],[.1,'#3e3a36'],[.27,'#37332f'],[.76,'#22201e'],[1,'#1f1c1b']):stops([0,'#fff9f2'],[1,'#fbf3ea'])}</linearGradient>
<linearGradient id="m" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="26" y2="189">${dark?stops([.15,'#f0d7bc'],[.4,'#ead3b6'],[.56,'#ddc2a0'],[.75,'#ceae86'],[.9,'#c4a071'],[1,'#c09a6a']):stops([0,'#3b3732'],[1,'#36322e'])}</linearGradient>
<linearGradient id="p" x1="0" y1="0" x2="0" y2="1">${stops([0,'#d8b78b'],[1,'#c8a270'])}</linearGradient>
<radialGradient id="s" gradientUnits="userSpaceOnUse" cx="204.75" cy="78.75" r="98">${stops([.8,'#5a3c1e'])}<stop offset=".8" stop-color="#5a3c1e" stop-opacity=".45"/><stop offset="1" stop-color="#5a3c1e" stop-opacity="0"/></radialGradient></defs>
<rect width="1024" height="1024" fill="url(#b)"/><g transform="translate(${(1024-283.5*s)/2} ${(1024-154.5*s)/2}) scale(${s})"><path d="${first}" fill="url(#m)"/>${dark?`<path d="${first}" fill="url(#s)"/>`:''}<path d="${mark.slice(first.length)}" fill="url(#m)"/><path d="${play}" fill="url(#p)"/></g></svg>`;
const br=await chromium.launch();
for(const[n,px,dark]of[['icon-192',192,1],['icon-512',512,1],['icon-light-192',192,0],['apple-touch-icon',180,0],['apple-touch-icon-dark',180,1]]){
  const pg=await br.newPage({viewport:{width:px,height:px}});await pg.setContent('<body style="margin:0">'+svg(dark));await pg.screenshot({path:path.join(root,n+'.png')});await pg.close()}
await br.close();
