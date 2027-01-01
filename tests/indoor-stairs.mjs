// 用网页实际载入的筑梦楼 GLB 核对两处楼梯和导航数据。
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {T,load} from './support/indoor-model.mjs';

const {group,nav,data}=await load('zhumeng');
const {front,turn,flights}=data.stair;
const stairs=[0,1,3].map(i=>group.getObjectByName('stairs'+i+'.matte'));
const v=(...a)=>new T.Vector3(...a);

test('一到四层的两处楼梯没有重复立柱或跨层重合面',()=>{
  const seen=new Set(),matrix=new T.Matrix4(),point=v();
  assert.equal(stairs.reduce((n,m)=>n+m.count,0),nav.stairs.length*data.levels);
  for(const mesh of stairs){
    const {index,attributes:{position}}=mesh.geometry;
    assert.equal(mesh.material,stairs[0].material);
    for(let j=0;j<mesh.count;j++){
      mesh.getMatrixAt(j,matrix);
      // 转到同一建筑坐标系，精确到 0.1 mm，不依赖导出时的顶点顺序或法线方向。
      const points=Array.from({length:position.count},(_,i)=>
        point.fromBufferAttribute(position,i).applyMatrix4(matrix).toArray().map(t=>Math.round(t*1e4)).join(','));
      for(let i=0;i<index.count;i+=3){
        const triangle=[0,1,2].map(k=>points[index.getX(i+k)]).sort().join('/');
        if(seen.has(triangle))assert.fail(mesh.name+' 重面 '+triangle);
        seen.add(triangle);
      }
    }
  }
});

test('两段各 12 级，踏板齐平，梯板底面沿上行方向连续爬升',()=>{
  const rise=data.level/24,run=(turn-front)/12;
  for(const [floor,{geometry}] of stairs.slice(0,2).entries()){
    const mesh=new T.Mesh(geometry);
    for(const [j,[a,b]] of flights.entries())for(let i=0;i<12;i++){
      const x=(a+b)/2+.24,y=(12*j+i+1)*rise,z=j?turn-(i+.5)*run:front+(i+.5)*run;
      const down=new T.Raycaster(v(x,y+.1,z),v(0,-1,0),0,.2).intersectObject(mesh)[0];
      assert.ok(down&&Math.abs(down.point.y-y)<.0001,'踏面 '+[j,i]);
      const hits=new T.Raycaster(v(x,y-.6,z),v(0,1,0),0,.6).intersectObject(mesh);
      // 首层第一跑下另有整块地板，从地板下发射的射线也会击中水平板底。
      const up=floor===0&&j===0?hits.find(hit=>hit.face.normal.y>-.99):hits[0];
      assert.ok(up&&Math.abs(up.point.y-(y-rise/2-.202))<.0001,'梯底 '+[j,i]);
    }
  }
});

test('斜段主柱的底座嵌入踏板，不悬空或伸到下一级上方',()=>{
  const rise=data.level/24,run=(turn-front)/12;
  for(const {geometry} of stairs.slice(0,2)){
    const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({side:T.DoubleSide}));
    for(const [j,[a,b]] of flights.entries())for(const i of [2,5,8]){
      const y=(12*j+i+1)*rise,z=j?turn-(i+.5)*run:front+(i+.5)*run;
      for(const x of [a+.055,b-.055])for(const [dx,dz] of [[.04,0],[-.04,0],[0,.04],[0,-.04]]){
        // 从底座边缘向上，先经过底板下表面，再经过踏面和底板上表面。
        const ray=new T.Raycaster(v(x+dx,y-.01,z+dz),v(0,1,0),0,.05);
        const hits=ray.intersectObject(mesh).map(hit=>hit.point.y-y);
        assert.ok(hits.some(h=>h<-.001)&&hits.some(h=>Math.abs(h)<.0001)&&hits.some(h=>h>.01),
          '底座与踏板错位 '+[x,y,z,dx,dz,hits]);
      }
    }
  }
});

test('两跑木扶手与平台保持同宽，蓝绿色竖管间有回弯花杆和透空',()=>{
  for(const {geometry} of stairs.slice(0,2)){
    const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({side:T.DoubleSide}));
    const {array,itemSize}=geometry.attributes.color;
    for(const [j,[a,b]] of flights.entries())for(const x of [a+.055,b-.055]){
      const side=(y,z)=>new T.Raycaster(v(x-.1,y,z),v(1,0,0),0,.2).intersectObject(mesh);
      const width=(y,z,wood=false)=>{
        const hits=side(y,z);
        assert.ok(hits.length>=2,'栏杆缺面 '+[x,y,z]);
        const k=hits[0].face.a*itemSize;
        const [r,g,b]=array.slice(k,k+3);
        assert.ok(wood?r>g&&g>b:b>g&&g>r,'木色与漆管颜色应有区别');
        return hits.at(-1).distance-hits[0].distance;
      };
      const h=data.level/2;
      assert.ok(Math.abs(width((j+.5)*h+1.06,(turn+front)/2,true)-.088)<.001);
      // 第三级到第六级为一米整跨。花杆从主柱向内弯，靠近下横档处是竖管的套节。
      const dir=j?-1:1,run=(turn-front)/12;
      const z0=(j?turn:front)+dir*2.5*run;
      const y=t=>h*(j+(.055+2.5*run+t)/(turn-front+.11));
      assert.ok(width(y(0)+.363,z0+dir*.05)<.015);
      assert.equal(side(y(0)+.56,z0+dir*.05).length,0);
      assert.ok(width(y(.1)+.56,z0+dir*.1)<.015);
      const pipe=width(y(.2)+.56,z0+dir*.2);
      assert.ok(pipe>.024&&width(y(.2)+.23,z0+dir*.2)>pipe+.005);
    }
  }
});

test('首末层封闭段和各层护栏前止步，开放梯段保持通行',()=>{
  assert.equal(nav.stairs.length,2);
  for(const end of nav.stairs)for(const [i,h] of nav.floors.entries())for(const kit of [false,true]){
    for(const offset of [.015,.055]){
      const at=u=>nav.height(end-u,data.hall[0]-front+offset,h,kit);
      for(const u of [1,5,9])assert.equal(at(u),-1);
      assert.equal(at(3.7),i===data.levels-1?-1:h);
      assert.equal(at(6.3),i===0?-1:h);
    }
  }
});
