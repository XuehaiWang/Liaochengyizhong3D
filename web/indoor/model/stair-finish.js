// 筑梦楼梯间。局部坐标与 facilities.py 中的双跑楼梯一致，两侧楼梯共用一套材质。
const stairFinish=`
  float across=abs(p.x-5.);
  float edge=abs(across-1.3);
  float run=p.x<5.?p.z-1.70:5.70-p.z;
  float grain=(p.z>1.65&&p.z<5.75)||(across>2.32&&p.z>=5.75&&p.z<7.71)?p.x:p.z;
  grain+=.006*sin(13.*p.y+2.*p.x+2.*p.z);
  float fine=1.-smoothstep(.001,.009,fwidth(grain));
  float detail=1.-smoothstep(.018,.14,fwidth(run));
  if(diffuseColor.r>.17 && diffuseColor.r>2.6*diffuseColor.g){
    // 木扶手。顶部较亮，远处渐隐细纹。
    diffuseColor.rgb*=.76+.40*n.y+fine*(.053*sin(grain*311.)+.032*sin(grain*554.));
    diffuseColor.rgb+=vec3(.049,.035,.023)*smoothstep(.82,.99,n.y);
  }else if(diffuseColor.g>.29){
    float shade=1.;
    if(run>0.&&run<4.&&edge<1.16){
      // 每跑十二级。在踏板内缘与立板底部加接触阴影，避免平直斜板也出现条纹。
      float root=n.y>.97?1./3.-mod(run,1./3.):n.z>.97?mod(p.y,.155):1.;
      shade-=detail*.32*(1.-smoothstep(.0,.09,root));
      shade*=.79+.21*smoothstep(.0,.18,abs(edge-1.095));
    }else if(p.z>5.70&&n.y>.97){
      float dist=min(abs(p.z-7.72),abs(across-2.395));
      shade=.69+.31*smoothstep(.0,.33,dist);
    }
    diffuseColor.rgb*=shade*(.87+.19*smoothstep(2.,7.5,p.z));
  }
`;
