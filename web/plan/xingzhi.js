// 行知楼屋顶、东折廊与树列。
// 航拍 04:15，连廊从追梦楼北墙向北，折向东后接行知楼蓝顶西端。
// 南北段沿用原有轴线，转角尺寸按屋面相对位置估算。按边界顺序给出轮廓。
const eastLink={
 west:13.81,east:19.19,north:37.48,turn:41.48,south:sitePlan.chase[2],
 endWest:26.05,endEast:30.05,soffit:4.64,deck:15.65
};
function eastLinkOutline(){
 const {west,east,north,turn,south,endWest,endEast}=eastLink;
 const [x,,,z]=sitePlan.xWing;
 return [[west,south],[west,north],[endWest,north],[endWest,sitePlan.xFront[3]],
  [x,sitePlan.xFront[3]],[x,z],[endEast,z],[endEast,turn],[east,turn],[east,south]]
}
// B 04:15 和卫星底图均能辨出蓝顶西南角的缺口。屋脊线、退距和坡度为估算。
// 屋面不改动下面的五层楼体，西端平屋面与长翼沿原有共墙分界。
function xingzhiRoof(){
 const [west,east,n,s,count]=sitePlan.xWing;
 const mid=(n+s)/2,half=(s-n)/2-.36,base=count*3.82;
 const ridge=base+1.39,rise=.55,cutX=west+4.06,cutZ=mid+1.74;
 return {west,east,north:mid-half,south:mid+half,mid,base,ridge,cutX,cutZ,
  level:z=>ridge-rise*Math.abs(z-mid)/half}
}
function xingzhiRoofOutline(){
 const {west,east,north,south,cutX,cutZ}=xingzhiRoof();
 return [[west,north],[east,north],[east,south],[cutX,south],[cutX,cutZ],[west,cutZ]]
}

// 东折段下方留空，树池和树干共用同一排位置。
// 树池放在铺地中段，给二层栏杆和折廊玻璃留出树冠生长空间。
const xingzhiRow=[35.25,41.1,73,41.1,7];
