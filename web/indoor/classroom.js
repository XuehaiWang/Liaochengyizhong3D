/* 仅在陈设示意打开时显示。板书、课件和阴影均由画布绘制，不使用照片贴图。 */
const classroomMaps={};

function studyDetails(parts,furniture,group){
 function sheets(name,map,panels,opacity=1){
  // 桌面软影离木面已有 1 mm，按视角偏移深度会使它从斜上方透过薄讲义。
  const mat=new T.MeshBasicMaterial({map,vertexColors:true,transparent:true,depthWrite:false,opacity,
   polygonOffset:true,polygonOffsetFactor:name==='shadows'?0:-1,polygonOffsetUnits:-1});
  const geometry=classroomPanels(panels,map.image,name);
  if(geometry.attributes.panelFit)mat.onBeforeCompile=fitLessonArtwork;
  const slots=[],mesh=new T.InstancedMesh(geometry,mat,parts.length);
  mesh.name='lesson.'+name;mesh.frustumCulled=false;mesh.visible=false;
  for(const [u,h,l,sign,sx=1,sy=1,sz=1] of parts){
   const m=new T.Object3D();
   m.rotation.y=sign<0?pi:0;
   m.position.set(u,h,l);
   m.scale.set(sx,sy,sz);
   m.updateMatrix();
   slots.push({point:v(u+5*sign*sx,h+1.6*sy,l+4*sign*sz),matrix:m.matrix})
  }
  furniture.push([mesh,slots]);group.add(mesh)
  return mat
 }
 const board=classroomMaps.board??=graphic(1440,1024,paintClassroomBoards);
 sheets('boards',board,[
  {center:[.25,1.73,3.92],right:[0,0,-3.12],up:[0,1.22,0],rows:[0,510]},
  {center:[9.751,1.795,4.21],right:[0,0,4.04],up:[0,1.3,0],rows:[542,1006]}
 ]);
 const screen=classroomMaps.screen??=graphic(960,540,paintClassroomScreen);
 sheets('screens',screen,[
  {center:[.399,1.794,6.66],right:[0,0,-2.089],up:[0,1.194,0]},
  {center:[1.315,1.244,3.568],right:[0,0,.439],up:[0,.233,0],light:.55}
 ]);
 addClassroomShadows(group,sheets)
}
