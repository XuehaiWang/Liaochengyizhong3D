// 室内位置和楼层提示。
function setIndoorHidden(el,hidden){
 if(el.hidden!==hidden)el.hidden=hidden
}
function setIndoorPressed(el,pressed){
 const value=String(pressed);
 if(el.getAttribute('aria-pressed')!==value)el.setAttribute('aria-pressed',value)
}
function setIndoorText(el,text){
 if(el.textContent!==text)el.textContent=text
}

function showIndoorStatus({current,foot,kit,lecture},active,entry,names,roomName,plan,seated){
 setIndoorHidden($('#inside'),!active);
 setIndoorHidden($('#entry'),!entry);
 if(entry)setIndoorText($('#entryName'),'走进'+names[entry.id]);
 setIndoorHidden($('#radar'),active||!['walk','fly'].includes(mode));
 document.body.classList.toggle('indoors',active);
 if(!active)return;
 const {id,nav,ox,oz}=current,stair=plan.currentStair(),i=stair?.i??nav.floor(foot),x=pos.x-ox,z=pos.z-oz;
 const wing=id!=='zhumeng';
 const region=wing?nav.zone(x,z,i):null;
 const name=stair?stair.name:wing?(region?.label||'入口'):
  x<0?'西门':x>71?'东门':z>19.3?'南门':roomName[nav.room(x,z,foot)];
 const title=names[id]+' · '+name;
 setIndoorText($('#roomName'),title);
 const evidence=stair?stair.part+' · '+indoorFacing(camYaw)+' · 楼梯走向示意':
  wing?(region?.kind==='room'?'按考场推定教室 · 门位与尺寸估算':
  region?.kind==='hall'?'分区据考场图 · 门位及外观示意':'通道位置推定 · 尺寸估算'):
  (i<2?'一二层隔间待核':'按校方考场图推定分区')+' · 尺寸为估算';
 setIndoorText($('#roomSource'),evidence);
 setIndoorPressed($('#kit'),kit);
 setIndoorText($('#kit'),kit?'陈设示意 · 开':'陈设示意 · 关');
 setIndoorHidden($('#deskSetting'),!kit||!(wing?region?.kind==='room':nav.room(x,z,foot)==='classroom'));
 setIndoorText($('#seat'),seated?'回到后排':'坐到窗边');
 setIndoorPressed($('#daily'),!lecture);
 setIndoorPressed($('#lecture'),lecture);
 setIndoorText($('#placeName'),'地点导航');
 setIndoorHidden($('#floorPlan'),!current.plan);
 plan.paintPlan(stair);
 document.querySelectorAll('[data-floor]').forEach(el=>setIndoorPressed(el,Number(el.dataset.floor)===i))
}
