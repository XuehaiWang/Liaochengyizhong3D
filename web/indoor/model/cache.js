// 大模型有时不会留在浏览器的普通 HTTP 缓存里。每个站点、每个模型只保留一份
// 通过解码和 CRC 校验的压缩包。文件名含内容摘要，改动一个模型不会清掉其他模型。
async function readPublishedModel(path,data,read,progress){
 const br=data.brotli;
 async function decode(input){
  if(input.byteLength!==br.bytes)throw Error('压缩模型长度不符');
  progress?.('decode',0,data.bytes);
  const buffer=await decodePublishedModel(input,data,progress);
  if(buffer.byteLength!==data.bytes)throw Error('还原长度不符');
  return buffer
 }
 // 仅首屏提前启动后台解码器，让初始化与模型传输重叠。
 if(progress)decodePublishedModel.prepare(br.wasm);
 let cache,url;
 try{
  if(globalThis.caches){
   const folder=new URL(path,document.baseURI);
   url=new URL(br.file,folder).href;
   cache=await caches.open('lcyz-model-v1:'+folder.pathname);
   const hit=await cache.match(url);
   if(hit){
    try{return await decode(await readModelBytes(hit,br.bytes,'cache',progress))}
    catch{await cache.delete(url)}
   }
  }
 }catch{cache=null} // 禁用站点存储仍可正常从网络加载。
 const input=await read(br.file,false,br.bytes,'network');
 // 发送给 Worker 后原 ArrayBuffer 会被移交，提前用 Response 保留压缩字节。
 const response=cache?new Response(input):null;
 const buffer=await decode(input);
 if(cache){
  try{
   await cache.put(url,response);
   for(const key of await cache.keys())if(key.url!==url)await cache.delete(key)
  }catch{} // 空间不足不影响已经验证的模型。
 }
 return buffer
}
