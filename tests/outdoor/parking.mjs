import test from 'node:test';
import assert from 'node:assert/strict';
import {campusScene, roundTrip} from '../support/outdoor-scene.mjs';
const {allowed, eastBay, sitePlan, mapRoads, scene, seasons, geo, T} = campusScene;

test('从栋梁大道走到停车棚，从两处柱间进出，穿过棚内', () => {
  const {x,z,len,roadZ} = eastBay;
  const a=x-len/2+1.7, b=x+len/2-2.7;
  roundTrip([[0,roadZ],[a,roadZ],[a,z],[b,z],[b,roadZ],[143,roadZ]]);
  assert.ok(!allowed(138.94,44.18),'东端灯杆');
  assert.ok(!allowed(x,z-4.56),'棚后墙');
});

test('车棚前后两排立柱和蓝牌均拦住行人，三条棚下东西向路线均可往返', () => {
  const {x,z,len,span}=eastBay;
  const start=x-len/2,front=z+span/2;
  for(let i=0;i<=16;i++){
    const px=start+i*len/16;
    for(const t of [front-.65,z-span/2+.48])assert.ok(!allowed(px,t),'车棚立柱');
    if(i%2===0&&i<16)assert.ok(!allowed(px+.47,front-.28),'提示牌');
  }
  for(const dz of [-2,0,2])roundTrip([[start+1,z+dz],[start+len-1,z+dz]]);
});

test('车棚西口可以从南廊或北院到达，贴着行知楼走时避开窗台和管箍', () => {
  for(const x of [79.94,79.99,80.04]) roundTrip([[57.45,15.48],[x,15.48],[x,40.72],[90.43,40.72]]);
  roundTrip([[68,34.85],[79.99,34.85],[79.99,41.7],[83.81,41.7],[83.81,49.08],[88.1,49.08],[88.1,40.72]]);
  for(const z of [18.62,23.58,27.25,31.23]) assert.ok(!allowed(79.79,z)&&allowed(79.94,z));
  assert.ok(!allowed(79.89,33.52)&&!allowed(80.32,18.62)&&!allowed(82,35.82));
  for(const [x,z] of eastBay.trees) assert.ok(!allowed(x,z)&&allowed(x-.53,z)&&allowed(x+.53,z));
});

test('行知楼东侧小路和停车棚西口的铺地、树箅、窗外净距与小地图相符', () => {
  scene.updateMatrixWorld(true);
  const path=scene.getObjectByName('xingzhi-east-path');
  const pcs=scene.children.filter(m=>m.visible&&m.isInstancedMesh&&m.geometry.attributes.position.count===24);
  const down=new T.Vector3(0,-1,0),westward=new T.Vector3(-1,0,0);
  function floor(x,z,y,parts){
    const p=new T.Raycaster(new T.Vector3(x,.4,z),down,0,.4).intersectObjects(parts,false)[0]?.point;
    assert.ok(p&&Math.abs(p.y-y)<1e-5,'铺面高度 '+[x,z,p?.y]);
  }
  function road(x,z){
    assert.ok(mapRoads.some(([a,b,w,d])=>Math.abs(x-a)<=w/2&&Math.abs(z-b)<=d/2),'地图漏画 '+[x,z]);
  }
  for(const x of [57.42,66.1,75.1,79.99]){floor(x,15.48,.058,[path]);road(x,15.48)}
  for(const z of [16.7,17.5,19.36,28.4,33.52,35.45]){floor(79.99,z,.058,[path]);road(79.99,z)}
  for(const z of [35.86,37.4,40.72,43.96,44,44.7,45.32]){floor(83.75,z,.062,pcs);road(83.75,z)}
  for(const [x,z] of eastBay.trees) floor(x+.29,z,.109,pcs);
  for(const [z,y] of [[23.58,1.024],[33.52,.88]]){
    const hit=new T.Raycaster(new T.Vector3(79.99,y,z),westward,0,.8).intersectObjects(pcs,false)[0];
    assert.ok(hit&&!allowed(hit.point.x+.345,z)&&allowed(hit.point.x+.36,z),'窗台和雨管卡箍要留出 35 厘米 '+z);
  }
});

test('车棚西口三棵树均可落叶，枝叶在檐面上方并避开追梦楼北窗', () => {
  const counts=eastBay.trees.map(()=>0),mat=new T.Matrix4(),p=new T.Vector3(),box=new T.Box3();
  const westEnd=eastBay.x-eastBay.len/2;
  for(const mesh of scene.children){
    if(!mesh.isInstancedMesh)continue;
    const crown=seasons.crown.includes(mesh)&&mesh.material.alphaTest>.3;
    if(!crown&&mesh.geometry.parameters?.radiusTop!==geo.branch.parameters.radiusTop)continue;
    const g=mesh.geometry.attributes.position;
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,mat);
      const [x,y,z]=mat.elements.slice(12,15);
      const index=eastBay.trees.findIndex(([a,b])=>Math.hypot(x-a,z-b)<3);
      if(index<0)continue;
      if(crown)counts[index]++;
      box.makeEmpty();
      for(let j=0;j<g.count;j++)box.expandByPoint(p.fromBufferAttribute(g,j).applyMatrix4(mat));
      if(box.max.x>westEnd-.18&&box.min.z<eastBay.z+eastBay.span/2+.08&&box.max.z>eastBay.z-eastBay.span/2-.09)
        assert.ok(box.min.y>3.5,'枝叶穿棚 '+[x,y,z]);
      if(index===2)assert.ok(box.max.z<sitePlan.chase[2]-.4,'枝叶贴到北窗 '+[x,y,z]);
    }
  }
  for(const n of counts)assert.ok(n>=14,'落叶分组中缺少路口树冠 '+counts);
});

test('停车棚横路与行知楼前横道不受灯杆、矮柱和旧车道石条阻挡',()=>{
  for(const z of [44,45.61,46.06,46.45,47,48,49.08,50.5,51.95])roundTrip([[0,z],[15,z]]);
  for(const z of [22,23.42,25.44,27.31])roundTrip([[0,z],[8.27,z]]);
  assert.ok(allowed(5.52,48)&&!allowed(5.52,42.46));
  assert.ok(allowed(6.57,46.45)&&!allowed(6.57,42.59));
  assert.ok(allowed(-7.84,14)&&!allowed(-7.84,15.08));
  for(const s of [-1,1])roundTrip([[s*4.82,8.3],[s*4.82,45.31]]);
});
