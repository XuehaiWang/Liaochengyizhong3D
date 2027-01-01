// 第三人称相机与按需装载。碰撞和落脚面与第一人称共用。
function followCamera(following,onFailure,cat,notify,impact){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let actor=null,loading=false,active=false,reach=0,extending=false,elapsed=0;
 let settling=false;
 const roll=landingRunout();
 function strike(){
  if(!roll.active&&actor&&active&&actor.strike?.()){settling=true;changed=true}
 }
 function relax(){roll.cancel();actor?.relax?.()}
 function tick(dt){
  if(!following()||document.hidden){roll.cancel();return}
  if(reduced.matches||cat||!active)roll.cancel();
  else if(roll.active)roll.tick(dt);
  else if(walkJump.landing&&actor){
   const g=actor.group;
   if(roll.begin(walkJump.landing,pos.x-g.position.x,pos.z-g.position.z,dt,-g.rotation.y))actor.relax()
  }
  if(!actor&&!loading){
   loading=true;notify(true);
   (cat?loadCampusCat():loadCampusPerson()).then(model=>{actor=model;changed=true}).catch(err=>{
    console.warn('角色模型加载失败',err);
    if(!following())return;
    onFailure();
    if(mode==='walk'){ui();toast('角色未能加载，已回到旁观视角。按 V 可重试')}
   }).finally(()=>{loading=false;notify(false)})
  }
  elapsed=Math.min(.1,elapsed+dt);
  if(actor&&(!active||(!reduced.matches&&elapsed>=1/24)||extending||settling))changed=true
 }
 function apply(){
  if(!actor)return;
  actor.group.visible=false;
  if(!following()){relax();active=false;elapsed=0;return}
  const ground=Zhu.floorY(),dt=elapsed,lift=walkJump.lift;
  actor.contact.position.y=.012-lift;
  actor.contact.scale.setScalar(1/(1+lift*.72));
  actor.contact.visible=lift<1.75;
  settling=actor.pose(pos,ground+lift,camYaw,dt,!active,reduced.matches,lift,walkJump.velocity,walkJump.jumps,Zhu.stepDelta,roll.phase,walkJump.landing,Zhu.bodySpace);
  if(actor.body){
   actor.contact.position.x=actor.body.position.x;
   actor.contact.position.z=actor.body.position.z
  }
  if(actor.pose.fits===false){reach=0;active=true;elapsed=0;return}
  if(actor.pose.contact)impact(-actor.group.rotation.y,0,actor.pose.contact,false);
  // 立即收近，缓慢拉远。极窄处退回原视点，防止镜头穿过角色和墙。
  const pitch=clamp(camPitch-(cat?.31:.24),-1.37,.81),dir=direction(camYaw,pitch);
  const length=cat?(Zhu.inView()?1.38:1.72):(Zhu.inView()?2.27:2.94);
  const target=cat?.66:1.11-(roll.active?.26*Math.sin(pi*roll.phase)**2:0);
  const limit=Zhu.cameraReach(-dir.x*length,-dir.z*length,target,-dir.y*length);
  reach=active?Math.min(limit,reach+dt*2.7):limit;
  extending=reach<limit;active=true;elapsed=0;
  const d=length*reach;
  if(d<=.58)return;
  const k=clamp((d-.58)/.46,0,1);
  let height=ground+Math.max(target-dir.y*d,.27);
  if(!cat&&Zhu.inView())height=Math.min(height,ground+3.02-lift);
  camera.position.set(pos.x-dir.x*d*k,mix(pos.y,height,k),pos.z-dir.z*d*k);
  if(!reduced.matches)camera.position.y-=k*Math.min(.31,lift*.16);
  camera.rotation.x=mix(camPitch,pitch,k);
  actor.group.visible=k>.5
 }
 return {tick,apply,strike,relax,roll}
}
