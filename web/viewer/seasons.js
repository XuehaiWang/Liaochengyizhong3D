// 树冠和光照切换。
let leafless=false;
function treeCover(winter){
 if(leafless===winter)return;
 leafless=winter;
 for(let m of seasons.crown)m.visible=!winter;
 for(let m of seasons.twigs)m.visible=winter;
 $('#trees').setAttribute('aria-pressed',String(winter));
 renderer.shadowMap.needsUpdate=true;changed=true
}
$('#trees').onclick=()=>{treeCover(!leafless);toast(leafless?'落叶后 · 显示树枝':'绿荫 · 显示树冠')};
function chooseLighting(value){
 setLighting(value);
 const name=['晴日','夕照','白模'][seasonLight];
 $('#mood').innerHTML=svg(['sun','dusk','orbit'][seasonLight])+'<span>'+name+'</span>';
 $('#mood').setAttribute('aria-label',name+'，切换晴日、夕照和白模（M）');
 changed=true
}
$('#mood').onclick=()=>chooseLighting((seasonLight+1)%3);
