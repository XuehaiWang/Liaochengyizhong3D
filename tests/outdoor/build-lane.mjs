import test from 'node:test';
import assert from 'node:assert/strict';
import {campusScene, roundTrip} from '../support/outdoor-scene.mjs';
const {allowed, buildLane, mapRoads, scene, seasons, trunks, T} = campusScene;

test('筑梦楼前可从精英大道、追梦楼、东门与场地两边往返，树池中间留出横向通道',()=>{
  const {doorZ:z,treeX,half,beds,treeZ}=buildLane;
  for(const x of [84.31,85.61,86.34])roundTrip([[x,52],[x,131],[5,131]]);
  for(const x of [89.62,90.75,94.48,95.76]){
    roundTrip([[x,101],[x,136],[98.9,136],[98.9,107.25],[91.75,107.25]]);
  }
  for(const t of [z,119.24,129.91,136.25]){
    for(const dz of [-.73,0,.73])roundTrip([[84.32,t+dz],[98.88,t+dz]]);
  }
  roundTrip([[81.72,96.9],[81.72,102.88],[84.54,102.88],[84.54,111.67],
    [81.72,111.67],[81.72,126.4],[85.1,126.4],[85.1,131]]);
  const trees=trunks.filter(([x,t])=>x>86&&x<97&&t>105&&t<136);
  assert.equal(trees.length,treeZ.length);
  for(const [x,t,r] of trees){
    assert.ok(Math.abs(x-treeX)+r<half-.15&&beds.some(([n,s])=>t-r>n+.16&&t+r<s-.16));
    assert.ok(!allowed(x,t));
  }
  for(const [n,s] of beds)assert.ok(!allowed(treeX,(n+s)/2)&&!allowed(treeX+half-.02,n+.1));
});

test('东门的铺砖、路缘、树池和南侧棚口树箅不被沥青盖住，小地图随铺面延伸',()=>{
  scene.updateMatrixWorld(true);
  const boxes=scene.children.filter(m=>m.visible&&m.isInstancedMesh&&m.geometry.attributes.position.count===24);
  const down=new T.Vector3(0,-1,0);
  const height=(x,z,target,path=true)=>{
    const hit=new T.Raycaster(new T.Vector3(x,.55,z),down,0,.57).intersectObjects(boxes,false)[0];
    assert.ok(hit&&Math.abs(hit.point.y-target)<1e-5,'铺装高度 '+[x,z,target,hit?.point.y]);
    if(path)assert.ok(mapRoads.some(([u,t,w,d])=>Math.abs(x-u)<=w/2&&Math.abs(z-t)<=d/2),'漏画步道 '+[x,z]);
  };
  const {apron,doorZ,halfDepth,east,treeX,half,beds}=buildLane;
  for(const s of [-1,1]){
    height(81.59,doorZ+s*5,.074);
    height(apron+.236,doorZ+s*(halfDepth-.55),.069);
  }
  height(83.66,doorZ,.068);
  height(83.96,doorZ,.099);
  for(const t of [105.27,109,115.6,118.9,123.78,129,132.8]){
    height(85.5,t,.042);height(east-.58,t,.042);
    height(90.29,t,.074);height(95.3,t,.074);
  }
  for(const [n,s] of beds){
    height(treeX-.8,(n+s)/2,.194,false);
    height(treeX+half-.081,n+.3,.2385,false);
    height(east-.22,s-.84,.069);
  }
  const shedTrees=trunks.filter(([x,z])=>x>78.12&&x<82.18&&z>117&&z<126.8);
  assert.equal(shedTrees.length,2);
  for(const [x,t] of shedTrees)height(x+.29,t,.109);
});

test('筑梦楼南侧棚顶和东侧林荫路上方净空足够，落叶枝梢和常态树冠都留在路面上方',()=>{
  const mat=new T.Matrix4(),box=new T.Box3();
  let canopy=0,twigs=0,cover=0;
  for(const group of [seasons.crown,seasons.twigs])for(const mesh of group){
    if(group===seasons.crown&&mesh.material.alphaTest<=.3)continue;
    mesh.geometry.computeBoundingBox();
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,mat);
      const x=mat.elements[12],z=mat.elements[14];
      if(x<76||x>100||z<105||z>139)continue;
      box.copy(mesh.geometry.boundingBox).applyMatrix4(mat);
      if(x>84){
        if(group===seasons.crown)canopy++;else twigs++;
        assert.ok(box.min.y>=3.45,'低枝挡住球场边的路');
      }else if(z>117.6&&z<128&&box.min.x<78.10&&box.max.z>119.25&&box.min.z<124.05){
        cover++;assert.ok(box.min.y>3.08,'枝叶穿进南侧棚顶 '+box.min.y);
      }
    }
  }
  assert.ok(canopy>=buildLane.treeZ.length*6&&twigs>=5*canopy&&cover>0);
});
