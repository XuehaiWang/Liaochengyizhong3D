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
 const {x,y}=playPoint(e,canvas.getBoundingClientRect());
 activePointers.set(e.pointerId,{x,y,startX:x,startY:y,pan:e.button===2||e.button===1||e.shiftKey})
};
canvas.onpointermove=e=>{
 let p=activePointers.get(e.pointerId);if(!p)return;
 const {x,y}=playPoint(e,canvas.getBoundingClientRect());
 let dx=x-p.x,dy=y-p.y;
 let before=activePointers.size===2?gesture():null;
 p.x=x;p.y=y;
 if(Math.hypot(p.x-p.startX,p.y-p.startY)>4)touchMoved=true;
 if(!touchMoved)return;
 if(before){
  let [x,y,d]=gesture();zoom(before[2]/d,x,y);
  if(mode==='orbit')pan(x-before[0],y-before[1])
 }else if(p.pan&&mode==='orbit')pan(dx,dy);else tilt(dx,dy)
};
canvas.onpointerup=e=>{
 let p=activePointers.get(e.pointerId);activePointers.delete(e.pointerId);
 if(!p||touchMoved||mode==='tour')return;
 if(e.pointerType==='mouse'&&e.button===0&&walkView.punch()){lastTap=0;return}
 if(p.pan)return;
 const now=performance.now(),{x,y}=playPoint(e,canvas.getBoundingClientRect());
 if(now-lastTap<370&&Math.hypot(x-lastXY[0],y-lastXY[1])<27){lastTap=0;land(x,y)}
 else{lastTap=now;lastXY=[x,y]}
};
canvas.onpointercancel=e=>activePointers.delete(e.pointerId);
canvas.oncontextmenu=e=>e.preventDefault();
canvas.addEventListener('wheel',e=>{
 e.preventDefault();if(mode==='tour')return;
 let dy=e.deltaY*(e.deltaMode===1?16:1);
 zoom(Math.exp(clamp(dy*(e.ctrlKey?.008:.00136),-.53,.53)),e.offsetX,e.offsetY)
},{passive:false});
