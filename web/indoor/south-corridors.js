/* 行知与追梦的长翼、圆梦楼南翼。校友记得教室在北、走廊在南。
   03:44 的航拍可核对追梦楼开口和行知楼蓝顶。柱距、门窗、护栏和班牌为推定，
   详见 docs/evidence/classroom.md。追梦、圆梦两楼加载 Blender 模型后隐藏此处简模。 */
function southCorridorBlock(id){
 if(!['xWing','chase','yuanS'].includes(id))return academicBlock(id);
 const [west,eastEnd,,south,levels,style,sides]=sitePlan[id];
 const xingzhi=id==='xWing',yuan=id==='yuanS',floor=3.82;
 const [cx,,width]=dimension(id);
 // 通用窗格按南、北、东、西的顺序选色。替换第一面时保持其余建筑和植被的随机序列。
 const oldBays=Math.max(1,Math.floor((width-.8)/(style===1?3.4:3.68)));
 for(let i=0;i<oldBays*levels;i++)rnd();
 const height=building(...dimension(id),levels,style,sides.replace('s',''),0,0,{eastSills:xingzhi||id==='chase'});
 // 追梦楼、圆梦楼南廊的梁板、柱子和栏板仍由 teachingCourts 中的 openGallery 生成。
 const center=xingzhi?cx:yuan?-40.68:45.5,span=xingzhi?width-.96:yuan?43.5:45.32;
 const rooms=yuan?4:5,bay=span/rooms,left=center-span*.5;
 const frame=0x456866,door=0x82988e,band=0xb1bfb5;
 const pane=[0x526f72,0x607d7a,0x6d8380,0x495c5e];
 const facade={xingzhi,bay,south,frame,door,pane};

 approx(()=>{
  if(xingzhi)xingzhiGallery(facade,left,west,eastEnd,levels,floor,rooms,height);
  if(xingzhi)box(center,.069,south+1.023,width,.138,2.12,stone,0,false);
  else pad(center,south+1.023,span+.74,2.12,stone,.138);
  for(let i=0;i<levels;i++){
   const y=i*floor;
   const cut=xingzhi&&i>0?eastLink.endEast-left:0;
   box(center+cut/2,y+.633,south+(xingzhi?.060:.076),span-cut,1.007,xingzhi?.13:.098,band,0,false);
   box(center+cut/2,y+1.102,south+.122,span-cut,.061,.039,frame,0,false);
   const headCut=i===levels-1?0:cut;
   box(center+headCut/2,y+3.363,south+(xingzhi?.086:.103),span-headCut,.57,xingzhi?.182:.148,0xd0d1c8,0,false);
   for(let j=0;j<rooms;j++)southCorridorRoom(facade,left+(j+.5)*bay,y,i*rooms+j)
  }
 });
 return height
}
