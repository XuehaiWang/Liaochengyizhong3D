// 运河对岸仅作环境参照。稀疏的树列留出桥口，独立种子避免牵动校内树位。
approx(()=>{
 const saved=seed;
 seed=1294;
 for(let i=1;i<west.length;i++){
  const [x,z]=west[i-1],[X,Z]=west[i];
  const count=Math.round(Math.hypot(X-x,Z-z)/11.3);
  for(let j=0;j<count;j++){
   const u=(j+.5)/count,t=mix(z,Z,u);
   if(Math.abs(t+6)<6)continue;
   // 只收西岸低垂的叶片，避免遮住两侧步行视线。净空是漫游设计值。
   tree(mix(x,X,u)-rnd(8.2,10.35),t,rnd(5.2,7.1),rnd(1.9,2.88),0,2.48)
  }
 }
 seed=saved
});
