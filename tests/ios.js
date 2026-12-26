/* Runs inside the app, in Safari on Apple's iPad simulator (see ios.mjs). Everything it uses is made up here, no real photo.
   Each check is sent to the server on the Mac, which writes it down and takes the pictures of the screen. */
(async()=>{
  const send=(kind,o)=>fetch('/'+kind,{method:'POST',body:JSON.stringify(o)}).catch(()=>{}),ok=(c,n,x)=>send('check',{ok:!!c,n,x}),wait=t=>new Promise(r=>setTimeout(r,t));
  window.addEventListener('error',e=>send('check',{ok:false,n:'error',x:String(e.message)+' '+e.filename+':'+e.lineno}));window.addEventListener('unhandledrejection',e=>send('check',{ok:false,n:'rejection',x:String(e.reason)}));
  const until=async(f,ms)=>{const t=performance.now();while(!f()){if(performance.now()-t>ms)return false;await wait(100)}return true};
  // a photo of 24 megapixels: grey with grain, a field with stripes of one step wide lines, a sky and dark land
  const photo=async()=>{const w=6000,h=4000,c=mkc(w,h),x=c.getContext('2d');let s=7;for(let y=0;y<h;y+=500){const d=x.createImageData(w,500);for(let j=0;j<500;j++)for(let i=0;i<w;i++){s=(s*16807)%2147483647;const n=(s/2147483647-.5)*44,Y=y+j,k=4*(j*w+i),v=Y<1300?205:Y>2700?40:i>4400?((i>>1)&1?165:95):120;d.data[k]=v+14+(i>4400&&Y>=1300&&Y<=2700?0:n);d.data[k+1]=v+(i>4400&&Y>=1300&&Y<=2700?0:n);d.data[k+2]=v-14+(i>4400&&Y>=1300&&Y<=2700?0:n);d.data[k+3]=255}x.putImageData(d,0,y)}
    const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.97));c.width=0;return new File([b],'photo.jpg',{type:'image/jpeg'})};
  // the spread of brightness in a small field of the screen, around a point of the photo (0..1)
  const spread=(L,u,v,n=60)=>{const[sx,sy]=toScreen(L.X-L.w/2+L.w*u,L.Y-L.h/2+L.h*v),d=cx.getImageData(Math.round(sx-n/2),Math.round(sy-n/2),n,n).data;let a=0,q=0,m=0;for(let i=0;i<d.length;i+=4){a+=d[i];q+=d[i]*d[i];m++}return[Math.sqrt(Math.max(0,q/m-(a/m)**2)),a/m]};
  const toScreen=(X,Y)=>{const r=cv.width/cv.clientWidth,z=view.z*r;return[(X-view.x)*z,(Y-view.y)*z]};
  const set=async o=>{lookSet(o);sync();await wait(500);await until(()=>!cleaning()&&!(typeof near==='undefined'?[]:[...near.values()]).some(e=>e.p&&e.den===undefined),90000);await wait(900)};
  try{
    await wait(2500);
    const g=document.createElement('canvas').getContext('webgl2'),dbg=g&&g.getExtension('WEBGL_debug_renderer_info');
    await ok(true,'device',{version:APP_VERSION,ua:navigator.userAgent,cores:navigator.hardwareConcurrency,screen:[innerWidth,innerHeight,devicePixelRatio],webgl2:!!g,gpu:dbg&&g.getParameter(dbg.UNMASKED_RENDERER_WEBGL),touch:navigator.maxTouchPoints});
    await ok(!!g,'WebGL 2 is there');
    layers=[];sel=null;sync();await addFiles([await photo()]);await wait(1500);
    const L=layers[layers.length-1];L.X=540;L.Y=675;L.w=1080;L.h=720;L.cz=1;sel=L;sync();if(tool!=='edit')openTool('edit');eTab='fx';ui.dd={...ui.dd,det:true};sync();await wait(800);
    await ok(L.m&&L.m.el.naturalWidth===6000,'the photo of 24 megapixels is in',L.m&&[L.m.el.naturalWidth,L.m.el.naturalHeight]);
    await ok(true,'width of the side panel',$('side').getBoundingClientRect().width);
    await send('shot',{n:'1-original'});
    // zoomed in to the photo's own pixels
    const zoom=(u,v)=>{view.auto=false;view.z=6000/1080/(cv.width/cv.clientWidth);view.x=L.X-L.w/2+L.w*u-cv.clientWidth/2/view.z;view.y=L.Y-L.h/2+L.h*v-cv.clientHeight/2/view.z;dirty=true};
    zoom(.4,.5);await wait(900);const n0=spread(L,.4,.5);let t=performance.now();await set({nr:100});const ms=Math.round(performance.now()-t),n1=spread(L,.4,.5);
    await ok(n1[0]<n0[0]*.45&&Math.abs(n1[1]-n0[1])<4,'Noise reduction 100 takes the grain away',{before:n0,after:n1,ms,why:Denoise.why});const nn=$('nrNote');await ok(nn&&nn.hidden,'and no message that it failed',nn&&nn.textContent);
    await send('shot',{n:'2-noise-reduction-100'});
    zoom(.87,.5);await set({nr:0});dirty=true;await wait(900);const s0=(before=true,dirty=true,await wait(600),spread(L,.87,.5));before=false;dirty=true;
    await set({bl:-20});await wait(1500);const s1=spread(L,.87,.5);await ok(s1[0]>s0[0]*.9,'zoomed in, an edited photo keeps its full sharpness',{original:s0,edited:s1});
    await set({bl:0,sp:150});zoom(.4,.5);await wait(1800);const s2=spread(L,.4,.5);await ok(s2[0]>n0[0]*1.8,'Sharpening 150 is clearly visible',{before:n0,after:s2});await send('shot',{n:'3-sharpening-150'});
    fitSlide(act);await set({sp:0,cl:40,dh:40});const c1=[spread(L,.2,.15),spread(L,.2,.9)];await send('shot',{n:'4-clarity-dehaze'});await ok(c1[1][1]<45,'Clarity with Dehaze doesn’t lift dark land',c1);
    await set({cl:0,dh:0,hi:-100,bl:-100});await send('shot',{n:'5-highlights-blacks'});const c2=[spread(L,.2,.15),spread(L,.2,.9)];await ok(c2[0][1]<195&&c2[1][1]<25,'Highlights and Blacks -100 darken',c2);
    // export with noise reduction, 2160 wide
    await set({hi:0,bl:0,nr:60,sp:40});ex.scope='this';ex.q=2160/U;t=performance.now();$('doExp').onclick();await wait(300);await until(()=>!busy,90000);const p=pending&&pending[0],b=p&&await createImageBitmap(p.blob);await ok(b&&b.width===2160,'export at 2160 with noise reduction',{size:b&&[b.width,b.height],ms:Math.round(performance.now()-t),why:Denoise.why});
    await wait(500);await send('shot',{n:'6-export'});
  }catch(e){await ok(false,'the script stopped',String(e&&e.stack||e))}
  await send('end',{});
})();
