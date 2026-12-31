// 运动区各类表面的污迹和磨损。
const standWeather={
 plaster:`
  float running=texture2D(grains,vec2((p.x+p.z)*1.42+.016*grain,p.y*.083)).g;
  float stain=smoothstep(.47,.84,running+.17*grain+.16*cloud);
  float rain=exp(-1.48*abs(p.y-6.45))+exp(-1.85*abs(p.y-2.81))
            +exp(-2.46*abs(p.y-3.9))+exp(-2.7*abs(p.y-.88));
  float damp=1.-smoothstep(.06,.56,p.y-.43*cloud-.21*grain);
  float taps=min(abs(abs(p.x)-10.86),abs(abs(p.x)-20.27));
  float leak=(1.-smoothstep(.06,.39,taps+.095*grain))*step(10.71,abs(p.x))*(1.-smoothstep(.92,4.9,p.y));
  float nearFloor=1.-smoothstep(.02,.66,p.y+.44*grain+.39*cloud+.02*grit);
  float chips=smoothstep(.19,.29,grain+.45*cloud+.19*grit+coarse.b*.08);
  float chalk=chips*min(1.,.09+nearFloor*.89+leak*.4+rain*.11);
  vec3 aged=mix(base,vec3(.51,.426,.32),chalk*.58);
  aged*=1.+.245*grain+.184*cloud+.21*grit-.116*seam(p.y/1.593,.005);
  aged*=1.-(.09+.46*stain)*rain-.116*stain;
  aged=mix(aged,aged*vec3(.41,.5,.36),min(1.,damp+.62*leak+.19*nearFloor));
  float cap=abs(p.x)>10.72?6.52:8.56;
  float lintel=1.-smoothstep(.0,.46,cap-p.y);
  float ledge=1.-smoothstep(.04,.18,2.89-p.y);
  if(p.y>cap)lintel=0.;
  if(p.y>2.89||abs(p.x)>10.68)ledge=0.;
  base=aged*(1.-.37*lintel-.32*ledge)*(.47+.53*smoothstep(0.,.31,p.y));
  if(p.y>3.02&&abs(p.x)<9.64)base*=1.-.23*smoothstep(${stadiumPlan.post},${stadiumPlan.curtain},p.z);
  if(abs(p.x)>10.71&&p.y>1.)base*=1.185;
 `,
 steel:exteriorSteel,
 glass:`
  vec3 r=reflect(normalize(p+vec3(${stadiumPlan.x},0.,${stadiumPlan.z})-cameraPosition),n);
  vec4 reflected=texture2D(grains,r.xy*.64+p.xy*.016);
  float light=smoothstep(.03,.23,r.y+.33*(reflected.g-.5));
  base=mix(base*.52,mix(mistColor,skyTint,clamp(r.y,0.,1.)),.065+.31*light);
  base*=.89+.14*grain+.083*grit+.056*cos(14.*p.x);
 `,
 stone:`
  float worn=smoothstep(-.26,.32,cloud+.52*grain+.27*grit);
  base*=1.+.13*cloud+.22*grain+.375*grit;
  if(p.z>1.89&&p.y>2.93&&n.y>.65){
   base*=tilework(q,vec2(.818,.642),.004,.0,.092);
   float wallDist=max(0.,8.58-abs(p.x));
   float sideShade=exp(-wallDist*3.)*smoothstep(5.02,5.6,p.z);
   float flow=texture2D(grains,q*vec2(.43,.086)).g-.5;
   float footpath=(1.-smoothstep(.04,.72,abs(abs(p.x)-4.56)+flow*.4))*smoothstep(.14,.8,coarse.g);
   base*=1.-.31*smoothstep(${stadiumPlan.curtain-1.9},${stadiumPlan.curtain},p.z)-.29*sideShade;
   base*=1.+flow*.21+.08*footpath-.063*smoothstep(.16,.36,grain+.24*grit);
  }else{
   base*=.59+.41*smoothstep(.08,.62,p.z)+.09*worn;
   if(p.z>0.&&p.z<1.92&&abs(p.x)>3.49){
    float nose=fract((abs(p.x)-3.503)/.28);
    float dirt=smoothstep(.69,.96,nose+.1*grain);
    base*=1.-.24*dirt-.19*smoothstep(1.5,1.83,p.z);
    base+=vec3(.108,.098,.077)*worn*(1.-smoothstep(.0,.27,nose));
   }
   base+=.053*worn*max(n.y,0.);
  }
 `,
 sand:`
  base*=.979+.28*grain+.18*cloud+.63*grit+.16*(fine.g-.5);
  base+=vec3(.078,.059,.041)*sin(q.x*54.+3.*grain+sin(q.y*3.))*(.45+.82*cloud)*(1.-smoothstep(.01,.035,fwidth(q.x)));
 `
};
function standMaterial(name){
 if(name==='HoopPane'){
  const glass=new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.42,
   depthWrite:false,roughness:.21,metalness:.09});
  return exteriorFinish('backboard',glass,standWeather.glass+' base+=vec3(.06,.16,.14);','.009')
 }
 if(name==='HoopCord'){
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.9});
  return exteriorFinish('cord',mat,'base*=.94+.21*grain+.12*grit;','.04')
 }
 const type=name.endsWith('Plaster')?'plaster':name.endsWith('Glass')?'glass':
  name.endsWith('Stone')||name==='JumpRim'?'stone':name==='JumpSand'?'sand':'steel';
 const mat=new T.MeshStandardMaterial({vertexColors:true,metalness:type==='steel'?.21:.015,
  roughness:type==='glass'?.27:type==='steel'?.64:.92});
 return exteriorFinish(type,mat,standWeather[type],type==='sand'?'.52':type==='glass'?'.012':'.166')
}
