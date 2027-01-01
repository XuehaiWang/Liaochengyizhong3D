// 编号只在本次装配中有效。几何、材质开关和 GLSL 共用这一份声明。
function createFinishRegistry(){
 const ids=Object.create(null),entries=[],palette=new Map();
 let shader;
 // details 单独开启复杂纹理，glazing 用于白模着色，when 根据尺寸筛选同色面。
 function register(name,colors,fragment,{details=false,glazing=false,when}={}){
  if(Object.isFrozen(ids))throw new Error('着色器已装配，无法新增材质 '+name);
  if(name in ids)throw new Error('材质重名 '+name);
  if(colors.length&&typeof fragment!=='function'&&!(typeof fragment==='string'&&fragment.trim())){
   throw new Error('材质缺少着色代码 '+name);
  }
  const entry={name,id:entries.length,fragment,details,glazing,when};
  for(const color of colors){
   if(palette.has(color))throw new Error('表面颜色 0x'+color.toString(16)+' 同时属于 '+palette.get(color).name+' 和 '+name);
  }
  ids[name]=entry.id;
  entries.push(entry);
  for(const color of colors)palette.set(color,entry);
 }
 function surfaceOf(c,type,w,h,d){
  const entry=palette.get(c);
  return entry&&(!entry.when||entry.when(c,w,h,d,type))?entry.id:ids.paint;
 }
 // 篮球场等纹理依赖稍后装配的几何参数。首次编译再取值，同一片段只生成一个分支。
 function branches(){
  if(!Object.isFrozen(ids))throw new Error('请先完成材质注册');
  if(shader)return shader;
  const basic=new Map(),detail=new Map();
  for(const {fragment,details,id} of entries){
   if(!fragment)continue;
   const group=details?detail:basic;
   if(!group.has(fragment))group.set(fragment,[]);
   group.get(fragment).push('id=='+id);
  }
  const blocks=group=>Array.from(group,([fragment,checks])=>{
   const body=typeof fragment==='function'?fragment():fragment;
   return 'if('+checks.join('||')+'){\n'+body+'\n }';
  }).join('else ');
  shader=blocks(basic);
  if(detail.size)shader+='\n #ifdef CAMPUS_DETAILS\n '+(shader?'else ':'')+blocks(detail)+'\n #endif';
  return shader;
 }
 return {
  ids,register,surfaceOf,branches,
  seal:()=>Object.freeze(ids),
  isDetail:id=>entries[id].details,
  glassCondition:()=>entries.filter(e=>e.glazing).map(e=>'id=='+e.id).join('||')||'false'
 };
}
