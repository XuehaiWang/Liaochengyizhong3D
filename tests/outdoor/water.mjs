import test from 'node:test';
import assert from 'node:assert/strict';
import {campusScene} from '../support/outdoor-scene.mjs';
const {wetAreas, clipWater, cropReflection, T} = campusScene;

function waterView([x,y,z,u,h,w],aspect=5/3,fov=58) {
  const eye=new T.PerspectiveCamera(fov,aspect,.17,2150);
  eye.position.set(x,y,z);
  eye.lookAt(u,h,w);
  eye.updateMatrixWorld();
  const view=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse));
  return {eye,view};
}

test('长棚南端的斜河道在视野外，朝东可单独看到池塘的水面范围',()=>{
  const canal={...wetAreas[0],clipped:[]},pond={...wetAreas[1],clipped:[]};
  const south=waterView([-73.2,1.74,108,-71.6,1.8,138]).view;
  assert.ok(south.intersectsBox(canal.bounds));
  assert.ok(!clipWater(canal,south));
  assert.ok(!clipWater(pond,south));
  const east=waterView([-82.4,1.74,110,-45,2,105]).view;
  assert.ok(!clipWater(canal,east));
  assert.ok(clipWater(pond,east));
});

test('运河与池边倒影保留原像素位置和波纹采样边界，含窄屏、低视角和水面铺满全屏',()=>{
  const ray=new T.Raycaster();
  for(const [width,height,aspect] of [[768,545,5/3],[384,273,390/844]]){
    for(const [which,pose,full] of [
      [0,[-124.32,1.74,-6.01,-99.12,1.9,-.64]],
      [0,[-106.44,1.66,13.69,-112.04,2.66,40.3]],
      [0,[-139.13,7.87,47.12,-147.3,5.22,80.21]],
      [1,[-40.26,2.25,128.83,-40.6,.5,118.25]],
      [1,[-39.12,1.74,128.11,-39.52,-.53,121.66]],
      [1,[-40.6,1.85,118.25,-40.6,.369,118.23],true]
    ]){
      const {eye,view}=waterView(pose,aspect,full?35:58);
      const original=new T.Matrix4(),a={...wetAreas[which],clipped:[],shine:{projection:{value:original}}};
      assert.ok(clipWater(a,view));
      const mirror=eye.clone();
      mirror.position.y=2*a.y-eye.position.y;
      mirror.up.set(0,-1,0);
      mirror.lookAt(pose[3],2*a.y-pose[4],pose[5]);
      mirror.updateMatrixWorld();
      original.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
      const rect=new T.Vector4(),target={width,height,viewport:rect,scissor:new T.Vector4()};
      assert.ok(cropReflection(a,mirror,target));
      assert.ok(target.scissorTest&&target.scissor.equals(rect));
      if(full)assert.ok(rect.equals(new T.Vector4(0,0,width,height)));
      else assert.ok(rect.z*rect.w<width*height);
      let hits=0;
      for(let i=-12;i<=12;i++)for(let j=-12;j<=12;j++){
        ray.setFromCamera({x:i/12,y:j/12},eye);
        const hit=ray.intersectObject(a.surface,false)[0];
        if(!hit||!view.containsPoint(hit.point))continue;
        hits++;
        const before=hit.point.clone().applyMatrix4(original),after=hit.point.clone().project(mirror);
        for(const [p,q,size,start,length,wave] of [
          [before.x,after.x,width,rect.x,rect.z,.0035],
          [before.y,after.y,height,rect.y,rect.w,.011]
        ]){
          const pixel=(p+1)*size/2;
          assert.ok(Math.abs(pixel-start-(q+1)*length/2)<1e-5);
          assert.ok(start<=Math.max(0,pixel-wave*size-1));
          assert.ok(start+length>=Math.min(size,pixel+wave*size+1));
        }
      }
      assert.ok(hits>0);
    }
  }
});
