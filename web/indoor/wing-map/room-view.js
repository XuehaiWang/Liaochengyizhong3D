// 以 10 × 8 米的教室模板为基准。后排桌沿和门把手之间取中点，
// 正对课桌间的过道，右移可直接穿过后门。北侧教室旋转半周。
function classroomView({rect:[a,b,c,d],row},seated=false){
 const s=row==='S'?1:-1,sx=(c-a)/10,sz=(d-b)/8;
 const view={x:(s>0?a:c)+s*sx*(seated?4.86:8.71),z:(s>0?b:d)+s*sz*5.02,
  yaw:-s*Math.PI/2,pitch:seated?-Math.atan2(.43,.485*sx):-.075};
 // 窗边第三排靠过道的单桌中心在 Z=6.125-.613/2。脚下落点始终留在过道。
 if(seated)view.seat={offset:s*sz*(5.8185-5.02),width:sz};
 return view
}

// 卫生间和电梯只开放至走廊。沿走廊向西退开，从侧面看清门和门牌。
// 地图展开时，将门牌投到面板旁的空白处。仅在点选时调整视角。
function facilityView(plan,i,{kind,rect:[a,,c,d]},frame){
 const offset=3.4,back=2.68,x=(a+c)/2-offset,z=d+back;
 const note=kind==='wc'?'卫生间外 · 隔间待核':'电梯外 · 点楼层按钮换层';
 const sign=plan.signs?.find(s=>s.floor===i+1&&s.kind===kind&&s.x>=a&&s.x<c);
 if(!frame||!sign)return {x,z,yaw:Math.atan2(offset,back),pitch:0,note};
 const {width,height,covered,fov}=frame;
 const gap=Math.min((width-covered)/2,(width>height ? .16 : .07)*height);
 const tx=Math.max(width/2,covered+gap);
 // 窄横屏右上角还有天气按钮。
 const ty=width>height&&covered>width*.65 ? .38 : .28;
 const tan=Math.tan(fov*Math.PI/360);
 const right=(2*tx-width)/height*tan,up=(1-2*ty)*tan;
 // 由门牌相对眼睛的高度和目标屏幕射线反求偏航、俯仰。
 const dx=sign.x-x,dz=z-sign.z,dy=sign.y-(plan.base+i*plan.level+1.64);
 const range=Math.hypot(dx,dz);
 const depth=Math.hypot(range,dy)/Math.hypot(1,right,up);
 const turn=Math.asin(Math.min(1,depth*right/range));
 const yaw=Math.atan2(dx,dz)-turn;
 const pitch=Math.atan2(dy,range*Math.cos(turn))-Math.atan(up);
 return {x,z,yaw,pitch,note}
}
