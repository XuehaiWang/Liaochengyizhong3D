// 室内地图的分区、点击、朝向和落点不依赖 GPU。
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {test} from 'node:test';
import assert from 'node:assert/strict';

const read = name => readFileSync(new URL('../web/'+name, import.meta.url),'utf8');
const T = runInNewContext(read('vendor/three.min.js')+'\nTHREE');
function canvas(){
  const context = new Proxy({}, {get:(ctx,prop)=>ctx[prop]??(()=>{})});
  return {style:{},width:300,height:150,getContext:()=>context};
}
const {BuildingWalk,WingWalk,indoorPlan,indoorZoneAt,indoorPosition,stairPosition,mapDestination,floorDestination,makeWingMap,drawWingMap} = runInNewContext(
  read('indoor/walk.js')+'\n'+read('indoor/wing-map.js')+
  '\n({BuildingWalk,WingWalk,indoorPlan,indoorZoneAt,indoorPosition,stairPosition,mapDestination,floorDestination,makeWingMap,drawWingMap})',
  {document:{createElement:canvas}}
);

for (const [id,name] of [['zhumeng','筑梦楼'],['zhuimeng','追梦楼'],['yuanmeng','圆梦楼']]) {
  const data = JSON.parse(read('assets/'+id+'/manifest.json'));
  const plan = indoorPlan(data);
  const nav = data.zones ? new WingWalk(data) : new BuildingWalk(data);
  if(data.zones)test(name+'从平面图点选卫生间或电梯，门牌露在面板外，能走到门前',()=>{
    for(const sign of data.signs.filter(s=>s.kind==='wc'||s.kind==='lift')){
      const i=sign.floor-1,h=nav.floors[i];
      for(const [width,height,covered] of [[1360,812,299],[393,852,252],[320,640,248],
        [320,568,227],[800,375,449],[568,320,444],[844,390,449]]){
        const fov=width/height<.86?79:67;
        const p=mapDestination(plan,i,sign.x,sign.z-1,{width,height,covered,fov});
        assert.ok(p.note.includes(sign.label));
        const camera=new T.PerspectiveCamera(fov,width/height,.045,800);
        camera.position.set(p.x,h+1.64,p.z);
        camera.rotation.set(p.pitch,-p.yaw,0,'YXZ');
        camera.updateMatrixWorld();
        // 取 wing-signs.js 中门牌正面四角，按真实相机的投影检查留白。
        for(const dx of [-.29,.29])for(const dy of [-.145,.145]){
          const q=new T.Vector3(sign.x+dx,sign.y+dy,sign.z+.0312).project(camera);
          const u=width*(1+q.x)/2,v=height*(1-q.y)/2;
          // 740 像素以下天气按钮在第二行，宽屏仅需避开首行工具。
          const header=width<=740?103:82;
          assert.ok(u>covered+2&&u<width-2&&v>header&&v<height*.5,
            JSON.stringify({name,sign,width,height,u,v,covered}));
        }
        for(let n=0;n<=40;n++){
          const x=p.x+(sign.x-p.x)*n/40,z=p.z+(sign.z+.65-p.z)*n/40;
          assert.equal(nav.zone(x,z,i).kind,'hall');
          assert.equal(nav.height(x,z,h,true),h);
        }
      }
    }
  });
  test(name+'按本层同排教室由西向东定位，转向和进入走廊时更新提示',()=>{
    const headings=['北','东北','东','东南','南','西南','西','西北'];
    let count=0;
    for(let i=0;i<data.levels;i++){
      const rooms=plan.zones.filter(r=>r.kind==='room'&&r.floors.includes(i));
      const rows=Map.groupBy(rooms,r=>r.rect[1]);
      for(const row of rows.values()){
        row.sort((l,r)=>l.rect[0]-r.rect[0]);
        for(const [j,zone] of row.entries()){
          count++;
          const [a,b,c,d]=zone.rect;
          const {x,z}=mapDestination(plan,i,(a+c)/2,(b+d)/2);
          const prefix=rows.size===1?'':b===0?'北排 · ':'南排 · ';
          for(let k=-16;k<=16;k++){
            const p=indoorPosition(plan,i,x,z,k*Math.PI/4+.01);
            assert.equal(p.zone,zone);
            assert.equal(p.place,prefix+'西起第 '+(j+1)+' 间教室');
            assert.equal(p.facing,'朝'+headings[(k+16)%8]);
          }
          const hall=indoorPosition(plan,i,x,zone.row==='S'?b-.8:d+.8,0);
          assert.equal(hall.zone.kind,'hall');
          assert.equal(hall.place,hall.zone.label);
        }
      }
    }
    assert.equal(count,data.parts.desks.at.length);
  });
  test(name+'站在门外台阶时定位点留在图内，指针避开顶栏',()=>{
    const screen=canvas(),ctx=screen.getContext('2d');
    let px,py,angle;
    ctx.translate=(x,y)=>{px=x;py=y};
    ctx.rotate=yaw=>{angle=yaw};
    for(const [x,z,doorAngle] of plan.doors){
      // 门的角度以向南为零，测试视线从门内朝外。
      const yaw=Math.PI-doorAngle;
      const approach=id==='zhumeng'?(x===plan.size[0]?2.5:5):1;
      const u=x+approach*Math.sin(yaw),v=z-approach*Math.cos(yaw);
      const point=drawWingMap(screen,plan,0,u,v,yaw);
      assert.equal(angle,yaw);
      assert.ok(px>=11.5&&px<=screen.width/2-11.5);
      assert.ok(py>=27&&py<=screen.height/2-11.5);
      const [a,b]=point(2*px/screen.width,2*py/screen.height);
      assert.ok(Math.hypot(a-x,b-z)<.5);
    }
  });
  test(name+'教室定位后可向前走到讲台前，向右穿过后门进入走廊', () => {
    for(const zone of plan.zones.filter(r=>['room','exam'].includes(r.kind))){
      const [a,b,c,d]=zone.rect,south=zone.row==='S';
      for(const i of zone.floors){
        const p=mapDestination(plan,i,(a+c)/2,(b+d)/2),h=nav.floors[i];
        const si=Math.sin(p.yaw),co=Math.cos(p.yaw);
        // 沿漫游控制器的前进、右移方向采样，给触屏操作两侧各留 10 厘米余量。
        const toFront=(south?p.x-a:c-p.x)-.21*(c-a);
        const toHall=(south?p.z-b:d-p.z)+.8;
        for(const [dx,dz,len,end] of [[co,si,toHall,'hall'],[si,-co,toFront,zone.kind]]){
          assert.ok(len>5);
          const count=Math.ceil(len/.05);
          for(const offset of [-.1,0,.1])for(let j=0;j<=count;j++){
            const x=p.x+dx*len*j/count-dz*offset,z=p.z+dz*len*j/count+dx*offset;
            for(const kit of [true,false]){
              const y=nav.height(x,z,h,kit);
              if(y!==h)assert.fail(JSON.stringify({name,i,kit,end,x,z,offset,p}));
            }
            if(j===count){
              assert.equal(indoorZoneAt(plan,i,x,z)?.kind,end);
              if(end!=='hall')assert.ok(Math.abs(x-(south?a:c))<.22*(c-a));
            }
          }
        }
      }
    }
  });
  test(name+'各分区换层可落脚，重复点当前层不改变机位', () => {
    for (const {floors,rect:[a,b,c,d]} of plan.zones) for (const start of floors) {
      const src = mapDestination(plan,start,(a+c)/2,(b+d)/2);
      if (src.x==null) continue;
      const foot=nav.floors[start];
      for (const fit of [true,false]) for (const [i,h] of nav.floors.entries()) {
        const p=floorDestination(plan,nav,i,src.x,src.z,foot,fit);
        if (start===i) {assert.equal(p,null); continue}
        assert.equal(nav.height(p.x,p.z,h,fit),h,JSON.stringify({id,start,i,src,p,fit}));
        if (p.yaw==null) {
          assert.equal(p.x,src.x);
          assert.equal(p.z,src.z);
          assert.equal(p.pitch,undefined);
        }
      }
    }
  });
  test(name+'各层平面点位反算、家具开关及门前落脚点', () => {
    for (let i=0; i<data.levels; i++) {
      const {base,left,top,scale,point} = makeWingMap(plan,i);
      const layer = plan.zones.filter(z=>z.floors.includes(i));
      for (const {rect:[a,b,c,d],kind} of layer) {
        for (const f of [.01,.5,.99]) for (const g of [.01,.5,.99]) {
          const u = a+(c-a)*f, v = b+(d-b)*g;
          const [x,z] = point((left+u*scale)*2/base.width,(top+v*scale)*2/base.height);
          assert.ok(Math.hypot(x-u,z-v)<1e-5);
          const p = mapDestination(plan,i,x,z);
          if (kind==='unknown'||kind==='court') {
            assert.ok(p.note && p.x==null);
            continue;
          }
          assert.ok([p.x,p.z,p.yaw,p.pitch].every(Number.isFinite));
          const h = nav.floors[i];
          for (const kit of [false,true]) {
            assert.equal(nav.height(p.x,p.z,h,kit),h,JSON.stringify({name,i,kind,x,z,p,kit}));
          }
          if (kind==='room') {
            const r=data.zones?nav.zone(p.x,p.z,i).rect:data.rooms.find(([level,l,r,s])=>
              i===level && p.x>=l && p.x<r && s===(p.z<data.hall[0]?'N':'S'));
            assert.equal(data.zones?r[0]:r[1],a);
            assert.ok((p.z>=b&&p.z<d));
          }
          if (kind==='lift'||kind==='wc') assert.equal(nav.zone(p.x,p.z,i).kind,'hall');
          if (kind==='stairs') assert.equal(nav.room(p.x,p.z,h),'hall');
        }
      }
    }
  });
}

test('从一座楼切换到另一座楼时使用新画布尺寸和换算比例',()=>{
  const screen=canvas();
  for(const id of ['zhuimeng','yuanmeng','zhumeng','zhuimeng']){
    const plan=indoorPlan(JSON.parse(read('assets/'+id+'/manifest.json')));
    const point=drawWingMap(screen,plan,0,8,8,0);
    assert.equal(screen.width,480);
    assert.equal(screen.height,makeWingMap(plan,0).base.height);
    assert.ok(Math.abs(point(.5,.5)[0]-plan.size[0]*.5)<.001);
  }
});

test('筑梦楼三四层同位教室保持视角，门厅、卫生间、待核分区换层返回走廊',()=>{
  const data=JSON.parse(read('assets/zhumeng/manifest.json'));
  const plan=indoorPlan(data),nav=new BuildingWalk(data);
  const move=(from,to,x,z)=>floorDestination(plan,nav,to,x,z,nav.floors[from],true);
  const p=move(2,3,34.47,16.32);
  assert.deepEqual([p.x,p.z,p.yaw,p.pitch],[34.47,16.32,undefined,undefined]);
  for(const [from,to,x,z] of [[0,2,35.5,17.95],[2,3,68.60,6.45],[2,1,34.47,16.32],[1,2,54.4,16.32]]){
    const dest=move(from,to,x,z);
    assert.equal(nav.room(dest.x,dest.z,nav.floors[to]),'hall');
    assert.equal(dest.x,x);
  }
  // 在梯段半层选顶楼应落在向下的梯口前，选一层应落在向上的梯口前。
  for(const end of nav.stairs) for(const i of [0,3]){
    const land=floorDestination(plan,nav,i,end-3.7,1.56,nav.floors[0]+data.level/2,true);
    assert.equal(land.x,end-(i===0?3.7:6.3));
    assert.equal(land.yaw,0);
    assert.equal(nav.height(land.x,land.z,nav.floors[i],true),nav.floors[i]);
  }
});

test('筑梦楼两处楼梯逐段往返，六处半层平台均显示相邻两层和下层平面',()=>{
  const data=JSON.parse(read('assets/zhumeng/manifest.json'));
  const plan=indoorPlan(data),nav=new BuildingWalk(data);
  const {front,turn,flights}=data.stair,north=data.hall[0];
  const centers=flights.map(([a,b])=>(a+b)/2);
  for(const [index,end] of nav.stairs.entries())for(let i=0;i<3;i++){
    const path=[];
    for(const [flight,u] of centers.entries()){
      for(let j=0;j<=48;j++){
        const t=flight===0?j/48:1-j/48;
        path.push([end-u,north-front-(turn-front)*t,(flight+j/48)/2]);
      }
      if(!flight)for(let j=0;j<=26;j++)path.push([end-centers[0]-j*.1,north-turn-.68,.5]);
    }
    for(const reverse of [false,true]){
      let foot=nav.floors[i+Number(reverse)];
      for(const [x,z,t] of reverse?path.toReversed():path){
        foot=nav.height(x,z,foot,true);
        assert.ok(Math.abs(foot-nav.floors[i]-t*data.level)<1e-7);
        const s=stairPosition(plan,nav,x,z,foot);
        assert.ok(s.name.startsWith(index?'东梯':'西梯'));
        assert.equal(s.i,t>.5?i+1:i);
        assert.ok(Math.abs(s.progress-(t%1))<1e-7);
        if(t===.5){
          assert.equal(s.part,'半层平台');
          assert.equal(s.guide,'西侧上 '+(i+2)+'F · 东侧下 '+(i+1)+'F');
          assert.ok(s.name.endsWith((i+1)+'F–'+(i+2)+'F'));
        }else if(t===0||t===1){
          assert.equal(s.part,'梯口');
          assert.doesNotMatch(s.guide,/0F|5F/);
        }else assert.equal(s.part,t<.5?'下半段':'上半段');
      }
    }
  }
});

test('楼梯提示只出现在筑梦楼梯间，走廊、室外台阶、其他楼栋不显示',()=>{
  for(const id of ['zhumeng','zhuimeng','yuanmeng']){
    const data=JSON.parse(read('assets/'+id+'/manifest.json')),plan=indoorPlan(data);
    const nav=data.zones?new WingWalk(data):new BuildingWalk(data);
    for(const {floors,rect:[a,b,c,d],kind} of plan.zones)for(const i of floors){
      const s=stairPosition(plan,nav,(a+c)/2,(b+d)/2,nav.floors[i]+data.level/2);
      assert.equal(!!s,kind==='stairs');
    }
    for(const [x,z] of plan.doors)assert.equal(stairPosition(plan,nav,x,z,data.base/2),null);
  }
});

test('圆梦楼东侧上层通道回首层时落在北翼南廊，避开室外通道',()=>{
  const data=JSON.parse(read('assets/yuanmeng/manifest.json'));
  const nav=new WingWalk(data);
  assert.equal(nav.zone(47.68,15.61,0).kind,'court');
  const passage=mapDestination(data,0,47.68,15.61),yard=mapDestination(data,0,30,16);
  assert.equal(passage.x,undefined);
  assert.equal(yard.x,undefined);
  assert.match(passage.note,/室外/);
  assert.doesNotMatch(passage.note,/天井/);
  assert.match(yard.note,/天井/);
  const dest=floorDestination(indoorPlan(data),nav,0,47.68,15.61,nav.floors[2],true);
  assert.equal(nav.zone(dest.x,dest.z,0).label,'北翼南廊');
  assert.equal(nav.height(dest.x,dest.z,nav.floors[0],true),nav.floors[0]);
});
