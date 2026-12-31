// 渲染器、相机和通用数值工具。
/* 双街校区 | 场景基础。米制近似坐标，原点在中心路和栋梁大道交会处。 */
'use strict';
const T=THREE, $=s=>document.querySelector(s), pi=Math.PI, tau=pi*2;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k;
let seed=1942;
function rnd(a=0,b=1){ seed=(Math.imul(seed,1664525)+1013904223)>>>0;return mix(a,b,seed/4294967296) }
const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.1,2150);
const canvas=$('#world');
let renderer;
try{
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:false});
}catch(err){$('#arrival').hidden=true;$('#error').hidden=false;throw err}
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;
renderer.shadowMap.needsUpdate=true;
renderer.setClearColor(0x000000,0);
scene.fog=new T.FogExp2(0xe8efef,0.0004);
