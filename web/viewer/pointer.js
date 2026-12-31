// 鼠标、滚轮与多指手势。
let lastTap=0,lastXY=[-100,-100],touchMoved=false;
function gesture(){
 let [a,b]=activePointers.values();
 return [(a.x+b.x)/2,(a.y+b.y)/2,Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))]
}
canvas.onpointerdown=e=>{
 closeMenus();canvas.focus({preventScroll:true});animated=null;
 if(walkView.pointer(e))return;
 canvas.setPointerCapture(e.pointerId);touchMoved=!!activePointers.size;
 activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,pan:e.button===2||e.button===1||e.shiftKey})
};
canvas.onpointermove=e=>{
 let p=activePointers.get(e.pointerId);if(!p)return;
 let dx=e.clientX-p.x,dy=e.clientY-p.y;
 let before=activePointers.size===2?gesture():null;
 p.x=e.clientX;p.y=e.clientY;
 if(Math.hypot(p.x-p.startX,p.y-p.startY)>4)touchMoved=true;
 if(!touchMoved)return;
 if(before){
  let [x,y,d]=gesture();const rect=canvas.getBoundingClientRect();zoom(before[2]/d,x-rect.left,y-rect.top);
  if(mode==='orbit')pan(x-before[0],y-before[1])
 }else if(p.pan&&mode==='orbit')pan(dx,dy);else tilt(dx,dy)
};
canvas.onpointerup=e=>{
 let p=activePointers.get(e.pointerId);activePointers.delete(e.pointerId);
 if(!p||touchMoved||mode==='tour')return;
 if(e.pointerType==='mouse'&&e.button===0&&walkView.punch()){lastTap=0;return}
 if(p.pan)return;
 let now=performance.now();
 if(now-lastTap<370&&Math.hypot(e.clientX-lastXY[0],e.clientY-lastXY[1])<27){lastTap=0;land(e.offsetX,e.offsetY)}
 else{lastTap=now;lastXY=[e.clientX,e.clientY]}
};
canvas.onpointercancel=e=>activePointers.delete(e.pointerId);
canvas.oncontextmenu=e=>e.preventDefault();
canvas.addEventListener('wheel',e=>{
 e.preventDefault();if(mode==='tour')return;
 let dy=e.deltaY*(e.deltaMode===1?16:1);
 zoom(Math.exp(clamp(dy*(e.ctrlKey?.008:.00136),-.53,.53)),e.offsetX,e.offsetY)
},{passive:false});
