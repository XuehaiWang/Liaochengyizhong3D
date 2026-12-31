// 以大道为零点，依铺面升高视线。横向离开园路时在半米内过渡至地面。
function gardenWalkHeight(x,z){
 const lawn=.16*clamp(Math.min(x+43.52,-8.54-x,z-10.56,49.44-z)/.76,0,1);
 if(x<=-9.3||x>=-avenueEdge)return lawn;
 for(const [t,w] of gardenMouths){
  const inset=(w/2+.57-Math.abs(z-t))/.57;
  if(inset<=0)continue;
  const grade=.144*clamp((-x-avenueEdge)/(gardenJoin-avenueEdge),0,1);
  return Math.max(lawn,grade*Math.min(1,inset))
 }
 return lawn
}
