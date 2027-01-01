import test from 'node:test';
import assert from 'node:assert/strict';
import {campusScene, roundTrip} from '../support/outdoor-scene.mjs';
const {allowed, inner, eastLink, sitePlan, xingzhiRoof, west, scene, T} = campusScene;

test('行知楼折廊两端接楼，廊底可从大道穿至东侧路口', () => {
  const {west,east,north,turn,south,endWest,endEast}=eastLink;
  assert.equal(south,sitePlan.chase[2]);
  assert.ok(sitePlan.xFront[3]<north && north<turn && turn<south);
  assert.ok(west<east && east<endWest && endWest<sitePlan.xWing[0] && sitePlan.xWing[0]<endEast);
  roundTrip([[0,44],[25,44],[25,36.75],[21.6,36.75],[21.6,44],[84,44]]);
});

test('折廊长短梁与楼板分开限高，凹角外不挡人，行知楼各层南廊可落脚',()=>{
  const {campusClearance:space,walkJump:jump,setWalk}=campusScene;
  const {north,soffit}=eastLink;
  const close=(a,b)=>assert.ok(Math.abs(a-b)<.001);
  close(space(16.5,44,0).ceiling,soffit);
  close(space(14.95,44,0).ceiling,soffit-.3675);
  close(space(16.5,north+1.01,0).ceiling,soffit-.355);
  close(space(22,north+.89,0).ceiling,soffit-.29);
  close(space(27.1,35.8,0).ceiling,soffit);
  for(const z of [35.95,44])assert.equal(space(22,z,0).ceiling,Infinity);
  const [,,,south,count]=sitePlan.xWing;
  for(let i=0;i<count;i++){
    const floor=i*3.82;
    close(space(31,south+.95,floor+.176).ceiling,floor+3.82-.176);
    if(i)assert.equal(space(31,south+1.79,floor+.176),null);
  }
  setWalk(31,south+1.9);
  assert.ok(jump.takeOff()&&jump.takeOff());
  let head=0;
  for(let i=0;i<90;i++){
    jump.tick(1/60);
    head=Math.max(head,jump.feet+1.78);
  }
  close(head,3.82-.385);
  assert.ok(!jump.airborne);
});

test('行知楼南廊可沿各柱内侧步行，底层柱脚和折廊承重柱不可穿过', () => {
  const [west,east,,south]=sitePlan.xWing;
  roundTrip([[east+1,south+.95],[west+.66,south+.95],[west+2.8,south+.95],[west+2.8,36.85],[20,36.85]]);
  for(let j=0;j<=10;j++)assert.ok(!allowed(west+.48+j*(east-west-.96)/10,south+1.79));
  for(const z of [eastLink.north+1.01,eastLink.south-2.4]) {
    for(const x of [14.95,18.2])assert.ok(!allowed(x,z));
  }
});

test('行知楼蓝顶两端有山墙，西南角的回折边封到平顶，西端与浅色楼共墙',()=>{
  scene.updateMatrixWorld(true);
  const {west,east,mid,cutX,cutZ,base,level}=xingzhiRoof();
  const gable=scene.getObjectByName('gable-xWing');
  assert.equal(west,sitePlan.xFront[1]);
  assert.ok(gable&&gable.visible);
  for(const [end,sign,offsets] of [[west,-1,[-5,-2,.64,1.51]],[east,1,[-5,-3,.36,2,5]],[cutX,-1,[2.52,4.24,6]]]){
    for(const dz of offsets){
      const z=mid+dz,h=level(z);
      for(const y of [base+(end===cutX?.28:.78),h-.102]){
        const ray=new T.Raycaster(new T.Vector3(end+sign*.94,y,z),new T.Vector3(-sign,0,0),0,2);
        const hit=ray.intersectObject(gable,false);
        assert.ok(hit.length===1&&Math.abs(hit[0].point.x-end)<.001);
        assert.ok(hit[0].face.normal.x*sign>.99);
      }
    }
  }
  const inner=new T.Raycaster(new T.Vector3(west-.8,base+.94,cutZ+1),new T.Vector3(1,0,0),0,6);
  assert.ok(Math.abs(inner.intersectObject(gable,false)[0].point.x-cutX)<.001);
});

test('用射线检查行知楼蓝顶的两坡和脊盖，缺口处能直接看到小块平屋面',()=>{
  scene.updateMatrixWorld(true);
  const pieces=scene.children.filter(m=>m.visible&&m.isInstancedMesh&&m.geometry.attributes.position.count===24);
  const {west,east,north,south,mid,base,ridge,cutX,cutZ,level}=xingzhiRoof();
  const surface=(x,z)=>campusScene.campusClearance(x,z,ridge+2).top;
  assert.ok(Math.abs(surface(west+1,cutZ+1)-base-.235)<.001);
  assert.ok(Math.abs(surface(cutX+1,cutZ+1)-level(cutZ+1))<.1);
  assert.ok(Math.abs(surface(55,mid)-ridge-.152)<.001);
  const down=new T.Vector3(0,-1,0);
  function top(x,z){
    const hit=new T.Raycaster(new T.Vector3(x,ridge+2,z),down,0,4).intersectObjects(pieces,false)[0];
    assert.ok(hit);
    return hit.point.y;
  }
  for(const x of [west+.64,cutX+.83,(west+east)/2,east-.74]){
    assert.ok(top(x,mid)>ridge+.09);
    for(const z of [north+.28,mid-3.12,mid-.69,mid+.78,cutZ-.34,cutZ+.62,south-.41]){
      const h=top(x,z);
      if(x<cutX&&z>cutZ)assert.ok(Math.abs(h-(base+.235))<.003);
      else assert.ok(Math.abs(h-level(z))<.041);
    }
  }
  assert.ok(top(west-.84,mid+.73)<base+.28);
  assert.ok(top(east-.65,sitePlan.xWing[3]+2.02)>base+.61);
});
