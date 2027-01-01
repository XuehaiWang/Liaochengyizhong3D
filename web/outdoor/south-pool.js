/* 九龙池。地面和精模共用总图池心，调试本区时保留其他园景的随机序列。 */
const JiulongPool=(()=>{
const laneOffset=6.82;
function heightAt(x,z){
 // 廊基比池边铺装高一阶。相机在踏上边缘时平滑抬升。
 const lane=Math.abs(Math.abs(x-southPool[0])-laneOffset);
 if(lane<3&&z>100&&z<136){
  const inside=Math.max(2.59-Math.hypot(lane,z-132.4),Math.min(1.9-lane,z-100.65,130.75-z));
  return .07+.216*clamp((inside+.135)/.27,0,1)
 }
 if(Math.abs(x-southPool[0])<=9.4&&z>=97.04&&z<=137.46)return .07;
 return null
}

function build(){
 const savedSeed=seed,savedProxy=showProxy;
 try{
  // 固定为拆分前池区的起始值，其他模块增删树木不会改变本区。
  seed=477744743;
  buildGarden()
 }finally{
  seed=savedSeed;
  showProxy=savedProxy
 }
}

function buildGarden(){
 const [mid,poolZ]=southPool;
 const first=scene.children.length;
 showProxy='south';
 buildJiulongCorridors(mid,laneOffset);
 buildJiulongBasin(mid,poolZ);
 proxyMeshes.south.push(...scene.children.slice(first));
 showProxy=false;
 addWater(new T.PlaneGeometry(3.34,17.15).rotateX(-pi/2).translate(mid,.369,poolZ),.369,{pool:true});
 plantJiulongCanopy()
}

const poolShadows=createJiulongShadows();
let southDetail=null,southLoading=false;
function updateSouthPool(eye,indoors=false){
 const range=Math.hypot(eye.x-southPool[0],eye.z-southPool[1],eye.y-2);
 // 筑梦楼教室也在百米内。室内保留简模，回到户外再请求精模。
 if(!southLoading&&!indoors&&range<100){
  southLoading=true;
  loadJiulongModel().then(async group=>{
   await modelPrep.warm(group);
   group.visible=false;
   southDetail=group;
   scene.add(group);
   changed=true
  }).catch(error=>{
   console.error('南庭精模未加载',error);
   toast('南庭保留简模，请刷新重试')
  })
 }
 if(!southDetail)return;
 const detailed=range<(southDetail.visible?110:96);
 poolShadows(range);
 if(southDetail.visible===detailed)return;
 southDetail.visible=detailed;
 for(const mesh of proxyMeshes.south)mesh.visible=!detailed;
 renderer.shadowMap.needsUpdate=true
}

return Object.freeze({build,heightAt,update:updateSouthPool,load:loadJiulongModel})
})();

campusRegions.register('south',{update:JiulongPool.update});
