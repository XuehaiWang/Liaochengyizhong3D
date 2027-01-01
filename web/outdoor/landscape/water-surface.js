/* 水面只在近看且可见时做镜面渲染。水面下使用斜裁剪，拱圈、廊柱和假山的倒影随视角移动。 */
const mirrorView=new T.PerspectiveCamera(),wetAreas=[];
let reflecting;
function addWater(geo,y,{pool=false,bridge=null}={}){
 const shine={...styleUniforms,pond:{value:pool?1:0},reflected:{value:null},projection:{value:new T.Matrix4()},nearby:{value:0}};
 if(bridge){
  shine.canalAxis={value:new T.Vector4(bridge.cx,bridge.cz,bridge.co,bridge.si)};
  shine.bridgeHalf={value:bridge.width/2}
 }
 const surface=new T.Mesh(geo,new T.ShaderMaterial({
  uniforms:shine,side:T.DoubleSide,defines:bridge?{CANAL:1}:{},
  vertexShader:`
   #ifdef CANAL
   attribute float bank;
   varying float bankT;
   #endif
   varying vec3 point;
   varying vec4 ray;
   uniform mat4 projection;
   void main(){
    #ifdef CANAL
    bankT=bank;
    #endif
    point=(modelMatrix*vec4(position,1.)).xyz;
    ray=projection*vec4(point,1.);
    gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
   }`,
  fragmentShader:`
   #ifdef CANAL
   uniform vec4 canalAxis;
   uniform float bridgeHalf;
   varying float bankT;
   #endif
   varying vec3 point;
   varying vec4 ray;
   uniform sampler2D reflected,grains;
   uniform float nearby,warm,modelStudy,pond;
   uniform vec3 mistColor,keyLight;
   void main(){
    vec3 view=normalize(cameraPosition-point);
    vec2 p=point.xz*vec2(.082,.28);
    vec2 wave=texture2D(grains,p).gb*.7+texture2D(grains,p.yx*2.95).gb*.3-.5;
    vec3 water=mix(vec3(.039,.158,.133),vec3(.034,.063,.045),pond)+wave.x*mix(.054,.043,pond);
    wave*=1.-.42*pond;
    #ifdef CANAL
    vec2 rel=point.xz-canalAxis.xy;
    float t=abs(dot(rel,vec2(-canalAxis.w,canalAxis.z)));
    float bankDist=26.*min(bankT,1.-bankT);
    float openSky=smoothstep(bridgeHalf-1.45,bridgeHalf+2.7,t);
    float shoreLight=smoothstep(.15,3.8,bankDist);
    vec2 ripple=vec2(dot(point.xz,vec2(.94,.34)),dot(point.xz,vec2(-.34,.94)));
    wave=wave*.48+(texture2D(grains,ripple*vec2(.041,.43)+wave*.02).gb-.5)*.52;
    water=mix(vec3(.028,.084,.046),vec3(.037,.155,.128),shoreLight)+wave.x*.045;
    #endif
    vec3 light=mix(mistColor,vec3(1.,.71,.37),warm);
    float f=clamp(.23+.63*pow(1.-max(0.,view.y),2.),.2,.92);
    vec3 refl=light*.52;
    if(nearby>0. && ray.w>.00001){
     vec2 uv=(ray.xy/ray.w)*.5+.5;
     refl=mix(refl,texture2D(reflected,uv+wave*vec2(.007,.022)).rgb,nearby);
    }
    vec3 col=mix(water,refl,f*(1.-.24*pond));
    vec3 normal=normalize(vec3(wave.x*.12,1.,wave.y*.21));
    col+=light*pow(max(dot(normal,normalize(keyLight+view)),0.),390.)*(2.-1.81*pond);
    #ifdef CANAL
    col*=mix(.28,1.,openSky)*mix(.62,1.,shoreLight);
    #endif
    gl_FragColor=vec4(mix(col,vec3(.415,.57,.56),modelStudy),1.);
    #include <colorspace_fragment>
   }`
 }));
 scene.add(surface);
 const bounds=new T.Box3().setFromObject(surface);
 wetAreas.push({surface,shine,bounds,y,clipped:[],count:0})
}
