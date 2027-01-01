// 高亮与通用布置工具。
function highlight(on){
 for(let m of uncertainty){
  m.color.set(on?0xffb560:m.userData.base);
  m.emissive?.set(on?0xae5c10:m.userData.baseEmissive)
 }
}
// 立面占地与地图轮廓分开。top / bottom 是米制世界高度，可叠放台基、横梁和屋面。
function forbid(x,z,w,d,map=false,top=Infinity,bottom=-Infinity){
 blocks.push([x-w/2,z-d/2,x+w/2,z+d/2,top,bottom]);
 if(map)footprints.push([x,z,w,d,provisional])
}
// 柱、鼓座等圆形截面保留真实半径，不能用外接方框封住对角的缝隙。
function forbidRound(x,z,r,top,bottom=-Infinity){
 blocks.push([x-r,z-r,x+r,z+r,top,bottom,r])
}
function approx(fn){provisional=true;fn();provisional=false}
function areaRoad(x,z,w,d){pad(x,z,w,d,road,.042);mapRoads.push([x,z,w,d])}
function row(x,z,X,Z,n,cb){for(let j=0;j<n;j++)cb(mix(x,X,n===1?.5:j/(n-1)),mix(z,Z,n===1?.5:j/(n-1)),j)}
function at(x,z,angle,u,l){return [x+u*Math.cos(angle)+l*Math.sin(angle),z-u*Math.sin(angle)+l*Math.cos(angle)]}
function local(x,z,a){return (u,y,l,w,h,d,c,cast=true)=>{let [px,pz]=at(x,z,a,u,l);box(px,y,pz,w,h,d,c,a,cast)}}
