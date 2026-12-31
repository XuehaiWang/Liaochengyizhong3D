// 高亮与通用布置工具。
function highlight(on){
 for(let m of uncertainty){
  m.color.set(on?0xffb560:m.userData.base);
  m.emissive?.set(on?0xae5c10:m.userData.baseEmissive)
 }
}
function forbid(x,z,w,d,map=false){blocks.push([x-w/2,z-d/2,x+w/2,z+d/2]);if(map)footprints.push([x,z,w,d,provisional])}
function approx(fn){provisional=true;fn();provisional=false}
function areaRoad(x,z,w,d){pad(x,z,w,d,road,.042);mapRoads.push([x,z,w,d])}
function row(x,z,X,Z,n,cb){for(let j=0;j<n;j++)cb(mix(x,X,n===1?.5:j/(n-1)),mix(z,Z,n===1?.5:j/(n-1)),j)}
function at(x,z,angle,u,l){return [x+u*Math.cos(angle)+l*Math.sin(angle),z-u*Math.sin(angle)+l*Math.cos(angle)]}
function local(x,z,a){return (u,y,l,w,h,d,c,cast=true)=>{let [px,pz]=at(x,z,a,u,l);box(px,y,pz,w,h,d,c,a,cast)}}
