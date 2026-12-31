// 地形底座。
scenery();
slab(grounds,-1.3,4.65,0xe6e6df,.4,true);
slab(platform,-.08,1.35,0xdadfd8,.06,true);
slab(campus,.002,.1,0xe6e7e1);
const canalShape=new T.Shape([...shore,...west.slice().reverse()].map(([x,z])=>new T.Vector2(x,-z)));
addWater(new T.ShapeGeometry(canalShape).rotateX(-pi/2).translate(0,-1.244,0),-1.244);

chain(grounds,.48,.32,-4.9,0xb2c1bd,true);
// 沿用原版随机序列，保持树位不随水面细节调整。
for(let i=0;i<230*3;i++)rnd();
const backdrop=draw(new T.PlaneGeometry(4000,4000).rotateX(-pi/2),0xe2e6e4,false,true);
backdrop.position.y=-6.01;
