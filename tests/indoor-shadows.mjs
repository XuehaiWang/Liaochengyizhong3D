// 从网页载入的 GLB 独立取点，用真模型检查阴影源与三栋楼的实例变换。
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {load,T} from './support/indoor-model.mjs';

const project=runInNewContext(readFileSync(new URL('../web/indoor/classroom.js',import.meta.url),'utf8')+'\nfurnitureFootprints');
const buildings=await Promise.all(['zhumeng','zhuimeng','yuanmeng'].map(load));
function path(){
  return {faces:[],moveTo(x,z){this.face=[[x,z]]},lineTo(x,z){this.face.push([x,z])},closePath(){this.faces.push(this.face)}};
}

test('阴影覆盖每条真实椅腿、桌脚和讲桌，扫帚和桶底有投影，走道没有接触面',()=>{
  const desks=buildings[0].group.getObjectByName('desks.matte');
  const feet=path(),body=path();
  project(desks.geometry,feet,body);
  const within=(tri,x,z)=>tri.every(([a,b],i)=>{
    const [c,d]=tri[(i+1)%3];
    return (c-a)*(z-b)-(d-b)*(x-a)>=-1e-8;
  });
  const covered=(mask,x,z)=>mask.faces.some(tri=>within(tri,x,z));
  const legs=new Set(),bases=new Set();
  // 由 GLB 最低处三角形包围盒求中心，保留生成器为每把椅子设置的随机偏移。
  const p=desks.geometry.attributes.position,idx=desks.geometry.index.array;
  for(let i=0;i<idx.length;i+=3){
    const f=[idx[i],idx[i+1],idx[i+2]];
    if(f.some(j=>p.getY(j)>.004))continue;
    const X=f.map(j=>p.getX(j)),Z=f.map(j=>p.getZ(j));
    const x=(Math.min(...X)+Math.max(...X))/2,z=(Math.min(...Z)+Math.max(...Z))/2;
    if(x<2||x>8.4)continue;
    assert.ok(covered(feet,x,z),'缺少落影 '+[x,z]);
    const leg=Math.max(...X)-Math.min(...X)<.05;
    if(leg)assert.equal(covered(feet,x+.04,z),false);
    (leg?legs:bases).add([x,z].join(','));
  }
  assert.equal(legs.size,42*4);
  assert.equal(bases.size,42*2);
  for(const [x,z] of [[1.32,4],[9.565,6.64],[9.565,6.9],[9.565,7.16],[9.369,7.26]])assert.ok(covered(feet,x,z));
  assert.ok(covered(body,2.76,1.42));
  assert.equal(covered(feet,2.76,1.42),false);
  for(let i=0;i<100;i++)for(const z of [2.825,5.025])assert.equal(covered(feet,2.7+.055*i,z),false);
});

test('60 间示意教室按实际旋转和缩放贴合家具，复用同一张地面图',()=>{
  const textures=new Set(),prototypes=new Set(),v=new T.Vector3();
  let count=0;
  const view=new T.PerspectiveCamera(67,1.67,.045,800);
  for(const building of buildings){
    const {group}=building;
    const seats=group.getObjectByName('desks.matte'),shade=group.getObjectByName('lesson.shadows');
    const poses=mesh=>Array.from({length:mesh.count},(_,i)=>{
      const m=new T.Matrix4();mesh.getMatrixAt(i,m);return m;
    });
    textures.add(shade.material.map);prototypes.add(seats.geometry);
    for(const m of poses(seats)){
      const center=v.set(5,0,4).applyMatrix4(m).clone();
      // 图集的实例矩阵在开启陈设且教室进入视野时才写入。
      view.position.set(8.71,1.64,5.02).applyMatrix4(m).add(group.position);
      view.lookAt(center.clone().add(group.position));
      view.updateMatrixWorld();
      building.update(view.position,true,true,center.y,view,building.roomAt(view.position));
      assert.equal(seats.count,shade.count);
      const plane=poses(shade).find(g=>v.set(5,0,4).applyMatrix4(g).distanceTo(center)<.001);
      assert.ok(plane);
      for(const [x,z] of [[.99,3.214],[3.025,1.262],[7.71,6.69],[9.369,7.26]]){
        const foot=v.set(x,0,z).applyMatrix4(m).clone();
        const s=v.set(x,.007,z).applyMatrix4(plane);
        assert.ok(Math.hypot(s.x-foot.x,s.z-foot.z)<.0001&&s.y-foot.y>0&&s.y-foot.y<.008);
      }
      count++
    }
  }
  assert.equal(count,60);
  assert.equal(textures.size,1);
  assert.equal(prototypes.size,1);
});
