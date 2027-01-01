// 发布时把分组清单收进楼栋索引，源码预览和单文件版分别读取各自的清单。
async function loadTeachingSections(id){
 let plan=INDOOR_PACK?.[id]?.meta;
 if(!plan){
  const res=await fetch('assets/'+id+'/manifest.json');
  if(!res.ok)throw Error(id+' 清单 '+res.status);
  plan=await res.json()
 }
 if(plan.schema!==2||plan.id!==id||!Array.isArray(plan.modules)||!plan.modules.length||
    plan.modules.some(key=>!/^[a-z]+$/.test(key))||new Set(plan.modules).size!==plan.modules.length)
  throw Error(id+' 分组清单错误');
 const sections=await Promise.all(plan.modules.map(key=>loadModelData(id+'/'+key,null,plan.sections?.[key])));
 const parts={};
 for(const {data,g} of sections){
  for(const [name,part] of Object.entries(data.parts)){
   if(name in parts)throw Error(id+' 构件重复 '+name);
   parts[name]=part
  }
  for(const mesh of g.meshes)if(!data.parts[mesh.name.split('.')[0]])throw Error(data.id+' 构件归属错误 '+mesh.name)
 }
 return {data:{...plan,parts},sections}
}
