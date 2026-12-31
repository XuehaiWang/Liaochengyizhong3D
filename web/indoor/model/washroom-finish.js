// 筑梦楼盥洗区。墙砖已有实体勾缝，地面的方砖纹理不能再叠到墙面、台盆和皂液器上。
function washroomFinish(part,key){
 if(key==='tile'&&part!=='basin')return `
  float foot=smoothstep(.0,.36,p.y);
  diffuseColor.rgb*=.78+.22*foot;
  if(p.x<.91&&p.z>1.12&&p.z<5.98){
   // 台面沿墙、龙头底圈和陶瓷翻边的接触阴影，间距与 _vanity 一致。
   float offset=mod(p.z-1.15,1.2)-.60;
   vec2 edge=abs(vec2(p.x-.613,offset))-vec2(.161,.265);
   float rim=1.-smoothstep(.045,.077,length(max(edge,vec2(0.))));
   float tap=1.-smoothstep(.045,.095,length(vec2(p.x-.343,offset)));
   float seam=1.-smoothstep(.0,.11,abs(p.x-.246));
   if(p.y>.834&&p.y<.840)diffuseColor.rgb*=1.-.28*rim-.29*tap-.21*seam;
   if(p.y<.75)diffuseColor.rgb*=.92-.20*smoothstep(.64,.75,p.y);
   if(p.x<.154)diffuseColor.rgb*=.82+.18*smoothstep(.0,.17,abs(p.y-2.21));
  }
 `;
 if(key==='tile')return `
  vec2 q=vec2(p.x-.613,p.z);
  float drain=1.-smoothstep(.035,.085,length(q));
  float shade=1.-smoothstep(.01,.095,length(q-vec2(-.074,.008)));
  diffuseColor.rgb*=1.-.27*drain-.095*shade;
 `;
 if(part==='basin')return `
  vec3 ray=reflect(-normalize(washEye),normalize(cross(dFdx(p),dFdy(p))));
  float band=1.-smoothstep(.0,.18,abs(ray.y-.16));
  float strip=1.-smoothstep(.0,.13,abs(abs(ray.z)-.56));
  vec3 finish=mix(vec3(.29,.32,.35),vec3(1.12,1.18,1.22),smoothstep(-.38,.35,ray.y));
  diffuseColor.rgb*=mix(finish*(.90+.9*band+.58*strip),vec3(1.),study);
 `;
 // 镜中按 5 × 8 米开间近似投影对面隔板、墙裙和灯带。只绘制模糊轮廓，
 // 不复制场景，也不启动额外相机。投影距离与 facilities.py 的 _stalls 同步。
 const male=part==='men';
 return `
  if(p.x>.251&&n.x>.98){
   vec3 ray=normalize(washEye)*vec3(1.,-1.,-1.);
   float tx=(4.84-p.x)/max(.001,ray.x);
   float tz=(ray.z>0.?7.79-p.z:p.z-.14)/max(.001,abs(ray.z));
   vec3 wall=p+min(tx,tz)*ray;
   vec3 tint=${male?'vec3(.195,.327,.311)':'vec3(.412,.256,.220)'};
   vec3 shade=mix(vec3(.32,.39,.40),vec3(.69,.74,.72),smoothstep(-.6,2.82,wall.y));
   shade=mix(shade,tint,.43*(1.-smoothstep(.015,.16,abs(wall.y-.76))));
   float distanceToDoor=(2.99-p.x)/max(.001,ray.x);
   vec2 door=p.zy+distanceToDoor*ray.zy;
   float ends=smoothstep(-.09,.09,min(door.x-${male?'3.78':'1.22'},7.62-door.x));
   float surface=ends*smoothstep(.05,.23,door.y)*(1.-smoothstep(1.88,2.05,door.y));
   // 同一条反射光线跨过镜框时，隔断、门扇上沿和门缝仍保持连续。
   float leaf=mod(door.x-1.22,1.28)-.64;
   float shadow=1.-smoothstep(.0,.092,abs(abs(leaf)-.447));
   float trim=1.-smoothstep(.0,.069,abs(door.y-1.79));
   float rail=1.-smoothstep(.0,.055,abs(door.y-1.96));
   float lock=1.-smoothstep(.025,.128,length(door-vec2(door.x-leaf+.36,1.04)));
   vec3 screen=tint*(.84+.17*clamp(door.y*.55,0.,1.)-.27*shadow-.27*lock);
   screen+=vec3(.091,.12,.12)*trim*(1.-smoothstep(.32,.48,abs(leaf)));
   shade=mix(shade,mix(screen,vec3(.26,.33,.33),rail),surface);
   float ceiling=(3.39-p.y)/max(.001,ray.y);
   vec2 lamp=p.xz+ceiling*ray.xz;
   float dz=min(abs(lamp.y-2.1),abs(lamp.y-5.9));
   float glow=(1.-smoothstep(.03,.25,dz))*(1.-smoothstep(.50,.86,abs(lamp.x-2.5)));
   shade+=vec3(.32,.28,.20)*glow;
   float edge=min(.553-abs(mod(p.z-1.15,1.2)-.6),.556-abs(p.y-1.616));
   shade*=.84+.16*smoothstep(.0,.038,edge);
   shade=mix(shade,vec3(.55,.66,.69),.18+.23*pow(1.-clamp(ray.x,0.,1.),3.));
   diffuseColor.rgb=mix(shade,diffuseColor.rgb,study);
  }
 `
}
