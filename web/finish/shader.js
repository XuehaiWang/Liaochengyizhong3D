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
 if(id==1){
  k=tilework(uvw,vec2(.87,.637),.009,0.,.065)+powder+(fine.g-.52)*.08;
 }else if(id==2){
  k=tilework(uvw,vec2(.076,.22),.0035,0.,.09)+powder;
 }else if(id==3){
  vec3 r=reflect(eye,norm);
  float grazing=pow(1.-min(1.,abs(dot(norm,eye))),3.);
  vec2 ru=vec2(r.x+r.z,r.y)*.54+vSite.xy*.0017;
  vec4 canopy=texture2D(grains,ru);
  float haze=smoothstep(.025,.258,r.y+canopy.g*.45-.224);
  vec3 skyGlass=mix(vec3(.063,.12,.107),mix(mistColor,skyTint,smoothstep(.02,.76,r.y))*.74,haze);
  float curtain=.76+.21*sin(uvw.x*14.)+.08*rough.g;
  float floorBand=smoothstep(.22,.24,fract((vSite.y+.45)/3.82));
  vec3 room=diffuseColor.rgb*vec3(.076,.188,.207)*curtain*(.47+.53*floorBand);
  float glint=pow(max(dot(r,keyLight),0.),120.);
  float branches=(1.-smoothstep(.41,.59,canopy.g*.73+texture2D(grains,ru*1.65+.8).g*.27-r.y*.31+.06));
  skyGlass=mix(skyGlass,vec3(.07,.14,.09),branches*.49*(1.-smoothstep(.015,.20,r.y)));
  added=mix(room,skyGlass,.086+grazing*.38+.48*haze)+glint*vec3(.92,.76,.56);
  added*=.72+.31*smoothstep(.03,.13,min(vPane.x,1.-vPane.x));
  shine=.91;
 #ifdef CAMPUS_DETAILS
 }else if(id==4){
  ${streetFinish}
 }else if(id==21){
  ${roadPaintFinish}
 }else if(id==22){
  ${gymWallFinish}
 }else if(id==23){
  ${gymPaneFinish}
 #endif
 }else if(id==24){
  ${gymEaveFinish}
 #ifdef CAMPUS_DETAILS
 }else if(id==25){
  ${courtFinish()}
 }else if(id==26){
  ${gymClothFinish}
 }else if(id==27){
  ${curbFinish}
 }else if(id==28){
  ${northWood}
 }else if(id==29){
  ${northBrick}
 }else if(id==30){
  ${northMetal}
 }else if(id==31){
  ${northSill}
 }else if(id==32){
  ${northStone}
 }else if(id==33){
  float water=texture2D(grains,uvw*vec2(.52,.077)).g-.5;
  float dirty=smoothstep(.09,.37,water+powder+(fine.g-.5)*.38);
  float band=vn.y>.5?max(exp(-abs(vSite.z-36.22)*1.26),exp(-abs(vSite.z-45.21)*2.3)):
    1.-smoothstep(.19,1.12,vSite.y+water*.48);
  vec2 slab=vn.y>.5?vec2(1.7,1.54):vec2(1.7,.61);
  k=tilework(uvw-vec2(86.4,36.1),slab,.005,0.,.125)*(.93+1.56*powder+.31*water-.13*dirty);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.086,.079,.052),min(.69,band*(.46+.5*dirty)));
 }else if(id==34){
  ${gardenFooting}
 }else if(id==35){
  ${colonnadePaving}
 }else if(id==36){
  ${colonnadeDrip}
 }else if(id==37){
  ${shelterGlazing}
 #endif
 }else if(id==5){
  k=tilework(uvw,vec2(.72,.366),.009,.5,.18)+powder*1.4+(rough.g-.5)*.18;
 }else if(id==6||id==13){
  k=1.+(fine.a-.5)*.86+(rough.g-.5)*.38+(fine.b-.5)*.2+powder*2.;
  diffuseColor.rgb*=mix(vec3(.78,.91,.58),vec3(1.26,1.05,1.23),fine.g);
 }else if(id==7){
  k=.93+.08*sin(uvw.x*29.)*(1.-smoothstep(.04,.17,fwidth(uvw.x)))-.32*seam(uvw.x/1.08,.013)+powder;
 }else if(id==8||id==10){
  vec4 b=texture2D(grains,uvw*vec2(1.,.113));
  k=1.+(b.g-.5)*.38+(b.b-.5)*.26+powder*2.;
  if(id==10){
   vec2 barkUV=vec2(vSite.x+.73*vSite.z,vSite.y);
   vec4 flake=texture2D(grains,barkUV*vec2(.34,.213)+.071*fine.gb);
   float plate=smoothstep(.53,.56,flake.g+.055*b.b);
   float split=smoothstep(.57,.7,texture2D(grains,barkUV*vec2(1.21,.14)+.02*flake.gb).g);
   k*=.66+.29*smoothstep(.35,.39,flake.g)+.55*plate-.37*split;
   k*=.54+.46*smoothstep(.04,1.57,vSite.y);
   diffuseColor.rgb*=mix(vec3(.96,.94,.92),vec3(1.03,1.10,1.08),plate);
  }
 }else if(id==9){
  k=1.+powder+(fine.g-.5)*.09+(rough.g-.5)*.137;
 }else if(id==11){
  k=.94+powder+pow(abs(dot(reflect(eye,norm),keyLight)),22.)*.42;
 }else if(id==12){
  k=1.+powder*2.11+(rough.g-.5)*.195;
 }else if(id==14){
  vec4 w=texture2D(grains,uvw*vec2(.045,.41));
  k=.84+.38*(w.g-.5);
  added=mix(vec3(.035,.175,.16),mistColor,.23+.18*w.g);
  shine=.63*(1.-abs(eye.y)*.65);
 }else if(id==${finish.quay}){
  vec2 p=vec2(vn.z>vn.x?vSite.x:vSite.z,vSite.y);
  float damp=1.-smoothstep(.05,.73,vSite.y-canalLevel+.23*(fine.g-.5)+.18*rough.b);
  k=tilework(p,vec2(.73,.305),.011,.5,.24)+powder*1.83+(fine.b-.5)*.115;
  k*=1.-damp*.43;
  diffuseColor.rgb*=mix(vec3(1.),vec3(.64,.79,.56),damp);
 }else if(id==${finish.granite}){
  k=1.+powder*2.72+.105*(fine.g-.5)+.08*(rough.b-.5);
 }else if(id==20){
  added=vec3(1.8,1.05,.38);
  shine=warm*.97;
 }else if(id==17){
  vec2 p=(vPane-.5)*vec2(1.54,1.)+vec2(.23,0.);
  float a=atan(p.x,p.y),r=length(p);
  float rotor=.32+.17*sin(3.*a+r*6.)+.08*pow(sin(a*14.),8.);
  k=mix(rotor+.16*seam(r*22.,.17),.92,smoothstep(.387,.409,r));
  k+=.18*(1.-smoothstep(.061,.080,r));
  k-=.46*step(.43,p.x)*(1.-step(.025,abs(p.y+.22)));
 }else if(id==19){
  float edge=min(min(vPane.x,1.-vPane.x),min(vPane.y,1.-vPane.y));
  k=(tilework(uvw,vec2(2.6,2.1),.014,0.,.069)+.225*(fine.g-.5)+.098*(rough.g-.5)+powder)*(.6+.4*smoothstep(0.,.059,edge));
 }else if(id==18){
  vec3 sw=texture2D(grains,(uvw+.07*rough.gb)*vec2(.64,.43)).rgb;
  k=.97+powder*2.+(sw.g-.47)*.7+(sw.b-.5)*.23;
  k*=.59+.41*smoothstep(.35,1.16,vSite.y);
  diffuseColor.rgb*=mix(vec3(.79,1.,.55),vec3(1.09,1.,.96),smoothstep(.3,.74,sw.g));
 }else if(id==15){
  k=tilework(uvw,vec2(.38,.14),.005,.5,.12)+powder*1.27;
 }
 vec2 av=(vSite.xz-contactArea.xy)/contactArea.z;
 float contact=texture2D(ambientMap,vec2(av.x,1.-av.y)).r;
 float occlusion=1.-(1.-contact)*.76*smoothstep(-1.3,-.25,vSite.y)*(1.-smoothstep(0.,2.35,vSite.y));
 diffuseColor.rgb=mix(diffuseColor.rgb*k,(id==3||id==23)?vec3(.29,.39,.43):vec3(.816,.832,.815)*diffuse,modelStudy);
 diffuseColor.rgb*=occlusion;
`;
