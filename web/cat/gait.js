// 橘白猫的步态、腿部关节、眨眼和尾巴摆动。
function catGait(group,parts,data){
 const legs=['FL','FR','HL','HR'].map((id,i)=>({
  hip:parts['hip'+id],shin:parts['shin'+id],paw:parts['paw'+id],
  bend:i<2?-1:1,offset:[0,pi,pi,0][i]
 }));
 const tail=Array.from({length:data.tailJoints},(_,i)=>parts['tail'+i]);
 let heading=0,phase=0,stride=0,time=0;
 function pose(point,floor,yaw,dt,reset,reduced,lift=0,velocity=0){
  const dx=point.x-group.position.x,dz=point.z-group.position.z;
  const travel=Math.hypot(dx,dz);
  if(reset||travel>1.2){
   heading=yaw;stride=0
  }else if(travel>.0001){
   const turn=Math.atan2(dx,-dz)-heading;
   heading+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*17));
   phase=(phase+tau*Math.min(travel/.55,dt*4.6))%tau;
   stride+= (1-stride)*(1-Math.exp(-dt*26))
  }else stride*=Math.exp(-dt*16);
  group.position.set(point.x,floor,point.z);
  group.rotation.y=-heading;
  time+=dt;
  const air=clamp(lift/.23,0,1),rising=clamp(velocity/5,-1,1);
  const walking=stride*(1-air),idle=reduced?0:(1-stride)*(1-air),wave=Math.sin(phase);
  const bob=.003*idle*Math.sin(time*2.2)+walking*(.009*wave*wave-.004);
  parts.body.rotation.x=reduced?0:.185*air*rising;
  parts.body.position.y=.229+bob;
  // 两段等长的腿反解髋、膝角度，脚掌反向抵消关节转角，停下后四爪落平。
  for(const leg of legs){
   const t=phase+leg.offset,front=leg.bend<0;
   const forward=.077*walking*Math.cos(t)+air*(front?.074:-.067);
   const tuck=.055+(front?1:-1)*rising*.034;
   const drop=.223+bob-.029-.055*walking*Math.max(0,-Math.sin(t))-air*tuck;
   const aim=Math.atan2(forward,drop);
   const bend=leg.bend*Math.acos(clamp(Math.hypot(forward,drop)/(2*data.legLength),0,1));
   leg.hip.rotation.x=aim+bend;
   leg.shin.rotation.x=-2*bend;
   leg.paw.rotation.x=bend-aim
  }
  parts.head.rotation.y=idle*.19*Math.sin(.97*time);
  parts.head.rotation.x=.035*wave*walking+.048*idle*Math.cos(1.6*time)-(reduced?0:.1*air*rising);
  parts.earL.rotation.z=idle*.18*Math.pow(Math.max(0,Math.sin(time*2)),16);
  parts.eyeL.scale.y=parts.eyeR.scale.y=reduced?1:1-.96*Math.max(0,1-Math.abs(time%4.7-4.5)/.105);
  tail.forEach((joint,i)=>{
   joint.rotation.y=(i===0?.31:.038)*idle*Math.sin(time*1.5-i*.42);
   joint.rotation.z=.062*(idle*Math.cos(time*1.7-i*.32)+walking*Math.sin(phase-i*.24));
   joint.rotation.x=walking*(-.08+.019*Math.cos(phase-i*.43))-air*(.052+.036*rising)
  })
  return stride>.004
 }
 return pose
}
