// 体育馆墙面、封檐、玻璃和室外塑胶。旧化不叠到五环、门把或其他建筑。
const gymUniforms={gymImage:{value:null},gymFacing:{value:v()},gymProjection:{value:new T.Matrix4()}};
const gymDeclarations=`
 uniform sampler2D gymImage;
 uniform vec3 gymFacing;
 uniform mat4 gymProjection;
`;
const gymWallFinish=`
 float y=vSite.y;
 vec4 rain=texture2D(grains,uvw*vec2(.293,.027));
 float run=smoothstep(.46,.764,rain.g+.13*(fine.b-.5)+.099*powder);
 float drip=exp(-max(0.,20.55-y)*.76);
 float below=step(y,14.7)*exp(-max(0.,14.7-y)*1.48)+step(y,11.41)*exp(-max(0.,11.41-y)*1.32);
 float mud=1.-smoothstep(.03,1.13,y+.58*(fine.g-.5)+1.07*(rough.g-.5));
 float scale=smoothstep(.248,.339,(fine.g-.5)+.51*(rain.g-.5)+powder);
 float tile=mix(1.,tilework(uvw,vec2(.248,.081),.002,0.,.058),
   .63*(1.-smoothstep(.018,.071,length(fwidth(uvw)))));
 k=tile+.23*(rough.g-.5)+.21*(fine.g-.5)+powder;
 k*=1.-.175*drip-.138*below-run*(.097+.36*drip+.24*below)-.21*mud;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.264,.255,.176),.44*mud+.19*scale);
`;
const gymPaneFinish=`
 vec3 r=reflect(eye,norm);
 float angle=pow(1.-min(1.,abs(dot(norm,eye))),3.);
 float border=min(min(vPane.x,1.-vPane.x),min(vPane.y,1.-vPane.y));
 vec2 view=vec2(r.x+r.z,r.y)*.56+uvw*.009+vec2(.0004,.012)*(rough.g-.5);
 vec4 leaves=texture2D(grains,view);
 float tree=(leaves.g-.5)*.41+(leaves.b-.5)*.131;
 float sky=smoothstep(.085,.22,r.y+.71*tree);
 float horizon=smoothstep(-.165,.08,r.y+tree*.38);
 vec3 tone=mix(vec3(.086,.098,.086),vec3(.038,.109,.077)+.12*tree,horizon);
 tone=mix(tone,mix(mistColor,skyTint,smoothstep(.0,.79,r.y))*.83,sky);
 float glint=pow(max(dot(r,keyLight),0.),108.);
 float grime=.15+smoothstep(.45,.74,texture2D(grains,uvw*vec2(.23,.019)).g);
 float sill=(1.-smoothstep(.012,.113,border))*grime;
 float angleTint=.13+.32*angle+.25*sky;
 added=mix(diffuseColor.rgb*vec3(.38,.48,.47),tone,angleTint)+glint*.8;
 added*=.92-.41*sill+.32*(rough.g-.5)+powder;
 added+=vec3(.008,.022,.014)*(1.-sky);
 float weight=max(0.,dot(norm,gymFacing));
 if(weight>.001){
  vec4 point=gymProjection*vec4(vSite,1.);
  vec2 uv=point.xy/point.w*.5+.5;
  vec2 ripple=(fine.gb-.5)*.0022;
  vec4 mirror=texture2D(gymImage,clamp(uv+ripple,vec2(.001),vec2(.999)));
  float reflection=(.39+.28*angle)*weight*(1.-.46*sill)*mirror.a;
  added=mix(added,mirror.rgb*vec3(.71,.89,.79),reflection);
 }
 shine=.9;
`;
const gymEaveFinish=`
 float sheet=vn.x>vn.z?vSite.z:vSite.x;
 float streaks=texture2D(grains,vec2(sheet*.51,vSite.y*.076)).g;
 k=1.+powder+.29*(rough.g-.5)+.32*(streaks-.5)-.21*seam(sheet/.82,.012);
 k*=.68+.32*smoothstep(20.49,20.86,vSite.y);
`;
const gymClothFinish=`
 float s=uvw.x;
 float fold=sin(s*23.+4.*fine.g)+.6*cos(s*53.+1.97*fine.b);
 k=.92+.072*fold*(1.-smoothstep(.042,.14,fwidth(s)))+.28*(rough.g-.5)+powder;
 diffuseColor.rgb+=vec3(.046,.018,.012)*smoothstep(.45,.76,fine.g+.23*rough.g);
`;
const courtFinish=()=>`
 vec4 rubber=texture2D(grains,uvw*.562);
 float aggregate=(rubber.r-.5)*.4+(rubber.b-.5)*.18+powder*1.6;
 float wear=0.,margin=0.;
 if(abs(vSite.z-${hoops.z})<${hoops.depth/2}){
  vec2 d=abs(vSite.xz-vec2(${hoops.x},${hoops.z}));
  float u=abs(d.x-${hoops.dx}),v=abs(d.y-${hoops.dz}*floor(d.y/${hoops.dz}+.5));
  float ring=length(vec2(u,v-${hoopHardware.baseline-hoopHardware.rim}));
  float traffic=min(ring*.69,length(vec2(u,v-${hoopHardware.baseline-5.62})));
  wear=(1.-smoothstep(.09,2.26,traffic+1.32*(rough.g-.5)+.67*(rubber.g-.5)));
  margin=smoothstep(6.98,8.26,u)+smoothstep(13.41,15.14,v);
 }
 float scuff=smoothstep(.53,.815,rubber.g+.44*(fine.g-.5)+aggregate*.31);
 float bloom=clamp(.114+.23*(rough.g-.5)+wear*(.23+.46*scuff)+.126*scuff,0.,.64);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.406,.352,.268),bloom);
 k=.966+aggregate+.39*(fine.g-.5)+.27*(rough.g-.5)-.074*margin-.18*scuff;
 added=mistColor*.64;
 shine=.07*pow(1.-abs(eye.y),6.)*(.66+rough.g*.68);
`;

registerFinish('gymTile',[0xe7dfd2,0xc69181,0xb2a798],gymWallFinish,{details:true});
registerFinish('gymPane',[0x538077,0x48716d,0x59807c],gymPaneFinish,{details:true,glazing:true});
registerFinish('gymEave',[0x329e99],gymEaveFinish);
registerFinish('gymBanner',[0xa53338],gymClothFinish,{details:true});
registerFinish('court',[0x81a591,0xb58271,0xd9cebe],courtFinish,{details:true});
registerFinish('track',[0x497e9b,0xbd705b],`
  k=1.+powder*2.11+(rough.g-.5)*.195;
`);
