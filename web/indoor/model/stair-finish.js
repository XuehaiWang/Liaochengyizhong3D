// 筑梦楼梯间。局部坐标与 facilities.py 中的双跑楼梯一致，两侧楼梯共用一套材质。
const stairFinish=`
  float across=abs(p.x-5.);
  float edge=abs(across-1.3);
  float run=p.x<5.?p.z-1.70:5.70-p.z;
  float grain=(p.z>1.65&&p.z<5.75)||(across>2.32&&p.z>=5.75&&p.z<7.71)?p.x:p.z;
  grain+=.006*sin(13.*p.y+2.*p.x+2.*p.z);
  float fine=1.-smoothstep(.001,.009,fwidth(grain));
  float detail=1.-smoothstep(.018,.14,fwidth(run));
  vec3 railNormal=normalize(cross(dFdx(ageP),dFdy(ageP)));
  vec3 railRay=reflect(normalize(ageP-cameraPosition),railNormal);
  float scuff=texture2D(grains,ageP.xz*vec2(.93,.58)+ageP.y*.037).g-.5;
  float boot=texture2D(grains,ageP.xz*vec2(.41,1.63)).r-.5;
  if(diffuseColor.b>diffuseColor.r*1.16 && diffuseColor.r>.3){
    // 拉丝不锈钢管上的窗带和廊顶高光随视角移动。
    float skylight=smoothstep(-.24,.45,railRay.y);
    float slit=1.-smoothstep(.0,.24,abs(railRay.y-.26+.05*noise));
    float brush=fine*(.034*sin(grain*511.)+.021*sin(grain*911.));
    diffuseColor.rgb*=mix(vec3(.47,.44,.39),vec3(1.08,1.15,1.21),skylight)+brush;
    diffuseColor.rgb+=vec3(.63,.66,.69)*slit*(.93+.24*scuff);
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
