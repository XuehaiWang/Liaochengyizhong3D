// 触屏摇杆和垂直移动按钮。
let stickPointer=null;
const stick=$('#stick');
$('#strike').onclick=()=>{if(!arrival.active)walkView.punch()};
$('#leap').onpointerdown=e=>{
 if(arrival.active||e.button!==0)return;
 e.preventDefault();
 walkJump.takeOff()
};
// 键盘和辅助设备触发的 click 没有触摸序列。
$('#leap').onclick=e=>{if(!arrival.active&&e.detail===0)walkJump.takeOff()};
function joystick(e){
 if(stickPointer!==e.pointerId||!stick.hasPointerCapture(e.pointerId))return;
 const r=playPoint(e,stick.getBoundingClientRect()),x=r.x-r.width/2,z=r.y-r.height/2;
 const radius=(r.width-44)/2,dist=Math.max(radius,Math.hypot(x,z));
 joy.x=x/dist;joy.z=-z/dist;$('#stick div').style.transform='translate('+joy.x*radius+'px,'+(-joy.z*radius)+'px)'
}
stick.onpointerdown=e=>{
 if(stickPointer!=null)return;
 stickPointer=e.pointerId;stick.setPointerCapture(e.pointerId);joystick(e)
};
stick.onpointermove=joystick;
function releaseStick(){
 if(stickPointer!=null&&stick.hasPointerCapture(stickPointer))stick.releasePointerCapture(stickPointer);
 stickPointer=null;joy.x=joy.z=0;$('#stick div').style.transform=''
}
stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{
 if(e.pointerId===stickPointer)releaseStick()
};
for(let sign of [-1,1]){
 let el=$(sign===1?'#rise':'#fall');
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);joy.lift=sign};
 el.onlostpointercapture=()=>joy.lift=0
}
