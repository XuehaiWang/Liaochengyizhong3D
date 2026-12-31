import test from 'node:test';
import assert from 'node:assert/strict';
import {campusScene, roundTrip} from '../support/outdoor-scene.mjs';
const {allowed, eastLane, mapRoads, scene, trunks, T} = campusScene;

test('从棚口往南有四条通行线，两边步道和树池之间的开口均可往返', () => {
  const {openings,turn}=eastLane;
  for(const x of [82.47,83.7,85.36,86.34])
    roundTrip([[x,49.08],[x,101],[120,101]]);
  for(const z of [56.18,...openings,96.63]){
    for(const dz of [-.38,0,.38]) roundTrip([[81.64,z+dz],[90.52,z+dz]]);
  }
  roundTrip([[79.99,49.08],[85.63,49.08],[85.63,56.18],[90.52,56.18],
    [90.52,turn],[90.52,101],[91.75,101],[91.75,107.25]]);
  roundTrip([[81.67,54.06],[81.67,96.72],[90.59,96.72],[90.59,56.18]]);
  assert.ok(!allowed(81.61,53.15)&&!allowed(82.16,53.15)&&allowed(82.26,53.15),'线架基座');
  assert.ok(!allowed(80.96,80.58)&&allowed(81.38,80.58),'东侧窗台净距');
});

test('原来的七棵行道树和横路第一棵均落在草地内，车道和开口没有树干', () => {
  const {treeX,half,beds,walkEdge,east,openings}=eastLane;
  const row=trunks.filter(([x,z])=>x>walkEdge&&x<treeX+half+1&&z>53&&z<97.2);
  assert.equal(row.length,8);
  for(const [x,z,r] of row){
    assert.ok(x-r>east,'树根越过路缘 '+x);
    assert.ok(Math.abs(x-treeX)+r<half-.16,'石边与树根相交 '+x);
    assert.ok(beds.some(([a,b])=>z-r>a+.16&&z+r<b-.16),'树干占用开口 '+z);
  }
  for(const [a,b] of beds){
    const z=(a+b)/2;
    assert.ok(!allowed(treeX,z)&&!allowed(treeX-half+.02,z)&&!allowed(treeX+half-.02,z));
    assert.ok(allowed(treeX+half+.45,z)&&allowed(treeX-half-.45,z));
  }
  for(const z of [56.18,...openings,96.63])assert.ok(allowed(treeX,z));
});

test('追梦楼东侧两条步道、横路与树池铺面连续，排水箅位于管脚及路缘', () => {
  scene.updateMatrixWorld(true);
  const pcs=scene.children.filter(m=>m.visible&&m.isInstancedMesh&&m.geometry.attributes.position.count===24);
  const down=new T.Vector3(0,-1,0),left=new T.Vector3(-1,0,0);
  const get=(x,y,z,d,s)=>new T.Raycaster(new T.Vector3(x,y,z),d,0,s).intersectObjects(pcs,false)[0]?.point;
  const height=(x,z,y)=>{
    const p=get(x,.56,z,down,.57);
    assert.ok(p&&Math.abs(p.y-y)<1e-5,'高度不符 '+[x,z,p?.y]);
  };
  const road=(x,z,y)=>{
    height(x,z,y);
    assert.ok(mapRoads.some(([a,b,w,d])=>Math.abs(x-a)<=w/2&&Math.abs(z-b)<=d/2),'小地图漏画 '+[x,z]);
  };
  for(const z of [56.21,59.26,65.32,73.93,78.86,82.47,88.5,94.66,96.73]){
    road(81.69,z,.074);road(83.7,z,.042);road(90.54,z,.074);
  }
  for(const z of [56.18,...eastLane.openings,96.63])road(eastLane.treeX,z,.074);
  for(const [a,b] of eastLane.beds){
    const z=(a+b)/2;
    height(eastLane.treeX-.68,z,.194);
    height(eastLane.treeX+eastLane.half-.08,a+.27,.2385);
    height(eastLane.east-.22,b-.84,.069);
  }
  for(const z of [79.063,97.22]){
    const p=get(81.53,.88,z,left,1);
    assert.ok(p&&p.x>80.95&&!allowed(p.x+.34,z)&&allowed(p.x+.36,z),'管箍与步行边界不符 '+z);
    height(81,z,.123);
  }
  const p=get(81.53,1.02,80.58,left,1);
  assert.ok(p&&p.x>80.87&&!allowed(p.x+.345,80.58),'外挑窗台');
});

test('沿树池向东看，路口矮墙的红色墙裙与高楼转角没有共面的重叠色块', () => {
  scene.updateMatrixWorld(true);
  const parts=scene.children.filter(m=>m.visible&&m.isInstancedMesh&&m.geometry.attributes.position.count===24);
  function face(y,z,x){
    const hits=new T.Raycaster(new T.Vector3(x-1,y,z),new T.Vector3(1,0,0),0,1.2).intersectObjects(parts,false);
    assert.ok(hits.length&&Math.abs(hits[0].point.x-x)<.002,'墙端应在 '+[x,y,z]);
    assert.equal(hits.filter(p=>Math.abs(p.point.x-x)<.003).length,1);
  }
  face(.56,55.84,91.072);
  face(1.51,55.84,91.1);
  face(2.47,56.91,98.1);
  face(2.47,57.04,98.1);
});
