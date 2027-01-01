// 对照冬季俯拍时，落叶乔木切换为分叉枝条。树干位置和碰撞保持不变。
function branchTip(x,y,z,a,d,h,fit){
 const bark=0x857a67;
 function twig(A,B,r){
  const delta=B.clone().sub(A),mid=A.clone().lerp(B,.5);
  const segment=batch('twig',mid.x,mid.y,mid.z,r,delta.length(),r,bark,0,false,new T.Quaternion().setFromUnitVectors(up,delta.normalize()),'twigs');
  if(fit)segment.premultiply(fit)
 }
 const root=v(x,y,z),R=motifSeed((x*389+z*215+y*995)|0);
 for(let i of [-1,1]){
  const turn=a+i*(.56+.63*R()),reach=d*(.38+.30*R()),rise=h*(.64+.41*R());
  const crown=v(x+Math.cos(turn)*reach,y+rise,z+Math.sin(turn)*reach);
  const fork=root.clone().lerp(crown,.41+.21*R());
  fork.x+=Math.sin(turn)*d*.12;fork.z-=Math.cos(turn)*d*.12;
  twig(root,fork,.058);twig(fork,crown,.033);
  for(const j of [-1,1]){
   const q=turn+j*(.69+.63*R()),len=d*(.22+.20*R());
   const end=v(crown.x+len*Math.cos(q),crown.y+h*(.33*R()-.1),crown.z+len*Math.sin(q));
   twig(fork,end,.026);
   const bud=fork.clone().lerp(end,.66);
   twig(bud,v(bud.x+len*.5*Math.cos(q+j),bud.y+rise*.32,bud.z+len*.5*Math.sin(q+j)),.013)
  }
 }
}
