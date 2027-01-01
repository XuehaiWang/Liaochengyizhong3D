/* 压顶、设备间和绿化细部。04:15 能确认大致分区，各分缝、风帽和树种为表现性估计。 */
function roofDetails(){
 const edge=0xeeeadd,vent=0x87938e;
 function raised(x,y,z,w,h,d,color){
  box(x,y,z,w,h,d,color);
  forbid(x,z,w,d,false,y+h/2,y-h/2)
 }
 function partition(x,y,z,w,d,h=.84){
  raised(x,y+h/2,z,w,h,d,edge);
  raised(x,y+h,z,w+.082,.092,d+.082,0xfaf8ef)
 }
 for(let z of [64.64,85.48]){
  const x=-25.82,y=15.45;
  raised(x,y+.12,z,13.9,.26,11.82,0xd5ccb8);
  for(let s of [-1,1]){
   partition(x+s*6.91,y,z,.23,11.87,1.01);
   partition(x,y,z+s*5.92,13.97,.22,1.01)
  }
 }
 partition(-13.6,17.29,85.9,.24,11.69,1.1);
 partition(-12.6,17.29,86.7,11.55,.22,1.1);
 partition(14.96,17.29,66.68,12.05,.28,.93);
 partition(45.46,16,107.2,.16,18.99,.46);
 const {west,east,south,turn}=eastLink;
 partition((west+east)/2,15.64,(turn+south)/2,east-west,.23,.55);
 // 道路上空的连廊女儿墙直接压在顶板上，端头接两侧教学楼。
 for(const t of [avenueLink.north,avenueLink.south]){
  partition(avenueCenter,avenueLink.deck,t,avenueSpan,.25,.64)
 }
 for(let [x,y,z] of [[-60,15.47,68],[-58.65,15.47,77],[-15.27,17.41,83.32],
   [23.51,19.31,24], [25.27,19.31,24],[72.7,15.52,89],[23.11,16.04,103.01],[51.34,16.04,102.58],[54,16.04,103.57],[74,17.43,102.9],
   [4.16,11.67,-40.4],[17,11.67,-33.17],[65.46,15.55,3.41],[73.2,15.52,-16.15]]){
  raised(x,y+.15,z,.81,.32,.81,0xa69f90);
  cyl(x,y+.6,z,.166,.69,vent);disc(x,y+.925,z,.276,.11,0xe3dfcd);
  forbidRound(x,z,.166,y+.945,y+.255);
  forbidRound(x,z,.276,y+.98,y+.87);
  box(x+.28,y+.038,z,.73,.025,1.4,0x817d73,0,false)
 }
 // 俯拍中东院靠东端有明暗交替的格栅。
 const front=sitePlan.chase[3],back=sitePlan.build[2],end=eastCourt.right;
 for(let j=0;j<5;j++)raised(end-5.72+1.31*j,14.93,(front+back)/2,.42,.45,back-front,white);
 for(const z of [front+.23,77.8,back-.23])raised(end-3.26,14.5,z,6.6,.43,.48,white);
}
roofDetails();
