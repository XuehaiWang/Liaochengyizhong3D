// 步频按实际位移驱动，跳跃由公共重力与起跳次数驱动。局部坐标面向 -Z。
function personMotion(group,body,b,inPlace=false){
 let facing=0;
 const box=personBoxing(),flight=personFlight(),hip=b.pelvis.position.clone();
 const {support,points}=rollContacts(body);
 const fit=personWallFit(group,body,b,hip,points);
 let strength=1;
 const legHeight=-b.kneeL.position.y-b.footL.position.y;
 let age=0,phase=0,stride=0,run=0,heading=0,land=0,airborne=false,sideStep=0,advance=1;
 function pose(point,floor,yaw,dt,reset,reduced,lift=0,velocity=0,jumps=0,terrain,roll=null,landing=null,space=null){
  body.position.set(0,0,0);body.rotation.y=0;
  pose.fits=true;pose.contact=0;
  if(roll!=null){
   box.relax();flight.reset();
   airborne=false;land=0;stride=run=phase=sideStep=0;advance=1;
   // 接地时使肩滚的轴线与已检查的通道一致，避免转向中的脚尖扫到墙角。
   if(!inPlace&&roll===0&&Math.hypot(point.x-group.position.x,point.z-group.position.z)>.0001){
    facing=heading=Math.atan2(point.x-group.position.x,group.position.z-point.z);
    group.rotation.y=-heading
   }
   group.position.set(point.x,floor,point.z);
   body.morphTargetInfluences[0]=0;
   shoulderPose(b,roll);
   b.pelvis.position.y=support(group);
   return true
  }
  const dx=point.x-group.position.x,dz=point.z-group.position.z;
  const distance=Math.hypot(dx,dz),speed=distance/Math.max(dt,.001);
  let turning=0;
  if(reset||distance>1.25){
   facing=heading=yaw;stride=run=land=phase=sideStep=0;advance=1;airborne=false;
   box.relax();flight.reset()
  }else{
   // 位移已经过镜头坐标转换和碰撞处理。停步后继续完成转身，原地环视不改变朝向。
   const moving=distance>.0001;
   if(moving&&!inPlace)facing=Math.atan2(dx,-dz);
   const gap=Math.atan2(Math.sin(facing-heading),Math.cos(facing-heading));
   // 沿最短弧转身，限制掉头时的峰值角速度，接近目标时减速。
   const step=reduced||Math.abs(gap)<.003?gap:clamp(gap*(1-Math.exp(-dt*28)),-18*dt,18*dt);
   heading+=step;
   turning=gap-step;
   const k=1-Math.exp(-dt*19);
   stride+=((moving?1:0)-stride)*k;
   run+=(clamp((speed-3.7)/2.1,0,1)-run)*k;
   if(moving){
    const sin=Math.sin(heading),cos=Math.cos(heading);
    const along=(dx*sin-dz*cos)/distance,across=(dx*cos+dz*sin)/distance;
    // 急转时收短步幅，避免两脚在转身中交叉。原地动作库仍能独立导出后退与侧步。
    advance+=((inPlace?along:Math.max(0,along))-advance)*k;
    sideStep+=((inPlace?across:across*.32)-sideStep)*k;
    phase=(phase+tau*Math.min(distance/(1.68+run*1.46),dt*(2.12+.77*run)))%tau
   }
  }
  const jump=flight.sample(dt,lift,velocity,jumps,reduced);
  const {flying,air,up:rise,twist,lean,tilt}=jump;
  if(airborne&&!flying){
   land=.23;
   strength=landing?clamp(landing.speed/6,.56,1.38):1
  }
  airborne=flying;
  land=flying?0:Math.max(0,land-dt);
  const impact=strength*Math.sin(pi*land/.23);
  age+=dt;
  const punch=box.sample(dt),{guard,wind,reach,hook,side}=punch;
  if(punch.contact)pose.contact=side;
  const gait=stride*(1-air)*(1-.62*impact),swing=Math.cos(phase),pace=swing*gait;
  const breath=reduced?0:Math.sin(age*1.87)*(1-stride)*(1-air)*(1-guard);
  const turn=side*((hook?.63:.44)*reach-.16*wind);
  group.position.set(point.x,floor,point.z);
  group.rotation.y=-heading;
  const bob=gait*(.026+run*.023)*swing*swing;
  const drop=.004+.123*impact+.035*guard+(.022+.046*lean)*air+bob;
  const sin=Math.sin(heading),cos=Math.cos(heading);
  // 预估两侧鞋底的地面差，台沿落差过大时交给公共下落逻辑。
  let stance=0;
  const feet=[];
  for(const s of [-1,1]){
   const travel=s*pace*(.285+.093*run);
   const across=sideStep*travel*.68+s*.047*guard;
   const limb=jump.limb(s);
   const forward=advance*travel+air*limb.forward-guard*s*.106;
   const x=s*.116+across,z=-forward;
   const ground=terrain&&!flying?terrain(x*cos-z*sin,x*sin+z*cos):0;
   const swingFoot=Math.max(0,-s*Math.sin(phase))*gait;
   // 支撑腿弯曲时鞋跟会比绑定姿势低约 4 毫米。
   const up=.004+air*limb.foot+swingFoot*(.135+.158*run)+ground;
   // 让支撑腿能伸到目标地面，避免跨步时双脚悬空。
   const reachY=Math.sqrt(Math.max(.21,.741**2-forward**2-across**2));
   if(!flying)stance=Math.max(stance,Math.min(.18,legHeight-up-reachY-drop));
   feet.push({s,limb,forward,across,up,swingFoot})
  }
  const lower=drop+stance;
  b.pelvis.position.set(hip.x+gait*.023*Math.sin(phase)+.022*side*reach,hip.y-lower,hip.z);
  b.pelvis.rotation.set(0,pace*.095*advance+turn*.3-.44*twist*air,-.027*pace+tilt*air*.45);
  b.spine.rotation.set(-gait*(.058+run*.143)-.26*impact-lean*air-.065*guard-.065*reach,
                        -.106*pace+turn*.34+twist*air,-sideStep*gait*.072+.034*pace+tilt*air*.55);
  b.chest.rotation.set(.011*breath-.55*lean*air-.11*impact,-.119*pace+turn*.36+.81*twist*air,.057*side*reach);
  b.head.rotation.set(-.077+.065*gait+.04*guard+(.11*rise+.56*lean)*air+.18*impact+.009*breath,
                      .118*pace-1.18*twist*air-turn*.78-clamp(turning*.24,-.35,.35),.018*breath);
  body.morphTargetInfluences[0]=guard;
  for(const {s,limb,forward,across,up,swingFoot} of feet){
   const id=s===1?'R':'L',w=s*pace;
   // 两段腿长按绑定姿态计算。屈膝收腿，脚踝反向补偿以保持支撑脚平放。
   const thigh=.394,calf=.347;
   const down=legHeight-lower-up;
   const d=clamp(Math.hypot(down,forward,across),.12,thigh+calf);
   const knee=Math.acos(clamp((d*d-thigh*thigh-calf*calf)/(2*thigh*calf),-1,1));
   const angle=Math.atan2(forward,down)+Math.atan2(calf*Math.sin(knee),thigh+calf*Math.cos(knee));
   b['hip'+id].rotation.set(angle+.005,0,Math.atan2(across,down),'ZXY');
   b['knee'+id].rotation.set(-knee+.079,0,0);
   b['foot'+id].rotation.set(knee-angle-.084-.24*swingFoot-limb.toe*air,0,-across*.64);
   // 左刺拳、右直拳、左摆拳。肩带和脚步先转，另一只手保持防守。
   const hit=s===side?reach:0,prep=s===side?wind:0;
   const arm=-w*advance*(.39+run*.29)-.15*gait-.03+.015*breath+
             air*limb.arm+.57*impact;
   const bend=.092+(.34+run*.74)*gait+air*limb.elbow+.35*impact;
   const upper=mix(arm,.75,guard)+hit*(hook?.92:1.15)-prep*.32;
   const elbow=mix(bend,1.92,guard)-hit*(hook?.94:2.07);
   b['arm'+id].rotation.set(upper,s*(guard*.093+hit*(hook?-.56+.91*reach:.084)),
                       s*(.035*stride+.22*impact+limb.open*air+.037*guard+hit*(hook?.86:.06)),'YXZ');
   b['elbow'+id].rotation.set(elbow,0,-s*(guard*.44+(hook?.70:-.31)*hit),'XZY');
   b['hand'+id].rotation.set(guard*.045-.24*air*rise,s*(guard*.19+hit*.88+.17*air),s*(.12*guard+tilt*air))
  }
  if(space)pose.fits=fit(space,dt,reset||distance>1.25||reduced,!flying);
  return punch.active||land>0||stride>.003||airborne||turning!==0
 }
 pose.strike=box.strike;pose.relax=box.relax;
 return pose
}
