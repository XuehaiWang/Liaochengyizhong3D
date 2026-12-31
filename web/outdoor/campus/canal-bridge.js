// 运河桥。沿桥轴量纵距，横距垂直于桥轴。栏板、铺面和可走区域由此共用一套坐标。
const pathOnBridge=(()=>{
 const L=Math.hypot(26,5),co=26/L,si=5/L,half=4.32;
 const point=(u,v)=>[-118+u*co-v*si,-5+u*si+v*co];
 const across=([x,z])=>(z+5)*co-(x+118)*si;
 // 两岸与桥栏的交点。桥口留空，岸沿不再横跨步道。
 function meet(bank,v){
  for(let i=1;i<bank.length;i++){
   const p=bank[i-1],q=bank[i],a=across(p),b=across(q);
   if(v<a||v>b)continue;
   const t=(v-a)/(b-a);
   return {i,p:[mix(p[0],q[0],t),mix(p[1],q[1],t)]}
  }
 }
 const start=meet(shore,-half),end=meet(shore,half);
 const north=shore.slice(0,start.i).concat([start.p]),south=[end.p,...shore.slice(end.i)];
 for(const bank of [north,south]){
  chain(bank,1.02,.23,-.045,paper);
  fence(bank,1.05)
 }
 // 远岸只作环境示意，桥面向西补到岸边。
 const farA=meet(west,-half),farB=meet(west,half);
 approx(()=>{
  slab([...west,...outerBank.slice().reverse()],-.003,1.32,0x95aa82,0,false);
  chain(bankWalk,3.46,.043,.007,trim,false,false);
  chain(bankWalk,3.12,.046,.013,stone,false,false);
  for(const bank of [west.slice(0,farA.i).concat([farA.p]),[farB.p,...west.slice(farB.i)]])
   chain(bank,.84,1.24,-.602,plaster);
  strip(...point(-6.1,0),...point(-2.7,0),9.27,.076,-.029,stone,false)
 });
 // 连续桥板托住两侧栏杆。压条与铺装错开高度，防止闪动。
 strip(...point(-3.2,0),...point(L+1.2,0),9.42,1.25,-.695,white);
 strip(...point(-3.2,0),...point(L+1.2,0),8.26,.086,-.045,stone);
 for(const side of [-1,1]){
  const a=side<0?farA.p:farB.p,b=side<0?start.p:end.p;
  const head=point(L,side*half);
  fence([a,head],1.06);
  strip(...a,...head,.52,.092,.022,trim);
  for(const [x,z] of [a,b]){
   box(x,.16,z,.56,.34,.56,plaster);
   box(x,.325,z,.59,.061,.59,stone);
   box(x,.77,z,.397,.91,.397,white);
   box(x,1.23,z,.52,.096,.52,trim)
  }
 }
 for(const u of [0,L-2.43])strip(...point(u,-4.1),...point(u,4.1),.048,.027,.002,slate,false);
 return [point(-6.1,-4.1),point(L+1.2,-4.1),point(L+1.2,4.1),point(-6.1,4.1)]
})();
