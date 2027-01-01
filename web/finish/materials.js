// 材质编译与缓存键。
// 普通墙面和远处草地不需要内联运动场、雨水箅和车棚等批量实例的复杂纹理。
function dressMaterial(m,id=finish.paint){
 if(m.customProgramCacheKey===finishCache)return;
 m.customProgramCacheKey=finishCache;
 if(finishRegistry.isDetail(id)){
  m.defines={...m.defines,CAMPUS_DETAILS:1}
 }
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
  s.fragmentShader=(s.instancing?'#define CAMPUS_DETAILS 1\n':'')+finishGLSL+gymDeclarations+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+surfaceGLSL())
  .replace('#include <opaque_fragment>',`
   outgoingLight=mix(outgoingLight,added,shine*(1.-modelStudy));
   #include <opaque_fragment>`)
 }
}
function finishCache(){return 'lcyz-wall-v9'}
