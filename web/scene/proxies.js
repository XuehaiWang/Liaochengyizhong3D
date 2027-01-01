// 简模替换与通行边界。
const uncertainty=[],blocks=[],footprints=[],trunks=[],mapRoads=[];
let eastPorchReady=false,provisional=false,showProxy=false;
const proxyMeshes={north:[],stadium:[],south:[],westgate:[],zhumeng:[],zhuimeng:[],yuanmeng:[]};
const proxyPosts={yuanmeng:new Set(),zhuimeng:new Set()};
function retireProxy(id){
 for(const m of proxyMeshes[id])m.visible=false;
 // 精模到位后启用东门退台，实心壁柱单独挡人。
 if(id==='zhumeng'){
  eastPorchReady=true;
  const [x,z]=visitorEntries.buildEast;
  for(const s of [-1,1])forbid(x+.21,z+s*3.23,.45,.64)
 }
 // 旧版挑廊立柱比新模型的栏板更靠外，替换模型时一并移除旧柱碰撞。
 if(proxyPosts[id])for(let i=blocks.length-1;i>=0;i--){
  if(proxyPosts[id].has(blocks[i]))blocks.splice(i,1)
 }
}
