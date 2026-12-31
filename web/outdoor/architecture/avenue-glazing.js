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

// 单面息屏、双面通廊和停车棚尽头的东窗共用裁切反射。纹理仅来自实时场景。
function campusPane(kind,x,y,z,dir,width,height,range){
 const screen=kind==='screen',through=kind==='avenue';
 const mat=new T.MeshBasicMaterial({transparent:through,depthWrite:!through,side:through?T.DoubleSide:T.FrontSide});
 mat.forceSinglePass=true;
 const mesh=new T.Mesh(new T.PlaneGeometry(width,height),mat);
 mesh.name=through?'avenue-glass':kind+'-glass';
 mesh.rotation.y=dir;
 mesh.position.set(x,y,z);
 scene.add(mesh);
 const active={value:0};
 registerReflection(v(x,y,z),dir,width,height,range,active);
 mat.customProgramCacheKey=()=> 'campus-pane-'+kind;
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,styleUniforms,gymUniforms,{paneWeight:active});
  s.vertexShader='varying vec3 panelPoint;varying vec2 panelUV;\n'+s.vertexShader.replace('#include <project_vertex>',
   'panelPoint=(modelMatrix*vec4(position,1.)).xyz;panelUV=uv;\n#include <project_vertex>');
  s.fragmentShader=finishGLSL+gymDeclarations+
   'varying vec3 panelPoint;varying vec2 panelUV;uniform float paneWeight;\n'+s.fragmentShader
   .replace('#include <color_fragment>',`
    vec3 eye=normalize(cameraPosition-panelPoint);
    float grazing=pow(1.-abs(${through?'eye.z':'eye.x'}),2.);
    vec2 metric=panelUV*vec2(${width.toFixed(4)},${height.toFixed(4)});
    vec2 edge=min(panelUV,1.-panelUV);
    vec2 g=texture2D(grains,metric*.117).gb-.5;
    float dirt=texture2D(grains,metric*vec2(1.117,.087)+g*.018).g;
    float rain=smoothstep(.45,.72,dirt+.32*g.x);
    float light=smoothstep(-.07,.35,-eye.y+.044*g.y);
    vec3 sky=mix(vec3(.063,.112,.101),mix(mistColor,skyTint,light*.66),light);
    sky=mix(sky,vec3(.857,.58,.316),warm*light*.64);
    vec3 view=sky;
    if(paneWeight>.0){
     vec4 p=gymProjection*vec4(panelPoint,1.);
     vec2 uv=p.xy/p.w*.5+.5+g*.0013;
     vec4 reflection=texture2D(gymImage,uv);
     ${screen?`
      vec2 stepUV=vec2(.0027,.0038);
      reflection=(reflection*2.+texture2D(gymImage,uv+stepUV)+texture2D(gymImage,uv-stepUV)
                  +texture2D(gymImage,uv+vec2(-stepUV.x,stepUV.y))+texture2D(gymImage,uv+vec2(stepUV.x,-stepUV.y)))/6.;
     `:''}
     view=mix(view,reflection.rgb,paneWeight*reflection.a);
    }
    ${screen?`
     float panels=max(seam(panelUV.x*16.,.006),seam(panelUV.y*10.,.006));
     float chips=max(seam(metric.x*90.,.095),seam(metric.y*90.,.095));
     vec3 base=vec3(.014,.016,.016)*(.91+.39*g.x-.32*panels-.24*chips);
     vec3 mirror=mix(view,vec3(dot(view,vec3(.31,.58,.11))),.61);
     vec3 col=base+mirror*(.092+.14*grazing)*(.96-.26*panels+.27*g.x);
     col+=vec3(.016,.013,.008)*rain*(.39+exp(-edge.y*32.));
     diffuseColor=vec4(mix(col,vec3(.16,.19,.20),modelStudy),1.);
    `:`
     vec2 frame=fract(panelUV*vec2(${through?'14.,2.':'12.,3.'}));
     vec2 rim=min(frame,1.-frame);
     float stain=(.35+rain)*(1.-smoothstep(.01,.089,rim.x))+
        (.34+rain)*(1.-smoothstep(.015,.142,rim.y));
     float variation=lot(floor(panelUV*vec2(14.,6.)));
     vec3 col=mix(vec3(.088,.164,.161),view*vec3(.78,.918,.892),.6+.23*grazing);
     col*=.89+.16*variation+.14*g.y-.22*min(1.,stain);
     col+=vec3(.044,.033,.019)*rain*(.3+stain*.66);
     diffuseColor=vec4(mix(col,vec3(.247,.328,.359),modelStudy),
      ${through?'mix(.45+.14*light+.18*grazing,.78,modelStudy)':'1.'});
    `}
   `)
 };
 return mesh
}
