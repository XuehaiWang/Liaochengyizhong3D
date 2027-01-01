/* 位置按校方图、俯视图和场景照片综合估算。北为 -Z，东为 +X。
   轮廓参考 © OpenStreetMap contributors, ODbL, way 604218730，已简化。
   影像查看来源 Esri, Vantor, Earthstar Geographics, and the GIS User Community。 */
// 《回忆聊城一中》02:02，暂按从东往西看连廊。沿路的单侧棚和对面的红墙
// 都在这个估算范围内，未测定地界。路轴与棚轴分开，车棚不遮盖车道。
const eastBay={...northPlan.shelter,roadZ:49.08,roadWidth:7.48,eyeX:143,
 trees:[[82.67,43.18,10.75],[84.92,38.17,12.83],[75.94,53.38,12.1]]};
const eastFenceCorner=[81,35.5],eastFenceNorth=[79,-71];
// 在原有南界两控制点之间给加深的主席台留后通道。此段为漫游布局推定。
const standSouth=stadiumPlan.z+stadiumPlan.back+2.75;
const campus=[[-130,218],[-45,247],[-23.5,standSouth],[23.5,standSouth],[25,252],[117,250],[116,191],[237,188],[236,90],[101,94],[99,68],[145,68],[145,35.5],eastFenceCorner,eastFenceNorth,[-34,-71],[-46,-38],[-46,-21],[-44,-8],[-45,21],[-51,36],[-68,57],[-78,62]];
const shore=[[-72,-71],[-81,-34],[-94,1],[-108,50],[-124,105],[-144,157],[-168,205]];
const west=shore.map(([x,z])=>[x-25,z-7]);
const platform=[...shore,...campus.slice(0,-7)];
const outerBank=west.map(([x,z])=>[x-13.5,z]);
// 步道端头垂直于各自的路轴，两端都退回草坪，给斜切角留出余量。
const bankWalk=west.map(([x,z],i)=>{
 const q=i===0?west[1]:i===west.length-1?west[i-1]:null;
 if(!q)return [x-4.83,z];
 const dx=q[0]-x,dz=q[1]-z,t=1.52/Math.hypot(dx,dz);
 return [x-4.83+t*dx,z+t*dz]
});
const westRoad=bankWalk.map(([x,z])=>[x-4.88,z]);
const westLanding=[...west.map(([x,z])=>[x-.72,z]),...outerBank.slice().reverse().map(([x,z])=>[x+.62,z])];
const grounds=[...outerBank,...campus.slice(0,-7)];
const siteBounds=new T.Box2().setFromPoints(grounds.map(([x,z])=>new T.Vector2(x,z)));
const siteCenter=siteBounds.getCenter(new T.Vector2());
const siteRadius=Math.max(...grounds.map(([x,z])=>Math.hypot(x-siteCenter.x,z-siteCenter.y)));
