import test from 'node:test';
import assert from 'node:assert/strict';
import {campusScene, roundTrip} from '../support/outdoor-scene.mjs';
const {
  points, pos, move, setWalk, allowed, mapRoads, geographyPaths, gardenMouths, avenueBeds,
  gardenJoin, avenueEdge, yuanSteps, yuanPath, scene, seasons, trunks, T
} = campusScene;

test('地理园木架和踏石能绕一圈，地球仪和景石不可穿越', () => {
  const ring = Array.from({length:65}, (_,i) => {
    const a = Math.PI*i/32;
    return [-25.1+5.65*Math.cos(a),28.4+5.65*Math.sin(a)];
  });
  roundTrip(ring);
  assert.ok(!allowed(-12.32,29.66) && !allowed(-25.1,28.4));
});

test('地理园四条曲径沿铺装中心往返，长椅留在路旁', () => {
  for(const [,points] of geographyPaths){
    const path=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)));
    roundTrip(path.getPoints(points.length*24).map(p=>[p.x,p.z]));
  }
  assert.ok(!allowed(-9.43,44.2));
});

test('圆梦楼天井曲径接东侧通道，西端弧阶可正向和侧向上下', () => {
  const path=new T.CatmullRomCurve3(yuanPath.map(([x,z])=>new T.Vector3(x,0,z)));
  roundTrip([...path.getPoints(130).map(p=>[p.x,p.z]),[-14,74.77],[-6,74.77],[0,74.77]]);
  const t=yuanSteps;
  for(const a of [-.75,0,.75]){
    const onStep=r=>[t.x+r*Math.cos(a),t.z+t.aspect*r*Math.sin(a)];
    const stairs=Array.from({length:31},(_,i)=>onStep(t.radius+.27-i*.085));
    roundTrip(stairs);
    setWalk(...stairs[0]);
    for(const [x,z] of stairs){
      const last=pos.y;
      move(x-pos.x,z-pos.z);
      assert.ok(pos.y>=last-1e-5&&pos.y-last<.03);
    }
    assert.ok(Math.abs(pos.y-1.74-t.rise*t.count)<.001);
  }
});

test('栋梁大道三处园路开口连到曲径，坡面、步行高度和小地图一致',()=>{
  scene.updateMatrixWorld(true);
  const meshes=scene.children.filter(m=>m.visible&&m.isMesh&&
    (m.isInstancedMesh?m.geometry.attributes.position.count===24:!m.material.transparent));
  const height=(x,z)=>{
    const ray=new T.Raycaster(new T.Vector3(x,.44,z),new T.Vector3(0,-1,0),0,.45);
    return ray.intersectObjects(meshes,false)[0]?.point.y
  };
  assert.equal(gardenMouths.length,3);
  for(const [i,[z,w]] of gardenMouths.entries()){
    const [pathWidth,pts]=geographyPaths[i];
    assert.equal(pathWidth,w);
    assert.ok(pts.some(([a,b])=>a===-gardenJoin&&b===z));
    assert.ok(mapRoads.some(([x,t,width,depth])=>t===z&&depth===w&&
      Math.abs(x+width/2+avenueEdge)<1e-6&&Math.abs(x-width/2+gardenJoin)<1e-6));
    for(const sign of [-1,1]){
      const side=new T.Raycaster(new T.Vector3(-8.22,.09,z),new T.Vector3(0,0,sign),0,1.16);
      const hit=side.intersectObjects(meshes.filter(m=>!m.isInstancedMesh),false)[0];
      assert.ok(hit&&Math.abs(hit.distance-w/2-.105)<.07,'收边下方露缝 '+[z,sign,hit?.distance]);
    }
    for(const offset of [-.55,0,.55]){
      const t=z+offset;
      roundTrip([[-4,t],[-8.68,t]]);
      setWalk(-avenueEdge,t);
      for(let j=1;j<=32;j++){
        const x=-avenueEdge-(gardenJoin-avenueEdge)*j/32,old=pos.y;
        move(x-pos.x,0);
        assert.ok(Math.abs(pos.x-x)<1e-6&&pos.y>=old-1e-6&&pos.y-old<.006);
        if(j%4)continue;
        const y=height(x,t);
        assert.ok(Math.abs(y-(.043+j/32*.143))<.0001,'入口地面 '+[x,t,y]);
        assert.ok(Math.abs(pos.y-1.74-y)<.044);
      }
      setWalk(-gardenJoin,t);
      assert.ok(Math.abs(pos.y-1.884)<1e-6);
      assert.ok(Math.abs(height(-gardenJoin-.15,t)-.186)<.0001);
    }
  }
  for(const [s,a,b] of avenueBeds){
    const z=(a+b)/2+.13;
    assert.ok(Math.abs(height(s*5.42,z)-.182)<1e-5,'路缘 '+[s,z]);
    assert.ok(Math.abs(height(s*5.83,z)-.157)<1e-5,'草面 '+[s,z]);
    if(b-a>5)assert.ok(Math.abs(height(5.205*s,b-1.03)-.062)<1e-5);
  }
});

test('花带避开三处铺面和树干，茎、花冠和远景共用根部位置，落叶开关覆盖各级细节',()=>{
  const lods=scene.children.filter(m=>m.isLOD&&m.name.startsWith('planting-'));
  const m=new T.Matrix4(),cam=new T.PerspectiveCamera();
  let count=0,flowers=0;
  assert.ok(lods.length>=3);
  for(const lod of lods){
    const [near,far,empty]=lod.levels.map(l=>l.object);
    const find=key=>lod.getObjectByName('groundcover-'+key);
    const green=find('leaves'),pink=find('blossoms');
    assert.ok(green&&green.instanceMatrix===find('sprigs').instanceMatrix);
    if(pink){
      assert.ok(find('stems').instanceMatrix===pink.instanceMatrix&&find('buds').instanceMatrix===pink.instanceMatrix);
      assert.equal(pink.count,find('stems').count);
    }
    assert.ok([...near.children,...far.children].every(o=>seasons.crown.includes(o)));
    for(const [level,r] of [[near,1],[far,lod.levels[1].distance+2],[empty,lod.levels[2].distance+3]]){
      cam.position.copy(lod.position);cam.position.y+=r;
      lod.updateMatrixWorld(true);cam.updateMatrixWorld(true);lod.update(cam);
      assert.ok(level.visible&&lod.children.filter(c=>c.visible).length===1);
    }
    // 验证后恢复默认级别，避免机位截图受测试相机影响。
    cam.position.copy(lod.position);cam.updateMatrixWorld(true);lod.update(cam);
    for(const mesh of [green,pink]){
      if(!mesh)continue;
      for(let i=0;i<mesh.count;i++){
        mesh.getMatrixAt(i,m);
        const [x,y,z]=m.elements.slice(12,15);
        if(z<7||z>53||Math.abs(x)>8.5)continue;
        const r=m.elements[5]*(mesh===green?.64:.25);
        assert.ok(Math.abs(y-.157)<1e-6);
        assert.ok(avenueBeds.some(([s,a,b])=>s*x>5.65+r&&s*x<7.51-r&&z>a+.14+r&&z<b-.14-r));
        for(const [u,t,d] of trunks)if(Math.abs(x-u)<1&&Math.abs(z-t)<1)assert.ok(Math.hypot(x-u,z-t)>d-.21+r);
        if(mesh===green)count++;else flowers++;
      }
    }
  }
  assert.ok(count>2000&&flowers>1100,'花草数量 '+[count,flowers]);
});
