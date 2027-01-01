// 各区域只登记一次地点。英文键用于链接与跳转，顺序只影响菜单编号和旧版 points 兼容接口。
function createPlaceBook(reserved=[]){
 const all=[],groups=[],points=[],byKey=new Map(),taken=new Set(reserved);
 function group(title,rows,defaults={}){
  const places=[],keys=new Map();
  for(const [id,name,x,z,px,py,pz,options] of rows){
   const place={...defaults,...options,id,name,index:all.length+places.length,pose:[x,z,px,py,pz]};
   if(!name||!place.pose.every(Number.isFinite))throw new Error('地点名称或坐标无效 '+id);
   for(const key of place.alias?[id,place.alias]:[id]){
    if(typeof key!=='string'||!/^[a-z][a-z0-9-]*$/.test(key))throw new Error('地点键无效 '+key);
    if(taken.has(key)||byKey.has(key)||keys.has(key))throw new Error('地点键重复 '+key);
    keys.set(key,place)
   }
   places.push(place)
  }
  for(const [key,place] of keys)byKey.set(key,place);
  for(const place of places)points.push([place.name,...place.pose]);
  all.push(...places);groups.push({title,places})
 }
 function get(key){return typeof key==='number'?all[key]:byKey.get(key)}
 return {group,groups,points,get}
}
const placeBook=createPlaceBook(['overview','canal','tsinghua',...Object.keys(filmViews),...Object.keys(indoorTourRoutes().routes)]);
const points=placeBook.points;

// adjust 仅覆盖需要随画幅变化的坐标，保留对照机位提供的自定义取景。
function placePose(place,aspect,override){
 const [x,z,px,py,pz]=override||place.pose,base={x,z,px,py,pz};
 return {...base,...place.adjust?.(aspect,!!override,base)}
}
