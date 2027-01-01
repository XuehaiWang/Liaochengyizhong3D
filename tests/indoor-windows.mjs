// 直接向网页加载的 GLB 发射射线，逐层核对门窗实体，避免只验证脚本参数。
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {T,load} from './support/indoor-model.mjs';

const v=(x,y,z)=>new T.Vector3(x,y,z);
const hit=(meshes,p,dir,max=.45)=>new T.Raycaster(p,dir,0,max)
  .intersectObjects(meshes,false)[0]?.object.name;

for(const [id,title] of [['zhumeng','高一筑梦楼'],['zhuimeng','高二追梦楼'],['yuanmeng','高三圆梦楼']]){
  test(title+'四层教室门窗与临院外廊分别核对',async()=>{
    const {group,data,nav}=await load(id);
    const solid=id==='zhumeng';
    const room=group.children.filter(m=>m.name.startsWith('room.')).map(m=>{
      const one=new T.Mesh(m.geometry,m.material);
      one.name=m.name;
      return one;
    });
    const forward=v(0,0,1);
    // 教室模组原点位于走廊墙。避开窗梃、锁具和门外开关。
    for(const [x,y] of [[3.5,1.6],[6.16,2.2],[1.42,2.68],[8.58,2.68]]){
      assert.equal(hit(room,v(x,y,-.3),forward),solid?'room.plaster':'room.glass');
    }
    for(const x of [1.4,8.6])assert.equal(hit(room,v(x,1.7,-.3),forward),undefined);
    const levels=new Set(data.parts.room.at.map(([,h])=>h));
    assert.equal(levels.size,4);
    group.updateMatrixWorld(true);
    const world=(x,y,z)=>v(x,y,z).add(group.position);
    if(solid){
      const ends=group.children.filter(m=>m.name.startsWith('upperHall.'));
      for(const h of nav.floors.slice(1)){
        for(const [x,dx] of [[.77,-1],[70.23,1]]){
          assert.equal(hit(ends,world(x,h+1.73,9.65),v(dx,0,0)),'upperHall.mosaic');
        }
      }
      assert.ok(group.getObjectByName('windowWall.glass'),'保留教室外窗');
    }else{
      // [起点、终点、墙心、跨数、射线的 X 方向]。南廊朝南，天井两端从廊内向院中看。
      const rows=id==='zhuimeng'?[[12.7,61.45,14.18,7]]:[
        [2.4,46,33.48,6],[15.7,46.05,12.79,5],[13,20.3,15.49,2,1],[13,20.3,46.26,2,-1]
      ];
      for(const [k,h] of nav.floors.entries()){
        const part=k?'upper':'ground';
        const wall=group.children.filter(m=>m.name.startsWith(part+'.'));
        for(const [a,b,z,bays,dx=0] of rows){
          const dir=dx?v(dx,0,0):forward;
          const origin=(u,y)=>dx?world(z-dx*.31,h+y,u):world(u,h+y,z-.31);
          const at=(u,y)=>hit(wall,origin(u,y),dir,.58);
          if(dx<0&&!k){
            // 首层东侧穿堂不设栏墙，两翼之间可从大道通往天井。
            for(const y of [.95,1.32,1.75])assert.equal(at(16.65,y),undefined);
            continue;
          }
          for(let j=0;j<bays;j++){
            const step=(b-a)/bays, u=a+j*step+.67, center=a+(j+.5)*step;
            const note=[k+1,z,j].join(',');
            for(const y of [1.025,1.52,2.45,2.77])assert.equal(at(u,y),undefined,note);
            for(const y of [.91,.99])assert.equal(at(u,y),part+'.porcelain',note);
            assert.equal(at(u,1.32),part+'.metal',note);
            assert.equal(at(center,1.2),part+'.metal',note);
            assert.equal(at(center+.06,1.2),undefined,note);
            assert.equal(nav.height(dx?z:u,dx?u:z,h,false),-1,'临院栏墙需阻挡通行 '+note);
          }
        }
      }
    }
  });
}
