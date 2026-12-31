// 运河是斜向的折线带，外接矩形还覆盖了部分校园。逐个三角形裁到当前
// 视锥内，连只有一条边入镜、或近处三角形完全包住视口的情况也要保留。
const waterFrustum=new T.Frustum(),waterMatrix=new T.Matrix4();
const clipA=Array.from({length:10},()=>v()),clipB=clipA.map(()=>v());
function clipWater(a,view){
 const geometry=a.surface.geometry,points=geometry.attributes.position,index=geometry.index;
 let size=0;
 for(let i=0,n=index?index.count:points.count;i<n;i+=3){
  let src=clipA,dst=clipB,count=3;
  for(let j=0;j<3;j++)src[j].fromBufferAttribute(points,index?index.getX(i+j):i+j);
  for(const plane of view.planes){
   let out=0,last=src[count-1],d0=plane.distanceToPoint(last)+.0001;
   for(let j=0;j<count;j++){
    const next=src[j],d1=plane.distanceToPoint(next)+.0001;
    if((d0<0)!==(d1<0))dst[out++].lerpVectors(last,next,d0/(d0-d1));
    if(d1>=0)dst[out++].copy(next);
    d0=d1;last=next
   }
   count=out;if(!count)break;
   const t=src;src=dst;dst=t
  }
  for(let j=0;j<count;j++){
   if(!a.clipped[size])a.clipped[size]=v();
   a.clipped[size++].copy(src[j])
  }
 }
 a.count=size;
 return size>0
}
