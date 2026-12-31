// 将既有画笔函数送到后台。只传本项目函数和必要的顶点列，保留原画布路径用于不支持的设备。
function paintAtlasJob({data}){
 const {id,w,h,kind,args}=data;
 try{
  const canvas=new OffscreenCanvas(w,h);
  const c=canvas.getContext('2d');
  if(kind==='shadows'){
   const geometry={index:{array:args.indices},attributes:{position:{
    getX:i=>args.xyz[i*3],getY:i=>args.xyz[i*3+1],getZ:i=>args.xyz[i*3+2]
   }}};
   paintFurnitureShadows(c,geometry);
   c.translate(0,672);
   lecternShade(c)
  }else if(kind==='boards')paintClassroomBoards(c,w);
  else if(kind==='screen')paintClassroomScreen(c,w,h);
  else drawSignTiles(c,args);
  const bitmap=canvas.transferToImageBitmap();
  self.postMessage({id,bitmap},[bitmap])
 }catch(error){self.postMessage({id,error:String(error)})}
}

const classroomArt=(()=>{
 let worker,serial=0,idle,disabled=false;
 const pending=new Map();
 function stop(){
  worker?.terminate();worker=null;
  for(const finish of pending.values())finish(null);
  pending.clear()
 }
 function launch(){
  const source=['const pi=Math.PI,tau=2*pi;',motifSeed,furnitureFootprints,paintFurnitureShadows,
   lecternShade,lessonGraph,rearChalk,fadeChalkEdges,paintClassroomBoards,paintClassroomScreen,
   drawSignTiles,paintWingSign,paintAtlasJob,'self.onmessage=paintAtlasJob;'].join('\n');
  const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
  try{worker=new Worker(url)}finally{URL.revokeObjectURL(url)}
  worker.onerror=()=>{disabled=true;stop()};
  worker.onmessage=({data:{id,bitmap,error}})=>{
   if(error)console.warn('教学楼图集改用本地画布',error);
   pending.get(id)?.(bitmap);pending.delete(id);
   if(!pending.size)idle=setTimeout(stop,2000)
  }
 }
 return async (kind,w,h,args)=>{
  if(disabled)return;
  clearTimeout(idle);
  try{
   if(!worker)launch();
   const bitmap=await new Promise(resolve=>{
    const id=++serial;
    const timer=setTimeout(()=>{disabled=true;stop()},12000);
    pending.set(id,value=>{clearTimeout(timer);resolve(value)});
    worker.postMessage({id,w,h,kind,args})
   });
   if(!bitmap)return;
   try{
    await modelPrep.pause();
    return graphic(w,h,c=>c.drawImage(bitmap,0,0))
   }finally{bitmap.close()}
  }catch{disabled=true;stop()}
 }
})();

let boardJob;
const shadowJobs=new WeakMap();
async function prepareClassroomArt(group,data){
 if(typeof Worker==='undefined'||typeof OffscreenCanvas==='undefined')return;
 const desks=group.getObjectByName('desks.matte')?.geometry;
 if(!desks)return;
 if(!shadowJobs.has(desks)){
  const args={xyz:desks.attributes.position.array,indices:desks.index.array};
  shadowJobs.set(desks,classroomArt('shadows',800,1024,args).then(map=>{
   if(map)classroomShadowMaps.set(desks,map)
  }))
 }
 boardJob??=Promise.all([classroomArt('boards',1440,1024),classroomArt('screen',960,540)])
  .then(([board,screen])=>{classroomMaps.board=board;classroomMaps.screen=screen});
 const layout=data.signs?.length?signLayout(data.signs):null;
 const signs=layout&&classroomArt('signs',layout.atlasWidth,layout.atlasHeight,layout.tiles);
 const [map]=await Promise.all([signs,boardJob,shadowJobs.get(desks)]);
 if(map)return {...layout,map}
}
