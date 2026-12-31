// 第三人称相机和猫的按需装载。镜头受墙体限制，脚下碰撞沿用主相机。
function catCamera(following,onFailure){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let cat=null,loading=false,active=false,reach=0,extending=false,elapsed=0;
 let settling=false;
 function tick(dt){
  if(!following()||document.hidden)return;
  if(!cat&&!loading){
   loading=true;
   loadCampusCat().then(model=>{cat=model;changed=true}).catch(err=>{
    console.warn('猫模型加载失败',err);
    onFailure();
    if(mode==='walk'){ui();toast('猫模型未能加载，已切换到第一人称。按 V 可重试')}
   }).finally(()=>{loading=false})
  }
  elapsed=Math.min(.1,elapsed+dt);
  if(cat&&(!active||(!reduced.matches&&elapsed>=1/24)||extending||settling))changed=true
 }
 function apply(){
  if(!cat)return;
  cat.group.visible=false;
  if(!following()){active=false;elapsed=0;return}
  const ground=Zhu.floorY(),dt=elapsed;
  settling=cat.pose(pos,ground,camYaw,dt,!active,reduced.matches);
  // 立即收近，缓慢拉远。极窄处退回原视点，防止镜头穿过角色和墙。
  const pitch=clamp(camPitch-.31,-1.37,.81),dir=direction(camYaw,pitch);
  const length=Zhu.inView()?1.38:1.72;
  const limit=Zhu.cameraReach(-dir.x*length,-dir.z*length);
  reach=active?Math.min(limit,reach+dt*2.7):limit;
  extending=reach<limit;active=true;elapsed=0;
  const d=length*reach;
  if(d<=.58)return;
  const k=clamp((d-.58)/.46,0,1);
  const height=ground+Math.max(.66-dir.y*d,.27);
  camera.position.set(pos.x-dir.x*d*k,mix(pos.y,height,k),pos.z-dir.z*d*k);
  camera.rotation.x=mix(camPitch,pitch,k);
  cat.group.visible=k>.5
 }
 return {tick,apply}
}
