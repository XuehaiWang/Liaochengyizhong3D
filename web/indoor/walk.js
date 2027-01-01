/* 使用同一份导出数据做门洞、家具和楼梯碰撞。内部坐标单位为米，高度为脚底。 */
function entranceEase(t){
 return t<=0?0:t>=1?1:t*t*(3-2*t)
}

// 以七级踏面的前缘和侧缘共同求高，走侧边时不会瞬间从地面升到平台。
// 西、南门尺寸与 portal 对应，东门尺寸来自精模 east_porch。
function porchHeight(run,offset,width,base=1.1){
 const front=(5.5+.18-run)/.36,side=(width/2+.105+7*.16+.08-offset)/.16;
 return base*Math.max(0,Math.min(1,front/7,side/7))
}
function eastPorchHeight(run,offset,base=1.1){
 const front=(2.85+.047/2-run)/.256,side=(6.83/2-offset)/.085;
 return Math.min(base,Math.max(0,base-1.046+(Math.min(front,side)+.5)*1.046/7))
}

class BuildingWalk{
 constructor(data){
  this.data=data;
  this.floors=Array.from({length:data.levels},(_,i)=>data.base+i*data.level);
  this.blocks=this.floors.map(()=>[]);
  this.stairs=(data.rooms||[]).filter(r=>r[0]===0&&r[4]==='stairs').map(r=>r[2]);
  // 斜梯和半层平台在 height() 里按踏步通行，没有导出到平层的 blocks。
  // 补上 services/stairs.py 中扶手轴线，含 5.5 厘米内缩及折返处的横栏。
  this.rails=[];
  for(const end of this.stairs){
   const {front,turn,end:back,flights:[[a,b],[c,d]]}=data.stair;
   const near=data.hall[0]-front+.055,far=data.hall[0]-back+.14,mid=data.hall[0]-turn-.055;
   const left=end-d+.055,right=end-a-.055,l=end-c-.055,r=end-b+.055;
   this.rails.push([left,far,left,near],[right,far,right,near],[left,far,right,far],
                   [l,mid,l,near],[r,mid,r,near],[l,mid,r,mid])
  }
  for(const [kind,part] of Object.entries(data.parts)){
   const fitout=['desks','men','women'].includes(kind);
   for(const [x,y,z,s,sx=1,,sz=1] of part.at){
    const list=this.blocks[Math.round((y-data.base)/data.level)];
    for(const [a,b,c,d] of part.blocks){
     const X=x+s*a*sx,Z=z+s*b*sz,U=x+s*c*sx,V=z+s*d*sz;
     list.push([Math.min(X,U),Math.min(Z,V),Math.max(X,U),Math.max(Z,V),fitout])
    }
   }
  }
 }
 floor(h){return Math.min(this.floors.length-1,Math.max(0,Math.round((h-this.data.base)/this.data.level)))}
 // 筑梦楼三处门阶的坡长不同。按实际脚底高度渐变，低于可侧向离开的高度仍用室外光。
 entranceMix(x,z,h){
  return entranceEase((h-.28)/(this.data.base-.28))
 }
 room(x,z,h){
  const [n,s]=this.data.hall;
  if(z>=n&&z<=s)return 'hall';
  return this.data.rooms.find(([i,a,b,side])=>i===this.floor(h)&&x>=a&&x<b&&side===(z<n?'N':'S'))?.[4]||'unknown'
 }
 // 返回 null 表示走室外逻辑，-1 表示撞墙。楼梯间用相邻踏步的连续包络，避免视点上下抖动。
 height(x,z,h,kit,feet=h){
  const {base,level,size:[w,d],hall:[north,south],stair}=this.data;
  const margin=.18,mid=(north+south)/2;
  const side=Math.abs(z-mid)<.82,front=Math.abs(x-w/2)<1.42;
  if(x<0||x>w||z<0||z>d){
   let t=null;
   if(side&&x<0&&x>=-5.72)t=porchHeight(-x,0,8.2,base);
   if(front&&z>d&&z<=d+5.72)t=porchHeight(z-d,0,12.49,base);
   if(x>w&&x<=w+3.10){
    const offset=Math.abs(z-mid),run=x-w;
    if(run<.168+margin&&offset>.85-margin&&offset<3.4)return -1;
    // 外沿和壁柱由室外碰撞接管，门框以内只开放真实的门洞。
    if(offset<=2.65)t=eastPorchHeight(run,offset,base)
   }
   if(t!==null)return h>base+.28||t>feet+.28?-1:t;
   // 首层外墙由室外实体判定，保留高层边界，避免矩形余量堵住北面棚柱后的夹道。
   if(h>base+.28||Math.hypot(Math.max(0,-x,x-w),Math.max(0,-z,z-d))<.20)return -1;
   return null
  }
  const floor=this.floor(h);
  if(z<north-stair.front){
   const right=this.stairs.find(end=>x>end-10&&x<end);
   if(right!=null){
    const u=right-x,t=north-z,[[l0,r0],[l1,r1]]=stair.flights;
    if(u<l0+margin||u>r1-margin||t>stair.end-.29)return -1;
    if(t<stair.turn+margin&&u>r0-margin&&u<l1+margin)return -1;
    const k=Math.min(1,(t-stair.front)/(stair.turn-stair.front));
    const phase=u<=r0?k/2:1-k/2;
    const flight=Math.round((h-base)/level-phase);
    if(flight<0||flight>=this.floors.length-1)return -1;
    const foot=base+(flight+phase)*level;
    return Math.abs(foot-h)>.28?-1:foot
   }
  }
  if(Math.abs(h-this.floors[floor])>.28)return -1;
  return this.passable(x,z,floor,kit,margin)
 }
 // 用于第三人称姿势和近距离击墙检测。门框、隔墙和可切换陈设与通行检测共用坐标。
 bodySpace(x,z,h,kit,emit,lift=0){
  if(lift<1.16)for(const [a,b,c,d] of this.rails){
   if(x<a-1||x>c+1||z<b-1||z>d+1)continue;
   emit(Math.max(a,Math.min(c,x))-x,Math.max(b,Math.min(d,z))-z,.051,-Infinity,1.16-lift)
  }
  for(const [a,b,c,d,extra] of this.blocks[this.floor(h)]){
   if((extra&&!kit)||x<a-1||x>c+1||z<b-1||z>d+1)continue;
   emit(Math.max(a,Math.min(c,x))-x,Math.max(b,Math.min(d,z))-z)
  }
 }
 passable(x,z,floor,kit,margin=.18){
  for(const [a,b,c,d,extra] of this.blocks[floor]){
   if(extra&&!kit)continue;
   if(x<=a-margin||x>=c+margin||z<=b-margin||z>=d+margin)continue;
   // 在门框和柱角按圆形身体到实体的最短距离判断，给斜向穿行留出实际净宽。
   const dx=Math.max(a-x,0,x-c),dz=Math.max(b-z,0,z-d);
   if(dx*dx+dz*dz<margin*margin)return -1
  }
  return this.floors[floor]
 }
}
