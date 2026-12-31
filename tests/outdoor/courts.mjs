import test from 'node:test';
import assert from 'node:assert/strict';
import {campusScene, roundTrip} from '../support/outdoor-scene.mjs';
const {uncertainty, allowed, buildLane, smallCourts, hoops, scene, geo, styleUniforms, T} = campusScene;

test('小球场三张网的方向、下垂和网柱与绕行边界一致，前后两面均可见',()=>{
  scene.updateMatrixWorld(true);
  const net=scene.getObjectByName('small-court-nets');
  assert.ok(net&&uncertainty.includes(net.material)&&net.material.transparent);
  assert.ok(net.material.forceSinglePass&&!net.material.depthWrite);
  assert.equal(net.material.side,T.DoubleSide);
  const {position,uv}=net.geometry.attributes;
  assert.equal(smallCourts.centers.length,3);
  assert.equal(position.count,uv.count);
  const rows=position.count/6;
  assert.ok(rows>=9&&rows%2===1);
  for(const [j,[x,z,across]] of smallCourts.centers.entries()){
    const start=j*2*rows;
    for(let i=0;i<rows;i++){
      const k=start+2*i;
      const u=(2*i/(rows-1)-1)*(smallCourts.post-.146);
      assert.ok(Math.abs(position.getX(k)-(across?x:x+u))<1e-5);
      assert.ok(Math.abs(position.getZ(k)-(across?z+u:z))<1e-5);
      assert.ok(Math.abs(position.getY(k)-position.getY(k+1)-.945)<1e-5);
      assert.ok(Math.abs(uv.getX(k)-i/(rows-1))<1e-6);
    }
    assert.ok(Math.abs(position.getY(start)-position.getY(start+rows-1)-.081)<1e-6);
    for(const s of [-1,1]){
      const dir=across?new T.Vector3(s,0,0):new T.Vector3(0,0,s);
      const from=new T.Vector3(x,1.74,z).addScaledVector(dir,-.87);
      const hit=new T.Raycaster(from,dir,0,1).intersectObject(net)[0];
      assert.ok(hit&&Math.abs(hit.distance-.87)<1e-5);
      assert.ok(allowed(from.x,from.z));
      assert.ok(!allowed(hit.point.x,hit.point.z));
    }
  }
  const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>'};
  net.material.onBeforeCompile(shader);
  assert.equal(shader.uniforms.modelStudy,styleUniforms.modelStudy);
  assert.ok(shader.fragmentShader.includes('fwidth('));
});

test('精英大道南侧能横穿，两纵场之间及最南排篮架与外墙之间均能往返',()=>{
  roundTrip([[79,136.98],[98.9,136.98],[98.9,108.4]]);
  roundTrip([[95.42,127.48],[109.41,127.48],[109.41,145.91],[95.55,145.91]]);
  roundTrip([[109.41,145.91],[109.41,108.5],[98.9,108.5]]);
  roundTrip([[76.5,240.46],[107.18,240.46]]);
  for(const [x,z] of [[104.35,109.94],[95.22,141.96]])assert.ok(allowed(x,z));
});

test('小球场铺面同篮球区衔接，分区线露出绿面，浅色中圈对准底图',()=>{
  scene.updateMatrixWorld(true);
  const kinds=[geo.box,geo.round].map(g=>g.attributes.position.count);
  const meshes=scene.children.filter(m=>m.visible&&m.isMesh&&
    (m.isInstancedMesh?kinds.includes(m.geometry.attributes.position.count):!m.material.transparent));
  const height=(x,z,target)=>{
    const ray=new T.Raycaster(new T.Vector3(x,.36,z),new T.Vector3(0,-1,0),0,.38);
    const hit=ray.intersectObjects(meshes,false)[0];
    assert.ok(hit&&Math.abs(hit.point.y-target)<1e-5,'球场高度 '+[x,z,target,hit?.point.y]);
  };
  const {length,width,pads}=smallCourts;
  for(const [x,z,across] of smallCourts.centers){
    const at=(u,v,y)=>across?height(x+v,z+u,y):height(x+u,z+v,y);
    for(const v of [-length/6,0,length/6])at(.7,v,.093);
    at(width/2-.03,1,.093);at(0,1,.076);
    at(0,length/2+.21,.063);at(0,-length/2-.21,.063);
  }
  assert.equal(pads[0][3],pads[1][2]);
  assert.equal(pads[1][3],hoops.z-hoops.depth*.5);
  assert.ok(pads[0][0]>buildLane.pathEdge&&pads[1][2]>135.2);
  // 本地 Esri 图上手动读取的六个中圈像素，用平面校核页的主轴和比例换算。
  for(const [i,[u,v]] of [[798,1004],[867,1004],[800,1132],[868,1132],[802,1258],[869,1258]].entries()){
    const x=hoops.x+(i%2?1:-1)*hoops.dx,z=hoops.z+(Math.floor(i/2)-1)*hoops.dz;
    assert.ok(Math.hypot(x-.24020449*(u-438-.017*(v-330)),z-.24020449*(v-330+.017*(u-438)))<1);
    height(x+.2,z+.33,.0835);height(x+.7,z-11,.085);
  }
});
