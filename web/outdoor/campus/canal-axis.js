/* 一中运河桥。长、宽、跨度参照《聊城百科全书》，拱矢、桥面纵坡、石栏分格为估算。
   局部 u 沿桥向东，t 向南。桥面、通行范围、岸线断口和水面阴影共用同一条轴。 */
const canalBridge=(()=>{
 const length=36,width=9,span=18,water=-2.68;
 const co=26/Math.hypot(26,5),si=5/Math.hypot(26,5);
 const cx=-106.42,cz=-5+(cx+118)*5/26;
 const point=(u,t)=>[cx+u*co-t*si,cz+u*si+t*co];
 const along=(x,z)=>(x-cx)*co+(z-cz)*si,across=(x,z)=>(z-cz)*co-(x-cx)*si;
 const deck=u=>.043+.61*Math.cos(Math.min(1,Math.abs(u)/14.5)*pi/2)**2;
 const height=(x,z)=>{
  const u=along(x,z);
  return Math.abs(u)<=length/2&&Math.abs(across(x,z))<=width/2?deck(u):0
 };
 return {length,width,span,water,point,along,across,deck,height,co,si,cx,cz}
})();
