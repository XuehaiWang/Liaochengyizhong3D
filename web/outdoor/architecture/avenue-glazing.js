/* 只在可见立面加细节，窗墙、挑廊、屋面各自独立。 */
// 双面玻璃只占两个绘制批次。透过近面可以看到另一侧窗格，反光随视线、日照变化。
function avenueGlazing(w,h){
 const m=new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide});
 m.forceSinglePass=true;
 m.onBeforeCompile=s=>{
  s.uniforms.warm=styleUniforms.warm;s.uniforms.modelStudy=styleUniforms.modelStudy;
  s.vertexShader='varying vec3 panelPoint;\n'+s.vertexShader.replace('#include <project_vertex>',
   'panelPoint=(modelMatrix*vec4(position,1.)).xyz;\n#include <project_vertex>');
  s.fragmentShader='varying vec3 panelPoint;uniform float warm,modelStudy;\n'+s.fragmentShader
   .replace('#include <color_fragment>',`
    vec3 eye=normalize(cameraPosition-panelPoint);
    float grazing=pow(1.-abs(eye.z),2.);
    float sky=smoothstep(-.08,.32,-eye.y);
    vec3 tint=mix(vec3(.105,.239,.275),vec3(.48,.68,.745),sky);
    tint=mix(tint,vec3(.857,.58,.316),warm*sky*.64);
    vec3 col=mix(tint,vec3(.81,.89,.92),grazing*.68);
    diffuseColor=vec4(mix(col,vec3(.247,.328,.359),modelStudy),mix(.37+.22*sky+.27*grazing,.78,modelStudy));
   `)
 };
 return new T.Mesh(new T.PlaneGeometry(w,h),m)
}
