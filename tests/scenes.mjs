// Developer-only: drawn photos for the mask tests. Runs inside the page: meadow(list of balls [x, y, radius, color]) gives a canvas with sky, grass and the balls, the first one farthest away
export const meadow=(balls,W=1200,H=900)=>{
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,H*.4);g.addColorStop(0,'#5f86b8');g.addColorStop(1,'#c4d2de');x.fillStyle=g;x.fillRect(0,0,W,H*.4);const h=H*.38;x.fillStyle='#4c5a38';x.fillRect(0,h,W,H);let n=7;const R=()=>(n=n*16807%2147483647)/2147483647;
  for(let i=0;i<9000;i++){const y=h+(H-h)*Math.pow(R(),.8),l=3+(y-h+30)/16;x.strokeStyle='hsl('+(75+R()*35|0)+' '+(22+R()*25|0)+'% '+(20+R()*22|0)+'%)';x.lineWidth=1+(y-h+30)/260;x.beginPath();const u=R()*W;x.moveTo(u,y);x.lineTo(u+(R()-.5)*l,y-l);x.stroke()}
  for(const[a,b,r,col]of balls){
    const s=x.createRadialGradient(a+r*.2,b+r*.96,r*.1,a+r*.2,b+r*.96,r*1.1);s.addColorStop(0,'rgba(10,20,5,.6)');s.addColorStop(1,'rgba(10,20,5,0)');x.save();x.translate(0,(b+r*.96)*.75);x.scale(1,.25);x.fillStyle=s;x.fillRect(a-2*r,b-r,4*r,4*r);x.restore();
    x.save();x.beginPath();x.arc(a,b,r,0,7);x.clip();x.fillStyle=col;x.fillRect(a-r,b-r,2*r,2*r);x.fillStyle='rgba(255,255,255,.75)';x.beginPath();x.ellipse(a,b,r*.28,r*1.05,.5,0,7);x.fill();const l=x.createRadialGradient(a-r*.4,b-r*.45,r*.05,a,b,r*1.15);l.addColorStop(0,'rgba(255,255,255,.55)');l.addColorStop(.35,'rgba(255,255,255,0)');l.addColorStop(1,'rgba(0,0,0,.6)');x.fillStyle=l;x.fillRect(a-r,b-r,2*r,2*r);x.restore()}
  return c};
