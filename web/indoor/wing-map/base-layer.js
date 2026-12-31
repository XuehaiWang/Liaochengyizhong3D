// 楼层图底图。
function makeWingMap(data,i){
 const {width:w,padding:pad,header}=wingMapFrame;
 let west=0,north=0,[east,south]=data.size;
 for(const {rect:[a,b,d,e]} of data.zones){
  west=Math.min(west,a);north=Math.min(north,b);
  east=Math.max(east,d);south=Math.max(south,e)
 }
 const scale=(w-2*pad)/(east-west),left=pad-west*scale,top=header-north*scale;
 const h=Math.ceil(top+south*scale+pad);
 const base=document.createElement('canvas');
 base.width=w*2;base.height=h*2;
 const c=base.getContext('2d'),ink='#123b36',paper='#fff6df';
 c.scale(2,2);c.fillStyle=ink;c.fillRect(0,0,w,h);
 c.textAlign='center';c.textBaseline='middle';
 const font='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
 c.font='600 10px '+font;
 c.fillStyle='#c3ded3';c.fillText('北',28,10);
 c.beginPath();c.moveTo(16,4);c.lineTo(20,15);c.lineTo(16,12);c.lineTo(12,15);c.fill();
 c.fillStyle='#48706a';c.fillRect(38,5,1,10);

 const colors={room:paper,lobby:'#bcdecd',hall:'#77b6a8',link:'#77b6a8',
  wc:'#c0e0e8',lift:'#c0e0e8',stairs:'#eed39a',wash:'#c0e0e8',exam:'#e0eee6',unknown:'#44645f',court:'#0c2a28'};
 const names={room:'教室',wc:'厕所',lift:'电梯',unknown:'待核'};
 const halls=[],zones=data.zones.filter(r=>!r.floors||r.floors.includes(i));
 // 天井先铺底，走廊同色相接，最后画房间与门厅的分隔。
 const order={court:0,hall:1,link:1};
 zones.sort((a,b)=>(order[a.kind]??2)-(order[b.kind]??2));
 for(const {rect:[a,b,d,e],kind,label=''} of zones){
  const X=left+scale*a,Y=top+scale*b,W=(d-a)*scale,H=(e-b)*scale;
  const cx=X+W/2,cy=Y+H/2,gap=kind in order?0:.65;
  const outside=kind==='court'&&label==='室外';
  c.fillStyle=outside?'#345350':colors[kind];
  c.fillRect(X+gap,Y+gap,W-2*gap,H-2*gap);
  if(kind==='court'&&!outside){
   c.strokeStyle='#71988b';c.lineWidth=.75;c.setLineDash([2.5,2.5]);
   c.strokeRect(X+2,Y+2,W-4,H-4);c.setLineDash([])
  }
  // 门厅和室外通道只在首层。西侧通道拐角沿用横段的标签。
  let text=names[kind]||label;
  if(kind==='lobby'&&label.endsWith('门厅'))text='门厅';
  if(kind==='link'&&label.endsWith('通道')&&W<23)continue;
  if(!text)continue;
  if(kind==='hall'&&W>text.length*10+8){
   halls.push({cx,cy,text,w:W});continue
  }
  const vertical=W<23&&H>=21;
  const size=Math.min(vertical?10:11,Math.floor(((vertical?H:W)-3)/text.length));
  if(size<9||vertical&&W<10||!vertical&&H<10)continue;
  c.fillStyle=kind==='court'||kind==='unknown'?'#e4f1e8':ink;
  c.font='600 '+size+'px '+font;
  if(vertical){
   for(let j=0;j<text.length;j++)c.fillText(text[j],cx,cy+(j-(text.length-1)/2)*size+.5)
  }else c.fillText(text,cx,cy+.5)
 }
 if(i===0)for(const [x,z,angle,radius] of data.doors||[]){
  const span=scale*radius;
  c.save();c.translate(left+x*scale,top+z*scale);c.rotate(-angle);
  c.fillStyle='#f9dc94';c.fillRect(-span,-1,span*2,2);
  c.beginPath();c.moveTo(-span,-2);c.lineTo(0,-5);c.lineTo(span,-2);c.fill();
  c.restore()
 }
 return {data,i,base,left,top,scale,halls,font,point:(tx,tz)=>[(tx*w-left)/scale,(tz*h-top)/scale]}
}
