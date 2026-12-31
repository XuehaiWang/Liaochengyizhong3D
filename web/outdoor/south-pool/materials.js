// 雨痕沿重力方向，潮湿带贴近水面，积尘只在接缝或低处明显。
// 采用校园共用的周期噪声，每类材质单独编译，避免在每个片元里判断所有分支。
const poolWeather={...poolPavingWeather,...poolStoneWeather,...poolTimberWeather,...poolOrnamentsWeather};
function jiulongFinish(key){
 const clay=['Tiles','Spire','Finial','Ridge'].includes(key);
 const wood=['Timber','Bench','Pavilion'].includes(key);
 const family=clay?'clay':wood?'wood':key;
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:key==='Swan'?.66:clay?.77:.91,
  side:key==='Lily'?T.DoubleSide:T.FrontSide});
 mat.customProgramCacheKey=()=> 'south-weather-'+family;
 const surface=key==='Lacquer'?poolWeather.wood+columnWear:poolWeather[family]||'base*=.905+.27*grain+.19*cloud+.27*grit;';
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
