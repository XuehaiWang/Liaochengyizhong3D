// 教学区天井与楼群布局。
function teachingCourts(){
 // B 04:15 北在上。西侧窄天井与东侧前后两块绿地分开处理。
 for(let [x,z,w,d] of [[-35.775,75.05,58.25,33.7],dimension("chase"),dimension("build")]){
  const y=z>100?16.1:15.58;
  for(let s of [-1,1]){
   forbid(x,z+d*s/2,w+.46,.48,false,y+.355,y-.355);
   forbid(x,z+d*s/2,w+.6,.61,false,y+.515,y+.325);
   box(x,y,z+d*s/2,w+.46,.71,.48,greenTrim);
   box(x,y+.42,z+d*s/2,w+.6,.19,.61,white)
  }
 }
 for(let [x,z,w,d] of [[-12.6,64.66,11.65,12.56],[-12.6,85.9,11.65,11.67],[14.83,63.64,12.18,13.2],[75.21,72,10.4,10],[15.64,103.37,11.63,11.15],[74.83,103.37,11.28,11.15]]){
  box(x,16.23,z,w,1.94,d,white);
  forbid(x,z,w,d,false,17.2,15.26);
  roofEdge(x,z,w,d,17.22);
  for(let j=-1;j<=1;j++)box(x+j*2.23,16.34,z+d/2+.05,1.49,.89,.12,glass)
 }
 approx(xingzhiCanopy);
 // 行知楼和追梦楼之间的铺装
 pad(51.1,45.05,60.48,22.3,0xc7aaa0,.049);
 for(let i=0;i<20;i++)for(let j=0;j<7;j++){
  const x=22+i*3.02,z=35.62+j*3;
  if(z<45||z>53)pad(x,z,.42,.42,0xb29287,.053,pi/4)
 }
 row(...xingzhiRow,(x,z)=>pad(x,z,2.21,2.21,0x8a9481,.115));
 showProxy='yuanmeng';openGallery(-40.68,91.9,43.5,6);
 showProxy='zhuimeng';openGallery(45.5,71,45.32,7);showProxy=false;
 approx(yuanCourtyard);
 approx(eastCourtyard);
 approx(riversideShelter)
}
