// 只有本栋门洞可以替代校园的室外边界。模型缺失时保留该楼原有碰撞。
function teachingHeight(b,x,z,foot,kit){
 const u=x-b.ox,v=z-b.oz;
 if(b.id==='zhumeng'&&foot<=b.nav.data.base+.28){
  // 外台阶整段按室外净空行走。走近门框时才切入室内，避免在台阶中线切换跳高。
  const [w,d]=b.nav.data.size;
  if(u<-.36||u>w+.36||v>d+.36)return null
 }
 return b.nav.height(u,v,foot,kit,walkJump.feet)
}
// 门厅由楼内导航接管，不能继续用室外的整块楼体。按首层门楣和上亮横档的实际
// 位置单独测头顶，横跳和原地起跳共用；越过门框后即恢复原楼层净空。
function entryBeamY(b,x,z,h){
 const {base,size:[w,d],hall}=b.nav.data;
 if(Math.abs(h-base)>.01)return Infinity;
 const u=x-b.ox,v=z-b.oz,r=walkBody.radius;
 if(b.id==='zhumeng'){
  if(Math.abs(v-(hall[0]+hall[1])/2)<1.65+r&&Math.min(u,w-u)>=-r&&Math.min(u,w-u)<.5+r)return base+2.7;
  if(Math.abs(u-w/2)<2.52+r&&Math.abs(v-d)<=.18+r)return base+2.7
 }else{
  const a=b.id==='yuanmeng'?w-u:u;
  const atBeam=(along,depth)=>Math.abs(along-3.692)<2.8515+r&&Math.abs(depth+.364)<.0625+r;
  if(atBeam(a,v)||atBeam(v,a))return base+2.228
 }
 return Infinity
}
function moveIndoors(tour,buildings,x,z){
 let b=tour.current,h=null;
 if(b)h=teachingHeight(b,x,z,tour.foot,tour.kit);
 else for(const item of Object.values(buildings)){
  const t=teachingHeight(item,x,z,0,false);
  if(t!=null){b=item;h=t;break}
 }
 if(h===null){
  const surface=outdoorLanding(x,z);
  if(!surface)return;
  const from=indoorFloorY(tour);
  if(from-surface.floor>walkBody.drop)walkJump.depart(from);
  tour.current=null;tour.foot=0;tour.surface=surface;tour.kit=false
 }else if(h<0)return;
 else{
  const from=indoorFloorY(tour);
  if(walkJump.airborne&&(h>walkJump.feet+.0001||walkJump.feet+walkBody.height>entryBeamY(b,x,z,h)+.0001))return;
  if(from-h>walkBody.drop)walkJump.depart(from);
  tour.current=b;tour.foot=h;tour.surface=null
 }
 let eye;
 if(!tour.current)eye=1.74+tour.surface.eyeBase;
 else if(tour.current.id==='zhumeng')eye=tour.foot+1.74-.10*Math.min(1,tour.foot);
 else{
  const {nav,ox,oz}=tour.current;
  const t=nav.entranceMix(x-ox,z-oz,tour.foot);
  eye=tour.foot+1.64;
  if(t<1)eye+=(1-t)*(1.74+cornerStepHeight(x,z)-eye)
 }
 pos.set(x,eye,z);
 return true
}

// 只向下寻找支撑。空中必须确实越过障碍，不能靠水平移动自动攀上去。
function outdoorLanding(x,z){
 const feet=walkJump.feet,step=walkJump.airborne?0:walkBody.step;
 const room=campusClearance(x,z,feet,step);
 if(!room)return null;
 const rise=cornerStepHeight(x,z);
 const ground=outdoorFloor(x,z,rise),floor=Math.max(ground,room.top);
 if(floor>feet+step+.0001||floor+walkBody.height>room.ceiling+.0001)return null;
 return {floor,eyeBase:room.top>ground?floor:rise,ceiling:room.ceiling,revision:collisionRevision}
}
