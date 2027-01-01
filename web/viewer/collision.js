// 室外可走区域、墙体和落脚点。
// 地表命中与步行碰撞。小地图与双击均使用同一套边界约束。
function inside(x,z,poly){
 let hit=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [a,b]=poly[i],[c,d]=poly[j];
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit
 }
 return hit
}
// 小地图与传送预留 35 厘米，正常移动使用身体半径和实际脚高。
function allowed(x,z,feet,radius=feet==null?.35:walkBody.radius){
 const ground=feet??(westGarage.contains(x,z)?westGarage.level(z):0);
 return !!campusClearance(x,z,ground,0,radius)
}
function safeSpot(x,z,max=25){
 // 指定落点本身能容下角色时保留原位，只有搜索替代点才增加安全余量。
 if(allowed(x,z,null,walkBody.radius))return [x,z];
 for(let r=.8;r<max;r+=.68){
  let count=Math.ceil(tau*r/.82);
  for(let i=0;i<count;i++){let px=x+r*Math.cos(tau*i/count),pz=z+r*Math.sin(tau*i/count);if(allowed(px,pz))return [px,pz]}
 }
}
function setWalk(x,z){
 Zhu.reset();
 mode='walk';atHome=false;animated=null;let p=safeSpot(x,z)||[-59,0];
 pos.set(p[0],1.74+cornerStepHeight(...p),p[1]);camPitch=clamp(camPitch,-.18,.14);selected=-1;ui()
}
