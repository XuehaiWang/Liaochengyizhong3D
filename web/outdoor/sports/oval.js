/* 东西向田径场，球场按可辨认的成对篮架与分界线排布。
   场地尺寸、道数和场线为视觉估计。 */
const [fx,fz]=pitchCenter,straight=48,inner=35.4,laneWidth=1.058,laneCount=8;
function oval(r){
 const pts=[];
 for(let k=0;k<2;k++)for(let j=0;j<=80;j++){
  const a=(j/80-.5+k)*pi;
  pts.push([fx+straight*(1-2*k)+Math.cos(a)*r,fz+r*Math.sin(a)])
 }
 return pts
}
