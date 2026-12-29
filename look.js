'use strict';
/* Looks for photos and videos: Lightroom-style tools, run on the graphics chip (WebGL 2). All values are plain numbers in one flat object.
   Light    ex -5..5 (stops), co hi sh wh bl -100..100          Color    te ti vi sa -100..100
   Effects  tx texture, cl clarity, dh dehaze -100..100; vg vignette (follows the frame, see run()); gr grain, gz its size, go its roughness 0..100
   Detail   sp sharpening 0..150, sR its radius .5..3, sD detail, sM masking 0..100; nr noise, nc color noise 0..100
   Mix      h0..h7, s0..s7, l0..l7: hue, saturation, luminance of red orange yellow green aqua blue purple magenta, -100..100
   Grade    g1h g1s g1l (shadows), g2. (midtones), g3. (highlights): hue 0..360, strength 0..100, brightness -100..100; gb blending 0..100, gB balance -100..100
   Masks    ms: see mask.js. hu, a turn of all hues, -100..100 for half a circle, belongs only to them, as in Lightroom
   Curves   cu (all), cr cg cb: lists of points [x,y], 0..1

   How it keeps detail: Highlights, Shadows, Clarity and Dehaze do not look at each pixel alone. An edge-aware "base" picture (guided filter) says how bright
   the area around a pixel is. The whole area is lifted or lowered by the same amount, so texture stays and edges don't glow.
   Color and tone are worked out the way Lightroom does it, measured point by point on its own exports (LR below, PROJECT.md): in ProPhoto primaries, and whatever is about
   light or color in "scene light", that is before the film curve. There its tools are simple: Temperature is a gain for each kind of cone in the eye, Saturation is the distance from grey.
   A tone curve goes on the strongest and weakest channel, the middle one keeps its place between them, so hues stay (op()). Order: Dehaze, white balance, Vibrance, Saturation, mixer,
   Shadows and Highlights, Exposure, the tone tools, curves, color grading. */
const LOOK_DEF={gb:50,gz:25,go:50,sR:1,sD:25},LOOK_CURVES=['cu','cr','cg','cb'];
const LOOK_FX=['ex','co','hi','sh','wh','bl','te','ti','vi','sa','hu','tx','cl','dh','vg','gr','sp','nr','nc',...[..."hsl"].flatMap(c=>[0,1,2,3,4,5,6,7].map(i=>c+i)),'g1s','g2s','g3s','g1l','g2l','g3l'];
const LOOK_KEYS=[...LOOK_FX,'gz','go','sR','sD','sM','gb','gB','g1h','g2h','g3h'];
const lookVal=(k,n)=>k&&k[n]!=null?k[n]:LOOK_DEF[n]||0;
const curveOn=p=>!!p&&p.some(([x,y])=>Math.abs(x-y)>.002);
const masked=k=>typeof Masks!=='undefined'&&k&&k.ms?Masks.key(k.ms):'';   // masks (mask.js): '' when none counts
const lookOn=k=>!!k&&(LOOK_FX.some(n=>k[n])||LOOK_CURVES.some(n=>curveOn(k[n]))||!!masked(k));
const lookKey=k=>LOOK_KEYS.map(n=>lookVal(k,n)).join()+LOOK_CURVES.map(n=>k&&curveOn(k[n])?JSON.stringify(k[n]):'').join('|')+masked(k);
// curves through points: the way Lightroom draws them (a natural cubic spline), and one that never swings beyond its points (for the tables)
function spline(x,y){
  const n=x.length,m=Array(n).fill(0),c=Array(n).fill(0),h=i=>Math.max(1e-6,x[i+1]-x[i]);
  for(let i=1;i<n-1;i++){const p=2*(x[i+1]-x[i-1])-h(i-1)*c[i-1];c[i]=h(i)/p;m[i]=(6*((y[i+1]-y[i])/h(i)-(y[i]-y[i-1])/h(i-1))-h(i-1)*m[i-1])/p}
  for(let i=n-2;i>0;i--)m[i]-=c[i]*m[i+1];
  return v=>{if(v<=x[0])return y[0];if(v>=x[n-1])return y[n-1];let i=0;while(v>x[i+1])i++;const q=h(i),b=(v-x[i])/q,a=1-b;return a*y[i]+b*y[i+1]+((a*a*a-a)*m[i]+(b*b*b-b)*m[i+1])*q*q/6};
}
function pchip(x,y){
  const n=x.length,h=[],e=[],d=[];for(let i=0;i<n-1;i++){h.push(x[i+1]-x[i]);e.push((y[i+1]-y[i])/h[i])}
  const end=(h,k,e,f)=>{const d=((2*h+k)*e-h*f)/(h+k);return d*e<=0?0:e*f<=0&&Math.abs(d)>3*Math.abs(e)?3*e:d};
  for(let i=0;i<n;i++)d.push(!i?end(h[0],h[1],e[0],e[1]):i===n-1?end(h[n-2],h[n-3],e[n-2],e[n-3]):e[i-1]*e[i]<=0?0:3*(h[i-1]+h[i])/((2*h[i]+h[i-1])/e[i-1]+(h[i]+2*h[i-1])/e[i]));
  return v=>{if(v<=x[0])return y[0];if(v>=x[n-1])return y[n-1];let i=0;while(v>x[i+1])i++;const t=(v-x[i])/h[i],u=t*t,w=u*t;return(2*w-3*u+1)*y[i]+(w-2*u+t)*h[i]*d[i]+(3*u-2*w)*y[i+1]+(w-u)*h[i]*d[i+1]};
}
function curveFn(p){if(!curveOn(p))return x=>x;const f=spline(p.map(q=>q[0]),p.map(q=>q[1]));return x=>Math.min(1,Math.max(0,f(x)))}
/* What Lightroom does, measured on its own export of a chart with 6,320 colors and of four photos (tests/lightroom, PROJECT.md). Amounts are the rows -100, -50, 50, 100 (ex: -3, -1.5, -.7, .7, 1.5, 3 stops).
   F brightness level -> light in front of the camera, in stops. ex: what Exposure adds in that light. wh bl, l1..l3 (brightness of the shadows, midtones, highlights): what is added to a level.
   co: Contrast in stops: how far a tone is from the turning point (first row), what -100 adds there and how that grows with every stop of average light (from .35), the same for 100, and which part -50 and 50 do.
   g1..g3: how much a tint counts there.
   te ti: gains for the three cones of the eye, in stops. hue: which of the 8 colors of the mixer a hue belongs to; to: how far each one can turn (down, up).
   Tables over saturation (8 columns) and light (9 rows): sp more saturation, lm lp darker and brighter, sl su what that does to the saturation; nr nv vibrance below 0 (saturation, light), pr pv above; vh: hues (skin) that get less of it.
   dh: how hazy a point is, by the two measures of haze(). da: what Dehaze does at a haziness (first row) at -50, 50 and 100: which part of the way to the color of the haze (at -100: all of it, the haziness itself)
   sk: Sharpening by the brightness of a point (first row: levels): how much it changes, and the most it can get brighter and darker, in levels. ke: how much the points around count, next to it, diagonal, two away, a knight's move, two diagonal;
     for four strengths (first number) at Radius 1, and at Radius 2. Found with five exports of one photo and checked with one of 26 megapixels: 98.5 to 99.5 % the same
   cn: Clarity below 0: how much it counts by the light of a point (stops), and how many stops it changes by its distance to the light around it. 99.6 to 99.8 % the same as four exports
   vg: Vignette by the distance from the center (1: middle of a side): below 0 the light gets (1 - second number)^2, above 0 it gets times the third plus the fourth
     (a bright point loses up to .7 stops more, in the shader)
   m: the sliders that do something else in a mask than for the whole photo, at 100, for brightness levels of ProPhoto from 0 to 1, each channel by itself. wh: Whites multiplies all levels. bl: Blacks multiplies the distance to white.
     co: Contrast, one curve for every photo (levels, what -100 and 100 make of them). te ti: stops of light for red, green, blue at -100 and 100. cl: how much of the photo's Clarity below 0 it is. dh: how much more Dehaze takes away.
     Saturation is all eight sliders of the mixer. Found with exports 432 to 462 of tests/lightroom/set3.py
   sh hi: stops that Shadows and Highlights give an area, by how far it is above the average light of the photo (-6 to 5 stops). Never let the numbers of the first row (100) fall by more than .45 from one to the next: a smooth sky would turn back */
const LR={
  m:{wh:1.293,bl:1.381,co:[[0,.04,.1,.16,.22,.28,.34,.4,.46,.52,.58,.64,.7,.76,.82,.88,.94,1],[0,.061,.131,.202,.266,.327,.382,.431,.477,.514,.554,.599,.651,.709,.77,.838,.914,1],[0,.023,.058,.099,.148,.207,.274,.348,.431,.527,.621,.702,.774,.838,.891,.936,.972,1]],
    te:[[-.55,-.275,.85],[.325,.245,-.58]],ti:[[-.02,.22,-.2],[0,-.225,.225]],cl:.66,dh:1.25},
  cn:[[-9,-7,-5,-4,-3,-2,-1,0,1.5,3.7],[0,0,0,0,.04,.19,.44,.82,1.03,.9],[-6,-3.5,-2.2,-1.4,-.8,-.35,0,.35,.8,1.4,2.2,3.5,6],[5.2,3.61,1.86,1.13,.63,.25,0,-.27,-.59,-.98,-1.43,-2.07,-2.5]],
  sk:[[0,10,20,35,55,85,125,170,210,235,255],[.009,.027,.078,.192,.393,.427,.349,.362,.388,.229,.119],[3.3,6.2,11.8,22,40.1,49.6,49.6,41.8,31.1,11.7,2.8],[.025,.112,.497,2.14,8.07,25.8,50.4,43.6,34.2,22.7,15.1]],
  ke:[[.5,.416,.327,.067,.031,-.012],[1,1.311,.838,.075,.015,-.085],[1.5,3.378,2.251,.232,-.253,-.176],[1.85,5.386,2.847,-.073,-.338,-.342],[1,.082,.387,.35,.258,.137]],
  dh:[[[0,.02,.05,.1,.17,.27,.4,.6,1],[.0258,.0401,.0933,.156,.3063,.5017,.6906,.8651,1.2946]],[[0,.05,.1,.15,.22,.3,.42,.6,1],[.0279,.0324,.0627,.0988,.1763,.2759,.4553,.7067,1.1911]]],
  da:[[0,.03,.06,.1,.16,.24,.34,.46,.6,.76,1],[0,.0096,.0195,.0345,.0585,.09,.126,.175,.244,.31,.38],[0,-.0005,-.003,-.0083,-.0191,-.029,-.0448,-.0677,-.1166,-.2156,-.3234],[0,-.0011,-.0099,-.0178,-.0341,-.0524,-.0795,-.1274,-.2253,-.4698,-1.4546]],
  LV:[0,4,8,12,16,24,32,40,48,64,80,96,112,128,144,160,176,192,208,216,224,232,240,248,255],   // brightness levels 0..255 the rows below stand at
  F:[[2,4,8,16,26,40,56,72,90,110,130,150,170,190,205,216,226,234,240,245,250,255],[-6.583,-5.727,-4.728,-3.678,-2.876,-2.188,-1.62,-1.122,-.653,-.229,.154,.518,.888,1.279,1.619,1.904,2.209,2.496,2.804,2.959,3.257,3.681]],
  ex:[[-2.77,-2.77,-2.77,-2.77,-2.77,-2.8,-2.81,-2.74,-2.72,-2.76,-2.8,-2.8,-2.81,-2.82,-2.85,-2.87,-2.89,-2.91,-2.93,-2.95,-2.99,-3.04,-3.19,-3.21,-3.35],
    [-1.4,-1.4,-1.4,-1.4,-1.42,-1.38,-1.36,-1.39,-1.37,-1.39,-1.42,-1.44,-1.44,-1.45,-1.44,-1.44,-1.46,-1.46,-1.49,-1.51,-1.53,-1.56,-1.66,-1.57,-1.46],
    [-.64,-.64,-.64,-.64,-.61,-.66,-.64,-.63,-.64,-.66,-.68,-.68,-.66,-.67,-.68,-.69,-.68,-.68,-.69,-.7,-.71,-.71,-.74,-.5,0],
    [.65,.65,.65,.65,.65,.64,.64,.64,.67,.68,.66,.67,.69,.69,.68,.69,.69,.71,.7,.73,.71,.57,.42,.37,0],
    [1.38,1.38,1.38,1.37,1.38,1.36,1.4,1.42,1.44,1.44,1.44,1.45,1.46,1.46,1.44,1.43,1.41,1.42,1.26,1.16,1.07,.92,.68,.46,0],
    [2.8,2.8,2.8,2.8,2.81,2.81,2.84,2.87,2.89,2.91,2.9,2.9,2.93,2.79,2.65,2.54,2.38,2.17,1.88,1.69,1.49,1.24,.86,.56,0]],
  // Contrast, in stops of light by the distance (first row, stops) to its turning point: -100 and 100 for a turning point at .35, then how much more per stop the turning point is higher. Last: which part of it -50 and 50 do
  co:[[-6.5,-6,-5.5,-5,-4.5,-4,-3.5,-3,-2.5,-2,-1.5,-1,-.5,0,.5,1,1.5,2,2.5,3,3.5],
    [1.83,1.8,1.71,1.575,1.368,1.183,1.027,.885,.807,.73,.592,.424,.224,0,-.223,-.377,-.471,-.519,-.447,-.168,-.06],[-.86,-.86,-.858,-.767,-.78,-.695,-.497,-.383,-.191,-.13,-.15,-.053,-.028,0,.021,-.006,.007,.042,.481,.523,0],
    [-5.4,-5,-4.5,-4.05,-3.6,-3.1,-2.67,-2.239,-1.672,-1.216,-.949,-.679,-.354,0,.308,.506,.639,.577,.364,.206,.073],[1.2,1.2,1.2,1.2,1.2,1.2,1.2,1.159,.816,.36,.1,.12,.044,0,.053,-.03,-.052,-.444,-.468,-.601,0],
    [.55,.55,.55,.55,.54,.53,.54,.52,.5,.52,.545,.55,.54,.55,.55,.54,.52,.52,.52,.55,.55],[.2,.2,.21,.23,.26,.29,.33,.335,.365,.42,.455,.45,.49,.485,.485,.47,.44,.52,.45,.45,.45]],
  wh:[[0,0,0,0,-.1,-.2,-.3,-.8,-1,-1.7,-2.9,-4.3,-6,-8.6,-10.9,-13.2,-15.9,-19.2,-22.6,-24.3,-25.6,-26.2,-24.3,-16.2,0],
    [0,0,0,0,-.1,-.2,-.2,-.8,-.9,-1.5,-2.6,-3.8,-5,-7,-8.3,-9.8,-11.1,-12.2,-13,-12.9,-12.5,-11.6,-9.3,-5.3,0],
    [0,0,.1,0,0,.3,.8,1,1.4,2.6,4,6.1,8.8,11.2,13.1,15.1,16.9,18,18.8,18.6,18.3,17,14.4,7,0],
    [0,0,.2,.4,1,2.4,4.6,7,10.2,17.6,27.2,39.4,50.1,57.8,62.1,64.4,64,60,47,39,31,23,15,7,0]],
  bl:[[0,-4,-8,-12,-16,-24,-32,-40,-48,-58.4,-54,-47.3,-41.8,-37.1,-32.5,-26,-19.4,-13.9,-9,-6.9,-5,-3.6,-2,-.5,0],
    [0,-4,-8,-12,-16,-15.4,-14.4,-14,-13.3,-11.4,-10,-8.8,-7.9,-7.1,-5.9,-4.6,-3.2,-2.5,-1.6,-1.4,-1,-.8,-.3,0,0],
    [0,1.8,2.9,3.2,4.2,6.2,7.9,9,9.8,10.4,10.7,10.6,10.1,9.8,8.1,6.5,5,3.5,2.1,1.4,1,.4,.4,0,0],
    [0,3.8,6.1,7.6,9.8,13.9,17,19,20,21.1,21.2,21,20,18,15,12,9,6.6,3.8,2.8,1.9,1.1,.4,.2,0]],
  g1:[2.3,2.34,2.38,2.28,2.19,2.23,2.18,2,1.87,1.4,1.01,.61,.37,.27,.2,.15,.1,.06,.04,.02,.01,.01,0,0,0],
  g2:[[0,0,.1,-.2,.1,1.4,2.4,3.9,6.9,16.4,27.1,40.5,50.4,53.7,51,42.7,31,19,10.1,6.7,3.4,2.3,1.2,.1,0],[0,0,0,.2,.3,.5,1.5,3.2,4.8,10.9,22,34.4,44.8,51,51.4,44.4,35.1,24.6,13.8,9.7,6.2,3.8,.7,-.1,0]],
  g3:[0,0,0,0,0,.2,.3,.9,1.2,3.5,5.8,8.4,11.5,14.5,19.8,28,38.2,45.9,48,46.4,42.9,35.8,26.4,13.8,0],
  l1:[[0,-4,-7.9,-11.8,-15.2,-21.8,-26.2,-27.8,-27.2,-23.5,-18.2,-12.8,-9,-6.8,-5.8,-4.6,-3.3,-2.5,-1.3,-1,-.5,-.6,-.2,0,0],
    [0,-2,-3.9,-5.9,-7.1,-8.9,-10,-11,-11.3,-10.7,-8.8,-6.2,-4.4,-3.5,-2.9,-2.3,-1.7,-1.2,-.7,-.4,-.3,-.3,-.1,0,0],
    [14.3,14.9,15.3,15,14.8,14.1,13.6,13,12.1,10.1,7.6,5,3,2.3,2,1.8,1.2,.9,.6,.3,.2,.1,0,0,0],
    [28.6,29,29.3,28.4,27.8,26.3,25,23.2,22,18.6,14,9.3,6,4.9,4.1,3.4,2.6,1.6,1,.7,.5,.2,0,0,0]],
  l2:[[0,0,0,0,-.3,-.2,-.7,-1.3,-2,-5,-9.4,-14.9,-19.4,-22,-21.8,-19.2,-15,-10.3,-5.9,-4,-2.5,-1.6,-.4,0,0],
    [0,0,.1,0,-.1,-.4,-.2,-.8,-1.1,-2.5,-5,-7.8,-10,-11,-10.9,-9.3,-7.2,-4.7,-2.7,-1.8,-1,-.8,-.3,0,0],
    [0,0,.1,0,0,.2,.3,.7,1.2,3,5.4,8.1,10,11.3,11,9.2,6.9,4.5,2.3,1.5,.9,.2,.2,0,0],
    [0,0,.1,.2,.2,.4,1,1.7,2.9,6.7,11.6,17,21,22.9,22,18,13,8.4,4.3,2.6,1.7,.8,.4,0,0]],
  l3:[[0,0,.1,0,0,-.1,-.2,-.5,-.6,-1,-1.9,-2.8,-4,-5,-6.6,-10.2,-15.2,-20.6,-24.7,-26.6,-27.6,-28.8,-29.1,-29,-28.5],
    [0,0,.1,0,0,0,0,0,-.3,-.5,-1,-1.5,-2,-2.5,-3.4,-5.5,-8.1,-11.2,-13.5,-14.5,-15.1,-15.6,-15.3,-15,-14.2],
    [0,0,.1,0,0,0,0,.1,.4,.9,1.4,2,2.7,3.6,4.9,7.1,10,12.6,13,12.6,11.3,9.2,6.7,3.2,0],
    [0,0,.1,0,0,.1,.2,.2,.7,1.6,2.6,4,5.4,7,9.7,14.5,20.8,25.8,27.5,26.1,23.6,19.1,13.7,6.7,0]],
  te:[[.033,.868,3.723],[.008,.511,2.12],[-.02,.205,.933],[0,0,0],[.742,.574,-.017],[1.267,.999,-.028],[1.598,1.277,-.028]],
  ti:[[.647,1.205,-.034],[.392,.668,-.025],[.17,.276,-.01],[0,0,0],[.085,-.013,.302],[.197,-.029,.762],[.329,-.049,1.577]],
  hue:[0,.16,.5,.82,1.02,1.26,1.63,1.91,2.08,2.24,2.5,2.77,2.94,3.01,3.06,3.19,3.34,3.51,3.67,3.81,3.91,3.98,4.04,4.11,4.22,4.34,4.49,4.65,4.79,4.9,4.97,5.02,5.12,5.34,5.58,5.81,5.94,6.02,6.11,6.25,6.43,6.62,6.78,6.91,7.03,7.21,7.5,7.81,8],
  to:[[-.51,-.54,-.51,-.63,-.97,-1.05,-.68,-.85],[.51,.51,.63,1,1.05,.68,.84,.54]],
  sp:[.82,.67,.43,.24,.15,.08,.08,.08,.96,.81,.53,.39,.28,.14,.08,.1,1.24,1.25,1.03,.72,.51,.38,.15,.14,1.37,1.31,1.05,.78,.53,.35,.23,.19,1.24,1.2,.91,.7,.49,.35,.22,.21,.97,.9,.73,.58,.45,.3,.23,.11,.72,.63,.53,.44,.36,.26,.2,.25,.56,.49,.39,.34,.29,.21,.14,.28,.48,.4,.26,.29,.22,.17,.05,.2],
  lm:[0,-.03,-.07,-.09,-.13,-.15,-.16,-.23,0,-.07,-.15,-.22,-.3,-.36,-.41,-.56,0,-.15,-.31,-.47,-.64,-.78,-.93,-1.08,0,-.32,-.64,-.93,-1.23,-1.45,-1.73,-1.75,0,-.58,-1.15,-1.63,-2.09,-2.52,-2.71,-2.44,0,-.8,-1.52,-2.14,-2.58,-2.94,-3.02,-2.65,-.01,-.85,-1.56,-2.12,-2.53,-2.87,-2.96,-2.57,-.02,-.69,-1.31,-1.66,-1.94,-1.99,-2.45,-2.51,-.02,-.36,-.59,-.8,-.95,-1.14,-1.62,-2.02],
  lp:[0,.03,.02,.05,.07,.07,.09,.16,0,.07,.13,.2,.26,.31,.32,.39,0,.13,.24,.34,.47,.53,.62,.71,0,.25,.47,.66,.82,.96,1.05,1.01,0,.43,.74,.98,1.19,1.35,1.44,1.3,0,.62,1.02,1.32,1.46,1.6,1.63,1.43,.01,.62,.98,1.17,1.32,1.36,1.26,1.17,.01,.46,.72,.86,.94,1.07,.85,.93,.05,.32,.53,.71,.9,.89,.84,.85],
  sl:[-.01,-.01,-.01,-.02,-.01,0,-.01,.01,-.01,-.02,-.02,-.01,-.01,-.03,-.04,-.01,0,.01,.03,-.02,-.03,0,-.06,-.02,.02,0,.01,.04,.02,.01,-.01,.05,.09,.12,.12,.14,.14,.1,.11,.19,.17,.14,.25,.39,.31,.25,.2,.22,.34,.3,.34,.37,.35,.27,.24,.32,.55,.62,.76,.65,.51,.37,.22,.37,.68,.82,1.1,.97,.68,.39,.08,.23],
  su:[-.01,0,0,-.02,.01,-.01,-.03,.03,-.02,0,.01,.06,0,-.02,-.01,0,-.02,-.02,-.03,-.05,0,-.01,-.04,.02,-.02,-.01,0,-.01,-.03,-.01,-.05,-.02,-.05,-.06,-.09,-.1,-.07,-.06,-.07,-.06,-.1,-.05,-.04,-.03,-.07,-.06,-.07,-.06,-.2,-.2,-.3,-.3,-.17,-.13,-.11,-.06,-.3,-.35,-.48,-.54,-.43,-.22,-.17,-.05,-.31,-.33,-.36,-.37,-.36,-.29,-.13,-.02],
  nr:[1.04,1.04,1.04,1.04,.99,.92,.98,1.01,1.04,1.02,.95,.89,.83,.78,.7,.63,1.04,.99,.87,.8,.67,.57,.52,.41,1.01,.98,.87,.79,.67,.56,.47,.34,.99,.97,.87,.79,.68,.55,.45,.31,1.01,.97,.89,.79,.69,.55,.43,.27,1.02,.98,.9,.81,.68,.53,.4,.29,1.01,.99,.83,.85,.65,.48,.35,.26,1,.98,.89,.8,.76,.59,.32,.18],
  nv:[0,-.04,-.06,-.06,-.07,-.04,-.09,-.1,0,-.21,-.35,-.39,-.38,-.33,-.24,-.05,0,-.36,-.6,-.73,-.72,-.61,-.45,-.12,0,-.35,-.59,-.72,-.71,-.61,-.41,-.14,0,-.31,-.52,-.63,-.63,-.54,-.35,.06,0,-.25,-.43,-.53,-.55,-.47,-.35,.1,0,-.2,-.36,-.46,-.51,-.44,-.36,.05,0,-.12,-.23,-.36,-.33,-.25,-.27,-.21,0,-.04,-.07,-.14,-.18,-.34,-.42,-.23],
  pr:[.76,.43,.07,-.03,-.03,.02,-.04,.05,1.11,.61,.48,.38,.27,.17,.09,.09,2.12,1.67,1.1,.74,.51,.4,.15,.14,2.52,1.78,1.16,.79,.54,.36,.24,.2,1.8,1.37,.98,.71,.5,.37,.24,.2,1.06,.94,.74,.6,.43,.32,.19,.1,.74,.64,.55,.47,.35,.26,.21,.16,.53,.4,.37,.33,.28,.19,.13,.13,.45,.41,.3,.25,.16,.14,.11,.11],
  pv:[0,-.02,.02,.01,0,.02,0,.04,0,.07,.08,.09,.1,.08,.05,.03,0,.1,.14,.16,.15,.13,.1,.05,0,.1,.14,.16,.16,.13,.09,.02,0,.08,.13,.15,.15,.13,.08,.02,0,.08,.12,.15,.13,.11,.07,.09,0,.06,.09,.14,.09,.09,.05,-.07,0,.03,.05,.07,.06,.01,-.12,-.32,.02,.06,.13,-.01,-.11,-.15,.23,-.07],
  vh:[[.52,.6,.55,.95,.95,.98,1.05,1.09,.97,1.06,1.04,1.01,1.02,1.03,1.03,1.1,.92,1.09,1.07,.98,.97,.83,.73,.62],[.79,.95,.98,1.03,.81,1.07,1.06,.97,.75,.9,1.05,1.08,.9,1.09,1.02,.98,.71,1.02,1.09,1.06,.8,1.03,1,.88]],
  sh:[[3.79,3.39,3.02,2.88,2.46,2.03,1.76,1.6,1.42,1.11,.76,.43,.19,.1,.07,.06,.05,.03,0,0,0,0,0],[2.74,2.81,2.88,2.92,2.71,2.29,1.93,1.63,1.42,1.1,.75,.43,.19,.11,.08,.07,.06,.04,0,0,0,0,0]],
  vg:[[.35,.007,.999,0],[.42,.01,.998,0],[.495,.021,.997,.001],[.566,.041,.996,.002],[.636,.073,.994,.004],[.707,.12,.991,.007],[.778,.182,.988,.015],[.849,.265,.974,.032],[.919,.369,.959,.068],[.99,.497,.922,.141],[1.06,.631,.82,.278],[1.13,.737,.6,.492],[1.2,.813,.33,.7],[1.27,.857,.05,.878],[1.34,.883,0,.936],[1.42,.89,0,.95]],
  hi:[[-.01,0,0,0,0,0,.01,.05,.07,.08,.09,.1,.11,.24,.51,.76,1.04,1.43,1.82,2.22,2.61,3,3.38],[0,0,0,0,0,.02,.04,.06,.08,.09,.11,.12,.14,.26,.53,.83,1.03,1.29,1.42,1.34,1.25,1.16,1.08]]};
const Look=(()=>{
  const VS='#version 300 es\nin vec2 p;out vec2 t;void main(){t=p*.5+.5;t.y=1.-t.y;gl_Position=vec4(p,0,1);}';
  const FS=`#version 300 es
precision highp float;
uniform sampler2D img,ab,lut,cf,hs,mt,hz,tf,tg;uniform mat3 wbm;uniform vec3 fr[2];uniform vec3 ar;uniform vec2 kt;uniform highp sampler2DArray ms;uniform int mn;uniform float mG[16],mS[16];uniform float ex,vi,sa,hu,tx,cl,dh,gr,gz,go,sp,sM,nr,nc,rel,per,seed,ct,st,ker[5];uniform vec2 px;uniform vec3 gs;uniform vec4 part;uniform vec3 air;uniform bool softOn,sceneOn,wbOn,mixOn,areaOn,gainOn,edgeOn,hazeOn,toneOn,curveOn,chanOn;in vec2 t;out vec4 o;
const vec3 W=vec3(.2126,.7152,.0722),Y6=vec3(.299,.587,.114);const float PI=3.14159265;
vec3 lin(vec3 c){return mix(c/12.92,pow((max(c,0.)+.055)/1.055,vec3(2.4)),step(.04045,c));}
vec3 enc(vec3 c){return mix(c*12.92,1.055*pow(max(c,1e-6),vec3(1./2.4))-.055,step(.0031308,c));}
float up(float y){return pow(max(y,0.),1./2.2);}
float dn(float v){return pow(max(v,0.),2.2);}
float luma(vec3 c){return dot(c,W);}
vec4 row(float v,float n){return texture(lut,vec2(clamp(v,0.,1.)*(1023./1024.)+.5/1024.,(n+.5)/8.));}   // the tables of table(), n: which row
// from a brightness to the light in front of the camera and back (the scale Clarity works on)
float scene(float y){float v=up(max(y,1e-7));return exp2(1.585*log2(v)-.795*log2(1.229-pow(min(v,1.),4.243)));}
float paper(float q){return dn(row((log2(max(q,1e-9))+16.)/17.7,2.).a);}
// new strongest and weakest channel; the middle one keeps its place between them
vec3 spread(vec3 c,float a,float b,float a1,float b1){float r=a-b;return r<1e-6?vec3(a1):b1+(c-b)*(a1-b1)/r;}
float top(vec3 c){return max(c.r,max(c.g,c.b));}
float low(vec3 c){return min(c.r,min(c.g,c.b));}
/* How Lightroom puts a tone curve on a color c, t: the curve of each channel. The hue stays, but a part k of what the middle channel misses goes to the other two; l: how much every channel just follows the curve */
vec3 op(vec3 c,vec3 t,float k,float l){float M=top(c),m=low(c),X=top(t),n=low(t),r=M-m;if(r<1e-6)return t;float f=(c.r+c.g+c.b-M-m-m)/r,D=t.r+t.g+t.b-X-n-n-(X-n)*f;X+=k*f*D;n+=k*(1.-f)*D;return mix(n+(c-m)*(X-n)/r,t,l);}
// ProPhoto color to scene light and back
vec3 sl(vec3 c){vec3 v=enc(clamp(c,0.,1.));return max(op(c,exp2(vec3(row(v.r,0.).r,row(v.g,0.).r,row(v.b,0.).r)),.163,0.),1e-6);}
vec3 pl(vec3 q){q=max(q,1e-6);vec3 l=(log2(q)+9.)/12.75;return max(op(q,lin(vec3(row(l.r,1.).r,row(l.g,1.).r,row(l.b,1.).r)),.223,0.),0.);}
vec3 at(vec2 d,float l){return textureLod(img,t+d*px,l).rgb;}
vec3 blur(float r){float l=max(0.,log2(r*.7));vec3 s=at(vec2(0),l)*1.2;float w=1.2;
  for(int i=0;i<6;i++){float a=float(i)*PI/3.;s+=at(vec2(cos(a),sin(a))*r*.75,l);a+=PI/6.;s+=at(vec2(cos(a),sin(a))*r*1.5,l)*.45;w+=1.45;}return s/w;}
const mat3 PRO=mat3(.5293,.0983,.0169,.3301,.8735,.1177,.1406,.0283,.8654),RGB=mat3(2.03417,-0.22864,-0.00863,-0.72740,1.23164,-0.15331,-0.30670,-0.00313,1.16195);
float hueOf(vec3 c,float M,float m){float e=max(M-m,1e-9);return M==c.r?mod((c.g-c.b)/e,6.):M==c.g?(c.b-c.r)/e+2.:(c.r-c.g)/e+4.;}
/* Dehaze: q is a pixel in scene light, w the same one before Texture and Clarity. Every point moves on a straight line to the color of the haze, or away from it. How far, the tables say (row 6), by two measures of
   how hazy it is there: the guided filter of haze(), and the darkest channel close by. The one that sees less haze counts, so dark hair or a tree in front of the fog stays dark */
vec3 clearer(vec3 q,vec3 w,vec4 k){float t=row(k.x*(pow(min(1.,top(w/air))+.00952,.5772)-.0681)+k.y,6.).r,u=row(k.z,6.).g;
  if(dh<0.)t=max(t,u);
  else{vec3 a=max(air-q,1e-6),f=mix(vec3(99.),(air-.15*q)/a,step(q,air));t=min(min(t,u),low(f));}   // no channel falls below 15 % of what it was; the whole pixel gets less then, so it keeps its hue
  return max(air+(q-air)*t,1e-6);}
vec4 tb(float S,float l,float n){return texture(mt,vec2(clamp(S,0.,1.)*15.+.5,clamp((l+4.)/7.5,0.,1.)*15.+.5+16.*n)/vec2(16.,48.));}   // tables by saturation and light
vec3 rgb(float h,float S,float M){return M*(1.-S*(1.-clamp(abs(mod(h+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.)));}
float bump(float h){float f=fract(h);return 4.*f*(1.-f);}
vec3 vivid(vec3 q){float M=top(q),S=1.-low(q)/M,h=hueOf(q,M,low(q)),L=log2(M);vec4 b=tb(S,L,1.);
  if(vi<0.)return rgb(h,clamp(S*(1.-pow(-vi,.904)*b.g),0.,.9999),M*exp2(pow(-vi,1.145)*b.b));
  return rgb(h,clamp(S*(1.+pow(vi,1.42)*b.a*row(h/6.,3.).a),0.,.9999),M*exp2(pow(vi,1.067)*tb(S,L,2.).r*row(h/6.,4.).b));}
vec3 mixer(vec3 q){float M=top(q),m=low(q),S=1.-m/M,h=hueOf(q,M,m),L=log2(M),n;vec4 a=row(h/6.,3.),b=row(h/6.,4.),A=tb(S,L,0.);
  n=S*a.g;M*=(2.-S)/(2.-n);S=min(n*(1.+a.b*A.r),.9999);
  M*=exp2(b.r*A.g+b.g*A.b);S=clamp(S*(1.+b.r*A.a)*(1.+b.g*tb(n,L,1.).r),0.,.9999);
  if(a.r!=0.){float g=mod(h+a.r,6.),u=bump(h),z=bump(g),k=.13-.07*S;M*=exp2((.132*S-.004)*(z-u));S=min(S*(1.-k*u)/(1.-k*z),.9999);h=g;}
  return rgb(h,S,M);}
// g times the light in front of the camera (so a film curve keeps white from tearing off), then r times as bright
vec3 lit(vec3 c,float g,float r){float M=top(c),m=low(c);return spread(c,M,m,paper(scene(M)*g)*r,paper(scene(m)*g)*r);}
vec3 calm(vec3 c){   // noise reduction: averages neighbours of similar brightness
  float y=luma(c),st=max(1.,rel*1.1),s1=.012+.09*nr,sy=y,wy=1.,wc=1.;vec3 cc=c-y;float rc=st*(1.5+2.5*nc),lc=max(0.,log2(rc)-.5);vec3 sc=cc;
  for(int i=0;i<20;i++){float k=float(i)+.5,r=sqrt(k/20.),a=k*2.399963;vec2 d=vec2(cos(a),sin(a))*r;
    if(nr>0.){float q=luma(at(d*st*3.,0.)),w=exp(-(q-y)*(q-y)/(2.*s1*s1))*exp(-r*r);sy+=q*w;wy+=w;}
    if(nc>0.){vec3 v=at(d*rc*2.6,lc);float q=luma(v),w=exp(-(q-y)*(q-y)*60.);sc+=(v-q)*w;wc+=w;}}
  return mix(y,sy/wy,min(1.,nr*2.5))+mix(cc,sc/wc,min(1.,nc*1.6));}
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
/* Film grain as in Lightroom (all numbers fitted to it, PROJECT.md): random dots, each spread out by a narrow and a wide bell. Size makes both wider, Roughness mixes them:
   subtracted the grain is even, added it gets clumps. It belongs to the photo's own points, so in a small picture (rel) it is finer and, where points are averaged, weaker.
   x: 1 zoomed in, 0 when the whole photo is on the screen. There Lightroom's grain is single fine dots of about half the strength (measured on two photos, 7 pictures). */
float film(){
  float g=rel*.2244,x=smoothstep(.36,.45,g),T=(.377+2.345*gz)*mix(.69,1.,x),f=mix(.25,.1,x)/g,a=length(vec2(1.556*T,f)),b=length(vec2(2.558*T,f)),k=1.5*a;
  vec2 C=go<.5?mix(vec2(213.2,-207.7),vec2(95.,-29.7),go*2.):mix(vec2(95.,-29.7),vec2(91.6,49.1),go*2.-1.),p=(t+part.xy/part.zw)/px/(g*k)+seed,i=floor(p+.5),q=p-i,n=vec2(0),w=vec2(0),e=-.5*k*k/vec2(a*a,b*b);
  for(int v=-3;v<=3;v++)for(int u=-3;u<=3;u++){vec2 j=vec2(u,v),z=j-q,h=exp(dot(z,z)*e);n+=h*(hash(i+j)-.5);w+=h;}
  return dot(C,n/w)/k*3.46/255.*mix(.475,1.,x)*(gz<.25?.693+1.23*gz:1.+1.704*(gz-.25));}
// On a small photo Lightroom's grain is as fine as the points of the photo and much stronger (five exports): even noise in which a point has a little less, with Roughness a little more in common with its neighbors.
// gs.x: size of the photo's own points here, gs.y: longest side of the photo / 6240, gs.z: how much this counts, against film(). A point of the picture that holds several of them averages them
float dot1(vec2 p){return sqrt(-2.*log(max(hash(p),1e-5)))*cos(6.2832*hash(p+71.7));}
float dots(){
  float G=100.*gz*gs.y,k=smoothstep(6.,7.4,G),S=max(1.,1./gs.x),e=S>1.02?0.:1.,n1=e*(mix(mix(-.092,-.072,min(1.,G/6.)),-.01,k)+.29*(go-.5)),n2=e*(mix(-.037,-.047,k)+.08*(go-.5));
  vec2 p=(t+part.xy/part.zw)/px/gs.x/S-.5,i=floor(p),f=p-i;if(gs.x<1.02)f=floor(f+.5);float g[16],q=0.;
  for(int y=0;y<4;y++)for(int x=0;x<4;x++)g[4*y+x]=dot1(i+vec2(x-1,y-1)+seed);
  for(int y=1;y<3;y++)for(int x=1;x<3;x++){int j=4*y+x;q+=(g[j]+n1*(g[j-1]+g[j+1]+g[j-4]+g[j+4])+n2*(g[j-5]+g[j-3]+g[j+3]+g[j+5]))*(x==1?1.-f.x:f.x)*(y==1?1.-f.y:f.y);}
  return q/sqrt(1.+4.*(n1*n1+n2*n2))*mix(44.7,35.1,k)/255.*(S>1.02?.8/S:1.);}
// makes a color q brighter (or darker) the way Lightroom's Clarity does: mostly like more light in the scene, which keeps dark land warm, and 30 % alike in all colors
vec3 clear(vec3 c,float q){float y=max(up(luma(c)),.012),y1=max(0.,y+q);vec3 p=PRO*c,x=lit(p,clamp(scene(dn(max(y1,.004)))/scene(dn(y)),.02,50.),1.);x*=min(3.,dn(y1)/max(luma(RGB*x),1e-6));
  return RGB*pow(max(mix(pow(max(x,0.),vec3(1./2.2)),pow(max(p,0.),vec3(1./2.2))+q,.3),0.),vec3(2.2));}
// Clarity above 0 works on the light of the scene, on a scale u where equal steps look about equal (CU in the script part). e: factor and offset of the area. Returns how much the brightness v changes
float clar(vec2 e,float v){float x=clamp(v,0.,1.),u=pow(x,.6096)*pow(1.229-pow(x,4.243),-.3058)/1.5693;return row(u+cl*(e.x*u+e.y+ct*row(u,1.).a),1.).b-x;}
/* Masks: the picture is worked out for some steps of each mask (its settings at 0, a third, two thirds, all of them ...) and every point mixes the steps next to its own value. mS: how many steps a mask has, mG: the one drawn now.
   The steps are drawn over each other in the order of their numbers, so each needs the share it has of all that was drawn so far. Returns 0 where this step has nothing to do */
float share(vec2 T){float w=1.,c=0.;
  for(int i=0;i<mn;i++){float x=texture(ms,vec3(T,float(i))).r*mS[i],g=min(floor(x),mS[i]-1.),f=x-g,d=mG[i]-g;c+=w*(d<.5?0.:d<1.5?1.-f:1.);w*=d<-.5||d>1.5?0.:d<.5?1.-f:f;}
  return w<=0.?0.:w/(c+w);}
void main(){
  vec2 T=part.xy+t*part.zw;float A0=0.;if(mn>0){A0=share(T);if(A0<=0.)discard;}
  vec4 s=textureLod(img,t,0.);vec3 g=s.rgb;vec4 k=texture(ab,T);
  if(nr>0.||nc>0.)g=calm(g);
  if(sp<0.)g=mix(g,blur(3.2*rel),min(1.,-sp));   // Sharpness of a mask below 0 blurs
  if(softOn){vec3 w=blur(9.*rel),e=abs(g-w);g=mix(w,g,smoothstep(.8,2.6,255.*top(e)));}   // a photo knows only 256 steps per channel. Strong color tools would show them as rings in a sky, so where nothing else happens the steps are smoothed first
  float v0=up(luma(lin(g))),b=clamp(k.x*v0+k.y,0.,1.),q;
  // Sharpening and Clarity above 0 work on the brightness
  float cq=0.,sk=1.;
  if(sp>0.){   // compares every point with the 24 around it. ker: how much each of them counts, st: how far away they are (keen() in the script part)
    const vec3 S[12]=vec3[12](vec3(1,0,0),vec3(0,1,0),vec3(1,1,1),vec3(1,-1,1),vec3(2,0,2),vec3(0,2,2),vec3(2,1,3),vec3(1,2,3),vec3(2,-1,3),vec3(1,-2,3),vec3(2,2,4),vec3(2,-2,4));
    float m=dot(s.rgb,Y6),h=0.,a[25];a[12]=m;q=0.;
    for(int i=0;i<12;i++){vec2 r=S[i].xy;float u=dot(at(r*st,0.),Y6),v=dot(at(-r*st,0.),Y6),e=2.*m-u-v;int n=int(5.*r.y+r.x);a[12+n]=u;a[12-n]=v;q+=e*ker[int(S[i].z)];if(i<6)h+=e*e;}
    q*=smoothstep(.65,1.6,255.*sqrt(h/36.));   // h: how far neighbors are off a straight slope. Less than one of the 256 steps is no structure, only rounding
    if(sM>0.){float e=0.;for(int i=6;i<19;i+=5)for(int j=i;j<i+3;j++){vec4 v=vec4(a[j-1],a[j+1],a[j-5],a[j+5])-a[j];e+=dot(v,v);}   // Masking: only where there are edges
      e=pow((255.*sqrt(e/36.)+.5)/(2.61*sM*sM+.435+23.9*sM*sM*sM),2.316);q*=mix(1.,e/(1.+e),min(1.,2.5*sM));}
    vec4 u=row(m,7.);q*=255.*u.r;h=q>0.?u.g:u.b;q=q>0.?q/pow(1.+pow(q/h,1.36),.7353):q/pow(1.+pow(-q/h,2.264),.4417);   // no change goes beyond h
    m=max(m,.004);sk=lin(vec3(clamp(m+q/255.,0.,1.))).g/lin(vec3(m)).g;}   // all three colors get the same share more or less light, so the color stays
  if(cl>0.){vec2 e=texture(cf,T).xy;float w=clar(e,b);q=(clar(e,v0)-w)*(1.-.9*max(0.,dh))+w*exp(-1.5*max(0.,dh));cq=q;}   // w: what the whole area gets. Next to Dehaze there is less of both in Lightroom
  vec3 c=min(lin(g)*sk,1.);
  if(cq!=0.)c=clear(c,cq);
  c=PRO*max(c,0.);
  // Everything about color, and light for whole areas, happens in scene light: there Temperature is a gain, Saturation the distance from grey
  if(sceneOn){
    vec3 q=sl(c),z=sl(PRO*lin(g));const vec3 A=vec3(.25,.5,.25);float L,e=0.,l=max(dot(z,A),.00195);   // z, l: the photo itself and how much light it has here
    if(hazeOn)q=clearer(q,z,texture(hz,T));
    if(tx!=0.){vec3 y=max(z,.00195),p=log2(y+.1);p+=(tx>0.?.675*pow(tx,.667):-.6*pow(-tx,.778))*(p-texture(tf,T).rgb*log2(l+.1)-texture(tg,T).rgb);q*=max(exp2(p)-.1,.00195)/y;}   // Texture: the distance to the area around (tf, tg) grows or shrinks
    if(cl<0.){l=log2(l);q*=exp2(pow(-cl,.722)*row((l+9.)/12.7,6.).b*row((l-texture(cf,T).x+6.)/12.,6.).a);}   // Clarity below 0: more or less light, by how much brighter or darker a point is than its surroundings (cf)
    L=log2(dot(q,A));
    if(wbOn)q=max(wbm*q,1e-6);
    if(vi!=0.)q=vivid(q);
    if(sa!=0.){float Y=dot(q,vec3(.3005,.698,.0015));q=max(Y+(1.+sa)*(q-Y),1e-6);}
    if(mixOn)q=mixer(q);
    if(hu!=0.){float a=PI*hu;q=max(q*cos(a)+(q.brg-q.gbr)*sin(a)/sqrt(3.)+(1.-cos(a))*dot(q,vec3(1./3.)),1e-6);}   // Hue turns the colors around grey
    if(areaOn){vec4 u=texture(hs,T);e=row((mix(u.x*L+u.y,L,-.236)+ar.x+6.)/11.,5.).r*(1.-.17*clamp(-5.-L,0.,3.));float w=row((mix(u.z*L+u.w,L,.024)+ar.y+6.)/11.,5.).g;e+=min(w,max(0.,(ar.z-L)*.839));}   // Shadows and Highlights: more or less light for a whole area, by how bright it is compared with the photo. Almost black points follow less
    if(gainOn)e+=row((log2(dot(q,A))+e+9.)/12.75,1.).g;   // Whites below 0 and Blacks above
    q*=exp2(e);
    if(edgeOn){vec4 u=row(length(vec2(dot(fr[0],vec3(T,1.)),dot(fr[1],vec3(T,1.))))/1.5,5.);L=min(.0205*exp(1.07*log2(dot(q,A))),.7);q=q*u.b*(u.a>0.?1.:exp2(-L*(1.-pow(u.b,2.4))))+u.a;}   // Vignette. fr: where in the frame this point of the photo is. Below 0 bright points lose a little more (L, in stops), above 0 (u.a) not
    c=pl(q);}
  if(ex!=0.){vec3 v=enc(clamp(c,0.,1.));c=op(c,lin(vec3(row(v.r,0.).g,row(v.g,0.).g,row(v.b,0.).g)),.45,0.);}
  if(toneOn){vec3 v=enc(clamp(c,0.,1.));c=op(c,lin(vec3(row(v.r,0.).b,row(v.g,0.).b,row(v.b,0.).b)),kt.x,kt.y);}   // Contrast, Whites above 0, Blacks below
  if(curveOn){vec3 v=enc(clamp(c,0.,1.));c=op(c,lin(vec3(row(v.r,0.).a,row(v.g,0.).a,row(v.b,0.).a)),.183,.093);}
  if(chanOn){vec3 v=enc(clamp(c,0.,1.));c=lin(vec3(row(v.r,2.).r,row(v.g,2.).g,row(v.b,2.).b));}   // red, green and blue curve, color grading
  c=RGB*c;
  c=enc(clamp(c,0.,1.));
  if(gr>0.)c+=gr*(gs.z>0.?sqrt(gs.z)*dots():0.)+gr*(gs.z<1.?sqrt(1.-gs.z)*film():0.)+(1.-gs.z)*gr*gr*max(0.,1.-4.*gz)*mix(.157,.067,min(1.,2.*go))*(1.-c/.745)*smoothstep(0.,.07,c);   // very fine grain is so strong that it can't go below black: dark areas get lighter
  // a trace of noise against banding in skies
  c+=(hash(gl_FragCoord.xy)-.5)/255.;o=vec4(clamp(c,0.,1.)*s.a,mn>0?A0:s.a);
}`;
  // Grain above Size 25 softens the photo as well: one direction at a time. dir: one point, s: how wide
  const VB='#version 300 es\nin vec2 p;out vec2 t;void main(){t=p*.5+.5;gl_Position=vec4(p,0,1);}',FB=`#version 300 es
precision highp float;uniform sampler2D img;uniform vec2 dir;uniform float s;in vec2 t;out vec4 o;
void main(){vec4 c=texture(img,t);float w=1.;for(int i=0;i<16;i++){float x=float(i)*2.+1.5;if(x>3.2*s+1.)break;float a=exp(-(x-.5)*(x-.5)/(2.*s*s)),b=exp(-(x+.5)*(x+.5)/(2.*s*s)),k=a+b;vec2 d=dir*(x-.5+b/k);c+=(texture(img,t+d)+texture(img,t-d))*k;w+=2.*k;}o=c/w;}`;
  let main=null,softP=null,softU={},softT=null,fb=null;
  function soften(img,w,h,s){
    if(!softT||softT.w!==w||softT.h!==h){if(softT)softT.t.forEach(q=>gl.deleteTexture(q));softT={w,h,t:[tex(),tex(1)]};softT.t.forEach(q=>{gl.bindTexture(gl.TEXTURE_2D,q);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)})}
    gl.disable(gl.BLEND);gl.disable(gl.SCISSOR_TEST);gl.useProgram(softP);gl.uniform1f(softU.s,s);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
    [img,softT.t[0]].forEach((q,i)=>{gl.bindTexture(gl.TEXTURE_2D,q);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,softT.t[i],0);gl.uniform2f(softU.dir,i?0:1/w,i?1/h:0);gl.drawArrays(gl.TRIANGLES,0,3)});
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(main);gl.bindTexture(gl.TEXTURE_2D,softT.t[1]);gl.generateMipmap(gl.TEXTURE_2D);
  }
  const F1=['ex','vi','sa','hu','tx','cl','dh','gr','gz','go','sp','sM','nr','nc'];
  let cv=null,gl=null,U={},bad=false,max=4096,liveT=null,claT=null,claK=null,areT=null,areK=null,hazT=null,hazK=null,texT=null,texK=null,held=[],masT=null;
  const tex=mip=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const q of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);return t};
  function start(){
    if(gl&&!gl.isContextLost())return true;if(bad)return false;
    cv=document.createElement('canvas');gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false});liveT=softT=claT=claK=areT=areK=hazT=hazK=texT=texK=masT=null;held=[];luts.clear();if(!gl){bad=true;return false}
    const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x};
    try{
      const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));return p};
      softP=prog(VB,FB);['dir','s'].forEach(n=>softU[n]=gl.getUniformLocation(softP,n));fb=gl.createFramebuffer();const p=main=prog(VS,FS);gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
      U={};['img','ab','lut','cf','rel','per','st','ker','seed','ct','px','gs','part','air','wbm','ar','kt','hs','mt','softOn','sceneOn','wbOn','mixOn','areaOn','gainOn','edgeOn','hazeOn','hz','tf','tg','fr','toneOn','curveOn','chanOn','ms','mn','mG','mS',...F1].forEach(n=>U[n]=gl.getUniformLocation(p,n));gl.uniform1i(U.img,0);gl.uniform1i(U.ab,1);gl.uniform1i(U.lut,2);gl.uniform1i(U.cf,3);gl.uniform1i(U.hs,4);gl.uniform1i(U.mt,5);gl.uniform1i(U.tf,7);gl.uniform1i(U.tg,8);gl.uniform1i(U.hz,6);gl.uniform1i(U.ms,9);
      gl.activeTexture(gl.TEXTURE5);tex();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,16,48,0,gl.RGBA,gl.FLOAT,TILES);max=Math.min(8192,gl.getParameter(gl.MAX_TEXTURE_SIZE));
    }catch(e){console.error(e);bad=true;gl=null;return false}
    return true;
  }
  function box(a,R,W,H,edge){   // mean over a square. At the border: of the points there are, or (edge) with the last row and column repeated beyond it
    const n=W*H,o=new Float32Array(n),t=new Float32Array(n);
    if(edge){const c=(v,m)=>v<0?0:v>m?m:v,k=2*R+1;
      for(let y=0;y<H;y++){const r=y*W;let s=0;for(let i=-R;i<=R;i++)s+=a[r+c(i,W-1)];for(let i=0;i<W;i++){t[r+i]=s/k;s+=a[r+c(i+R+1,W-1)]-a[r+c(i-R,W-1)]}}
      for(let i=0;i<W;i++){let s=0;for(let y=-R;y<=R;y++)s+=t[c(y,H-1)*W+i];for(let y=0;y<H;y++){o[y*W+i]=s/k;s+=t[c(y+R+1,H-1)*W+i]-t[c(y-R,H-1)*W+i]}}return o}
    for(let y=0;y<H;y++){let s=0,q=0;for(let i=0;i<Math.min(R,W);i++){s+=a[y*W+i];q++}for(let i=0;i<W;i++){if(i+R<W){s+=a[y*W+i+R];q++}if(i-R-1>=0){s-=a[y*W+i-R-1];q--}t[y*W+i]=s/q}}
    for(let i=0;i<W;i++){let s=0,q=0;for(let y=0;y<Math.min(R,H);y++){s+=t[y*W+i];q++}for(let y=0;y<H;y++){if(y+R<H){s+=t[(y+R)*W+i];q++}if(y-R-1>=0){s-=t[(y-R-1)*W+i];q--}o[y*W+i]=s/q}}
    return o;
  }
  const long=s=>Math.max(s.naturalWidth||s.videoWidth||s.width,s.naturalHeight||s.videoHeight||s.height);
  function small(src,N,points,w=src.naturalWidth||src.videoWidth||src.width,h=src.naturalHeight||src.videoHeight||src.height){   // a small copy, longest side N. points: single points of the photo instead of averages
    const k=N/Math.max(w,h),W=Math.max(2,Math.round(w*k)),H=Math.max(2,Math.round(h*k)),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.imageSmoothingEnabled=!points;x.drawImage(src,0,0,W,H);
    return{d:x.getImageData(0,0,W,H).data,W,H};
  }
  function bright(src,N,w,h){   // the same with its brightness
    const{d,W,H}=small(src,N,false,w,h),I=new Float32Array(W*H);for(let i=0;i<I.length;i++)I[i]=Math.pow(.2126*LIN[d[4*i]]+.7152*LIN[d[4*i+1]]+.0722*LIN[d[4*i+2]],1/2.2);
    return{d,W,H,I};
  }
  // A guided filter: smooth inside areas, sharp at edges. a: guide, b: what gets smoothed. Gives factor and offset: smooth = factor*guide+offset
  function guided(a,b,f,eps){const n=a.length,mA=f(a),mAA=f(a.map(v=>v*v)),mB=a===b?mA:f(b),mAB=a===b?mAA:f(a.map((v,i)=>v*b[i])),F=new Float32Array(n),O=new Float32Array(n);for(let i=0;i<n;i++){F[i]=(mAB[i]-mA[i]*mB[i])/(Math.max(0,mAA[i]-mA[i]*mA[i])+eps);O[i]=mB[i]-F[i]*mA[i]}return[f(F),f(O)]}
  // sl() of the shader for the small copies: the three channels in scene light, into o
  function toScene(d,i,o){
    const r=LIN[d[4*i]],q=LIN[d[4*i+1]],b=LIN[d[4*i+2]],p0=.5293*r+.3301*q+.1406*b,p1=.0983*r+.8735*q+.0283*b,p2=.0169*r+.1177*q+.8654*b,M=Math.max(p0,p1,p2),m=Math.min(p0,p1,p2),c=p0+p1+p2-M-m,f=M>m?(c-m)/(M-m):0,X=stop(M),N=stop(m),D=stop(c)-N-(X-N)*f,x=X+.163*f*D,y=N+.163*(1-f)*D,k=M>m?(x-y)/(M-m):0;
    o[0]=y+(p0-m)*k;o[1]=y+(p1-m)*k;o[2]=y+(p2-m)*k;
  }
  /* The small copy of a picture that says how bright each area is. o: factor and offset of a guided filter on the brightness. st: g average brightness, lo and hi: brightness that .5 and 98 % of the photo are below, sd: how much the light varies. S1: the light of each point in stops */
  function base(src,w,h,N){
    const{d,W,H,I}=bright(src,N,w,h),n=W*H,t=new Float32Array(n),L=Math.max(W,H),rank=(a,q)=>a[Math.min(n-1,Math.floor(q*n))],S1=new Float32Array(n),p=[0,0,0],R=Math.max(3,Math.round(L/18));let g=0,s0=0,s1=0,m4=0;
    for(let i=0;i<n;i++){toScene(d,i,p);const l=Math.log2(Math.max(.0039,.25*p[0]+.5*p[1]+.25*p[2])),Z=.3*(.5293*LIN[d[4*i]]+.3301*LIN[d[4*i+1]]+.1406*LIN[d[4*i+2]])+.7*(.0983*LIN[d[4*i]]+.8735*LIN[d[4*i+1]]+.0283*LIN[d[4*i+2]]),Y=Math.pow(Z,1/2.2);m4+=Math.pow(stop(Z),.25);S1[i]=l;s0+=l;s1+=l*l;t[i]=Y;g+=Y}
    const YS=t.sort(),st={g:g/n,m:4.2*Math.log2(m4/n)+.19,lo:rank(YS,.005),hi:rank(YS,.98),sd:Math.sqrt(Math.max(0,s1/n-s0*s0/n/n))},o=new Float32Array(n*4);
    guided(I,I,g=>box(g,R,W,H),.012).forEach((a,j)=>{for(let i=0;i<n;i++)o[4*i+j]=a[i]});return{o,W,H,st,I,S1};
  }
  /* Haze as Lightroom sees it (trained on ten of its own exports, PROJECT.md): close to every point something is dark or strongly colored, so what the darkest channel still shows around it is haze. x,y: factor and offset of a
     guided filter that spreads this "dark channel" over areas, along the edges of the brightest channel. z: the darkest channel itself. air: color of the haze: the average of the haziest thousandth of the photo, paler */
  function haze({d,W,H}){
    const n=W*H,L=Math.max(W,H),S=new Float32Array(3*n),p=[0,0,0],D=new Float32Array(n),G=new Float32Array(n),o=new Float32Array(4*n),t=new Float32Array(n),air=[0,0,0];
    const least=(a,R)=>{const o=new Float32Array(n);
      for(let y=0;y<H;y++)for(let i=0;i<W;i++){let m=99;for(let j=Math.max(0,i-R);j<=Math.min(W-1,i+R);j++)m=Math.min(m,a[y*W+j]);t[y*W+i]=m}
      for(let y=0;y<H;y++)for(let i=0;i<W;i++){let m=99;for(let j=Math.max(0,y-R);j<=Math.min(H-1,y+R);j++)m=Math.min(m,t[j*W+i]);o[y*W+i]=m}return o};
    for(let i=0;i<n;i++){toScene(d,i,p);D[i]=Math.min(...p);for(let j=0;j<3;j++)S[3*i+j]=p[j]}
    const E=least(D,Math.max(1,Math.round(L/200))),top=Math.max(4,Math.round(n/1000)),cut=Float32Array.from(E).sort()[n-top];let q=0;for(let i=0;i<n;i++)if(E[i]>=cut){q++;for(let j=0;j<3;j++)air[j]+=S[3*i+j]}
    const M=Math.max(...air)/q;for(let j=0;j<3;j++)air[j]=Math.max(.05,.9648*air[j]/q+.0625*M);
    const g=(v,p,z)=>Math.pow(Math.max(0,Math.min(1,v))+.00952,p)-z;
    for(let i=0;i<n;i++){const a=S[3*i]/air[0],b=S[3*i+1]/air[1],c=S[3*i+2]/air[2];G[i]=g(Math.max(a,b,c),.5772,.0681);D[i]=Math.min(1,a,b,c);o[4*i+2]=Math.pow(Math.max(1e-6,D[i]),.4662)}
    const B=least(D,Math.max(1,Math.round(L/200))).map(v=>g(v,.6793,.0424)),R=Math.max(3,Math.round(L*.0845));
    guided(G,B,g=>box(g,R,W,H,true),.0292).forEach((a,j)=>{for(let i=0;i<n;i++)o[4*i+j]=a[i]});return{o,W,H,air};
  }
  /* For Shadows and Highlights: how bright the area around a point is, in stops. Guided filters of different size, mixed for each of the two tools; x,y: factor and offset for Shadows, z,w for Highlights */
  function areas({W,H,S1}){
    const n=W*H,o=new Float32Array(4*n),f=g=>box(g,R,W,H);let R=1;
    [[.004,.447,0,5],[.13,.553,0,3],[.008,0,.636,1.5],[.15,0,.364,1.5]].forEach(([r,a,b,eps])=>{R=Math.max(1,Math.round(r*Math.max(W,H)));const m=f(S1),v=f(S1.map(q=>q*q)),A=new Float32Array(n),B=new Float32Array(n);for(let i=0;i<n;i++){const q=Math.max(0,v[i]-m[i]*m[i]);A[i]=q/(q+eps);B[i]=m[i]*(1-A[i])}
      const x=f(A),y=f(B);for(let i=0;i<n;i++){o[4*i]+=a*x[i];o[4*i+1]+=a*y[i];o[4*i+2]+=b*x[i];o[4*i+3]+=b*y[i]}});
    return{o,W,H};
  }
  const LIN=new Float32Array(256);for(let i=0;i<256;i++){const v=i/255;LIN[i]=v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)}
  /* Exposure as film sees it: film(v) is a tone (gamma 2.2) in stops. Used by Auto and by Clarity */
  const film=v=>1.585*Math.log2(Math.max(v,1e-5))-.795*Math.log2(1.229-Math.pow(v,4.243)),FILM=Array.from({length:1024},(_,i)=>film(i/1023));
  function unfilm(h){if(h>=FILM[1023])return 1;if(h<=FILM[1])return Math.pow(2,(h-FILM[1])/1.585)/1023;let a=1,b=1023;while(b-a>1){const c=a+b>>1;if(FILM[c]<=h)a=c;else b=c}return(a+(h-FILM[a])/(FILM[b]-FILM[a]))/1023}
  const expo=(v,ex)=>ex?v>0?unfilm(film(Math.min(1,v))+ex):0:v;
  // Measured rows of LR as smooth tables with 1024 steps from black to white
  const N1=1024,X1=Float32Array.from({length:N1},(_,i)=>i*255/(N1-1)),fine=(y,x=LR.LV)=>{const f=pchip(x,y);return X1.map(v=>f(v))},fit=(T,x)=>{x=Math.min(255,Math.max(0,x))*(N1-1)/255;const i=Math.min(N1-2,Math.floor(x));return T[i]+(T[i+1]-T[i])*(x-i)};
  const LF=(()=>{const f=pchip(...LR.F);return X1.map(v=>v<2?Math.max(-16,LR.F[1][0]+Math.log2(v/2)):f(v))})(),level=l=>{if(l<=LF[0])return 0;if(l>=LF[N1-1])return 255;let a=0,b=N1-1;while(b-a>1){const c=a+b>>1;if(LF[c]<=l)a=c;else b=c}return X1[a]+(X1[b]-X1[a])*(l-LF[a])/(LF[b]-LF[a])},LEV=X1.map((_,i)=>level(i/(N1-1)*12.75-9));
  const STOP=Float32Array.from({length:4097},(_,i)=>{const y=i*i/16777216;return Math.pow(2,fit(LF,255*(y<=.0031308?12.92*y:1.055*Math.pow(y,1/2.4)-.055)))}),stop=y=>STOP[Math.round(Math.sqrt(Math.min(1,Math.max(0,y)))*4096)];
  const T1={};T1.cn=[0,2].map(j=>fine(LR.cn[j+1],LR.cn[j].map(v=>(v-LR.cn[j][0])*255/(LR.cn[j][LR.cn[j].length-1]-LR.cn[j][0]))));T1.sk=LR.sk.slice(1).map(q=>fine(q.map(Math.log),LR.sk[0]).map(Math.exp));for(const k of['ex','wh','bl','l1','l2','l3','g2'])T1[k]=LR[k].map(q=>fine(q));T1.g1=fine(LR.g1);T1.g3=fine(LR.g3);T1.pos=fine(LR.hue,LR.hue.map((_,i)=>i*255/(LR.hue.length-1)));T1.vh=LR.vh.map(q=>fine([...q,q[0]],Array.from({length:25},(_,i)=>i*255/24)));
  const steps=[-100,-50,0,50,100],much=(k,a)=>{if(!a)return new Float32Array(N1);const[p,q,r,s]=T1[k],i=[p,q,null,r,s][steps.indexOf(a)];return i||X1.map((_,i)=>pchip(steps,[p[i],q[i],0,r[i],s[i]])(a))};   // a row for any amount
  const TILES=(()=>{const o=new Float32Array(16*48*4),S=[0,.15,.3,.45,.6,.75,.9,1],V=[-4,-2,-1,0,1,1.8,2.4,3,3.5],loc=(k,v)=>{let i=0;while(i<k.length-2&&v>k[i+1])i++;return[i,(v-k[i])/(k[i+1]-k[i])]};
    [['sp','lm','lp','sl'],['su','nr','nv','pr'],['pv']].forEach((r,n)=>r.forEach((k,j)=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){const[a,f]=loc(S,x/15),[b,g]=loc(V,y/2-4),t=(q,p)=>LR[k][8*q+p];o[4*((16*n+y)*16+x)+j]=(t(b,a)*(1-f)+t(b,a+1)*f)*(1-g)+(t(b+1,a)*(1-f)+t(b+1,a+1)*f)*g}}));return o})();
  /* Color grading. A tint raises and lowers the three channels of ProPhoto, each by itself. In the shadows and highlights it keeps the brightness (30 % red, 70 % green), but no channel moves further than CAP; in the midtones it is just half up, half down.
     Blending says how far the shadows and highlights reach into each other (three measured slopes), Balance moves both. */
  const CAP=[[-.4,.69],0,[-.69,.4]],REACH=[[1,.98,.92,.72,.48,.24,.05,0,0,0,0,0,0,0,0,0,0],[1,.98,.95,.78,.63,.45,.34,.27,.22,.18,.14,.1,.07,.05,.03,.01,0],[1,1,.99,.95,.9,.815,.68,.5,.32,.185,.1,.07,.05,.03,.02,.01,0]].map(q=>fine(q,[0,32,48,64,80,96,112,128,144,160,176,192,208,216,224,240,255]));
  function tint(z,h,s){
    const c=[5,3,1].map(n=>{const q=(n+h/60)%6;return 1-Math.max(0,Math.min(q,4-q,1))}),Y=z===1?.5:.3005*c[0]+.698*c[1]+.0015*c[2],a=c.map(v=>s/100*(v-Y));if(z===1)return a;
    const[lo,hi]=CAP[z],d=Math.max(0,Math.max(...a)-hi),b=a.map(v=>v-d),e=Math.max(0,lo-Math.min(...b));return b.map(v=>v+e);
  }
  function graded(k){   // the three channel curves, as levels
    const A=[0,1,2].map(z=>tint(z,k['g'+(z+1)+'h']||0,k['g'+(z+1)+'s']||0)),L=[1,2,3].map(z=>much('l'+z,k['g'+z+'l']||0)),b=lookVal(k,'gb')/50,B=k.gB||0,plain=b===1&&!B,rel=(x)=>{const f=q=>b<1?q[0]*(1-b)+q[1]*b:q[1]*(2-b)+q[2]*(b-1),r=REACH.map(q=>fit(q,x+1.25*B)),o=fit(REACH[1],x);return Math.min(4,f(r)/Math.max(.02,o))};
    const Z=[0,1,2].map(j=>new Float32Array(N1));for(let i=0;i<N1;i++){const v=X1[i],r=plain?1:rel(v),w=plain?1:(()=>{const x=255-v,f=REACH.map(q=>fit(q,x-(B>0?1.4:1)*B)),o=fit(REACH[1],x);return Math.min(4,(b<1?f[0]*(1-b)+f[1]*b:f[1]*(2-b)+f[2]*(b-1))/Math.max(.02,o))})(),y=lin1(v);
      for(let j=0;j<3;j++)Z[j][i]=lev1(y*(1+A[0][j]*T1.g1[i]*r))+A[1][j]*T1.g2[A[1][j]>0?0:1][i]+A[2][j]*T1.g3[i]*w+L[0][i]*r+L[1][i]+L[2][i]*w}
    return Z;
  }
  const lin1=v=>v<=10.31475?v/3294.6:Math.pow((v/255+.055)/1.055,2.4),lev1=y=>y<=0?0:255*(y<=.0031308?12.92*y:1.055*Math.pow(y,1/2.4)-.055);
  // Temperature and Tint: gains for the three kinds of cones in the eye (Bradford), as one matrix for scene light in ProPhoto
  const BR=[.7907,.3107,-.1051,-.1049,1.1184,.0069,.0113,-.0435,.8508],WT=[0,1,2].map(j=>[LR.te,LR.ti].map(q=>spline([-100,-66,-33,0,33,66,100],q.map(v=>v[j]))));
  function white(te,ti,te2,ti2){
    const own=[0,1,2].map(j=>Math.pow(2,LR.m.te[te2<0?0:1][j]*Math.abs(te2)/100+LR.m.ti[ti2<0?0:1][j]*Math.abs(ti2)/100)),m=BR,g=WT.map(([a,b])=>Math.pow(2,a(te)+b(ti))),[a,b,c,d,e,f,p,q,r]=m,D=a*(e*r-f*q)-b*(d*r-f*p)+c*(d*q-e*p),I=[e*r-f*q,c*q-b*r,b*f-c*e,f*p-d*r,a*r-c*p,c*d-a*f,d*q-e*p,b*p-a*q,a*e-b*d].map(v=>v/D),o=[];
    for(let x=0;x<3;x++)for(let y=0;y<3;y++){let s=0;for(let k=0;k<3;k++)s+=I[3*y+k]*g[k]*m[3*k+x];o.push(s*own[y])}return o;   // column by column, as WebGL wants it
  }
  // Sharpening: how much the points around count (k) and how far away they are (st), for its amount, radius and detail (0..1). per: how large one pixel of the photo is here
  function keen(sp,R,D,per){
    const s=sp*(.575+1.7*D),K=LR.ke,at=j=>{   // more Detail does the same as a higher amount: both take the soft lens out more and more
        const f=n=>K[n][j]/K[n][0];if(s>=1.85)return f(3)*s;const n=s<1?1:s<1.5?2:3,w=Math.max(0,(s-K[n-1][0])/(K[n][0]-K[n-1][0]));return s*(f(n-1)*(1-w)+f(n)*w)},a=[1,2,3,4,5].map(at),w=Math.min(1,Math.max(0,R-1)),g=(a[0]+a[1])/2.149;
    const k=a.map((v,j)=>R<1?v*Math.pow(R,.54):v*(1-w)+K[4][j+1]*g*w),q=per*Math.max(1,R/2);if(q>=1)return{k,st:q};
    // The photo is shown smaller than it is: the five numbers that treat waves the same way as at full size
    const c=x=>Math.cos(x),N=[(x,y)=>4-2*c(x)-2*c(y),(x,y)=>4-4*c(x)*c(y),(x,y)=>4-2*c(2*x)-2*c(2*y),(x,y)=>8-4*c(2*x)*c(y)-4*c(x)*c(2*y),(x,y)=>4-4*c(2*x)*c(2*y)],A=[0,1,2,3,4].map(i=>[0,0,0,0,0,0].fill(1e-3,i,i+1));
    for(let y=0;y<9;y++)for(let x=0;x<9;x++){const u=x*Math.PI/8,v=y*Math.PI/8,b=N.map(f=>f(u,v)),t=N.reduce((z,f,j)=>z+f(u*q,v*q)*k[j],0);for(let i=0;i<5;i++){for(let j=0;j<5;j++)A[i][j]+=b[i]*b[j];A[i][5]+=b[i]*t}}
    for(let i=0;i<5;i++)for(let r=0;r<5;r++)if(r!==i){const f=A[r][i]/A[i][i];for(let j=i;j<6;j++)A[r][j]-=f*A[i][j]}
    return{k:A.map((r,i)=>r[5]/r[i]),st:1};
  }
  // Contrast, Whites and Blacks of a mask: level to level
  const MC=LR.m.co.slice(1).map(q=>pchip(LR.m.co[0],q));
  function inMask(k){const co=(k.mco||0)/100,w=Math.pow(LR.m.wh,(k.mwh||0)/100),b=Math.pow(LR.m.bl,-(k.mbl||0)/100),c=MC[co<0?0:1],A=Math.abs(co);return v=>{v=Math.min(1,Math.max(0,1-(1-v)*b)*w);return co?v+(c(v)-v)*A:v}}
  /* The tables of the shader, 1024 steps each. s: {g average brightness (gamma 2.2), lo and hi: brightness that 0.5 and 98 % of the photo are below}
     0: scene light of a level, Exposure, Contrast with Whites and Blacks, the curve. 1: back from scene light, Whites below 0 and Blacks above as stops, two for Clarity. 2: the channels, one for Clarity.
     6: Dehaze (and in b and a Clarity below 0), how far a point keeps from the color of the haze (1: where it was), by the two measures of haze(), from 0 to 1.
     3 and 4 by hue: turn, less and more saturation, darker and brighter (mixer); 3.a and 4.b: how much Vibrance counts. 5: Shadows and Highlights, by how bright an area is; Vignette, by the distance from the center. 7: Sharpening, by brightness */
  function table(k,s){
    const o=new Float32Array(N1*32),own=inMask(k),ex=k.ex||0,co=k.co||0,wh=k.wh||0,bl=k.bl||0,E=X1.slice(),W=much('wh',wh>0?wh*(1-.26*sm(.955,.985,s.hi)):wh),K=much('bl',bl),f=LOOK_CURVES.map(n=>curveFn(k[n])),G=graded(k);let last=0;   // where a lot is white already, Whites does less
    if(ex){const S=[-3,-1.5,-.7,0,.7,1.5,3],e=Math.max(-3,Math.min(3,ex)),j=Math.max(1,S.findIndex(v=>v>=e)),T=[...T1.ex.slice(0,3),null,...T1.ex.slice(3)],p=T[j-1],q=T[j],u=(e-S[j-1])/(S[j]-S[j-1]);for(let i=0;i<N1;i++)E[i]=i?level(LF[i]+((p?p[i]:0)*(1-u)+(q?q[i]:0)*u)*ex/e):0}
    // Contrast turns around the average light of the photo (s.m, in stops)
    const Q=(()=>{if(!co)return()=>0;const[U,a,b,c,d,h,H]=LR.co,A=Math.abs(co)/100,q=co<0?h:H,y=(co<0?a:c).map((v,i)=>{const f=v+(co<0?b:d)[i]*(Math.min(1,Math.max(-.6,s.m))-.35),k=q[i];return f*A*(4*k-1+(2-4*k)*A)}),f=pchip(U,y);return l=>f(l-s.m)})(),up=wh>0||bl<0;
    for(let i=0;i<N1;i++){
      T1.sk.forEach((q,j)=>o[4*(7*N1+i)+j]=q[i]);T1.cn.forEach((q,j)=>o[4*(6*N1+i)+2+j]=q[i]);
      const x=X1[i],l=LF[i];o[4*i]=l;o[4*i+1]=E[i]/255;
      let t=l;if(co&&i)t+=Q(l);if(wh>0)t+=fit(LF,x+W[i])-l;if(bl<0)t+=fit(LF,x+K[i])-l;last=Math.max(last,co||up?level(t):x);o[4*i+2]=own(last/255);o[4*i+3]=f[0](i/(N1-1));
      const a=4*(N1+i),y=LEV[i];o[a]=y/255;o[a+1]=(wh<0?fit(LF,y+fit(W,y))-fit(LF,y):0)+(bl>0?fit(LF,y+fit(K,y))-fit(LF,y):0);o[a+2]=CUI[i];o[a+3]=between(CT,i/(N1-1));
      const c=4*(2*N1+i);for(let j=0;j<3;j++)o[c+j]=fit(G[j],255*f[j+1](i/(N1-1)))/255;o[c+3]=unfilm(i/(N1-1)*17.7-16);
      const p=T1.pos[i],w=[p-Math.floor(p)],h=4*(3*N1+i),z=4*(4*N1+i);let sn=0,sp=0,lm=0,lp=0;w.unshift(1-w[0]);w.forEach((w,j)=>{const n=(Math.floor(p)+j)%8,a=(k['h'+n]||0)/100,b=(k['s'+n]||0)/100,c=(k['l'+n]||0)/100;o[h]+=Math.abs(a)*w*LR.to[a<0?0:1][n];if(b<0)sn-=b*w;else sp+=b*w;if(c<0)lm-=c*w;else lp+=c*w});
      o[h+1]=1-Math.min(1,Math.pow(sn,1.276));o[h+2]=Math.pow(sp,1.309);o[h+3]=T1.vh[0][i];o[z]=Math.pow(lm,1.252);o[z+1]=Math.pow(lp,.92);o[z+2]=T1.vh[1][i];
    }
    // a photo without real black ("faded") gets about half
    const pale=sm(.072,.095,s.lo),Z=Array.from({length:23},(_,i)=>i/2-6);
    [['sh',[.5,.5]],['hi',[.61,.46]]].forEach(([n,A],j)=>{const v=(k[n]||0)/100;if(!v)return;const q=v>0?0:1,g=pchip(Z,LR[n][q]),a=v*(1-(1-A[q])*pale);for(let i=0;i<N1;i++)o[4*(5*N1+i)+j]=a*Math.max(0,g(i/(N1-1)*11-6))});
    const vg=(k.vg||0)/100;if(vg){const A=Math.abs(vg),m=A*(1.4-.4*A),x=[0,...LR.vg.map(q=>q[0]),1.5],f=[1,2,3].map(j=>pchip(x,[j===2?1:0,...LR.vg.map(q=>q[j]),LR.vg[15][j]]));   // 50 does 60 % of what 100 does
      for(let i=0;i<N1;i++){const e=i/(N1-1)*1.5,j=4*(5*N1+i);o[j+2]=vg<0?(1-m*f[0](e))**2:1-m*(1-f[1](e));o[j+3]=vg<0?0:12.83*m*f[2](e)}}
    const dh=k.dh||0;
    if(dh)LR.dh.forEach(([x,y],j)=>{const f=pchip(x,y);for(let i=0;i<N1;i++){const v=1-hazy(Math.max(0,Math.min(1,f(i/(N1-1)))),dh);o[4*(6*N1+i)+j]=v>1?1/(1-(1+(LR.m.dh-1)*Math.min(1,(k.mdh||0)/dh))*(1-1/v)):v}});
    return o;
  }
  // how much of its distance to the color of the haze a point loses (below 0: gains), v: how hazy it is there, a: the slider
  const hazy=(()=>{const T=LR.da.slice(1).map(y=>pchip(LR.da[0],y));return(v,a)=>{const[p,q,r]=T.map(f=>f(v));return a>0?pchip([0,8,30,50,100],[0,.11*q,.66*q,q,r])(a):pchip([-100,-50,0,50],[v,p,0,q])(a)}})();
  const sm=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)};
  /* Clarity above 0 as in Lightroom, a "local Laplacian" (Paris, Hasinoff, Kautz; quick version by Aubry): each structure size, up to half the photo, is handled by itself. Small differences grow, large ones
     shrink, so hills stand out against the sky while black ground stays black. Three things matter, found with six photos: it happens in the light of the scene (scale CU, white is 1), it is stronger in a photo
     with a lot of contrast (spread .21 is the middle), and a tone curve comes on top (CT). Fitted to seven pictures, 97 to 98.8 % the same; how Lightroom adapts it to each photo is not known yet. Worked out on a small picture; returned as factor and offset per area, so the full photo keeps its fine detail. */
  const CU=v=>Math.pow(v,.6096)*Math.pow(1.229-Math.pow(v,4.243),-.3058)/1.5693,CUI=new Float32Array(1024),between=(T,d)=>{const k=Math.max(1,T.findIndex(q=>q[0]>=d)),[a,b]=T[k-1],[c,e]=T[k];return b+(e-b)*(d-a)/(c-a)};
  for(let i=1,v=0;i<1024;i++){let a=v,b=1;for(let k=0;k<24;k++){const m=(a+b)/2;if(CU(m)<i/1023)a=m;else b=m}CUI[i]=v=b}
  const GROW=[[-1,.218],[-.7,.205],[-.48,.079],[-.32,.025],[-.21,-.043],[-.13,-.101],[-.07,-.08],[-.03,-.031],[0,0],[.03,.034],[.07,.089],[.13,.116],[.21,.036],[.32,.005],[.48,-.061],[.7,-.197],[1,-.218]],GR=Float32Array.from({length:1025},(_,i)=>between(GROW,i/512-1)),
    CT=[[0,0],[.03,.031],[.06,.044],[.125,.012],[.2,-.002],[.3,-.005],[.42,.006],[.55,-.015],[.7,-.063],[.85,-.048],[1,-.005]];
  function clarity({W,H,I}){
    const N=W*H;let a0=0,a1=0;for(let i=0;i<N;i++){const u=I[i]=CU(I[i]);a0+=u;a1+=u*u}const wide=Math.max(.55,Math.sqrt(Math.max(0,a1/N-a0*a0/N/N))/.21),much=Math.pow(wide,.94),ST=GROW[9][1]/GROW[9][0];   // ST: slope of GROW at 0
    const n=Math.max(1,Math.round(Math.log2(Math.max(W,H)))-1),S=[[W,H]];for(let i=0;i<n;i++)S.push(S[i].map(v=>Math.ceil(v/2)));
    const down=(a,[w,h],[W2,H2])=>{const t=new Float32Array(W2*h),o=new Float32Array(W2*H2),c=(v,m)=>v<0?0:v>m?m:v;
        for(let x=0;x<W2;x++){const p=2*x,l2=c(p-2,w-1),l=c(p-1,w-1),r=c(p+1,w-1),r2=c(p+2,w-1);for(let y=0;y<h;y++){const q=y*w;t[y*W2+x]=(a[q+l2]+a[q+r2]+4*(a[q+l]+a[q+r])+6*a[q+p])/16}}
        for(let y=0;y<H2;y++){const p=2*y*W2,l2=c(2*y-2,h-1)*W2,l=c(2*y-1,h-1)*W2,r=c(2*y+1,h-1)*W2,r2=c(2*y+2,h-1)*W2;for(let x=0;x<W2;x++)o[y*W2+x]=(t[l2+x]+t[r2+x]+4*(t[l+x]+t[r+x])+6*t[p+x])/16}return o},
      up=(a,[w,h],[W2,H2])=>{const t=new Float32Array(W2*h),o=new Float32Array(W2*H2);
        for(let x=0;x<W2;x++){const i=x>>1,r=Math.min(w-1,i+1),l=Math.max(0,i-1);for(let y=0;y<h;y++){const q=y*w;t[y*W2+x]=x&1?(a[q+i]+a[q+r])/2:(a[q+l]+6*a[q+i]+a[q+r])/8}}
        for(let y=0;y<H2;y++){const i=(y>>1)*W2,r=Math.min(h-1,(y>>1)+1)*W2,l=Math.max(0,(y>>1)-1)*W2;for(let x=0;x<W2;x++)o[y*W2+x]=y&1?(t[i+x]+t[r+x])/2:(t[l+x]+6*t[i+x]+t[r+x])/8}return o};
    const P=[I],sum=[];for(let l=0;l<n;l++){P.push(down(P[l],S[l],S[l+1]));sum.push(new Float32Array(P[l].length))}
    for(let k=0;k<=8;k++){const g=k/8;let a=I.map(v=>GR[Math.round((v-g)*512)+512]);   // what grows or shrinks around the tone g; each spot then uses its own two nearest tones
      for(let l=0;l<n;l++){const b=down(a,S[l],S[l+1]),u=up(b,S[l+1],S[l]),p=P[l],o=sum[l];for(let i=0;i<p.length;i++){const w=1-Math.abs(p[i]-g)*8;if(w>0)o[i]+=w*(a[i]-u[i])}a=b}}
    let e=sum[n-1];for(let l=n-2;l>=0;l--){const u=up(e,S[l+1],S[l]),o=sum[l];for(let i=0;i<o.length;i++)u[i]+=o[i];e=u}
    const f=g=>box(g,2,W,H),m=f(I),mm=f(I.map(v=>v*v)),me=f(e),ie=f(I.map((v,i)=>v*e[i])),A=new Float32Array(N),B=new Float32Array(N),o=new Float32Array(N*4);
    for(let i=0;i<N;i++){A[i]=much*(ie[i]-m[i]*me[i]+.0005*ST)/(Math.max(0,mm[i]-m[i]*m[i])+.0005);B[i]=much*me[i]-A[i]*m[i]}
    const a=f(A),b=f(B);for(let i=0;i<N;i++){o[4*i]=a[i];o[4*i+1]=b[i]}return{o,W,H,tone:Math.pow(wide,.47)};
  }
  // Clarity below 0: the light of the surroundings in stops, a soft blur of 1.45 % of the photo's long side
  function around({d,W,H}){
    const n=W*H,x=new Float32Array(n),t=new Float32Array(n),o=new Float32Array(4*n),p=[0,0,0],s=.0145*Math.max(W,H),R=Math.max(1,Math.ceil(3*s)),k=Array.from({length:2*R+1},(_,i)=>Math.exp(-(i-R)*(i-R)/2/s/s)),K=k.reduce((a,b)=>a+b),c=(v,m)=>v<0?0:v>m?m:v;
    for(let i=0;i<n;i++){toScene(d,i,p);x[i]=Math.max(.00195,.25*p[0]+.5*p[1]+.25*p[2])}
    for(let y=0;y<H;y++)for(let i=0;i<W;i++){let q=0;for(let j=-R;j<=R;j++)q+=k[j+R]*x[y*W+c(i+j,W-1)];t[y*W+i]=q/K}
    for(let y=0;y<H;y++)for(let i=0;i<W;i++){let q=0;for(let j=-R;j<=R;j++)q+=k[j+R]*t[c(y+j,H-1)*W+i];o[4*(y*W+i)]=Math.log2(q/K)}
    return{o,W,H};
  }
  /* Texture, found with eight exports of Lightroom and right for photos of 26 megapixels too: a guided filter of 16 of the photo's own pixels gives the area around a point, for each channel in stops of
     light (.1 keeps the dark quiet), along the edges of the brightness. Texture changes the distance to it. own: longest side of the photo. Returned as factor (a) and offset (b) for the three channels */
  function finer(src,N,own,live){
    const r=Math.max(1,Math.floor(16*N/own)),{d,W,H}=small(src,Math.min(N,Math.round(own*r/16)),!live),n=W*H,I=new Float32Array(n),P=[0,1,2].map(()=>new Float32Array(n)),p=[0,0,0],f=a=>box(a,r,W,H,true),a=new Float32Array(4*n),b=new Float32Array(4*n),t=new Float32Array(n),u=new Float32Array(n);
    for(let i=0;i<n;i++){toScene(d,i,p);I[i]=Math.log2(Math.max(.00195,.25*p[0]+.5*p[1]+.25*p[2])+.1);for(let c=0;c<3;c++)P[c][i]=Math.log2(Math.max(.00195,p[c])+.1)}
    for(let i=0;i<n;i++)t[i]=I[i]*I[i];const m=f(I),v=f(t);
    P.forEach((q,c)=>{for(let i=0;i<n;i++)t[i]=I[i]*q[i];const mq=f(q),mt=f(t);for(let i=0;i<n;i++){t[i]=(mt[i]-m[i]*mq[i])/(Math.max(0,v[i]-m[i]*m[i])+.25);u[i]=mq[i]-t[i]*m[i]}const x=f(t),y=f(u);for(let i=0;i<n;i++){a[4*i+c]=x[i];b[4*i+c]=y[i]}});
    return{a,b,W,H,N};
  }
  const bases=new WeakMap();
  // 50 does 72 % of what 100 does, as in Lightroom. Colored noise goes completely.
  function noise(look,den){const nv=den?Math.max(0,lookVal(look,'nr'))/100:0,nr=nv*(1.88-.88*nv),nc=den?Math.max(nr,Math.min(1,1.6*nv),lookVal(look,'nc')/100):0;return{nr,nc,dk:den?nr+'/'+nc:''}}
  // the picture as it goes to the graphics chip, and the brightness of its areas. mine: nobody keeps it, so it has to be deleted after use
  function load({src,key,w,h,live,den,part,pics},look){
    const{nr,nc,dk}=noise(look,den),now=held.find(q=>key&&!part&&q.key===key&&q.src===src&&q.w===w&&q.h===h&&q.dk===dk);if(now)return now;let img,ab,sta,b;
    let c=live&&live.c;if(!c||c.width!==w||c.height!==h){c=document.createElement('canvas');c.width=w;c.height=h;if(live)live.c=c}
    const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(src,0,0,w,h);   // also applies the photo's rotation and colour profile
    if(den){   // everything after this works with the cleaned picture, also Sharpening
      x.globalCompositeOperation='source-atop';if(nr){x.globalAlpha=nr;x.drawImage(den,0,0,w,h)}if(nc>nr){x.globalCompositeOperation='color';x.globalAlpha=(nc-nr)/(1-nr);x.drawImage(den,0,0,w,h)}
    }
    b=key&&bases.get(key);if(!b){const q=part?part.src:c;b=base(q,q.naturalWidth||q.width,q.naturalHeight||q.height,live?128:256);if(key)bases.set(key,b)}sta=b.st;
    if(live){const a=live.st||b.st;sta=live.st={};for(const i in a)sta[i]=a[i]+(b.st[i]-a[i])*.08}   // brightness of the whole may only drift slowly, or a video would flicker
    gl.activeTexture(gl.TEXTURE0);if(live){img=(liveT=liveT||[tex(1),tex()])[0];gl.bindTexture(gl.TEXTURE_2D,img)}else img=tex(1);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);
    gl.activeTexture(gl.TEXTURE1);if(live){ab=liveT[1];gl.bindTexture(gl.TEXTURE_2D,ab)}else ab=tex();
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,b.W,b.H,0,gl.RGBA,gl.FLOAT,b.o);
    if(!live)c.width=0;
    const q={key,src,w,h,dk,img,ab,st:sta,b,mine:!live};
    if(key&&!live&&!part&&w*h<3e6){const used=[...pics.values()],out=o=>{gl.deleteTexture(o.img);gl.deleteTexture(o.ab)};if(den)held=held.filter(q=>{if(q.key!==key||!q.dk||q.w!==w||used.includes(q))return true;out(q)});q.mine=false;held.push(q);while(held.length>5){const i=held.findIndex(o=>o!==q&&!used.includes(o));if(i<0)break;out(held.splice(i,1)[0])}}   // while a slider moves only the last step below is repeated
    return q;
  }
  const luts=new Map();   // the tables of the last looks
  function lutOf(k,look,sta){
    let t=luts.get(k);if(t){luts.delete(k);luts.set(k,t);gl.bindTexture(gl.TEXTURE_2D,t);return}
    if(luts.size>=48){const o=luts.keys().next().value;t=luts.get(o);luts.delete(o);gl.bindTexture(gl.TEXTURE_2D,t)}else t=tex();
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,1024,8,0,gl.RGBA,gl.FLOAT,table(look,sta));luts.set(k,t);
  }
  // draws the picture q with one look
  function shot({src,w,h,live,den,part,frame,P,full},look,q){
    const{img,ab,st:sta,b}=q;
    const v=n=>look[n]||0,any=l=>l.some(n=>look[n]),chan=LOOK_CURVES.slice(1).some(n=>curveOn(look[n]))||any(['g1s','g2s','g3s','g1l','g2l','g3l']),mix=[..."hsl"].flatMap(c=>[0,1,2,3,4,5,6,7].map(i=>c+i)),area=v('hi')||v('sh'),W=v('te')||v('ti')||v('mte')||v('mti'),tone=v('co')||v('wh')>0||v('bl')<0||v('mco')||v('mwh')||v('mbl'),gain=v('wh')<0||v('bl')>0;
    gl.activeTexture(gl.TEXTURE2);const lk=['ex','co','hi','sh','wh','bl','vg','dh','mco','mwh','mbl','mdh',...mix,...LOOK_KEYS.filter(n=>/^g[123B]/.test(n))].map(v).join()+lookVal(look,'gb')+Object.values(sta).map(v=>v.toFixed(3))+JSON.stringify(LOOK_CURVES.map(n=>look[n]||0));lutOf(lk,look,sta);
    if(area){gl.activeTexture(gl.TEXTURE4);if(!areT)areT=tex();else gl.bindTexture(gl.TEXTURE_2D,areT);const q=b.ar=b.ar||areas(b),m=fit(LF,255*sta.g);if(areK!==q){areK=q;gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,q.W,q.H,0,gl.RGBA,gl.FLOAT,q.o)}gl.uniform3f(U.ar,-Math.max(-1.3,sta.m),.269-m,3.461)}
    if(v('dh')){gl.activeTexture(gl.TEXTURE6);if(!hazT)hazT=tex();else gl.bindTexture(gl.TEXTURE_2D,hazT);const q=b.hz=b.hz||haze(bright(part?part.src:src,live?160:400));if(hazK!==q){hazK=q;gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,q.W,q.H,0,gl.RGBA,gl.FLOAT,q.o)}
      let a=q.air;if(live)a=live.air=live.air?live.air.map((v,i)=>v+(a[i]-v)*.08):a;gl.uniform3fv(U.air,a)}   // the color of the haze may only drift slowly as well
    if(v('cl')){gl.activeTexture(gl.TEXTURE3);if(!claT)claT=tex();else gl.bindTexture(gl.TEXTURE_2D,claT);const q=look.cl>0?b.cl=b.cl||clarity(live?b:bright(part?part.src:src,512)):b.cn=b.cn||around(bright(part?part.src:src,live?160:512));if(claK!==q){claK=q;gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,q.W,q.H,0,gl.RGBA,gl.FLOAT,q.o)}gl.uniform1f(U.ct,q.tone||0)}
    if(v('tx')){const s=part?part.src:src,m=long(s),N=Math.min(live?320:1280,m),q=b.tx&&b.tx.N>=N?b.tx:b.tx=finer(s,N,s.big||m,live);texT=texT||[];
      if(texK!==q||!texT[0])['a','b'].forEach((k,i)=>{gl.activeTexture(gl.TEXTURE7+i);if(!texT[i])texT[i]=tex();else gl.bindTexture(gl.TEXTURE_2D,texT[i]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,q.W,q.H,0,gl.RGBA,gl.FLOAT,q[k])});texK=q}
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,img);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,ab);
    F1.forEach(n=>gl.uniform1f(U[n],den&&(n==='nr'||n==='nc')?0:lookVal(look,n)/(n==='ex'?1:100)));
    const O=src.big||long(part?part.src:src),per=Math.min(1,full/O);gl.uniform1f(U.per,per);{const T=(.377+.02345*lookVal(look,'gz'))*O/6240;gl.uniform3f(U.gs,full/O,O/6240,live?0:(1-sm(1900,3500,O))*(1-sm(.3,.45,T)))}   // videos keep the calm grain
    if(look.sp>0){const q=keen(look.sp/100,lookVal(look,'sR'),lookVal(look,'sD')/100,per);gl.uniform1fv(U.ker,q.k);gl.uniform1f(U.st,q.st)}if(W)gl.uniformMatrix3fv(U.wbm,false,white(v('te'),v('ti'),v('mte'),v('mti')));
    const mixOn=any(mix),soft=mixOn||W||v('vi')||v('sa')||v('hu'),on=(n,q)=>gl.uniform1i(U[n],q?1:0);on('wbOn',W);on('mixOn',mixOn);on('softOn',soft||v('dh'));on('areaOn',area);on('gainOn',gain);on('edgeOn',v('vg'));on('hazeOn',v('dh'));on('sceneOn',soft||area||gain||v('vg')||v('dh')||v('tx')||look.cl<0);if(v('vg'))gl.uniform3fv(U.fr,frame||[2,0,-1,0,2,-1]);on('toneOn',tone);on('curveOn',curveOn(look.cu));on('chanOn',chan);
    const K=v('co')?v('wh')>0||v('bl')<0?[.35,.25]:[.25,.5]:[.45,0];gl.uniform2fv(U.kt,K);
    gl.uniform2f(U.px,1/w,1/h);gl.uniform4f(U.part,P.x,P.y,P.w,P.h);gl.uniform1f(U.rel,full/1400);gl.uniform1f(U.seed,live?(live.n=((live.n||0)+37)%997):0);
    const so=11.9*Math.pow(lookVal(look,'gr')/100,1.7)*Math.max(0,lookVal(look,'gz')-25)/75*full/6240;if(so>.25){gl.activeTexture(gl.TEXTURE0);soften(img,w,h,so)}
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  // How many steps a mask needs, so that straight mixing between them can't be told from the real thing
  const often=k=>Math.max(1,Math.ceil(Math.abs(k.ex||0)*2),Math.ceil(Math.abs(k.hu||0)/12),...['tx','cl','te','ti','sa'].map(n=>Math.ceil(Math.abs(k[n]||0)/25)),...['co','hi','sh','wh','bl','dh','nr','sp'].map(n=>Math.ceil(Math.abs(k[n]||0)/50)));
  const RANGE={ex:[-9,9],sp:[-100,150],nr:[0,100]};
  /* The settings where the masks are on the steps `node`: those of the photo plus a part of those of each mask. What works in another way in a mask (LR.m) gets a name of its own, with an m in front */
  const OWN={co:'mco',wh:'mwh',bl:'mbl',te:'mte',ti:'mti'};
  function sum(look,masks,node,steps){
    const o={...look,ms:null},add=(k,v)=>o[k]=(o[k]||0)+v;let sa=0;
    masks.forEach((m,i)=>{if(node[i])for(const k of MASK_KEYS){const v=(m.look[k]||0)*node[i]/steps[i];if(!v)continue;if(k==='sa')sa+=v;else add(OWN[k]||k,k==='cl'&&v<0?v*LR.m.cl:v);if(k==='dh'&&v>0)add('mdh',v)}});
    if(sa)for(let i=0;i<8;i++)o['s'+i]=Math.max(-100,Math.min(100,(o['s'+i]||0)+sa));
    for(const k of[...MASK_KEYS,...Object.values(OWN)])if(o[k]){const[a,b]=RANGE[k]||[-100,100];o[k]=Math.max(a,Math.min(b,o[k]))}return o;
  }
  /* Which steps occur, and where. A mask is looked at in 40 x 40 fields: its lowest and highest value there (and one point around it, as the chip mixes neighbors) say which steps can be needed */
  const GRID=40;
  function fields(r){
    if(r.lo)return r;const lo=r.lo=new Uint8Array(GRID*GRID).fill(255),hi=r.hi=new Uint8Array(GRID*GRID),X=Uint8Array.from({length:r.w},(_,x)=>x*GRID/r.w|0);
    for(let y=0,i=0;y<r.h;y++){const f=(y*GRID/r.h|0)*GRID;for(let x=0;x<r.w;x++,i++){const v=r.a[i],j=f+X[x];if(v<lo[j])lo[j]=v;if(v>hi[j])hi[j]=v}}
    const l=lo.slice(),h=hi.slice();for(let y=0;y<GRID;y++)for(let x=0;x<GRID;x++)for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const a=x+u,b=y+v;if(a<0||b<0||a>=GRID||b>=GRID)continue;const j=y*GRID+x,k=b*GRID+a;if(l[k]<lo[j])lo[j]=l[k];if(h[k]>hi[j])hi[j]=h[k]}
    return r;
  }
  function plan(masks,P,steps){
    const all=new Map(),n=masks.length,least=steps.every(s=>s<2),F=masks.map(m=>fields(m.r)),e=1e-6,x0=Math.max(0,Math.floor(P.x*GRID+e)),x1=Math.min(GRID,Math.ceil((P.x+P.w)*GRID-e)),y0=Math.max(0,Math.floor(P.y*GRID+e)),y1=Math.min(GRID,Math.ceil((P.y+P.h)*GRID-e));
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
      const j=y*GRID+x,a=F.map((r,i)=>Math.min(steps[i]-1,Math.floor(r.lo[j]/255*steps[i]))),b=F.map((r,i)=>Math.max(r.lo[j]===255?steps[i]:0,Math.ceil(r.hi[j]/255*steps[i])));F.forEach((r,i)=>{if(r.lo[j]===255)a[i]=steps[i]});if(b.every(v=>!v))continue;
      let l=[[]];for(let i=0;i<n;i++){const o=[];for(const q of l)for(let v=a[i];v<=b[i];v++)o.push([...q,v]);l=o;if(l.length>300&&!least)return null}
      for(const q of l){const k=q.map(v=>String.fromCharCode(65+v)).join(''),o=all.get(k);if(!o)all.set(k,{q,x0:x,y0:y,x1:x+1,y1:y+1});else{o.x0=Math.min(o.x0,x);o.x1=Math.max(o.x1,x+1);o.y1=y+1}}}
    if(all.size>70&&!least)return null;return[...all].sort((a,b)=>a[0]<b[0]?-1:1).map(a=>a[1]).filter(o=>o.q.some(v=>v));   // step 0 of all of them is the picture itself, which is there already
  }
  function layers(env,look,masks,pic){
    const{w,h,P}=env,R=masks.map(m=>m.r),{w:W,h:H}=R[0],n=masks.length;let steps=masks.map(m=>often(m.look)),l=plan(masks,P,steps);while(!l){steps=steps.map(s=>Math.ceil(s/2));l=plan(masks,P,steps)}if(!l.length)return;
    gl.activeTexture(gl.TEXTURE9);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
    if(!masT||masT.w!==W||masT.h!==H||masT.n<n){if(masT)gl.deleteTexture(masT.t);masT={w:W,h:H,n:Math.ceil(n/2)*2,r:[],t:gl.createTexture()};gl.bindTexture(gl.TEXTURE_2D_ARRAY,masT.t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,1,gl.R8,W,H,masT.n);
      for(const q of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D_ARRAY,q,gl.CLAMP_TO_EDGE);for(const q of[gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D_ARRAY,q,gl.LINEAR)}else gl.bindTexture(gl.TEXTURE_2D_ARRAY,masT.t);
    R.forEach((r,i)=>{if(masT.r[i]===r)return;masT.r[i]=r;gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,W,H,1,gl.RED,gl.UNSIGNED_BYTE,r.a)});gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);
    for(const o of l){
      const k=sum(look,masks,o.q,steps),q=pic(k),a=(v,p,s,n)=>Math.max(0,Math.min(n,Math.round((v/GRID-p)/s*n))),x0=a(o.x0,P.x,P.w,w),x1=a(o.x1,P.x,P.w,w),y0=a(o.y0,P.y,P.h,h),y1=a(o.y1,P.y,P.h,h);if(x1<=x0||y1<=y0)continue;
      gl.uniform1i(U.mn,n);gl.uniform1fv(U.mG,Float32Array.from(o.q));gl.uniform1fv(U.mS,Float32Array.from(steps));
      gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.enable(gl.SCISSOR_TEST);gl.scissor(x0,h-y1,x1-x0,y1-y0);shot(env,k,q);gl.disable(gl.BLEND);gl.disable(gl.SCISSOR_TEST)}
    gl.uniform1i(U.mn,0);
  }
  /* src: image, video or canvas. key: object the base is remembered for (null: work it out each time). Returns a new canvas of size w x h, or null when this device can't do it.
     live: an object kept per video. The result is then the shared drawing surface, to be copied right away.
     den: a copy without noise (denoise.js), mixed in by Noise reduction and Color noise. src.big: the photo's own size, when src is a small copy
     part: src is only this part of the photo {x,y,w,h: 0..1, src: the whole photo}. It comes out as it would look within the whole
     frame: for the vignette, where a point x,y (0..1) of the photo is in its frame: [a,b,c,d,e,f], a*x+b*y+c is -1 at the left edge and 1 at the right one, d*x+e*y+f the same from top to bottom. Without it the photo is its own frame */
  /* masks: what Masks.get() says about look.ms. Lightroom works with the settings of every point: those of the photo plus, for each mask, its settings times how much the point is selected. Here the picture is drawn for
     some steps of that (plan()) and share() in the shader mixes the two nearest. Exposure gets a step for every half stop, so nothing between them can be seen */
  function run(src,key,w,h,look,live,den,part,frame,masks){
    if(!start())return null;const k=Math.min(1,max/Math.max(w,h));w=Math.max(1,Math.round(w*k));h=Math.max(1,Math.round(h*k));
    const P=part||{x:0,y:0,w:1,h:1},full=Math.max(w/P.w,h/P.h);if(cv.width!==w)cv.width=w;if(cv.height!==h)cv.height=h;gl.viewport(0,0,w,h);
    const env={src,key,w,h,live,den,part,frame,P,full,pics:new Map()},pics=env.pics,pic=k=>{const dk=noise(k,den).dk;let q=pics.get(dk);if(!q)pics.set(dk,q=load(env,k));return q};   // the photo with as much Noise reduction as wanted
    gl.uniform1i(U.mn,0);shot(env,look,pic(look));if(masks&&masks.length)layers(env,look,masks.slice(0,16),pic);
    pics.forEach(q=>{if(q.mine){gl.deleteTexture(q.img);gl.deleteTexture(q.ab)}});if(gl.isContextLost())return null;if(live)return cv;
    const o=document.createElement('canvas');o.width=w;o.height=h;o.getContext('2d').drawImage(cv,0,0);return o;
  }
  // Starting point like Lightroom's Auto: from the brightness distribution of a small copy of the picture
  function auto(c){
    const d=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,c.width,c.height).data,n=d.length/4,v=new Float32Array(n);let sat=0;
    for(let i=0;i<n;i++){const r=d[4*i],g=d[4*i+1],b=d[4*i+2],a=Math.max(r,g,b);v[i]=Math.pow(.2126*LIN[r]+.7152*LIN[g]+.0722*LIN[b],1/2.2);sat+=a?(a-Math.min(r,g,b))/a:0}
    v.sort();const p=q=>v[Math.min(n-1,Math.floor(q*n))],cl=(x,a,b)=>Math.round(Math.min(b,Math.max(a,x))),mid=.6*p(.5)+.2*p(.25)+.2*p(.75);
    const ex=Math.min(1.8,Math.max(-.6,.62*(film(.47)-film(Math.max(.03,mid)))*(p(.9)>.75?.6:1))),e=q=>expo(p(q),ex);   // brightness after that exposure
    return{ex:Math.round(ex*20)/20,co:cl((.52-(e(.9)-e(.1)))*60,0,25),hi:cl(-(e(.95)-.78)*330,-85,0),sh:cl((.3-e(.12))*190,0,50),wh:cl((.97-e(.995))*110,-15,35),bl:cl((.03-e(.005))*190,-35,10),vi:cl((.42-sat/n)*60,4,22),sa:0};
  }
  return{run,ok:start,auto};
})();
