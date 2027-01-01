// 对照已导出的 GLB。圆形以正对墙面的真实直径为准，仰视透视会自然压扁。
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {T,load} from './support/indoor-model.mjs';

const vec=(...a)=>new T.Vector3(...a);
const near=(a,b)=>assert.ok(Math.abs(a-b)<.00012,a+' ≠ '+b);
const buildings=await Promise.all(['zhumeng','zhuimeng','yuanmeng'].map(load));
const mesh=(b,name)=>b.group.getObjectByName(name+'.matte');

test('三楼挂钟、音箱及课桌各复用一套网格，独立挂件没有地面碰撞',()=>{
  for(const part of ['clock','speaker','desks']){
    for(const b of buildings){
      assert.equal(mesh(b,part).geometry,mesh(buildings[0],part).geometry);
      if(part!=='desks')assert.equal(b.data.parts[part].blocks.length,0);
    }
  }
});

for(const b of buildings){
  const {group,data}=b,rooms=data.parts.desks.at;
  test(group.name+'钟面和高低音单元保持正圆，墙上安装位置不随宽高修正移动',()=>{
    for(const [name,offsets] of [['clock',[4.31]],['speaker',[.751,7.249]]]){
      const {geometry}=mesh(b,name);
      const p=geometry.attributes.position;
      // 在表圈和喇叭压圈上各取一圈，核对中心与半径。
      const sections=name==='clock'?[[.187,2.856,.234]]:[[.43,2.728,.103],[.43,2.913,.048]];
      for(const [x,y,r] of sections){
        let vertices=0;
        for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i)-x)<1e-5&&Math.abs(p.getY(i)-y)<r+.001){
          near(Math.hypot(p.getY(i)-y,p.getZ(i)),r);
          vertices++;
        }
        assert.ok(vertices>=20);
      }
      const poses=data.parts[name].at;
      assert.equal(poses.length,rooms.length*offsets.length);
      for(const [x,y,z,s,sx=1,sy=1,sz=1] of rooms)for(const t of offsets){
        const matches=poses.filter(([a,h,d,sign])=>sign===s&&a===x&&h===y&&Math.abs(d-z-s*t*sz)<.00012);
        assert.equal(matches.length,1);
        const [,,,,depth=1,vertical=1,horizontal=1]=matches[0];
        near(depth,sx);near(vertical,sy);near(horizontal,vertical);
      }
    }
  });

  test(group.name+'所有教室前后门、窗侧及换层时，挂件随陈设同步显隐',()=>{
    const view=new T.PerspectiveCamera(67,1.6,.045,2150);
    for(const [x,y,z,s,sx=1,,sz=1] of rooms){
      const point=(u,t)=>vec(x+s*u*sx,y+1.64,z+s*t*sz).add(group.position);
      for(const [u,t] of [[8.71,5.02],[1.4,-1.2],[8.6,-1.2],[2,7.25]]){
        view.position.copy(point(u,t));
        view.lookAt(point(5,4));view.updateMatrixWorld();
        for(const on of [true,false]){
          b.update(view.position,true,on,y,view,b.roomAt(view.position));
          const count=mesh(b,'desks').count;
          assert.equal(count>0,on);
          for(const [name,k] of [['clock',1],['speaker',2]]){
            assert.equal(mesh(b,name).count,k*count);
            assert.equal(mesh(b,name).visible,on);
          }
        }
      }
    }
  });
}
