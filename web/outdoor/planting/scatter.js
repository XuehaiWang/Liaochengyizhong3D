// 花草散布。
function groundcoverScatter(R,petals,blades,clear){
 function spread(x,z,w,d,n,bloom=0,y=.16,pick=R){
  for(let j=0;j<n;j++){
   const u=x+(pick()-.5)*w,l=z+(pick()-.5)*d,h=.11+.21*pick();
   const a=pick()*pi,flower=pick()<bloom,angle=flower?pick()*pi:0;
   if(!clear(u,l,h))continue;
   blades.push([u,y,l,h*.8,a,[0x567338,0x2e5531,0x799449,0x637230][j%4]]);
   if(flower)petals.push([u,y,l,h,angle,[0xb94279,0xe873a3,0xc6508d,0xf595ae][j%4]])
  }
 }
 return spread
}
