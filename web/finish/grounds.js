// 地面、草场和树木。共用同一着色片段的材质也共用分支。
const grassGrain=`
  k=1.+(fine.a-.5)*.86+(rough.g-.5)*.38+(fine.b-.5)*.2+powder*2.;
  diffuseColor.rgb*=mix(vec3(.78,.91,.58),vec3(1.26,1.05,1.23),fine.g);
`;
const timberGrain=()=>`
  vec4 b=texture2D(grains,uvw*vec2(1.,.113));
  k=1.+(b.g-.5)*.38+(b.b-.5)*.26+powder*2.;
  if(id==${finish.bark}){
   vec2 barkUV=vec2(vSite.x+.73*vSite.z,vSite.y);
   vec4 flake=texture2D(grains,barkUV*vec2(.34,.213)+.071*fine.gb);
   float plate=smoothstep(.53,.56,flake.g+.055*b.b);
   float split=smoothstep(.57,.7,texture2D(grains,barkUV*vec2(1.21,.14)+.02*flake.gb).g);
   k*=.66+.29*smoothstep(.35,.39,flake.g)+.55*plate-.37*split;
   k*=.54+.46*smoothstep(.04,1.57,vSite.y);
   diffuseColor.rgb*=mix(vec3(.96,.94,.92),vec3(1.03,1.10,1.08),plate);
  }
`;
registerFinish('paving',[0xe6e7e1,0xdadfd8,0xc7aaa0,0xe0c4a6,0xd2cec3,0xe3ddce,0xe9dfce,0xb7ada1,stone],`
  k=tilework(uvw,vec2(.72,.366),.009,.5,.18)+powder*1.4+(rough.g-.5)*.18;
`,{when:(c,w,h)=>c!==stone||w>1.9&&h<.38});
registerFinish('lawn',[grass,0x9eb397,0x9fb095,0x8a9481,0x95aa82],grassGrain);
registerFinish('turf',[0x679443,0x4d7b3b],grassGrain);
registerFinish('timber',[0x99503d,0xbf7354,0xa2332f,0xad5c46,0x794126],timberGrain);
registerFinish('bark',[0x999f91,0x857a67,0x998d7b],timberGrain);
registerFinish('rock',[0x535d5a,0x85857d,0x737c77],`
  vec3 sw=texture2D(grains,(uvw+.07*rough.gb)*vec2(.64,.43)).rgb;
  k=.97+powder*2.+(sw.g-.47)*.7+(sw.b-.5)*.23;
  k*=.59+.41*smoothstep(.35,1.16,vSite.y);
  diffuseColor.rgb*=mix(vec3(.79,1.,.55),vec3(1.09,1.,.96),smoothstep(.3,.74,sw.g));
`);
