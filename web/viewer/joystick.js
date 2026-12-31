// 触屏摇杆和垂直移动按钮。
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
 if(!stick.hasPointerCapture(e.pointerId))return;
 const r=stick.getBoundingClientRect(),x=e.clientX-r.x-r.width/2,z=e.clientY-r.y-r.height/2,dist=Math.max(31,Math.hypot(x,z));
 joy.x=x/dist;joy.z=-z/dist;$('#stick div').style.transform='translate('+joy.x*31+'px,'+(-joy.z*31)+'px)'
}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);joystick(e)};
stick.onpointermove=joystick;
stick.onlostpointercapture=()=>{joy.x=joy.z=0;$('#stick div').style.transform=''};
for(let sign of [-1,1]){
 let el=$(sign===1?'#rise':'#fall');
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);joy.lift=sign};
 el.onlostpointercapture=()=>joy.lift=0
}
