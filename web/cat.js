// Blender +Y 朝前，导出后是 -Z。保留关节原点，让同一份模型适配不同步速。
async function loadCampusCat(){
 const {data,buffer,g,attr}=await loadModelData('cat');
 if(buffer.byteLength!==data.bytes)throw Error('猫模型与清单不匹配');
 const coat=new T.MeshStandardMaterial({vertexColors:true,roughness:.84,side:T.DoubleSide});
 const parts=Object.create(null),group=new T.Group();
 function joint(i){
  const node=g.nodes[i],p=g.meshes[node.mesh].primitives[0],geo=new T.BufferGeometry();
  geo.setAttribute('position',attr(p.attributes.POSITION));
  geo.setAttribute('normal',attr(p.attributes.NORMAL));
  geo.setAttribute('color',attr(p.attributes.COLOR_0));
  geo.setIndex(attr(p.indices));
  const mesh=new T.Mesh(geo,coat);
  parts[node.name]=mesh;
  mesh.name=node.name;mesh.receiveShadow=true;
  if(node.translation)mesh.position.fromArray(node.translation);
  if(node.rotation)mesh.quaternion.fromArray(node.rotation);
  if(node.scale)mesh.scale.fromArray(node.scale);
  for(const child of node.children||[])mesh.add(joint(child));
  return mesh
 }
 group.name=data.name;
 group.add(joint(g.scenes[g.scene||0].nodes[0]));
 const contact=new T.Mesh(new T.PlaneGeometry(.51,.91),shadowMat);
 contact.rotation.x=-pi/2;contact.position.y=.012;
 group.add(contact);group.visible=false;scene.add(group);

 return {group,contact,pose:catGait(group,parts,data)}
}
