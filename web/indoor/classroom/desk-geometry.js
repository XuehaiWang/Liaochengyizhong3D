// 三个 GLB 都能独立使用。仅当本次导出的属性及索引逐项一致才复用同一份显存。
const deskGeometryCache=[];
function sameColumn(a,b){
 if(a.array.constructor!==b.array.constructor||a.itemSize!==b.itemSize||
    a.normalized!==b.normalized||a.count!==b.count)return false;
 const x=a.array,y=b.array;
 for(let i=0;i<x.length;i++)if(x[i]!==y[i])return false;
 return true
}
function shareDeskGeometry(geometry){
 for(const previous of deskGeometryCache){
  const a=geometry.attributes,b=previous.attributes;
  if(sameColumn(geometry.index,previous.index)&&Object.keys(a).length===Object.keys(b).length&&
     Object.keys(a).every(k=>b[k]&&sameColumn(a[k],b[k])))return previous
 }
 deskGeometryCache.push(geometry);return geometry
}
