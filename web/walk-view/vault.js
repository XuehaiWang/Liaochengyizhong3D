// 用球门自己的法向量投影。d=0 是横梁，d=depth 是后网底边，u 沿横梁。
function goalVault(frames){
 let x,z,startX,startZ,over=null;
 const depth=(g,a,b)=>(a-g.x)*g.nx+(b-g.z)*g.nz;
 const along=(g,a,b)=>(a-g.x)*g.nz-(b-g.z)*g.nx;
 function start(point){
  x=startX=point.x;z=startZ=point.z;over=null
 }
 function track(point,feet,dt,secondImpulse){
  const dx=point.x-x,dz=point.z-z,distance=Math.hypot(dx,dz);
  // 0 是合法的世界高度。西桥前的路面低于零点，无越门目标时不能给它补高度。
  if(!distance)return null;
  let target=null;
  for(const g of frames){
   const before=depth(g,x,z),after=depth(g,point.x,point.z),delta=after-before;
   if(Math.abs(delta)<1e-7)continue;
   const forward=delta>0;
   const from=depth(g,startX,startZ);
   if(forward?from>=0:from<=g.depth)continue;
   // 只认两根门柱之间的实际过梁轨迹，门下钻过、从侧面绕行都不计。
   const atBar=-before/delta;
   if(Math.abs(along(g,x+dx*atBar,z+dz*atBar))>g.half-walkBody.radius)continue;
   if(atBar>=0&&atBar<=1&&feet>=g.height)over={g,forward};
   if(!secondImpulse||dt<=0||Math.abs(delta)<distance*.85)continue;
   // 普通二段跳达不到横梁。只给正向接近、预计在腾空期经过框顶的蹬伸补高度。
   const time=(g.top*.5-before)*dt/delta;
   if(time>=.25&&time<=.74&&Math.abs(delta)>=2.8*dt)target=g.height+.72
  }
  x=point.x;z=point.z;
  return target
 }
 function finished(point){
  if(!over)return false;
  const {g,forward}=over,d=depth(g,point.x,point.z);
  return forward?d>g.depth+walkBody.radius:d< -walkBody.radius
 }
 return {start,track,finished}
}
