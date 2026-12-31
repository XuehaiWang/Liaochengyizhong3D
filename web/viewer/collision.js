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
function allowed(x,z){
 if(!inside(x,z,platform)&&!inside(x,z,pathOnBridge)&&!inside(x,z,westLanding))return false;
 if(hitsFence(x,z))return false;
 for(const [a,b,c,d] of blocks)if(x>a-.35&&x<c+.35&&z>b-.35&&z<d+.35)return false;
 for(const [a,b,r] of trunks)if((x-a)**2+(z-b)**2<r*r)return false;
 return true
}
function safeSpot(x,z,max=25){
 if(allowed(x,z))return [x,z];
 for(let r=.8;r<max;r+=.68){
  let count=Math.ceil(tau*r/.82);
  for(let i=0;i<count;i++){let px=x+r*Math.cos(tau*i/count),pz=z+r*Math.sin(tau*i/count);if(allowed(px,pz))return [px,pz]}
 }
}
function wallCollision(x,z){
 // 校界折线在西门只标示地块边界。通行改由真实门柱、伸缩门和外墙判定。
 if(z>westGatePlan.returns[0][1]&&z<westGatePlan.returns[1][2]&&x<-39&&x>-51)return false;
 return inside(x,z,campus)!==inside(pos.x,pos.z,campus)
}
function setWalk(x,z){
 Zhu.reset();
 mode='walk';atHome=false;animated=null;let p=safeSpot(x,z)||[-59,0];
 pos.set(p[0],1.74+cornerStepHeight(...p),p[1]);camPitch=clamp(camPitch,-.18,.14);selected=-1;ui()
}
