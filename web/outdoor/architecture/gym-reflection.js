// 体育馆西窗和北窗共用单张反射图。只渲染相机能看到的最近一面，远景沿用天空近似。
const gymViews=[];
let gymTarget;
function registerGymGlass(x,z,dir,width){
 const n=v(Math.sin(dir),0,Math.cos(dir));
 const center=v(x,7.65,z).addScaledVector(n,.33);
 const geometry=new T.PlaneGeometry(width,14.65).rotateY(dir).translate(...center.toArray());
 geometry.computeBoundingBox();
 gymViews.push({surface:{geometry},bounds:geometry.boundingBox,normal:n,
  plane:new T.Plane().setFromNormalAndCoplanarPoint(n,center),
  clipped:[],shine:{projection:gymUniforms.gymProjection}})
}
function reflectGym(){
 if(study||seasonLight===2)return;
 const forward=waterFrustum.setFromProjectionMatrix(waterMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 let range=57,wall=null;
 for(const item of gymViews){
  const d=item.bounds.distanceToPoint(camera.position);
  if(d<range&&item.plane.distanceToPoint(camera.position)>.06&&forward.intersectsBox(item.bounds)&&clipWater(item,forward)){
   range=d;wall=item
  }
 }
 if(!wall)return;
 if(!gymTarget){
  const w=matchMedia('(pointer:coarse)').matches?448:960;
  gymTarget=new T.WebGLRenderTarget(w,Math.round(w*.72),{minFilter:T.LinearFilter,magFilter:T.LinearFilter})
 }
 const m=mirrorView,n=wall.normal;
 m.copy(camera,false);
 m.position.addScaledVector(n,-2*wall.plane.distanceToPoint(camera.position));
 m.up.set(0,1,0);
 m.lookAt(camera.getWorldDirection(v()).reflect(n).add(m.position));
 m.updateMatrixWorld();
 const clip=wall.plane.clone();
 clip.constant-=.029;
 setReflectionClip(m,clip);
 gymUniforms.gymProjection.value.multiplyMatrices(m.projectionMatrix,m.matrixWorldInverse);
 if(!cropReflection(wall,m,gymTarget))return;
 try{
  renderer.setRenderTarget(gymTarget);
  renderer.render(scene,m)
 }finally{
  renderer.setRenderTarget(null)
 }
 gymUniforms.gymImage.value=gymTarget.texture;
 gymUniforms.gymFacing.value.copy(n).multiplyScalar(1-T.MathUtils.smoothstep(range,31,57))
}
