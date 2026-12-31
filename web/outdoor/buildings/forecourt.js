// P01 的屏体遮住门厅中部。黑色面板在远近两版间常驻，避免加载期间露出后方建筑。
function forecourt(){
 const {x,z,bottom,width,height,radius,pots}=northPlan.screen;
 const center=bottom+height/2;
 campusPane('screen',x-.273,center,z,-pi/2,width,height,76);
 const prior=showProxy;
 showProxy='north';
 box(x,center,z,.49,height+.23,width+.23,0x808888);
 cyl(x,bottom/2,z,.419,bottom,0x636b6c);
 disc(x,.15,z,radius+.138,.201,0x814435);
 disc(x,.27,z,radius+.067,.082,0x657044);
 showProxy=prior;
 // 碰撞跟随花盆外圆，屏下两翼留空。一个中心块与外圈一同在小地图上定位。
 forbid(x,z,2.32,2.32,true);
 for(let i=0;i<pots;i++){
  const a=i*tau/pots;
  forbid(x+radius*Math.cos(a),z+radius*Math.sin(a),.274,.274)
 }
 ao(x,z,6.4,6.4,.061);
 for(let i=0;i<12;i++){
  const a=i*pi/6;
  ao(x+radius*Math.cos(a),z+radius*Math.sin(a),1.2,1.2,.062)
 }
 // 过主路交叉口再续双黄线，东端收进花盆下，不从屏后穿出。
 const start=5.38,end=x-radius;
 for(const sign of [-1,1])pad((start+end)/2,z+sign*.18,end-start,.13,laneYellow,.056);
}
forecourt();
