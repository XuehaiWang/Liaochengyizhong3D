// 踩踏形成偏亮的连续通行带，檐口落水和伸缩缝两旁积尘。只作用于东庭新铺装。
const colonnadePaving=`
 bool across=vSite.y<.12;
 vec2 q=across?vSite.xz-vec2(21.15,84.3):vSite.zx-vec2(85.805,49.18);
 vec4 marks=texture2D(grains,q*vec2(.033,.216));
 float footfall=1.-smoothstep(.19,1.19,abs(q.y+.46*(marks.g-.45)));
 float worn=max(footfall,smoothstep(.0,.87,1.-abs(vSite.x-49.17))*.65);
 float bank=abs(q.y)-(across?2.24:3.69);
 float damp=1.-smoothstep(.05,.47,abs(bank)+.18*(fine.g-.44));
 float stain=1.-smoothstep(.06,.37,abs(q.x-6.85)+.24*(rough.g-.51));
 float salt=clamp(.28+marks.g*.61+fine.g*.36+powder,0.,1.);
 vec2 pitch=across?vec2(.758,.472):vec2(.703,.623);
 k=tilework(q,pitch,.006,.5,.184)*(.91+powder*1.7+.27*(rough.b-.5)+.26*(fine.g-.5));
 k+=.114*worn*salt-.12*damp-.12*(across?0.:stain)*salt;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.109,.108,.069),.40*damp*salt);
 shine=.084*worn*(.6+.4*marks.g)*pow(1.-abs(eye.y),3.);
 added=mix(mistColor,vec3(.52,.54,.49),.45);
`;
const colonnadeDrip=`
 float run=texture2D(grains,uvw*vec2(.92,.051)).g;
 float foot=1.-smoothstep(.32,1.36,vSite.y+.36*(rough.g-.5));
 float drip=smoothstep(.24,.66,run+.2*fine.g)*smoothstep(2.56,3.64,vSite.y);
 float flakes=smoothstep(.65,.80,fine.b*.52+run*.37+rough.g*.21);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.221,.199,.144),.29*drip+(.24+.29*run)*foot+.19*flakes);
 k=.985+powder*1.91+.17*(fine.g-.45)+.16*(run-.5);
`;
const shelterGlazing=`
 vec2 q=vSite.xz-vec2(45.03,92.655);
 float scale=1.-smoothstep(.007,.043,fwidth(q.x));
 float dust=texture2D(grains,q*vec2(1.28,.089)).g;
 float ribs=pow(.5+.5*cos(q.x*195.),4.)*scale;
 float buildup=max(seam(q.x/1.0375,.027),1.-smoothstep(.05,.44,q.y+.11*dust));
 k=.92+.14*ribs+.17*(dust-.5)-.22*buildup+.4*powder;
 added=mix(mistColor,skyTint,.34);
 shine=(norm.y<0.?.16:.32)*(.59+.44*dust);
`;

registerFinish('courtStone',[0xbabab0],colonnadePaving,{details:true});
registerFinish('courtPlaster',[0xd8d6c9],colonnadeDrip,{details:true});
registerFinish('courtPanel',[0x8db7b7,0x93bfc1,0x87b5b8],shelterGlazing,{details:true});
