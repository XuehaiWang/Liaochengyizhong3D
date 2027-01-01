// 装配重复构件与家具实例。
async function mountIndoorInstances(group,data,g,attr,material,furniture,lights){
 const appearances=g.meshes.map(()=>[]);
 for(const node of g.nodes){
  if(node.mesh==null)continue;
  if(node.children||node.matrix)throw Error('需导出使用平移、旋转和缩放的平级节点');
  appearances[node.mesh].push(node)
 }
 const marker=new T.Object3D();
 for(const [i,{name,primitives}] of g.meshes.entries()){
  await modelPrep.pause();
  const [part,finish]=name.split('.'),item=primitives[0],a=item.attributes;
  if(primitives.length!==1||!data.parts[part]||a.COLOR_0==null)throw Error('请同步构建模型和清单 '+name);
  let geo=new T.BufferGeometry().setIndex(attr(item.indices));
  geo.setAttribute('position',attr(a.POSITION));geo.setAttribute('normal',attr(a.NORMAL));geo.setAttribute('color',attr(a.COLOR_0));
  if(a.TEXCOORD_0!=null)geo.setAttribute('uv',attr(a.TEXCOORD_0));
  const mounted=part==='clock'||part==='speaker';
  if(part==='desks'||mounted)geo=shareDeskGeometry(geo);
  const kit=mounted||['desks','men','women','basin'].includes(part),all=appearances[i];
  const m=new T.InstancedMesh(geo,material(finish,part),all.length);
  m.name=name;
  m.castShadow=!kit&&finish!=='glass'&&finish!=='light'&&!part.startsWith('stairs');
  m.receiveShadow=finish!=='light';
  const slots=[];
  for(const [j,node] of all.entries()){
   marker.position.fromArray(node.translation||[0,0,0]);
   marker.quaternion.fromArray(node.rotation||[0,0,0,1]);
   marker.scale.fromArray(node.scale||[1,1,1]);
   marker.updateMatrix();m.setMatrixAt(j,marker.matrix);
   if(kit){
    // 墙上挂件的原点是安装轴，先取墙内侧一点定位所属教室。
    const point=(mounted?v(1,1.6,0):v(part==='desks'?5:2.5,1.6,4)).applyMatrix4(marker.matrix);
    if(part==='basin'){
     // 四只台盆和台面使用同一个显隐距离，防止从走廊看到没有盆的留孔。
     const anchor=marker.position;
     const wash=data.parts.wash.at.find(([x,h,z,s])=>Math.abs(x-anchor.x)<.001&&
      Math.abs(h-anchor.y)<.001&&(anchor.z-z)*s>0&&(anchor.z-z)*s<8);
     if(!wash)throw Error('洗手盆缺少对应的盥洗区');
     point.z=wash[2]+4*wash[3]
    }
    slots.push({point,matrix:marker.matrix.clone(),part})
   }
  }
  if(kit){furniture.push([m,slots]);m.frustumCulled=false;m.visible=false}
  if(finish==='light'){m.renderOrder=-1;lights.push(m)}
  group.add(m)
 }
}
