// 校园长椅。
function bench(x,z,a=0){
 // 靠背与坐面沿实际朝向阻挡，沿河斜放的长椅也留出两端通道。
 const [ax,az]=at(x,z,a,-.88,0),[bx,bz]=at(x,z,a,.88,0);
 addBarrier(ax,az,bx,bz,.622,.535);
 addBarrier(...at(x,z,a,-.96,-.285),...at(x,z,a,.96,-.285),.385,.995);
 const b=local(x,z,a);
 for(let i=-2;i<=2;i++)b(0,.49,i*.124,2,.09,.106,0x975936);
 for(let j of [-1,1]){b(.78*j,.28,0,.13,.49,.55,white);b(.78*j,.72,-.275,.08,.49,.07,slate)}
 b(0,.88,-.285,2,.23,.065,0x955433)
}
