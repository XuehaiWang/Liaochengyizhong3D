// 解析模型网格和顶点属性。
const PERSON_REVISION=null; // 发布打包时写入人物内容版本，本机和单文件版无需附加参数。
async function loadModelData(id,progress,meta){
 const leaf=id.split('/').at(-1);
 const path='assets/'+id+'/',pack=INDOOR_PACK?.[id];
 async function read(file,json=false,size,stage){
  const options=progress?{priority:'high',signal:globalThis.AbortSignal?.timeout?.(90000)}:{};
  const stamped=id==='person'&&PERSON_REVISION&&(json||file.endsWith('.glb'));
  if(stamped)options.cache='no-cache';
  const res=await fetch(path+file+(stamped?'?v='+PERSON_REVISION:''),options);
  if(!res.ok)throw Error(file+' '+res.status);
  return json?res.json():readModelBytes(res,size,stage,progress)
 }
 const data=pack?.meta??meta??await read('manifest.json',true);
 let buffer;
 if(pack){progress?.('offline');buffer=await unpackModel(pack)}
 else{
  // 只有发布目录的清单带 brotli。本机预览和旧版清单仍用原路径。
  const br=data.brotli;
  if(br&&typeof Worker==='function'&&typeof WebAssembly==='object'){
   try{
    if(br.file!==leaf+'.'+data.sha256.slice(0,16)+'.br.bin')throw Error('压缩文件名与版本不符');
    buffer=await readPublishedModel(path,data,read,progress)
   }catch(error){
    console.warn(id+' 压缩资源不可用，改读原始 GLB',error);
    buffer=null
   }
  }
  if(!buffer)buffer=await read(leaf+'.glb',false,data.bytes,'raw')
 }
 progress?.('model');
 const view=new DataView(buffer),word=i=>view.getUint32(i,true);
 if(word(0)!==0x46546c67||word(4)!==2||data.schema!==1||word(8)!==buffer.byteLength||(data.id||'zhumeng')!==id)throw Error(id+' 资源版本不符');
 const bin=28+word(12),g=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,word(12))));
 const arrays={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},widths={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};
 function attr(index){
  const a=g.accessors[index],b=g.bufferViews[a.bufferView],Type=arrays[a.componentType],w=widths[a.type];
  // 人物采用 glTF KHR_mesh_quantization。每条法线占三个有符号字节和一个对齐字节。
  if(a.componentType===5120&&a.normalized&&a.type==='VEC3'&&b.byteStride===4&&
     !a.sparse&&b.buffer===0&&!a.byteOffset&&b.byteLength===a.count*4){
   const bytes=new Int8Array(buffer,bin+(b.byteOffset||0),b.byteLength);
   return new T.InterleavedBufferAttribute(new T.InterleavedBuffer(bytes,4),3,0,true)
  }
  if(!Type||!w||b.byteStride||a.sparse||b.buffer!==0)throw Error('不支持压缩或交错的顶点格式');
  return new T.BufferAttribute(new Type(buffer,bin+(b.byteOffset||0)+(a.byteOffset||0),w*a.count),w,!!a.normalized)
 }
 return {data,buffer,g,bin,attr}
}
