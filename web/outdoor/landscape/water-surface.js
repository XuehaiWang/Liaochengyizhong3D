/* 水面只在近看且可见时做镜面渲染。水面下使用斜裁剪，廊柱和假山随视角移动。 */
const mirrorView=new T.PerspectiveCamera(),wetAreas=[];
let reflecting;
function addWater(geo,y,pool=false){
 const shine={...styleUniforms,pond:{value:pool?1:0},reflected:{value:null},projection:{value:new T.Matrix4()},nearby:{value:0}};
 const surface=new T.Mesh(geo,new T.ShaderMaterial({
  uniforms:shine,side:T.DoubleSide,
  vertexShader:`
   varying vec3 point;
   varying vec4 ray;
   uniform mat4 projection;
   void main(){
    point=(modelMatrix*vec4(position,1.)).xyz;
    ray=projection*vec4(point,1.);
    gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
   }`,
  fragmentShader:`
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
    gl_FragColor=vec4(mix(col,vec3(.415,.57,.56),modelStudy),1.);
    #include <colorspace_fragment>
   }`
 }));
 scene.add(surface);
 const bounds=new T.Box3().setFromObject(surface);
 wetAreas.push({surface,shine,bounds,y,clipped:[],count:0})
}
