// 肩滚只占用实测有余量的直线路段。物理位移逐小步交给原有步行系统，镜头不跟着翻转。
function landingRunout(){
 const travel=2.18,duration=shoulderDuration;
 let time=0,token=null,x,z,dx,dz,ground;
 function active(){return token!==null&&token===walkJump.sequence}
 function cancel(){token=null;time=0}
 // 按肩、躯干、手脚在各姿态下的扫掠宽度检查，连地面的台口和低沿也要避开。
 function clear(u,v){
  for(const side of [-.29,0,.29]){
   const a=u-side*dz,b=v+side*dx;
   const room=campusClearance(a,b,ground+.002,0,.23,walkBody.height);
   if(!room||Math.abs(Math.max(outdoorFloor(a,b),room.top)-ground)>.003)return false
  }
  return true
 }
 function begin(hit,mx,mz,dt,heading){
  cancel();
  const distance=Math.hypot(mx,mz),speed=distance/Math.max(dt,.001);
  if(Zhu.inView()||speed<3||speed>11||hit.speed<4.6)return false;
  // 比较起跳前和落地时的支撑面，空中最高点、冲刺速度和跳跃次数都不算落差。
  const highDrop=hit.drop>=3;
  if(!hit.overGoal&&!highDrop)return false;
  dx=mx/distance;dz=mz/distance;
  if(dx*Math.sin(heading)-dz*Math.cos(heading)<.94)return false;
  x=pos.x;z=pos.z;ground=Zhu.floorY();
  // 按骨架叠加前进距离，最远向后 0.16 米、向前 2.60 米。留余量，避免误查身后的球网。
  for(let t=-.24;t<=travel+.6;t+=.12)if(!clear(x+dx*t,z+dz*t))return false;
  token=walkJump.sequence;
  return true
 }
 function tick(dt){
  if(!active())return;
  if(mode!=='walk'||walkJump.airborne||Zhu.inView()||Math.hypot(pos.x-x,pos.z-z)>.001)return cancel();
  const start=time/duration;
  time=Math.min(duration,time+dt);
  // 触地带着惯性前进，收脚起身时减速。
  const distance=t=>travel*t*(1.24-.24*t);
  const run=distance(time/duration)-distance(start);
  const n=Math.ceil(run/.075);
  for(let j=0;j<n;j++){
   const u=x+dx*run/n,v=z+dz*run/n;
   if(!clear(u,v)||!Zhu.step(u,v))return cancel();
   x=u;z=v
  }
  changed=true;
  if(time>=duration)cancel()
 }
 return {begin,tick,cancel,get active(){return active()},get phase(){return active()?time/duration:null}}
}
