// node --test tests/*.mjs  使用实际导出的碰撞盒，沿门洞与两段楼梯逐步采样。
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read = file => readFileSync(new URL('../web/' + file, import.meta.url), 'utf8');
const BuildingWalk = runInNewContext(read('indoor/walk.js')+'\nBuildingWalk');
const plan = JSON.parse(read('assets/zhumeng/manifest.json'));
const nav = new BuildingWalk(plan);
function route(points, initial, kit = false) {
  let [x,z] = points[0], h = initial;
  for (const [tx,tz] of points.slice(1)) {
    const count = Math.ceil(Math.hypot(tx-x,tz-z)/.13);
    const dx=(tx-x)/count, dz=(tz-z)/count;
    for(let i=0;i<count;i++){
      x+=dx; z+=dz;
      const next=nav.height(x,z,h,kit);
      assert.notEqual(next,-1,JSON.stringify({x,z,h,tx,tz}));
      if(next===null)assert.ok(h<.2,'未到室外地面');
      assert.ok(Math.abs((next??0)-h)<.25,'高度跳变');
      h=next??0;
    }
  }
  return h
}

test('从东侧台阶贯穿长廊到西侧，南门也能走进走出',()=>{
  for(const path of [
    [[76,9.65],[70,9.65],[1,9.65],[-8,9.65]],
    [[35.5,29],[35.5,9.65],[73,9.65],[77,9.65]]
  ]){
    assert.equal(route(path,0),0);
    assert.equal(route(path.reverse(),0),0)
  }
});
test('两处楼梯均可从一层走到四层并原路返回，不可跨越扶手',()=>{
  for(const end of [15.5,45.5]){
    const a=end-3.7,b=end-6.3;
    const path=[[a,9.65]];
    for(let i=0;i<3;i++)path.push([a,1.56],[b,1.56],[b,9.65],[a,9.65]);
    assert.equal(route(path,plan.base,true),nav.floors[3]);
    assert.equal(route(path.reverse(),nav.floors[3],true),plan.base);
    assert.equal(nav.height(end-5,4,plan.base+1,true),-1);
    assert.equal(nav.height(b,6,nav.floors[0],false),-1);
    assert.equal(nav.height(a,6,nav.floors[3],false),-1)
  }
});
test('每间示意教室的两道门与后排、讲台前过道连通，桌椅仅在展示时碰撞',()=>{
  for(const [x,h,z,s] of plan.parts.desks.at){
    const path=[[1.4,-1.55],[1.4,1.66],[2,1.66],[2,5.02],[8.95,5.02],[8.95,1.69],[8.6,1.69],[8.6,-1.55]];
    const points=path.map(([u,v])=>[x+s*u,z+s*v]);
    assert.equal(route(points,h,true).toFixed(3),h.toFixed(3));
    const underDesk=[x+s*2.76,z+s*1.725,h];
    assert.equal(nav.height(...underDesk,true),-1);
    assert.ok(nav.height(...underDesk,false)>0);
    assert.equal(nav.height(x+s*5,z+s*7.92,h,false),-1)
  }
});
test('三四层两端盥洗区可从走廊进入并折返，楼上端窗不可穿越',()=>{
  for(const key of ['men','women'])for(const [x,h,z,s] of plan.parts[key].at){
    const path=[[1.4,-1.65],[1.4,.68],[1.90,1.55],[1.88,5.3]].map(([u,v])=>[x+s*u,z+s*v]);
    const floor=route(path,h,true);
    assert.equal(nav.room(path[2][0],path[2][1],floor),key);
    assert.equal(route(path.reverse(),floor,true),floor);
    for(const x of [.25,70.75])assert.equal(nav.height(x,9.65,h,true),-1)
  }
});
