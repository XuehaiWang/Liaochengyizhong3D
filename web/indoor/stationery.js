// 仅在首次看到一间带陈设的教室时生成书页和软影。三栋楼共享，公开课只切换着色参数。
function classroomStationery(group){
 const daily={value:1};
 // 预编译时先绑定参数，第一次摆出陈设时再填充贴图。
 const shadows={value:null};
 return {
  daily,
  decorate(shader,material,part,key){
   // 先印书页，再给桌板和书斗着色。两个着色器片段都插在顶点色之后。
   if(part==='desks'&&key!=='paper')shadeDeskTops(shader,shadows,daily);
   if(material.map)printStudyMaterials(shader,daily)
  },
  prepare(){
   if(shadows.value)return;
   const paper=group.getObjectByName('desks.paper');
   if(!paper?.visible)return;
   const personal=group.getObjectByName('desks.personal');
   if(!personal)return;
   shadows.value=deskContact(paper.geometry,personal.geometry);
   const map=studyAtlas();
   for(const mesh of [paper,personal,group.getObjectByName('clock.matte')]){
    if(!mesh?.geometry.attributes.uv)continue;
    mesh.material.map=map;mesh.material.needsUpdate=true
   }
  }
 }
}
