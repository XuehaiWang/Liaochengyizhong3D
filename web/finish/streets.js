// 按车行方向做集料、纵向磨亮、补缝与路缘积尘，交叉口不让车辙横切另一条路。
const streetFinish=`
 vec2 p=vSite.xz;
 bool elite=p.x>5.1&&abs(p.y-131.)<4.201;
 bool avenue=abs(p.x)<5.101&&p.y>5.&&p.y<126.8;
 vec2 axis=elite?vec2(p.y-131.,p.x):p;
 vec4 grit=texture2D(grains,p*.394+.041*fine.gb);
 vec4 streak=texture2D(grains,axis*vec2(.392,.037));
 float bloom=rough.g-.5,grain=grit.g-.5;
 float gritLayer=(grit.r-.5)*.41+(grit.b-.5)*.15;
 float wheel=abs(abs(axis.x+.21*bloom+.05*grain)-(elite?2.03:2.41))-.82;
 float pass=1.-smoothstep(.03,.49,abs(wheel)+.32*(streak.g-.5));
 float edge=(elite?4.2:5.1)-abs(axis.x);
 float dust=1.-smoothstep(.08,.65,edge+.21*grain+.33*bloom);
 float roadMask=elite?1.-smoothstep(79.,84.,p.x):(avenue?1.:0.);
 // 旧面层的短裂纹只出现在局部渗水带，远景衰减。
 float vein=abs(texture2D(grains,p*.081+fine.gb*.019).g-.48);
 float fracture=(1.-smoothstep(.002,.013+fwidth(vein),vein))*
    smoothstep(.56,.73,rough.b+.18*grain)*(1.-smoothstep(.008,.054,length(fwidth(p))));
 float seal=1.-smoothstep(.0,.027,abs(abs(axis.x)-3.38+.148*grain+.32*bloom));
 k=.956+powder*2.2+gritLayer+.35*(fine.g-.5)+.46*bloom+.093*grain-.34*fracture;
 k+=roadMask*(.22*(streak.g-.5)-.148*pass-.23*seal*smoothstep(.39,.68,rough.g));
 float patchwork=smoothstep(.645,.716,rough.g+grain*.12);
 k*=1.-.158*patchwork;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.243,.202,.145),roadMask*dust*(.45+grain));
 added=mix(vec3(.42,.43,.38),mistColor,.43);
 shine=(.061+.057*pass*roadMask)*pow(1.-abs(eye.y),5.)*(.73+rough.g*.44);
`;
const roadPaintFinish=`
 vec4 chips=texture2D(grains,uvw*.912);
 float edge=min(min(vPane.x,1.-vPane.x),min(vPane.y,1.-vPane.y));
 float wear=smoothstep(.625,.794,chips.g+.19*(chips.b-.5)+.36*(rough.g-.5)+.17*(fine.r-.5)+
     .23*(1.-smoothstep(.0,.12,edge)));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.132,.128,.12),wear*.91);
 k=.94+powder*2.27+.23*(chips.r-.5)+.38*(fine.g-.5);
`;
const curbFinish=`
 float mud=1.-smoothstep(.01,.137,vSite.y+.047*(fine.g-.5));
 k=.99+powder*2.1+.39*(fine.g-.5)+.22*(rough.g-.5)-.27*mud;
 k*=1.-.16*smoothstep(.58,.76,fine.b+.21*rough.g);
`;

// 坡道的 UV 由车道断面给出。压暗挡墙底脚和过梁下方，车辙沿两条车道转弯。
const garageFinish=()=>`
 float grain=texture2D(grains,uvw*.46).r-.5;
 float edge=abs(vPane.x);
 float joint=seam((vSite.z-${westGarage.start.toFixed(2)})/3.,.002);
 k=.98+powder*2.1+.28*grain+.24*(rough.g-.5)-.16*joint;
 if(vn.y>.68){
  float drift=texture2D(grains,vec2(vPane.x*.45,vSite.z*.038)).g-.5;
  float width=${westGarage.half.toFixed(3)};
  float wheel=abs(abs(edge-width*.5)-.76+.11*drift);
  k-=.142*(1.-smoothstep(.06,.36,wheel))+.22*smoothstep(width-.45,width,edge);
  k+=.12*drift;
 }else{
  float streak=texture2D(grains,vec2(vSite.z*.41,vSite.y*.034)).g;
  k-=.22*(1.-smoothstep(.16,.62,vPane.y+.21*grain));
  k-=.20*smoothstep(.46,.76,streak+.16*grain)*smoothstep(.02,.58,vSite.y);
 }
 k*=1.-.38*smoothstep(-2.,2.,vSite.z-${westGarage.lintel.toFixed(2)});
`;

registerFinish('asphalt',[road],streetFinish,{details:true});
registerFinish('garageConcrete',[0xaaa89f,0xc7c5b8],garageFinish,{details:true});
registerFinish('roadPaint',[0xe6b448,0xece6d7],roadPaintFinish,{details:true});
registerFinish('curb',[0xbab4a6,0xa69f93],curbFinish,{details:true});
