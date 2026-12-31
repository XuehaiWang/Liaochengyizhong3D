// 田径场、篮球场与小球场。
// 田径场在俯视图估算位置向北微调 1.4 米，让西南弯道与斜向校界分开。
const pitchCenter=[-16.2,193.35],stageX=.5;
// 主席台坐标原点是两侧外梯北沿的中点。立面参考运动会 01:09 和回忆 00:58。
// 台高、层高、踏步数量和跳远区尺度为影像推定。Blender 与步行共用这些参数。
const stadiumPlan={
 // 台口到背景布留出约 13.5 米。两翼及顶棚向后延伸，门窗、踏步不拉伸。
 x:stageX,z:243.5,grade:.065,deck:3.06,back:16.25,half:20.45,
 curtain:15.45,post:5.5,apron:6.2,
 wing:10.68,front:1.90,foot:3.54,tread:.28,count:18,
 bars:[26.4,239.9],sand:[46,173.5],sandLength:7.4,sandWidth:3.46
};
// 卫星图的六个中圈经主轴校正后，横坐标约 83.7 和 100.0，三排间距约 31 米。
// 为在南墙前保留绕行空间，最北一排比读图位置略偏北。
const hoops={x:91.9,z:193.65,width:34.3,depth:93.23,dx:8.235,dz:30.88};
// 西墙外侧的低阶与步行共用同一组米制参数，向西递减。
const gymWestSteps={
 x:sitePlan.gym[0],z:(sitePlan.gym[2]+sitePlan.gym[3])/2,
 landing:2.4,tread:.46,count:4,width:12.3,height:.59,grade:.018
};
const gymArtwork={x:115.82,z:151.5,radius:4.45,tread:.52,rise:.18,count:3,first:.255};
const gymNorthSteps={height:4.275,landing:3.2,count:23,tread:.37,width:13.74};
const hoopHardware={baseline:13.92,post:1.15,board:.58,rim:1.04,height:3.05};
// 精英大道与运动区相连。近景共用一个模型包，以便从任一侧接近。
Object.assign(stadiumPlan,{hoops,hoopHardware,gym:sitePlan.gym.slice(0,4),gymWestSteps,gymNorthSteps,
 drainX:[10.65,25.6,39.8,56.45,70.36,79.32]});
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
