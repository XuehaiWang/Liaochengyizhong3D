// 只给外露的砖、灰泥、漆柱和瓦件加风化。校名、牌面、校徽、玻璃和室内物件沿用原材质。
function westGateExposure(name){
 if(['brick','slip','pointing','plaster','kerb'].includes(name))return 'GATE_MASONRY';
 if(name==='limewash')return 'GATE_EAVES';
 if(['lacquer','oxblood','cedar'].includes(name))return 'GATE_TIMBER';
 if(['jade','mossGlaze','ridgeGlaze','drip','bottle'].includes(name))return 'GATE_TILE';
}

// 仅切换材质参数，共享同一组顶点色、贴图及光照代码。
const gateWearKinds=['GATE_MASONRY','GATE_EAVES','GATE_TIMBER','GATE_TILE'];
const westGateWeather=`
 #ifdef GATE_EXPOSED
  vec3 axis=abs(normalize(gateAxis));
  vec2 wall=axis.y>.72?gateP.xz:vec2(axis.x>axis.z?gateP.z:gateP.x,gateP.y);
  vec2 runUV=vec2(gateP.x+gateP.z,gateP.y);
  float field=texture2D(grains,wall*.164).g-.5;
  vec3 fleck=texture2D(grains,wall*1.26+.028*field).rgb-.5;
  float roughPatch=fleck.g+.32*fleck.b+.18*fleck.r;
  float track=texture2D(grains,runUV*vec2(.92,.068)+.01*field).g;
  float drip=smoothstep(.49,.82,track+.37*field+.19*roughPatch);
  float foot=1.-smoothstep(.07,.88,gateP.y+.36*field+.19*roughPatch);
  float lip=smoothstep(1.76,2.41,gateP.y+.32*field);
  float salts=smoothstep(.31,.59,roughPatch+.53*field+.22*drip);
  if(gateWear==1){
   // 檐下积灰、窗台冲刷、近地返潮。校名中段有意留出较干净的砖面。
   float below=1.-smoothstep(.50,.91,gateP.y);
   float trails=drip*(.13+.58*lip+.44*below)*(1.-axis.y);
   vec3 patina=vec3(.94,.934,.896)*(.99+.115*field+.071*roughPatch-.14*lip);
   patina*=mix(vec3(1.),vec3(.48,.414,.321),trails);
   patina*=mix(vec3(1.),vec3(.35,.409,.275),foot*(.79+.21*drip));
   diffuseColor.rgb*=patina;
   diffuseColor.rgb+=vec3(.096,.087,.063)*salts*(.72*foot+.44*lip);
   roughnessFactor=mix(roughnessFactor,.94,clamp(foot+trails,.0,1.));
  }
  if(gateWear==2){
   float dirt=.24+.55*drip+.23*salts+.17*field;
   diffuseColor.rgb*=mix(vec3(1.),vec3(.46,.421,.336),dirt);
   roughnessFactor=max(.8,roughnessFactor);
  }
  if(gateWear==3){
   float fade=smoothstep(.16,.69,field+.36*roughPatch+.38*track);
   float loss=smoothstep(.34,.47,field+.63*roughPatch+.23*foot+.155*drip);
   float chip=smoothstep(.45,.515,field+.71*roughPatch+.23*foot+.155*drip);
   diffuseColor.rgb*=.9+.18*field+.1*roughPatch-.34*foot-.21*drip;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.39,.125,.066),fade*.46);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.102,.044,.022),loss*.82);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.26,.161,.084)*(.87+.59*roughPatch),chip*.84);
   roughnessFactor=mix(roughnessFactor,.89,max(loss,.53*fade));
  }
  if(gateWear==4){
   float tarnish=smoothstep(.095,.51,field+.46*roughPatch+.13*drip);
   float scale=smoothstep(.34,.57,field+.46*roughPatch+.26*fleck.b)*axis.y;
   diffuseColor.rgb*=.91+.12*field+.112*roughPatch-.21*drip;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.065,.075,.026),.66*tarnish);
   diffuseColor.rgb+=vec3(.138,.117,.071)*scale;
   roughnessFactor=mix(roughnessFactor,.84,max(scale,tarnish*.63));
  }
 #endif`;
