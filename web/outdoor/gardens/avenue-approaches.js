// 整块浅色石板由车道缓升到园路，两侧深色收边与曲径相接。
function gardenApproaches(){
 const run=gardenJoin-avenueEdge;
 const plank=(z,w,y0,y1,color)=>{
  const angle=-Math.atan((y1-y0)/run),q=new T.Quaternion().setFromAxisAngle(v(0,0,1),angle);
  const half=.086;
  batch('box',-(avenueEdge+gardenJoin)/2+half*Math.sin(angle),
   (y0+y1)/2-half*Math.cos(angle),z,run/Math.cos(angle),2*half,w,color,0,false,q)
 };
 for(const [z,w] of gardenMouths){
  plank(z,w,.043,.186,0xe3ddce);
  for(const sign of [-1,1])plank(z+sign*(w+gardenRim)/2,gardenRim,.043,.174,slate);
  mapRoads.push([-(avenueEdge+gardenJoin)/2,z,run,w]);
 }
}
