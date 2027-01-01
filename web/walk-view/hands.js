// 独立近景相机只画双手。与校园共用画布，不参与反射、拾取、碰撞或人物资源下载。
function firstPersonHands(impact){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const combo=personBoxing(),stride=armStride();
 let loading=false,retryAfter=0,layer=null,pose=null;
 function reset(){
  if(!pose)return;
  stride.reset();pose=null;combo.relax();changed=true
 }
 function strike(){combo.strike();pose=combo.sample(0);changed=true;return true}
 function tick(dt){
  if(document.hidden){reset();return}
  const moving=stride.tick(dt,pos.x,pos.z,camYaw,camPitch,walkJump,reduced.matches);
  const before=pose?.active;
  pose=combo.sample(dt);
  if(pose.contact)impact(camYaw,camPitch,pose.side,true);
  if(before||moving||pose.active)changed=true
 }
 function draw(output){
  if(!output.clearDepth)return;
  if(!layer){
   if(!loading&&performance.now()>=retryAfter){
    loading=true;
    fetch('walk-view/forearms.bin').then(response=>{
     if(!response.ok)throw Error(response.status);
     return response.arrayBuffer()
    }).then(data=>{layer=armStage(data);changed=true})
      .catch(error=>{
       loading=false;retryAfter=performance.now()+5000;
       console.warn('手臂加载失败，稍后移动或切换视角时重试',error)
      })
   }
   return
  }
  let wall=0;
  const forward=direction();
  Zhu.bodySpace(pos.x,pos.z,walkJump.feet,(dx,dz,r=0,low=-Infinity,high=Infinity)=>{
   if(high<1.12||low>1.78)return;
   const dist=Math.hypot(dx,dz);
   const facing=(dx*forward.x+dz*forward.z)/Math.max(.001,dist);
   wall=Math.max(wall,clamp((.63-dist+r)/.34,0,1)*clamp((facing-.38)*1.8,0,1))
  });
  layer.draw(output,pose||combo.sample(0),{...stride.value,reduced:reduced.matches,wall,touch:coarse})
 }
 return {tick,reset,strike,draw}
}
