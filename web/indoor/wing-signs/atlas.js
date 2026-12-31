// 相同门牌只绘制一次。按图块高度排成若干行，方向牌独占一行。
function wingSignAtlas(signs){
 const tiles=new Map(),faces=signs.map(({kind,label,floor})=>{
  const key=kind+'/'+label+(kind==='floor'?'/'+floor:'');
  if(!tiles.has(key)){
   // 追梦楼最窄开间，牌心到门套只有 27 厘米。缩窄背板，保留原字高。
   const [width,height,w,h]=kind==='room'?[.50,.25,384,192]:kind==='floor'?[.56,.76,280,380]:
    kind==='direction'?[2.22,.4,888,160]:[.58,.29,384,192];
   tiles.set(key,{width,height,w,h,kind,label,floor})
  }
  return tiles.get(key)
 });
 let left=0,top=0,row=0,atlasWidth=0;
 for(const t of [...tiles.values()].sort((a,b)=>b.h-a.h)){
  if(left+t.w+16>1024){top+=row;left=row=0}
  t.u=left+8;t.v=top+8;
  left+=t.w+16;row=Math.max(row,t.h+16);atlasWidth=Math.max(atlasWidth,left)
 }
 const atlasHeight=top+row;
 const map=graphic(atlasWidth,atlasHeight,c=>{
  for(const t of tiles.values()){
   c.save();c.translate(t.u,t.v);paintWingSign(c,t);c.restore()
  }
 });
 return {map,faces,atlasWidth,atlasHeight}
}
