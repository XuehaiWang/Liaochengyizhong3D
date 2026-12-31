// 只预编译真实场景中的材质。新区域在独立组内装配，完成后一次接替简模。
function startPreparation(){
 if(!renderer.compileAsync)return;
 let start=0,scheduled=false;
 const queue=[];
 function tick(){
  scheduled=false;
  start=performance.now();
  const next=queue.shift();
  next();
  if(queue.length)schedule()
 }
 function schedule(){
  if(!scheduled){scheduled=true;requestAnimationFrame(tick)}
 }
 function pause(force=false){
  // 多个区域同时下载完时也共用帧预算，每帧只唤醒一个批次。
  if(!force&&performance.now()-start<2.5)return Promise.resolve();
  return new Promise(resolve=>{queue.push(resolve);schedule()})
 }
 // 倒影用线性色彩空间，和窗口的输出程序不同。提交后马上恢复渲染目标，
 // 切勿跨 await 留在离屏目标。镜面未就绪时保留天空反光。
 const target=new T.WebGLRenderTarget(1,1);
 async function preparePass(group,mirror=false){
  const previous=renderer.getRenderTarget();
  let promise;
  const programs=renderer.info?.programs||[];
  const from=programs.length;
  try{
   if(mirror)renderer.setRenderTarget(target);
   promise=renderer.compileAsync(group,camera,scene)
  }finally{if(mirror)renderer.setRenderTarget(previous)}
  const added=programs.slice(from);
  await promise;
  await preparePrograms(added)
 }
 // Three r160 在首次绘制时才查询 uniform 和顶点属性。只为本批新增程序提前
 // 查询，并按帧让出时间；镜像和主窗口切换时，材质的 currentProgram 会改变。
 async function preparePrograms(list){
  if(!list.length)return;
  // 链接完成后，驱动可能仍在处理刚提交的上传。异步等 GPU 通过队列标记，
  // 避免读取 uniform 时阻塞主线程。只用零超时轮询，WebGL 1 跳过。
  const gl=renderer.getContext?.(),sync=gl?.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
  if(sync){
   try{
    for(let i=0;i<60;i++){
     await pause(true);
     if(gl.clientWaitSync(sync,0,0)!==gl.TIMEOUT_EXPIRED)break
    }
   }finally{gl.deleteSync(sync)}
  }
  for(const program of list){
   if(!program.isReady||!program.getUniforms||!program.getAttributes)continue;
   while(program.program&&!program.isReady())await pause(true);
   await pause();
   if(!program.program)continue;
   program.getUniforms();
   program.getAttributes()
  }
 }
 async function warm(group,initial=false){
  // 首屏和网络并行；游玩时按小批提交，避免三栋楼的编译请求挤在同一帧。
  if(initial)return renderer.compileAsync(group,camera,scene);
  const batch=new T.Group();
  for(let i=0;i<group.children.length;i+=8){
   await pause();
   // 只借用节点遍历，不通过 add() 改变层级。真实的光照和雾来自第三个参数。
   batch.children=group.children.slice(i,i+8);
   await preparePass(batch);
   await pause();
   await preparePass(batch,true)
  }
  const maps=new Set(),geometries=new Set();
  group.traverse(o=>{
   if(!o.material)return;
   if(o.geometry&&!o.geometry.boundingSphere)geometries.add(o.geometry);
   for(const key of ['map','normalMap','roughnessMap','metalnessMap','alphaMap']){
    const tex=o.material[key];
    if(tex?.image)maps.add(tex)
   }
  });
  for(const geometry of geometries){
   await pause();
   geometry.computeBoundingSphere()
  }
  for(const tex of maps){
   await pause();
   renderer.initTexture(tex)
  }
  await pause(true)
 }
 // 预热是加速手段，不让可选的材质查询或纹理预上传阻止完整模型进入场景。
 modelPrep.pause=pause;
 modelPrep.warm=(group,initial)=>warm(group,initial).catch(error=>{
  console.warn('预热未完成，改为绘制时准备材质',error)
 });
 modelPrep.mirrors=false;
 let started=false;
 modelPrep.beginMirrors=async()=>{
  if(started)return;
  started=true;
  try{
   await preparePass(scene,true)
  }catch(error){
   console.warn('反射预编译未完成，改为按需绘制',error)
  }finally{
   modelPrep.mirrors=true;changed=true
  }
 };
 if(!arrival.active){modelPrep.beginMirrors();return}
 modelPrep.ready=false;
 // 主场景和两处首屏精模可并行提交。进度环等最后一次绘制才关闭。
 modelPrep.background=warm(scene,true).catch(e=>{
  console.warn('场景预编译未完成，首帧按需编译',e)
 }).finally(()=>{
  modelPrep.ready=true;changed=true
 })
}