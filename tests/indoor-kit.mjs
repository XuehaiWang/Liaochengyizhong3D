// 同一教室的家具、板书和阴影成组显示。三种模型导入时仅复用完全相同的几何。
import {buildingPlan} from './support/teaching.mjs';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {test} from 'node:test';
import {readScript as read} from '../tools/modules.mjs';
import {load} from './support/indoor-model.mjs';

const T = runInNewContext(read('vendor/three.min.js')+'\nTHREE');
let textures=0;
const styleUniforms={modelStudy:{value:0}};
const api = runInNewContext(read('indoor/classroom.js')+'\n'+read('indoor/wing-map.js')+
  '\n({shareDeskGeometry,studyDetails,classroomVisibility,indoorPlan,mapDestination})',{
    T, styleUniforms, v:(...args)=>new T.Vector3(...args), pi:Math.PI, graphic:(width,height)=>{ textures++; return new T.Texture({width,height}); }
  });

test('第一排课桌有上下两层敞口，左右两副 T 脚保留双柱间隙',async()=>{
  const {group}=await load('zhumeng');
  const frame=new T.Mesh(group.getObjectByName('desks.matte').geometry,
    new T.MeshBasicMaterial({side:T.DoubleSide}));
  // 第一排不做随机平移。射线从学生侧向黑板，只检查桌子前半段。
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(-1,0,0),0,.26);
  const hit=(y,z=0)=>{
    ray.ray.origin.set(2.76+.245,y,1.725-.3065+z);
    return ray.intersectObject(frame,false).length>0;
  };
  for(const y of [.512,.577,.755])assert.ok(hit(y),'缺少板面 '+y);
  for(const y of [.545,.647])assert.ok(!hit(y),'书斗开口被封 '+y);
  for(const z of [-.255,.255]){
    assert.ok(hit(.25,z)&&hit(.02,z));
    ray.ray.origin.set(2.76,.25,1.725-.3065+z-.08);
    ray.ray.direction.set(0,0,1);
    assert.equal(ray.intersectObject(frame,false).length,0);
    ray.ray.direction.set(-1,0,0);
  }
});

test('同种顶点列共享，颜色、书页 UV 或索引改变的教室保留各自的网格',()=>{
  const g=new T.BoxGeometry();
  g.setAttribute('color',g.attributes.position.clone());
  const shared=api.shareDeskGeometry(g);
  assert.equal(api.shareDeskGeometry(g.clone()),shared);
  const recolored=g.clone(),modified=g.clone(),differentPage=g.clone(),plain=g.clone();
  recolored.attributes.color.setX(0,.23);
  modified.index.setX(0,1);
  differentPage.attributes.uv.setY(0,.38);
  plain.deleteAttribute('uv');
  assert.equal(api.shareDeskGeometry(recolored),recolored);
  assert.equal(api.shareDeskGeometry(modified),modified);
  assert.equal(api.shareDeskGeometry(differentPage),differentPage);
  assert.equal(api.shareDeskGeometry(plain),plain);
});

test('三座楼使用一套板书、课件和阴影，站在每间教室内能看到本间全部陈设',()=>{
  const ox=19,oz=-11;
  const view=new T.PerspectiveCamera(67,1.65,.05,800);
  for (const id of ['zhumeng','zhuimeng','yuanmeng']) {
    const data=buildingPlan(id);
    const plan=api.indoorPlan(data),parts=data.parts.desks.at,batches=[];
    api.studyDetails(parts,batches,new T.Group());
    const select=api.classroomVisibility(parts,batches,ox,oz,data.level);
    assert.equal(batches.length,3);
    for (let j=0; j<parts.length; j++) {
      const [a,y,b,s,sx=1,,sz=1]=parts[j];
      const level=Math.round((y-data.base)/data.level);
      const {x,z,pitch,yaw}=api.mapDestination(plan,level,a+5*s*sx,b+4*s*sz);
      view.position.set(ox+x,y+1.64,oz+z);
      view.rotation.set(pitch,-yaw,0,'YXZ');
      view.updateMatrixWorld();
      select(x,z,view.position.y,view);
      for (const [,slots] of batches) {
        assert.ok(slots[j].room.visible);
        for (const [n,slot] of slots.entries()) {
          const [,h,t]=parts[n];
          if (n!==j&&(h!==y||t===b)) assert.ok(!slot.room.visible);
        }
      }
    }
    // 从走廊朝门里看，不能把门内的那一间一起剔除。
    const [x,h,z,s]=parts[0];
    view.position.set(x+ox+s*1.4,h+1.64,z+oz-s*1.52);
    view.lookAt(x+ox+s*1.4,h+1.64,z+oz+s*3);
    view.updateMatrixWorld();
    select(view.position.x-ox,view.position.z-oz,view.position.y,view);
    assert.ok(batches[0][1][0].room.visible);
    for(const white of [1,0]){
      styleUniforms.modelStudy.value=white;
      select(view.position.x-ox,view.position.z-oz,view.position.y,view);
      for(const [mesh] of batches){
        if(mesh.name==='lesson.shadows')assert.equal(mesh.geometry.drawRange.count,white?6:18);
        else assert.equal(mesh.material.visible,!white);
      }
    }
  }
  assert.equal(textures,3);
});

test('走廊接触阴影沿实体墙逐渐变淡，不把开口或活动家具烘在地面上',()=>{
  const hallContact=runInNewContext(read('indoor/model.js')+'\nhallContact',{T});
  const {image}=hallContact([10,5],[[0,1,4.25,1.2,false],[5.75,1,10,1.2,false],[1,3,2,4,true]]);
  const sample=(x,z)=>image.data[Math.floor(z*12)*image.width+Math.floor(x*12)];
  assert.ok(sample(3,1.21)>sample(3,1.5)&&sample(3,1.5)>sample(3,1.95));
  assert.ok(sample(5,1.2)<10);
  assert.equal(sample(1.5,3.5),0);
});

test('三楼的前后板书、两块屏幕、地面和讲桌贴合旋转缩放后的模型',()=>{
  // 对照 study.py 给出的表面。两块屏幕共享同一块课件，另外两张图要隔开采样。
  const faces=[
    [[.25,1.73,3.92],[9.751,1.795,4.21]],
    [[.399,1.794,6.66],[1.315,1.244,3.568]],
    [[5,.007,4],[1.32,1.0015,4],[.112,2.815,4]]
  ];
  for(const id of ['zhumeng','zhuimeng','yuanmeng']){
    const parts=buildingPlan(id).parts.desks.at;
    const batches=[];
    api.studyDetails(parts,batches,new T.Group());
    assert.equal(batches.length,3);
    for(const [index,[mesh,slots]] of batches.entries()){
      const {position,uv}=mesh.geometry.attributes;
      assert.equal(mesh.geometry.index.count,6*faces[index].length);
      assert.equal(position.count,4*faces[index].length);
      if(index===1) {
        for(let k=0;k<4;k++)assert.equal(uv.getY(k),uv.getY(k+4));
      } else assert.ok(uv.getY(0)>uv.getY(6));
      for(const [j,[x,y,z,s,sx=1,sy=1,sz=1]] of parts.entries()){
        const point=k=>new T.Vector3().fromBufferAttribute(position,k).applyMatrix4(slots[j].matrix);
        for(const [side,[u,h,v]] of faces[index].entries()){
          const k=side*4,origin=point(k);
          const center=origin.clone().lerp(point(k+2),.5);
          const expected=new T.Vector3(x+s*sx*u,y+sy*h,z+s*sz*v);
          assert.ok(center.distanceTo(expected)<1e-5,id+' '+index+' '+side);
          const right=point(k+1).sub(origin),up=point(k+3).sub(origin);
          const normal=right.cross(up).normalize();
          if(index===2&&side<2)assert.ok(normal.y>.999);
          else if(index===2)assert.ok(normal.x*s>.999);
          else assert.ok(normal.x*s*(side?-1:1)>.999&&up.y>0);
          assert.ok(uv.getX(k)<uv.getX(k+1)&&uv.getY(k)<uv.getY(k+3));
        }
      }
    }
  }
});

test('不同开间的板书与课件都能完整放下，横纵每像素对应相同长度',()=>{
  const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,a+' ≠ '+b);
  let checked=0;
  for(const id of ['zhumeng','zhuimeng','yuanmeng']){
    const parts=buildingPlan(id).parts.desks.at,batches=[];
    api.studyDetails(parts,batches,new T.Group());
    for(const [mesh,slots] of batches){
      const {position,uv,panelFit}=mesh.geometry.attributes;
      if(mesh.name==='lesson.shadows'){
        assert.equal(panelFit,undefined);
        continue;
      }
      const screen=mesh.name==='lesson.screens',map=mesh.material.map;
      const shader={...T.ShaderLib.basic};
      mesh.material.onBeforeCompile(shader);
      assert.match(shader.vertexShader,/attribute vec4 panelFit;/);
      assert.ok(shader.vertexShader.indexOf('#include <uv_vertex>')<shader.vertexShader.indexOf('vMapUv='));
      if(screen){
        assert.equal(map.wrapS,T.ClampToEdgeWrapping);
        assert.equal(map.wrapT,T.ClampToEdgeWrapping);
      }
      for(const k of [0,4]){
        const px=map.image.width,py=map.image.height*(uv.getY(k+2)-uv.getY(k));
        near(py,screen?540:k?464:510);
        for(let j=k;j<k+4;j++){
          near(panelFit.getX(j),(position.getZ(k)+position.getZ(k+2))/2);
          near(panelFit.getY(j),(position.getY(k)+position.getY(k+2))/2);
          near(panelFit.getZ(j),panelFit.getZ(k));
          assert.equal(panelFit.getW(j),Number(screen));
        }
        for(const {matrix} of slots){
          const p=j=>new T.Vector3().fromBufferAttribute(position,j).applyMatrix4(matrix);
          const w=p(k).distanceTo(p(k+1)),h=p(k).distanceTo(p(k+3));
          // 以变换后面板实长独立求最大可容纳的等比矩形，再核对着色器参数。
          const pixel=Math.min(w/px,h/py),scale=new T.Vector3().setFromMatrixScale(matrix);
          const ratio=panelFit.getZ(k)*scale.z/scale.y;
          near(w/Math.max(1,ratio),px*pixel);
          near(h/Math.max(1,1/ratio),py*pixel);
          checked++;
        }
      }
    }
  }
  assert.equal(checked,60*4);
});
