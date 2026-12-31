// 楼体共用基底、九龙池池心与入楼点。
/* 双街校区局部平面。坐标由已存卫星图人工读点，经 04:15 的楼顶轮廓校正。
   每行依次是西、东、北、南边界，楼层和可出窗面。共享边用同一个数值，
   避免主楼体互相插入。立面外挑、女儿墙和楼梯不计入基底。 */
const southPool=[-40.6,118.25];
const sitePlan={
 office:  [-28.6,32.1,-45.5,-28,3,0,'nsw'],
 blue:    [32.1,67.5,-47.2,-25.3,3,3,'nse'],
 yifu:    [57.1,75.8,-25.3,13.2,4,1,'swe'],
 north:   [-21,69.5,-68.5,-58.5,2,0,'nswe'],
 northEnd:[60.1,69.5,-58.5,-47.2,2,0,'we'],
 westLow: [-37,-30,-36,-24,1,0,'nswe'],
 xFront:  [12.7,27.9,14.7,34.9,5,1,'nsw'],
 xWing:   [27.9,79.2,17.1,33.9,5,0,'nse'],
 yuanN:   [-64.9,-6.65,58.2,71.2,4,1,'nswe'],
 yuanW:   [-64.9,-49.2,71.2,78.5,4,0,'we'],
 yuanE:   [-18.85,-6.65,71.2,78.5,4,1,'we',4.45],
 yuanS:   [-64.9,-6.65,78.5,91.9,4,1,'nsew'],
 chase:   [8.45,80.6,56.6,71,4,1,'nswe'],
 courtW:  [8.45,21.15,71,97.6,4,1,'we',5.35],
 courtE:  [69.9,80.6,71,97.6,4,0,'we'],
 build:   [9.65,80.65,97.6,116.9,4,2,'snwe'],
 gym:     [127.3,181.5,131.7,172.7,1],
 // 南侧蓝顶配楼向北让出 1.55 米，避开斜向校墙。与场馆的间距按遮挡关系估算。
 gymLow:  [126.8,175.6,176.65,187.75,1,3,'nswe'],
 annex:   [174.7,189.4,106.5,130.5,2],
 eNorth:  [197,226,107.8,142,3,0,'nswe'],
 eSouth:  [197,226,146,169,2,0,'nswe']
};
function dimension(id){
 const [a,b,c,d]=sitePlan[id];return [(a+b)/2,(c+d)/2,b-a,d-c]
}
function academicBlock(id,facade){
 const [,,,,count,style,sides,gap]=sitePlan[id];
 return building(...dimension(id),count,style,sides,0,gap||0,facade)
}
const avenueSpan=sitePlan.chase[0]-sitePlan.yuanN[1],avenueCenter=(sitePlan.chase[0]+sitePlan.yuanN[1])/2;
const visitorEntries={yuan:[sitePlan.yuanN[1],sitePlan.yuanN[2]],chase:[sitePlan.chase[0],sitePlan.chase[2]],buildWest:[9.65,107.25],buildEast:[80.65,107.25],buildSouth:[45.15,116.9]};
