// 天空和时段切换。
// 白天与落日共用一张连续天空，雾色、窗面和云层跟随同一个太阳方向。
const skyDome=new T.Mesh(new T.SphereGeometry(1350,40,25),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,fog:false,uniforms:styleUniforms,
 vertexShader:`varying vec3 d;
 void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}`,
 fragmentShader:`
 varying vec3 d;
 uniform vec3 skyTint,mistColor,keyLight;
 uniform float warm,modelStudy;
 uniform sampler2D grains;
 void main(){
  vec3 r=normalize(d);
  float e=smoothstep(-.1,.7,r.y);
  float mu=max(0.,dot(r,keyLight));
  vec3 skyVal=mix(mistColor,skyTint,pow(e,.53));
  vec2 p=r.xz*.185/max(.037,r.y+.096);
  float t=texture2D(grains,p).g*.71+texture2D(grains,p*1.97+.4).g*.22+texture2D(grains,p*4.67).g*.12;
  float cloud=smoothstep(.465,.74,t)*smoothstep(-.038,.2,r.y);
  vec3 light=mix(vec3(1.11,1.09,1.04),vec3(1.25,.71,.39),warm);
  skyVal=mix(skyVal,light*(.83+.13*t+.07*mu),cloud*.91);
  skyVal+=light*(.39*pow(mu,8.)+1.22*pow(mu,210.)+2.*smoothstep(.99976,.99991,mu));
  gl_FragColor=vec4(mix(skyVal,vec3(.81,.88,.91),modelStudy),1.);
  #include <colorspace_fragment>
 }`
}));
skyDome.frustumCulled=false;skyDome.renderOrder=-10;scene.add(skyDome);
let seasonLight=0;
function setLighting(p){
 seasonLight=p;
 const sunset=p===1,model=p===2;
 styleUniforms.modelStudy.value=model?1:0;
 styleUniforms.warm.value=sunset?1:0;
 styleUniforms.skyTint.value.set(sunset?0x627ca8:0x478bc3);
 styleUniforms.mistColor.value.set(model?0xe2eaee:sunset?0xffcf9b:0xdcebf1);
 scene.fog.color.copy(styleUniforms.mistColor.value);
 sun.position.set(...(sunset?[-394,148,237]:[-242,354,318]));
 styleUniforms.keyLight.value.subVectors(sun.position,sun.target.position).normalize();
 sun.color.set(sunset?0xffb263:0xfff2d7);sun.intensity=sunset?3.84:2.91;
 sky.color.set(sunset?0xb8c5eb:0xdaeaff);sky.groundColor.set(sunset?0xffc39a:0xfde7d2);
 sky.intensity=sunset?1.46:1.84;fill.intensity=sunset?.12:.29;
 renderer.shadowMap.needsUpdate=true
}
setLighting(0);
