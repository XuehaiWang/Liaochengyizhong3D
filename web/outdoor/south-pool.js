/* 九龙池。地面和精模共用总图池心，调试本区时保留其他园景的随机序列。 */
const JiulongPool=(()=>{
const laneOffset=6.82;
function heightAt(x,z){
 // 廊基比池边铺装高一阶。相机在踏上边缘时平滑抬升。
 const lane=Math.abs(Math.abs(x-southPool[0])-laneOffset);
 if(lane<3&&z>100&&z<136){
  const inside=Math.max(2.59-Math.hypot(lane,z-132.4),Math.min(1.9-lane,z-100.65,130.75-z));
  return .07+.216*clamp((inside+.135)/.27,0,1)
 }
 if(Math.abs(x-southPool[0])<=9.4&&z>=97.04&&z<=137.46)return .07;
 return null
}

function build(){
 const savedSeed=seed,savedProxy=showProxy;
 try{
  // 固定为拆分前池区的起始值，其他模块增删树木不会改变本区。
  seed=477744743;
  buildGarden()
 }finally{
  seed=savedSeed;
  showProxy=savedProxy
 }
}

function buildGarden(){
 const [mid,poolZ]=southPool;
 const first=scene.children.length;
 showProxy='south';
 // 航拍中两廊顶端各有攒尖顶，廊间池边留有步道。
 pad(mid,117.25,18.8,40.42,0xd2cec3,.07);
 for(const x of [mid-laneOffset,mid+laneOffset]){
  const z=115.7,bay=(130.14-101.27)/9;
  box(x,.16,z,3.8,.24,30.1,0xe9dfce);box(x,3.17,z,3.79,.16,30.1,0x784632);
  hip(x,z,3.25,4.06,30.7,1.02,.11,27.3,clay,.14);
  box(x,4.32,z,.19,.15,27.55,timber);
  // 两排柱之间加横梁，保留三处通向池畔的开间。
  row(x,101.27,x,130.14,10,(X,Z)=>{
   box(X,2.992,Z,3.52,.201,.167,timber);
   for(let s of [-1,1])beam([X+s*1.46,2.39,Z],[X+s*.86,2.966,Z],.076,timber)
  });
  for(let s of [-1,1]){
   const a=x+1.46*s;
   box(a,3.04,z,.21,.29,30.43,timber);
   box(a,2.72,z,.15,.07,29.96,woodTop);
   box(a+.5*s,3.26,z,.13,.13,30.61,0xb15b35);
   row(a,101.27,a,130.14,10,(X,Z,j)=>{
    woodPost(X,Z,2.91,.136);
    for(let k of [-1,1])beam([X,2.39,Z],[X,3.04,Z+.68*k],.081,timber);
    if(j<9&&j%3!==1)gardenBench(X,Z,X,Z+bay,-s)
   })
  }
  const end=132.4;
  disc(x,.16,end,2.56,.24,0xe5d5be);
  for(let j=0;j<6;j++){
   const a=j*pi/3;
   const p=t=>[x+Math.cos(t)*1.95,end+Math.sin(t)*1.95];
   woodPost(...p(a),3.25,.14);
   // 亭座只占四条斜边，廊心及南北出入口保持畅通。
   if(j%3!==1)row(...p(a),...p(a+pi/3),8,(u,v)=>forbid(u,v,.265,.265));
  }
  box(x,3.41,end,4.41,.25,4.41,timber);
  hip(x,end,3.46,5.57,5.57,2.6,.17,.17,0xc16b3b,.96);
  cyl(x,6.15,end,.095,.6,timber);ball(x,6.36,end,.159,0xbd7943)
 }

 box(mid,.19,poolZ,3.99,.33,17.74,0xa4a9a3);
 forbid(mid,poolZ,4.36,17.84);
 // B 03:58、04:15 可见长池和横向铺地分带。石块压顶分段留缝，尺度为估计值。
 function coping(x,z,dx,dz,n){
  box(x,.389,z,dx,.14,dz,mute);
  const w=dx>dz?dx/n:dx,d=dx>dz?dz:dz/n;
  for(let i=0;i<n;i++){
   const t=i-(n-1)/2;
   box(x+(dx>dz?t*w:0),.476,z+(dx>dz?0:t*d),w-.012,.076,d-.012,plaster)
  }
 }
 for(let s of [-1,1]){
  coping(mid+s*1.83,poolZ,.366,17.04,16);
  coping(mid,poolZ+8.705*s,4.03,.37,4);
  for(let offset of [8.93,12.02])pad(mid,poolZ+offset*s,9.81,.162,slate,.079);
  let zz=poolZ+s*14.36;
  bed(mid,zz,2.13,4.23,true);
  forbid(mid,zz,2.58,4.68);
  forbid(mid,zz+s*1.91,2.4,2.46);
  disc(mid,.21,zz+s*1.86,1.29,.22,white);disc(mid,.34,zz+s*1.86,1.01,.1,grass)
 }
 // 保留旧池中 55 组水草原来占用的随机序列，保持山石轮廓。
 for(let i=0;i<55*3;i++)rnd();
 for(let [dx,dz,h,r] of [[.68,-3.9,1.36,.53],[-.27,-2.72,2.2,.89],[.4,-1.29,1.64,.72],[-.5,-.46,2.99,.88],[.15,1.12,2.02,1],[.67,2.47,1.78,.59],[-.42,3.1,1.14,.69],[-.84,4.15,.86,.39]]){
  crag(mid+dx,poolZ+dz,h,r,dz<0?0x85857d:0x737c77)
 }
 proxyMeshes.south.push(...scene.children.slice(first));
 showProxy=false;
 addWater(new T.PlaneGeometry(3.34,17.15).rotateX(-pi/2).translate(mid,.369,poolZ),.369,true);
 // 树荫探到瓦檐，留出池面、两廊入口及东西穿行的视线。
 for(const [x,z,h,r] of [[-51.3,108.3,10.2,4.28],[-51.92,113.65,10.4,3.48],[-51.71,122.2,11.8,3.85],[-51.81,130.1,10.4,3.24],[-29.74,113.33,10.33,3.34],[-29.76,119.7,11.3,4.33],[-29.8,125.2,11.9,3.9],[-30.6,131.5,10.3,3.5]])tree(x,z,h,r,0,4.35);
 // 在原有树冠下穿插一层小枝叶，打破规整的廊檐轮廓。
 for(const [x,z,y,r] of [[-50.25,106.7,5.64,2.32],[-50.6,112.6,6.1,2.57],[-50.8,119,5.2,2.28],[-50.8,127,5.2,2.62],[-31.4,117,5.6,2.5],[-31.9,120,6.6,2.46],[-30.88,125,5.85,2.64]]){
  for(let k=0;k<22;k++){
   const a=k*2.4,l=Math.sqrt(k/22)*r;
   const h=y+rnd(-.48,.77);
   const extent=rnd(.51,1.19);
   const m=batch('leaf'+k%4,x+Math.cos(a)*l,h,z+Math.sin(a)*l,extent,.81*extent,extent,
    [0x536b35,0x4d6833,0x345636,0x61733d,0x456233][k%5],a,true,null,'crown');
   clearCanopy(m,k%4,4.28)
  }
 }
}

let southDetail=null,southLoading=false;
function updateSouthPool(eye){
 const range=Math.hypot(eye.x-southPool[0],eye.z-southPool[1],eye.y-2);
 if(!southLoading&&range<100){
  southLoading=true;
  loadSouthPool().then(group=>{
   group.visible=false;
   southDetail=group;
   scene.add(group);
   changed=true
  }).catch(error=>{
   console.error('南庭精模未加载',error);
   toast('南庭保留简模，请刷新重试')
  })
 }
 if(!southDetail)return;
 const detailed=range<(southDetail.visible?110:96);
 poolShadows(range);
 if(southDetail.visible===detailed)return;
 southDetail.visible=detailed;
 for(const mesh of proxyMeshes.south)mesh.visible=!detailed;
 renderer.shadowMap.needsUpdate=true
}

// 靠近双廊时，把阴影像素集中到池畔。保留原太阳方向，离开后还原全校覆盖。
let poolShadowState=null;
function poolShadows(range){
 const active=range<(poolShadowState?45:39);
 if(!active&&!poolShadowState)return;
 if(active&&poolShadowState?.light===seasonLight)return;
 const shadow=sun.shadow,c=shadow.camera;
 if(active){
  const u=styleUniforms.keyLight.value;
  const right=v().crossVectors(up,u).normalize();
  const delta=v(southPool[0],0,southPool[1]).sub(sun.target.position);
  const x=delta.dot(right),y=delta.dot(v().crossVectors(u,right));
  if(!poolShadowState)poolShadowState={original:{left:c.left,right:c.right,top:c.top,bottom:c.bottom,bias:shadow.bias,normalBias:shadow.normalBias}};
  poolShadowState.light=seasonLight;
  Object.assign(c,{left:x-79,right:x+79,top:y+79,bottom:y-79});
  shadow.normalBias=.03;shadow.bias=poolShadowState.original.bias*.29
 }else{
  const {bias,normalBias,...bounds}=poolShadowState.original;
  Object.assign(c,bounds);Object.assign(shadow,{bias,normalBias});
  poolShadowState=null
 }
 c.updateProjectionMatrix();
 renderer.shadowMap.needsUpdate=true
}

// 雨痕沿重力方向，潮湿带贴近水面，积尘只在接缝或低处明显。
// 采用校园共用的周期噪声，每类材质单独编译，避免在每个片元里判断所有分支。
function poolFinish(key){
 const clay=['Tiles','Spire','Finial','Ridge'].includes(key);
 const wood=['Lacquer','Timber','Bench','Pavilion'].includes(key);
 const family=clay?'clay':wood?'wood':key;
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:key==='Swan'?.66:clay?.77:.91,
  side:key==='Lily'?T.DoubleSide:T.FrontSide});
 mat.customProgramCacheKey=()=> 'south-weather-'+family;
 const surface={
  Paving:`
    vec2 grid=p.xz;
    vec2 d=abs(p.xz);
    if(d.y<5.94 || d.y>12.02)grid=mat2(.7071,.7071,-.7071,.7071)*grid;
    float joints=tilework(grid,vec2(.439),.004,0.,.084);
    if(d.y>8.96&&d.y<12.02){
     joints=tilework(grid,vec2(.586,.772),.005,0.,.136);
     base*=vec3(.88,.925,.998);
    }
    float rim=min(abs(d.x-4.8),length(max(d-vec2(2.02,8.9),0.)));
    float splash=(1.-smoothstep(.0,.54,rim+.29*cloud))*(.26-.23*grain);
    base*=joints*(1.-splash+.163*cloud+.175*grain+.24*grit);
    base*=1.-.17*dustPatch*(1.-smoothstep(.17,1.69,rim));
    base=mix(base,base*vec3(.56,.567,.48),smoothstep(.27,.48,.34*cloud+.27*grain+.23*grit));
    base*=mix(vec3(.75,.73,.64),vec3(1.),smoothstep(.23,.91,rim+.5+grain));
    base*=1.-.26*(1.-smoothstep(.0,.32,rim));`,
  Border:`
    vec2 grid=abs(p.x)>4.9?vec2(.37,.61):vec2(.668,1.02);
    base*=tilework(p.xz,grid,.006,.0,.112)*(.98+.205*grain+.22*grit);
    base*=.74+.26*smoothstep(.02,.6,abs(abs(abs(p.x)-6.82)-1.46));`,
  Limestone:`
    float layer=texture2D(grains,vec2(p.x*.34+p.z*.24,p.y*1.9+.06*cloud)).g-.5;
    float veins=texture2D(grains,vec2((p.x-.78*p.z)*.91,p.y*.19+.042*grain)).g;
    float seep=smoothstep(.54,.81,veins+.44*cloud);
    vec2 cragUV=vec2(p.x+.55*p.z+.13*p.y,p.z-.57*p.x+1.22*p.y);
    float line=crack(2.48*cragUV+vec2(cloud*.53+.147*grain,.34*cloud+.065*grit));
    float cracks=line*smoothstep(.32,.71,.51+cloud+.4*grain);
    float flake=smoothstep(.047,.12,abs(micro.b-.34*grain-.55));
    base*=1.-.285*cracks-.102*(1.-flake)-.28*smoothstep(.68,.95,runOff+grain*.56);
    base*=vec3(1.,1.019,1.039);
    grain+=.38*layer+.29*grit-.33*cracks;
    base*=vec3(1.,.99,.985)*(.965+.33*cloud+.38*grain+.32*grit+.18*layer);
    base=mix(base,base*vec3(.74,.634,.536),seep*.78);
    base*=mix(vec3(.74,.64,.55),vec3(1.05),smoothstep(-.66,.65,n.y+grain*.55));
    float wet=1.-smoothstep(.385,.777,p.y+.26*cloud+.142*grain);
    base=mix(base,base*vec3(.27,.38,.225),wet);
    base*=.91+.15*smoothstep(.05,.71,n.y);`,
  Coping:`
    float edge=smoothstep(1.69,1.926,max(abs(p.x),abs(p.z)-6.9));
    float waterline=1.-smoothstep(.371,.439,p.y+.05*grain+.04*cloud);
    float rain=texture2D(grains,vec2((p.x+p.z)*1.4,p.y*.34)).g;
    float splash=1.-smoothstep(.11,.44,p.y+.19*grain);
    float drip=smoothstep(.59,.81,runOff+.27*cloud+.17*grain)*smoothstep(.028,.24,.57-p.y);
    base*=1.-.39*drip-.12*dustPatch-.13*(1.-smoothstep(.0,.1,abs(p.y-.423)));
    float damp=mix(waterline,splash,edge);
    base*=.97+.19*cloud+.24*grain+.28*grit;
    base=mix(base,base*vec3(.36,.36,.23),.19*rain+.67*damp);
    base=mix(base,base*vec3(.39,.58,.237),smoothstep(.41,.78,rain+.31*grain)*damp);
    base*=.64+.36*smoothstep(.396,.48,p.y);
    float offset=abs(p.z)-clamp(round((abs(p.z)-.06)/1.7),2.,4.)*1.7-.06;
    float below=max(abs(offset)-.316,abs(abs(p.x)-1.824)-.349);
    base*=.536+.464*smoothstep(-.013,.16,below);
    base*=1.-.15*smoothstep(.11,.34,grain*.47+cloud*.28+.18*grit);`,
  Swan:`
    float dirt=smoothstep(.62,.93,cloud*.52+grain*.44+(.95-p.y)+.18*(1.-n.y));
    base*=.936+.099*cloud+.126*grain+.159*grit-.13*dustPatch;
    base=mix(base,base*vec3(.69,.66,.59),dirt*.58);
    base*=.66+.34*smoothstep(.505,.72,p.y);
    base*=1.-.16*smoothstep(.58,.93,runOff+cloud*.29)*(1.-smoothstep(.68,.85,p.y));`,
  wood:`
    vec2 q=vec2(p.x-p.z,p.y);
    float run=texture2D(grains,q*vec2(2.1,.12)).g-.5;
    float splash=1.-smoothstep(.41,.96,p.y+.245*cloud+.29*grain);
    float fade=smoothstep(.27,.79,.46+cloud*.59+run*.3+grain*.3);
    base=mix(base,vec3(.41,.166,.084),.216*fade);
    float scuff=smoothstep(.445,.6,grain*.53+grit*.42+runOff*.36+.071*splash);
    base*=.894+.18*grain+.19*run+.187*grit-.326*splash;
    base=mix(base,vec3(.228,.136,.092),scuff*(.16+.65*splash));
    base*=1.-.24*smoothstep(.58,.87,runOff+.1*cloud)*(.19+splash);
    base*=1.-.225*(1.-smoothstep(.21,.77,abs(p.y-3.08)));
    float chip=smoothstep(.47,.58,.22*grit+.225*runOff+.35*grain+.21*cloud+.13*splash);
    base=mix(base,vec3(.237,.171,.114),chip*.73);
    base*=.88+.12*smoothstep(.4,.8,p.y);
    base=mix(base,vec3(.256,.196,.142),smoothstep(.36,.57,grain*.8+grit*.37)*splash*.7);`,
  clay:`
    float stain=smoothstep(.13,.51,cloud+grain*.7+grit*.15);
    float dust=smoothstep(.1,.48,n.y*.35+grain*.5);
    base*=.89+.21*grain+.21*cloud+.16*grit;
    base=mix(base,vec3(.758,.503,.321),dust*.157);
    float grime=smoothstep(.34,.71,.36*runOff+.42*grain+cloud*.48+.28*grit);
    base=mix(base,base*vec3(.37,.475,.469),stain*.85);
    base*=.99-.35*grime-.15*(1.-smoothstep(-.75,.25,n.y));
    base*=.78+.22*smoothstep(.018,.105,abs(p.y-3.254));
    base=mix(base,base*vec3(.51,.59,.34),smoothstep(.43,.66,.32*grit+.4*grain+.42*cloud+.11*runOff));`,
  Lily:`
    base*=.91+.22*cloud+.25*grain+.27*grit;
    base=mix(base,vec3(.446,.328,.054),smoothstep(.23,.58,grain+.42*cloud));`,
  Topiary:`base*=.93+.39*cloud+.56*grain+.705*grit;`
 }[family]||'base*=.905+.27*grain+.19*cloud+.27*grit;';
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,styleUniforms);
  s.vertexShader='varying vec3 poolPoint,poolAxis;\n'+s.vertexShader.replace('#include <project_vertex>',`
   #ifdef USE_INSTANCING
    poolPoint=(instanceMatrix*vec4(transformed,1.)).xyz;
    poolAxis=mat3(instanceMatrix)*normal;
   #else
    poolPoint=transformed;
    poolAxis=normal;
   #endif
   #include <project_vertex>`);
  s.fragmentShader=finishGLSL+`
   varying vec3 poolPoint,poolAxis;
   // 三向投射让石面从侧面看仍有颗粒，不会把同一条纹拉过整个立面。
   vec3 mineral(vec3 p,vec3 w){
    return w.x*texture2D(grains,p.zy).rgb+w.y*texture2D(grains,p.xz).rgb+w.z*texture2D(grains,p.xy).rgb;
   }
   float crack(vec2 q){
    vec2 cell=floor(q),f=fract(q);
    float a=5.,b=5.;
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
     vec2 v=vec2(float(i),float(j));
     vec2 d=v+.14+.72*vec2(lot(cell+v),lot(cell+v+4.5))-f;
     float e=dot(d,d);
     b=min(b,max(a,e)); a=min(e,a);
    }
    float aa=length(fwidth(q));
    return (1.-smoothstep(.001,.028+aa,sqrt(b)-sqrt(a)))*(1.-smoothstep(.04,.2,aa));
   }
  `+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 p=poolPoint,n=normalize(poolAxis);
    vec3 axes=pow(abs(n),vec3(4.));
    axes/=dot(axes,vec3(1.));
    vec3 soil=p+vec3(12.1,6.12,19.3);
    float cloud=1.48*(mineral(soil*.071,axes).g-.5);
    vec3 coarse=mineral(soil*.343+.026*cloud,axes);
    float grain=(coarse.g-.5)*1.29;
    vec3 micro=mineral(soil*1.317+.018*grain,axes);
    float grit=(micro.r-.5)*.76+(coarse.r-.5)*.67+(micro.g-.5)*.73;
    float dustPatch=smoothstep(.02,.44,grain+.5*cloud+.3*grit);
    float runOff=texture2D(grains,vec2((p.x+.87*p.z)*1.23,p.y*.096)+.014*grain).g;
    vec3 base=diffuseColor.rgb;
    ${surface}
    diffuseColor.rgb=mix(max(base,vec3(.001)),vec3(.78,.795,.8),modelStudy);
  `).replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    // 细小砂眼和层理仅扰动近处法线，随像素覆盖范围淡出。
    float detail=(grain+.35*grit)*(1.-smoothstep(.01,.04,length(fwidth(p))));
    normal=normalize(normal+vec3(dFdx(detail),dFdy(detail),0.)*${key==='Limestone'?'.64':'.19'});
  `)
 };
 return mat
}

async function loadSouthPool(){
 const {data,g,buffer,attr}=await loadModelData('south');
 if(data.bytes!==buffer.byteLength)throw Error('请核对南庭模型与清单');
 const group=new T.Group();
 group.name=data.name;
 group.position.set(southPool[0],0,southPool[1]);
 const local=new T.Object3D();
 for(const [i,part] of g.meshes.entries()){
  const p=part.primitives[0],geo=new T.BufferGeometry();
  geo.setAttribute('position',attr(p.attributes.POSITION));
  geo.setAttribute('normal',attr(p.attributes.NORMAL));
  geo.setAttribute('color',attr(p.attributes.COLOR_0));
  geo.setIndex(attr(p.indices));
  const copies=g.nodes.filter(node=>node.mesh===i);
  const mesh=new T.InstancedMesh(geo,poolFinish(part.name),copies.length);
  mesh.name=part.name;
  copies.forEach((node,index)=>{
   local.position.fromArray(node.translation||[0,0,0]);
   local.quaternion.fromArray(node.rotation||[0,0,0,1]);
   local.scale.fromArray(node.scale||[1,1,1]);
   local.updateMatrix();mesh.setMatrixAt(index,local.matrix)
  });
  mesh.castShadow=!['Paving','Border','Grate','Lily'].includes(part.name);
  mesh.receiveShadow=true;
  const mat=mesh.material;
  mat.userData.base=mat.color.getHex();
  mat.userData.baseEmissive=0;
  uncertainty.push(mat);
  group.add(mesh)
 }
 highlight($('#pending').getAttribute('aria-pressed')==='true');
 return group
}

return Object.freeze({build,heightAt,update:updateSouthPool,load:loadSouthPool})
})();
