// 楼层图坐标换算。
const indoorHeadings=['北','东北','东','东南','南','西南','西','西北'];
function indoorFacing(yaw){
 const index=Math.round(yaw*4/Math.PI);
 return '朝'+indoorHeadings[(index%8+8)%8]
}

// 根据脚下高度定位，转身和后退不会改变平台上的提示。平面取距离最近的一层，
// 两层正中统一看下层，避免浮点舍入把不同的半层平台分配到不同侧。
function stairPosition(plan,nav,x,z,h){
 if(!nav.data.stair||h<nav.floors[0]||z>=nav.data.hall[0])return null;
 const zone=indoorZoneAt(plan,nav.floor(h),x,z);
 if(zone?.kind!=='stairs')return null;
 const level=(h-nav.floors[0])/nav.data.level,half=Math.round(level*2)/2;
 const exact=Math.abs(level-half)<1e-7?half:level;
 const lower=Math.floor(exact),progress=exact-lower,i=progress>.5?lower+1:lower;
 const low=(lower+1)+'F',high=(lower+2)+'F';
 const part=progress===0?'梯口':progress===.5?'半层平台':progress<.5?'下半段':'上半段';
 // 前平台和半层平台的上行侧相反。方向沿用清单中的双跑楼梯，不能套到其他建筑。
 const guide=progress===0?[lower>0?'西侧下 '+lower+'F':'',lower+1<nav.floors.length?'东侧上 '+high:''].filter(Boolean).join(' · '):
  progress===.5?'西侧上 '+high+' · 东侧下 '+low:
  progress<.5?'向北上平台 · 向南下 '+low:'向南上 '+high+' · 向北下平台';
 return {i,lower,progress,part,guide,name:zone.label+' '+(progress?low+'–'+high:low)}
}

function indoorPosition(data,i,x,z,yaw){
 const zone=indoorZoneAt(data,i,x,z);
 let place=zone?.label||'入口';
 if(zone?.kind==='room'){
  // 只按图中同排已开放的教室从西向东计数，避开待核隔间，不推测班号。
  const [west,north]=zone.rect;
  let ordinal=1;
  for(const other of data.zones){
   if(other.kind==='room'&&other.rect[1]===north&&other.rect[0]<west&&other.floors.includes(i))ordinal++
  }
  const row=data.id==='zhuimeng'?'':north===0?'北排 · ':'南排 · ';
  place=row+'西起第 '+ordinal+' 间教室'
 }
 return {zone,place,facing:indoorFacing(yaw)}
}
