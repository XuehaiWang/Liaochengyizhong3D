// 运动区、停车棚和南庭。
placeBook.group('运动区及东翼',[
 ['elite','精英大道',5,131,76,2.3,131,{adjust:(a,custom)=>!custom&&a<.75&&{x:2,z:131.3,px:65,pz:137.7}}],
 ['stadium','操场回望',-2,181,0,4.5,93],
 ['grandstand','主席台',stageX,224.75,stageX,4.22,stadiumPlan.z+2,{lens:1.13,frame:'always',maxFov:90,
  adjust:(a,custom,{z})=>!custom&&{z:Math.min(z,stadiumPlan.z+2-Math.min(64,23.4/a))}}],
 ['basketball','篮球场',77.8,170.5,95.4,3.7,153.55,{adjust:(a,custom)=>!custom&&a<.75&&{x:82.4,z:156.71,px:83.8,py:2.52,pz:149.9}}],
 ['gymfront','体育馆北广场',155,100.4,155,10.65,133]
]);
placeBook.group('行知楼与追梦楼东侧',[
 ['eastbay','东侧停车棚',eastBay.eyeX,eastBay.roadZ+.51,eastBay.eyeX-100,4.13,eastBay.roadZ+1.36,{lens:.243,frame:'always'}],
 ['shelter','停车棚下',eastBay.x+17,eastBay.z+1.52,eastBay.x+4,1.82,eastBay.z+5.64]
]);
placeBook.group('南庭与场馆',[
 ['pool','九龙池',-40.57,129.58,-40.62,2.16,113],
 ['gymwest','体育馆西侧',97,155.65,128,10.56,151.36]
]);
