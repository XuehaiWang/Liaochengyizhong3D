// 教室窗户采光。
function indoorWindowLight(desks){
 return `
 // 窗前的间接光和窗框投影。局部坐标里，教室外窗总在 z=8 一侧。
 float distanceToWindow=clamp(7.84-p.z,0.,7.84);
 float projectedX=p.x-mix(.62,1.11,dusk)*distanceToWindow;
 float projectedY=p.y+mix(.93,.36,dusk)*distanceToWindow;
 float dx=abs(mod(projectedX,3.3333)-1.6667);
 float sash=1.-smoothstep(1.08,1.23,dx);
 float mullion=smoothstep(.0,.085,abs(dx-.622));
 float litArea=smoothstep(.0,.1,projectedX)*(1.-smoothstep(9.9,10.,projectedX));
 float direct=litArea*sash*(.4+.6*mullion)*smoothstep(.89,1.12,projectedY)*(1.-smoothstep(2.96,3.11,projectedY));
 diffuseColor.rgb*=.82+.32*exp(-distanceToWindow*.39);
 // 桌椅和书本保留墨色，窗边直射光随表面朝向和反照率变化。
 ${desks?`diffuseColor.rgb*=(1.+mix(vec3(.44,.345,.215),vec3(.83,.42,.18),dusk)*direct*indoor*(.38+.62*n.y));`:
 `diffuseColor.rgb+=mix(vec3(.40,.30,.16),vec3(.52,.21,.064),dusk)*direct*indoor;`}
 diffuseColor.rgb*=.80+.20*smoothstep(.0,.8,p.y+.26);
`;
}
