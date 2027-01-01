// 工具栏状态、提示和模式切换反馈。
function toast(s){$('#toast').textContent=s;$('#toast').hidden=false;clearTimeout(toastClock);toastClock=setTimeout(()=>$('#toast').hidden=true,2050)}
function ui(){
 const place=placeBook.get(selected);
 if(mode!=='walk'||!groundLens(selected))lens=0;
 if(mode!=='walk'||!place?.detail)walkView.frameDetail(false);
 if(mode!=='orbit')study=null;
 $('#pins').setAttribute('aria-pressed',String(study?!!study.pins:showPins));
 document.querySelectorAll('#filmList button').forEach(b=>{
  const view=filmViews[b.dataset.view];
  b.classList.toggle('on',study===view||(!!place&&view.point===place.id))
 });
 document.body.classList.toggle('ground',mode!=='orbit'||!!study);
 document.querySelectorAll('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.mode===mode));
 $('#stick').hidden=!(coarse&&walkView.freeLook());
 $('#vertical').hidden=!(coarse&&walkView.freeLook());
 $('#leap').hidden=mode!=='walk';
 $('#rise').hidden=$('#fall').hidden=mode!=='fly';
 $('#radar').hidden=!walkView.freeLook();
 $('#tourBar').hidden=mode!=='tour';
 $('#placeName').textContent=study?study.name:place?.name??'地点导航';
 document.querySelectorAll('#placeList > button').forEach(el=>el.classList.toggle('on',!!place&&el.dataset.place===place.id));
 walkView.sync();
 const hint=walkView.freeLook()?walkView.hint():({
  orbit:coarse?'拖动旋转 / 双指缩放与平移 / 双击地面步行':'拖动旋转 / 滚轮缩放 / 右键平移 / 双击地面步行',
  tour:'西门 → 栋梁大道 → 田径场'
 })[mode];
 $('#hint').innerHTML=hint.split(' / ').join('<i></i>');
 changed=true
}
