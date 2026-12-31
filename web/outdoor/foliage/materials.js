// 叶心、透明枝叶、地被和花瓣在白模下使用同一种浅灰绿。保留原有纹理的透明度。
function studyPlant(s){
 s.uniforms.modelStudy=styleUniforms.modelStudy;
 s.fragmentShader='uniform float modelStudy;\n'+s.fragmentShader.replace('#include <color_fragment>',
  '#include <color_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.47,.55,.46),modelStudy);')
}
leaves.onBeforeCompile=studyPlant;
const sprays=[0,1,2,3].map(k=>{
 const mat=new T.MeshLambertMaterial({map:foliageTexture(k),alphaTest:.35,side:T.DoubleSide,vertexColors:true,emissive:0x0c1304});
 mat.onBeforeCompile=s=>{
  studyPlant(s);
  s.fragmentShader=s.fragmentShader
   .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal *= faceDirection;')
   .replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb*=1.23;')
 };
 const geo=branchFan(k);
 geo.computeBoundingBox();
 return {mat,geo}
});
