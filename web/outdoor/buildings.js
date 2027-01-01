// 行知楼及通往南侧的空中联系
southCorridorBlock('xWing');academicBlock('xFront',{southWindowEnd:eastLink.endWest-.42,entry:{side:'w',center:25.5,width:9.57}});
portal(12.7,25.5,westFace,'行知楼',8.92);
glassLink();
// 圆梦楼与追梦楼
showProxy='yuanmeng';
for(const [key,courtSide] of [['yuanN','s'],['yuanW','e'],['yuanE','w']])academicBlock(key,{courtSide});
courtGalleries();
southCorridorBlock('yuanS');
showProxy='zhuimeng';southCorridorBlock('chase');showProxy=false;
academicBlock('courtW');academicBlock('courtE',{eastDrain:true});
showProxy='zhumeng';academicBlock('build');eastTeachingPorch(...visitorEntries.buildEast);showProxy=false;
avenueBridge('修 身   立 德   求 真   创 新');
cornerEntry(...visitorEntries.yuan,-1,'圆梦楼');
cornerEntry(...visitorEntries.chase,1,'追梦楼');
portal(...visitorEntries.buildWest,westFace,'创培学院',8.2,1);
portal(...visitorEntries.buildSouth,0,'筑梦楼',12.49,1);
teachingCourts();
for(let x of [19.62,70.4]){
 box(x,2.67,121.63,15.35,.31,4.62,0xb9cbc9);
 forbid(x,121.63,15.35,4.62,false,2.876,2.515);
 for(let j=-7;j<=7;j+=3.5)for(let k of [-1,1]){
  const z=121.6+k*1.85;
  cyl(x+j,1.34,z,.068,2.69,white);forbidRound(x+j,z,.068,2.685)
 }
 for(let j=-7;j<=7;j+=1.75)box(x+j,2.846,121.63,.05,.06,4.6,white);
 bed(x,125,14,1.4,true)
}
for(let x of [32.3,58.74]){bed(x,119,9,1.72,true);tree(x,120,5.61,1.74,1)}
