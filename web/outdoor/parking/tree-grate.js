// 车棚旁树池格栅。
function treeGrate(x,z,half){
 const stone=0xbdbab0,iron=0x53615e;
 // 铺面上嵌平箅子，中心露土。人可以踩过边框，树干沿用原半径阻挡。
 pad(x,z,2*half,2*half,stone,.091);
 const span=half-.085;
 pad(x,z,span*2,span*2,0x363e39,.098);
 const gap=.223;
 for(const s of [-1,1]){
  pad(x+s*(span-.022),z,.044,span*2,iron,.113);
  pad(x,z+s*(span-.022),span*2-.09,.044,iron,.113);
  pad(x+s*gap,z,.041,gap*2+.034,iron,.112);
  pad(x,z+s*gap,gap*2-.04,.041,iron,.112);
  for(let i=-3;i<=3;i++)
   pad(x+s*(span+gap)/2,z+i*.056,span-gap-.061,.029,iron,.109)
 }
 const n=2*Math.floor((span-.04)/.06);
 for(let i=0;i<n;i++){
  const u=x+(i-(n-1)/2)*(span-.04)*2/n;
  for(const s of [-1,1])pad(u,z+s*(gap+span)/2,.031,span-gap-.062,iron,.109)
 }
 pad(x,z,.406,.406,0x655640,.101)
}
