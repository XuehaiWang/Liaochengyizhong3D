// 离线版直接解码到字节数组。旧版浏览器也只分配目标缓冲区，避免构造上百万项的普通数组。
function decodeModelBuffer(bin){
 if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(bin).buffer;
 const raw=atob(bin),bytes=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
 return bytes.buffer
}

async function unpackModel(pack){
 const bytes=decodeModelBuffer(pack.bin);
 if(!pack.gzip)return bytes;
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
 return new Response(stream).arrayBuffer()
}
