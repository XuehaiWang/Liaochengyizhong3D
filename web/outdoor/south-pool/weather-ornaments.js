// 天鹅石雕、睡莲和绿篱。
const poolOrnamentsWeather={
 Swan:`
   float dirt=smoothstep(.62,.93,cloud*.52+grain*.44+(.95-p.y)+.18*(1.-n.y));
   base*=.936+.099*cloud+.126*grain+.159*grit-.13*dustPatch;
   base=mix(base,base*vec3(.69,.66,.59),dirt*.58);
   base*=.66+.34*smoothstep(.505,.72,p.y);
   float baseDirt=1.-smoothstep(.56,.874,p.y+.102*cloud+.073*grain);
   float streak=smoothstep(.46,.78,runOff+.44*cloud+.24*grain);
   float pitting=smoothstep(.22,.54,.61*grain+.49*grit+.29*cloud);
   base*=.877+.16*grain-.285*pitting-.35*streak*(.55+baseDirt);
   base*=mix(vec3(1.),vec3(.36,.408,.215),baseDirt*(.35+.52*streak+.11*grit));
   base*=mix(vec3(.52,.471,.367),vec3(1.),smoothstep(-.59,.3,n.y+.31*grain));
   float speck=smoothstep(.202,.327,.51*grain+.39*cloud+.28*grit+.16*streak);
   base*=mix(vec3(1.),vec3(.43,.365,.254),speck*(.58+.33*baseDirt));`,
 Lily:`
   base*=.91+.22*cloud+.25*grain+.27*grit;
   base=mix(base,vec3(.446,.328,.054),smoothstep(.23,.58,grain+.42*cloud));`,
 Topiary:`base*=.93+.39*cloud+.56*grain+.705*grit;`
};
