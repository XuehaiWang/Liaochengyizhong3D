// 仅接收真实用户的锁定请求。失焦、退出或离开步行和飞行时释放鼠标。
function mouseCapture(freeLook,sync){
 const canLock=typeof canvas.requestPointerLock==='function'&&(!coarse||matchMedia('(any-pointer: fine)').matches);
 const locked=()=>document.pointerLockElement===canvas;
 let armed=canLock&&!coarse,pending=false,accept=false;
 function release(){
  armed=false;accept=false;
  if(locked())document.exitPointerLock();
  else if(freeLook())ui()
 }
 function rejected(){
  if(!pending)return;
  pending=false;
  const notify=accept&&freeLook();
  accept=false;
  if(freeLook())ui();
  if(notify)toast('鼠标未锁定，可以拖动画面转向，或按 F 重试')
 }
 function toggleMouse(){
  if(!freeLook()||!canLock)return;
  if(locked()||pending){release();return}
  closeMenus();activePointers.clear();canvas.focus({preventScroll:true});
  armed=false;pending=accept=true;sync();
  try{canvas.requestPointerLock()?.catch(rejected)}catch{rejected()}
 }
 // 仅在用户主动进入飞行时申请。保留已选的拖动方式，打开取景链接不锁鼠标。
 function enterFlight(e){
  if(armed&&e?.isTrusted&&(!e.pointerType||e.pointerType==='mouse'))toggleMouse()
 }
 function pointer(e){
  if(!freeLook())return false;
  if(locked()||pending)return true;
  if(!armed||e.pointerType!=='mouse'||e.button!==0)return false;
  toggleMouse();return true
 }
 document.addEventListener?.('pointerlockerror',rejected);
 document.addEventListener?.('pointerlockchange',()=>{
  pending=false;
  if(locked()&&(!accept||!freeLook()||document.hidden)){release();return}
  if(!locked()){armed=accept=false;stopInput()}
  if(freeLook())ui()
 });
 document.addEventListener?.('mousemove',e=>{
  if(locked()&&accept&&freeLook())tilt(-e.movementX,-e.movementY)
 });
 function suspend(){
  if(locked()||pending)release();
  stopInput()
 }
 window.addEventListener('blur',suspend);
 document.addEventListener?.('visibilitychange',()=>{if(document.hidden)suspend()});
 return {canLock,locked,toggleMouse,enterFlight,pointer,release,get armed(){return armed},get pending(){return pending}}
}
