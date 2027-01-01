// 运河对岸仅作环境参照。稀疏的树列留出桥口，独立种子避免牵动校内树位。
const bankTrees=[];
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
   const tx=mix(x,X,u)-rnd(1.66,2.1);
   bankTrees.push([tx,t]);
   tree(tx,t,rnd(7.1,9.25),rnd(2.97,3.84),0,2.65,(i+j)%3!==0)
  }
 }
 seed=saved
});
hangWillows();
