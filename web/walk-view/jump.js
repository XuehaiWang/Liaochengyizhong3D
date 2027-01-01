// 网页与 Blender 动作片段共用同一时长（秒）。
const shoulderDuration=.79;
// 独立记录脚底的世界高度。地面眼高与楼层仍由原步行逻辑计算，换人称不重置轨迹。
const walkJump=(()=>{
 const gravity=17.6,vault=goalVault(goalFrames);
 let airborne=false,used=0,y=0,velocity=0;
 let landing=null,origin=0,sequence=0,secondImpulse=false;
 function reset(){
  landing=null;secondImpulse=false;sequence++;
  airborne=false;used=0;y=velocity=0
 }
 function takeOff(){
  if(mode!=='walk'||used>=2||walkView.rolling)return false;
  landing=null;
  if(!airborne){y=origin=Zhu.floorY();vault.start(pos)}
  secondImpulse=used===1;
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
  y=origin=ground;velocity=0;used=1;vault.start(pos);landing=null;airborne=true;changed=true
 }
 function tick(dt){
  landing=null;
  if(!airborne)return;
  if(mode!=='walk'){reset();return}
  const ground=Zhu.floorY();
  // 仅在第二次蹬伸当帧允许针对球门调整高度，之后完全按重力与原有碰撞运动。
  const target=vault.track(pos,y,dt,secondImpulse);
  secondImpulse=false;
  if(target!==null&&target>y)velocity=Math.max(velocity,Math.sqrt(2*gravity*(target-y)));
  y+=velocity*dt-.5*gravity*dt*dt;
  velocity-=gravity*dt;
  const limit=Math.max(ground,Zhu.ceilingY()-walkBody.height);
  if(y>limit){
   y=limit;velocity=Math.min(0,velocity)
  }
  if(y<=ground&&velocity<=0){
   // 落地信息只保留一帧。传送和切模式走 reset，不得误触落地动作。
   landing={speed:-velocity,jumps:used,drop:origin-ground,overGoal:vault.finished(pos)};
   airborne=false;used=0;y=velocity=0
  }
  changed=true
 }
 return {
  reset,takeOff,depart,tick,
  get landing(){return landing},
  get sequence(){return sequence},
  get jumps(){return used},
  get airborne(){return airborne},
  get velocity(){return velocity},
  get feet(){return airborne?y:Zhu.floorY()},
  get lift(){return airborne?Math.max(0,y-Zhu.floorY()):0}
 }
})();
