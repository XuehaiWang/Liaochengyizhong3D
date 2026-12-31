// 清单给出解开 HTTP 传输编码后的字节数，适用于二进制包、本机 GLB 与缓存响应。
async function readModelBytes(response,size,stage,progress){
 if(!progress||!size)return response.arrayBuffer();
 progress(stage,0,size);
 if(!response.body?.getReader){
  const buffer=await response.arrayBuffer();
  progress(stage,buffer.byteLength,size);
  return buffer
 }
 const bytes=new Uint8Array(size),reader=response.body.getReader();
 let offset=0;
 try{
  for(;;){
   const {value,done}=await reader.read();
   if(done)break;
   if(offset+value.byteLength>size)throw Error('模型超出清单长度');
   bytes.set(value,offset);offset+=value.byteLength;
   progress(stage,offset,size)
  }
 }finally{reader.releaseLock()}
 if(offset!==size)throw Error('模型不完整');
 return bytes.buffer
}
