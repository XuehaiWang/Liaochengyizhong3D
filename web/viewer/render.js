// 逐帧更新与绘制。
function render(){
 changed=false;setFov();
 const bird=mode==='orbit';
 if(bird)pos.copy(focus).addScaledVector(direction(),-distance);
 camera.position.copy(pos);camera.rotation.set(camPitch,-camYaw,0,'YXZ');
 if(lens&&selected===deskLens){
  // 只移动相机，脚下碰撞点留在过道。切到步行时从椅前上方退出。
  const t=lens*lens*(3-2*lens);
  camera.position.y-=.445*t;
  camera.position.z+=Zhu.seat.offset*t
 }
 walkView.apply();
 camera.position.y+=walkJump.lift;
 camera.updateMatrixWorld();
 const table=bird&&!study;
 backdrop.material.color.set(table?0xd9dfda:seasonLight===1?0xb29875:0x87957b);
 scene.fog.density=table?.00027:bird?.00159:.00375;
 const indoors=Zhu.inView();
 const northStart=arrival.active&&arrival.north;
 if(!northStart)updateWestGate(pos,indoors);
 if(!indoors)updateNorth(pos);
 if(arrival.active&&(!modelPrep.ready||!(northStart?northDetail:gateDetail)))return;
 JiulongPool.update(pos,indoors);
 if(!indoors)updateStadium(pos);
 Zhu.update();
 horizon.visible=!table&&seasonLight!==2;
 // 两个渲染目标在采样前解绑，避免上一帧的反射进入另一个镜面。
 gymUniforms.gymImage.value=null;
 gymUniforms.gymFacing.value.set(0,0,0);
 for(const item of gymViews)if(item.active)item.active.value=0;
 reflectWater();
 reflectGym();
 renderer.render(scene,camera);
 if(arrival.active&&(northStart?northDetail:gateDetail)?.visible){
  arrival.drawn();
  modelPrep.beginMirrors()
 }
 $('#needle').style.transform='rotate('+(-camYaw)+'rad)';
 positionLabels();if(!$('#radar').hidden&&!$('#radar').classList.contains('mini'))drawMap()
}
let prev=performance.now();
function frame(now){
 const dt=clamp((now-prev)*.001,0,.1);prev=now;
 if(animated){
  let t=clamp((now-animated.start)/420,0,1);
  camYaw=animated.yaw+animated.delta*t*t*(3-2*t);changed=true;if(t===1)animated=null
 }
 handleKeys(dt);
 if(leavingShot&&lens>0){lens=Math.max(0,lens-dt/.64);if(!lens)ui();changed=true}
 if(mode==='tour'&&!paused&&!document.hidden)tourStep(dt);
 walkJump.tick(dt);
 walkView.tick(dt);
 if(changed)render();
 requestAnimationFrame(frame)
}
