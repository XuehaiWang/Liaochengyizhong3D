// 相同门牌只绘制一次。按图块高度排成若干行，同行可容纳两张方向牌。
function signLayout(signs){
 const tiles=new Map(),faces=signs.map(({kind,label,floor})=>{
  const key=kind+'/'+label+(kind==='floor'||kind==='room'?'/'+floor:'');
  if(!tiles.has(key)){
   // 追梦楼最窄开间，牌心到门套只有 27 厘米。缩窄背板，保留原字高。
   const [width,height,w,h]=kind==='screen'?[.438,.26,330,196]:kind==='water'?[.936,.177,512,97]:
    kind==='room'?[.50,.25,384,192]:kind==='floor'?[.56,.76,280,380]:
    kind==='direction'?[2.22,.4,888,160]:[.58,.29,384,192];
   tiles.set(key,{width,height,w,h,kind,label,floor})
  }
  return tiles.get(key)
 });
 let left=0,top=0,row=0,atlasWidth=0;
 for(const t of [...tiles.values()].sort((a,b)=>b.h-a.h)){
  if(left+t.w+16>2048){top+=row;left=row=0}
  t.u=left+8;t.v=top+8;
  left+=t.w+16;row=Math.max(row,t.h+16);atlasWidth=Math.max(atlasWidth,left)
 }
 const atlasHeight=top+row;
 return {tiles:[...tiles.values()],faces,atlasWidth,atlasHeight}
}
function drawSignTiles(c,tiles){
 for(const t of tiles){
  c.save();c.translate(t.u,t.v);paintWingSign(c,t);c.restore()
 }
}
function wingSignAtlas(signs){
 const layout=signLayout(signs);
 const map=graphic(layout.atlasWidth,layout.atlasHeight,c=>drawSignTiles(c,layout.tiles));
 return {...layout,map}
}
