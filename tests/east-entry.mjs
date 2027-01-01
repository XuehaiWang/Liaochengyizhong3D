// 用网页实际读取的东门模型校对斜向进门时的视高，避免只覆盖门洞中心。
import test from 'node:test';
import assert from 'node:assert/strict';
import {T,load} from './support/indoor-model.mjs';

test('筑梦楼东阶从两翼及中间登阶，脚步贴合七级踏面，平台可转入长廊',async()=>{
  const {group,data,nav}=await load('zhumeng');
  group.updateMatrixWorld(true);
  const [w]=data.size,mid=(data.hall[0]+data.hall[1])/2;
  const steps=group.getObjectByName('porch.matte'),down=new T.Vector3(0,-1,0);
  for(let lane=-10;lane<=10;lane++){
    const z=mid+.25*lane,heights=[];
    let foot=0;
    for(let j=0;j<=62;j++){
      const x=w+3.13-j*.04;
      const next=nav.height(x,z,foot,false)??0;
      assert.ok(next>=foot&&next-foot<.03,'登阶高度跳变 '+[x,z,foot,next]);
      foot=next;heights.push(foot);
      const p=group.position.clone().add(new T.Vector3(x,2,z));
      const hit=new T.Raycaster(p,down,0,2).intersectObject(steps,false)[0];
      if(x<=w+2.85)assert.ok(hit,'踏面缺失');
      if(hit)assert.ok(Math.abs(foot-hit.point.y)<.08,'视点陷入台阶 '+[x,z,foot,hit.point.y]);
    }
    assert.equal(foot,data.base);
    for(let i=0;i<=12;i++)assert.equal(nav.height(w+.65,mid+(z-mid)*i/12,foot,false),data.base);
    for(let i=0;i<=28;i++)assert.equal(nav.height(w+.65-i*.08,mid,foot,false),data.base);
    for(let j=62;j>=0;j--){
      foot=nav.height(w+3.13-j*.04,z,foot,false)??0;
      assert.equal(foot,heights[j]);
    }
  }
});

test('东阶侧缘交给室外踏步，脚高够才可跳上平台，固定窗和门框仍然挡人',async()=>{
  const {nav,data}=await load('zhumeng');
  const [w]=data.size,h=data.base,mid=(data.hall[0]+data.hall[1])/2;
  for(const s of [-1,1]){
    const at=(x,dz,y=h)=>nav.height(w+x,mid+s*dz,y,false);
    assert.equal(at(.55,2.55,0),-1);
    assert.equal(at(.55,2.55),h);
    assert.equal(at(.55,2.85),null);
    assert.equal(nav.height(w+.55,mid+s*2.55,0,false,1.52),h);
    assert.equal(at(.29,1.6),-1);
    assert.equal(at(.17,.93),-1);
    assert.equal(at(.17,.55),h);
    assert.equal(at(-.08,.55),h);
    assert.equal(at(-.08,.93),-1);
    assert.equal(at(1.7,4.03,0),null);
  }
});

