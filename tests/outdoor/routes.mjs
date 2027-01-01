import test from 'node:test';
import assert from 'node:assert/strict';
import {campusScene, walk, roundTrip} from '../support/outdoor-scene.mjs';
const {
  placeBook, points, pos, move, allowed, routeFrame, filmViews, smallCourts, sitePlan, inspectionView,
  direction, mapRoads
} = campusScene;

test('步行地点、视频中的地面机位均能原地落脚', () => {
  for (const [name,x,z] of points) assert.ok(allowed(x,z),name);
  for (const {name,point,pose} of Object.values(filmViews)) {
    if (point == null) continue;
    assert.ok(placeBook.get(point),point);
    const [x,z] = pose ?? placeBook.get(point).pose;
    assert.ok(allowed(x,z),name);
  }
});

test('全部室外地点和旧版地面影像链接可直达步行落点', () => {
  const {openView,location}=campusScene;
  const before=location.hash;
  function check(key,[x,z]){
    location.hash='#'+key;
    openView();
    assert.ok(Math.hypot(pos.x-x,pos.z-z)<1e-6,key);
  }
  try{
    for(const {places} of placeBook.groups){
      for(const place of places){
        check(place.id,place.pose);
        if(place.alias)check(place.alias,place.pose);
      }
    }
    for(const [key,{point,pose}] of Object.entries(filmViews)){
      if(point)check(key,pose??placeBook.get(point).pose);
    }
  }finally{location.hash=before}
});

test('主席台、运河桥和西岸的直达链接分别落到各自步行机位', () => {
  const {openView,location}=campusScene;
  const before=location.hash;
  try{
    for(const [key,name] of [['onstage','主席台上 · 面向跑道'],['onbridge','桥上望运河'],['willows','西岸树下']]){
      const [,x,z]=points.find(p=>p[0]===name);
      location.hash='#'+key;
      openView();
      assert.ok(Math.hypot(pos.x-x,pos.z-z)<1e-6,key);
    }
  }finally{location.hash=before}
});

test('从西门经栋梁大道和连廊往返操场，整条导览路线均可步行', () => {
  const path = Array.from({length:811}, (_,i) => routeFrame(i/10));
  roundTrip(path);
  assert.ok(!allowed(-24,148) && !allowed(24,148), '场边围栏不可横穿');
});

test('对照机位还原相机位置和朝向，缺值或越界时保持原位', () => {
  const eye=[143,1.7,111],target=[154.4,6.5,132];
  assert.ok(inspectionView('look='+eye+','+target));
  const ray=direction(),distance=Math.hypot(11.4,4.8,21);
  for (const [i,axis] of ['x','y','z'].entries()) {
    assert.equal(pos[axis],eye[i]);
    assert.ok(Math.abs(pos[axis]+ray[axis]*distance-target[i])<1e-6);
  }
  for(const key of ['look=4.1,1.7','look=,1.7,4,2,3,4','look=0,0,0,0,0,0','look=0,7,0,0,7,0','look=0,7,0,Infinity,0,0','look=0,7,0,0,7000,1','gym']) {
    assert.ok(!inspectionView(key),key);
    assert.equal(pos.x,143);
  }
});

test('中心路与东翼纵路接缝有连续铺装，北院七条采样线均可往返', () => {
  const paved=(x,z)=>mapRoads.some(([a,b,w,d])=>Math.abs(x-a)<=w/2+1e-6&&Math.abs(z-b)<=d/2+1e-6);
  for(let j=0;j<=40;j++){
    assert.ok(paved(12.5+j*.1,0));
    assert.ok(paved(120,104+j*.06));
  }
  for(let x=38;x<=44;x++)roundTrip([[x,-1],[x,-24]]);
  roundTrip([[0,0],[41,0],[41,-24]]);
  roundTrip([[0,49.08],[83.7,49.08],[83.7,101],[120,101],[120,188]]);
  roundTrip([[83.7,101],[192,101],[192,183]]);
});

test('三处室外门厅均可登阶、到门前再下阶，玻璃门保持关闭', () => {
  for(const [x,z,dx,dz] of [[.3,sitePlan.office[3],0,1],[sitePlan.yifu[0],-.4,-1,0],[sitePlan.xFront[0],25.5,-1,0]]){
    const point=d=>[x+dx*d,z+dz*d];
    const stairs=Array.from({length:31},(_,i)=>point(4.3-i*.1));
    roundTrip(stairs);
    walk(stairs);
    assert.ok(Math.abs(pos.y-2.21)<1e-6);
    move(-dx*1.8,-dz*1.8);
    assert.ok(Math.hypot(pos.x-x,pos.z-z)>=.73+.20-1e-6 && !allowed(...point(.67)));
    walk([...stairs].reverse());
    assert.ok(Math.abs(pos.y-1.74)<1e-6);
  }
});

test('门柱、伸缩门、路桩、灯杆和长椅有阻挡，西门中段保持开放', () => {
  for(let z=-2.4;z<=2.4;z+=.8)roundTrip([[-55,z],[-33,z]]);
  for(const x of [-47.2,-41.2])assert.ok(!allowed(x,-4.36));
  for(let i=0;i<4;i++)assert.ok(!allowed(-41+.58*i,-4.24));
  for(const x of [-44.05,-36.99])for(const z of [5.72,7.34])assert.ok(!allowed(x,z));
  assert.ok(!allowed(-37.1,-4.53)&&!allowed(-35.5,4.53));
  for(const s of [-1,1])assert.ok(!allowed(-46.65,4.01*s));
  for(const [x,z] of [[-44.977,20.32],[-46.5,9.5],[-35,-8.6],[5.52,33],[-18,-5.42],[-6.3,5],[7.84,14],[34,135.9],[-33,20.5],[-71,146.68]])
    assert.ok(!allowed(x,z),'有构件的位置 '+x+', '+z);
});

test('东庭和筑梦楼南侧棚柱有碰撞，球场边栏与球网仍可绕过', () => {
  for(const x of [45.6,52.73])for(const z of [93.76,96.9])assert.ok(!allowed(x,z));
  for(const x of [19.62,70.4])for(let i=-2;i<=2;i++)for(const s of [-1,1])
    assert.ok(!allowed(x+i*3.5,121.6+s*1.85));
  // 两张旧网的位置已按影像校正。保留旧绕行路线，并从新网两端各绕行一次。
  for(const z of [116.69,134.47]){
    roundTrip([[104,z-2],[98.9,z-2],[98.9,z+2],[104,z+2]]);
  }
  for(const [x,z,across] of smallCourts.centers){
    const at=(u,v)=>across?[x-v,z+u]:[x+u,z+v];
    for(const u of [0,-smallCourts.post,smallCourts.post])assert.ok(!allowed(...at(u,0)));
    for(const s of [-1,1])roundTrip([at(0,-2),at(5.1*s,-2),at(5.1*s,2),at(0,2)]);
  }
  assert.ok(!allowed(110.2,169)&&!allowed(110.2,229));
  roundTrip([[108,153],[108,147],[113,147]]);
});
