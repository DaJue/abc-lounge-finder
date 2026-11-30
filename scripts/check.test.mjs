import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {parseDomestic,parseCards,findDocumentLinks,parseStations,cardMatch,extractProduct} from '../src/model.js';
const seed=JSON.parse(await readFile(new URL('../src/data/seed.json',import.meta.url),'utf8'));
test('真实境内 PDF 包含52个机场，不把厅内编号误识别为机场',()=>{
 const items=parseDomestic(seed.domestic.documents.details.text);assert.equal(items.length,52);assert.equal(items[0].airport,'北京首都国际机场');assert.equal(items[15].airport,'深圳宝安国际机场');assert.equal(items[50].airport,'大连周水子机场');assert.ok(items[50].title.includes('仅限大连'));assert.ok(items.every(x=>x.location.length>4));
});
test('卡种适用范围来自官方表；育见卡未被推断适用于境内名单',()=>{const cards=parseCards(seed.domestic.documents.cards.text);assert.equal(cards.length,29);assert.ok(!cards.some(c=>cardMatch(c.name,'Visa YES 育见白金卡（教育工作者版）')));assert.ok(cards.some(c=>cardMatch(c.name,'Visa 尊然白金卡（精粹芯片版）')));assert.equal(cardMatch('VISA精粹版尊然白金卡套卡','Visa 尊然白金卡（精粹芯片版）'),false);});
test('官方附件的相对链接随官网自动发现，拒绝其他域名',()=>{const html='<a href="./new.pdf">机场贵宾室服务详情</a><a href="./cards.pdf">机场贵宾服务产品列表</a>';assert.ok(findDocumentLinks(html).details.endsWith('/new.pdf'));assert.throws(()=>findDocumentLinks(html.replace('./new.pdf','https://example.com/a.pdf')));});
test('损坏或空名单不覆盖已知数据',()=>{assert.throws(()=>parseDomestic('暂时无数据'));assert.throws(()=>parseCards('列表失效'));assert.throws(()=>parseStations([]));});
test('境外产品参数只从官方链接读取',()=>{assert.equal(extractProduct('<a href="https://h5-quanyi.dragonpass.com.cn/#/verification/station?categoryType=SL&amp;proCode=SL1184003001&amp;tenantCode=1184">网点</a>').proCode,'SL1184003001');assert.throws(()=>extractProduct('<a href="https://example.com">fake</a>'));});
test('来源断开时返回历史名单并明确标为更新失败',async()=>{const {default:worker}=await import('../dist/server/index.js');const original=globalThis.fetch;globalThis.fetch=async()=>{throw new Error('验证断网回退');};try{const response=await worker.fetch(new Request('https://test.local/api/catalog'),{}, {waitUntil:()=>{}});const data=await response.json();assert.equal(data.domestic.status,'stale');assert.equal(data.overseas.status,'stale');assert.equal(data.domestic.items.length,52);assert.equal(data.domestic.checkedAt,seed.domestic.checkedAt);assert.match(data.domestic.error,/断网/);}finally{globalThis.fetch=original;}});
