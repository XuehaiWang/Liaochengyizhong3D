// 从网页模型的原始文件往返解码，覆盖无原生 Base64 解码器的浏览器。
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {runInNewContext} from 'node:vm';

const read=name=>readFileSync(new URL('../web/'+name,import.meta.url));
const script=read('indoor/model.js').toString()+'\ndecodeModelBuffer';
test('离线兼容解码与三栋楼的 GLB 逐字节相同',()=>{
  const decode=runInNewContext('Uint8Array.fromBase64=undefined;\n'+script,{atob});
  for(const id of ['zhumeng','zhuimeng','yuanmeng']){
    const src=read('assets/'+id+'/'+id+'.glb');
    const result=Buffer.from(decode(src.toString('base64')));
    assert.ok(result.equals(src),id);
  }
});
