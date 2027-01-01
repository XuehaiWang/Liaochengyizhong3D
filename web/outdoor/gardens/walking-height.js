// 以大道为零点，依铺面升高视线。横向离开园路时在半米内过渡至地面。
function gardenWalkHeight(x,z){
 const lawn=.16*clamp(Math.min(x-westGarage.gardenEdge+.36,-8.54-x,z-10.56,49.44-z)/.76,0,1);
 // 方亭和地球仪都立在草面以上的低台，外缘平滑过渡一阶。
 const {pavilion:[px,pz],globe:[gx,gz]}=northPlan.grove;
 const inset=Math.max(2.015-Math.max(Math.abs(px-x),Math.abs(pz-z)),1.53-Math.hypot(gx-x,gz-z));
 if(inset>-.1)return lawn+.195*clamp((inset+.1)/.2,0,1);
 if(x<=-9.3||x>=-avenueEdge)return lawn;
 for(const [t,w] of gardenMouths){
  const inset=(w/2+.57-Math.abs(z-t))/.57;
  if(inset<=0)continue;
  const grade=.144*clamp((-x-avenueEdge)/(gardenJoin-avenueEdge),0,1);
  return Math.max(lawn,grade*Math.min(1,inset))
 }
 return lawn
}
