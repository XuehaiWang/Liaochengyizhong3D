// 南侧主席台。施工尺寸和登台边界都用同一份估算平面。
function buildGrandstand(){
 const p=stadiumPlan,top=p.foot+p.count*p.tread;
 const saved=showProxy;
 const wine=0x802635,cream=0xe6d4a0;
 const apron=sportsMarkings();
 const wingFront=p.front+.29,wingZ=p.z+(wingFront+p.back)/2,wingDepth=p.back-wingFront;
 const backZ=p.z+(p.curtain+p.back)/2,sideZ=p.z+(p.post+p.curtain)/2;
 apron.pitch(p.x,p.z+(p.back+1.18-p.apron)/2,p.half*2+1.4,p.back+1.18+p.apron,p.grade);
 trackSurface(faces(apron.paint,stone),'apron',0xb6a899);
 // 远景和下载失败时保留台阶，保证落脚处始终有几何体。
 showProxy='stadium';
 box(p.x,p.deck/2,p.z+(p.front+p.back)/2,p.wing*2,p.deck,p.back-p.front,cream);
 box(p.x,5.8,backZ,21.38,5.5,p.back-p.curtain,paper);
 box(p.x,5.43,p.z+p.curtain-.08,16.86,4.57,.16,0x629d9e);
 box(p.x,8.95,p.z+(p.back+.73)/2,19.6,.7,p.back-.56,wine);
 box(p.x,8.24,p.z+1.01,18.75,1.06,.42,slate);
 for(const s of [-1,1]){
  const x=p.x+s*(p.half+p.wing)/2,w=p.half-p.wing;
  box(x,3.34,wingZ,w,6.62,wingDepth,cream);
  box(x,6.8,wingZ,w+.28,.42,wingDepth+.4,wine);
  for(let j=-1;j<=1;j++)for(let y of [1.92,4.89])box(x+j*3.06,y,p.z+2.15,2.22,1.7,.12,glass);
  box(p.x+s*9.06,5.9,sideZ,1.05,5.78,p.curtain-p.post,white);
  for(let i=0;i<p.count;i++){
   const h=p.grade+(p.deck-p.grade)*(i+1)/p.count;
   box(p.x+s*(p.foot+(i+.5)*p.tread),h/2,p.z+p.front/2,p.tread,h,p.front,stone)
  }
  box(p.x+s*(top+p.wing)/2,p.deck/2,p.z+p.front/2,p.wing-top,p.deck,p.front,cream);
  forbid(x,wingZ,w,wingDepth+.18,true);
  forbid(p.x+s*9.55,sideZ,2.26,p.curtain-p.post+.26);
  forbid(p.x+s*(p.wing+p.foot)/2,p.z+.035,p.wing-p.foot,.16);
  forbid(p.x+s*(p.wing-.05),p.z+1.72,.09,3.42)
 }
 showProxy=saved;
 // 台口没有护栏。向下走出时进入自由落体，向上由实体台基挡住。
 forbid(p.x,backZ,2*p.wing,p.back-p.curtain,true);
 const [a,b]=p.bars;
 for(const [u,w] of [[2.46,4.92],[8.87,2.54]])forbid(a+u,b,w+.13,.16)
}

// 先检查下一步的支撑面。高低差在正常踏步范围内时沿坡行走，走出敞开台沿时保留原高度。
// 镜头试探不能改变跳跃次数，也不能穿过脚下的实体台基。
function crossStandEdge(x,z,probe=false){
 const p=stadiumPlan;
 if(z<p.z-2||z>p.z+p.back||Math.abs(x-p.x)>p.wing+2)return true;
 const from=stadiumHeightAt(pos.x,pos.z),to=stadiumHeightAt(x,z);
 if(from===null||to===null)return true;
 if(to>from+.21&&to>walkJump.feet+.21)return false;
 if(!probe&&from-to>.26)walkJump.depart(from);
 return true
}

function stadiumHeightAt(x,z){
 const p=stadiumPlan,u=Math.abs(x-p.x),v=z-p.z;
 if(u<=p.wing&&v>=0&&v<=p.back){
  // 台口盖板向外挑约 11 厘米，留出角色脚掌的支撑半径。
  if(v>=p.front-.38)return p.deck;
  return p.grade+(p.deck-p.grade)*clamp(((u-p.foot)/p.tread+.5)/p.count,0,1)
 }
 if(u<=p.half+.7&&v>=-p.apron&&v<=p.back+1.18)return p.grade;
 if(Math.abs(x-p.sand[0])<=p.sandWidth/2+.08&&Math.abs(z-p.sand[1])<=p.sandLength/2+.08)return .132;
 const dx=Math.abs(x-fx)-straight,dz=Math.abs(z-fz);
 if(dx<=0&&dz<=35)return .102;
 const r=Math.hypot(Math.max(dx,0),dz);
 if(dx>0&&r<inner)return .083;
 return r<=inner+laneCount*laneWidth+.036 ? .068 : null
}
