// 与网页使用同一份实例变换。验证侧墙和楼板确实封闭，透明物不被重新排序。
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {T,load,visibleFromClassroom} from './support/indoor-model.mjs';

const v=(...xyz)=>new T.Vector3(...xyz);
const matrixAt=(mesh,i)=>{
  const m=new T.Matrix4();
  mesh.getMatrixAt(i,m);
  return m;
};
const poseList=mesh=>Array.from({length:mesh.count},(_,i)=>matrixAt(mesh,i).elements.join(','));

for(const [id,name] of [['zhumeng','筑梦楼'],['zhuimeng','追梦楼'],['yuanmeng','圆梦楼']]){
  test(name+'教室左右墙、顶板和楼板连续，门窗两侧均保留视线',async()=>{
    const {data,group,roomAt}=await load(id);
    const solid=['room.plaster','room.floor'].map(key=>new T.Mesh(group.getObjectByName(key).geometry));
    // 开间内沿 X 和 Y 分别向两侧投射，排除模板改动后产生的窗口或洞口。
    for(const z of [.18,1,2.7,4,6.4,7.74])for(const s of [-1,1]){
      for(const y of [.04,.73,1.68,2.51,3.49]){
        const hit=new T.Raycaster(v(5,y,z),v(s,0,0),0,4.94).intersectObjects(solid,false)[0];
        assert.ok(hit&&hit.distance>4.88);
      }
      for(const x of [.16,1.5,4.2,6.5,8.6,9.84]){
        const hit=new T.Raycaster(v(x,1.64,z),v(0,s,0),0,s>0?1.9:1.72).intersectObjects(solid,false)[0];
        assert.ok(hit&&hit.distance>1.63);
      }
    }
    for(const [x,y,z,s,sx=1,sy=1,sz=1] of data.parts.room.at){
      const point=(u,h,t)=>v(x+s*u*sx,y+h*sy,z+s*t*sz).add(group.position);
      const eye=point(5,1.64,4),room=roomAt(eye);
      assert.ok(room);
      assert.equal(roomAt(point(1.4,1.64,.06)),undefined);
      const check=(u,h,t)=>visibleFromClassroom(room,eye,new T.Box3().setFromCenterAndSize(point(u,h,t),v(.16,.2,.16)));
      assert.equal(check(-2,1.6,4),false);
      assert.equal(check(7,6,4),false);
      assert.equal(check(7,-3,4),false);
      assert.ok(check(1.4,1.6,-.6)&&check(8.6,1.6,-.6)&&check(5,1.6,9));
      assert.ok(check(12,5,14),'斜向透过外窗能看到远处楼上');
    }
  });

  test(name+'转向与换层时只裁主视角，倒影、阴影及退出时恢复整组',async()=>{
    const {data,group,roomAt,update}=await load(id);
    const main=new T.PerspectiveCamera(67,1.6,.045,2150),mirror=main.clone();
    const glass=group.getObjectByName('room.glass'),solid=group.getObjectByName('room.matte');
    const original=poseList(solid),panes=poseList(glass);
    const corners=data.parts.room.at;
    let uploaded=-1;
    for(const [x,h,z,s,sx=1,,sz=1] of [corners[0],corners.at(-1)]){
      for(const [depth,turn] of [[4,0],[4,Math.PI/2],[4,Math.PI],[-.85,-Math.PI/2]]){
        main.position.set(x+5*s*sx,h+1.64,z+depth*s*sz).add(group.position);
        main.rotation.y=turn;main.updateMatrixWorld();
        const select=()=>update(main.position,true,false,h,main,roomAt(main.position));
        select();
        const version=solid.instanceMatrix.version;
        select();
        assert.equal(solid.instanceMatrix.version,version,'重复同一机位时无需上传');
        assert.deepEqual(poseList(glass),panes);
        solid.onBeforeRender(null,null,mirror);
        assert.deepEqual(poseList(solid).sort(),original.slice().sort());
        solid.onAfterRender();
        if(uploaded!==version){
          // 阴影刚刷新，GPU 仍是旧排列时不能按新矩阵的前缀裁剪。
          solid.onBeforeRender(null,null,main);
          assert.equal(solid.count,original.length);
          solid.onAfterRender();
          solid.instanceMatrix.onUploadCallback();
          uploaded=version;
        }
        solid.onBeforeRender(null,null,main);
        assert.ok(solid.count>0&&solid.count<original.length);
        const box=new T.Box3();
        assert.ok(poseList(solid).some((_,i)=>{
          box.copy(solid.geometry.boundingBox).applyMatrix4(matrixAt(solid,i)).translate(group.position);
          return box.containsPoint(v(x+s*sx*5,h+1.6,z+s*sz*4).add(group.position));
        }),'当前开间不能消失');
        solid.onAfterRender();
        assert.equal(solid.count,original.length);
      }
    }
    update(main.position,false,false,0);
    assert.deepEqual(poseList(solid),original);
  });
}
