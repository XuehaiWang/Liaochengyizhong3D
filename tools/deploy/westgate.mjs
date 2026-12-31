// 仅改发布副本。按原三角形分组，不改顶点精度、UV、颜色、节点变换和正面题字。
import {createHash} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';

const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const align=n=>(n+3)&~3;
function writer(src,detail){
 const doc={...src,nodes:[],meshes:[],accessors:[],bufferViews:[],scenes:[{nodes:[]}],scene:0};
 if(detail){
  // 细节网格沿用主包的材质编号。运行时复用纹理和材质对象。
  doc.materials=src.materials.map(({name})=>({name}));
  for(const key of ['textures','images','samplers','extensionsUsed','extensionsRequired'])delete doc[key]
 }
 let length=0;
 const chunks=[];
 function view(chunk,target){
  const i=doc.bufferViews.push({buffer:0,byteOffset:length,byteLength:chunk.length,target})-1;
  chunks.push(chunk);length+=chunk.length;
  if(length%4){chunks.push(Buffer.alloc(align(length)-length));length=align(length)}
  return i
 }
 function add(node,mesh,attributes,indices){
  const access=(bytes,info,target)=>doc.accessors.push({...info,bufferView:view(bytes,target),byteOffset:0})-1;
  const Index=attributes.POSITION.info.count<65535?Uint16Array:Uint32Array;
  const array=Index.from(indices);
  const p={...mesh.primitives[0],attributes:{}};
  for(const [key,a] of Object.entries(attributes))p.attributes[key]=access(a.bytes,a.info,34962);
  p.indices=access(Buffer.from(array.buffer),{componentType:array.BYTES_PER_ELEMENT===2?5123:5125,count:array.length,type:'SCALAR'},34963);
  doc.scenes[0].nodes.push(doc.nodes.length);
  doc.nodes.push({...node,mesh:doc.meshes.length});
  doc.meshes.push({...mesh,primitives:[p]})
 }
 function finish(){
  doc.buffers=[{byteLength:length}];
  const json=Buffer.from(JSON.stringify(doc)),size=align(json.length);
  const header=Buffer.alloc(28+size,32);
  header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(header.length+length,8);
  header.writeUInt32LE(size,12);header.write('JSON',16);json.copy(header,20);
  header.writeUInt32LE(length,20+size);header.write('BIN\0',24+size);
  return Buffer.concat([header,...chunks])
 }
 return {doc,view,add,finish}
}

function pick(attributes,indices){
 const map=new Int32Array(attributes.POSITION.info.count).fill(-1),keep=[];
 // 保持 Blender 的顶点次序，同一圈瓦釉与相邻字形的差值小，压缩更好。
 for(const old of indices)map[old]=0;
 for(let i=0;i<map.length;i++)if(map[i]===0)map[i]=keep.push(i)-1;
 for(let i=0;i<indices.length;i++)indices[i]=map[indices[i]];
 const out={};
 for(const [name,{bytes,info}] of Object.entries(attributes)){
  const stride=bytes.length/info.count;
  if(!Number.isInteger(stride))throw Error('西门顶点跨度异常');
  const data=Buffer.alloc(keep.length*stride),desc={...info,count:keep.length};
  keep.forEach((old,i)=>bytes.copy(data,i*stride,old*stride,old*stride+stride));
  if(name==='POSITION'){
   desc.min=[Infinity,Infinity,Infinity];desc.max=desc.min.map(x=>-x);
   for(let i=0;i<data.length;i+=4){
    const value=data.readFloatLE(i),k=i/4%3;
    desc.min[k]=Math.min(desc.min[k],value);desc.max[k]=Math.max(desc.max[k],value)
   }
  }
  out[name]={bytes:data,info:desc}
 }
 return out
}

export function splitWestGate(source){
 const end=20+source.readUInt32LE(12),src=JSON.parse(source.subarray(20,end));
 if(src.scenes.length!==1||src.scenes[0].nodes.length!==src.nodes.length)throw Error('需要西门平级节点');
 const main=writer(src,false),detail=writer(src,true);
 function bytes(index){
  const view=src.bufferViews[index],from=end+8+(view.byteOffset||0);
  if(view.buffer||view.byteStride)throw Error('需要独立的西门缓冲区');
  return source.subarray(from,from+view.byteLength)
 }
 main.doc.images=src.images.map(item=>({...item,bufferView:main.view(bytes(item.bufferView))}));
 for(const i of src.scenes[0].nodes){
  const node=src.nodes[i],mesh=src.meshes[node.mesh];
  if(node.children||mesh.primitives.length!==1)throw Error('西门网格结构变化 '+node.name);
  const p=mesh.primitives[0],attrs={};
  for(const [key,index] of Object.entries(p.attributes)){
   const info=src.accessors[index];
   if(info.byteOffset||info.sparse)throw Error('不支持交错顶点');
   attrs[key]={bytes:bytes(info.bufferView),info}
  }
  const acc=src.accessors[p.indices],raw=bytes(acc.bufferView);
  if(acc.byteOffset||![5123,5125].includes(acc.componentType)||acc.count%3||(p.mode??4)!==4)
   throw Error('需要西门三角面');
  const Index=acc.componentType===5123?Uint16Array:Uint32Array;
  const ids=new Index(raw.buffer,raw.byteOffset,acc.count);
  const roof=/^(11|21)\.(mossGlaze|bottle|drip|ridgeGlaze)$/.test(node.name);
  const carving=/^12\.((etch|foil|ivory|sealBlue|maroon)\.001|scarlet)$/.test(node.name);
  if(!roof&&!carving){main.add(node,mesh,attrs,ids);continue}
  // Blender 局部 X 向东。保留完整胎瓦、屋脊轮廓、檐口转角和朝西字面。
  const ridge=node.name.startsWith('11.')?12.77:11.44;
  for(const key of ['POSITION','NORMAL']){
   const {type,componentType}=attrs[key].info;
   if(type!=='VEC3'||componentType!==5126)throw Error('需要三维浮点坐标和法线 '+node.name)
  }
  const late=roof?i=>attrs.POSITION.bytes.readFloatLE(12*i)>ridge:
                    i=>Math.abs(attrs.NORMAL.bytes.readFloatLE(12*i))<.01;
  const a=[],b=[];
  for(let j=0;j<ids.length;j+=3){
   const x=ids[j],y=ids[j+1],z=ids[j+2];
   (late(x)&&late(y)&&late(z)?b:a).push(x,y,z)
  }
  if(!a.length)throw Error('西门缺少正面 '+node.name);
  main.add(node,mesh,pick(attrs,a),a);
  if(b.length)detail.add(node,mesh,pick(attrs,b),b)
 }
 if(!detail.doc.nodes.length)throw Error('未找到西门背坡或刻字侧面');
 return [main.finish(),detail.finish()]
}

export function publishWestGate(assets){
 const folder=join(assets,'westgate'),file=join(folder,'westgate.glb');
 const meta=JSON.parse(readFileSync(join(folder,'manifest.json')));
 const source=readFileSync(file);
 if(meta.localArtwork||hash(source)!==meta.sha256||meta.bytes!==source.length||meta.detail)
  throw Error('西门原始资源与清单不匹配');
 const [front,back]=splitWestGate(source);
 const detail=hash(back);
 const write=(data,model)=>{
  const dir=join(assets,data.id);
  mkdirSync(dir,{recursive:true});
  writeFileSync(join(dir,data.id+'.glb'),model);
  writeFileSync(join(dir,'manifest.json'),JSON.stringify({...data,bytes:model.length,sha256:hash(model)})+'\n')
 };
 write({...meta,detail},front);
 write({schema:1,id:'westdetail',name:'西门背坡和牌匾浮雕侧面',base:hash(front)},back)
}
