// 与 step 使用同一层碰撞，但探查镜头时不移动角色，也不改变当前楼层。
function indoorCameraReach({current,foot,kit},dx,dz,base=1.11,rise=0){
 const n=Math.ceil(Math.hypot(dx,dz)/.13);
 let h=foot;
 for(let i=1;i<=n;i++){
  const x=pos.x+dx*i/n,z=pos.z+dz*i/n;
  const next=current?teachingHeight(current,x,z,h,kit):null;
  if(next===null){
   const y=walkJump.feet+Math.max(.27,base+rise*i/n);
   if(!campusClearance(x,z,y-.085,0,.12,.17)||cornerStepHeight(x,z)>y-.085)return (i-1)/n
  }else if(next<0)return (i-1)/n;
  else h=next
 }
 return 1
}

function indoorFloorY({current,foot,surface}){
 if(current)return foot;
 return surface?.floor??outdoorFloor(pos.x,pos.z)
}
function outdoorFloor(x,z,step=cornerStepHeight(x,z)){
 if(westGarage.contains(x,z))return step;
 if(x>=yuanSteps.x&&x<sitePlan.yuanE[0]&&z>=sitePlan.yuanN[3]&&z<sitePlan.yuanS[2])return .109+step;
 const yard=eastCourt.shelter;
 if(Math.abs(x-yard.x)<=yard.paving*.5&&z>=85.805&&z<=yard.end)return .14;
 if(x>=eastCourt.left&&x<=eastCourt.right&&z>=sitePlan.chase[3]&&z<=sitePlan.build[2]){
  const h=step;
  if(h>0||Math.abs(z-eastCourt.z)<2.37)return .105+h;
  if(x>=24.115&&x<=68.785&&z>=73.19&&z<=95.37)return .095
 }
 if(step>0)return step+.002;
 let top=inside(x,z,campus)?.002:inside(x,z,westLanding)?-.003:-.08;
 for(const p of pavingSurfaces){
  if(p.y<=top)continue;
  const dx=x-p.x,dz=z-p.z;
  if(Math.abs(dx*p.co-dz*p.si)<=p.u&&Math.abs(dx*p.si+dz*p.co)<=p.v)top=p.y
 }
 return top
}
