// 跑道边栏。
function buildTrackFence(outer){
 // B 05:09 可见蓝色跑道与篮球场之间的绿色矮栏。栏高、网格和分段待核。
 // 仅使用跑道外沿与西列绿面之间的红色窄带，三排中线原有的通行口保持开放。
 approx(()=>{
  const edge=fx+straight+outer+.036,paintEdge=hoops.x-hoops.dx-7.5;
  const x=(edge+paintEdge)/2,end=hoops.z+hoops.depth/2-1.7;
  const positions=[],uv=[],indices=[];
  const rail=0x315949,cap=0x547763;
  const low=.223,high=1.36;
  let start=hoops.z-hoops.depth/2+1.18;
  function segment(a,b){
   const n=Math.ceil((b-a)/2.94),span=(b-a)/n;
   forbid(x,(a+b)/2,.22,b-a+.22,false,high+.063);
   for(const y of [low,high])box(x,y,(a+b)/2,.052,.055,b-a,rail);
   for(let i=0;i<=n;i++){
    const t=a+i*span;
    box(x,.093,t,.22,.060,.22,0x566353);
    box(x,.751,t,.085,1.284,.085,rail);
    box(x,.174,t,.117,.109,.117,cap);
    box(x,1.405,t,.101,.036,.101,cap);
    if(!i)continue;
    const j=positions.length/3,first=t-span+.041,last=t-.041;
    positions.push(x,low,first,x,high,first,x,low,last,x,high,last);
    const cells=Math.round((last-first)/.063);
    uv.push(0,0,0,1,cells,0,cells,1);
    indices.push(j,j+1,j+2,j+1,j+3,j+2)
   }
  }
  for(const t of [hoops.z-hoops.dz,hoops.z,hoops.z+hoops.dz]){
   segment(start,t-1.24);start=t+1.24
  }
  segment(start,end);
  sportsCourtMesh('track-side-fence',positions,uv,indices,rail,1,12)
 });
}
