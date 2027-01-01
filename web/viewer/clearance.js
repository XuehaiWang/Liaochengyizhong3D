// 室外碰撞以竖直圆柱近似身体，单位为米。平地、可踩的顶面及头顶的底面分别判定。
const walkBody={radius:.20,height:1.78,step:.24,drop:.26};
const campusClearance=(()=>{
 // 按八米网格筛选，避免每个移动分步和镜头探针都扫描全校。
 const cells=new Map(),key=(a,b)=>a*1024+b,cell=x=>Math.floor(x/8);
 let boxes=-1,lines=-1,trees=-1,revision=-1;
 function index(a,b,c,d,item){
  for(let i=cell(a);i<=cell(c);i++)for(let j=cell(b);j<=cell(d);j++){
   const k=key(i,j);
   if(!cells.has(k))cells.set(k,[]);
   cells.get(k).push(item)
  }
 }
 function rebuild(){
  cells.clear();
  for(const [a,b,c,d,top,bottom,r] of blocks){
   const shape=r?{x:(a+c)/2,z:(b+d)/2,r,top,bottom}:{a,b,c,d,top,bottom};
   index(a-.35,b-.35,c+.35,d+.35,shape)
  }
  for(const f of fenceSegments)index(f.left,f.north,f.right,f.south,f);
  // 树木记录已经包含步行余量，镜头探针用自己的半径。
  for(const [x,z,r] of trunks)index(x-r-.15,z-r-.15,x+r+.15,z+r+.15,
   {x,z,r:r-walkBody.radius,tree:true,top:Infinity,bottom:-Infinity});
  revision=collisionRevision;
  boxes=blocks.length;lines=fenceSegments.length;trees=trunks.length
 }
 function touches(p,x,z,radius){
  if(p.a!==undefined){
   const dx=x-clamp(x,p.a,p.c),dz=z-clamp(z,p.b,p.d);
   return dx*dx+dz*dz<radius*radius
  }
  const dx=x-p.x,dz=z-p.z;
  if(!p.inv)return dx*dx+dz*dz<(p.r+(p.tree?Math.min(radius,walkBody.radius):radius))**2;
  if(p.flat){
   const along=Math.max(0,Math.abs((dx*p.dx+dz*p.dz)*p.scale-p.half)-p.half);
   const across=Math.max(0,Math.abs((dx*p.dz-dz*p.dx)*p.scale)-p.flat);
   return along*along+across*across<radius*radius
  }
  const t=clamp((dx*p.dx+dz*p.dz)*p.inv,0,1);
  // 旧线段半径已含落点余量，窄边也要留出玩家半径。
  const r=Math.max(radius,p.r-.35+radius);
  return (dx-t*p.dx)**2+(dz-t*p.dz)**2<r*r
 }
 function prepare(){
  if(revision!==collisionRevision||boxes!==blocks.length||lines!==fenceSegments.length||trees!==trunks.length)rebuild()
 }
 function clearance(x,z,feet,step=0,radius=walkBody.radius,height=walkBody.height){
  if(!inside(x,z,platform)&&!inside(x,z,pathOnBridge)&&!inside(x,z,westLanding))return null;
  prepare();
  let top=-Infinity,ceiling=Infinity;
  const list=cells.get(key(cell(x),cell(z)));
  if(list)for(const p of list){
   // 同一格内可能有几十段坡梁，已被更近顶面或梁底覆盖的段无需再算距离。
   if(p.top<=top||p.bottom>=ceiling)continue;
   if(!touches(p,x,z,radius))continue;
   if(p.top<=feet+step+.0001)top=Math.max(top,p.top);
   else if(p.bottom>=feet+height-.0001)ceiling=Math.min(ceiling,p.bottom);
   else return null
  }
  if(top+height>ceiling+.0001)return null;
  return {top,ceiling}
 }
 // 获取一米内障碍物的最近点与相对高度。只检查脚底以上的实体，站在台上时不被台面推开。
 const seen=new Set();
 clearance.bodySpace=function(x,z,feet,emit){
  prepare();seen.clear();
  for(let i=cell(x-1);i<=cell(x+1);i++)for(let j=cell(z-1);j<=cell(z+1);j++){
   const list=cells.get(key(i,j));
   if(!list)continue;
   for(const p of list){
    if(p.top<=feet+.006||p.bottom>=feet+1.82||seen.has(p))continue;
    seen.add(p);
    let dx,dz,r=0;
    if(p.a!==undefined){
     dx=clamp(x,p.a,p.c)-x;dz=clamp(z,p.b,p.d)-z
    }else{
     dx=p.x-x;dz=p.z-z;
     if(p.inv){
      const t=clamp(-(dx*p.dx+dz*p.dz)*p.inv,0,1);
      dx+=t*p.dx;dz+=t*p.dz;
      if(p.flat){
       const u=-p.dz*p.scale,v=p.dx*p.scale;
       const w=clamp(-dx*u-dz*v,-p.flat,p.flat);
       dx+=u*w;dz+=v*w
      }else r=Math.max(0,p.r-.35)
     }else r=p.r
    }
    if(dx*dx+dz*dz<(1+r)**2)emit(dx,dz,r,p.bottom-feet,p.top-feet)
   }
  }
 };
 return clearance
})();
