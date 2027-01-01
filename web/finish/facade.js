// 建筑立面、门窗与屋顶。短玻璃色构件仍保留底漆。
registerFinish('stone',[cladding],`
  k=tilework(uvw,vec2(.87,.637),.009,0.,.065)+powder+(fine.g-.52)*.08;
`);
registerFinish('mosaic',[faceTile],`
  k=tilework(uvw,vec2(.076,.22),.0035,0.,.09)+powder;
`);
registerFinish('glass',[glass,0x718b8e,0x8fa1a4,0x768e92,0x81999b,0x72868a,0x98afb0,0x98b3b4,0x8ba6ab,0x9dbabc,0x9db5b3,0x607d7a,0x526f72,0x6d8380,0x475e68,0x495c5e],`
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
`,{glazing:true,when:(c,w,h)=>h>.3});
registerFinish('roof',[0x6799b2,0x508db3,0x5890b2,0x6595ac,0x39688b,0x75aeb0,0xb9cbc9],`
  k=.93+.08*sin(uvw.x*29.)*(1.-smoothstep(.04,.17,fwidth(uvw.x)))-.32*seam(uvw.x/1.08,.013)+powder;
`);
registerFinish('stucco',[0xa64b40,0xeee5d6,0xf0f0ec,0xe04d40,white],`
  k=1.+powder+(fine.g-.5)*.09+(rough.g-.5)*.137;
`,{when:(c,w,h,d)=>c!==white||w>3&&d>3});
registerFinish('metal',[0x647478,0x657579,slate,0x456866,0x364b52,tile],`
  k=.94+powder+pow(abs(dot(reflect(eye,norm),keyLight)),22.)*.42;
`);
registerFinish('wall',[0x798495],`
  k=tilework(uvw,vec2(.38,.14),.005,.5,.12)+powder*1.27;
`);
registerFinish('fan',[0xe6e2d5],`
  vec2 p=(vPane-.5)*vec2(1.54,1.)+vec2(.23,0.);
  float a=atan(p.x,p.y),r=length(p);
  float rotor=.32+.17*sin(3.*a+r*6.)+.08*pow(sin(a*14.),8.);
  k=mix(rotor+.16*seam(r*22.,.17),.92,smoothstep(.387,.409,r));
  k+=.18*(1.-smoothstep(.061,.080,r));
  k-=.46*step(.43,p.x)*(1.-step(.025,abs(p.y+.22)));
`);
registerFinish('roofDeck',[0xd5ccb8,0x828486,0x979794,roof,0x837e72],`
  float edge=min(min(vPane.x,1.-vPane.x),min(vPane.y,1.-vPane.y));
  k=(tilework(uvw,vec2(2.6,2.1),.014,0.,.069)+.225*(fine.g-.5)+.098*(rough.g-.5)+powder)*(.6+.4*smoothstep(0.,.059,edge));
`);
registerFinish('lamp',[0xfff4df],`
  added=vec3(1.8,1.05,.38);
  shine=warm*.97;
`);
