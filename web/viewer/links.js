// 直达链接与浏览器历史。
// 对照页记录位置与目标（米），可附加光照编号及落叶开关。旧的六项链接沿用当前光照。
function inspectionView(key){
 if(key==='canal'){
  const d=clamp(1.52*oh/ow,1,3);
  const {cx,cz}=canalBridge;
  key='look='+[mix(cx,-100,d),1.67+2.48*d,mix(cz,-20,d),-108,.3,0].join(',')
 }
 if(key==='tsinghua'){
  const distance=Math.max(1.02,1.53*oh/ow);
  key='look='+(-47.2-distance)+',1.73,-9.91,-47.15,1.73,-9.91'
 }
 if(!key.startsWith('look='))return false;
 const fields=key.slice(5).split(',');
 if((fields.length!==6&&fields.length!==8)||fields.some(s=>!s.trim()||!Number.isFinite(+s)))return false;
 const [x,y,z,tx,ty,tz,light=seasonLight,winter=0]=fields.map(Number);
 if(![0,1,2].includes(light)||![0,1].includes(winter))return false;
 if(x< -420||x>510||y<1.6||y>370||z< -330||z>518||Math.max(Math.abs(tx),Math.abs(ty),Math.abs(tz))>2150)return false;
 if(Math.hypot(tx-x,ty-y,tz-z)<.01)return false;
 Zhu.reset();treeCover(!!winter);stopInput();closeMenus();
 if(fields.length===8)chooseLighting(light);
 animated=null;mode='fly';atHome=false;selected=-1;pos.set(x,y,z);
 camYaw=Math.atan2(tx-x,z-tz);camPitch=Math.atan2(ty-y,Math.hypot(tx-x,tz-z));
 ui();
 if(!$('#radar').classList.contains('mini'))$('#minimap').click();
 return true
}
function openView(){
 const key=location.hash.slice(1);
 if(key==='overview'){home();return}
 if(inspectionView(key)||Zhu.go(key))return;
 const locations={walk:0,forecourt:4,elite:15,basketball:18,gymfront:19,gymwest:23,entries:25,chasehall:26,yuanhall:27,xingzhihall:28,rivershed:29,arbor:30,eastpath:31,baywest:32,chaselane:33,easttrees:34,westbridge:35,westbank:36,buildlane:37,courtpath:38,netnorth:39,netwest:40,flowerwalk:41,gardenway:42,trackrail:43,guard:44,plaques:45,window:46,duty:47,schoolwall:48,westgate:0,shelter:parkingShot+1,pool:22,globe:5,avenue:6,yuan:8,chase:9,zhumeng:14,west:13,stadium:16,grandstand:17,onstage:49,onbridge:50,willows:51,courtyard:12};
 if(Object.hasOwn(locations,key)){
  treeCover(false);jump(locations[key],true);
  if(!$('#radar').classList.contains('mini'))$('#minimap').click()
 }
 else if(Object.hasOwn(filmViews,key)){showFilm(key);switchList(key!=='parking')}
 else if(!key)home()
}
document.querySelectorAll('[data-approach]').forEach(el=>el.onclick=()=>{
 history.replaceState(null,'','#'+el.dataset.approach);openView()
});
window.addEventListener('hashchange',()=>{
 if(arrival.active)location.reload();else openView()
});
