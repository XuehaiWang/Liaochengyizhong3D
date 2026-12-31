// 西门花草。
function plantGateBeds(spread){
 for(let i=0;i<15;i++){
  let z=6.02+i*.56;
  spread(-48.97,z,.69,.56,14,.39,.34)
 }
 const gateSeed=motifSeed(106);
 for(let j=0;j<8;j++)spread(-48.6,-13.1+j*.54,.493,.51,10,.05,.18,gateSeed);
}
