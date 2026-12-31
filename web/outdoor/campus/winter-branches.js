// 对照冬季俯拍时，落叶乔木切换为分叉枝条。树干位置和碰撞保持不变。
function branchTip(x,y,z,a,d,h,fit){
 const bark=0x857a67;
 function twig(A,B,r){
  const delta=B.clone().sub(A),mid=A.clone().lerp(B,.5);
  const segment=batch('twig',mid.x,mid.y,mid.z,r,delta.length(),r,bark,0,false,new T.Quaternion().setFromUnitVectors(up,delta.normalize()),'twigs');
  if(fit)segment.premultiply(fit)
 }
 const root=v(x,y,z);
 for(let i of [-1,1]){
  let turn=a+i*.78,crown=v(x+Math.cos(turn)*d*.62,y+h*(i>0?.84:1),z+Math.sin(turn)*d*.62);
  twig(root,crown,.057);
  const fork=root.clone().lerp(crown,.74);
  for(let j of [-1,1]){
   const end=v(crown.x+d*.47*Math.cos(turn+j),crown.y+h*(.25+.19*j),crown.z+d*.47*Math.sin(turn+j));
   twig(fork,end,.025)
  }
 }
}
