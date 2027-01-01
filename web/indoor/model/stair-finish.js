// 筑梦楼梯间。局部坐标与 facilities.py 中的双跑楼梯一致，两侧楼梯共用一套材质。
const stairFinish=`
  float across=abs(p.x-5.);
  float edge=abs(across-1.3);
  float run=p.x<5.?p.z-1.70:5.70-p.z;
  // 楼层平台横向，梯段纵向。将木纹坐标转回扶手的坡度，避免侧面纹路斜切木条。
  bool slope=p.z>1.65&&p.z<5.75;
  bool alongZ=slope||(across>2.32&&p.z>=5.75&&p.z<7.71);
  float u=alongZ?p.z:p.x;
  float v=mix(p.y-(slope?run*(1.86/4.11):0.),alongZ?p.x:p.z,n.y);
  float grain=v+.003*sin(9.*u+17.*v)+.0013*sin(24.*u+39.*v);
  float fine=1.-smoothstep(.001,.009,fwidth(grain));
  float detail=1.-smoothstep(.018,.14,fwidth(run));
  vec3 railNormal=normalize(cross(dFdx(ageP),dFdy(ageP)));
  vec3 railRay=reflect(normalize(ageP-cameraPosition),railNormal);
  float scuff=texture2D(grains,ageP.xz*vec2(.93,.58)+ageP.y*.037).g-.5;
  float boot=texture2D(grains,ageP.xz*vec2(.41,1.63)).r-.5;
  if(diffuseColor.r>diffuseColor.g*1.95 && diffuseColor.g>.09){
    float lines=sin(435.*grain+1.86*sin(96.*grain))+sin(843.*grain+.7*sin(6.*u));
    float sheen=pow(max(0.,railRay.y),6.);
    diffuseColor.rgb*=.98+.071*sin(159.*grain)+fine*.073*lines+.11*scuff;
    diffuseColor.rgb+=vec3(.089,.069,.046)*sheen;
  }else if(diffuseColor.b>diffuseColor.r*2.){
    // 蓝绿色漆管留一条窄亮边，底座附近略暗。
    float rim=1.-smoothstep(.0,.27,abs(railRay.y-.37));
    diffuseColor.rgb*=.93+.12*scuff;
    diffuseColor.rgb+=vec3(.042,.081,.091)*rim;
  }else if(diffuseColor.g>.29){
    float shade=1.;
    if(run>0.&&run<4.&&edge<1.16){
      // 每跑十二级。在踏板内缘与立板底部加接触阴影，避免平直斜板也出现条纹。
      float root=n.y>.97?1./3.-mod(run,1./3.):n.z>.97?mod(p.y,.155):1.;
      shade-=detail*.32*(1.-smoothstep(.0,.09,root));
      shade*=.79+.21*smoothstep(.0,.18,abs(edge-1.095));
      float tread=mod(run,1./3.);
      float track=1.-smoothstep(.055,.34,abs(edge-.397+scuff*.206));
      float polish=track*(1.-smoothstep(.025,.236,tread+.09*boot));
      float fleck=smoothstep(.195,.38,.55*boot+scuff+.24*noise);
      shade*=1.+detail*(.14*polish-.11*fleck-.105*max(boot,0.));
      diffuseColor.rgb+=vec3(.089,.082,.067)*polish*n.y*(.55+.6*boot);
      diffuseColor.rgb*=1.-detail*.13*(1.-n.y)*(1.-smoothstep(.0,.061,root));
    }else if(p.z>5.70&&n.y>.97){
      float dist=min(abs(p.z-7.72),abs(across-2.395));
      shade=.69+.31*smoothstep(.0,.33,dist);
    }
    diffuseColor.rgb*=shade*(.87+.19*smoothstep(2.,7.5,p.z));
  }
`;
