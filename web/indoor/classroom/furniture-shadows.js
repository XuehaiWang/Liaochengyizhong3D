// 从示意陈设的实际底面投影。每把椅子在 Blender 中有独立偏移，
// 使用教室局部坐标可让投影和桌椅一起旋转、缩放，不用另外维护排列表。
function furnitureFootprints(geometry,feet,body){
 const p=geometry.attributes.position,ids=geometry.index.array;
 for(let i=0;i<ids.length;i+=3){
  const a=ids[i],b=ids[i+1],d=ids[i+2];
  const height=Math.max(p.getY(a),p.getY(b),p.getY(d));
  if(height>.8)continue;
  const x=p.getX(a),z=p.getZ(a),u=p.getX(b),v=p.getZ(b),r=p.getX(d),s=p.getZ(d);
  // 仅收朝下的面。相同绕序的投影重叠时合并，不会把书斗和桌面重复叠黑。
  if((u-x)*(s-z)-(r-x)*(v-z)<=1e-8)continue;
  const path=height<=.01?feet:body;
  path.moveTo(x,z);path.lineTo(u,v);path.lineTo(r,s);path.closePath()
 }
}

function paintFurnitureShadows(c,geometry){
 const feet=new Path2D(),body=new Path2D();
 furnitureFootprints(geometry,feet,body);
 c.save();
 c.beginPath();c.rect(0,0,800,640);c.clip();
 // 10 × 8 米占图集上方 800 × 640 像素。将实心轮廓置于画布外，只留下柔边。
 c.translate(-800,0);c.scale(80,80);
 c.shadowOffsetX=800;
 function cast(path,blur,alpha,edge=false){
  c.shadowBlur=blur;c.shadowColor='rgba(19,30,33,'+alpha+')';
  if(edge)c.stroke(path);
  else c.fill(path)
 }
 cast(body,40,.72);
 cast(body,19,.17);
 cast(feet,13,.88);
 // 椅脚在图上只有两像素宽，向边缘外扩约一像素，避免被椅脚本身挡住。
 c.lineWidth=.036;c.lineJoin='round';
 cast(feet,4,.9,true);
 cast(feet,2,.92);
 c.restore()
}
