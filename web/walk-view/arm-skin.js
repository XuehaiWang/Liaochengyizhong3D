// 皮纹在绑定坐标中采样，弯指时随皮肤一起变形。复用校园噪声，避免额外的图片请求。
function armSkin(detailMap){
 const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.56});
 skin.userData.flex={value:0};
 skin.onBeforeCompile=shader=>{
  shader.uniforms.flex=skin.userData.flex;
  shader.uniforms.dermis={value:detailMap};
  shader.uniforms.pores={value:noiseAtlas};
  shader.vertexShader='uniform float flex; attribute vec2 cavity; varying float contact; varying vec3 skinRest; varying vec2 skinTexel;\n'+shader.vertexShader.replace(
   '#include <begin_vertex>','#include <begin_vertex>\n skinRest=position; skinTexel=uv; contact=mix(cavity.x,cavity.y,flex);');
  shader.fragmentShader='uniform sampler2D pores,dermis; varying float contact; varying vec3 skinRest; varying vec2 skinTexel;\n'+shader.fragmentShader.replace(
   '#include <color_fragment>',`#include <color_fragment>
    vec3 p=skinRest*1000.;
    vec2 plane=p.xy+p.z*vec2(.67,.33);
    vec3 grain=texture2D(pores,plane*.006).rgb;
    vec3 fleck=texture2D(pores,plane*.022).rgb;
    diffuseColor.rgb*=pow(vec3(contact),vec3(.94,1.24,1.42));
    float detail=grain.r*.3+fleck.r*.5+grain.b*.2-.5;
    float albedo=texture2D(dermis,skinTexel).r-.502;
    albedo*=smoothstep(-182.,-114.,p.y)*smoothstep(0.,16.,abs(p.y-4.));
    float blotch=texture2D(pores,plane*.0034).g-.5;
    diffuseColor.rgb*=clamp(1.+albedo*vec3(.98,1.32,1.5)+blotch*.13,.42,1.48);
    // 伸肌腱从腕部向各个拳峰展开。只在手背叠加纹理，避免把皱褶投射到掌心。
    float back=smoothstep(-2.,11.,p.z);
    float tendons=0.,ridges=0.,grooves=0.;
    for(int i=0;i<4;i++){
     vec2 center=i==0?vec2(-24.,97.):i==1?vec2(0.,96.):i==2?vec2(19.,90.):vec2(37.,81.);
     vec2 delta=p.xy-center;
     float x=p.x-(center.x*(.5+.5*p.y/96.)+1.7*sin(p.y*.037));
     float k=exp(-dot(delta*vec2(.10,.085),delta*vec2(.10,.085)));
     float ridge=delta.y+.036*delta.x*delta.x+grain.g*1.8;
     ridges+=k;
     grooves+=k*pow(.5+.5*cos(2.6*ridge),4.)*(1.-smoothstep(.46,1.17,fwidth(ridge)));
     tendons+=exp(-x*x*.18);
    }
    float tendon=tendons*back*smoothstep(-13.,28.,p.y)*(1.-smoothstep(65.,92.,p.y));
    float folds=sin(p.y*1.32+p.x*.08+.011*p.x*p.x+grain.g*2.3);
    float wrist=1.-smoothstep(0.,12.,abs(p.y+4.));
    float veinX=p.x-7.-p.y*.117-4.*sin(p.y*.036)-sin(p.y*.102);
    float vein=exp(-veinX*veinX*.18)*back*smoothstep(-167.,-78.,p.y)*(1.-smoothstep(25.,72.,p.y));
    float relief=tendon*.72+.32*vein+.09*folds*wrist+detail*.107+albedo*.49-.126*grooves;
    // 拇指指间关节的横纹随蒙皮弯曲，远处淡出亚像素细纹。
    vec3 ip=p-vec3(-52.5,72.7,-33.1);
    float around=dot(ip,vec3(-.19,.37,.91));
    float crease=dot(ip,vec3(-.41,.815,-.415))+.025*around*around+(grain.g-.5)*1.4;
    float joint=exp(-dot(ip,ip)*.005)*smoothstep(-3.,3.,dot(ip,vec3(-.89,-.45,0.)));
    float wrinkles=joint*pow(.5+.5*cos(2.45*crease),4.)*(1.-smoothstep(.6,1.4,fwidth(crease)));
    relief-=.22*wrinkles;
    diffuseColor.rgb*=1.-.24*wrinkles;
    diffuseColor.rgb*=1.+detail*.34+(grain.g-.5)*.086+folds*wrist*.045-.16*grooves+.035*tendon;
    diffuseColor.rgb*=1.+ridges*vec3(.056,-.035,-.047)-vein*vec3(.085,.025,.026);
   `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec3 dx=dFdx(-vViewPosition)*1000.,dy=dFdy(-vViewPosition)*1000.;
    vec3 r1=cross(dy,normal),r2=cross(normal,dx);
    float det=dot(dx,r1);
    vec3 grad=r1*dFdx(relief)+r2*dFdy(relief);
    normal=normalize(normal-sign(det)*grad/max(.0001,abs(det)));
   `)
 };
 return skin
}
function armStage(buffer){
 const stage=new T.Scene(),lens=new T.PerspectiveCamera(54,1,.015,2);
 const key=new T.DirectionalLight(),dome=new T.HemisphereLight(),bounce=new T.DirectionalLight(0xffe8d7,.33);
 bounce.position.set(-.2,.4,.8);
 const data=armGeometry(buffer);
 const arms=[-1,1].map(side=>bindArm(data,armSkin(data.detail),side));
 stage.add(key,dome,bounce,...arms.map(arm=>arm.root));
 // 只读校园本帧阴影，手臂的观察空间坐标经主相机还原到校园。避免二次生成阴影贴图。
 key.shadow.autoUpdate=false;key.shadow.needsUpdate=false;
 const inverse=new T.Quaternion();
 function draw(output,pose,movement){
  const aspect=output.domElement.width/output.domElement.height;
  if(lens.aspect!==aspect){
   lens.aspect=aspect;lens.updateProjectionMatrix()
  }
  inverse.copy(camera.quaternion).invert();
  const inside=Zhu.inView();
  key.castShadow=!!sun.shadow.map&&sun.castShadow;
  if(key.castShadow){
   key.shadow.map=sun.shadow.map;
   key.shadow.mapSize.copy(sun.shadow.mapSize);
   key.shadow.matrix.multiplyMatrices(sun.shadow.matrix,camera.matrixWorld);
   key.shadow.bias=sun.shadow.bias
  }
  key.position.copy(styleUniforms.keyLight.value).applyQuaternion(inverse);
  key.color.copy(sun.color);key.intensity=sun.intensity*(inside?.25:.87);
  dome.position.set(0,1,0).applyQuaternion(inverse);
  dome.color.copy(sky.color);dome.groundColor.copy(sky.groundColor);
  dome.intensity=sky.intensity*(inside?1.02:.94);
  for(const arm of arms)poseArm(arm,aspect,pose,movement);
  const auto=output.autoClear;
  try{output.autoClear=false;output.clearDepth();output.render(stage,lens)}
  finally{output.autoClear=auto}
 }
 return {draw}
}
