// 按表面用途选取材质。
/* 尺度纹理和天空由程序生成。实景截图只作参考，不在浏览器中请求或采样。 */
const finish={
 paint:0,stone:1,mosaic:2,glass:3,asphalt:4,paving:5,lawn:6,roof:7,
 timber:8,stucco:9,bark:10,metal:11,track:12,turf:13,river:14,wall:15,rim:16,fan:17,rock:18,roofDeck:19,lamp:20,
 roadPaint:21,gymTile:22,gymPane:23,gymEave:24,court:25,gymBanner:26,curb:27,groveWood:28,redBay:29,shelterSteel:30,linkFrame:31,stepSlab:32,bayConcrete:33,footing:34,courtStone:35,courtPlaster:36,courtPanel:37,
 quay:38,granite:39
};
const glazed=new Set([glass,0x718b8e,0x8fa1a4,0x768e92,0x81999b,0x72868a,0x98afb0,0x98b3b4,0x8ba6ab,0x9dbabc,0x9db5b3,0x607d7a,0x526f72,0x6d8380,0x475e68,0x495c5e]);
const meadow=new Set([grass,0x9eb397,0x9fb095,0x8a9481,0x95aa82]);
const greenBelt=new Set([0xb9cbb7,0xc3d2be,0x97b09d,0xbacbab,0xa7bfae,0xc7d2b6,0xb9cbb0,0xa6bc9d,0xb7c9aa,0x9fbaa1]);
const leafTones=[0x50763c,0x7e9353,0x43663e,0x657e37,0x447448,0x748b37,0x526f29,0x56792c,0x799343,0x42662d];
const cladding=0xe8dfcd,faceTile=0xeeeade,roofSlab=0xb1b3ad;
const paints=new Map([[white,0xf3ecdf],[plaster,0xece9dc],[stone,0xc9c1b3],[paper,0xf3eedf],[grass,0x699044],[roof,roofSlab],[tile,0x347168],[road,0x666669],[mute,0x818780],[trim,0xb2b2a9],[slate,0x586267],[0xe6e7e1,0xb9afa0],[0xdadfd8,0xada691],[0xd7dcd9,roofSlab],[0x9eb397,0x718b4a],[0x9fb095,0x668b4a],[0xb1c5aa,0x3e622a],[0x999f91,0x847564],[0x8a9481,0x546037],[0xc7aaa0,0xb88b7a],[0x819e9b,0x31776a],[0xd2cec3,0xbcac9b],[0x3c605b,0x254c4a],[0x798495,0x717d97],[0xb9cbc9,0x75aeb0],[0x6799b2,0x76a2b8],[0x98bebb,0x387c72],[0x81a591,0x548571],[0xb58271,0xb26e5c],[0x5988a2,0x4b839c],[0x86a46d,0x658b43],[0x698f65,0x4b753a],[0x789397,0x668276],[0xb8897e,0xa07262],[0xa3afab,0x858478]]);
function colorFor(c){
 if(greenBelt.has(c))return leafTones[Array.from(greenBelt).indexOf(c)];
 return paints.get(c)??c
}
function surfaceOf(c,type,w,h,d){
 if(c===0xbabab0)return finish.courtStone;
 if(c===0xd8d6c9)return finish.courtPlaster;
 if(c===0x8db7b7||c===0x93bfc1||c===0x87b5b8)return finish.courtPanel;
 if(c===0xaca897||c===0xa05445||c===0xb97666)return finish.footing;
 if(c===0x918980)return finish.bayConcrete;
 if(c===0x99513c||c===0xb6714c||c===0x99553e||c===0xb47556)return finish.groveWood;
 if(c===0xda4338||c===0xb7352b)return finish.redBay;
 if(c===0x65757a||c===0xb0b7b7||c===0x48595e||c===0x829597)return finish.shelterSteel;
 if(c===0xeae7dc||c===0x647371||c===0xacb7a9||c===0xb18173)return finish.linkFrame;
 if(c===0xc5bfaa||c===0xb2ac9c||c===0xbdb9ad)return finish.stepSlab;
 if(c===0xd5ccb8||c===0x828486||c===0x979794||c===roof||c===0x837e72)return finish.roofDeck;
 if(c===0xfff4df)return finish.lamp;
 if(c===0xe6e2d5)return finish.fan;
 if(c===0x535d5a||c===0x85857d||c===0x737c77)return finish.rock;
 if(c===0x968e82)return finish.quay;
 if(c===0xc2b9a8||c===0xaca495||c===0xd6cdbb)return finish.granite;
 if(c===cladding)return finish.stone;
 if(c===faceTile)return finish.mosaic;
 if(c===0x798495)return finish.wall;
 if(glazed.has(c)&&h>.3)return finish.glass;
 if(c===road)return finish.asphalt;
 if(c===0xe6b448||c===0xece6d7)return finish.roadPaint;
 if(c===0xe7dfd2||c===0xc69181||c===0xb2a798)return finish.gymTile;
 if(c===0x538077||c===0x48716d||c===0x59807c)return finish.gymPane;
 if(c===0x329e99)return finish.gymEave;
 if(c===0xa53338)return finish.gymBanner;
 if(c===0xbab4a6||c===0xa69f93)return finish.curb;
 if(c===0x81a591||c===0xb58271||c===0xd9cebe)return finish.court;
 if(c===0x98bebb)return finish.river;
 if(c===0x6799b2||c===0x508db3||c===0x5890b2||c===0x6595ac||c===0x39688b||c===0x75aeb0||c===0xb9cbc9)return finish.roof;
 if(c===0x999f91||c===0x857a67||c===0x998d7b)return finish.bark;
 if(c===0x99503d||c===0xbf7354||c===0xa2332f||c===0xad5c46||c===0x794126)return finish.timber;
 if(c===0x679443||c===0x4d7b3b)return finish.turf;
 if(c===0x497e9b||c===0xbd705b)return finish.track;
 if(meadow.has(c))return finish.lawn;
 if(c===0xe6e7e1||c===0xdadfd8||c===0xc7aaa0||c===0xe0c4a6||c===0xd2cec3||c===0xe3ddce||c===0xe9dfce||c===0xb7ada1||c===stone&&w>1.9&&h<.38)return finish.paving;
 if((c===0xa64b40||c===0xeee5d6||c===roof||c===0xf0f0ec||c===0xe04d40||c===white&&w>3&&d>3))return finish.stucco;
 if(c===0x647478||c===0x657579||c===slate||c===0x456866||c===0x364b52||c===tile)return finish.metal;
 return finish.paint
}
