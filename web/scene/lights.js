// 日光、环境补光与阴影范围。
const sun=new T.DirectionalLight(0xfff7ed,2.42),sky=new T.HemisphereLight(0xf1f7ff,0xfff9ed,1.59);
const fill=new T.DirectionalLight(0xe4f1ff,.28);
fill.position.set(1,.4,-1);sun.target.position.set(16,0,91);
sun.position.set(210,336,372);sun.castShadow=true;
sun.shadow.mapSize.setScalar(Math.min(renderer.capabilities.maxTextureSize,matchMedia('(pointer:coarse)').matches?2048:4096));
Object.assign(sun.shadow.camera,{left:-252,right:252,top:268,bottom:-268,near:100,far:790});
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.normalBias=.11;sun.shadow.bias=matchMedia('(pointer:coarse)').matches?-.00061:-.00032;
scene.add(sky,sun,sun.target,fill);
