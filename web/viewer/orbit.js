// 拖动、缩放、转向和双击落地。
function translate(dx,dz,lift=0){
 let co=Math.cos(camYaw),si=Math.sin(camYaw),cosP=mode==='fly'?Math.cos(camPitch):1;
 move(dx*co+dz*si*cosP,dx*si-dz*co*cosP,lift+(mode==='fly'?Math.sin(camPitch)*dz:0))
}
function pan(dx,dy){let S=distance*2*Math.tan(fov*rad/2)/oh;translate(-dx*S,dy*S/Math.max(.25,Math.sin(-camPitch)))}
function zoom(f,x=ow/2,y=oh/2){
 if(mode==='orbit'){
  const next=clamp(distance*f,16,1330);
  const ray=v(x/ow*2-1,1-y/oh*2,.1).unproject(camera).sub(pos).normalize();
  if(ray.y<-.12){
   const anchor=pos.clone().addScaledVector(ray,(focus.y-pos.y)/ray.y);
   const k=1-next/distance;
   move((anchor.x-focus.x)*k,(anchor.z-focus.z)*k)
  }
  distance=next;atHome=false
 }
 if(mode==='fly'||mode==='walk')translate(0,-Math.log(f)*(mode==='fly'?36:5.5));
 changed=true
}
function tilt(dx,dy){
 if(mode==='tour')changeMode('walk');
 const bird=mode==='orbit';
 const sensitivity=lens?fov/67:1;
 camYaw-=dx*(bird?.0052:.0041)*sensitivity;
 camPitch=clamp(camPitch+dy*(bird?.0052:.0037)*sensitivity,bird?-1.5707:-1.5,bird?-.12:1.46);
 atHome=false;changed=true
}
function groundPoint(x,y){
 const pp=v(x/ow*2-1,1-y/oh*2,.1).unproject(camera).sub(camera.position).normalize();
 if(pp.y>=-.0001)return;
 // 先检查桥面。只有从开口看下去或已在坡内时，才允许落在地平面以下。
 const pt=camera.position.clone().addScaledVector(pp,-camera.position.y/pp.y);
 const ray=new T.Raycaster(camera.position,pp);
 const deck=ray.intersectObject(scene.getObjectByName('canal-deck'),false)[0];
 if(deck)return safeSpot(deck.point.x,deck.point.z,19);
 if(camera.position.y<0||westGarage.contains(pt.x,pt.z)){
  const hit=ray.intersectObject(scene.getObjectByName('west-garage-drive'),false)[0];
  if(hit)return safeSpot(hit.point.x,hit.point.z,19)
 }
 if(camera.position.y<0)return;
 return safeSpot(pt.x,pt.z,19)
}
function land(x,y){
 if(Zhu.inView()){toast('楼内请步行或使用左上角楼层按钮');return}
 const hit=groundPoint(x,y);
 if(!hit){toast('请在校园地面上选择落点');return}
 if(mode==='walk'&&Math.hypot(hit[0]-pos.x,hit[1]-pos.z)>1.25)camYaw=Math.atan2(hit[0]-pos.x,pos.z-hit[1]);
 setWalk(...hit);camPitch=.025
}
