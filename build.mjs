// 执行 node build.mjs，生成可以双击打开的单文件网页。无需安装 npm 依赖。
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
const src=name=>fs.readFileSync(new URL('web/'+name,import.meta.url),'utf8');
const bundle = src('index.html')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n'+src('style.css')+'\n</style>')
 .replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>{
   let js=src(file);
   if(file==='indoor/model.js'){
     const pack={};
     for(const id of ['zhumeng','zhuimeng','yuanmeng']){
       const dir='assets/'+id+'/';
       const meta=JSON.parse(src(dir+'manifest.json'));
       const bin=fs.readFileSync(new URL('web/'+dir+id+'.glb',import.meta.url)).toString('base64');
       pack[id]={meta,bin};
     }
     js=js.replace('const INDOOR_PACK=null;',()=> 'const INDOOR_PACK='+JSON.stringify(pack)+';');
   }
   if(/<\/script/i.test(js))throw Error('检查脚本中的 HTML 结束标签 '+file);
   return '<script>\n'+(file.startsWith('vendor/')?'/*\n'+src('vendor/THREE-LICENSE.txt')+'\n*/\n':'')+js+'\n</script>';
 });
const dest=fileURLToPath(new URL('聊城一中老校区漫游.html',import.meta.url));
fs.writeFileSync(dest,bundle);
console.log(dest, Buffer.byteLength(bundle),'bytes');
