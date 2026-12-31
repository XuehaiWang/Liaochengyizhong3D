// 保持反射贴图的像素密度，只绘制水面可能采样的区域。水平、垂直各留出
// 最大波纹偏移量和两个像素，覆盖线性过滤及轮廓边缘。
const cropMatrix=new T.Matrix4(),waterPoint=v();
function cropReflection(a,m,target){
 const {width:W,height:H}=target;
 let l=1,r=-1,b=1,t=-1;
 for(let i=0;i<a.count;i++){
  const p=waterPoint.copy(a.clipped[i]).applyMatrix4(a.shine.projection.value);
  l=Math.min(l,p.x);r=Math.max(r,p.x);b=Math.min(b,p.y);t=Math.max(t,p.y)
 }
 const dx=Math.ceil(.0035*W)+2,dy=Math.ceil(.011*H)+2;
 const x=Math.max(0,Math.floor((l+1)*W*.5)-dx),y=Math.max(0,Math.floor((b+1)*H*.5)-dy);
 const w=Math.min(W,Math.ceil((r+1)*W*.5)+dx)-x,h=Math.min(H,Math.ceil((t+1)*H*.5)+dy)-y;
 if(!(w>0&&h>0))return false;
 target.viewport.set(x,y,w,h);
 target.scissor.copy(target.viewport);target.scissorTest=true;
 // 只缩小反射相机的水平和垂直范围，原投影仍用来寻址，近裁剪面保持不动。
 cropMatrix.set(W/w,0,0,(W-w-2*x)/w,0,H/h,0,(H-h-2*y)/h,0,0,1,0,0,0,0,1);
 m.projectionMatrix.premultiply(cropMatrix);
 m.projectionMatrixInverse.copy(m.projectionMatrix).invert();
 return true
}
