// 镜面作为近裁剪面，剔除反射相机与镜面之间的物体。水面和竖直窗玻璃共用。
function setReflectionClip(m,plane){
 const clip=plane.applyMatrix4(m.matrixWorldInverse);
 const c=new T.Vector4(...clip.normal.toArray(),clip.constant),P=m.projectionMatrix.elements;
 const q=new T.Vector4((Math.sign(c.x)+P[8])/P[0],(Math.sign(c.y)+P[9])/P[5],-1,(1+P[10])/P[14]);
 c.multiplyScalar(2/c.dot(q));
 P[2]=c.x;P[6]=c.y;P[10]=c.z+1;P[14]=c.w;
}
// 水面倒影的更新与绘制。
function reflectWater(){
 for(const a of wetAreas)a.shine.nearby.value=0;
 if(seasonLight===2||!modelPrep.mirrors)return;
 const forward=waterFrustum.setFromProjectionMatrix(waterMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 let nearest=null,range=76;
 for(const a of wetAreas){
  const d=a.bounds.distanceToPoint(camera.position);
  if(d>=range||camera.position.y<=a.y+.14||!forward.intersectsBox(a.bounds))continue;
  if(clipWater(a,forward)){nearest=a;range=d}
 }
 if(!nearest)return;

 if(!reflecting){
  const px=matchMedia('(pointer:coarse)').matches?384:768;
  reflecting=new T.WebGLRenderTarget(px,Math.round(px*.71),{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
 }
 const {shine,y}=nearest,m=mirrorView;
 m.copy(camera,false);m.position.y=2*y-camera.position.y;
 let dir=camera.getWorldDirection(v());dir.y*=-1;
 m.up.set(0,-1,0);m.lookAt(dir.add(m.position));m.updateMatrixWorld();
 setReflectionClip(m,new T.Plane(v(0,1,0),-y+.013));
 shine.projection.value.multiplyMatrices(m.projectionMatrix,m.matrixWorldInverse);
 if(!cropReflection(nearest,m,reflecting))return;
 for(let a of wetAreas)a.surface.visible=false;
 try{
  renderer.setRenderTarget(reflecting);
  renderer.render(scene,m)
 }finally{
  renderer.setRenderTarget(null);
  for(const a of wetAreas)a.surface.visible=true
 }
 shine.reflected.value=reflecting.texture;shine.nearby.value=1.-T.MathUtils.smoothstep(range,42,76)
}

campusRegions.register('water',{reflect:reflectWater});
