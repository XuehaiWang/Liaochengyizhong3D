// 步行、飞行、导览模式切换。
function stopInput(){
 keys.clear();activePointers.clear();joy.x=joy.z=joy.lift=0;$('#stick div').style.transform=''
}
function changeMode(next,event){
 if(Zhu.inView()&&next==='walk'){closeMenus();return}
 Zhu.reset();
 closeMenus();stopInput();animated=null;
 if(next==='orbit'){home();return}
 if(next==='walk'){
  if(mode==='orbit'&&atHome){jump('westgate');return}
  if(mode==='orbit')setWalk(focus.x,focus.z);
  else setWalk(pos.x,pos.z);
 }else if(next==='fly'){
  if(mode==='orbit'){
   pos.copy(focus).addScaledVector(direction(),-Math.min(distance*.68,181));
   pos.y=Math.max(29,pos.y);camPitch=clamp(camPitch,-1.42,-.28)
  }else if(mode!=='fly'){pos.y=31;camPitch=-.53}
  mode='fly';atHome=false;selected=-1
 }else if(next==='tour'){mode='tour';atHome=false;paused=false;elapsed=0;selected=-1;$('#pause').innerHTML=svg('pause');tourStep(0)}
 ui();
 if(next==='fly')walkView.enterFlight(event)
}
