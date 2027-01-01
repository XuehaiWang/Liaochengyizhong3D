// 西门与桥上近景、主席台回望。
placeBook.group('西门近景',[
 ['garage','西门内 · 地下车库入口',-40.05,1.66,-40.75,.65,14.6,{detail:false,adjust:a=>a<.76&&{x:-40.47,z:-2.4,px:-39.58}}],
 ['guard','西门 · 保安亭',-56.4,-2.65,-44.4,3.54,-9.4,{adjust:a=>a<.82&&{x:-61.2,z:-3.7,py:3.88}}],
 ['plaques','西墙 · 高校牌匾',-50.15,-10.71,-47.1,1.56,-10.71,{adjust:a=>a<.82&&{x:-52.55}}],
 ['window','值班室 · 西窗',-49.28,-7.62,-44.5,1.48,-8.36],
 ['duty','值班室 · 南侧入口',-44.8,-1.9,-45.1,1.42,-6.1],
 ['schoolwall','西门 · 校名近景',-55.93,7.32,-46.5,1.98,9.7,{portrait:{planeX:-47,halfWidth:5.35,maxFov:103},adjust:a=>a<.82&&{x:-60.8,z:9.36}}]
],{compact:true,detail:true});
placeBook.group('操场近景',[
 ['onstage','主席台上 · 面向跑道',stageX,stadiumPlan.z+11.3,stageX,1.92,stadiumPlan.z-10]
],{compact:true});
placeBook.group('一中运河桥',[
 ['onbridge','桥上望运河',-107.3,-.45,-122,0,34],
 ['willows','西岸树下',-125,1,-132,3.85,22]
],{compact:true});
