/* 追梦楼、圆梦楼的漫游指引。图标、配色为示意，位置由楼内模型给出。
   坐标是墙面上牌子的中心，局部 +Z 指向读者。每幢楼共用一张图集。 */
function wingSigns(group,data,atlas){
 const signs=data.signs;
 if(!signs?.length)return;
 const {map,faces,atlasWidth,atlasHeight}=atlas||wingSignAtlas(signs);

 // 全楼两次绘制。背板实例化，正面按各自的图集坐标拼成一个网格。
 const backs=new THREE.InstancedMesh(new THREE.BoxGeometry(),
  new THREE.MeshLambertMaterial({color:0x46595a}),signs.length);
 const transform=new THREE.Object3D(),positions=[],uv=[],indices=[];
 signs.forEach(({x,y,z,angle=0},i)=>{
  const t=faces[i];
  transform.position.set(x+.015*Math.sin(angle),y,z+.015*Math.cos(angle));
  transform.rotation.y=angle;
  transform.scale.set(t.width,t.height,.03);
  transform.updateMatrix();backs.setMatrixAt(i,transform.matrix);
  for(const [u,r] of [[0,0],[1,0],[1,1],[0,1]]){
   const p=v(u-.5,r-.5,.54).applyMatrix4(transform.matrix);
   positions.push(p.x,p.y,p.z);
   uv.push((t.u+u*t.w)/atlasWidth,1-(t.v+(1-r)*t.h)/atlasHeight)
  }
  const n=i*4;
  indices.push(n,n+1,n+2,n,n+2,n+3)
 });
 const front=new THREE.BufferGeometry();
 front.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 front.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));front.setIndex(indices);
 const panels=new THREE.Mesh(front,new THREE.MeshBasicMaterial({
  map,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
 }));
 backs.name='导览牌背板';panels.name='导览牌正面';
 group.add(backs,panels)
}
