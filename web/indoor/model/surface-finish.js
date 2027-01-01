// 教学楼表面着色。
function indoorSurfaceFinish(key,part){
 if(key==='floor'&&(part==='upperHall'||part==='entryHall'))return `
   float lane=abs(p.z-9.65);
   float ambient=1.-smoothstep(.48,1.64,lane);
   float pools=1.-smoothstep(.28,2.54,abs(mod(p.x-.5,5.)-2.5));
   diffuseColor.rgb*=.53+.22*ambient+.165*pools*ambient;
   diffuseColor.rgb*=1.-.17*grout(uv/.61,.95);
   diffuseColor.rgb*=1.-.12*(1.-smoothstep(.0,.16,abs(lane-1.29)));`;
 return {
  floor:`diffuseColor.rgb*=1.-.20*grout(uv/.60,1.13);
    diffuseColor.rgb*=.8+.2*smoothstep(0.,.64,min(min(p.x,10.-p.x),min(p.z,8.-p.z)));
    diffuseColor.rgb+=.105*smoothstep(4.5,8.,p.z);`,
  terrazzo:`diffuseColor.rgb*=1.-.24*grout(uv/.65,1.05);
   diffuseColor.rgb+=.034*noise;
   float occlusion=texture2D(hallContact,p.xz/hallSize).r;
   diffuseColor.rgb*=1.-.42*occlusion;`,
  ceramic:`diffuseColor.rgb*=1.-.27*grout(uv/vec2(.6,.36),1.16);
   diffuseColor.rgb*=.70+.30*smoothstep(.0,.67,min(p.y,abs(3.66-p.y)));`,
  porcelain:`// 矮墙面和压顶的竖缝对齐，釉面上保留浅亮带和管座的接触阴影。
   float seam=grout(vec2(p.x/.6,.5),1.16);
   vec3 sight=normalize(vViewPosition)*mat3(viewMatrix);
   float gleam=1.-smoothstep(.01,.08,abs(sight.y+.17*abs(sight.z)-.53));
   diffuseColor.rgb*=.87+.12*smoothstep(.0,.36,p.y)+.09*gleam;
   diffuseColor.rgb*=1.-.39*seam;
   if(n.y>.9){
     float bay=48.75/7., span=bay-.784;
     float u=clamp(mod(p.x-12.7,bay)-.392,0.,span);
     float d=length(vec2(u-floor(u*4./span+.5)*span*.25,p.z-14.18));
     diffuseColor.rgb*=1.-.28*(1.-smoothstep(.045,.102,d));
   }`,
  ceiling:`diffuseColor.rgb*=.965-.085*grout(uv/.67,.83);`,
  tile:`diffuseColor.rgb*=1.-.32*grout(uv/vec2(.32,.28),1.33);`,
  mosaic:`diffuseColor.rgb*=1.-.19*grout(uv/vec2(.054,.094),.91);`,
  wood:`// 门扇沿局部 Z 展开。远看时淡出细纹，避免沿走廊移动时出现明暗条带。
   float grain=p.z+.009*sin(12.*p.z+3.7*p.y)+.002*sin(42.*p.z-9.*p.y);
   float fine=1.-smoothstep(.0008,.005,fwidth(grain));
   float broad=1.-smoothstep(.004,.021,fwidth(grain));
   float tone=.958+broad*(.049*sin(107.*grain)+.026*sin(65.*grain+1.8*p.y));
   tone+=fine*(.032*sin(637.*grain)+.021*sin(933.*grain+7.*p.y));
   // 门锁背板与玻璃压条靠近木面时的接触阴影，尺寸与 classroom_door 同步。
   vec2 plate=abs(p.zy-vec2(1.226,.976))-vec2(.039,.0795);
   vec2 bead=abs(p.zy-vec2(.745,1.7315))-vec2(.433,.3395);
   float hardware=1.-smoothstep(.0,.024,length(max(plate,vec2(0.))));
   float surround=1.-smoothstep(.0,.021,length(max(bead,vec2(0.))));
   float wear=1.-smoothstep(.02,.23,p.y);
   diffuseColor.rgb*=tone*(1.-.19*hardware-.12*surround-.16*wear);`,
  glass:`diffuseColor.rgb=mix(vec3(.22,.34,.37),vec3(.085,.16,.18),smoothstep(.8,2.98,p.y));`,
  plaster:`diffuseColor.rgb*=.84+.16*smoothstep(.0,.59,min(p.y,abs(3.57-p.y)));`
 }[key]||''
}
