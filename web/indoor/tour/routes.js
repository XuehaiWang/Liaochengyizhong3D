// 三座教学楼的房间与直达机位。
function indoorTourRoutes(){
 const names={zhumeng:'筑梦楼',zhuimeng:'追梦楼',yuanmeng:'圆梦楼'};
 // 只用房间中心选定教室。落点和朝向与点击平面图一致。
 const classrooms={
  classroom:['zhumeng',2,30.5,15.3],
  chaseclass:['zhuimeng',1,17.2,5.15],
  yuanclass:['yuanmeng',2,19.15,25.04]
 };
 const routes={
  ...classrooms,
  desk:classrooms.classroom,
  openclass:classrooms.classroom,
  corridor:['zhumeng',0,68.1,9.65,20,9.65,-.038],
  stairs:['zhumeng',0,41.85,9.96,40.4,3.68,.13],
  washroom:['zhumeng',2,68.60,6.45,68.44,2.35,-.104,true],
  lobby:['zhumeng',0,35.5,17.95,35.5,6.7,-.018],
  chaseinside:['zhuimeng',0,4.18,1.67,9.75,11.95,-.038],
  chasecorridor:['zhuimeng',0,12.02,12.35,20.58,14.12,-.092],
  chaseupper:['zhuimeng',2,51.94,12.49,46.83,14.38,-.165],
  yuaninside:['yuanmeng',0,54.14,1.67,47.43,11.76,-.038],
  yuannorth:['yuanmeng',0,31.03,11.27,23.24,12.79,-.093],
  yuansouth:['yuanmeng',1,39.08,31.74,30.79,33.48,-.105],
  yuancourt:['yuanmeng',2,47.68,15.61,25,17.94,-.215]
 };
 const roomName={classroom:'教室',unknown:'用途待核',men:'男卫生间',women:'女卫生间',computerExam:'机考考场区域',lobby:'南门厅',stairs:'楼梯间',hall:'东西走廊'};
 return {names,routes,classrooms,roomName}
}
