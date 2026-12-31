import test from 'node:test';
import assert from 'node:assert/strict';
import {campusScene, roundTrip} from '../support/outdoor-scene.mjs';
const {allowed, west, scene, westShelter, westArbor, westOutline, inside, campus, T} = campusScene;

test('圆梦楼西侧长棚顺着斜墙收口，二十根柱脚和屋面边线都在校内',()=>{
  const {x,frames,inset,ridge,drop,half,south}=westShelter;
  const outline=westOutline();
  for(let i=0;i<outline.length;i++){
    const [a,b]=outline[i],[c,d]=outline[(i+1)%outline.length];
    for(let j=0;j<=32;j++){
      const u=a+(c-a)*j/32,z=b+(d-b)*j/32;
      assert.ok(inside(u,z,campus)&&allowed(u,z),'棚顶退至墙内并留出间距');
    }
  }
  scene.updateMatrixWorld(true);
  const sheet=scene.getObjectByName('west-shelter');
  const down=new T.Vector3(0,-1,0);
  const top=(u,z)=>new T.Raycaster(new T.Vector3(x+u,5,z),down,0,2).intersectObject(sheet,false)[0];
  for(const sign of [-1,1]){
    const u=sign*inset;
    assert.ok(!top(u,westShelter.head(u)-.15));
    assert.ok(top(u,westShelter.head(u)+.15));
    for(let j=0;j<frames;j++){
      const z=westShelter.post(u,j);
      assert.ok(inside(x+u,z,campus)&&!allowed(x+u,z));
      assert.ok(Math.abs(top(u,z).point.y-(ridge-inset*drop/half))<.002);
    }
    assert.ok(!top(u,south+.15));
  }
});

test('从栋梁大道走进西侧长棚，连通楼边小路、木架和南庭三条横路',()=>{
  const {x,planters,hedgeX}=westShelter;
  roundTrip([[0,100],[x,100],[x,62.34]]);
  for(const dx of [-2.12,0,2.12])roundTrip([[x+dx,96.24],[x+dx,62.34]]);
  for(const z of westShelter.crossings)for(const dz of [-.58,0,.58])roundTrip([[x,z+dz],[-66.01,z+dz]]);
  roundTrip([[-66.01,59.6],[-66.01,95],[x,95],[x,133.48]]);
  for(const [a,b] of planters)assert.ok(!allowed(hedgeX,(a+b)/2));
  const arbor=westArbor;
  for(const dx of [-.76,0,.76])roundTrip([[arbor.x+dx,100],[arbor.x+dx,131.33]]);
  for(const z of arbor.crossings)for(const dz of [-.49,0,.49])roundTrip([[x,z+dz],[-58,z+dz]]);
});
