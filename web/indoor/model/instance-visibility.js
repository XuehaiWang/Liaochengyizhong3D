// Three.js 默认按整组实例的包围球裁剪。人在走廊内时，背后的教室也会随整楼绘制。
// 在主相机绘制前把视锥内的实例排到前面。所有变换仍在原缓冲中，阴影和倒影可用整组。
function indoorVisibility(group){
 const batches=[],frustum=new T.Frustum(),projection=new T.Matrix4();
 let main=null;
 for(const mesh of group.children){
  if(!mesh.isInstancedMesh||mesh.count<2||mesh.material.transparent||
     !/^(room|stairs[013]|windowWall|upperHall|upper|wash|lift|wc)\./.test(mesh.name))continue;
  const total=mesh.count,items=[];
  mesh.geometry.computeBoundingBox();
  mesh.computeBoundingSphere();
  for(let i=0;i<total;i++){
   const matrix=new T.Matrix4();
   mesh.getMatrixAt(i,matrix);
   const box=mesh.geometry.boundingBox.clone().applyMatrix4(matrix).translate(group.position);
   items.push({matrix,box:box.expandByScalar(.001),seen:true,index:i})
  }
  const batch={mesh,items,count:total};
  batches.push(batch);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  // r160 刷新阴影后，下一次绘制可能沿用前一帧的实例缓冲。此时新排列的
  // 开头和旧排列不对应。等上传完成再缩短绘制范围，旧缓冲始终含完整实例。
  let uploaded=-1;
  mesh.instanceMatrix.onUpload(()=>{uploaded=mesh.instanceMatrix.version});
  // 保持整批包围球不变。透明玻璃和其他有绘制顺序要求的构件不参与重排。
  mesh.onBeforeRender=(_renderer,_scene,view)=>{
   mesh.count=view===main&&uploaded===mesh.instanceMatrix.version?batch.count:total
  };
  mesh.onAfterRender=()=>{mesh.count=total}
 }
 return (view,room)=>{
  if(!view&&!main)return;
  main=view;
  if(view)frustum.setFromProjectionMatrix(projection.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse));
  for(const batch of batches){
   let count=0,dirty=false;
   for(const item of batch.items){
    const seen=!view||(frustum.intersectsBox(item.box)&&(!room||visibleFromClassroom(room,view.position,item.box)));
    if(item.seen!==seen){item.seen=seen;dirty=true}
    if(seen)count++
   }
   if(!dirty)continue;
   batch.count=count;
   let first=0,last=count,moved=false;
   for(const item of batch.items){
    const index=item.seen?first++:last++;
    if(index===item.index)continue;
    batch.mesh.setMatrixAt(index,item.matrix);
    item.index=index;moved=true
   }
   if(moved)batch.mesh.instanceMatrix.needsUpdate=true
  }
 }
}
