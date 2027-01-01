// 西窗前圆台与三根斜构件沿用既有轮廓，踏面与相机高度共用级距。
function gymPlinth(){
 const {x,z,first,radius,tread,rise,count}=gymArtwork;
 for(let j=0;j<count;j++){
  const h=first+rise*j,r=radius-j*tread;
  disc(x,h-.136,z,r-.046,.233,0xa69f93);
  disc(x,h-.033,z,r,.066,j===1?0xc69181:0xbab4a6);
  disc(x,h-.071,z,r-.026,.016,0x6f6860);
  for(let i=0;i<24;i++){
   const q=(i+.5*(j%2))*pi/12;
   const len=j===count-1?r-1.92:tread;
   const mid=r-len/2;
   box(x+mid*Math.cos(q),h+.001,z+mid*Math.sin(q),len-.024,.002,.012,0x827a6e,-q,false)
  }
 }
 // 分开石鼓、腰线与压顶，保留圆周，不用矩形条近似。
 forbidRound(x,z,1.985,.763);
 forbidRound(x,z,1.92,1.665);
 forbidRound(x,z,1.964,1.652,1.562);
 forbidRound(x,z,1.99,1.88,1.66);
 forbidRound(x,z,1.79,1.897,1.877);
 ao(x,z,12.3,12.3,.047);
 disc(x,1.07,z,1.92,1.19,0xb2a798);
 disc(x,.69,z,1.985,.145,0x897663);
 disc(x,1.607,z,1.964,.09,0x816c5c);
 disc(x,1.77,z,1.99,.22,0xbab4a6);
 disc(x,1.887,z,1.79,.019,0xa69f93);
 for(let j=0;j<3;j++){
  const a=j*tau/3,u=x+1.01*Math.cos(a),t=z+1.01*Math.sin(a);
  cyl(u,1.935,t,.378,.11,slate);
  // 短斜段随梁心向内收拢，保留圆台外缘的落脚面。
  const dx=x+.18*Math.cos(a+2.1)-u,dz=z+.18*Math.sin(a+2.1)-t;
  const length=6.34+j*.74-1.96;
  forbidRound(u,t,.378,1.99,1.88);
  const slices=16;
  for(let k=0;k<slices;k++){
   const q=(k+.5)/slices;
   forbidRound(u+dx*q,t+dz*q,.36*(1-.44*q),1.96+length*(k+1)/slices,1.96+length*k/slices)
  }
  beam([u,1.96,t],[x+.18*Math.cos(a+2.1),6.34+j*.74,z+.18*Math.sin(a+2.1)],.36,j===0?slate:plaster,true)
 }
}
