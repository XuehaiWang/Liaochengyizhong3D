// 花带远近景切换。
function addGroundcoverPatches(blades,petals,cluster){
 // 以成片花带为单位切换细节。远处每株只画三片叶和一朵简化的花。
 // 两级共用位置、朝向和颜色。分组中心取自种植范围，近处至少保留 9 米的细节。
 const patches=new Map();
 function collect(data,key){
  for(const p of data){
   const [x,,z]=p;
   const sector=x< -90?'bank'+Math.floor(z/60):z>100?(x< -20?'pool':'south'):x< -14?'west':z>55?'east':z<29?'north':'middle';
   if(!patches.has(sector))patches.set(sector,{green:[],pink:[],box:new T.Box3()});
   const patch=patches.get(sector);
   patch[key].push(p);patch.box.expandByPoint(v(x,0,z))
  }
 }
 collect(blades,'green');collect(petals,'pink');
 for(const [key,{green,pink,box}] of patches){
  const lod=new T.LOD(),near=new T.Group(),far=new T.Group();
  lod.name='planting-'+key;
  box.getCenter(lod.position);
  near.position.copy(lod.position).negate();far.position.copy(near.position);
  const close=box.getSize(v()).length()/2+9;
  const leaves=cluster(near,green,'leaves');
  cluster(far,green,'sprigs',leaves);
  if(pink.length){
   const flowers=cluster(near,pink,'blossoms');
   cluster(near,pink,'stems',flowers);
   cluster(far,pink,'buds',flowers)
  }
  if(key.startsWith('bank'))for(const m of [...near.children,...far.children])tintable(m,true);
  lod.addLevel(near,0);lod.addLevel(far,close,.035);
  lod.addLevel(new T.Group(),close+68,.04);
  scene.add(lod)
 }
}
