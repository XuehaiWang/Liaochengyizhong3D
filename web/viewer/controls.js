// 工具栏状态、提示和模式切换反馈。
function toast(s){$('#toast').textContent=s;$('#toast').hidden=false;clearTimeout(toastClock);toastClock=setTimeout(()=>$('#toast').hidden=true,2050)}
function ui(){
 if(mode!=='walk'||!groundLenses[selected])lens=0;
 if(mode!=='walk'||selected<44||selected>48)walkView.frameDetail(false);
 if(mode!=='orbit')study=null;
 $('#pins').setAttribute('aria-pressed',String(study?!!study.pins:showPins));
 document.querySelectorAll('#filmList button').forEach(b=>{
  const view=filmViews[b.dataset.view];
  b.classList.toggle('on',study===view||view.point===selected)
 });
 document.body.classList.toggle('ground',mode!=='orbit'||!!study);
 document.querySelectorAll('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.mode===mode));
 $('#stick').hidden=!(coarse&&walkView.freeLook());
 $('#vertical').hidden=!(coarse&&walkView.freeLook());
 $('#leap').hidden=mode!=='walk';
 $('#rise').hidden=$('#fall').hidden=mode!=='fly';
 $('#radar').hidden=!walkView.freeLook();
 $('#tourBar').hidden=mode!=='tour';
 $('#placeName').textContent=study?study.name:selected>=0?points[selected][0]:'地点导航';
 document.querySelectorAll('#placeList > button').forEach((el,i)=>el.classList.toggle('on',selected===i-1&&i>0));
 walkView.sync();
 const hint=walkView.freeLook()?walkView.hint():({
  orbit:coarse?'拖动旋转 / 双指缩放与平移 / 双击地面步行':'拖动旋转 / 滚轮缩放 / 右键平移 / 双击地面步行',
  tour:'西门 → 栋梁大道 → 田径场'
 })[mode];
 $('#hint').innerHTML=hint.split(' / ').join('<i></i>');
 changed=true
}
