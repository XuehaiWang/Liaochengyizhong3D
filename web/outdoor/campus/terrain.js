// 地形底座。
scenery();
const bedY=canalBridge.water-.12;
slab(grounds,bedY,5.95+bedY,0xe6e6df,.4,true);
slab(platform,-.08,-bedY,0xdadfd8,.06,true);
slab(campus,.002,.1,0xe6e7e1);
canalWater();
chain(grounds,.48,.32,-4.9,0xb2c1bd,true);
// 沿用原版随机序列，保持树位不随水面细节调整。
for(let i=0;i<230*3;i++)rnd();
const backdrop=draw(new T.PlaneGeometry(4000,4000).rotateX(-pi/2),0xe2e6e4,false,true);
backdrop.position.y=-6.01;
