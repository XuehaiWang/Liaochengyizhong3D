// 读取实际模型和材质，以 5 厘米间隔穿过门口。无需启动浏览器或静态服务器。
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {T,load} from './support/indoor-model.mjs';

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' ≠ '+b);

for(const [id,title] of [['zhumeng','筑梦楼'],['zhuimeng','追梦楼'],['yuanmeng','圆梦楼']]){
  test(title+'教室墙端无重叠表面，门扇玻璃封边，拉手与开关突出于底座',async()=>{
    const {group}=await load(id);
    // 直接在 GLB 的开间局部坐标内测量，既不依赖楼层也不受相邻房间遮挡。
    const meshes=group.children.filter(m=>m.name.startsWith('room.')).map(m=>{
      const mesh=new T.Mesh(m.geometry,m.material);
      mesh.name=m.name;
      return mesh;
    });
    const shoot=(x,y,z,dx,dz=0)=>new T.Raycaster(new T.Vector3(x,y,z),
      new T.Vector3(dx,0,dz),0,.36).intersectObjects(meshes,false);
    for(const s of [1,-1]){
      const at=u=>s===1?u:10-u;
      for(const y of [.056,.58,1.071,1.09,1.71])for(const z of [-.043,.037]){
        const hits=shoot(at(-.2),y,z,s);
        near(hits[0].distance,.2);
        assert.equal(hits.filter(hit=>Math.abs(hit.distance-.2)<1e-5).length,1,
          '墙芯、墙裙或踢脚在端部共面 '+[s,y,z]);
      }
      const door=(h,z)=>shoot(at(1.081),h,z,-s)[0];
      assert.equal(door(1.74,.745).object.name,'room.glass');
      for(const z of [.33,1.16])assert.equal(door(1.74,z).object.name,'room.wood');
      for(const h of [1.407,2.054])assert.equal(door(h,.745).object.name,'room.wood');
      const grip=door(1,1.115),plate=door(.97,1.226),leaf=door(.81,1.115);
      assert.ok(grip.distance<plate.distance&&plate.distance<leaf.distance);
      const switchFace=u=>shoot(at(u),1.26,-.4,0,1)[0].distance;
      assert.ok(switchFace(2.31)<switchFace(2.36)&&switchFace(2.36)<switchFace(2.41));
    }
  });
  if(id!=='zhumeng')test(title+'全部教室门牌两端均避开门套和高窗',async()=>{
    const {group,data}=await load(id);
    const backs=group.getObjectByName('导览牌背板'),matrix=new T.Matrix4();
    for(const [x,y,z,s,sx,,sz] of data.parts.room.at){
      const i=data.signs.findIndex(p=>p.kind==='room'&&p.floor===1+Math.round((y-data.base)/data.level)
        &&p.x<x&&p.x>x-10*sx&&Math.abs(p.z-z)<.2*sz);
      assert.ok(i>=0);
      backs.getMatrixAt(i,matrix);
      const box=new T.Box3(new T.Vector3(-.5,-.5,-.5),new T.Vector3(.5,.5,.5)).applyMatrix4(matrix);
      assert.ok(box.max.x<x-2.13*sx-.01&&box.min.x>x-2.76*sx+.01,'门牌越过实墙范围 '+i);
    }
  });
  if(id!=='zhumeng')test(title+'四层门面与碰撞对齐，正看和斜看都能看见电梯中缝',async()=>{
    const {group,nav,data}=await load(id);
    group.updateMatrixWorld(true);
    for(const kind of ['lift','wc']){
      const meshes=group.children.filter(m=>m.name.startsWith(kind+'.'));
      assert.equal(meshes.length,2);
      for(const mesh of meshes)assert.equal(mesh.count,data.levels);
      for(const [i,[x,y,z]] of data.parts[kind].at.entries()){
        const [a,,c,d]=data.zones.find(s=>s.kind===kind&&s.floors.includes(i)).rect;
        near(x,(a+c)/2);near(y,nav.floors[i]);near(z,d);
        // 从走廊向门面打射线。斜射时仍对准合缝的前表面。
        const sample=(u,h,slope=0)=>{
          const origin=new T.Vector3(x+u+slope*(1.2-.158),y+h,z+1.2).add(group.position);
          const ray=new T.Raycaster(origin,new T.Vector3(-slope,0,-1).normalize());
          const [hit]=ray.intersectObjects(meshes,false);
          assert.ok(hit,kind+' 门面缺失 '+[i,u,h,slope]);
          // 同一 GLB 的颜色均按相同位深存储，直接比较原始通道，避免跨 VM 类型判断。
          const {array,itemSize}=hit.object.geometry.attributes.color;
          return {depth:hit.point.z-group.position.z-z,red:array[hit.face.a*itemSize]};
        };
        if(kind==='lift'){
          for(const slope of [-1.35,0,1.35]){
            const seam=sample(0,1.4,slope);
            for(const u of [-.08,.08]){
              const leaf=sample(u,1.4,slope);
              assert.ok(seam.depth>=leaf.depth&&seam.red<leaf.red*.25);
            }
          }
        }else{
          assert.ok(sample(0,.407).depth>sample(0,.4315).depth,'百叶应突出于凹槽');
        }
        const [u,h,baseHeight]=kind==='lift'?[1.336,1.32,1.22]:[.477,1.096,1.4];
        const front=sample(u,h).depth;
        assert.ok(front>sample(u,baseHeight).depth,'按钮或把手应高于面板');
        for(const kit of [false,true]){
          assert.equal(nav.height(x+u,z+front+.16,y,kit),-1);
          near(nav.height(x+u,z+front+.22,y,kit),y);
        }
      }
    }
  });
  test(title+'每个入口的玻璃、灯带与室内补光随脚步连续变化，原路返回可复现',async()=>{
    const {group,nav,update,data}=await load(id);
    const glass=group.getObjectByName('room.glass').material;
    const fixed=group.children.find(m=>m.name.endsWith('.glass')&&m.material!==glass).material;
    const lamp=group.getObjectByName('room.light');
    const shader={fragmentShader:'',vertexShader:'',uniforms:{}};
    glass.onBeforeCompile(shader);
    const {indoor}=shader.uniforms;
    const [w,d]=data.size;
    const paths=id==='zhumeng' ? [
      t=>[w+3.5-t,9.65],t=>[t-6,9.65],t=>[w/2,d+6-t]
    ] : [
      t=>[id==='zhuimeng'?3.69:w-3.69,t-2],
      t=>[id==='zhuimeng'?t-2:w+2-t,3.69]
    ];
    for(const path of paths){
      const distances=Array.from({length:id==='zhumeng'?131:61},(_,i)=>i*.05);
      let foot=0;
      function sample(t){
        const [x,z]=path(t);
        const h=nav.height(x,z,foot,false);
        assert.notEqual(h,-1,title+' 门洞被阻挡 '+[x,z]);
        foot=h??0;
        update(new T.Vector3(x+group.position.x,foot+1.64,z+group.position.z),foot>.04,false,foot);
        const k=indoor.value;
        assert.ok(k>=0&&k<=1);
        near(glass.opacity,.85-.72*k);
        near(fixed.opacity,.89-.74*k);
        near(lamp.material.opacity,k);
        assert.equal(lamp.visible,k>0);
        return k;
      }
      const curve=distances.map(sample);
      near(curve[0],0);near(curve.at(-1),1);
      for(let i=1;i<curve.length;i++){
        const step=curve[i]-curve[i-1];
        assert.ok(step>=-1e-6&&step<.065,'进门亮度跳变 '+step);
      }
      for(let i=curve.length-1;i>=0;i--)near(sample(distances[i]),curve[i]);
    }
    if(data.doors){
      const x=u=>id==='zhuimeng'?u:w-u;
      for(const edge of [2.941,4.439]){
        // 在允许横向走出平台的位置，门道边缘应与室外接近。
        near(nav.entranceMix(x(edge),-1.06,data.base),0);
        near(nav.entranceMix(x(-1.06),edge,data.base),0);
      }
    }
  });
}
