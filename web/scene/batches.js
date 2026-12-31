// 接触阴影及实例分块、装配。
const soft=graphic(128,128,(ctx,w,h)=>{
 const g=ctx.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(38,54,52,.49)');g.addColorStop(.44,'rgba(41,56,49,.27)');g.addColorStop(1,'rgba(53,64,62,0)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
});
const shadowMat=new T.MeshBasicMaterial({map:soft,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
function ao(x,z,w,d,y=.058){batch('plane',x,y,z,w,1,d,0xffffff,0,false,null,'soft')}
// 体量大的实例组分块，允许相机和水面反射分别剔除视锥之外的构件。
function* visibleBlocks(){
 for(const group of batches.values()){
  const {type,cast,provisional,kind,trans,col,surfaces}=group;
  if(trans.length<510||kind==='soft'){yield group;continue}
  let parts=new Map();
  for(let i=0;i<trans.length;i++){
   const e=trans[i].elements,key=Math.floor((e[12]+91)/92)+':'+Math.floor((e[14]+68)/86);
   let b=parts.get(key);
   if(!b)parts.set(key,b={type,cast,provisional,kind,trans:[],col:[],surfaces:[]});
   b.trans.push(trans[i]);b.col.push(col[i]);b.surfaces.push(surfaces[i])
  }
  yield* parts.values()
 }
}
function finishGeometry(){
 bakeContact();
 for(const {type,cast,kind,provisional:approx,trans,col,surfaces} of visibleBlocks()){
  const mesh=new T.InstancedMesh(geo[type],kind==='soft'?shadowMat:(type.startsWith('leaf')?leaves:matte),trans.length);
  tintable(mesh,approx&&kind!=='soft');
  if(kind!=='soft'&&!type.startsWith('leaf')){
   mesh.geometry=mesh.geometry.clone();
   mesh.geometry.setAttribute('surfaceId',new T.InstancedBufferAttribute(new Float32Array(surfaces),1));
   dressMaterial(mesh.material)
  }
  for(let i=0;i<trans.length;i++){mesh.setMatrixAt(i,trans[i]);mesh.setColorAt(i,tint.set(col[i]))}
  if(proxyMeshes[kind])proxyMeshes[kind].push(mesh);
  if(kind==='crown'||kind==='twigs'){
   seasons[kind].push(mesh);mesh.visible=kind==='crown'
  }
  if(type.startsWith('leaf'))enrichCanopy(mesh,type,kind,approx);
  mesh.castShadow=cast;mesh.receiveShadow=kind!=='soft';mesh.frustumCulled=true;scene.add(mesh)
 }
 batches.clear()
}
