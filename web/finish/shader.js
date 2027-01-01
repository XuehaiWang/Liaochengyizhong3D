// 建筑、地面与植被的着色代码。
// 单位为米，以世界坐标贴图。相邻面和同一面上的多个构件共享拼缝。
// 沿屏幕导数淡出亚像素花纹，避免航拍时瓦楞、勾缝和窗格闪烁。
const finishGLSL=`
 varying vec3 vSite;
 varying vec3 vAxis;
 varying vec2 vPane;
 varying float vSkin;
 uniform sampler2D grains,ambientMap;
 uniform float warm,modelStudy,canalLevel;
 uniform vec3 keyLight,mistColor,skyTint,contactArea;
 float lot(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1137,.1379));a+=dot(a,a.yzx+19.19);return fract((a.x+a.y)*a.z);}
 float seam(float p,float w){
  float deriv=max(.001,fwidth(p));
  return (1.-smoothstep(w-deriv*.46,w+deriv*.61,.5-abs(fract(p)-.5)))*(1.-smoothstep(.33,.9,deriv));
 }
 float tilework(vec2 p,vec2 s,float gap,float offset,float contrast){
  vec2 t=p/s;
  float u=t.x+offset*mod(floor(t.y),2.);
  float lines=max(seam(u,gap/s.x),seam(t.y,gap/s.y));
  float grain=(lot(floor(vec2(u,t.y)))-.5)*(1.-smoothstep(.2,.9,length(fwidth(t))));
  return 1.+grain*contrast-lines*.34;
 }
`;
finishRegistry.seal();
const surfaceGLSL=()=>`
 vec3 norm=normalize(vAxis),vn=abs(norm),eye=normalize(vSite-cameraPosition);
 vec2 uvw=vn.y>.68?vSite.xz:vec2(vn.x>vn.z?vSite.z:vSite.x,vSite.y);
 vec4 fine=texture2D(grains,uvw*.1023);
 vec4 rough=texture2D(grains,uvw*.032);
 float powder=(fine.r-.5)*.14+(rough.b-.5)*.035;
 float k=1.+powder*.36;
 vec3 added=vec3(0.);
 float shine=0.;
 int id=int(vSkin+.5);
 ${finishRegistry.branches()}
 vec2 av=(vSite.xz-contactArea.xy)/contactArea.z;
 float contact=texture2D(ambientMap,vec2(av.x,1.-av.y)).r;
 float occlusion=1.-(1.-contact)*.76*smoothstep(-1.3,-.25,vSite.y)*(1.-smoothstep(0.,2.35,vSite.y));
 diffuseColor.rgb=mix(diffuseColor.rgb*k,(${finishRegistry.glassCondition()})?vec3(.29,.39,.43):vec3(.816,.832,.815)*diffuse,modelStudy);
 diffuseColor.rgb*=occlusion;
`;
