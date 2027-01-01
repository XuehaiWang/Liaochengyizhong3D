// 西门外街道。
const street=[[-49,-70],[-58,-34],[-62,0],[-69,30],[-90,64],[-106,109],[-122,153],[-146,210]];
chain(street,10,.08,-.033,road,false,false);
// 西门与沿河路交叉口有黄色网格，边界与格距按路宽示意。
chain([...street.slice(0,2),[-61.32,-5.76]],.16,.018,.012,paper,false,false);
chain([[-63.34,5.76],...street.slice(3)],.16,.018,.012,paper,false,false);
{
 const a=5.65,grid=(x,z)=>[-62+x-z*.17,z],yellow=0xe7b34a;
 chain([grid(-a,-a),grid(a,-a),grid(a,a),grid(-a,a)],.17,.018,.057,yellow,true,false);
 for(const s of [-1,1])for(let i=-4;i<=4;i++){
  const d=i*2*a/5,x=Math.max(-a,d-a),X=Math.min(a,d+a);
  strip(...grid(x,s*(x-d)),...grid(X,s*(X-d)),.105,.014,.055,yellow,false)
 }
}
