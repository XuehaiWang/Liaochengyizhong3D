// 靠楼的树冠向开阔处生长。按枝头偏移及叶片平面最外角预留范围，
// 连同落叶后的枝梢一起调整。树干、树池和路缘位置独立于冠幅。
const treeWalls=[...Object.values(sitePlan),...westBounds];
function canopyFit(x,z,r){
 const reach=2.08*r;
 let left=-reach,right=reach,front=-reach,back=reach;
 for(const [a,b,c,d] of treeWalls){
  const dx=Math.max(a-x,x-b),dz=Math.max(c-z,z-d);
  if(Math.max(dx,dz)>reach+.33)continue;
  if(dx>dz){
   if(x<a)right=Math.min(right,a-x-.33);
   else left=Math.max(left,b-x+.33)
  }else{
   if(z<c)back=Math.min(back,c-z-.33);
   else front=Math.max(front,d-z+.33)
  }
 }
 if(right-left===2*reach&&back-front===2*reach)return null;
 const dx=clamp((left+right)/2,-.4*r,.4*r),dz=clamp((front+back)/2,-.4*r,.4*r);
 const sx=Math.min(right-dx,dx-left)/reach,sz=Math.min(back-dz,dz-front)/reach;
 return new T.Matrix4().set(sx,0,0,x*(1-sx)+dx,0,1,0,0,0,0,sz,z*(1-sz)+dz,0,0,0,1)
}
