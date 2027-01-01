// 简模替换与通行边界。
const uncertainty=[],blocks=[],footprints=[],trunks=[],mapRoads=[];
let collisionRevision=0;
let eastPorchReady=false,provisional=false,showProxy=false;
const proxyMeshes={north:[],stadium:[],south:[],westgate:[],zhumeng:[],zhuimeng:[],yuanmeng:[]};
const proxyPosts={yuanmeng:new Set(),zhuimeng:new Set()};
function retireProxy(id){
 collisionRevision++;
 for(const m of proxyMeshes[id])m.visible=false;
 // 精模到位后启用东门退台，实心壁柱单独挡人。
 if(id==='zhumeng'){
  eastPorchReady=true;
  const [x,z]=visitorEntries.buildEast;
  for(const s of [-1,1])forbid(x+.21,z+s*3.23,.45,.64)
 }
 // 精模替换后同时撤掉旧挑廊柱、窗台和门厅饰面。
 if(proxyPosts[id])for(let i=blocks.length-1;i>=0;i--){
  if(proxyPosts[id].has(blocks[i]))blocks.splice(i,1)
 }
 if(id==='zhuimeng'){
  // 东翼精模仅有四扇端窗。沿用 wings/components/windows.py 的窗格和外挑尺寸。
  const [,wall,north,south]=sitePlan.chase,span=(south-north)/4;
  for(let j=0;j<4;j++){
   const z=north+(j+.5)*span;
   forbid(wall+.03,z,.297,span*.695+.21,false,1.407,1.321);
   forbid(wall+.03,z,.115,span*.695+.15,false,3.626,1.396)
  }
 }
 if(id==='yuanmeng'||id==='zhuimeng'){
  const chase=id==='zhuimeng',side=chase?1:-1;
  const [x,z]=chase?visitorEntries.chase:visitorEntries.yuan;
  // 对齐 wings/components/entrance.py 的框扇和石脚。门洞由 WingWalk 接管。
  for(const [u,width,depth] of [[.425,.85,.468],[3.69,5.68,.428],[7.19,1.3,.468]]){
   forbid(x+side*u,z-depth/2,width,depth);
   forbid(x-side*depth/2,z+u,depth,width)
  }
 }
}
