// 静态预览单独提供 web/ 下的网页资源，允许浏览器重复使用连接。
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {readdir,stat} from 'node:fs/promises';
import {pipeline} from 'node:stream/promises';
import {fileURLToPath} from 'node:url';
import {extname,join} from 'node:path';

const root=fileURLToPath(new URL('../web/',import.meta.url));
const types={
  '.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8',
  '.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8',
  '.glb':'model/gltf-binary','.txt':'text/plain; charset=utf-8'
};
const files=new Map();
async function index(folder,prefix){
  for(const entry of await readdir(folder,{withFileTypes:true})){
    const local=join(folder,entry.name), key=prefix+entry.name;
    if(entry.isDirectory())await index(local,key+'/');
    else if(entry.isFile()&&types[extname(local)])files.set(key,local);
  }
}
await index(root,'/');
files.set('/',files.get('/index.html'));

const server=createServer(async (request,response)=>{
  if(!['GET','HEAD'].includes(request.method)){
    response.writeHead(405,{Allow:'GET, HEAD'}).end();return;
  }
  const file=files.get(request.url.split('?')[0]);
  if(!file){response.writeHead(404).end();return;}
  try{
    const info=await stat(file);
    const etag='"'+info.size+'-'+info.mtimeMs+'"';
    response.setHeader('Cache-Control','no-cache');
    response.setHeader('ETag',etag);
    if(request.headers['if-none-match']===etag){response.writeHead(304).end();return;}
    response.setHeader('Content-Type',types[extname(file)]);
    response.setHeader('Content-Length',info.size);
    if(request.method==='HEAD'){response.end();return;}
    await pipeline(createReadStream(file),response);
  }catch(error){
    if(!response.headersSent&&!response.destroyed)response.writeHead(error.code==='ENOENT'?404:500).end();
  }
});
server.on('error',error=>{
  console.error(error.code==='EADDRINUSE'?'4178 端口已占用，请先查看现有的本地预览。':error.message);
  process.exitCode=1;
});
server.listen({host:'127.0.0.1',port:4178,backlog:128},()=>{
  console.log('双街老校区漫游 http://127.0.0.1:4178/');
});
