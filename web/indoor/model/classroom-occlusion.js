// 只使用 room_frame 的两面连续侧墙、地板和顶板。前后两面全部视为开口，
// 透过门窗可以看见其他楼层和对面的楼。矩形伸入墙芯，开口向室内略放宽。
function classroomEnclosures(group){
 const walls=group.getObjectByName('room.plaster'),rooms=[];
 const matrix=new T.Matrix4();
 for(let i=0;i<walls.count;i++){
  walls.getMatrixAt(i,matrix);
  const box=new T.Box3(v(.06,-.08,.18),v(9.94,3.54,7.74)).applyMatrix4(matrix).translate(group.position);
  rooms.push({box,inside:box.clone().expandByScalar(-.18)})
 }
 return point=>rooms.find(r=>r.inside.containsPoint(point))?.box
}
function visibleFromClassroom(room,eye,box){
 if(room.intersectsBox(box))return true;
 // 取物体包围盒在开口外的最远深度。此处的视野截面最宽，若仍不相交，
 // 整个物体都会被侧墙或楼板挡住。教室朝向只会绕 Y 轴转半圈。
 const k=Math.max((box.max.z-eye.z)/(room.max.z-eye.z),(box.min.z-eye.z)/(room.min.z-eye.z));
 return k>=1&&box.max.x-eye.x>=k*(room.min.x-eye.x)&&box.min.x-eye.x<=k*(room.max.x-eye.x)&&
   box.max.y-eye.y>=k*(room.min.y-eye.y)&&box.min.y-eye.y<=k*(room.max.y-eye.y)
}
