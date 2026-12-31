// 简模替换与通行边界。
const uncertainty=[],blocks=[],footprints=[],trunks=[],mapRoads=[];
let provisional=false,showProxy=false;
const proxyMeshes={north:[],stadium:[],south:[],westgate:[],zhumeng:[],zhuimeng:[],yuanmeng:[]};
const proxyPosts={yuanmeng:new Set(),zhuimeng:new Set()};
function retireProxy(id){
 for(const m of proxyMeshes[id])m.visible=false;
 // 筑梦楼东门仅在模型载入后才有台阶和两根壁柱。用室外碰撞避开台阶内的
 // 小地图落点，登阶由 BuildingWalk 接管。含 0.35 米余量的范围须在 3.10 米内。
 if(id==='zhumeng'){
  const [x,z]=visitorEntries.buildEast,run=3.095-.35;
  forbid(x+run/2,z,run,6.18);
  for(const s of [-1,1])forbid(x+.21,z+s*3.23,.45,.64)
 }
 // 旧版挑廊立柱比新模型的栏板更靠外，替换模型时一并移除旧柱碰撞。
 if(proxyPosts[id])for(let i=blocks.length-1;i>=0;i--){
  if(proxyPosts[id].has(blocks[i]))blocks.splice(i,1)
 }
}
