// 从运河至门前的桥面、步道与栏杆
// 栏杆、短墙和斜向围墙按画出的线段判断距离，兼顾转角和端柱。
const fenceSegments=[];
function addBarrier(x,z,X,Z,r=.55,top=Infinity,bottom=-Infinity,flat=0){
 const dx=X-x,dz=Z-z;
 if(!dx&&!dz)return;
 const length=Math.hypot(dx,dz);
 fenceSegments.push({x,z,dx,dz,r,top,bottom,flat,scale:1/length,half:length/2,inv:1/(length*length),
  left:Math.min(x,X)-r,right:Math.max(x,X)+r,north:Math.min(z,Z)-r,south:Math.max(z,Z)+r})
}
// 有直切端面的座板和椅背按真实厚度计算，不能向两头各多伸出半个座深。
function flatRail(x,z,X,Z,depth,top,bottom=-Infinity){
 addBarrier(x,z,X,Z,.35+depth/2,top,bottom,depth/2)
}
