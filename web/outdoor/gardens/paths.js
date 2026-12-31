/* 对照 A 00:30、B 03:44 / 03:58 / 04:15。按照片估计曲线、柱距和标高。
   横向为东西，朝南为正 Z。路径由连贯的带状面生成，避免折角与草地穿插。 */
const timber=0x99503d,woodTop=0xbf7354,clay=0xc37e48,greenTrim=0x729c8d;
function ribbonVertices(pts,width,y,closed=false,bottom){
 const path=new T.CatmullRomCurve3(pts.map(([x,z])=>v(x,y,z)),closed);
 const steps=pts.length*8,vs=[];
 let a,b;
 for(let i=0;i<=steps;i++){
  const q=path.getPoint(i/steps),t=path.getTangent(i/steps);
  const left=[q.x+t.z*width/2,y,q.z-t.x*width/2],right=[q.x-t.z*width/2,y,q.z+t.x*width/2];
  if(i){
   vs.push(...a,...b,...left,...left,...b,...right);
   // 园路跨过两块绿地之间的低铺面，沿实际曲线把两侧封至下方铺装。
   if(bottom!==undefined)for(const [u,w] of [[a,left],[right,b]]){
    const p=[u[0],bottom,u[2]],q=[w[0],bottom,w[2]];
    vs.push(...u,...w,...p,...p,...w,...q)
   }
  }
  a=left;b=right
 }
 return vs
}
function pathRibbon(pts,width,y,color,closed=false){
 faces(ribbonVertices(pts,width,y,closed),color).castShadow=false
}
