/* 三座教学楼共享相机、输入、楼层选择及碰撞。校方考场图只给出相对位置。 */
const Zhu=(()=>{
 const {names,routes,classrooms,roomName}=indoorTourRoutes();
 const buildings={},failed=new Set();
 const tour={current:null,foot:0,surface:null,kit:false,lecture:false,seat:null};
 let pending,entry;
 const inView=()=>mode==='walk'&&!!tour.current&&tour.foot>.04;
 const planControls=indoorFloorPlan(tour,inView,land);
 const {indoorNotice,paintPlan}=planControls;
 function reset(){
  walkJump.reset();
  indoorNotice();
  tour.current=null;tour.foot=0;tour.surface=null;tour.kit=false;tour.lecture=false;tour.seat=null;pending=null
 }
 function setKit(value){
  if(!tour.current)return;
  const {nav,ox,oz,plan}=tour.current,x=pos.x-ox,z=pos.z-oz;
  indoorNotice();
  if(value&&nav.height(x,z,tour.foot,true)===-1){
   const dest=plan&&classroomClearance(plan,nav,x,z,tour.foot);
   if(!dest){indoorNotice('请到过道再开启陈设');return}
   stopInput();
   pos.x=ox+dest.x;pos.z=oz+dest.z;
   indoorNotice('已移至空位并开启陈设')
  }
  if(!value&&selected===deskLens){selected=-1;lens=0;tour.seat=null;ui()}
  tour.kit=value;changed=true
 }
 function land(b,i,x,z,yaw,pitch,fit,seated=null){
  const h=b.nav.floors[i];
  if(b.nav.height(x,z,h,fit)!==h){toast('这里暂时无法落脚');return}
  indoorNotice();
  walkJump.reset();
  pending=null;switchList(false);stopInput();closeMenus();animated=null;
  tour.seat=seated;lens=seated?1:0;leavingShot=false;selected=seated?deskLens:-1;study=null;atHome=false;mode='walk';
  tour.current=b;tour.foot=h;tour.surface=null;tour.kit=fit;
  pos.set(b.ox+x,h+1.64,b.oz+z);
  camPitch=pitch;camYaw=yaw;ui();paintPlan()
 }
 function showClassroom(b,i,x,z,seated){
  const room=b.plan&&indoorZoneAt(b.plan,i,x,z);
  if(room?.kind!=='room'){toast('这间教室的位置还需核对');return}
  const view=classroomView(room,seated);
  land(b,i,view.x,view.z,view.yaw,view.pitch,true,view.seat)
 }
 const atDesk=()=>selected===deskLens&&lens>0&&!leavingShot;
 function go(key){
  if(key==='east'){
   jump(key,true);
   if(!$('#radar').classList.contains('mini'))$('#minimap').click();
   return true
  }
  if(!Object.hasOwn(routes,key))return false;
  const [id,i,x,z,tx,tz,pitch,fit=false]=routes[key],b=buildings[id];
  if(b&&(Object.hasOwn(classrooms,key)||key==='openclass'||key==='desk')){
   tour.lecture=key==='openclass';
   showClassroom(b,i,x,z,key==='desk')
  }else if(b){
   land(b,i,x,z,Math.atan2(tx-x,z-tz),pitch,fit)
  }
  else if(failed.has(id))toast(names[id]+'暂时无法加载');
  else{pending=key;closeMenus();toast('正在加载'+names[id])}
  return true
 }
 function step(x,z){
  const before=inView();
  if(!moveIndoors(tour,buildings,x,z))return;
  if(before!==inView()){indoorNotice();ui()}
  return true
 }
 function cameraReach(dx,dz,base,rise){return indoorCameraReach(tour,dx,dz,base,rise)}
 function ceilingY(){
  if(tour.current)return Math.min(tour.foot+2.72,entryBeamY(tour.current,pos.x,pos.z,tour.foot));
  // 原地起跳时也要响应简模撤下，避免沿用上次走动时已经消失的梁板。
  if(tour.surface?.revision===collisionRevision)return tour.surface.ceiling;
  return campusClearance(pos.x,pos.z,floorY())?.ceiling??Infinity
 }
 // 只读采样，不移动玩家，也不触发离台或切换楼层。
 function stepDelta(dx,dz){
  const {current:b,foot,kit}=tour,x=pos.x+dx,z=pos.z+dz;
  const target=b?b.nav.height(x-b.ox,z-b.oz,foot,kit):cornerStepHeight(x,z);
  const origin=b?foot:cornerStepHeight(pos.x,pos.z);
  return target!=null&&(!b||target>=0)&&Math.abs(target-origin)<=.26?target-origin:0
 }
 function bodySpace(x,z,feet,emit){
  const b=tour.current;
  if(b)b.nav.bodySpace(x-b.ox,z-b.oz,tour.foot,tour.kit,emit,feet-tour.foot);
  else campusClearance.bodySpace(x,z,feet,emit)
 }
 function floorY(){return indoorFloorY(tour)}
 function update(){
  const active=inView(),room=active?tour.current.model.roomAt(pos):null;
  for(const b of Object.values(buildings))b.model.update(pos,active&&b===tour.current,tour.kit,tour.foot,active?camera:null,room,tour.lecture);
  entry=!active&&mode==='walk'?nearestIndoorEntrance(buildings):null;
  showIndoorStatus(tour,active,entry,names,roomName,planControls,atDesk())
 }
 function init(){
  $('#entry').onclick=()=>enterIndoorBuilding(entry,go);
  $('#kit').onclick=()=>setKit(!tour.kit);
  $('#seat').onclick=()=>{
   if(!inView()||!tour.kit)return;
   const {nav,ox,oz}=tour.current;
   showClassroom(tour.current,nav.floor(tour.foot),pos.x-ox,pos.z-oz,!atDesk())
  };
  $('#daily').onclick=()=>{tour.lecture=false;changed=true};
  $('#lecture').onclick=()=>{tour.lecture=true;changed=true};
  $('#exitBuilding').onclick=()=>{
   const key={zhumeng:'east',zhuimeng:'chase',yuanmeng:'yuan'}[tour.current.id];
   jump(key,true);history.replaceState(null,'','#'+key)
  };
  planControls.bindPlan();
  document.querySelectorAll('[data-room]').forEach(el=>el.onclick=()=>{
   const key=el.dataset.room;go(key);
   if(location.hash!=='#'+key)history.replaceState(null,'','#'+key)
  });
  return Promise.all(Object.keys(names).map(async id=>{
   try{
    const model=await loadBuilding(id),{x:ox,z:oz}=model.group.position;
    const nav=model.nav;
    const plan=typeof indoorPlan==='function'?indoorPlan(model.data):null;
    buildings[id]={id,model,nav,ox,oz,plan};changed=true;
    if(routes[pending]?.[0]===id){$('#toast').hidden=true;go(pending)}
   }catch(err){
    console.error(names[id]+'未加载',err);failed.add(id);
    document.querySelector('[data-building="'+id+'"]').hidden=true;
    toast(names[id]+'加载失败，保留室外简模')
   }
  }))
 }
 return {init,reset,inView,go,step,update,cameraReach,floorY,ceilingY,stepDelta,bodySpace,get ready(){return Object.keys(buildings).length===3},get height(){return tour.foot},get kit(){return tour.kit},get seat(){return tour.seat}}
})();

campusRegions.register('teaching',{init:Zhu.init,update:Zhu.update});
