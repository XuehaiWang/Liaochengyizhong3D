// 行走和飞行位移。
function move(dx,dz,dy=0){
 if(dx||dz){
  if(walkView.detail){walkView.frameDetail(false);ui()}
  releaseLens()
 }
 if(mode==='orbit'){
  atHome=false;focus.x=clamp(focus.x+dx,siteBounds.min.x,siteBounds.max.x);focus.z=clamp(focus.z+dz,siteBounds.min.y,siteBounds.max.y)
 }else if(mode==='fly'){
  pos.x=clamp(pos.x+dx,-420,510);pos.z=clamp(pos.z+dz,-330,518);pos.y=clamp(pos.y+dy,1.77,370)
 }else{
  let n=Math.ceil(Math.hypot(dx,dz)/.12);
  for(let i=0;i<n;i++){
   let X=pos.x+dx/n,Z=pos.z+dz/n;
   if(dx)Zhu.step(X,pos.z);
   if(dz)Zhu.step(pos.x,Z)
  }
 }
 if(selected>=0&&Math.hypot(pos.x-selectedSpot[0],pos.z-selectedSpot[1])>5){selected=-1;ui()}
 changed=true
}
