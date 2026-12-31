// 田径场照明。
function buildTrackLights(){
 fence([[-88,148],[-9,148]],1.05);fence([[10,148],[72,148]],1.05);
 for(let x of [-71,-42,-18,21,49,69]){
  let z=146.68;
  cyl(x,4.6,z,.122,9,white);forbid(x,z,.244,.244);
  box(x,9.1,z,1.56,.6,.22,slate);
  for(let j of [-.5,0,.5])box(x+j,9.1,z+.15,.4,.39,.13,paper)
 }
}
