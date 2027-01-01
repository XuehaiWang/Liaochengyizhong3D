// 角色脚下的位置由原有步行系统管理，跟随镜头不改动碰撞、小地图或室内楼层。
function createWalkView(){
 const bar=$('#walkTools'),view=$('#perspective'),mouse=$('#mouseLook');
 const freeLook=()=>mode==='walk'||mode==='fly';
 let third=false;
 // 直接打开西门细节时保留原有近景，起步后恢复所选人称。
 let detail=false;
 const following=()=>mode==='walk'&&third&&!lens&&!detail;
 function frameDetail(value){detail=value}
 const cat=/(?:^|[?&])avatar=cat(?:&|$)/.test(globalThis.location?.search||'');
 let busy=false;
 const {tick,apply,strike,relax,roll}=followCamera(following,()=>{third=false},cat,value=>{
  busy=value;sync()
 });
 window.addEventListener('blur',relax);
 const capture=mouseCapture(freeLook,sync);
 const {canLock,locked,toggleMouse,enterFlight,release}=capture;
 function punch(){
  if(cat||!following())return false;
  strike();
  return true
 }
 function pointer(e){
  if(locked()&&e.pointerType==='mouse'&&e.button===0)punch();
  return capture.pointer(e)
 }
 function sync(){
  const {armed,pending}=capture;
  view.hidden=mode!=='walk';
  $('#strike').hidden=!coarse||cat||busy||!following();
  mouse.hidden=!canLock;
  bar.hidden=!freeLook()||(view.hidden&&mouse.hidden);
  document.body.classList.toggle('walking',!bar.hidden);
  if(bar.hidden){
   if(pending||locked())release();
   return
  }
  const on=following(),lock=locked();
  view.innerHTML=svg(on?(cat?'tabby':'walk'):'eye')+'<span>'+(on?(busy?'加载中':'第三人称'):'第一人称')+'</span><kbd aria-hidden="true">V</kbd>';
  view.setAttribute('aria-pressed',String(on));
  view.setAttribute('aria-busy',String(on&&busy));
  view.setAttribute('aria-label',on?'切换到第一人称（V）':'切换到第三人称（V）');
  mouse.innerHTML=svg(lock||armed?'mouse':'hand')+'<span>'+(lock?'已锁定':pending?'锁定中':armed?'点击锁定':'拖动转向')+'</span><kbd aria-hidden="true">F</kbd>';
  mouse.setAttribute('aria-pressed',String(lock));
  mouse.setAttribute('aria-label',lock?'释放鼠标，改为拖动转向（F）':'锁定鼠标，移动转向（F）')
 }
 function hint(){
  if(mode==='walk'&&(detail||lens&&!leavingShot))return coarse?'定点取景 / 推动摇杆开始步行':'定点取景 / WASD 移动 / 空格跳跃 / V 人称';
  if(coarse)return mode==='fly'?'摇杆飞行 / 滑动转向 / 右侧升降':'左侧摇杆 / 滑动转向 / 跳跃 · 可二段跳'+(following()&&!cat?' / 出拳':'');
  const turn=locked()?'移动鼠标转向 / Esc 释放':capture.armed?'点击画面锁定鼠标':'拖动转向';
  const controls=mode==='fly'?'Q 下降 / E 上升':'Shift 加速 / 空格跳跃 · 可二段跳 / V 人称';
  return 'WASD 移动 / '+turn+' / '+controls+(following()&&!cat?' / 左键或 J 出拳':'')+(canLock?' / F 鼠标':'')
 }
 function perspective(){
  if(mode!=='walk')return;
  relax();third=!following();
  lens=0;leavingShot=false;detail=false;
  ui()
 }
 view.onclick=perspective;
 mouse.onclick=toggleMouse;
 return {sync,hint,punch,frameDetail,get rolling(){return roll.active},get detail(){return detail},perspective,toggleMouse,enterFlight,pointer,release,tick,apply,following,freeLook}
}
