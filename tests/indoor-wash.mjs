// 使用网页实际载入的筑梦楼几何，检查示意盥洗区的留孔、通行和显隐。
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {T,load} from './support/indoor-model.mjs';

const building=await load('zhumeng');
const {nav,group,data}=building;
const mesh=name=>group.getObjectByName(name);
const v=(...xyz)=>new T.Vector3(...xyz);
const near=(a,b)=>assert.ok(Math.abs(a-b)<.00012,a+' ≠ '+b);
const centers=[1.75,2.95,4.15,5.35];

test('三四层的四间盥洗区各用四套台盆，盆心与台面留孔、镜面和水嘴对齐',()=>{
  assert.equal(data.parts.basin.at.length,16);
  assert.equal(data.parts.basin.blocks.length,0);
  for(const key of ['men','women']){
    const counter=new T.Mesh(mesh(key+'.tile').geometry);
    const mirror=new T.Mesh(mesh(key+'.metal').geometry);
    // 地面贴砖的材质不应覆盖已经有勾缝的墙面或陶瓷表面。
    assert.notEqual(mesh(key+'.tile').material,mesh('wash.tile').material);
    assert.notEqual(mesh('basin.tile').material,mesh('wash.tile').material);
    for(const [x,y,z,s] of data.parts[key].at)for(const dz of centers){
      const anchors=data.parts.basin.at.filter(([a,b,c,d])=>a===x&&b===y&&d===s&&Math.abs(z+s*dz-c)<.0001);
      assert.equal(anchors.length,1);
      const opening=new T.Raycaster(v(.613,.93,dz),v(0,-1,0),0,.35);
      assert.equal(opening.intersectObject(counter).length,0);
      const front=new T.Raycaster(v(1.5,1.6,dz),v(-1,0,0),0,1.45);
      near(front.intersectObject(mirror)[0].point.x,.2525);
      for(const [u,w] of [[.399,dz],[.855,dz],[.613,dz-.32],[.613,dz+.32]]){
        const side=new T.Raycaster(v(u,.93,w),v(0,-1,0),0,.2);
        near(side.intersectObject(counter)[0].point.y,.8375);
      }
    }
  }
});

test('盆沿覆盖矩形孔的四角，盆腔向下水口收坡，出水嘴下方留空',()=>{
  const bowl=new T.Mesh(mesh('basin.tile').geometry),metal=new T.Mesh(mesh('basin.metal').geometry);
  const down=(x,z)=>new T.Raycaster(v(x,.925,z),v(0,-1,0),0,.27).intersectObjects([bowl,metal],false)[0];
  // 从台面上方、水嘴下方逐列采样。最外一行和一列越过留孔边界约 1 mm。
  for(let i=-13;i<=13;i++)for(let j=-19;j<=19;j++){
    const hit=down(.613+.014*i,.015*j);
    assert.ok(hit&&hit.point.y>.677&&hit.point.y<.854,'留孔未覆盖 '+[i,j]);
    if(Math.abs(i)===13||Math.abs(j)===19)near(hit.point.y,.853);
  }
  const drain=down(.613,0);
  assert.equal(drain.object,metal);
  near(drain.point.y,.688);
  for(const s of [-1,1]){
    const heights=[.05,.09,.12,.15,.17].map(r=>down(.613+r*s,0).point.y);
    assert.ok(heights.slice(1).every((h,i)=>h>heights[i]),'内壁高度 '+heights);
  }
  const nozzle=new T.Raycaster(v(.543,.925,0),v(0,1,0),0,.10).intersectObject(metal)[0];
  near(nozzle.point.y,.955);
  assert.ok(nozzle.point.y-down(.543,0).point.y>.25);
});

test('从走廊入内、沿台面行走和换层时，盆组与台面一起开关并保持通道畅通',()=>{
  const camera=new T.PerspectiveCamera(67,1.67,.045,800);
  for(const key of ['men','women'])for(const [x,y,z,s] of data.parts[key].at){
    const level=nav.floors[nav.floor(y)];
    for(let i=0;i<=96;i++){
      const dz=1.15+.05*i;
      near(nav.height(x+s*1.13,z+s*dz,level,true),level);
      assert.equal(nav.height(x+s*.62,z+s*dz,level,true),-1);
      near(nav.height(x+s*.62,z+s*dz,level,false),level);
    }
    const center=v(x+s*2.5,level+1.64,z+s*4).add(group.position);
    for(const distance of [16.99,17.01,0])for(const on of [true,false]){
      camera.position.copy(center).add(v(distance*(x<10?1:-1),0,0));
      camera.lookAt(center.clone().add(v(0,0,.2)));
      camera.updateMatrixWorld();
      building.update(camera.position,true,on,level,camera);
      const visible=on&&distance<17;
      assert.equal(mesh(key+'.tile').visible,visible);
      for(const name of ['basin.tile','basin.metal']){
        const part=mesh(name);
        assert.equal(part.visible,visible);
        assert.equal(part.count,visible?4:0);
        for(let i=0;i<part.count;i++){
          const matrix=new T.Matrix4();
          part.getMatrixAt(i,matrix);
          const anchor=v(0,0,0).applyMatrix4(matrix);
          near(anchor.x,x);near(anchor.y,y);near(anchor.z,z+s*centers[i]);
        }
      }
    }
  }
});
