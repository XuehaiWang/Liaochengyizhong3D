// 田径场跑道。
function buildRunningTrack({quad,band}){
 // B 03:58、05:09 的红色铺面止于草坪两端，直道与草坪之间留蓝边。
 const outer=inner+laneCount*laneWidth,ends=oval(inner);
 trackSurface(slab(oval(outer+.036),.068,.06,0x497e9b),'track',0x40849e);
 for(const half of [ends.slice(0,ends.length/2),ends.slice(ends.length/2)]){
  trackSurface(slab(half,.083,.035,0xbd705b),'clay',0xb96551)
 }
 const drains=sportsMarkings();
 drains.band(oval(inner-.32),oval(inner-.043),.095,true);
 trackSurface(faces(drains.paint,0x708991),'drain',0x80939b);
 for(let i=0;i<=laneCount;i++){
  const r=inner+i*laneWidth;
  band(oval(r-.035),oval(r+.035),.094,true)
 }
 for(let j=0;j<laneCount;j++){
  const a=j*.093,r=inner+j*laneWidth;
  const point=(r,q)=>[fx+straight+Math.sin(q)*r,.094,fz-Math.cos(q)*r];
  const da=.04/r;
  quad(point(r,a-da),point(r,a+da),point(r+laneWidth,a+da),point(r+laneWidth,a-da))
 }
 return outer
}
