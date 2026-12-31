// 全校鸟瞰和远处用与精模同位置的简模。只在接近时加载一次，切换时留出缓冲距离。
let gateRequested=false, gateDetail=null;
function updateWestGate(eye){
 const range=Math.hypot(eye.x+45,eye.y-3,eye.z);
 // 无效的自定义坐标会落回全景，不能等待一个在此距离永远不可见的精模。
 if(arrival.active&&range>=136)arrival.skip();
 if(!gateRequested&&range<165){
  gateRequested=true;
  const report=arrival.active?arrival.progress:null;
  loadWestGate(arrival.take()??undefined,report).then(group=>{
   report?.('draw');
   gateDetail=group;
   group.visible=false;
   changed=true
  }).catch(error=>{
   console.error('西门精模未加载',error);
   if(arrival.active)arrival.fail('西门加载失败，请检查网络');
   else toast('西门精模加载失败，保留室外简模')
  })
 }
 if(!gateDetail)return;
 if(gateSurfaces.has(gateDetail)&&!arrival.active&&needsGateRelief(eye))
  attachGateRelief(gateDetail,false);
 const detailed=range<(gateDetail.visible?150:136);
 if(gateDetail.visible===detailed)return;
 gateDetail.visible=detailed;
 for(const mesh of proxyMeshes.westgate)mesh.visible=!detailed;
 renderer.shadowMap.needsUpdate=true
}
