// 四处室外近景。底座返潮、风雨面褪色、管卡锈斑分别取样，避免把所有表面染成同一种灰。
const northWood=`
 vec2 r=vSite.xz-vec2(-25.1,28.4);
 float radius=length(r),arc=atan(r.y,r.x)*5.64;
 bool pavilion=distance(vSite.xz,vec2(-16.65,38.6))<2.97;
 vec2 q=vec2(uvw.x,vSite.y);
 if(vSite.y>3.012&&!pavilion)q=vec2(vn.y>.65?arc:vSite.y,radius);
 else if(vSite.y>2.8&&!pavilion)q=vec2(vn.y>.65?radius:vSite.y,arc);
 else if(vSite.y<1.19&&radius>5.85&&!pavilion)q=vec2(vn.y>.65?radius:vSite.y,arc);
 if(pavilion&&vn.y>.65)q=vSite.xz;
 float b=texture2D(grains,q*vec2(2.34,.216)).g-.5;
 float knot=texture2D(grains,q*vec2(11.,.29)+vec2(b*.19,0.)).g-.5;
 float fibres=sin(q.x*490.+b*12.+knot*5.)*(1.-smoothstep(.003,.019,length(fwidth(q))));
 float topcoat=smoothstep(-.19,.31,b+.35*rough.g+.49*knot+.46*(fine.g-.6));
 float exposed=.15+.44*max(0.,norm.y)+.25*step(3.,vSite.y);
 float rot=1.-smoothstep(.49,.96,vSite.y+.27*b);
 vec3 old=mix(diffuseColor.rgb*vec3(.67,.72,.77),vec3(.36,.241,.146),.36*topcoat);
 old=mix(old,vec3(.29,.224,.167),exposed*(.29+.49*topcoat));
 diffuseColor.rgb=old*mix(vec3(1.),vec3(.39,.54,.39),rot);
 k=.95+.18*powder+.43*b+.25*knot+.103*fibres-.13*seam(q.x*14.+b*.11,.015);
`;
const northBrick=`
 float y=vSite.y;
 vec2 q=uvw;
 float bay=abs(fract((vSite.x-104.31)/2.688+.5)-.5)*2.688;
 float below=mod(1.866-y,3.55);
 float stain=texture2D(grains,q*vec2(.79,.043)+.007*fine.gb).g;
 float r=smoothstep(.365,.72,stain+.37*(fine.g-.51));
 float drip=exp(-below*1.64)*(1.-smoothstep(.26,.58,bay));
 float eave=exp(-max(0.,11.32-y)*1.72);
 float foot=1.-smoothstep(.15,1.24,y+.83*(fine.g-.53)+.43*(rough.g-.5));
 float salt=smoothstep(.643,.823,fine.g+.18*rough.g+.19*powder);
 float paint=texture2D(grains,q*.146).g;
 vec3 plaster=mix(diffuseColor.rgb,vec3(.533,.244,.157),.082+.14*paint+.07*salt);
 plaster=mix(plaster,vec3(.316,.211,.142),salt*(.49*foot+.24*drip));
 plaster*=vec3(.85,.82,.87)*(1.-(.2+.44*r)*drip-(.18+.25*r)*eave-.08*r);
 diffuseColor.rgb=plaster*mix(vec3(1.),vec3(.42,.49,.44),foot);
 k=1.+powder*1.51+.28*(paint-.53)+.11*(rough.g-.45)-.155*seam(y/3.55,.003);
`;
const northMetal=`
 float dust=texture2D(grains,uvw*vec2(.68,.064)).g;
 float ankle=1.-smoothstep(.15,.54,vSite.y+.28*(fine.g-.5));
 float loss=smoothstep(.67,.83,.48*dust+.51*fine.g+.125*fine.r+.078*ankle);
 float seamRust=exp(-abs(vSite.y-2.48)*14.)+.55*exp(-abs(vSite.y-.36)*16.);
 diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.73,.72,.66),vec3(.235,.093,.036),loss*(.41+.34*ankle+.16*seamRust));
 k=(.93+.31*(fine.g-.47)+.22*(dust-.5)+powder*1.46)*(1.-.41*ankle);
`;
const northSill=`
 float y=vSite.y;
 float along=texture2D(grains,vec2(vSite.x*.41,y*.025)).g;
 float rain=smoothstep(.42,.702,along+.36*(fine.g-.5));
 float drips=exp(-abs(6.14-y)*3.5)+exp(-abs(10.41-y)*5.8)+exp(-abs(15.91-y)*3.2);
 float joint=seam((vSite.x+6.65)/1.07857,.009);
 float bottom=1.-smoothstep(4.98,5.52,y);
 k=1.+.69*powder+.16*(fine.g-.5)-.13*rain-.13*joint-.38*drips*rain-.17*bottom;
 diffuseColor.rgb*=vec3(.94,.952,.92);
`;
const gardenFooting=`
 float damp=1.-smoothstep(.24,.47,vSite.y+.31*(fine.g-.52)+.26*(rough.g-.55));
 float stain=smoothstep(.17,.31,.41*(rough.g-.5)+fine.g-.5+powder*.49);
 k=.976+.25*(rough.g-.5)+powder*2.6+.29*(fine.g-.53)-.32*damp-.12*stain;
 diffuseColor.rgb*=mix(vec3(1.),vec3(.57,.62,.36),damp*(.33+stain*.66));
`;
const northStone=`
 float border=min(min(vPane.x,1.-vPane.x),min(vPane.y,1.-vPane.y));
 float wet=1.-smoothstep(.006,.18,border+.13*(fine.g-.5));
 float moss=smoothstep(.51,.7,fine.g+.42*(rough.g-.5))*wet;
 k=.86+.29*(fine.g-.5)+powder*2.1-.32*wet;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.07,.097,.036),moss*.65);
`;

// 与运动区复用顶点色网格的噪声、微法线和白模切换，构件按自身的受雨方式分组。
const northCoating=`
 if(weatherKind==1)base*=1.+grain*.16+grit*.082;
 else if(weatherKind==2)base*=1.+.122*grain+.08*grit;
 else if(weatherKind==3)base*=.91+.29*grain+.17*grit-.39*(1.-smoothstep(.05,.199,p.y+.044*grain));
 else if(weatherKind==4){
   base*=.9+.32*grain+.25*grit+.25*cloud;
   base=mix(base,vec3(.129,.093,.047),.42*smoothstep(.16,.39,grain+.48*cloud+.12*grit));
 }else if(weatherKind==5)base*=.83+.36*grain+.211*grit;
 else if(weatherKind==6){
   float dull=texture2D(grains,q*vec2(.47,.068)).g;
   base*=.84+.22*grain+.175*cloud+.18*grit+.26*(dull-.42);
   base*=.53+.47*smoothstep(.29,1.03,p.y+.19*grain);
   base+=vec3(.067,.052,.031)*smoothstep(.61,.74,dull+.29*grain);
 }else{${exteriorSteel}}
`;
function northMaterial(name){
 const flowers=name.startsWith('Petals'),tile=['PavilionTiles','PavilionRidge','GlobeStone'].includes(name);
 const paint=name==='SchoolName',pot=name==='Pot',wood=name.endsWith('Timber');
 const shell=name==='ScreenHousing';
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:flowers?.91:shell?.49:paint?.43:tile?.85:.66,
  metalness:tile||flowers||wood||pot?0:shell?.38:.24,side:flowers||paint?T.DoubleSide:T.FrontSide});
 if(name==='GardenRock'){
  mat.roughness=.97;mat.metalness=.013;
  return exteriorFinish('north-rock',mat,`
   float ledge=texture2D(grains,vec2(p.x*.27+p.z*.21,1.71*p.y+.23*grain+.48*cloud)).g-.5;
   float bed=texture2D(grains,vec2((p.x+p.z)*.21,p.y*1.36)).g;
   float moss=smoothstep(.06,.43,grain+.42*cloud+.19*grit-.13*n.y+.36*(1.-smoothstep(.29,.92,p.y)));
   base*=.89+.24*ledge+.41*grain+.49*grit+.46*cloud+.2*(bed-.5);
   base*=.81+.22*smoothstep(-.54,.41,n.y+grain*.64);
   base=mix(base,base*vec3(.46,.751,.29),moss);
   base+=vec3(.073,.066,.049)*smoothstep(.67,.94,bed+.25*grit)*max(0.,n.y);
  `,'.39')
 }
 if(paint)mat.emissive.setHex(0x4f0502);
 // 七种常规表面共用程序，用 uniform 切换，不按部件重复编译。
 const kind=flowers?1:paint?2:pot?3:tile?4:wood?5:shell?6:0;
 return exteriorFinish('north',mat,northCoating,'(weatherKind==1||weatherKind==2?.014:weatherKind==4?.21:.078)',kind)
}
