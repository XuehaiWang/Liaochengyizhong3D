// 北院与车棚面层，独立网格和批量实例共用 north.js 的片段。
registerFinish('groveWood',[0x99513c,0xb6714c,0x99553e,0xb47556],northWood,{details:true});
registerFinish('redBay',[0xda4338,0xb7352b],northBrick,{details:true});
registerFinish('shelterSteel',[0x65757a,0xb0b7b7,0x48595e,0x829597],northMetal,{details:true});
registerFinish('linkFrame',[0xeae7dc,0x647371,0xacb7a9,0xb18173],northSill,{details:true});
registerFinish('stepSlab',[0xc5bfaa,0xb2ac9c,0xbdb9ad],northStone,{details:true});
registerFinish('bayConcrete',[0x918980],`
  float water=texture2D(grains,uvw*vec2(.52,.077)).g-.5;
  float dirty=smoothstep(.09,.37,water+powder+(fine.g-.5)*.38);
  float band=vn.y>.5?max(exp(-abs(vSite.z-36.22)*1.26),exp(-abs(vSite.z-45.21)*2.3)):
    1.-smoothstep(.19,1.12,vSite.y+water*.48);
  vec2 slab=vn.y>.5?vec2(1.7,1.54):vec2(1.7,.61);
  k=tilework(uvw-vec2(86.4,36.1),slab,.005,0.,.125)*(.93+1.56*powder+.31*water-.13*dirty);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.086,.079,.052),min(.69,band*(.46+.5*dirty)));
`,{details:true});
registerFinish('footing',[0xaca897,0xa05445,0xb97666],gardenFooting,{details:true});
