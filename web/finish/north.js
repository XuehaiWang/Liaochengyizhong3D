// 四处室外近景。底座返潮、风雨面褪色、管卡锈斑分别取样，避免把所有表面染成同一种灰。

// 与运动区复用顶点色网格的噪声、微法线和白模切换，构件按自身的受雨方式分组。
function northMaterial(name){
 const flowers=name.startsWith('Petals'),tile=['PavilionTiles','PavilionRidge','GlobeStone'].includes(name);
 const paint=name==='SchoolName',pot=name==='Pot',wood=name.endsWith('Timber');
 const shell=name==='ScreenHousing';
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:flowers?.91:shell?.49:paint?.43:tile?.85:.66,
  metalness:tile||flowers||wood||pot?0:shell?.38:.24,side:flowers||paint?T.DoubleSide:T.FrontSide});
 if(paint)mat.emissive.setHex(0x4f0502);
 const finish=flowers?'base*=1.+grain*.16+grit*.082;':
  paint?'base*=1.+.122*grain+.08*grit;':
  pot?`base*=.91+.29*grain+.17*grit-.39*(1.-smoothstep(.05,.199,p.y+.044*grain));`:
  tile?`base*=.9+.32*grain+.25*grit+.25*cloud;
    base=mix(base,vec3(.129,.093,.047),.42*smoothstep(.16,.39,grain+.48*cloud+.12*grit));`:
  wood?'base*=.83+.36*grain+.211*grit;':
  shell?`float dull=texture2D(grains,q*vec2(.47,.068)).g;
    base*=.84+.22*grain+.175*cloud+.18*grit+.26*(dull-.42);
    base*=.53+.47*smoothstep(.29,1.03,p.y+.19*grain);
    base+=vec3(.067,.052,.031)*smoothstep(.61,.74,dull+.29*grain);`:
  exteriorSteel;
 const type=flowers?'petals':tile?'tile':shell?'housing':wood?'wood':pot?'pot':paint?'letters':'metal';
 return exteriorFinish('north-'+type,mat,finish,flowers||paint?'.014':tile?'.21':'.078')
}
