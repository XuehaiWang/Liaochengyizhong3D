// 自动导览路径、进度和暂停。
function routeFrame(t){
 const a=[ // 秒、东西、南北、航向、俯仰
  [0,-69,-.65,93,6],[3,-56,0,91,5],[7,-41,0,90,1],[13,-19,0,90,1],
  [16,-7,0,104,2],[18,-1,1.2,145,3],[20,0,6,177,4],[26,0,28,180,5],
  [32,0,50,180,10],[35,0,59,180,12],[39,0,72,179,3],[46,0,98,171,4],[49,0,106,144,9],
  [53,0,116,169,4],[57,0,132,178,1],[61,0,148,180,0],[68,0,175,177,2],[72,0,181,178,2],
  [76,0,184,271,2],[81,0,185,360,4]
 ];
 const j=clamp(a.findIndex(p=>t<=p[0]),1,a.length-1);
 const p=a[j-1],q=a[j],k=clamp((t-p[0])/(q[0]-p[0]),0,1),s=k*k*(3-2*k);
 return [mix(p[1],q[1],k),mix(p[2],q[2],k),mix(p[3],q[3],s)*rad,mix(p[4],q[4],s)*rad]
}
function tourStep(dt){
 elapsed=clamp(elapsed+dt,0,81);
 let [x,z,yaw,pitch]=routeFrame(elapsed);
 pos.set(x,1.78,z);camYaw=yaw;camPitch=pitch;changed=true;
 $('#progress').value=elapsed*1000/81;
 let title=elapsed<7?'西门':elapsed<19?'中心路':elapsed<31?'栋梁大道':elapsed<40?'玻璃连廊':elapsed<54?'教学区':elapsed<60?'精英大道':elapsed<74?'田径场':'回望教学区';
 $('#tourText').textContent=title+'　'+Math.floor(elapsed)+' / 81 秒';
 if(elapsed>=81){changeMode('walk');toast('已到田径场，现在可以自由步行')}
}
function pauseTour(){
 paused=!paused;$('#pause').innerHTML=svg(paused?'play':'pause');
}
$('#pause').onclick=pauseTour;$('#progress').oninput=e=>{elapsed=e.target.value*81/1000;tourStep(0)};
$('#stop').onclick=()=>changeMode('walk');
