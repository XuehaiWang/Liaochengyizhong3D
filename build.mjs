// 执行 node build.mjs，生成可以双击打开的单文件网页。无需安装 npm 依赖。
import fs from 'node:fs';
import {gzipSync} from 'node:zlib';
import {fileURLToPath} from 'node:url';
import {stylesheet,validateModules} from './tools/modules.mjs';
validateModules();
const localArt=process.argv.includes('--local');
const src=name=>fs.readFileSync(new URL('web/'+name,import.meta.url),'utf8');
const bundle = src('index.html')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n'+stylesheet()+'\n</style>')
 .replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>{
   let js=src(file);
   if(file==='walk-view/hands.js'){
     const arms=fs.readFileSync(new URL('web/walk-view/forearms.bin',import.meta.url));
     js=js.replace("'walk-view/forearms.bin'",()=>"'data:application/octet-stream;base64,"+arms.toString('base64')+"'");
   }
   if(file==='indoor/model.js'){
     const pack={};
     const ids=['zhumeng','zhuimeng','yuanmeng','westgate','cat','person','south','stadium','north'];
     for(const id of ids){
       const localGate=localArt&&id==='westgate';
       const dir=new URL(localGate?'modeling/build/local/':'web/assets/'+id+'/',import.meta.url);
       const meta=JSON.parse(fs.readFileSync(new URL('manifest.json',dir),'utf8'));
       if(meta.modules){
         pack[id]={meta};
         for(const key of meta.modules){
           if(!/^[a-z]+$/.test(key)||id.includes('/'))throw Error('分组错误 '+key);
           ids.push(id+'/'+key);
         }
         continue;
       }
       const binary=fs.readFileSync(new URL(id.split('/').at(-1)+'.glb',dir));
       if(!!meta.localArtwork!==localGate||localGate&&binary.length!==meta.bytes)throw Error('请核对本机与通用模型 '+id);
       // 本机审阅页单独保存在 output，解压缩推迟到首次请求模型时。
       const bin=(localArt?gzipSync(binary):binary).toString('base64');
       pack[id]={meta,bin,gzip:localArt};
     }
     js=js.replace('const INDOOR_PACK=null;',()=> 'const INDOOR_PACK='+JSON.stringify(pack)+';');
   }
   if(/<\/script/i.test(js))throw Error('检查脚本中的 HTML 结束标签 '+file);
   return '<script>\n'+(file.startsWith('vendor/')?'/*\n'+src('vendor/THREE-LICENSE.txt')+'\n*/\n':'')+js+'\n</script>';
 });
if(localArt)fs.mkdirSync(new URL('output/',import.meta.url),{recursive:true});
const dest=fileURLToPath(new URL(localArt?'output/西门题字本机审阅.html':'聊城一中老校区漫游.html',import.meta.url));
fs.writeFileSync(dest,bundle);
console.log(dest, Buffer.byteLength(bundle),'bytes');
