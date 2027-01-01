// 围栏与边界。
function fence(pts,h=1.8,solid=false){
 for(let i=1;i<pts.length;i++){
  let [x,z]=pts[i-1],[X,Z]=pts[i];
  addBarrier(x,z,X,Z,.55,h+.06);
  strip(x,z,X,Z,.4,solid?h:.4,solid?h/2:.2,plaster);
  strip(x,z,X,Z,solid?.55:.16,.12,h,white);
  const count=Math.ceil(Math.hypot(X-x,Z-z)/3.35);
  row(x,z,X,Z,count+1,(a,b)=>{box(a,h/2,b,.3,h+.2,.3,white);box(a,h+.13,b,.42,.1,.42,stone);forbid(a,b,.42,.42,false,h+.18)});
  if(!solid)row(x,z,X,Z,count*5+1,(a,b)=>box(a,h/2,b,.055,h,.055,slate,0,false))
 }
}
// 仅在西门两侧的接缝柱之间改用 Blender 墙体。
fence([[-44.97,19.66],...campus.slice(-4),...campus.slice(0,-5)],1.95,true);
