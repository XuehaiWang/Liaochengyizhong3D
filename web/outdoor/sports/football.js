// 足球场与球门。
function buildFootballPitch({line,pitch,outline,circle}){
 const grass=sportsMarkings();
 grass.pitch(fx,fz,straight*2,70,.102);
 trackSurface(faces(grass.paint,0x4d7b3b),'turf',0x548343);
 const halfLength=47.17,halfWidth=32.95;
 outline(fx,fz,2*halfLength,2*halfWidth);
 pitch(fx,fz,.11,2*halfWidth);circle(fx,fz,9.15);disc(fx,.12,fz,.18,.023,line);
 for(const side of [-1,1]){
  const x=fx+halfLength*side;
  // 禁区只画三条边，第四边与球门线共用。弧端由罚球点到禁区线的距离求出。
  for(const [depth,width] of [[16.3,39.6],[5.5,18.26]]){
   pitch(x-side*depth,fz,.11,width+.11);
   for(const s of [-1,1])pitch(x-side*depth/2,fz+s*width/2,depth-.11,.11)
  }
  const spot=x-10.8*side,angle=Math.acos((16.3-10.8)/9.15);
  disc(spot,.12,fz,.16,.017,line);
  circle(spot,fz,9.15,.117,(side===1?pi:0)-angle,2*angle);
  for(const s of [-1,1])circle(x,fz+s*halfWidth,1,.117,Math.atan2(-s,-side)-pi/4,pi/2)
 }
 for(const s of [-1,1]){
  footballGoal(fx+halfLength*s,fz,s*pi/2,true);
  for(const x of [fx-23.5,fx+23.5])footballGoal(x,fz+s*halfWidth,s<0?pi:0,false)
 }
 for(let j=-1;j<=1;j++){
  const x=fx+70.2+j*4.4,z=fz-.75;
  cyl(x,3.94,z,.078,7.68,slate);
  disc(x,.15,z,.23,.18,plaster);
  forbid(x,z,.16,.16)
 }
}
