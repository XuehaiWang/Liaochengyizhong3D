// 球网材质。
function sportsCourtMesh(name,positions,uv,indices,color,u,v){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(indices);g.computeVertexNormals();
 // 按屏幕像素覆盖率显示绳结。远处同一像素跨过多格时用平均遮挡率，避免摩尔纹。
 const mat=new T.MeshLambertMaterial({color,transparent:true,depthWrite:false,side:T.DoubleSide});
 mat.forceSinglePass=true;
 mat.onBeforeCompile=shader=>{
  shader.uniforms.modelStudy=styleUniforms.modelStudy;
  shader.uniforms.meshRepeat={value:new T.Vector2(u,v)};
  shader.vertexShader='uniform vec2 meshRepeat; varying vec2 meshUv;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n meshUv=uv*meshRepeat;');
  shader.fragmentShader='varying vec2 meshUv; uniform float modelStudy;\n'+
   shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 pixel=max(fwidth(meshUv),vec2(.0001));
    vec2 thread=abs(fract(meshUv+.5)-.5);
    vec2 width=vec2(.041,.039);
    vec2 reach=.5*(width+pixel);
    vec2 coverage=clamp((reach-thread)/pixel,vec2(0.),min(vec2(1.),width/pixel));
    coverage=mix(coverage,width,smoothstep(.38,1.,pixel));
    diffuseColor.a*=1.-(1.-coverage.x)*(1.-coverage.y);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.47,.54,.53),modelStudy);
   `)
 };
 const net=new T.Mesh(g,mat);
 net.name=name;net.receiveShadow=true;tintable(net);scene.add(net)
}
