import test from 'node:test';
import assert from 'node:assert/strict';
import {campusScene, roundTrip} from '../support/outdoor-scene.mjs';
const {uncertainty, allowed, hoops, oval, inner, laneCount, laneWidth, pitchCenter, scene} = campusScene;

test('田径场八条跑道逐道绕行，双向经过直道和弯道', () => {
  assert.equal(laneCount,8);
  for (let i=0; i<laneCount; i++) {
    const lane = oval(inner+(i+.5)*laneWidth);
    roundTrip([...lane,lane[0]]);
  }
});

test('六片篮球场中线通畅，篮架底座阻挡步行', () => {
  for (const dz of [-hoops.dz,0,hoops.dz]) {
    const t=hoops.z+dz;
    roundTrip([[hoops.x-16,t],[hoops.x+16,t]]);
    for (const dx of [-hoops.dx,hoops.dx]) for (const s of [-1,1]) {
      assert.ok(!allowed(hoops.x+dx,t+s*15.05),'篮架底座');
    }
  }
});

test('两座大球门和四座小球门均可走到门线，不能穿过门柱和后网', () => {
  const [x,z]=pitchCenter;
  for (const s of [-1,1]) {
    const end=x+s*47.17, side=z+s*32.95;
    roundTrip([[x,z],[end,z]]);
    assert.ok(!allowed(end,z+3.64) && !allowed(end+1.6*s,z));
    for (const u of [x-23.5,x+23.5]) {
      roundTrip([[u,z],[u,side]]);
      assert.ok(!allowed(u+2.5,side) && !allowed(u,side+s));
    }
  }
});

test('跑道和绿面之间的球场西栏不压线，四段拦网均有阻挡，三排中线可横穿',()=>{
  const fence=scene.getObjectByName('track-side-fence');
  assert.ok(fence&&uncertainty.includes(fence.material)&&fence.material.forceSinglePass);
  const vertices=fence.geometry.attributes.position;
  const x=vertices.getX(0),track=Math.max(...oval(inner+laneWidth*laneCount+.036).map(p=>p[0]));
  assert.ok(x-.11>track+.09&&x+.11<hoops.x-hoops.dx-7.5-.09);
  for(let i=0;i<vertices.count;i+=4){
    const a=vertices.getZ(i),b=vertices.getZ(i+2);
    assert.ok(b-a>2&&b-a<3);
    for(const t of [a,(a+b)/2,b])assert.ok(!allowed(x,t));
    for(const s of [-1,1])assert.ok(allowed(x+s*.53,(a+b)/2));
  }
  for(const t of [hoops.z-hoops.dz,hoops.z,hoops.z+hoops.dz]){
    for(const z of [t-.68,t,t+.68])roundTrip([[71,z],[108,z]]);
  }
  for(const t of [147.41,239.31])roundTrip([[74,t],[77,t]]);
  for(const s of [-1,1])roundTrip([[x+s*.53,147.5],[x+s*.53,239.36]]);
});
