// 同一间内的桌椅、板书与阴影同步显示。只排除视锥外和隔着实墙的教室。
function classroomVisibility(parts,furniture,ox,oz,level){
 const rooms=parts.map(([x,y,z,s,sx=1,sy=1,sz=1])=>{
  const x1=x+s*10*sx,z1=z+s*8*sz;
  const a=Math.min(x,x1),b=Math.min(z,z1),c=Math.max(x,x1),d=Math.max(z,z1);
  return {a,b,c,d,y,center:v((a+c)/2,y+1.6*sy,(b+d)/2),box:new T.Box3(v(ox+a,y,oz+b),v(ox+c,y+level,oz+d))}
 });
 for(const [,slots] of furniture)for(const item of slots){
  if(item.part==='men'||item.part==='women')continue;
  const {x,y,z}=item.point;
  item.room=rooms.find(r=>x>r.a&&x<r.c&&z>r.b&&z<r.d&&y>r.y&&y<r.y+level)
  // 挂件、桌椅和板书使用同一个距离判断，防止从走廊望入时只显示一部分。
  if(item.room)item.point=item.room.center
 }
 const frustum=new T.Frustum(),matrix=new T.Matrix4();
 const overlays=furniture.map(([m])=>m).filter(m=>m.name.startsWith('lesson.'));
 let white;
 return (x,z,height,view)=>{
  // 白模去掉彩色板书、屏幕、木纹和挂件投影，保留第一个面（地面）。
  if(white!==styleUniforms.modelStudy.value){
   white=styleUniforms.modelStudy.value;
   for(const mesh of overlays){
    if(mesh.name==='lesson.shadows')mesh.geometry.setDrawRange(0,white?6:mesh.geometry.index.count);
    else mesh.material.visible=!white
   }
  }
  frustum.setFromProjectionMatrix(matrix.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse));
  for(const r of rooms){
   const behindWall=z>r.b+.2&&z<r.d-.2&&(x<r.a||x>r.c);
   r.visible=!behindWall&&height>r.y&&height<r.y+level&&frustum.intersectsBox(r.box)
  }
 }
}
