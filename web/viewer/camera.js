// 视场角、相机方向和鸟瞰复位。
function setFov(){
 const place=placeBook.get(selected);
 fov=mode==='orbit'?34:mode==='fly'?58:(ow/oh<.86?79:67);
 // 横屏切到竖屏时只放宽取景，不重置用户的位置和朝向。
 if(mode==='walk'&&place?.portrait&&ow<oh){
  const {planeX,halfWidth,maxFov}=place.portrait,depth=Math.max(1,planeX-selectedSpot[0]);
  fov=Math.max(fov,Math.min(maxFov,2*Math.atan(halfWidth*oh/(ow*depth))/rad))
 }
 if(study)fov=Math.min(86,2*Math.atan(Math.tan(study.shot[6]*rad/2)*Math.max(1,(study.aspect||1.62)*oh/ow))/rad);
 if(lens){
  const width=groundLens(selected)*(selected===deskLens?Zhu.seat.width:1);
  const fit=2*Math.atan(width/Math.min(ow/oh,1.85))/rad;
  const shotFov=selected===deskLens?clamp(fit,57,113):Math.min(place?.maxFov??fov,fit);
  fov=mix(fov,shotFov,lens*lens*(3-2*lens))
 }
 camera.aspect=ow/oh;camera.fov=fov;camera.near=(Zhu.inView()||walkView.following())?.045:mode==='orbit'?Math.max(.19,distance*.061):Math.max(.17,pos.y*.032);
 if(lens&&selected!==deskLens)camera.near=mix(camera.near,.53,lens);
 camera.updateProjectionMatrix()
}
// 脚下可能低于道路基准。第一人称和贴墙收近的镜头还要给近裁面留出空间，
// 否则头已停下，向上看时仍能透过檐板。远处的跟随镜头按自身路径检测。
function liftWalkCamera(view){
 view.position.y+=walkJump.lift;
 if(!walkJump.airborne||Math.hypot(view.position.x-pos.x,view.position.z-pos.z)>.5)return;
 const ceiling=Zhu.ceilingY();
 if(view.position.y<ceiling-.4)return;
 view.position.y=Math.min(view.position.y,ceiling-.10);
 if(view.near>.045){
  view.near=.045;
  view.updateProjectionMatrix()
 }
}
function direction(y=camYaw,p=camPitch){return v(Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p))}
function home(){
 Zhu.reset();
 treeCover(false);animated=null;mode='orbit';selected=-1;study=null;lens=0;atHome=true;
 camYaw=(ow/oh<.83?-62:64)*rad;camPitch=-(ow/oh<.83?63:(ow/oh>1.67?30.4:34.7))*rad;
 focus.set(21,0,84);distance=600;setFov();
 fitScene();ui()
}
function fitScene(){
 let pts=[...grounds,...platform].map(([x,z])=>v(x,-5,z));
 for(let [x,z,w,d] of footprints)for(let sx of [-1,1])for(let sz of [-1,1])pts.push(v(x+sx*w/2,16,z+sz*d/2));
 const right=v(Math.cos(camYaw),0,Math.sin(camYaw)),forward=direction(),upVec=right.clone().cross(forward);
 const wide=ow/oh>1.16,tw=ow*(wide?.865:.94),th=oh*(wide?.762:.75),scale=oh/(2*Math.tan(fov*rad/2));
 for(let i=0;i<5;i++){
  let lo=1e9,top=1e9,hi=-1e9,bot=-1e9;
  for(let p of pts){
   let delta=p.clone().sub(focus),D=distance+delta.dot(forward),x=delta.dot(right)*scale/D,y=-delta.dot(upVec)*scale/D;
   lo=Math.min(lo,x);hi=Math.max(hi,x);top=Math.min(top,y);bot=Math.max(bot,y)
  }
  focus.addScaledVector(right,(hi+lo)*distance*.5/scale);
  focus.addScaledVector(upVec,-((bot+top)*.5+oh*(wide?.008:.002))*distance/scale);
  distance*=Math.pow(Math.max((hi-lo)/tw,(bot-top)/th),.91)
 }
 // 将旋转中心约束在地表，不随初始构图悬浮
 let diff=(3-focus.y)/forward.y;focus.addScaledVector(forward,diff);distance+=diff
}
