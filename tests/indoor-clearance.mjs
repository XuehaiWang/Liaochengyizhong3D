// 教室实例有南北两种朝向和多组开间比例，所有断言均使用当前分发清单。
import {buildingPlan} from './support/teaching.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {readScript as read} from '../tools/modules.mjs';

const {BuildingWalk,WingWalk,indoorPlan,indoorZoneAt,classroomClearance,classroomView}=runInNewContext(
  read('indoor/walk.js')+'\n'+read('indoor/wing-map.js')+
  '\n({BuildingWalk,WingWalk,indoorPlan,indoorZoneAt,classroomClearance,classroomView})'
);

for (const [id,name] of [['zhumeng','筑梦楼'],['zhuimeng','追梦楼'],['yuanmeng','圆梦楼']]) {
  const data=buildingPlan(id);
  const nav=data.zones?new WingWalk(data):new BuildingWalk(data),plan=indoorPlan(data);
  test(name+'首层进门时脚下能过、头顶碰横梁就停，二楼不受首层门楣影响',()=>{
    const walkJump={feet:data.base,airborne:false};
    const {entryBeamY,moveIndoors}=runInNewContext(
      read('indoor/tour/movement.js')+'\n({entryBeamY,moveIndoors})',
      {walkJump,walkBody:{radius:.2,height:1.78,drop:.26},indoorFloorY:t=>t.foot,
       cornerStepHeight:()=>.473,pos:{set(){}}});
    const b={id,ox:0,oz:0,nav},tour={current:b,foot:data.base,kit:false};
    const clearance=data.doors?2.228:2.7;
    for(const [x,z] of data.doors||[[.18,9.65],[70.82,9.65],[35.5,19.235]]){
      assert.equal(entryBeamY(b,x,z,data.base),data.base+clearance);
      assert.equal(entryBeamY(b,x,z,nav.floors[1]),Infinity);
      assert.ok(moveIndoors(tour,{},x,z));
      walkJump.airborne=true;
      walkJump.feet=data.base+clearance-1.77;
      assert.ok(!moveIndoors(tour,{},x,z));
      walkJump.feet-=.02;
      assert.ok(moveIndoors(tour,{},x,z));
      walkJump.airborne=false;
      walkJump.feet=data.base
    }
  });
  const classrooms=data.parts.desks.at.map(([a,y,b,s,sx=1,,sz=1])=>{
    const point=(u,v)=>[a+s*sx*u,b+s*sz*v];
    const i=nav.floor(y),h=nav.floors[i];
    const type=[s,sx.toFixed(4),sz.toFixed(4)].join('/');
    return {point,i,h,type,room:indoorZoneAt(plan,i,...point(5,4))};
  });

  test(name+'窗边机位对准本间第三排课桌，起身落在相邻过道',()=>{
    for(const {point,h,i,room} of classrooms){
      const {x,z,yaw,seat}=classroomView(room,true);
      const [u,v]=point(4.86,5.8185);
      assert.ok(Math.hypot(x-u,z+seat.offset-v)<.001);
      assert.ok(Math.abs(seat.width-Math.abs(point(0,1)[1]-point(0,0)[1]))<.001);
      assert.ok((point(0,4)[0]-x)*Math.sin(yaw)>0);
      assert.equal(nav.height(x,z,h,true),h);
      assert.equal(nav.height(x,z+seat.offset,h,true),-1);
      assert.equal(indoorZoneAt(plan,i,x,z+seat.offset),room);
      const rear=classroomView(room);
      assert.equal(nav.height(rear.x,rear.z,h,true),h);
      assert.equal(indoorZoneAt(plan,i,rear.x,rear.z),room);
    }
  });

  test(name+'教室门框、把手和讲台两侧的净空',()=>{
    for (const {point,h} of classrooms){
      const at=(x,z,kit=true)=>nav.height(...point(x,z),h,kit);
      for (const kit of [false,true]){
        for (const x of [1.4,8.6]) for (let j=-6;j<=18;j++)
          assert.equal(at(x,j/10,kit),h);
        for (const [x,z] of [[1.89,0],[8.11,0],[1.01,1.226],[8.99,1.226],[1.01,1.115],[8.99,1.115]])
          assert.equal(at(x,z,kit),-1);
      }
      for (const [x,z] of [[.36,2.7],[1.32,4],[9.66,4],[3,7.59]]){
        assert.equal(at(x,z,false),h);
        assert.equal(at(x,z,true),-1);
      }
      // 从第一排前方绕到讲台后，再返回窗边过道。
      for (let j=0;j<=30;j++){
        const z=2.65+j*.085;
        assert.equal(at(.655,z),h);
        assert.equal(at(2,z),h);
        assert.equal(at(.655+j*.045,2.65),h);
        assert.equal(at(.655+j*.045,5.2),h);
      }
    }
  });

  test(name+'从每个课桌、座椅和讲桌位置开启陈设，原教室内有空位',()=>{
    for(const {point,h,i,room} of classrooms){
      assert.equal(room.kind,'room');
      function check(u,v){
        const [x,z]=point(u,v);
        assert.equal(nav.height(x,z,h,false),h);
        assert.equal(nav.height(x,z,h,true),-1);
        const dest=classroomClearance(plan,nav,x,z,h);
        assert.ok(dest,JSON.stringify({id,i,x,z}));
        assert.equal(indoorZoneAt(plan,i,dest.x,dest.z),room);
        assert.ok(Math.hypot(dest.x-x,dest.z-z)<1.25);
        assert.equal(nav.height(dest.x,dest.z,h,true),h);
        for(let k=1;k<=10;k++)
          assert.equal(nav.height(x+(dest.x-x)*k/10,z+(dest.z-z)*k/10,h,false),h);
      }
      for(let r=0;r<7;r++) for(const middle of [1.725,3.925,6.125]){
        for(const side of [-1,1]) for(const offset of [0,.395]){
          check(2.76+.825*r+offset,middle+side*.3065);
        }
      }
      check(1.32,4);
      assert.equal(classroomClearance(plan,nav,...point(2,4),h),null);
    }
    const hall=plan.zones.find(z=>z.kind==='hall').rect;
    assert.equal(classroomClearance(plan,nav,3,(hall[1]+hall[3])/2,nav.floors[0]),null);
  });

  test(name+'每种朝向和开间的可站立区域都能通往前门，门后无孤立空位',()=>{
    const seen=new Set();
    for(const {point,h,type} of classrooms){
      if(seen.has(type))continue;
      seen.add(type);
      // 在教室原型上每 5 厘米采样，四邻域连通，禁止借用走廊和斜角穿墙。
      const width=200,height=160,grid=new Uint8Array(width*height);
      for(let k=0;k<grid.length;k++){
        const [x,z]=point((k%width+.5)/20,(Math.floor(k/width)+.5)/20);
        if(nav.height(x,z,h,true)===h)grid[k]=1;
      }
      const start=28;
      assert.equal(grid[start],1);
      const queue=[start];
      grid[start]=2;
      function visit(k){
        if(grid[k]===1){grid[k]=2;queue.push(k)}
      }
      for(const k of queue){
        if(k%width>0)visit(k-1);
        if(k%width<width-1)visit(k+1);
        visit(k-width);
        visit(k+width);
      }
      assert.equal(grid.indexOf(1),-1,type+' 存在无法步行返回前门的位置');
    }
  });
}
