// 用实际行进方向驱动肩带，受阻、急停时腕部比肩膀稍晚归位。无待机循环。
function armStride(){
 const value={};
 let prev,phase,along,across;
 function reset(){
  prev=null;phase=along=across=0;
  Object.assign(value,{shoulder:0,drive:0,turn:0,lean:0,brake:0,pace:0,run:0,sway:0,nod:0,lift:0})
 }
 reset();
 function tick(dt,x,z,yaw,pitch,jump,reduced){
  const last=prev;
  const active=!!(along||across||value.pace||value.run||value.shoulder||value.drive||value.turn||
   value.lean||value.brake||value.sway||value.nod||value.lift);
  if(!active&&last&&last.x===x&&last.z===z&&last.yaw===yaw&&last.pitch===pitch&&!jump.airborne)return false;
  if(!last||reduced||dt<=0||dt>.18||Math.hypot(x-last.x,z-last.z)>Math.max(.28,dt*12)){
   reset();prev={x,z,yaw,pitch};return active
  }
  prev={x,z,yaw,pitch};
  const dx=x-last.x,dz=z-last.z;
  const speed=jump.airborne?0:Math.hypot(dx,dz)/dt;
  const walkSpeed=3.65,maxSpeed=walkSpeed*2.6;
  const walk=clamp(speed/walkSpeed,0,1),sprint=clamp((speed-3.8)/(maxSpeed-3.8),0,1);
  const sin=Math.sin(yaw),cos=Math.cos(yaw);
  const stride=walk/Math.max(speed*dt,.00001);
  const forward=(dx*sin-dz*cos)*stride,lateral=(dx*cos+dz*sin)*stride;
  const follow=(from,to,rate)=>Math.abs(to-from)<.001?to:from+(to-from)*-Math.expm1(-dt*rate);
  // 步长随速度增长。冲刺时提高步频但不把每米换算成固定次数的挥臂。
  const hz=Math.min(speed*.37,.82+.32*walk+.54*sprint);
  phase=(phase+tau*hz*dt)%tau;
  along=follow(along,forward,13);
  across=follow(across,lateral,12);
  value.run=follow(value.run,sprint,10);
  value.pace=follow(value.pace,walk,14);
  const angle=phase+.12*Math.sin(phase*2);
  const weight=along+.22*Math.abs(across);
  const shoulder=Math.sin(angle)*weight;
  // 肩、肘、腕逐级跟随。失去支撑或停步时只收势，不在原地继续摆。
  value.shoulder=follow(value.shoulder,shoulder,30);
  value.drive=follow(value.drive,value.shoulder,17);
  value.turn=follow(value.turn,value.drive,13);
  value.lean=follow(value.lean,across,14);
  value.brake=follow(value.brake,along-forward,21);
  const angleDelta=Math.atan2(Math.sin(yaw-last.yaw),Math.cos(yaw-last.yaw));
  value.sway=follow(value.sway,clamp(angleDelta/dt*.126,-1,1),15);
  value.nod=follow(value.nod,clamp((pitch-last.pitch)/dt*.10,-1,1),15);
  value.lift=follow(value.lift,jump.airborne?clamp(-jump.velocity*.105,-1,1):0,12);
  return active||!!(speed||angleDelta||pitch!==last.pitch||jump.airborne)
 }
 return {value,tick,reset}
}
