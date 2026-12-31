// 教学楼出入口。
function nearestIndoorEntrance(buildings){
 let score=Infinity,choice;
 for(const b of Object.values(buildings)){
  const {id,ox,oz,model}=b;
  const doors=model.data.doors||[[0,9.65],[71,9.65],[35.5,19.3]];
  for(const [x,z] of doors){
   const dx=ox+x-pos.x,dz=oz+z-pos.z,dist=Math.hypot(dx,dz);
   if(dist>(id==='zhumeng'?19:16))continue;
   const behind=dx*Math.sin(camYaw)-dz*Math.cos(camYaw);
   const cost=dist-.64*behind;
   if(cost<score){score=cost;choice=b}
  }
 }
 return choice
}

function enterIndoorBuilding(entry,go){
 if(!entry)return;
 if(entry.id!=='zhumeng'){
  const key=entry.id==='zhuimeng'?'chaseinside':'yuaninside';
  go(key);history.replaceState(null,'','#'+key);return
 }
 if(pos.z>=entry.oz+19.3){go('lobby');return}
 const west=pos.x<entry.ox;go('corridor');
 if(west){pos.x=entry.ox+2.9;camYaw=pi*.5}
}
