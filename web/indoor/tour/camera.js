// 与 step 使用同一层碰撞，但探查镜头时不移动角色，也不改变当前楼层。
function indoorCameraReach({current,foot,kit},dx,dz){
 const n=Math.ceil(Math.hypot(dx,dz)/.13);
 let h=foot;
 for(let i=1;i<=n;i++){
  const x=pos.x+dx*i/n,z=pos.z+dz*i/n;
  const next=current?current.nav.height(x-current.ox,z-current.oz,h,kit):null;
  if(next===null){
   if(!allowed(x,z)||wallCollision(x,z)||!crossStandEdge(x,z,true))return (i-1)/n
  }else if(next<0)return (i-1)/n;
  else h=next
 }
 return 1
}

function indoorFloorY({current,foot}){
 if(current)return foot;
 const {x,z}=pos;
 const yard=eastCourt.shelter;
 if(Math.abs(x-yard.x)<=yard.paving*.5&&z>=85.805&&z<=yard.end)return .14;
 if(x>=eastCourt.left&&x<=eastCourt.right&&z>=sitePlan.chase[3]&&z<=sitePlan.build[2]){
  const h=cornerStepHeight(x,z);
  if(h>0||Math.abs(z-eastCourt.z)<2.37)return .105+h;
  if(x>=24.115&&x<=68.785&&z>=73.19&&z<=95.37)return .095
 }
 const step=cornerStepHeight(x,z);
 if(step>0)return step+.002;
 let top=inside(x,z,campus)?.002:inside(x,z,westLanding)?-.003:-.08;
 for(const p of pavingSurfaces){
  if(p.y<=top)continue;
  const dx=x-p.x,dz=z-p.z;
  if(Math.abs(dx*p.co-dz*p.si)<=p.u&&Math.abs(dx*p.si+dz*p.co)<=p.v)top=p.y
 }
 return top
}
