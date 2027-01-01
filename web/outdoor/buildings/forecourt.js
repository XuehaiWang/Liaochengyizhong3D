// P01 的屏体遮住门厅中部。黑色面板在远近两版间常驻，避免加载期间露出后方建筑。
function forecourt(){
 const {x,z,bottom,width,height,radius,pots}=northPlan.screen;
 const center=bottom+height/2;
 campusPane('screen',x-.273,center,z,-pi/2,width,height,76);
 const prior=showProxy;
 showProxy='north';
 box(x,center,z,.49,height+.23,width+.23,0x808888);
 cyl(x,bottom/2,z,.419,bottom,0x636b6c);
 disc(x,.14,z,.82,.2,0x918980);
 disc(x,.27,z,.59,.06,0x657044);
 // 屏柱、下缘和盆沿各自占位。柱座用三条窄带近似圆盘，内圈保留通道。
 forbid(x,z,.9,.9,true);
 forbid(x,z,1.18,1.18,false,.315);
 for(let i=-1;i<=1;i++)forbid(x,z+i*.538,i===0?1.64:1.204,.538,false,.24);
 forbid(x,z,.564,width+.202,false,bottom+height+.16,bottom-.126);
 for(let i=0;i<pots;i++){
  const a=i*tau/pots,u=x+radius*Math.cos(a),v=z+radius*Math.sin(a);
  cyl(u,.17,v,.147,.259,0x864d38);
  disc(u,.295,v,.129,.029,0x665f44);
  forbid(u,v,.302,.302,false,.313)
 }
 showProxy=prior;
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
