// 北院与两处连廊。室外主体始终可用，精模仅接替简化的屏体、屋面和花台与景石。
let northDetail=null,northRequested=false;
async function loadNorthModel(source=loadModelData('north')){
 const model=await source;
 if(model.data.bytes!==model.buffer.byteLength||JSON.stringify(model.data.plan)!==JSON.stringify(northPlan))
  throw Error('北院模型与定位不符');
 const group=instanceGroup(model,northMaterial,()=>true);
 group.name='NorthDetail';
 for(const mesh of group.children){
  if(mesh.name==='SchoolName')continue;
  const m=mesh.material;
  m.userData.base=m.color.getHex();
  m.userData.baseEmissive=0;
  uncertainty.push(m)
 }
 highlight($('#pending').getAttribute('aria-pressed')==='true');
 return group
}
function updateNorth(eye){
 // 北院西到地理园、东到车棚。鸟瞰或从操场进入不抢占首屏带宽。
 const range=Math.hypot(Math.max(-28-eye.x,0,eye.x-143),eye.y-4,Math.max(-eye.z,0,eye.z-70));
 const primary=arrival.active&&arrival.id==='north';
 if(northRequested||(!primary&&range>99))return;
 northRequested=true;
 loadNorthModel(primary?arrival.take():undefined).then(async group=>{
  if(primary)arrival.progress('compile');
  await modelPrep.warm(group,primary);
  if(primary){
   await modelPrep.background;
   arrival.progress('draw')
  }
  scene.add(group);
  northDetail=group;
  retireProxy('north');
  renderer.shadowMap.needsUpdate=true;
  changed=true
 }).catch(err=>{
  console.error('北院细节未载入',err);
  if(primary)arrival.fail('北院模型加载失败，请检查网络');
  else toast('北院保留简模，请刷新重试')
 })
}

campusRegions.register('north',{
 load(eye,indoors){if(!indoors)updateNorth(eye)},
 model:()=>northDetail
});
