// 运河西岸树下的低草。根颈和步道留空，与校园的花带共用简化几何。
function plantBankGrass(blades){
 const bankPick=motifSeed(2157);
 for(const [x,z] of bankTrees){
  for(let j=0;j<54;j++){
   const a=tau*bankPick(),radius=.34+.42*bankPick(),h=.1+.16*bankPick();
   const t=radius*Math.sin(a)*1.6;
   blades.push([x+radius*Math.cos(a)-.32*t,-.004,z+t,h,a,[0x557239,0x628832,0x3c6b32][j%3]])
  }
 }
}
