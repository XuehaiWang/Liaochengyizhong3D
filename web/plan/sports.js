// 田径场、篮球场与小球场。
// 田径场在俯视图估算位置向北微调 1.4 米，让西南弯道与斜向校界分开。
const pitchCenter=[-16.2,193.35],stageX=.5;
// 卫星图的六个中圈经主轴校正后，横坐标约 83.7 和 100.0，三排间距约 31 米。
// 为在南墙前保留绕行空间，最北一排比读图位置略偏北。
const hoops={x:91.9,z:193.65,width:34.3,depth:93.23,dx:8.235,dz:30.88};
// B 04:15 右下可见横场短边和三条分区线。两块纵场按底图对齐。
// 第三个值为长轴是否东西向。场地用途、架网情况和分区间距均为推定。
const smallCourts={
 centers:[[104,117.62,false],[104,137.51,false],[86.67,142.08,true]],
 length:17.3,width:8.62,post:4.535,
 get pads(){
  const north=106.98,corner=135.27,west=hoops.x-hoops.width/2,east=hoops.x+hoops.width/2;
  return [[96.53,east,north,corner],[west,east,corner,hoops.z-hoops.depth/2]]
 }
};
