// 粉化和擦痕按整栋楼的位置采样，窗台、桌面和墙脚的磨损高度随楼层复位。
function schoolAge(key,part){
 const ceiling=`
   vec2 board=uv/vec2(.60,.60);
   float gap=grout(board,1.34);
   diffuseColor.rgb*=(.94-.23*gap-.12*patchy+.065*gravel);
   diffuseColor.rgb*=1.-.09*grout(board+.016,.81);`;
 const facade=`
   float runoff=texture2D(grains,wearUV*vec2(.72,.044)+macroAge*.008).g;
   float drip=smoothstep(.47,.78,runoff+.24*macroAge+.09*gravel);
   float course=mod(p.y+.01,3.82);
   float origin=max(1.-smoothstep(.0,.88,abs(course-.84)),smoothstep(2.32,3.62,course));
   float rising=1.-smoothstep(.12,1.43,ageP.y+.48*macroAge+.12*gravel);
   float crust=grout(uv/vec2(.60,.36),1.4)*smoothstep(.1,.62,patchy);
   diffuseColor.rgb*=.968+.145*macroAge+.099*gravel-.16*patchy-.15*crust;
   diffuseColor.rgb*=mix(vec3(1.),vec3(.54,.46,.36),drip*(.22+.61*origin));
   diffuseColor.rgb*=mix(vec3(1.),vec3(.48,.54,.39),rising*(.59+.41*patchy));`;
 const pavement=`
   float worn=smoothstep(.32,.79,texture2D(grains,wearUV*vec2(.034,.23)).g+.16*gravel);
   float chips=texture2D(grains,wearUV*.413).r-.5;
   diffuseColor.rgb*=.93+.14*macroAge+.27*chips+.08*worn-.10*patchy;`;
 const material={
  slate:`
   float wipe=texture2D(grains,wearUV*vec2(.187,1.19)+gravel*.02).g;
   diffuseColor.rgb*=.77+.26*macroAge;
   diffuseColor.rgb+=vec3(.108,.114,.103)*smoothstep(.41,.78,wipe+.26*gravel)*(.15+patchy);
   diffuseColor.rgb+=vec3(.085)*smoothstep(.0,.11,1.3-p.y)*(.54+gravel);`,
  ceramic:facade,mosaic:facade,ceiling,
  floor:pavement,terrazzo:pavement,
  plaster:`
   if(n.y>.8 && p.y>3.4){${ceiling}}else{
    float collar=smoothstep(2.62,3.59,p.y)+1.-smoothstep(1.02,1.46,p.y);
    float smudge=smoothstep(.25,.55,macroAge+.28*gravel+.13*collar);
    diffuseColor.rgb*=.958+.103*macroAge+.063*gravel-.083*collar;
    diffuseColor.rgb*=mix(vec3(1.),vec3(.78,.717,.63),smudge*.76);
   }`,
  dado:`
   float bench=1.-smoothstep(.0,.061,abs(p.y-.758-.112*macroAge-.021*gravel));
   float foot=1.-smoothstep(.13,.43,p.y+.072*gravel);
   float scrape=texture2D(grains,wearUV*vec2(.31,3.8)).b;
   float rub=1.26*macroAge+.81*gravel+.21*scrape+.18*bench+.17*foot;
   float bare=smoothstep(.55,.62,rub)+.53*bench*smoothstep(.74,.97,scrape+1.54*macroAge);
   diffuseColor.rgb*=.91+.24*macroAge+.12*gravel-.17*foot-.14*patchy;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.634,.585,.506),min(1.,bare));
   diffuseColor.rgb*=1.-.19*smoothstep(.48,.55,rub)*(1.-smoothstep(.55,.62,rub));
   // 鞋跟的短擦痕与书包擦过的宽带分开采样，给露底漆边沿留暗边。
   float heel=texture2D(grains,wearUV*vec2(.74,5.3)+.012*gravel).g;
   float streak=smoothstep(.52,.71,heel+.16*gravel+.17*macroAge);
   float bag=1.-smoothstep(.04,.26,abs(p.y-.843+.1*macroAge));
   diffuseColor.rgb*=1.-streak*(.32*foot+.19*bag);
   diffuseColor.rgb*=mix(vec3(1.),vec3(.56,.48,.38),foot*patchy*.49);`,
  wood:`
   diffuseColor.rgb*=.948+.17*macroAge+.09*gravel;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.38,.219,.103),
    smoothstep(.4,.55,gravel+macroAge*.6+.21*wear+.12*hardware)*.59);`,
  glass:`
   vec3 facing=normalize(cross(dFdx(ageP),dFdy(ageP)));
   vec3 look=normalize(ageP-cameraPosition);
   vec3 reflected=reflect(look,facing);
   float angle=pow(1.-clamp(abs(dot(facing,look)),0.,1.),3.);
   float crown=texture2D(grains,reflected.xy*.61+reflected.zy*.44+ageP.xy*.008).g;
   float sky=smoothstep(-.04,.24,reflected.y+.27*(crown-.49));
   vec3 tint=mix(vec3(.055,.116,.10)*(.66+.64*crown),vec3(.27,.412,.495),sky);
   // 外面看以镜面天光为主。进入楼内时逐渐看清室外，保留窗边倒影。
   float edge=smoothstep(2.33,2.55,p.y);
   float paneTone=texture2D(grains,floor(vec2(uv.x*.29,ageP.y*.255))*.319).b;
   tint*=.72+.37*paneTone+.061*edge;
   diffuseColor.rgb=mix(diffuseColor.rgb,tint,.65+.32*angle);
   diffuseColor.rgb*=.949+.09*macroAge+.05*gravel;
   diffuseColor.a+=indoor*(.20*angle+.08*patchy+.051)-(1.-indoor)*(.093+.032*paneTone);`,
  matte:part==='desks'?`
   float top=1.-smoothstep(.0,.015,abs(p.y-.7655));
   float hairline=texture2D(grains,wearUV*vec2(.31,4.7)).g;
   float score=smoothstep(.71,.88,hairline+.12*gravel+.2*macroAge);
   float foot=1.-smoothstep(.0,.22,p.y);
   diffuseColor.rgb*=.94+.11*macroAge+.083*gravel-.26*foot;
   diffuseColor.rgb*=1.-top*(.23*score+.064*patchy);
   diffuseColor.rgb+=vec3(.039,.035,.029)*top*n.y*(1.-abs(normalize(vViewPosition).z));
   diffuseColor.rgb*=1.-.23*(1.-smoothstep(.49,.731,p.y))*(1.-n.y);`:''
 }[key];
 if(!material)return '';
 return `
   vec2 wearUV=n.y>.7?ageP.xz:vec2(n.x>n.z?ageP.z:ageP.x,ageP.y);
   // 用墙的法向坐标错开两侧磨损，避免走廊左右出现镜像污痕。
   wearUV+=n.y>.7?ageP.y*vec2(.13,.39):(n.x>n.z?ageP.x:ageP.z)*vec2(.57,.26);
   float macroAge=texture2D(grains,wearUV*.106).g-.5;
   vec3 aggregate=texture2D(grains,wearUV*.73+macroAge*.016).rgb-.5;
   float gravel=aggregate.g+.41*aggregate.b+.21*aggregate.r;
   float patchy=smoothstep(.02,.38,macroAge+.38*gravel);
   ${material}`
}
