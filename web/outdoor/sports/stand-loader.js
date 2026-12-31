// 操场局部精模。沙坑和主席台的进入半径分别计算，西门首屏不请求本包。
async function loadStandModel(){
 const {data,g,buffer,attr}=await loadModelData('stadium');
 const mismatch=Object.entries(stadiumPlan).some(([key,value])=>
  JSON.stringify(data.plan?.[key])!==JSON.stringify(value));
 if(data.bytes!==buffer.byteLength||mismatch){
  throw Error('主席台模型与总图不匹配')
 }
 const group=new T.Group(),local=new T.Object3D();
 group.name='StadiumDetail';
 group.position.set(stadiumPlan.x,0,stadiumPlan.z);
 for(const [i,part] of g.meshes.entries()){
  const p=part.primitives[0],geo=new T.BufferGeometry();
  geo.setAttribute('position',attr(p.attributes.POSITION));
  geo.setAttribute('normal',attr(p.attributes.NORMAL));
  geo.setAttribute('color',attr(p.attributes.COLOR_0));
  geo.setIndex(attr(p.indices));
  const copies=g.nodes.filter(n=>n.mesh===i);
  const mat=standMaterial(part.name);
  const mesh=new T.InstancedMesh(geo,mat,copies.length);
  mesh.name=part.name;
  copies.forEach((node,index)=>{
   local.position.fromArray(node.translation||[0,0,0]);
   local.quaternion.fromArray(node.rotation||[0,0,0,1]);
   local.scale.fromArray(node.scale||[1,1,1]);
   local.updateMatrix();
   mesh.setMatrixAt(index,local.matrix)
  });
  mesh.castShadow=!/^(Jump|Road)/.test(part.name);
  mesh.receiveShadow=true;
  group.add(mesh)
 }
 addStandGraphics(group);
 for(const {material} of group.children){
  if(!material.emissive)continue;
  material.userData.base=material.color.getHex();
  material.userData.baseEmissive=0;
  uncertainty.push(material)
 }
 highlight($('#pending').getAttribute('aria-pressed')==='true');
 return group
}

let standModel=null,standLoading=false;
function updateStadium(eye){
 const {x,z,sand}=stadiumPlan;
 const range=Math.min(Math.hypot(eye.x-x,eye.z-z,eye.y-3),
                      Math.hypot(eye.x-sand[0],eye.z-sand[1],eye.y)+44);
 if(!standLoading&&range<159){
  standLoading=true;
  loadStandModel().then(group=>{
   group.visible=false;
   scene.add(group);standModel=group;
   changed=true
  }).catch(error=>{
   console.error('操场精模未加载',error);
   toast('操场保留简模，请刷新重试')
  })
 }
 if(!standModel)return;
 const show=range<(standModel.visible?166:149);
 if(show===standModel.visible)return;
 standModel.visible=show;
 for(const mesh of proxyMeshes.stadium)mesh.visible=!show;
 renderer.shadowMap.needsUpdate=true
}
