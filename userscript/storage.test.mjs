import test from 'node:test';
import assert from 'node:assert/strict';
import {makeUserscriptStorage} from './storage.js';
test('扩展存储卡住时在限定时间内退出，而不是一直阻塞查询',async()=>{
 const storage=makeUserscriptStorage({get:()=>new Promise(()=>{}),set:()=>new Promise(()=>{}),timeout:15});
 await assert.rejects(storage.read('catalog'),/存储超时/);
 await assert.rejects(storage.write('catalog',{}),/存储超时/);
});
test('支持 Userscripts Promise 存储并按脚本命名空间读取',async()=>{
 const values=new Map();const storage=makeUserscriptStorage({get:async(k,d)=>values.get(k)??d,set:async(k,v)=>values.set(k,v)});
 await storage.write('directory:domestic',{items:[1]});
 assert.deepEqual(await storage.read('directory:domestic'),{items:[1]});
 assert.equal(values.has('abc-lounge-v1:directory:domestic'),true);
});
