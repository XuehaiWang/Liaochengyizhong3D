// 直接向网页加载的 GLB 发射射线，逐层核对门窗实体，避免只验证脚本参数。
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {T,load} from './support/indoor-model.mjs';

const v=(x,y,z)=>new T.Vector3(x,y,z);
const hit=(meshes,p,dir,max=.45)=>new T.Raycaster(p,dir,0,max)
  .intersectObjects(meshes,false)[0]?.object.name;

for(const [id,title] of [['zhumeng','高一筑梦楼'],['zhuimeng','高二追梦楼'],['yuanmeng','高三圆梦楼']]){
  test(title+'四层教室走廊隔墙、门上部与临院窗按楼栋区分',async()=>{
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
      const rows=id==='zhuimeng'?[[12.7,61.45,14.18,7]]:[[2.4,46,33.48,6],[15.7,46.05,12.79,5]];
      for(const [k,h] of nav.floors.entries()){
        const part=k?'upper':'ground';
        const wall=group.children.filter(m=>m.name.startsWith(part+'.'));
        for(const [a,b,z,bays] of rows)for(let j=0;j<bays;j++){
          const x=a+j*(b-a)/bays+.67;
          const open=id==='zhuimeng'&&k===0;
          for(const y of [1.52,2.77]){
            assert.equal(hit(wall,world(x,h+y,z-.31),forward),open?undefined:part+'.glass',[k+1,j,x,z,y].join(','));
          }
          if(open){
            const at=y=>hit(wall,world(x,h+y,z-.31),forward);
            assert.equal(at(2.45),undefined,'不保留上亮窗横梃');
            assert.equal(at(.91),'ground.porcelain');
            assert.equal(at(.99),'ground.porcelain');
            assert.equal(at(1.025),undefined);
            assert.equal(at(1.32),'ground.metal');
            const center=a+(j+.5)*(b-a)/bays;
            assert.equal(hit(wall,world(center,h+1.2,z-.31),forward),'ground.metal');
            assert.equal(hit(wall,world(center+.06,h+1.2,z-.31),forward),undefined);
          }
          assert.equal(nav.height(x,z,h,false),-1,'临院栏墙需阻挡通行');
        }
      }
    }
  });
}
