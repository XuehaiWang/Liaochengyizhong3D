// 按脚本顺序登记。load 在首屏遮罩下也执行，update 等出生点精模与着色器都就绪。
const campusRegions=(()=>{
 const models=new Map();
 const phases={init:[],load:[],update:[],resetReflection:[],reflect:[]};
 let started=false;
 function register(id,hooks){
  if(started||!id||models.has(id))throw Error('区域注册过晚或重复 '+id);
  for(const [name,fn] of Object.entries(hooks)){
   if((name!=='model'&&!Object.hasOwn(phases,name))||typeof fn!=='function')
    throw Error('无效区域回调 '+id+'.'+name)
  }
  models.set(id,hooks.model);
  // 分阶段保存，绘制时只访问参与当前阶段的模块。
  for(const name of Object.keys(phases))if(hooks[name])phases[name].push(hooks[name])
 }
 function start(){
  if(started)return;
  started=true;
  function init(){
   for(const run of phases.init)run()
  }
  if(arrival.active)arrival.ready.then(()=>{changed=true;init()});else init()
 }
 function entryModel(){
  const model=models.get(arrival.id);
  if(!model)throw Error('未注册首屏模型 '+arrival.id);
  return model()
 }
 function update(eye,indoors){
  for(const run of phases.load)run(eye,indoors);
  if(arrival.active&&(!modelPrep.ready||!entryModel()))return false;
  for(const run of phases.update)run(eye,indoors);
  return true
 }
 function reflect(){
  // 先解绑所有渲染目标，避免上一帧的反射进入另一个镜面。
  for(const run of phases.resetReflection)run();
  for(const run of phases.reflect)run()
 }
 function drawn(){
  if(arrival.active&&entryModel()?.visible){
   arrival.drawn();
   modelPrep.beginMirrors()
  }
 }
 return Object.freeze({register,start,update,reflect,drawn})
})();
