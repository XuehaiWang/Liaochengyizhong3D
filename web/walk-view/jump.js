// 独立记录脚底的世界高度。地面眼高与楼层仍由原步行逻辑计算，换人称不重置轨迹。
const walkJump=(()=>{
 const gravity=17.6;
 let airborne=false,used=0,y=0,velocity=0;
 function reset(){
  airborne=false;used=0;y=velocity=0
 }
 function takeOff(){
  if(mode!=='walk'||used>=2)return false;
  if(!airborne)y=Zhu.floorY();
  // 快速连按时保留上升动量。下落时二段跳先消掉下坠速度。
  const impulse=Zhu.inView()?(used?3.7:4.18):(used?5.28:5.94);
  velocity=Math.hypot(Math.max(0,velocity),impulse);
  used++;airborne=true;changed=true;
  if(walkView.detail||lens){
   walkView.frameDetail(false);
   if(lens)releaseLens();else ui()
  }
  return true
 }
 function depart(ground){
  if(airborne)return;
  y=ground;velocity=0;used=1;airborne=true;changed=true
 }
 function tick(dt){
  if(!airborne)return;
  if(mode!=='walk'){reset();return}
  const ground=Zhu.floorY();
  y+=velocity*dt-.5*gravity*dt*dt;
  velocity-=gravity*dt;
  const limit=Math.max(ground,Zhu.ceilingY()-walkBody.height);
  if(y>limit){
   y=limit;velocity=Math.min(0,velocity)
  }
  if(y<=ground&&velocity<=0)reset();
  changed=true
 }
 return {
  reset,takeOff,depart,tick,
  get jumps(){return used},
  get airborne(){return airborne},
  get velocity(){return velocity},
  get feet(){return airborne?y:Zhu.floorY()},
  get lift(){return airborne?Math.max(0,y-Zhu.floorY()):0}
 }
})();
