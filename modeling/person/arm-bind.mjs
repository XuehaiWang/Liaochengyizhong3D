// 在 Blender 构建期间直接复用网页骨架，输出两次握拳姿势供指缝遮蔽烘焙。
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read = name => readFileSync(new URL('../../web/'+name,import.meta.url),'utf8');
const T=runInNewContext(read('vendor/three.min.js')+'\nTHREE',{Uint8Array,Int8Array});
const {armGeometry,bindArm}=runInNewContext(read('walk-view/arm-rig.js')+'\n;({armGeometry,bindArm})',{
 T,TextDecoder,Uint8Array,Int8Array,v:(...values)=>new T.Vector3(...values),mix:T.MathUtils.lerp,pi:Math.PI
});
const input=readFileSync(0);
const data=armGeometry(input.buffer.slice(input.byteOffset,input.byteOffset+input.length));
const arm=bindArm(data,new T.MeshBasicMaterial(),1);
const mesh=arm.root.children[0],point=new T.Vector3();
const pts=new Float32Array(data.geometry.attributes.position.count*3);
for(const curl of [.48,1]){
 arm.place(point.set(0,0,0),new T.Vector3(0,-.239,0),new T.Vector3(0,1,0),0,curl);
 arm.root.updateMatrixWorld(true);
 for(let i=0;i<pts.length/3;i++)mesh.getVertexPosition(i,point).multiplyScalar(1000).toArray(pts,i*3);
 process.stdout.write(Buffer.from(pts.buffer));
}
