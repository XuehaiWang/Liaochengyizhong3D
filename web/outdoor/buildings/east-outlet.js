/* 建筑构件。平面边界与立面分开，便于按补充资料修订。 */
const east=pi*.5,westFace=-pi*.5;
// 东墙管脚和小箅子共用落水管中心，外框略高出不同标高的窗下石带。
function eastOutlet(wall,z,top){
 pad(wall+.287,z,.42,.58,trim,top);
 pad(wall+.287,z,.37,.527,0x3b4846,top+.007);
 for(let i=-3;i<=3;i++)pad(wall+.287,z+i*.072,.369,.023,slate,top+.017);
 box(wall+.214,.231,z,.128,.074,.146,0x8b9189,0,false);
 box(wall+.214,.138,z,.113,.119,.131,slate,0,false)
}
