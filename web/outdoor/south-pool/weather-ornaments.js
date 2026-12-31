// 天鹅石雕、睡莲和绿篱。
const poolOrnamentsWeather={
 Swan:`
   float dirt=smoothstep(.62,.93,cloud*.52+grain*.44+(.95-p.y)+.18*(1.-n.y));
   base*=.936+.099*cloud+.126*grain+.159*grit-.13*dustPatch;
   base=mix(base,base*vec3(.69,.66,.59),dirt*.58);
   base*=.66+.34*smoothstep(.505,.72,p.y);
   base*=1.-.16*smoothstep(.58,.93,runOff+cloud*.29)*(1.-smoothstep(.68,.85,p.y));`,
 Lily:`
   base*=.91+.22*cloud+.25*grain+.27*grit;
   base=mix(base,vec3(.446,.328,.054),smoothstep(.23,.58,grain+.42*cloud));`,
 Topiary:`base*=.93+.39*cloud+.56*grain+.705*grit;`
};
