// 沿用校园的天空和雾色，在现有灯光上补足金属与窗面的近似环境反射。
// 三种模式共用材质和顶点色，不再为倒影重绘一次校园。
function westGateFinish(shader){
 shader.uniforms.gateWear={value:gateWearKinds.indexOf(westGateExposure(this.name))+1};
 const {modelStudy,mistColor,skyTint,grains}=styleUniforms;
 Object.assign(shader.uniforms,{modelStudy,mistColor,skyTint,grains});
 const exposed='#ifdef GATE_EXPOSED\nvarying vec3 gateP,gateAxis;\n#endif\n';
 shader.vertexShader=exposed+shader.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  #ifdef GATE_EXPOSED
   gateP=(modelMatrix*vec4(transformed,1.)).xyz;
   gateAxis=mat3(modelMatrix)*normal;
  #endif`);
 shader.fragmentShader=exposed+'uniform int gateWear;\nuniform sampler2D grains;\nuniform float modelStudy;\nuniform vec3 mistColor,skyTint;\n'+shader.fragmentShader
 .replace('#include <metalnessmap_fragment>',`
  #include <metalnessmap_fragment>
  ${westGateWeather}
  float tone=dot(diffuseColor.rgb,vec3(.213,.715,.072));
  #ifdef GATE_NAME
   // 白模用深浅两级灰区分字面与铜边，避免字和砖墙同亮。
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.052+.32*tone),modelStudy);
  #else
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.816,.832,.815)*(.78+.22*tone),modelStudy);
  #endif
  metalnessFactor*=1.-modelStudy;
  roughnessFactor=mix(roughnessFactor,.88,modelStudy);`)
 .replace('#include <opaque_fragment>',`
  vec3 eye=normalize(vViewPosition);
  vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
  vec3 air=mix(mistColor,skyTint,smoothstep(.02,.76,ray.y));
  vec3 ambient=mix(vec3(.24,.22,.17),air,smoothstep(-.12,.28,ray.y));
  float edge=pow(1.-saturate(abs(dot(eye,normal))),4.);
  #ifdef GATE_PANE
   diffuseColor.a=.26+.13*roughnessFactor+.49*edge;
   outgoingLight+=ambient*(.26+.43*edge)*(1.-roughnessFactor*.88);
   outgoingLight+=air*.18*smoothstep(.12,.72,ray.y)*(1.-modelStudy);
  #else
   outgoingLight+=ambient*(1.-modelStudy)*(1.-roughnessFactor*.8)*
     (metalnessFactor*diffuseColor.rgb*.66+vec3(.025+.084*edge));
   #ifdef GATE_GOLD
    // 字面朝向不同，依次反射檐下暗部、窄条亮天和地面。沿折边保留高光。
    float opening=smoothstep(-.055,.075,ray.y)*(1.-smoothstep(.17,.26,ray.y));
    float ground=1.-smoothstep(-.52,-.13,ray.y);
    float glint=1.-smoothstep(.0,.056,abs(ray.y-.135));
    vec3 gold=diffuseColor.rgb*metalnessFactor;
    outgoingLight+=gold*(.025+opening*vec3(1.38,1.21,.81)+ground*vec3(.65,.43,.18))
      +glint*metalnessFactor*vec3(.65,.49,.22);
   #endif
  #endif
  #include <opaque_fragment>`)
}
