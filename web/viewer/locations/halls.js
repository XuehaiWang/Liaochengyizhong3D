// 教学楼入口、外廊和临院建筑。
placeBook.group('教学楼入口',[
 ['east','筑梦楼东门',91.75,107.25,80.65,4.05,107.25],
 ['entries','连廊北侧双门厅',.64,41.4,.88,4.9,58.1,{adjust:a=>a<1.38&&{z:a<.78?17.6:29.8,px:.8,py:4.35}}]
],{compact:true});
placeBook.group('教室外走廊',[
 ['chasehall','追梦楼南廊',43,81.88,47,5.3,71],
 ['yuanhall','圆梦楼南廊',-40.68,100,-43.1,5.6,91.9],
 ['xingzhihall','行知楼南廊',52.32,48.67,54,7.4,33.9]
],{compact:true});
placeBook.group('圆梦楼西侧与南庭',[
 ['rivershed','圆梦楼西侧长棚',westShelter.x,98.02,westShelter.x,2.75,86.57],
 ['arbor','南庭木架',westArbor.x,99.47,westArbor.x,2.13,119.2]
],{compact:true});
