// 复位、指北、缩放和地标开关。
$('#home').onclick=()=>{closeMenus();home()};
$('#north').onclick=()=>{
 releaseLens();
 if(mode==='tour')changeMode('walk');
 animated={yaw:camYaw,delta:Math.atan2(Math.sin(-camYaw),Math.cos(camYaw)),start:performance.now()};atHome=false
};
$('#plus').onclick=()=>zoom(.8);$('#minus').onclick=()=>zoom(1.25);
$('#pins').onclick=()=>{
 if(mode!=='orbit'){showPins=true;home();toast('地标显示在鸟瞰模式中')}
 else if(study){study.pins=!study.pins;ui();return}
 else showPins=!showPins;
 $('#pins').setAttribute('aria-pressed',String(showPins));changed=true
};
