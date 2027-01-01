// 直接读取三座教学楼的导出模型，检查陈设的空间关系和运行时切换。
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {T,load} from './support/indoor-model.mjs';

const buildings=await Promise.all(['zhumeng','zhuimeng','yuanmeng'].map(load));
const mesh=(b,name)=>b.group.getObjectByName(name);
const vec=(...xyz)=>new T.Vector3(...xyz);
const desks=mesh(buildings[0],'desks.matte').geometry;
const top=.7655;

test('三栋楼共享印刷面，进入带家具的教室后才分配图集，公开课收起随身物品',()=>{
  const view=new T.PerspectiveCamera(67,1.6,.045,2150);
  let map,rooms=0;
  for(const b of buildings){
    const [frame,paper,personal,clock]=['desks.matte','desks.paper','desks.personal','clock.matte'].map(key=>mesh(b,key));
    for(const m of [paper,personal,clock]){
      assert.equal(m.geometry,mesh(buildings[0],m.name).geometry);
      assert.equal(m.material.map,null);
      const {uv,position}=m.geometry.attributes;
      assert.equal(uv.count,position.count);
      assert.ok(uv.array.every(t=>0<=t&&t<=1)&&uv.array.some(t=>t>0));
    }
    for(const [x,h,z,s,sx=1,,sz=1] of b.data.parts.desks.at){
      const at=(u,v)=>vec(x+s*u*sx,h+1.64,z+s*v*sz).add(b.group.position);
      view.position.copy(at(8.7,5));view.lookAt(at(1,4));view.updateMatrixWorld();
      const update=(on,lecture)=>b.update(view.position,true,on,h,view,b.roomAt(view.position),lecture);
      update(false,false);
      if(!rooms)assert.equal(paper.material.map,null);
      for(const lecture of [true,false,true]){
        update(true,lecture);
        map??=paper.material.map;
        for(const m of [paper,personal,clock])assert.ok(map&&m.material.map===map);
        assert.ok(frame.count>0);
        assert.equal(paper.count,frame.count);
        assert.equal(personal.count,lecture?0:frame.count);
        assert.equal(personal.visible,!lecture);
        for(const m of [paper,personal])for(let i=0;i<m.count;i++){
          const a=new T.Matrix4(),c=new T.Matrix4();
          frame.getMatrixAt(i,a);m.getMatrixAt(i,c);assert.ok(a.equals(c));
        }
      }
      update(false,true);
      for(const m of [frame,paper,personal,clock]){
        assert.equal(m.count,0);assert.equal(m.visible,false);
      }
      rooms++;
    }
  }
  assert.equal(rooms,60);
});

test('从桌板倒角内沿还原每张桌子的范围，书本和文具都在本桌内，挂袋不越过碰撞边界',()=>{
  const deskTops=new Map(),deskGroups=buildings[0].data.parts.desks.blocks.filter(r=>Math.abs(r[0]-2.544)<1e-5);
  assert.equal(deskGroups.length,3);
  function each(name,visit){
    const p=mesh(buildings[0],'desks.'+name).geometry.attributes.position;
    for(let i=0;i<p.count;i++)visit(p.getX(i),p.getY(i),p.getZ(i));
  }
  each('matte',(x,y,z)=>{
    if(x<2.45||x>8.1||Math.abs(y-top)>1e-5)return;
    // 内沿平面 415 × 583 mm。用四个顶点求实际范围，保留各排的小幅偏移。
    const row=Math.round((x-2.76)/.825),pair=Math.round((z-1.725)/2.2);
    const key=6*row+2*pair+Number(z>1.725+2.2*pair);
    if(!deskTops.has(key))deskTops.set(key,new T.Box3());
    deskTops.get(key).expandByPoint(vec(x,y,z));
  });
  assert.equal(deskTops.size,42);
  const boxes=[...deskTops.values()];
  for(const b of boxes){
    const size=b.getSize(vec());
    assert.ok(Math.abs(size.x-.415)<.00001&&Math.abs(size.z-.583)<.00001);
    b.expandByScalar(.00801);
  }
  for(const kind of ['paper','personal']){
    const used=new Set();
    each(kind,(x,y,z)=>{
      if(x<2.3)return; // 讲桌
      if(y<.73){
        assert.equal(kind,'personal');
        assert.ok(deskGroups.some(([a,b,c,d])=>a<=x&&x<=c&&b<=z&&z<=d),'书包或书斗伸入过道');
        return;
      }
      assert.ok(y>=top-.00001,'文具嵌入桌板 '+[x,y,z]);
      const i=boxes.findIndex(b=>b.min.x<=x&&x<=b.max.x&&b.min.z<=z&&z<=b.max.z);
      assert.ok(i>=0,kind+' 伸出桌沿 '+[x,y,z]);
      used.add(i);
    });
    assert.ok(used.size>=30&&used.size<42,'为收起文具的座位留出空桌面');
  }
});

test('椅背保留椭圆提手和通风槽，孔旁有实体板面',()=>{
  // 用靠背最上沿定位椅子，避免把 Blender 中的随机错位再抄一遍。
  const p=desks.attributes.position,backs=new Map();
  for(let i=0;i<p.count;i++){
    if(Math.abs(p.getY(i)-.838)>1e-5||p.getX(i)<2.7||p.getX(i)>8.4)continue;
    const z=p.getZ(i);
    backs.set(z,Math.max(backs.get(z)||0,p.getX(i)));
  }
  assert.equal(backs.size,42);
  const shell=new T.Mesh(desks,new T.MeshBasicMaterial({side:T.DoubleSide}));
  const ray=new T.Raycaster(vec(),vec(-1,0,0),0,.063);
  for(const [z,x] of [...backs].filter((_,i)=>i%13===0)){
    const solid=(h,dz)=>{
      ray.ray.origin.set(x+.008,h,z+dz);
      return ray.intersectObject(shell,false).length>0;
    };
    assert.ok(!solid(.765,0)&&solid(.765,.108));
    assert.ok(!solid(.603,.069)&&solid(.603,0));
  }
});
