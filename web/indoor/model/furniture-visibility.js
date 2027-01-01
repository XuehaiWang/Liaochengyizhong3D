// 按室内位置切换家具可见性。
function updateIndoorFurniture(batches,enabled,X,Z,eyeY,lecture=false){
 for(const {mesh:m,slots,shown} of batches){
  let count=0,dirty=false;
  if(enabled&&(!lecture||m.name!=='desks.personal'))for(const slot of slots){
   const {point,matrix,room}=slot;
   if(room&&!room.visible||Math.abs(point.y-eyeY)>2.7||Math.hypot(point.x-X,point.z-Z)>17)continue;
   if(shown[count]!==slot){
    shown[count]=slot;m.setMatrixAt(count,matrix);dirty=true
   }
   count++
  }
  m.visible=count>0;m.count=count;
  if(dirty)m.instanceMatrix.needsUpdate=true
 }
}
