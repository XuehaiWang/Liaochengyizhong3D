// 地被植物实例装配。
function groundcoverInstances(R){
 const shapes={};
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
 mat.onBeforeCompile=studyPlant;
 function cluster(parent,data,name,share){
  const shape=shapes[name]??=groundcoverShape(name,R);
  const mesh=new T.InstancedMesh(shape,mat,data.length);
  mesh.name='groundcover-'+name;
  if(share){
   mesh.instanceMatrix=share.instanceMatrix;
   if(name!=='stems')mesh.instanceColor=share.instanceColor
  }else data.forEach(([x,y,z,h,a,c],i)=>{
   dummy.position.set(x,y,z);dummy.scale.set(h,h,h);dummy.rotation.set(0,a,0);dummy.updateMatrix();
   mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,tint.set(c))
  });
  mesh.receiveShadow=true;parent.add(mesh);seasons.crown.push(mesh);
  return mesh
 }
 return cluster
}
