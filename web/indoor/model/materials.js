// 教学楼材质分配。
// 用实际着色片段区分程序。不同房间仍各自持有接触阴影和室内亮度等参数。
const indoorPrograms=new Map();
function indoorMaterialFactory(data,nav,materials,fade,stationery){
 return function material(key,part){
  const hall=key==='terrazzo';
  const brushed=key==='metal'&&['lift','wc','drinking','ground','upper'].includes(part);
  const wet=(part==='men'||part==='women'||part==='basin')&&(key==='tile'||key==='metal');
  const stairs=key==='matte'&&/^stairs[013]$/.test(part);
  const id=stairs?'stairMatte':brushed?'wingSteel':(wet||part==='desks'||part==='room'||part==='clock'||hall||key==='floor')?part+'_'+key:key;
  if(materials.has(id))return materials.get(id);
  const pane=key==='glass',lit=key==='light';
  const m=lit?new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}):new T.MeshLambertMaterial({
   vertexColors:true,transparent:pane,opacity:pane?.88:1,depthWrite:!pane
  });
  if(!lit){
   const contact=hall?hallContact(data.size,nav.blocks[part==='ground'?0:1]):null;
   const surface=(stairs?stairFinish:wet?washroomFinish(part,key):indoorSurfaceFinish(key,part,data.id))+
    (stairs||wet?'':schoolAge(key,part))+((part==='room'||part==='desks')?indoorWindowLight(part==='desks'):'');
   const signature=JSON.stringify([brushed,hall,wet&&key==='metal',part==='desks'&&key!=='paper',surface]);
   if(!indoorPrograms.has(signature))indoorPrograms.set(signature,'building-'+indoorPrograms.size);
   const program=indoorPrograms.get(signature);
   m.customProgramCacheKey=()=>program;
   m.onBeforeCompile=s=>{
    s.uniforms.study=styleUniforms.modelStudy;
    s.uniforms.indoor=fade;
    s.uniforms.grains=styleUniforms.grains;
    if(hall){
     s.uniforms.hallContact={value:contact};
     s.uniforms.hallSize={value:new T.Vector2(...data.size)};
    }
    s.uniforms.dusk=styleUniforms.warm;
    const eye=wet&&key==='metal'?'varying vec3 washEye;\n':'';
    s.vertexShader=eye+'varying vec3 roomP,ageP;\n'+s.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\nroomP=position;ageP=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;'+(eye?`
      mat4 mount=modelMatrix*instanceMatrix;
      washEye=(cameraPosition-(mount*vec4(position,1.)).xyz)*mat3(mount);`:''));
    s.fragmentShader=`varying vec3 roomP,ageP;
     uniform sampler2D grains;
     uniform float study,indoor,dusk;
     ${hall?'uniform sampler2D hallContact; uniform vec2 hallSize;':''}
     float grout(vec2 uv,float width){
       vec2 deriv=max(fwidth(uv),vec2(.0001));
       vec2 r=abs(fract(uv-.5)-.5)/deriv;
       return (1.-smoothstep(.0,width,min(r.x,r.y)))*(1.-smoothstep(.19,.74,max(deriv.x,deriv.y)));
     }
     `+eye+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 p=roomP;
      vec3 n=abs(normalize(cross(dFdx(p),dFdy(p))));
      vec2 uv=n.y>.7?p.xz:vec2(n.x>n.z?p.z:p.x,p.y);
      float noise=fract(52.982*fract(dot(floor(uv*240.),vec2(.06711,.00583))))-.5;
      diffuseColor.rgb*=1.+noise*.036;
      `+(brushed?`
       // 走廊金属件。用视线方向近似窗带和地面漫反光，不增加反射相机。
       vec3 ray=reflect(-normalize(vViewPosition)*mat3(viewMatrix),normalize(cross(dFdx(p),dFdy(p))));
       float band=1.-smoothstep(.0,.29,abs(ray.x+.36));
       float streak=1.-smoothstep(.0,.125,abs(ray.x-.18));
       float brush=.027*sin(uv.y*931.+sin(uv.x*13.))*(1.-smoothstep(.001,.005,fwidth(uv.y)));
       vec3 sheen=mix(vec3(.70,.68,.65),vec3(.93,.99,1.04),smoothstep(-.28,.37,ray.y));
       float edgeBand=1.-smoothstep(.0,.125,abs(abs(ray.x)-.77));
       sheen*=.92+.33*band+.23*streak+.29*edgeBand+brush;
       diffuseColor.rgb*=mix(sheen,vec3(1.),study);
      `:'')+surface+`
      if(study>0.){
       // 白模保留顶面、立面与材质原有的明暗关系，室外仍沿用校园底色。
       float value=clamp(dot(diffuseColor.rgb,vec3(.213,.715,.072)),0.,1.);
       float shade=.49+.36*value+.15*n.y;
       vec3 neutral=vec3(.845,.862,.847)*mix(1.,shade,indoor);
       diffuseColor.rgb=mix(diffuseColor.rgb,neutral,study*.9);
      }
     `).replace('#include <opaque_fragment>',`
       outgoingLight+=diffuseColor.rgb*indoor*(1.-.48*study)*mix(vec3(.292,.278,.248),vec3(.46,.38,.31),dusk);
       #include <opaque_fragment>`)
    stationery.decorate(s,m,part,key)
   }
  }
  materials.set(id,m);return m
 }
}
