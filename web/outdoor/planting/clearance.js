// 花草与园路设施的间距。
function groundcoverClearance(){
 // 限定花丛根部和叶尖，避开曲径、主干、路灯和园内长椅。
 const edgePaths=geographyPaths.slice(0,3).map(([w,path])=>[
  w/2+gardenRim,new T.CatmullRomCurve3(path.map(([x,z])=>v(x,0,z))).getPoints(110)
 ]);
 const localTrees=trunks.filter(([x,z])=>Math.abs(x)<14&&z>6&&z<54);
 function clear(x,z,h){
  if(z<7||z>53||Math.abs(x)>14)return true;
  const r=.57*h;
  if(localTrees.some(([u,t,d])=>Math.hypot(x-u,z-t)<d-.21+r))return false;
  if(Math.abs(x)<8.7){
   if(Math.abs(x)<5.752+r&&lightStops(Math.sign(x)).some(t=>Math.abs(z-t)<.215+r))return false;
   if(!avenueBeds.some(([s,a,b])=>x*s>5.65+r&&x*s<7.51-r&&z>a+.14+r&&z<b-.14-r))return false;
  }else{
   if(x> -8.9-r||z<10.95+r||z>49.05-r)return false;
   if(Math.abs(x+9.43)<.37+r&&[18,35,44.2].some(t=>Math.abs(z-t)<1+r))return false;
   if(Math.hypot(x+12.32,z-29.66)<1.6+r)return false;
   for(const [w,pts] of edgePaths)if(pts.some(p=>(p.x-x)**2+(p.z-z)**2<(w+r+.018)**2))return false;
  }
  return true
 }
 return clear
}
