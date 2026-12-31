// 从运河至门前的桥面、步道与栏杆
// 栏杆、短墙和斜向围墙按画出的线段判断距离，兼顾转角和端柱。
const fenceSegments=[];
function addBarrier(x,z,X,Z,r=.55){
 const dx=X-x,dz=Z-z;
 if(!dx&&!dz)return;
 fenceSegments.push({x,z,dx,dz,r2:r*r,inv:1/(dx*dx+dz*dz),
  left:Math.min(x,X)-r,right:Math.max(x,X)+r,north:Math.min(z,Z)-r,south:Math.max(z,Z)+r})
}
function hitsFence(x,z){
 for(const f of fenceSegments){
  if(x<f.left||x>f.right||z<f.north||z>f.south)continue;
  const u=x-f.x,t=z-f.z,k=clamp((u*f.dx+t*f.dz)*f.inv,0,1);
  if((u-k*f.dx)**2+(t-k*f.dz)**2<f.r2)return true
 }
 return false
}
