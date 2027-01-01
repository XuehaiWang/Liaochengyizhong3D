// 步行圆柱决定脚下的路能否走通。另用当前姿势的蒙皮轮廓给肩、手、鞋留出余量，
// 只修正可见身体，不回写玩家坐标、步频或跳跃轨迹。距离和位移都在世界坐标系计算。
function personWallFit(group,body,bones,hip,points){
 const planes=[],v=new T.Vector3(),rest=new T.Quaternion();
 const joints=Object.values(bones);
 let shiftX=0,shiftZ=0;
 function obstacle(dx,dz,r=0,low=-Infinity,high=Infinity){
  const len=Math.hypot(dx,dz),d=len-r;
  if(d>1||len<1e-6)return;
  // 圆柱和墙角取朝向人体的切面。矮墙只限制与它同高的肢体。
  planes.push({x:dx/len,z:dz/len,d,low:low-.02,high:high+.02,limit:Infinity})
 }
 function fit(padding=.022){
  group.updateMatrixWorld(true);
  const yaw=group.rotation.y+body.rotation.y,c=Math.cos(yaw),s=Math.sin(yaw);
  let sole=Infinity;
  for(const p of planes)p.limit=Infinity;
  for(const i of points){
   body.getVertexPosition(i,v);
   sole=Math.min(sole,v.y);
   const x=c*v.x+s*v.z,z=c*v.z-s*v.x;
   for(const p of planes){
    if(v.y<p.low||v.y>p.high)continue;
    p.limit=Math.min(p.limit,p.d-padding-x*p.x-z*p.z)
   }
  }
  // 交替求各墙面所需的最小位移，兼顾垂直墙角和斜廊。
  let x=shiftX,z=shiftZ;
  for(let pass=0;pass<6;pass++){
   let excess=0;
   for(const p of planes){
    const over=x*p.x+z*p.z-p.limit;
    if(over<=0)continue;
    x-=over*p.x;z-=over*p.z;
    excess=Math.max(excess,over)
   }
   if(excess<.001)break
  }
  return {x,z,sole,clear:planes.every(p=>x*p.x+z*p.z<=p.limit+.004)}
 }
 function tuck(t){
  for(const bone of joints)bone.quaternion.slerp(rest,t);
  bones.pelvis.position.lerp(hip,t)
 }
 return function(space,dt,reset,grounded){
  // 贴墙时立即让位，离墙后平滑回中。转身时不能把修正量甩到墙里。
  const decay=reset?0:Math.exp(-dt*14);
  shiftX*=decay;shiftZ*=decay;
  const {x,y,z}=group.position,yaw=group.rotation.y,c=Math.cos(yaw),s=Math.sin(yaw);
  planes.length=0;
  space(x,z,y,obstacle);
  if(planes.length){
   // 贴近前方的墙时提前缩短拳程和跨步，减少手脚带动整个人后移。
   let close=0;
   for(const p of planes){
    const front=-p.x*s-p.z*c;
    if(front>0)close=Math.max(close,front*clamp((.8-p.d)/.62,0,1))
   }
   if(close>0)tuck(close*(.48+.38*body.morphTargetInfluences[0]));
   let result=fit();
   const distance=Math.hypot(result.x,result.z);
   if(!result.clear||distance>.20){
    tuck(result.clear?Math.min(.82,(distance-.20)*2.6):.72);
    result=fit(.013);
    if(result.clear&&Math.hypot(result.x,result.z)>.29){
     tuck(1);
     result=fit()
    }
   }
   if(!result.clear){
    // 双肩无法正向通过时侧身。仍放不下整个人的缝隙由跟随镜头切回人眼视点。
    const p=planes.reduce((a,b)=>a.d<b.d?a:b);
    const angle=Math.atan2(p.x,p.z)-yaw;
    body.rotation.y=angle-Math.round(angle/pi)*pi;
    result=fit(.012);
    if(!result.clear){
     tuck(1);
     result=fit(.012);
     if(!result.clear)return false
    }
   }
   if(grounded&&result.sole<0&&result.sole>-.04)body.position.y=-result.sole+.002;
   shiftX=result.x;shiftZ=result.z
  }
  body.position.x=shiftX*c-shiftZ*s;
  body.position.z=shiftX*s+shiftZ*c;
  return true
 }
}
