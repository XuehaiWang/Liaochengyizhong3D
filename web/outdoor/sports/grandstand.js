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
 const canopyZ=p.z+(p.back+.73)/2,depth=p.back-.56;
 box(p.x,8.95,canopyZ,19.6,.7,depth,wine);
 // 精模 stage.py 的挑板、口沿条屏和三道过梁分层，台口中央仍能从前沿跳下。
 forbid(p.x,canopyZ,19.22,depth-.29,false,8.887,8.561);
 forbid(p.x,canopyZ,19.59,depth,false,9.2305,8.8175);
 forbid(p.x,canopyZ,19.68,depth+.06,false,9.3005,9.2075);
 forbid(p.x,p.z+1.013,18.75,.417,false,8.7665,7.7075);
 forbid(p.x,p.z+.805,18.855,.178,false,7.7545,7.6995);
 for(const v of [p.post+.15,(p.post+p.curtain+.14)/2,p.curtain-.35])
  forbid(p.x,p.z+v,18.4,.331,false,8.5745,8.3335);
 box(p.x,8.24,p.z+1.01,18.75,1.06,.42,slate);
 for(const s of [-1,1]){
  const x=p.x+s*(p.half+p.wing)/2,w=p.half-p.wing;
  box(x,3.34,wingZ,w,6.62,wingDepth,cream);
  box(x,6.8,wingZ,w+.28,.42,wingDepth+.4,wine);
  for(let j=-1;j<=1;j++)for(let y of [1.92,4.89])box(x+j*3.06,y,p.z+2.15,2.22,1.7,.12,glass);
  box(p.x+s*9.055,5.9,sideZ,.85,5.78,p.curtain-p.post,white);
  box(p.x+s*10.23,3.36,sideZ,1.055,.60,p.curtain-p.post,cream);
  for(let i=0;i<p.count;i++){
   const h=p.grade+(p.deck-p.grade)*(i+1)/p.count;
   box(p.x+s*(p.foot+(i+.5)*p.tread),h/2,p.z+p.front/2,p.tread,h,p.front,stone)
  }
  box(p.x+s*(top+p.wing)/2,p.deck/2,p.z+p.front/2,p.wing-top,p.deck,p.front,cream);
  forbid(x,wingZ,w,wingDepth+.18,true,6.65);
  forbid(x,wingZ,w+.28,wingDepth+.43,false,7.01,6.49);
  // 台侧实墙、壁柱与外侧低墙分别沿模型边缘布置，只有低墙允许跳上。
  forbid(p.x+s*9.055,sideZ,.85,p.curtain-p.post,false,8.79);
  for(const v of [p.post+.15,(p.post+p.curtain+.14)/2,p.curtain-.35]){
   box(p.x+s*9.055,5.9,p.z+v,1.16,5.69,.568,white);
   forbid(p.x+s*9.055,p.z+v,1.16,.568,false,8.745);
   forbid(p.x+s*9.055,p.z+v,1.32,.84,false,8.5325,8.2515)
  }
  forbid(p.x+s*10.23,sideZ,1.055,p.curtain-p.post,false,3.661);
  // 外梯斜栏随各级踏面抬高，不在梯脚和平台之间竖整片挡墙。
  for(let i=0;i<p.count;i++){
   const u=p.foot+(i+.5)*p.tread,h=p.grade+(p.deck-p.grade)*(i+.5)/p.count;
   if(!(i%3))cyl(p.x+s*u,h+.542,p.z+.042,.027,1.085,slate);
   forbid(p.x+s*u,p.z+.042,p.tread,.18,false,h+1.119)
  }
  for(const lift of [.665,1.085]){
   beam([p.x+s*p.foot,p.grade+lift,p.z+.042],[p.x+s*top,p.deck+lift,p.z+.042],.034,slate);
   box(p.x+s*(top+p.wing)/2,p.deck+lift,p.z+.042,p.wing-top,.068,.068,slate);
   box(p.x+s*(p.wing-.05),p.deck+lift,p.z+1.72,.068,.068,3.42,slate)
  }
  for(const u of [top,top+1,p.wing-.05])cyl(p.x+s*u,p.deck+.542,p.z+.042,.027,1.085,slate);
  for(const v of [1.17,2.16,3.34])cyl(p.x+s*(p.wing-.05),p.deck+.542,p.z+v,.027,1.085,slate);
  forbid(p.x+s*(top+p.wing)/2,p.z+.042,p.wing-top,.18,false,p.deck+1.119);
  forbid(p.x+s*(p.wing-.05),p.z+1.72,.09,3.42,false,p.deck+1.117)
 }
 // 台口没有护栏。向下走出时进入自由落体，向上由实体台基挡住。
 forbid(p.x,backZ,2*p.wing,p.back-p.curtain,true,8.707);
 const [a,b]=p.bars;
 // 与 stadium/grounds.py 共用三档单杠的间距与高度。横杆下可走，立柱仍挡人。
 for(let i=0;i<4;i++){
  const h=1.86+Math.min(i,2)*.29;
  cyl(a+i*1.64,(h+.158)/2,b,.056,h+.158,0x287266);
  forbidRound(a+i*1.64,b,.092,.18);
  forbidRound(a+i*1.64,b,.056,h+.158);
  forbidRound(a+i*1.64,b,.069,h+.051,h-.051);
  if(i<3){
   box(a+(i+.5)*1.64,h,b,1.64,.038,.038,slate);
   forbid(a+(i+.5)*1.64,b,1.64,.038,false,h+.019,h-.019)
  }
 }
 for(let j=0;j<3;j++)cyl(a+7.6+j*1.27,1.35,b,.061,2.7,0x287266);
 for(let i=0;i<9;i++)box(a+8.87,.38+i*.267,b,2.54,.046,.046,slate);
 forbid(a+8.87,b,2.67,.16,false,2.756);
 showProxy=saved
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
