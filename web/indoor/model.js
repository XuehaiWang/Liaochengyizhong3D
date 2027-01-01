/* 校园 GLB 共用加载与校验。教学楼按构件实例装配，西门按节点及内嵌材质装配。
   网站按相对路径加载相同的文件，离线版由 build.mjs 注入二进制。 */
const INDOOR_PACK=null;

async function loadBuilding(id){
 const {data,sections}=await loadTeachingSections(id);
 await modelPrep.pause();
 const nav=id==='zhumeng'?new BuildingWalk(data):new WingWalk(data);
 const group=new T.Group(),materials=new Map(),furniture=[],lights=[];
 const [ox,,oz]=sitePlan[{zhumeng:'build',zhuimeng:'chase',yuanmeng:'yuanN'}[id]];
 group.name=data.name||'筑梦楼';group.position.set(ox,0,oz);
 const fade={value:0};
 const stationery=classroomStationery(group);
 const material=indoorMaterialFactory(data,nav,materials,fade,stationery);
 for(const {g,attr} of sections)await mountIndoorInstances(group,data,g,attr,material,furniture,lights);
 await modelPrep.pause();
 const doors=indoorDoors(group,data);
 const selectInstances=indoorVisibility(group);
 await modelPrep.pause();
 const labels=typeof corridorSigns==='function'?corridorSigns(data):data;
 const atlas=await prepareClassroomArt(group,labels);
 await modelPrep.pause();
 studyDetails(data.parts.desks.at,furniture,group);
 const chooseRooms=classroomVisibility(data.parts.desks.at,furniture,ox,oz,data.level);
 const batches=furniture.map(([mesh,slots])=>({mesh,slots,shown:[]}));
 let lastMix;
 await modelPrep.pause();
 if(labels.signs&&typeof wingSigns==='function')wingSigns(group,labels,atlas);
 await modelPrep.warm(group);
 scene.add(group);retireProxy(id);
 renderer.shadowMap.needsUpdate=true;
 return {data,group,nav,roomAt:classroomEnclosures(group),update(pos,inside,showKit,foot,view=null,room=null,lecture=false){
  stationery.daily.value=lecture?0:1;
  selectInstances(view,room);
  const X=pos.x-ox,Z=pos.z-oz;
  const t=inside?nav.entranceMix(X,Z,foot):0;
  if(t!==lastMix){
   lastMix=fade.value=t;
   materials.get('glass').opacity=.89-.74*t;
   materials.get('room_glass').opacity=.85-.72*t;
   for(const lamp of lights){
    lamp.visible=t>0;
    lamp.material.opacity=t
   }
  }
  updateIndoorDoors(doors,data,X,Z,pos.y);
  if(inside&&showKit)chooseRooms(X,Z,pos.y,view||camera);
  updateIndoorFurniture(batches,inside&&showKit,X,Z,pos.y,lecture);
  if(inside&&showKit)stationery.prepare()
 }}
}
