// 眼点为原点，向前是 -Z。左右臂的运动都先在右侧空间求解，镜像由骨架外层完成。
function poseArm(arm,aspect,pose,movement){
 const {side}=arm;
 const {lift,sway,nod,reduced,wall,shoulder:twist,drive,turn,lean,brake,pace,run}=movement;
 const {guard,wind,hook,reach}=pose;
 const lead=pose.side===side;
 const hit=lead?reach:0,pull=lead?wind:0;
 const free=(1-guard)*(1-.68*wall);
 const swing=drive*side*free;
 const follow=turn*side*free;
 const arc=hook&&!reduced?Math.sin(hit*pi):0;
 const left=side===-1;
 const power=hit*(reduced?.73:1);
 const narrow=clamp((1.45-aspect)/.94,0,1);
 const ready=guard*(1-power);
 const cover=lead?0:reach;
 const retract=wall*(1-power);
 // 静止时左手稍靠前。准备出拳时对侧手护住下颌，摆拳沿外弧转入。
 const point=v(
  mix((left?.207:.211)-.021*ready+pull*.023-.015*cover,.031,power)+arc*(.106-.052*narrow)-sway*.012*side,
  mix((left?-.17:-.182)-.011*pull+.044*ready+.014*cover,-.044,power)+.017*arc+.012*lift-.006*nod,
  mix((left?-.347:-.313)+.026*pull+.015*ready+.017*cover,-.506,power)+.055*arc
 );
 point.x-=(narrow*.092+retract*.028)*(1-power);
 point.z+=retract*.065+power*(wall*.121+(hook?.049:0));
 point.y+=retract*.014+wall*power*.009+narrow*(1-power)*.055;
 // 横屏手机的底栏会挡住拇指。护手略抬高，出拳终点仍对准屏幕中心。
 if(movement.touch&&aspect>1)point.y+=(left?.018:.028)*(1-power);
 // 竖屏护手靠近画面边缘，不能遮住另一只拳的命中点。
 point.x+=narrow*(.019*ready+(.024+.021*wall)*cover);
 point.y-=narrow*(.032*ready+(.038+.018*wall)*cover);
 // 沿眼点到手腕的方向伸缩，抵消透视把深度变化放大成上下起伏的效果。
 const dz=narrow*(.078+.082*(1-power));
 const extension=(.009+.014*run)*swing+free*(.013*brake-.008*run);
 point.y+=point.y*extension/(dz-point.z);
 point.x+=extension*.23+free*(.005*pace-(.009-.011*narrow)*run-side*.011*lean)-.002*follow;
 point.y-=free*(.003*pace+.006*run);
 point.z-=extension;
 // 根据肩腕距离和臂长解肘关节，两段长度保持不变，上臂向外、向下弯。
 const shoulder=v(.188-.008*side*lean*free,-.186,-.018-.048*power-(.012+.014*run)*twist*side*free);
 const along=point.clone().sub(shoulder);
 const distance=along.length();along.normalize();
 const upper=.283,lower=.239;
 const offset=(upper*upper-lower*lower+distance*distance)/(2*distance);
 const pole=v(.51+.57*arc+(hook?.52*power:0)-.13*swing+free*(.18*run-.06*lean*side),-1,0);
 pole.addScaledVector(along,-pole.dot(along)).normalize();
 const elbow=shoulder.clone().addScaledVector(along,offset).addScaledVector(pole,Math.sqrt(Math.max(0,upper*upper-offset*offset)));
 const aim=point.clone().sub(elbow).normalize();
 aim.lerp(v(-.363-.17*arc-.12*run*free-.04*follow,.506+.12*ready,-.81),.57);
 aim.lerp(v(hook?-.51:-.22,.29,-.93),power*.57);
 const roll=mix((left?1.56:1.52)+.045*follow-.06*run*free-.075*side*lean*free-.06*ready,hook?1.38:1.57,power);
 // 竖屏整体后移，拳峰留在摇杆和出拳按钮上方。
 for(const p of [point,elbow,shoulder])p.z-=dz;
 const curl=clamp((left?.80:.84)-.035*pace*free+.055*run*free-.10*lift+.42*guard+.55*hit,0,1);
 arm.place(point,elbow,aim,roll,curl,shoulder)
}
