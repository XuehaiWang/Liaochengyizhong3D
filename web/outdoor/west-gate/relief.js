// 默认西门机位距门面约 22 米。走近或转到东侧时提前补齐背坡瓦件和牌匾字侧。
function needsGateRelief(eye){
 const x=eye.x+47;
 return Math.hypot(x,eye.y-3,Math.max(0,Math.abs(eye.z)-13))<(x>0||eye.y>4?62:20)
}
const gateLoads=new WeakMap();
function attachGateRelief(group,initial){
 const last=gateLoads.get(group);
 if(last&&(!last.retry||performance.now()<last.retry))return last.task;
 const task=mountGateRelief(group,initial);
 gateLoads.set(group,{task});
 return task
}
async function mountGateRelief(group,initial){
 try{
  const detail=await loadWestGate(loadModelData('westdetail'),null,group);
  for(const mesh of detail.children){
   if(!initial)await modelPrep.pause();
   mesh.geometry.computeBoundingSphere()
  }
  if(!initial)await modelPrep.pause(true);
  group.add(detail);
  gateSurfaces.delete(group);
  renderer.shadowMap.needsUpdate=true;
  changed=true
 }catch(error){
  gateLoads.set(group,{retry:performance.now()+30000});
  console.warn('暂用西门正面，稍后重试细节',error)
 }
}
