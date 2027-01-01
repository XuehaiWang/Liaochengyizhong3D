import test from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {campusScene} from '../support/outdoor-scene.mjs';
const {
  uncertainty, highlight, pos, sitePlan, inspectionView, scene, seasons, geo, trunks, grounds,
  styleUniforms, siteCenter, siteRadius, mapFrame, horizon, westBounds, T
} = campusScene;

test('护岸和桥石与路标、体育馆使用独立的材质编号和着色分支', () => {
  const {finish,surfaceGLSL}=campusScene;
  assert.equal(new Set(Object.values(finish)).size,Object.keys(finish).length);
  const branches=Array.from(surfaceGLSL().matchAll(/\bid==([0-9]+)\b/g),m=>Number(m[1]));
  for(const key of ['quay','granite','roadPaint','gymTile']){
    assert.equal(branches.filter(id=>id===finish[key]).length,1,key);
  }
});

test('材质注册顺序可以改变，重名和重复占色在建场前报错',()=>{
  const source=readFileSync(new URL('../../web/finish/registry.js',import.meta.url),'utf8');
  const create=runInNewContext(source+'\ncreateFinishRegistry');
  for(const order of [['a','b'],['b','a']]){
    const r=create();
    r.register('paint',[]);
    for(const key of order)r.register(key,[key==='a'?1:2],key+'();',{details:key==='b'});
    assert.throws(()=>r.register('a',[3],'c();'),/重名/);
    assert.throws(()=>r.register('c',[1],'c();'),/同时属于/);
    assert.throws(()=>r.register('invalid',[4]),/缺少着色代码/);
    r.seal();
    assert.throws(()=>r.register('late',[]),/已装配/);
    assert.equal(r.surfaceOf(1),r.ids.a);
    assert.equal(r.surfaceOf(2),r.ids.b);
    assert.equal(r.surfaceOf(3),r.ids.paint);
    const [basic,details]=r.branches().replace(/\s/g,'').split('#ifdefCAMPUS_DETAILS');
    assert.ok(basic.includes('if(id=='+r.ids.a+'){a();}'));
    assert.ok(details.includes('if(id=='+r.ids.b+'){b();}'));
  }
});

test('表面尺寸、细节开关与白模玻璃使用同一套材质编号',()=>{
  const {finish,surfaceOf,surfaceGLSL,dressMaterial}=campusScene;
  assert.ok(Object.isFrozen(finish));
  for(const [c,w,h,d,key] of [
    [0x6f898c,1,.3,1,'paint'],[0x6f898c,1,.31,1,'glass'],
    [0xe0e2dc,2,.38,2,'paint'],[0xe0e2dc,2,.37,2,'paving'],
    [0xf9f8f3,4,1,3,'paint'],[0xf9f8f3,4,1,4,'stucco'],
    [0xd7dcd9,4,1,4,'roofDeck'],[0x538077,1,1,1,'gymPane']
  ])assert.equal(surfaceOf(c,'box',w,h,d),finish[key],key);
  const glsl=surfaceGLSL();
  const study=glsl.split('diffuseColor.rgb=mix(diffuseColor.rgb*k,').at(-1);
  for(const key of ['glass','gymPane'])assert.match(study,new RegExp('id=='+finish[key]+'\\b'));
  const detail=glsl.split('#ifdef CAMPUS_DETAILS')[1].split('#endif')[0];
  for(const [key,id] of Object.entries(finish)){
    if(key==='paint'||key==='rim')continue;
    const check=new RegExp('id=='+id+'\\b');
    assert.match(glsl,check,key);
    const material={};
    dressMaterial(material,id);
    assert.equal(Boolean(material.defines?.CAMPUS_DETAILS),check.test(detail),key);
  }
});

test('树冠、落叶枝梢和灌木避开各栋建筑、西侧长棚与南庭木架', () => {
  const bounds=[...Object.entries(sitePlan),['圆梦楼西侧长棚',westBounds[0]],['南庭木架',westBounds[1]]],m=new T.Matrix4(),p=new T.Vector3();
  // 按平面的实际角点检查，即使贴图的角落透明也留出空间。
  const twigs=new Set(seasons.twigs);
  let leaves=0,branches=0;
  for(const mesh of scene.children){
    if(!mesh.isInstancedMesh)continue;
    const fan=mesh.material.alphaTest>.3;
    const stem=mesh.geometry.parameters?.radiusTop===geo.branch.parameters.radiusTop;
    if(!fan&&!twigs.has(mesh)&&!stem)continue;
    if(fan)leaves+=mesh.count;else branches+=mesh.count;
    const g=mesh.geometry.attributes.position;
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,m);
      const box=new T.Box3();
      for(let j=0;j<g.count;j++)box.expandByPoint(p.fromBufferAttribute(g,j).applyMatrix4(m));
      for(const [id,[a,b,c,d]] of bounds){
        if(box.max.x<=a||box.min.x>=b||box.max.z<=c||box.min.z>=d)continue;
        assert.ok(false,id+' 范围内有枝叶 '+box.getCenter(p).toArray().map(v=>v.toFixed(2)));
      }
    }
  }
  assert.ok(leaves>trunks.length&&branches>trunks.length,'枝叶实例均已加载');
});

test('底座和树下的接触阴影在纹理四边都留出空白', () => {
  const {x,y,z:span}=styleUniforms.contactArea.value;
  for(const [u,v] of [...grounds,...trunks]){
    const margin=Math.min(u-x,v-y,x+span-u,y+span-v);
    assert.ok(margin>=10,'贴图边缘需避开树影 '+u+', '+v);
  }
});

test('小地图覆盖整个底座，校外环境的树冠实例在底座之外', () => {
  for(const [x,z] of grounds){
    const u=mapFrame.x+x*mapFrame.scale,v=mapFrame.y+z*mapFrame.scale;
    assert.ok(u>=19.99&&u<=500.01&&v>=19.99&&v<=404.01,'小地图应留出指针宽度');
  }
  const m=new T.Matrix4(),p=new T.Vector3();
  let count=0;
  for(const mesh of horizon.children){
    if(!mesh.isInstancedMesh||!mesh.material.alphaTest)continue;
    const g=mesh.geometry.attributes.position;
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,m);
      for(let j=0;j<g.count;j++){
        p.fromBufferAttribute(g,j).applyMatrix4(m);
        assert.ok(Math.hypot(p.x-siteCenter.x,p.z-siteCenter.y)>siteRadius);
      }
      count++;
    }
  }
  assert.ok(count>0);
});

test('白模颜色覆盖树心、外层叶片与地被，含标为推定的材质副本', () => {
  const materials=new Set();
  for(const mesh of new Set([...scene.children,...seasons.crown])){
    if(!mesh.isInstancedMesh||!mesh.material.vertexColors)continue;
    if(mesh.geometry.type==='IcosahedronGeometry'||mesh.material.alphaTest>.3||seasons.crown.includes(mesh))
      materials.add(mesh.material);
  }
  let pending=0;
  for(const material of materials){
    const shader={uniforms:{},fragmentShader:'#include <color_fragment>'};
    material.onBeforeCompile(shader);
    assert.ok(shader.uniforms.modelStudy===styleUniforms.modelStudy&&shader.fragmentShader.includes('modelStudy'),'漏掉白模的叶片或地被');
    if(uncertainty.includes(material))pending++;
  }
  assert.ok(pending>0&&materials.size>pending);
});

test('多次开关待核标记后，叶片颜色和自发光完全还原', () => {
  const baseline=uncertainty.map(m=>[m.color.getHex(),m.emissive?.getHex()]);
  assert.ok(baseline.some(([,emit])=>emit>0));
  highlight(true);highlight(true);
  assert.ok(uncertainty.every(m=>m.color.getHex()===0xffb560));
  highlight(false);highlight(false);
  for(let i=0;i<uncertainty.length;i++){
    const m=uncertainty[i];
    assert.equal(m.color.getHex(),baseline[i][0]);assert.equal(m.emissive?.getHex(),baseline[i][1]);
  }
});

test('对照机位可同时还原光照和落叶状态，无效参数不会移动相机或切换季节',()=>{
  const key='look=83.39,1.74,69.42,86.85,1.34,78.8';
  try{
    assert.ok(inspectionView(key+',2,1'));
    assert.ok(seasons.crown.every(m=>!m.visible)&&seasons.twigs.every(m=>m.visible));
    assert.equal(styleUniforms.modelStudy.value,1);
    for(const suffix of [',1',',0,2',',1,-1',',.5,1',',3,0',',1,,0']){
      assert.ok(!inspectionView('look=8,2,7,3,5,2'+suffix));
      assert.ok(pos.x===83.39&&styleUniforms.modelStudy.value===1&&seasons.crown.every(m=>!m.visible));
    }
    assert.ok(inspectionView(key+',1,0'));
    assert.ok(seasons.crown.every(m=>m.visible)&&seasons.twigs.every(m=>!m.visible));
    assert.equal(styleUniforms.warm.value,1);
    assert.ok(inspectionView(key));assert.equal(styleUniforms.warm.value,1);
  }finally{
    inspectionView(key+',0,0');
  }
});
