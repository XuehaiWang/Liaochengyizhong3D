// 九龙池精模切换。
async function loadJiulongModel(){
 const {data,g,buffer,attr}=await loadModelData('south');
 if(data.bytes!==buffer.byteLength)throw Error('请核对南庭模型与清单');
 const group=new T.Group();
 group.name=data.name;
 group.position.set(southPool[0],0,southPool[1]);
 const local=new T.Object3D();
 for(const [i,part] of g.meshes.entries()){
  const p=part.primitives[0],geo=new T.BufferGeometry();
  geo.setAttribute('position',attr(p.attributes.POSITION));
  geo.setAttribute('normal',attr(p.attributes.NORMAL));
  geo.setAttribute('color',attr(p.attributes.COLOR_0));
  geo.setIndex(attr(p.indices));
  const copies=g.nodes.filter(node=>node.mesh===i);
  const mesh=new T.InstancedMesh(geo,jiulongFinish(part.name),copies.length);
  mesh.name=part.name;
  copies.forEach((node,index)=>{
   local.position.fromArray(node.translation||[0,0,0]);
   local.quaternion.fromArray(node.rotation||[0,0,0,1]);
   local.scale.fromArray(node.scale||[1,1,1]);
   local.updateMatrix();mesh.setMatrixAt(index,local.matrix)
  });
  mesh.castShadow=!['Paving','Border','Grate','Lily'].includes(part.name);
  mesh.receiveShadow=true;
  const mat=mesh.material;
  mat.userData.base=mat.color.getHex();
  mat.userData.baseEmissive=0;
  uncertainty.push(mat);
  group.add(mesh)
 }
 highlight($('#pending').getAttribute('aria-pressed')==='true');
 return group
}
