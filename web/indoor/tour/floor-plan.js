// 室内楼层图交互。
function indoorFloorPlan(tour,inView,land){
 let mapPoint,drawnPlan,drawnFloor,drawnX,drawnZ,drawnYaw,drawnOpen,drawnFoot;
 let planSummary,planHint;
 // 临时提示借用平面图标题行，不把窄屏上的面板向下撑到摇杆上。
 let notice,timer;
 function indoorNotice(message=''){
  if(!notice)return;
  clearTimeout(timer);
  setIndoorHidden(planSummary,!!message);
  setIndoorText(notice,message);
  if(message)timer=setTimeout(indoorNotice,2400)
 }
 function switchFloor(i){
  if(!inView()||!tour.current.plan)return;
  const {nav,plan,ox,oz}=tour.current;
  const dest=floorDestination(plan,nav,i,pos.x-ox,pos.z-oz,tour.foot,tour.kit);
  if(!dest)return;
  if(dest.note){indoorNotice(dest.note);return}
  land(tour.current,i,dest.x,dest.z,dest.yaw??camYaw,dest.pitch??camPitch,tour.kit)
 }
 // 收起时预先准备本层尺寸，防止刚展开沿用浏览器的默认画布或上一栋楼的比例。
 function currentStair(){
  if(tour.current?.id!=='zhumeng'||!tour.current.plan)return null;
  return stairPosition(tour.current.plan,tour.current.nav,pos.x-tour.current.ox,pos.z-tour.current.oz,tour.foot)
 }
 function paintPlan(stair=currentStair()){
  if(!inView()||!tour.current.plan)return;
  const {plan,nav,ox,oz}=tour.current,i=stair?.i??nav.floor(tour.foot);
  const open=$('#floorPlan').open,newLayer=drawnPlan!==plan||drawnFloor!==i;
  if(!newLayer&&drawnOpen===open&&drawnX===pos.x&&drawnZ===pos.z&&drawnYaw===camYaw&&drawnFoot===tour.foot)return;
  const x=pos.x-ox,z=pos.z-oz,here=indoorPosition(plan,i,x,z,camYaw);
  if(stair){
   here.stair=stair;
   here.place+=' · '+stair.part
  }
  const status=here.place+' · '+here.facing;
  setIndoorText($('#planFloor'),(i+1)+'F 平面');
  setIndoorText(planSummary,stair?stair.guide:open?planHint:status);
  const canvas=$('#wingMap'),label='第 '+(i+1)+' 层示意图，'+status+'，金色圆点表示当前位置';
  if(canvas.getAttribute('aria-label')!==label)canvas.setAttribute('aria-label',label);
  if(open||newLayer)mapPoint=drawWingMap(canvas,plan,i,x,z,camYaw,here);
  drawnPlan=plan;drawnFloor=i;drawnX=pos.x;drawnZ=pos.z;drawnYaw=camYaw;drawnOpen=open;drawnFoot=tour.foot
 }
 function chooseZone(e){
  if(!inView()||!tour.current.plan)return;
  paintPlan();
  const rect=e.target.getBoundingClientRect(),i=drawnFloor;
  const r=playPoint(e,rect),[u,v]=mapPoint(r.x/r.width,r.y/r.height);
  const panel=$('#inside').getBoundingClientRect(),world=$('#world').getBoundingClientRect();
  const covered=sideways?Math.max(rect.bottom,panel.bottom)-world.top:Math.max(rect.right,panel.right)-world.left;
  const {x,z,yaw,pitch,note}=mapDestination(tour.current.plan,i,u,v,{width:ow,height:oh,covered,fov});
  if(x!=null)land(tour.current,i,x,z,yaw,pitch,tour.kit);
  if(note)indoorNotice(note)
 }
 function bindPlan(){
  planSummary=$('#planSummary');planHint=planSummary.textContent;notice=$('#planStatus');
  $('#floorPlan').open=!matchMedia('(max-height:580px),(max-width:640px)').matches;
  $('#floorPlan').ontoggle=()=>{paintPlan();changed=true};
  $('#wingMap').onclick=chooseZone;
  document.querySelectorAll('[data-floor]').forEach(el=>el.onclick=()=>switchFloor(Number(el.dataset.floor)));
 }
 return {indoorNotice,paintPlan,currentStair,bindPlan}
}
