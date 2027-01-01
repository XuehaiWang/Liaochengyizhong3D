// 叶心、透明枝叶、地被和花瓣在白模下使用同一种浅灰绿。保留原有纹理的透明度。
function studyPlant(s){
 s.uniforms.modelStudy=styleUniforms.modelStudy;
 s.fragmentShader='uniform float modelStudy;\n'+s.fragmentShader.replace('#include <color_fragment>',
  '#include <color_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.47,.55,.46),modelStudy);')
}
leaves.onBeforeCompile=studyPlant;
const sprays=[0,1,2,3].map(k=>{
 const mat=new T.MeshLambertMaterial({map:foliageTexture(k),alphaTest:.355,side:T.DoubleSide,vertexColors:true,emissive:0x0d1508});
 mat.onBeforeCompile=s=>{
  studyPlant(s);
  // 只让与视线几乎平行的叶簇逐渐淡出，消除仰看时的尖锐绿色切线。
  s.fragmentShader=s.fragmentShader
   .replace('#include <alphatest_fragment>',`
    vec3 face=cross(dFdx(vViewPosition),dFdy(vViewPosition));
    float facing=abs(dot(normalize(face),normalize(vViewPosition)));
    diffuseColor.a*=smoothstep(.035,.385,facing);
    #include <alphatest_fragment>`)
   .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal *= faceDirection;')
   .replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb*=1.35;')
 };
 const geo=branchFan(k);
 geo.computeBoundingBox();
 return {mat,geo}
});
