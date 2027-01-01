// 角色脚下的位置由原有步行系统管理，跟随镜头不改动碰撞、小地图或室内楼层。
function createWalkView(){
 const bar=$('#walkTools'),view=$('#perspective'),mouse=$('#mouseLook');
 const freeLook=()=>mode==='walk'||mode==='fly';
 const labels=['第一人称','第三人称','旁观视角'];
 // 沿用 data-view 编号，切换顺序为旁观 → 第三人称 → 第一人称。
 const nextView=[2,0,1];
 let viewIndex=2;
 // 直接打开西门细节时保留原有近景，起步后恢复所选人称。
 let detail=false;
 const walking=()=>mode==='walk'&&!lens&&!detail;
 const following=()=>walking()&&viewIndex===1;
 const first=()=>walking()&&viewIndex===0;
 function frameDetail(value){detail=value}
 const cat=/(?:^|[?&])avatar=cat(?:&|$)/.test(globalThis.location?.search||'');
 let busy=false;
 const marks=wallImpacts();
 const follow=followCamera(following,()=>{viewIndex=2},cat,value=>{
  busy=value;sync()
 },marks.impact);
 const hands=firstPersonHands(marks.impact);
 function relax(){follow.relax();hands.reset()}
 function tick(dt){
  marks.tick();follow.tick(dt);
  if(first())hands.tick(dt);else hands.reset()
 }
 function drawHands(output){if(first())hands.draw(output)}
 window.addEventListener('blur',relax);
 const capture=mouseCapture(freeLook,sync);
 const {canLock,locked,toggleMouse,enterFlight,release}=capture;
 function punch(){
  if(first())return hands.strike();
  if(cat||!following())return false;
  follow.strike();
  return true
 }
 function pointer(e){
  if(locked()&&e.pointerType==='mouse'&&e.button===0)punch();
  return capture.pointer(e)
 }
 function sync(){
  const {armed,pending}=capture;
  view.hidden=mode!=='walk';
  $('#strike').hidden=!coarse||!(first()||following()&&!cat&&!busy);
  mouse.hidden=!canLock;
  bar.hidden=!freeLook()||(view.hidden&&mouse.hidden);
  document.body.classList.toggle('walking',!bar.hidden);
  if(bar.hidden){
   if(pending||locked())release();
   return
  }
  const on=following(),lock=locked(),index=walking()?viewIndex:2;
  const icon=['strike',cat?'tabby':'walk','eye'][index];
  view.innerHTML=svg(icon)+'<span>'+(on&&busy?'加载中':labels[index])+'</span><kbd aria-hidden="true">V</kbd>';
  view.setAttribute('data-view',String(index));
  view.setAttribute('aria-busy',String(on&&busy));
  view.setAttribute('aria-label',labels[index]+'，切换到'+labels[nextView[index]]+'（V）');
  mouse.innerHTML=svg(lock||armed?'mouse':'hand')+'<span>'+(lock?'已锁定':pending?'锁定中':armed?'点击锁定':'拖动转向')+'</span><kbd aria-hidden="true">F</kbd>';
  mouse.setAttribute('aria-pressed',String(lock));
  mouse.setAttribute('aria-label',lock?'释放鼠标，改为拖动转向（F）':'锁定鼠标，移动转向（F）')
 }
 function hint(){
  if(mode==='walk'&&(detail||lens&&!leavingShot))return coarse?'定点取景 / 推动摇杆开始步行':'定点取景 / WASD 移动 / 空格跳跃 / V 人称';
  if(coarse)return mode==='fly'?'摇杆飞行 / 滑动转向 / 右侧升降':'左侧摇杆 / 滑动转向 / 跳跃 · 可二段跳'+(first()||following()&&!cat?' / 出拳':'');
  const turn=locked()?'移动鼠标转向 / Esc 释放':capture.armed?'点击画面锁定鼠标':'拖动转向';
  const controls=mode==='fly'?'Q 下降 / E 上升':'Shift 加速 / 空格跳跃 · 可二段跳 / V 人称';
  return 'WASD 移动 / '+turn+' / '+controls+(first()||following()&&!cat?' / 左键或 J 出拳':'')+(canLock?' / F 鼠标':'')
 }
 function perspective(){
  if(mode!=='walk')return;
  relax();viewIndex=nextView[walking()?viewIndex:2];
  lens=0;leavingShot=false;detail=false;
  ui()
 }
 view.onclick=perspective;
 mouse.onclick=toggleMouse;
 return {sync,hint,punch,frameDetail,get rolling(){return follow.roll.active},get detail(){return detail},perspective,toggleMouse,enterFlight,pointer,release,tick,apply:follow.apply,drawHands,first,following,freeLook}
}
