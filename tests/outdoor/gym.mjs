import test from 'node:test';
import assert from 'node:assert/strict';
import {campusScene, roundTrip} from '../support/outdoor-scene.mjs';
const {pos, move, setWalk, allowed, gymWestSteps, sitePlan, scene, T} = campusScene;

test('精英大道从西口到告示栏、篮球场，再由东栏北端绕至体育馆西门',()=>{
  roundTrip([[0,131],[5.8,131],[5.8,130],[77.8,130],[77.8,162.77],[107.8,162.77],
    [107.8,147.7],[121,147.7],[121,152.2],[126,152.2]]);
  assert.ok(!allowed(68.06,137.28)&&!allowed(74.05,136.613));
  assert.ok(!allowed(13.64,135.58)&&allowed(5.8,130));
  assert.ok(!allowed(110.2,154.5));
});

test('体育馆西侧圆台三级踏面可连续上下，圆心雕塑不能穿过',()=>{
  for(const s of [-1,1]){
    const x=115.82,z=151.5;
    setWalk(x+s*4.85,z);
    for(const dir of [-1,1])for(let i=0;i<50;i++){
      const h=pos.y;
      move(dir*s*.044,0);
      assert.ok(Math.abs(pos.y-h)<.024&&(pos.y-h)*dir<=1e-6);
      if(i===49)assert.ok(Math.abs(pos.y-(dir<0?2.337:1.74))<1e-5)
    }
    assert.ok(!allowed(x+s*1.98,z))
  }
});

test('东翼场馆西侧低阶平稳上下，平台有侧栏，北面高阶和红楼外梯开放', () => {
  const {x,z,count,tread,width,height,landing,grade}=gymWestSteps;
  const foot=x-landing-count*tread;
  for (const dz of [0,-width/2+1,width/2-1]) {
    const path=[[foot-1,z+dz]];
    for(let j=0;j<count;j++) path.push([foot+(j+.5)*tread,z+dz]);
    path.push([x-1,z+dz]);
    roundTrip(path);
    for(const dir of [1,-1]){
      setWalk(dir===1?foot-.8:x-1,z+dz);
      const n=80,dx=dir*(x-1-foot+.8)/n;
      for(let i=0;i<n;i++){
        const y=pos.y;
        move(dx,0);
        assert.ok((pos.y-y)*dir>=-1e-6 && Math.abs(pos.y-y)<.025,'踏步处视角突跳');
      }
      assert.ok(Math.abs(pos.y-(1.74+(dir===1?height-grade:0)))<1e-6);
    }
  }
  assert.ok(!allowed(x-.48,z),'场馆玻璃门');
  for (const s of [-1,1]) assert.ok(!allowed(x-1,z+s*width/2),'平台侧沿');
  assert.ok(allowed(154.4,120.3) && allowed(173.2,115.5),'北面高阶和外梯按踏步开放');
});

test('东翼场馆南侧和校墙间能绕蓝顶配楼一圈，两端均不能穿进窗台',()=>{
  const [l,r,n,s]=sitePlan.gymLow;
  const north=sitePlan.gym[3],mid=(n+north)/2;
  for(const z of [north+.86,mid,n-.86])roundTrip([[120,z],[183,z]]);
  roundTrip([[120,mid],[l-1.12,mid],[l-1.12,s+1.27],[r+1.12,s+.92],
    [r+1.12,mid],[120,mid]]);
  for(const x of [l+1.2,(l+r)/2,r-.78]){
    assert.ok(!allowed(x,n-.5)&&!allowed(x,s+.5));
    assert.ok(allowed(x,s+.93));
  }
  // 山墙中点是两扇窗之间的空档。窗台正面仍须挡人，窗间可贴近墙脚。
  for(const x of [l-.5,r+.5]){
    assert.ok(!allowed(x,n+3.07)&&!allowed(x,s-3.07));
    assert.ok(allowed(x,(n+s)/2));
  }
  setWalk(r+1.12,s+.92);
  move(0,2);
  assert.ok(pos.z<s+1.3&&pos.z>s+.91);
});

test('北院和东翼两座蓝顶的山墙承接屋脊，两坡由中间向两侧下降',()=>{
  scene.updateMatrixWorld(true);
  const pieces=scene.children.filter(m=>m.visible&&m.isInstancedMesh);
  for(const id of ['gymLow','blue']){
    const [l,r,n,s,count]=sitePlan[id],z=(n+s)/2,h=3.82*count;
    const gable=scene.getObjectByName('gable-'+id);
    assert.ok(gable);
    for(const dir of [-1,1]){
      const end=dir===1?r:l;
      for(const u of [-.18,0,.18]){
        const ray=new T.Raycaster(new T.Vector3(end+dir,h+1,z+u*(s-n)),new T.Vector3(-dir,0,0),0,2);
        const hit=ray.intersectObject(gable,false)[0];
        assert.ok(hit&&Math.abs(hit.point.x-end)<.001);
      }
      let previous=h+4;
      for(const t of [0,.08,.22,.37,.48]){
        const eye=new T.Vector3((l+r)/2+.28,h+4,z+dir*t*(s-n));
        const hit=new T.Raycaster(eye,new T.Vector3(0,-1,0),0,4).intersectObjects(pieces,false)[0];
        assert.ok(hit&&hit.point.y<previous-.05&&hit.point.y>h+.83);
        previous=hit.point.y;
      }
    }
  }
});
