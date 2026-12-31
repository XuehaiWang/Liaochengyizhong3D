// 同一批模型共用一个后台解码器，最后一个任务结束后释放 WebAssembly 内存。
const decodePublishedModel=(()=>{
 let worker,next=0,idle;
 const jobs=new Map();
 function close(reason){
  clearTimeout(idle);
  worker?.terminate();worker=null;
  for(const job of jobs.values()){clearTimeout(job.timer);job.reject(reason)}
  jobs.clear()
 }
 function launch(version){
  const suffix=/^[a-f0-9]{16}$/.test(version)?'?wasm='+version:'';
  const current=new Worker('indoor/brotli.js'+suffix,{type:'module'});
  current.onmessage=({data:{key,buffer,error,decoded}})=>{
   const job=jobs.get(key);
   if(!job)return;
   if(decoded!=null){job.progress?.('decode',decoded,job.bytes);return}
   jobs.delete(key);clearTimeout(job.timer);
   if(error)job.reject(Error(error));else job.resolve(buffer);
   if(!jobs.size)idle=setTimeout(()=>close(),5000)
  };
  current.onerror=current.onmessageerror=()=>{
   if(worker===current)close(Error('无法启动 Brotli 解码器'))
  };
  return current
 }
 const decode=(input,data,progress)=>new Promise((resolve,reject)=>{
  clearTimeout(idle);
  worker??=launch(data.brotli.wasm);
  const key=++next,timer=setTimeout(()=>close(Error('Brotli 解码超时')),30000);
  jobs.set(key,{resolve,reject,timer,progress,bytes:data.bytes});
  try{worker.postMessage({key,input,bytes:data.bytes,crc:data.brotli.crc,report:!!progress},[input])}
  catch(err){close(err)}
 });
 decode.prepare=version=>{
  if(worker)return;
  worker=launch(version);
  idle=setTimeout(()=>close(),90000)
 };
 return decode
})();
