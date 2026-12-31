// 用网页实际装配的 GLB 验证六只龙头、接水架、应急灯、班牌与通行边界。
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {T,load} from './support/indoor-model.mjs';

for (const [id,x,z] of [['zhumeng',66.98,8.135],['zhuimeng',66.72,10.34],['yuanmeng',31,9.59]]){
  test(id+' 四层饮水设施、班牌与双头应急灯',async()=>{
    const {group,data,nav}=await load(id);
    group.updateMatrixWorld(true);
    const backs=group.getObjectByName('导览牌背板');
    const expected=(data.signs?.length||data.parts.desks.at.length+4)+data.parts.desks.at.length;
    assert.equal(backs.count,expected);
    const signs=group.getObjectByName('导览牌正面');
    const {width,height}=signs.material.map.image;
    assert.ok(width<=2048&&height<=2048,'室内导览图集超出 2048 像素');
    const v=(...p)=>new T.Vector3(...p);
    const hit=(meshes,p,dir,far)=>new T.Raycaster(p.add(group.position),dir,0,far)
      .intersectObjects(meshes,false)[0]?.object.name;
    for (const [i,h] of nav.floors.entries()){
      const part=id==='zhumeng'?'drinking':i?'upper':'ground';
      const sinks=[group.getObjectByName(part+'.metal')];
      for(let n=0;n<6;n++){
        const u=x+(n-2.5)*.316;
        assert.ok(hit(sinks,v(u,h+1.077,z+.53),v(0,0,-1),.24),'出水嘴缺失');
        assert.ok(hit(sinks,v(u,h+.94,z+.376),v(0,-1,0),.16),'接水架缺失');
      }
      assert.ok(hit([signs],v(x,h+1.39,z+.6),v(0,0,-1),.34),'饮水牌缺失');
      assert.equal(nav.height(x,z+.38,h,false),-1);
      assert.ok(Math.abs(nav.height(x,z+1.08,h,false)-h)<.001,'饮水处前不能站立');
    }
    const shell=new T.Mesh(group.getObjectByName('room.matte').geometry);
    for(const u of [1.287,1.513]){
      assert.ok(new T.Raycaster(v(u,3.176,-.46),v(0,0,1),0,.23).intersectObject(shell)[0],'应急灯缺失');
    }
    for (const [u,y,w,s,sx=1] of data.parts.desks.at){
      for(const height of [1.934,1.552]){
        assert.ok(hit([signs],v(u+2.43*s*sx,y+height,w-.45*s),v(0,0,s),.34),'教室门牌缺失或翻转');
      }
    }
  });
}
