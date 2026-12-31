// 九龙池双廊及池边阴影。
function createJiulongShadows(){
 // 靠近双廊时，把阴影像素集中到池畔。保留原太阳方向，离开后还原全校覆盖。
 let poolShadowState=null;
 function poolShadows(range){
  const active=range<(poolShadowState?45:39);
  if(!active&&!poolShadowState)return;
  if(active&&poolShadowState?.light===seasonLight)return;
  const shadow=sun.shadow,c=shadow.camera;
  if(active){
   const u=styleUniforms.keyLight.value;
   const right=v().crossVectors(up,u).normalize();
   const delta=v(southPool[0],0,southPool[1]).sub(sun.target.position);
   const x=delta.dot(right),y=delta.dot(v().crossVectors(u,right));
   if(!poolShadowState)poolShadowState={original:{left:c.left,right:c.right,top:c.top,bottom:c.bottom,bias:shadow.bias,normalBias:shadow.normalBias}};
   poolShadowState.light=seasonLight;
   Object.assign(c,{left:x-79,right:x+79,top:y+79,bottom:y-79});
   shadow.normalBias=.03;shadow.bias=poolShadowState.original.bias*.29
  }else{
   const {bias,normalBias,...bounds}=poolShadowState.original;
   Object.assign(c,bounds);Object.assign(shadow,{bias,normalBias});
   poolShadowState=null
  }
  c.updateProjectionMatrix();
  renderer.shadowMap.needsUpdate=true
 }
 return poolShadows
}
