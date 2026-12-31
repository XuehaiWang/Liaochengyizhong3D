// 楼内目标与落脚点。
function mapDestination(plan,i,u,v,frame){
 const region=indoorZoneAt(plan,i,u,v);
 if(!region)return {note:'请点选图内的教室或走廊'};
 const {rect:[a,b,c,d],kind,row}=region;
 if(kind==='room'||kind==='exam')return classroomView(region);
 if(kind==='wc'||kind==='lift')return facilityView(plan,i,region,frame);
 const inset=(s,lo,hi)=>Math.max(lo+.96,Math.min(hi-.96,s));
 let x=inset(u,a,c),z=inset(v,b,d),yaw=x>plan.size[0]/2?-Math.PI/2:Math.PI/2,pitch=-.064;
 if(kind==='stairs'){
  x=c-(i===3?6.3:3.7);z=d+1.65;yaw=0;pitch=i===3?-.22:.13
 }else if(kind==='wash'){
  x=c-1.90;z=d-1.55;yaw=0;pitch=-.104
 }else if(kind==='unknown'){
  return {note:'用途待核，暂不开放定位'}
 }else if(kind==='court'){
  return {note:region.label==='天井'?'请从室外大道进入天井':'请回到室外步行进入'}
 }else if(kind==='lobby'){
  if(row==='S'){x=(a+c)/2;z=d-1.45;yaw=0}
  else yaw=Math.PI
 }else if(kind==='link')yaw=z<20.3?Math.PI:0;
 return {x,z,yaw,pitch}
}

/* 楼层按钮只在上下层分区相符且能落脚时保持原视角。
   楼梯沿用地图的梯口机位，跨越天井或用途变化时退回最近的走廊。 */
function floorDestination(plan,nav,i,x,z,foot,kit){
 const h=nav.floors[i];
 if(h==null||h===foot)return null;
 const from=indoorZoneAt(plan,nav.floor(foot),x,z),to=indoorZoneAt(plan,i,x,z);
 if(to?.kind==='stairs')return mapDestination(plan,i,x,z);
 if(from&&from.kind===to?.kind&&['room','hall','link','lobby','exam'].includes(to.kind)
    &&nav.height(x,z,h,kit)===h)return {x,z};
 let nearest,dist=Infinity;
 for(const {kind,rect:[a,b,c,d],floors} of plan.zones){
  if(kind!=='hall'||!floors.includes(i))continue;
  const u=Math.max(a+1,Math.min(c-1,x)),v=(b+d)/2;
  const delta=Math.hypot(x-u,z-v);
  if(delta>=dist||nav.height(u,v,h,kit)!==h)continue;
  nearest=mapDestination(plan,i,u,v);dist=delta
 }
 return nearest||{note:'本层暂无可用落脚点'}
}
