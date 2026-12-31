// Blender 链接副本共用一份网格。用于运动区及北院的顶点色模型，节点位于根层。
function instanceGroup({g,attr},materialFor,casts){
 const group=new T.Group(),local=new T.Object3D();
 for(const [i,part] of g.meshes.entries()){
  const p=part.primitives[0],geo=new T.BufferGeometry();
  geo.setAttribute('position',attr(p.attributes.POSITION));
  geo.setAttribute('normal',attr(p.attributes.NORMAL));
  geo.setAttribute('color',attr(p.attributes.COLOR_0));
  geo.setIndex(attr(p.indices));
  const copies=g.nodes.filter(n=>n.mesh===i);
  const mesh=new T.InstancedMesh(geo,materialFor(part.name),copies.length);
  mesh.name=part.name;
  copies.forEach((node,index)=>{
   local.position.fromArray(node.translation||[0,0,0]);
   local.quaternion.fromArray(node.rotation||[0,0,0,1]);
   local.scale.fromArray(node.scale||[1,1,1]);
   local.updateMatrix();
   mesh.setMatrixAt(index,local.matrix)
  });
  mesh.castShadow=casts(part.name);
  mesh.receiveShadow=true;
  group.add(mesh)
 }
 return group
}
