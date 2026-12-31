// 只有本栋门洞可以替代校园的室外边界。模型缺失时保留该楼原有碰撞。
function moveIndoors(tour,buildings,x,z){
 let b=tour.current,h=null;
 if(b)h=b.nav.height(x-b.ox,z-b.oz,tour.foot,tour.kit);
 else for(const item of Object.values(buildings)){
  const t=item.nav.height(x-item.ox,z-item.oz,0,false);
  if(t!=null){b=item;h=t;break}
 }
 if(h===null){
  if((b?.id==='zhumeng'&&tour.foot>.28)||!allowed(x,z)||wallCollision(x,z))return;
  if(!crossStandEdge(x,z))return;
  tour.current=null;tour.foot=0;tour.kit=false
 }else if(h<0)return;
 else{tour.current=b;tour.foot=h}
 let eye;
 if(!tour.current)eye=1.74+cornerStepHeight(x,z);
 else if(tour.current.id==='zhumeng')eye=tour.foot+1.74-.10*Math.min(1,tour.foot);
 else{
  const {nav,ox,oz}=tour.current;
  const t=nav.entranceMix(x-ox,z-oz,tour.foot);
  eye=tour.foot+1.64;
  if(t<1)eye+=(1-t)*(1.74+cornerStepHeight(x,z)-eye)
 }
 pos.set(x,eye,z);
 return true
}
