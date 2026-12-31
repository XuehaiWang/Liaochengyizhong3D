/* 西门沿用教学楼的 GLB 和离线包入口。Blender 已导出校园世界坐标，
   此处保留各节点的局部变换，按图元绑定内嵌的颜色、法线和金属粗糙度贴图。 */
const gateSurfaces=new WeakMap();
async function loadWestGate(model=loadModelData('westgate'),progress,parent=null){
 const {data,buffer,g,bin,attr}=await model;
 if(parent&&(data.base!==parent.userData.manifest.sha256||data.sha256!==parent.userData.manifest.detail))
  throw Error('西门细节与主包版本不同');
 if(data.bytes!==buffer.byteLength)throw Error('请同步更新西门模型和清单');
 const anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const maps=new Map();
 let texturesReady=0;
 function texture(slot,color=false){
  if(!slot)return null;
  const item=g.textures[slot.index];
  const source=item.extensions?.EXT_texture_webp?.source??item.source;
  const key=source+':'+color;
  if(maps.has(key))return maps.get(key);
  const image=g.images[source],view=g.bufferViews[image.bufferView];
  if(!view||view.buffer!==0||slot.texCoord)throw Error('西门仅支持 GLB 内嵌贴图和首套 UV');
  const bytes=new Uint8Array(buffer,bin+(view.byteOffset||0),view.byteLength);
  const url=URL.createObjectURL(new Blob([bytes],{type:image.mimeType}));
  const ready=new T.TextureLoader().loadAsync(url).then(map=>{
   map.flipY=false;
   map.wrapS=map.wrapT=T.RepeatWrapping;
   map.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;
   map.anisotropy=anisotropy;
   progress?.('texture',++texturesReady,maps.size);
   return map
  }).finally(()=>URL.revokeObjectURL(url));
  maps.set(key,ready);
  return ready
 }
 const materials=parent?gateSurfaces.get(parent):new Map();
 async function material(index,a){
  const def=g.materials[index],p=def.pbrMetallicRoughness;
  const rgba=p.baseColorFactor||[1,1,1,1];
  const pane=def.name==='guardWest'||def.name==='guardSouth';
  const transparent=pane||def.alphaMode==='BLEND';
  const [map,normalMap,orm]=await Promise.all([
   texture(p.baseColorTexture,true),texture(def.normalTexture),texture(p.metallicRoughnessTexture)
  ]);
  const strength=def.normalTexture?.scale??1;
  const m=new T.MeshStandardMaterial({
   name:def.name,color:new T.Color().fromArray(rgba),map,vertexColors:a.COLOR_0!=null,
   normalMap,normalScale:new T.Vector2(strength,a.TANGENT==null?-strength:strength),
   roughness:p.roughnessFactor??1,roughnessMap:orm,metalness:p.metallicFactor??1,metalnessMap:orm,
   transparent,opacity:rgba[3],depthWrite:!transparent,
   side:def.doubleSided&&!pane?T.DoubleSide:T.FrontSide
  });
  // 玻璃有厚度，只绘制迎向相机的一面。正看能透进值班室，掠视时天光变强。
  const exposure=westGateExposure(def.name);
  if(exposure)m.defines.GATE_EXPOSED=1;
  if(pane)m.defines.GATE_PANE=1;
  if(def.name==='schoolGold'||def.name==='schoolBronze')m.defines.GATE_NAME=1;
  if(def.name==='schoolGold')m.defines.GATE_GOLD=1;
  m.onBeforeCompile=westGateFinish;
  return m
 }
 const fields={POSITION:'position',NORMAL:'normal',TANGENT:'tangent',TEXCOORD_0:'uv',COLOR_0:'color'};
 const meshes=await Promise.all(g.meshes.map(async mesh=>{
  const pieces=await Promise.all(mesh.primitives.map(async p=>{
   const a=p.attributes,geometry=new T.BufferGeometry();
   if((p.mode??4)!==4||a.POSITION==null||a.NORMAL==null)throw Error('西门构件格式错误 '+mesh.name);
   for(const [key,name] of Object.entries(fields))if(a[key]!=null)geometry.setAttribute(name,attr(a[key]));
   if(p.indices!=null)geometry.setIndex(attr(p.indices));
   const key=[p.material,a.COLOR_0!=null,a.TANGENT!=null].join('/');
   if(!materials.has(key)){
    if(parent)throw Error('西门细节材质不匹配');
    materials.set(key,material(p.material,a))
   }
   const m=await materials.get(key);
   const part=new T.Mesh(geometry,m);
   part.name=mesh.name;
   part.castShadow=!m.transparent;
   part.receiveShadow=true;
   return part
  }));
  return pieces.length===1?pieces[0]:new T.Group().add(...pieces)
 }));
 function node(index){
  const n=g.nodes[index],obj=n.mesh==null?new T.Group():meshes[n.mesh].clone();
  obj.name=n.name||obj.name;
  if(n.matrix)obj.applyMatrix4(new T.Matrix4().fromArray(n.matrix));
  else{
   if(n.translation)obj.position.fromArray(n.translation);
   if(n.rotation)obj.quaternion.fromArray(n.rotation);
   if(n.scale)obj.scale.fromArray(n.scale)
  }
  for(const child of n.children||[])obj.add(node(child));
  return obj
 }
 const group=new T.Group();
 group.name=parent?'westdetail':'westgate';
 group.userData.manifest=data;
 for(const i of g.scenes[g.scene??0].nodes)group.add(node(i));
 if(parent)return group;
 if(data.detail)gateSurfaces.set(group,materials);
 progress?.('compile');
 await modelPrep.warm(group,!!progress);
 if(progress)await modelPrep.background;
 if(data.detail&&progress&&needsGateRelief(pos)){
  progress('detail');
  await attachGateRelief(group,true)
 }
 scene.add(group);
 renderer.shadowMap.needsUpdate=true;
 return group
}
