/* 在空教室里打开陈设时，脚下可能正是课桌。只在原教室内沿家具边缘
   找近处空位，移动前逐段检查门扇和墙体。其他分区保留原地提示。 */
function classroomClearance(plan,nav,x,z,h){
 const i=nav.floor(h),room=indoorZoneAt(plan,i,x,z);
 if(room?.kind!=='room'||nav.floors[i]!==h||nav.height(x,z,h,false)!==h||
    nav.height(x,z,h,true)!==-1)return null;
 let dest=null,limit=1.25;
 function consider(u,v){
  const distance=Math.hypot(x-u,z-v);
  if(distance>=limit||indoorZoneAt(plan,i,u,v)!==room)return;
  if(nav.passable(u,v,i,true,.22)!==h||nav.height(u,v,h,true)!==h)return;
  const steps=Math.ceil(distance/.1);
  for(let j=1;j<steps;j++){
   if(nav.height(x+(u-x)*j/steps,z+(v-z)*j/steps,h,false)!==h)return
  }
  dest={x:u,z:v};limit=distance
 }
 for(const [a,b,c,d,extra] of nav.blocks[i]){
  if(!extra||x<a-.22||x>c+.22||z<b-.22||z>d+.22)continue;
  consider(a-.32,z);consider(c+.32,z);
  consider(x,b-.32);consider(x,d+.32)
  // 窗边和门边有时两面受阻，尝试向斜侧退一步。
  if(!dest)for(const u of [a-.32,c+.32])for(const v of [z-.32,z+.32])consider(u,v)
 }
 return dest
}
