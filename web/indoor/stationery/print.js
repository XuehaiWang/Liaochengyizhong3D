// 各教室轮换书页和科目，封面与书脊用相同步长。公开课统一衔接黑板上的三角函数。
function printStudyMaterials(shader,daily){
 shader.uniforms.daily=daily;
 shader.vertexShader='uniform float daily;\n'+shader.vertexShader.replace('#include <uv_vertex>',`
  #include <uv_vertex>
  if(vMapUv.x>0.){
   // 筑梦楼三层窗边所在教室的局部原点为 (25.5, 8.54, 11.3)，此间以正弦课为主。
   float offset=dot(floor(instanceMatrix[3].xyz),vec3(1.))-44.;
   if(vMapUv.y<.5){
    float tile=floor(4.*vMapUv.x)+4.*floor(4.*vMapUv.y);
    float next=tile<6.?mod(tile+offset,6.):6.+mod(tile+offset,2.);
    if(daily<.5&&tile<6.)next=mod(tile,3.)==2.?3.:mod(tile,3.);
    vMapUv=(fract(4.*vMapUv)+vec2(mod(next,4.),floor(next/4.)))*.25;
   }else if(vMapUv.y<.75){
    float title=floor(vMapUv.x*8.);
    vMapUv.x+=.125*(daily*mod(title+offset,8.)-title);
   }else if(vMapUv.x<.25){
    float title=floor((vMapUv.y-.75)*32.);
    vMapUv.y+=(daily*mod(title+offset,8.)-title)/32.;
   }
  }
 `);
 // 非印刷面使用顶点色。白模隐藏字迹，沿用网格自身的色阶。
 shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','')
  .replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 printed=texture2D(map,vMapUv).rgb;
   if(vMapUv.x>0.)diffuseColor.rgb=mix(printed,diffuseColor.rgb,study);
  `)
}
