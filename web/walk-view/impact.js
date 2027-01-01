// 一拳只在伸展顶点检测一次。先查身体附近的实体，再沿出拳方向找实际可见的墙面。
function punchSurface(world,origin,aim,reach){
 const ray=new T.Raycaster(origin,aim,.025,reach);
 const candidates=[],sphere=new T.Sphere(),end=ray.ray.at(reach,new T.Vector3());
 const path=new T.Box3().setFromPoints([origin,end]),box=new T.Box3();
 world.traverseVisible(m=>{
  if(!m.isMesh||m.isSkinnedMesh||m.userData.strikeMark||m.material.visible===false)return;
  if(m.material.isShaderMaterial||m.material.alphaTest>0||m.material.opacity<.25)return;
  const g=m.isInstancedMesh?m:m.geometry;
  if(!g.boundingSphere)g.computeBoundingSphere();
  sphere.copy(g.boundingSphere).applyMatrix4(m.matrixWorld);
  if(!path.intersectsSphere(sphere))return;
  if(!g.boundingBox)g.computeBoundingBox();
  if(path.intersectsBox(box.copy(g.boundingBox).applyMatrix4(m.matrixWorld)))candidates.push(m)
 });
 const hit=ray.intersectObjects(candidates,false)[0];
 if(!hit?.face)return;
 const mesh=hit.object,matrix=mesh.matrixWorld.clone();
 if(hit.instanceId!=null){
  const local=new T.Matrix4();mesh.getMatrixAt(hit.instanceId,local);matrix.multiply(local)
 }
 const normal=hit.face.normal.clone().applyNormalMatrix(new T.Matrix3().getNormalMatrix(matrix));
 if(normal.dot(aim)>0)normal.negate();
 if(Math.abs(normal.y)>.28||normal.dot(aim)>-.38)return;
 return {mesh,matrix,normal,point:hit.point}
}

// 用命中表面的三角形投影裂痕。门洞、窗边和拐角之外没有三角形，不会凭空多出半张贴纸。
function punchPatch({mesh,matrix,point,normal},width,angle){
 const g=mesh.geometry,p=g.attributes.position,idx=g.index;
 const axis=new T.Vector3(0,1,0).cross(normal).normalize().applyAxisAngle(normal,angle);
 const up=normal.clone().cross(axis),r=width*.5,positions=[],uv=[];
 const q=[new T.Vector3(),new T.Vector3(),new T.Vector3()];
 const limit=idx?idx.count:p.count;
 const localPoint=point.clone().applyMatrix4(matrix.clone().invert());
 const scale=new T.Vector3().setFromMatrixScale(matrix);
 const radius=r/Math.min(scale.x,scale.y,scale.z);
 for(let i=0;i<limit;i+=3){
  for(let j=0;j<3;j++)q[j].fromBufferAttribute(p,idx?idx.getX(i+j):i+j);
  const [a,b,c]=q;
  if(Math.min(a.x,b.x,c.x)>localPoint.x+radius||Math.max(a.x,b.x,c.x)<localPoint.x-radius||
     Math.min(a.y,b.y,c.y)>localPoint.y+radius||Math.max(a.y,b.y,c.y)<localPoint.y-radius||
     Math.min(a.z,b.z,c.z)>localPoint.z+radius||Math.max(a.z,b.z,c.z)<localPoint.z-radius)continue;
  for(const v of q)v.applyMatrix4(matrix).sub(point);
  if(q.some(v=>Math.abs(v.dot(normal))>.006))continue;
  for(const v of q){
   positions.push(v.x,v.y,v.z);
   uv.push(.5+v.dot(axis)/width,.5+v.dot(up)/width)
  }
 }
 if(!positions.length)return;
 const patch=new T.BufferGeometry();
 patch.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 patch.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 return patch
}

// 单独的随机序列不改变校园种植、做旧等基于种子的场景布局。
function punchTexture(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=384;
 const ctx=canvas.getContext('2d');
 ctx.translate(192,192);ctx.lineCap=ctx.lineJoin='round';
 const shade=ctx.createRadialGradient(0,0,2,0,0,66);
 shade.addColorStop(0,'#281e17ad');shade.addColorStop(.5,'#573e2629');shade.addColorStop(1,'#5f493400');
 ctx.fillStyle=shade;ctx.fillRect(-70,-70,140,140);
 const rand=Math.random;
 function crack(x,y,angle,length,width,fork){
  const n=Math.ceil(length/8);
  for(let i=0;i<n;i++){
   const theta=angle+(rand()-.5)*1.24,step=length/n;
   const X=x+step*Math.cos(theta),Y=y+step*Math.sin(theta),w=width*(1-i/n)+.5;
   ctx.beginPath();ctx.moveTo(x+1,y+1);ctx.lineTo(X+1,Y+1);
   ctx.strokeStyle='#f8e6cc96';ctx.lineWidth=w+1;ctx.stroke();
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.lineWidth=w;ctx.strokeStyle='#211d1acc';ctx.stroke();
   if(fork&&i>1&&i<n*.74&&rand()<.21)crack(X,Y,angle+(rand()<.5?-1:1)*(.55+rand()*.62),length*.3,w*.55,false);
   x=X;y=Y
  }
 }
 for(let i=0;i<7;i++)crack(0,0,(i+rand()*.55)*tau/7,68+rand()*95,2.7+rand()*2,true);
 for(let i=0;i<38;i++){
  const a=rand()*tau,d=rand()**2*59,r=1+rand()*6;
  ctx.save();ctx.rotate(a);ctx.translate(d,0);
  ctx.fillStyle=i%4?'#32271bd6':'#fff4daae';
  ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(1.1*r,r*.58);ctx.lineTo(-r,r);ctx.closePath();ctx.fill();ctx.restore()
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 return map
}

function wallImpacts(){
 const marks=[],textures=[];
 const remove=()=>{
  const {mesh}=marks.shift();
  mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();changed=true
 };
 function impact(yaw,pitch,side,first){
  const feet=walkJump.feet,reach=.81;
  let near=false;
  Zhu.bodySpace(pos.x,pos.z,feet,(dx,dz,r=0,low=-Infinity,high=Infinity)=>{
   if(high>.85&&low<1.8&&Math.hypot(dx,dz)-r<reach+.08)near=true
  });
  if(!near)return;
  const offset=side*(first?.023:.095);
  const origin=new T.Vector3(pos.x+offset*Math.cos(yaw),feet+(first?1.65:1.36),pos.z+offset*Math.sin(yaw));
  const surface=punchSurface(scene,origin,direction(yaw,pitch),reach);
  if(!surface)return;
  const geometry=punchPatch(surface,.265+Math.random()*.058,Math.random()*tau);
  if(!geometry)return;
  if(marks.length===10)remove();
  if(textures.length<3)textures.push(punchTexture());
  const map=textures[Math.floor(Math.random()*textures.length)];
  const material=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide,
   polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,alphaTest:.012});
  material.forceSinglePass=true;
  const mesh=new T.Mesh(geometry,material);
  mesh.position.copy(surface.point).addScaledVector(surface.normal,.001);
  mesh.name='wall.impact';mesh.userData.strikeMark=true;mesh.renderOrder=3;
  scene.add(mesh);marks.push({mesh,owner:surface.mesh,start:performance.now()});changed=true
 }
 function tick(){
  if(!marks.length)return;
  const now=performance.now();
  while(marks.length&&now-marks[0].start>=3400)remove();
  for(const {mesh,start,owner} of marks){
   let node=owner;
   while(node&&node!==scene&&node.visible)node=node.parent;
   const alpha=clamp((3400-now+start)/900,0,1);
   if(mesh.visible!==(node===scene)||mesh.material.opacity!==alpha)changed=true;
   mesh.visible=node===scene;mesh.material.opacity=alpha
  }
 }
 return {tick,impact}
}
