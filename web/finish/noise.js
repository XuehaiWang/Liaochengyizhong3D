// 无缝噪声图集与共享参数。
function motifSeed(n){
 let s=n|0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}
}
// RGBA 依次为细砂、层叠云纹、斑驳色差和草叶纹。用周期噪声消除接缝。
function makeNoiseAtlas(){
 const size=512,R=motifSeed(362),a=new Uint8Array(size*size*4),big=new Float32Array(size*size);
 for(let n=4;n<=256;n*=2){
  const src=Float32Array.from({length:n*n},R);
  const wt=Math.pow(.57,Math.log2(n/4))*.438;
  for(let j=0;j<size;j++){
   let y=j*n/size|0,t=j*n/size-y;t=t*t*(3-2*t);
   let i0=y*n,i1=(y+1)%n*n;
   for(let i=0;i<size;i++){
    let x=i*n/size|0,u=i*n/size-x;u=u*u*(3-2*u);
    const X=(x+1)%n,val=mix(mix(src[i0+x],src[i0+X],u),mix(src[i1+x],src[i1+X],u),t);
    let k=i+j*size;
    big[k]+=val*wt;
    if(n===32)a[k*4+2]=val*255
   }
  }
 }
 for(let k=0;k<big.length;k++){
  const o=k*4;
  a[o]=R()*255;a[o+1]=clamp((big[k]-.5)*1.58+.51,0,1)*255;
  a[o+3]=R()*165+46
 }
 for(let i=0;i<59000;i++){
  let x=R()*size|0,y=R()*size|0,dx=R()-.5,l=2+R()*7,n=R()*245;
  for(let j=0;j<l;j++)a[4*((x+Math.round(dx*j)+size)%size+((y+j)%size)*size)+3]=n
 }
 const m=new T.DataTexture(a,size,size);m.generateMipmaps=true;m.minFilter=T.LinearMipmapLinearFilter;m.magFilter=T.LinearFilter;
 m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());m.needsUpdate=true;
 return m
}
const noiseAtlas=makeNoiseAtlas();
const styleUniforms={
 grains:{value:noiseAtlas},ambientMap:{value:null},contactArea:{value:v(0,0,1)},warm:{value:0},keyLight:{value:v(-.6,.7,.45).normalize()},
 mistColor:{value:new T.Color(0xd8e4ed)},modelStudy:{value:0},skyTint:{value:new T.Color(0x4383bc)}
};
