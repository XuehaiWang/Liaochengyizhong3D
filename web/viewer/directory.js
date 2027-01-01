// 地点清单、对照列表与菜单开关。
function closeMenus(){
 $('#directory').hidden=$('#about').hidden=true;$('#places').setAttribute('aria-expanded','false')
}
function toggle(id){
 const open=$(id).hidden;closeMenus();$(id).hidden=!open;
 if(id==='#directory')$('#places').setAttribute('aria-expanded',String(open));
}
document.querySelectorAll('.x').forEach(el=>el.onclick=closeMenus);
document.querySelectorAll('[data-mode]').forEach(el=>el.onclick=e=>changeMode(el.dataset.mode,e));
$('#places').onclick=()=>toggle('#directory');$('#help').onclick=()=>toggle('#about');
{
 const list=$('#placeList');
 const appendPlace=({id,index,name,compact})=>{
  const button=document.createElement('button');
  button.dataset.place=id;
  button.innerHTML='<b>'+String(index+1).padStart(2,'0')+'</b>'+name+svg('go');
  button.onclick=()=>{
   jump(id);
   if(compact&&!$('#radar').classList.contains('mini'))$('#minimap').click()
  };
  list.append(button)
 };
 appendPlace({id:'overview',index:-1,name:'全校鸟瞰'});
 for(const {title,places} of placeBook.groups){
  list.insertAdjacentHTML('beforeend','<div class="group">'+title+'</div>');
  places.forEach(appendPlace)
 }
}
{
 const el=document.createElement('button');
 el.innerHTML='<b>↗</b>桥侧看石拱'+svg('go');
 el.onclick=()=>{inspectionView('canal');history.replaceState(null,'','#canal')};
 $('#placeList').append(el)
}
$('#pending').onclick=()=>{
 let on=$('#pending').getAttribute('aria-pressed')!=='true';$('#pending').setAttribute('aria-pressed',String(on));
 highlight(on);home();closeMenus();toast(on?'待核体块已用浅橙色标出':'已关闭待核标记')
};
// 对照表和漫游共用一组片段定位码。移动、换模式和后退仍可自由操作。
function switchList(film){
 $('#placeList').hidden=film;$('#filmList').hidden=!film;
 $('#onFoot').setAttribute('aria-pressed',String(!film));
 $('#onFilm').setAttribute('aria-pressed',String(film))
}
$('#onFoot').onclick=()=>switchList(false);$('#onFilm').onclick=()=>switchList(true);
const filmAreas=[
 ['校门外 · 西门',['gate']],
 ['地理园与栋梁大道',['garden','link']],
 ['教学区与东侧停车棚',['courts','yards','parking']],
 ['圆梦楼南侧 · 九龙池',['poolcourt','pondswan','gardens']],
 ['运动区',['aerial','gym']]
];
for(const [area,keys] of filmAreas){
 const l=$('#filmList');
 l.insertAdjacentHTML('beforeend','<div class="group">'+area+'</div>');
 for(const key of keys){
  const view=filmViews[key],button=document.createElement('button');
  button.dataset.view=key;
  const type=view.label||(view.shot?'航拍':'地面');
  if(view.t)button.title='原片约 '+view.t;
  button.innerHTML='<b>'+type+'</b>'+view.name+svg('go');
  button.onclick=()=>{showFilm(key);if(location.hash!=='#'+key)history.replaceState(null,'','#'+key)};
  l.append(button)
 }
}
