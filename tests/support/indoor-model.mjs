// 使用网页实际读取的模型、脚本与 Three.js，无需另起服务器。
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const bytes=name=>readFileSync(new URL('../../web/'+name,import.meta.url));
const js=name=>bytes(name).toString();
export const T=runInNewContext(js('vendor/three.min.js')+'\nTHREE');
const pi=Math.PI;
export const {loadBuilding:load,visibleFromClassroom}=runInNewContext(['walk','classroom','stationery','wing-signs','model'].map(n=>js('indoor/'+n+'.js')).join('\n')+'\n({loadBuilding,visibleFromClassroom})',{
  T,THREE:T,TextDecoder,pi,east:pi/2,westFace:-pi/2,
  sitePlan:runInNewContext(js('plan.js')+'\nsitePlan'),
  scene:new T.Scene(),renderer:{shadowMap:{}},retireProxy(){},
  v:(...args)=>new T.Vector3(...args),clamp:(n,a,b)=>Math.max(a,Math.min(b,n)),
  graphic:(width,height)=>new T.Texture({width,height}),styleUniforms:{modelStudy:{value:0},warm:{value:0}},
  fetch:async path=>({ok:true,json:()=>JSON.parse(js(path)),arrayBuffer:()=>Uint8Array.from(bytes(path)).buffer})
});
