// 模块 Worker 和发布脚本共用同一份解码逻辑。限制输出长度，避免损坏的流无限扩容。
import init,{BrotliDecStream,BrotliStreamResultCode} from '../vendor/brotli/brotli_dec_wasm.js';

const table=Uint32Array.from({length:256},(_,value)=>{
 for(let bit=0;bit<8;bit++)value=(value>>>1)^((value&1)?0xedb88320:0);
 return value
});
function checksum(bytes){
 let crc=0xffffffff;
 for(let i=0;i<bytes.length;i++)crc=table[(crc^bytes[i])&255]^(crc>>>8);
 return ~crc>>>0
}

export function decodeGLB(input,bytes,crc,report){
 if(!Number.isSafeInteger(bytes)||bytes<28||bytes>128*1024*1024)throw Error('模型长度异常');
 const out=new Uint8Array(bytes),stream=new BrotliDecStream();
 let from=0,to=0,reported=0;
 try{
  for(;;){
   const chunk=input.subarray(from,from+65536);
   const result=stream.dec(chunk,262144);
   try{
    const read=result.input_offset,part=result.buf,code=result.code;
    if(read>chunk.length||to+part.length>bytes)throw Error('Brotli 数据越界');
    out.set(part,to);from+=read;to+=part.length;
    if(report&&(to-reported>=1048576||to===bytes)){report(to);reported=to}
    if(code===BrotliStreamResultCode.ResultSuccess)break;
    if((!read&&!part.length)||(code===BrotliStreamResultCode.NeedsMoreInput&&from===input.length)){
     throw Error('Brotli 数据不完整')
    }
   }finally{result.free()}
  }
 }finally{stream.free()}
 if(from!==input.length||to!==bytes||checksum(out)!==crc)throw Error('模型校验不符');
 return out.buffer
}

if(typeof self!=='undefined'&&typeof self.postMessage==='function'){
 // 按字节载入，不要求静态托管设置 application/wasm 或 Content-Encoding。
 async function prepare(){
  const url=new URL('../vendor/brotli/brotli_dec_wasm_bg.wasm',import.meta.url);
  const version=new URL(import.meta.url).searchParams.get('wasm');
  if(version)url.searchParams.set('v',version);
  const res=await fetch(url,{cache:version?'force-cache':'default'});
  if(!res.ok)throw Error('解码器 HTTP '+res.status);
  await init({module_or_path:await res.arrayBuffer()})
 }
 const ready=prepare();
 ready.catch(()=>{}); // 模型可能仍在下载，收到任务后再把初始化错误交回页面。
 self.onmessage=async({data:{key,input,bytes,crc,report}})=>{
  try{
   await ready;
   const buffer=decodeGLB(new Uint8Array(input),bytes,crc,report?decoded=>self.postMessage({key,decoded}):null);
   self.postMessage({key,buffer},[buffer])
  }catch(error){self.postMessage({key,error:String(error)})}
 }
}
