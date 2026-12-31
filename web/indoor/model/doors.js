// 入口用窄框玻璃门扇。靠近时让出门洞，避免固定玻璃挡住视线。
function indoorDoors(group,data){
 const doors=[];
 const steel=new T.MeshLambertMaterial({color:0xb5b7b1});
 const handle=new T.MeshLambertMaterial({color:0xdfc493});
 const glazing=new T.MeshBasicMaterial({color:0x467173,transparent:true,opacity:.42,depthWrite:false});
 for(const [x,z,angle,w] of data.doors||[[.18,9.65,westFace,.85],[70.82,9.65,east,.85],[35.5,19.235,0,1.44]]){
  const pair=new T.Group();pair.position.set(x,data.base,z);pair.rotation.y=angle;
  group.add(pair);
  for(const side of [-1,1]){
   const door=new T.Group(),hinged=!!data.doors;
   // 两处转角的玻璃门按近照外开，靠近时自动让行是漫游交互。
   const height=hinged?2.22:2.68,mid=height/2+.01;
   pair.add(door);
   if(hinged)door.position.x=side*w;
   function piece(material,u,y,l,W,H,D){
    const p=new T.Mesh(new T.BoxGeometry(W,H,D),material);
    p.position.set(hinged?u-side*w/2:u,y,l);door.add(p)
   }
   piece(glazing,0,mid,0,w-.052,height-.04,.025);
   for(const s of [-1,1]){
    piece(steel,(w/2-.025)*s,mid,0,.05,height,.062);
    piece(steel,0,mid+s*(height/2-.03),0,w,.057,.064)
   }
   piece(handle,0,hinged?1.132:1.155,0,w,.043,.042);
   piece(handle,-side*(w*.5-.135),1.28,.069,.035,.87,.052);
   doors.push({door,x,z,w,side})
  }
 }
 return doors
}

function updateIndoorDoors(doors,data,X,Z,eyeY){
 for(const {door,x,z,w,side} of doors){
  const dist=Math.hypot(X-x,Z-z,eyeY-data.base-1.64);
  const open=clamp((3.65-dist)*.66,0,1);
  if(data.doors)door.rotation.y=side*pi*.5*open*open*(3-2*open);
  else door.position.x=side*w*(.5+open)
 }
}
