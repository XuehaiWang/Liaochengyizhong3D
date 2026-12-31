import test from 'node:test';
import assert from 'node:assert/strict';
import {campusScene,roundTrip} from './support/outdoor-scene.mjs';

const {allowed,scene,T,xingzhiRoof,sitePlan,eastLink}=campusScene;

test('行知楼饰面贴合双坡，避开平顶缺口，覆盖东侧窄路与长墙',()=>{
 scene.updateMatrixWorld(true);
 const mesh=scene.getObjectByName('xingzhi-weather');
 assert.ok(mesh?.visible);
 assert.equal(mesh.geometry.attributes.color.count,mesh.geometry.attributes.position.count);
 const hit=(at,dir,far)=>new T.Raycaster(new T.Vector3(...at),new T.Vector3(...dir),0,far).intersectObject(mesh,false)[0]?.point;
 const {level,ridge,west,cutX,mid,cutZ}=xingzhiRoof();
 for(const [x,z] of [[west+.51,mid-1],[cutX+3,mid+5],[west+.37,cutZ-.3]]){
  assert.ok(Math.abs(hit([x,ridge+.25,z],[0,-1,0],2).y-level(z))<.001)
 }
 assert.equal(hit([west+.8,ridge+.25,cutZ+1],[0,-1,0],2),undefined);
 assert.ok(Math.abs(hit([79.99,1,25],[0,-1,0],1).y-.061)<.001);
 assert.ok(hit([79.99,1,25],[1,0,0],1));
});

test('柱脚及南落水管不可穿，檐下与东侧小路双向畅通',()=>{
 const [l,r,,z]=sitePlan.xWing;
 for(const j of [4,8]){
  const x=l+.48+(r-l-.96)*j/10;
  assert.ok(!allowed(x,z+2.53));
  assert.ok(allowed(x,z+2.75));
 }
 assert.ok(!allowed(14.95+.66,eastLink.north+1.01));
 roundTrip([[33,34.85],[79.99,34.85],[79.99,15.48]]);
});
