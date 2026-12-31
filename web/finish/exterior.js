// 局部坐标以米计。纵向水迹沿外墙落下，泛碱和泥水局限在墙根。
function exteriorFinish(key,material,body,bump,variant=null){
 material.customProgramCacheKey=()=> 'exterior-'+key;
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,styleUniforms);
  if(variant!==null){
   shader.uniforms.weatherKind={value:variant};
   shader.fragmentShader='uniform int weatherKind;\n'+shader.fragmentShader
  }
  shader.vertexShader='varying vec3 arenaPoint,arenaAxis;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   #ifdef USE_INSTANCING
    arenaPoint=(instanceMatrix*vec4(transformed,1.)).xyz;
    arenaAxis=mat3(instanceMatrix)*normal;
   #else
    arenaPoint=transformed;
    arenaAxis=normal;
   #endif
   #include <project_vertex>`);
  shader.fragmentShader=finishGLSL+'varying vec3 arenaPoint,arenaAxis;\n'+shader.fragmentShader
   .replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 p=arenaPoint,n=normalize(arenaAxis);
    vec2 q=abs(n.y)>.68?p.xz:vec2(abs(n.x)>abs(n.z)?p.z:p.x,p.y);
    vec3 base=diffuseColor.rgb;
    float cloud=texture2D(grains,q*.048+.81).g-.5;
    vec4 coarse=texture2D(grains,q*.271+.031*cloud);
    vec4 fine=texture2D(grains,q*1.47+.026*coarse.gb);
    float grain=coarse.g-.5;
    float grit=(coarse.r-.5)*.74+(fine.r-.5)*1.04+(fine.b-.5)*.44;
    ${body}
    diffuseColor.rgb=mix(max(base,vec3(.002)),vec3(.78,.795,.8),modelStudy);
   `).replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    float relief=(grit+.4*grain)*(1.-smoothstep(.003,.032,length(fwidth(p))));
    normal=normalize(normal+vec3(dFdx(relief),dFdy(relief),0.)*${bump});
   `)
 };
 return material
}

const exteriorSteel=`
  float lost=smoothstep(.224,.34,grain+.37*grit+.41*cloud);
  float wear=.275+.52*max(0.,n.y)+.59*(1.-smoothstep(.1,.39,p.y));
  base=mix(base,vec3(.248,.108,.045),lost*wear);
  base*=.987+.19*grain+.21*grit+.14*cloud;
  base+=vec3(.044,.039,.033)*wear*smoothstep(.22,.71,fine.g);
  base*=.59+.41*smoothstep(.02,.39,p.y);
 `;
