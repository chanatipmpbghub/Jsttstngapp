// Network-first: you get the newest files whenever you are online, and the cached copy when offline. The five networks of smart masks (masknet-*.bin, 13 MB) are not in the list: each is kept after its first use.
const C='frameroll-cache-v1',A=['./','index.html','style.css','app.js','look.js','match.js','stamp.js','film.js','mask.js','masknet.js','masknet.wasm','denoise.js','denoise.bin','denoise.wasm','steady.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-light-192.png','apple-touch-icon.png','apple-touch-icon-dark.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(A.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('frameroll-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{
    if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}
    return res;
  }).catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>h||(r.mode==='navigate'?caches.match('index.html'):Response.error()))));
});
