// 材质编译与缓存键。
function dressMaterial(m,id=0){
 if(m.customProgramCacheKey===finishCache)return;
 m.customProgramCacheKey=finishCache;
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,styleUniforms,gymUniforms,{surfaceKind:{value:id}});
  s.vertexShader=`varying vec3 vSite,vAxis;
 varying vec2 vPane;
 varying float vSkin;
 uniform float surfaceKind;
 #ifdef USE_INSTANCING
 attribute float surfaceId;
 #endif
`+s.vertexShader.replace('#include <project_vertex>',`
 #ifdef USE_INSTANCING
  vSkin=surfaceId;vSite=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
  vAxis=mat3(instanceMatrix)*normal;
 #else
  vSkin=surfaceKind;vSite=(modelMatrix*vec4(transformed,1.)).xyz;
  vAxis=normal;
 #endif
 vPane=uv;
 #include <project_vertex>`);
  s.fragmentShader=finishGLSL+gymDeclarations+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+surfaceGLSL())
  .replace('#include <opaque_fragment>',`
   outgoingLight=mix(outgoingLight,added,shine*(1.-modelStudy));
   #include <opaque_fragment>`)
 }
}
function finishCache(){return 'lcyz-wall-v6'}
