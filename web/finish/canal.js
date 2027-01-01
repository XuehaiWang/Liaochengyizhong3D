// 运河水面、驳岸与桥石。
registerFinish('river',[0x98bebb],`
  vec4 w=texture2D(grains,uvw*vec2(.045,.41));
  k=.84+.38*(w.g-.5);
  added=mix(vec3(.035,.175,.16),mistColor,.23+.18*w.g);
  shine=.63*(1.-abs(eye.y)*.65);
`);
registerFinish('quay',[0x968e82],`
  vec2 p=vec2(vn.z>vn.x?vSite.x:vSite.z,vSite.y);
  float damp=1.-smoothstep(.05,.73,vSite.y-canalLevel+.23*(fine.g-.5)+.18*rough.b);
  k=tilework(p,vec2(.73,.305),.011,.5,.24)+powder*1.83+(fine.b-.5)*.115;
  k*=1.-damp*.43;
  diffuseColor.rgb*=mix(vec3(1.),vec3(.64,.79,.56),damp);
`,{details:true});
registerFinish('granite',[0xc2b9a8,0xaca495,0xd6cdbb],`
  k=1.+powder*2.72+.105*(fine.g-.5)+.08*(rough.b-.5);
`,{details:true});
