/* 圆梦楼南庭。模型留在池心局部坐标中，镜头接近时用实物轮廓替换航拍简模。 */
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
