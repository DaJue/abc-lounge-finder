import {DOMESTIC_URL,OVERSEAS_URL,DP_ORIGIN,findDocumentLinks,parseDomestic,parseCards,parseStations,extractProduct,expiryFrom,overseasCardsFrom,plain} from './model.js';
const REQUEST_TIMEOUT=18000;
let sourceTransport=null;
export function setSourceTransport(transport){sourceTransport=transport;}
export async function remote(url,init={}){
 const response=await (sourceTransport||fetch)(url,{...init,headers:{'User-Agent':'ABCLoungeFinder/1.0 (public directory reader)','Accept-Language':'zh-CN,zh;q=0.9',...init.headers},cache:'no-store',signal:AbortSignal.timeout(REQUEST_TIMEOUT)});
 if(!response.ok&&response.status!==304)throw new Error(`官方来源暂不可用（HTTP ${response.status}）`);
 return response;
}
export async function digest(bytes){const buf=await crypto.subtle.digest('SHA-256',bytes);return Array.from(new Uint8Array(buf),b=>b.toString(16).padStart(2,'0')).join('');}
async function documentData(url,previous,extract){
 const headers={};if(previous?.url===url){if(previous.etag)headers['If-None-Match']=previous.etag;else if(previous.modified)headers['If-Modified-Since']=previous.modified;}
 const res=await remote(url,{headers});
 if(res.status===304&&previous)return {...previous,unchanged:true};
 const bytes=new Uint8Array(await res.arrayBuffer());if(bytes.length>12e6||String.fromCharCode(...bytes.subarray(0,5))!=='%PDF-')throw new Error('官方附件格式异常');
 const hash=await digest(bytes);
 return {url,hash,etag:res.headers.get('etag'),modified:res.headers.get('last-modified'),text:hash===previous?.hash?previous.text:await extract(bytes),unchanged:hash===previous?.hash};
}
export async function updateDomestic(previous,extract){
 const html=await (await remote(DOMESTIC_URL)).text();const links=findDocumentLinks(html);
 const [details,cards]=await Promise.all([documentData(links.details,previous?.documents?.details,extract),documentData(links.cards,previous?.documents?.cards,extract)]);
 const items=details.unchanged&&previous?.items?previous.items:parseDomestic(details.text);
 if(previous?.items?.length&&items.length<previous.items.length*.7)throw new Error('境内条目数量变化过大，待核实后更新');
 return {source:'domestic',label:'农行境内机场贵宾服务',url:DOMESTIC_URL,documents:{details,cards},items,cards:parseCards(cards.text),checkedAt:new Date().toISOString(),updatedAt:details.unchanged&&cards.unchanged?previous?.updatedAt||new Date().toISOString():new Date().toISOString(),validUntil:expiryFrom(html),status:'fresh'};
}
export async function dragonpass(api,product,extra={}){
 const res=await remote(`${DP_ORIGIN}/api/business/coupon/network/${api}`,{method:'POST',headers:{'Content-Type':'application/json',tenantCode:product.tenantCode},body:JSON.stringify({...product,...extra})});
 const body=await res.json();if(body.code!==0||!body.data)throw new Error('服务商公开查询暂不可用');return body.data;
}
export async function updateOverseas(previous){
 const html=await (await remote(OVERSEAS_URL)).text();const product=extractProduct(html);
 const data=await dragonpass('findAllStation',product);const items=parseStations(data);
 if(previous?.items?.length&&items.length<previous.items.length*.7)throw new Error('境外条目数量变化过大，待核实后更新');
 const hash=await digest(new TextEncoder().encode(JSON.stringify(items)));
 const validUntil=expiryFrom(html);
 const cards=overseasCardsFrom(html);const service=plain(html).match(/三、\s*服务内容\s*([\s\S]*?)四、/)?.[1]?.trim();
 if(!service)throw new Error('境外公告服务内容结构发生变化，保留上次数据');
 const summary=(service.match(/权益仅限[\s\S]*?(?:限核销[^。]*次。|$)/)?.[0]||service.slice(0,180)).trim()+' 须先按公告预约领取凭证。';
 return {source:'overseas',label:'农行指定境外机场权益',url:OVERSEAS_URL,product,items,cards,hash,checkedAt:new Date().toISOString(),updatedAt:hash===previous?.hash?previous.updatedAt:new Date().toISOString(),validUntil,status:'fresh',expired:!!validUntil&&new Date(Date.now()+8*3600e3).toISOString().slice(0,10)>validUntil,summary,rule:service+'\n须先按农行公告预约领取权益凭证；名单不代表已取得使用资格。'};
}
export function safeDetail(data){const d=data.loungeNetwork||data.vipNetwork||data.cipNetworkDetailDto||{};const basic=d.lounge||d.network||d.networkDetail||{};return {name:plain(d.title||d.networkName||''),terminal:plain(d.terminal||''),security:plain(d.inspectionTypeName||''),hours:plain(d.serviceTime||basic.businessHours||''),address:plain(d.address||''),location:plain(d.location||d.locationGuidance||d.locationDesc||basic.locationGuide||basic.location||''),notice:plain(d.serviceNote||'').replace(/服务须知：null/g,''),tips:[d.tips,basic.children,basic.rule,basic.locationGuideTips,d.workingStatusDesc,...(d.flightInfoLimitList||[]).map(x=>x.name||x.desc||x.content||''),...(d.commonLimitList||[]).map(x=>x.name||x.desc||x.content||'')].filter(Boolean).map(plain).join('\n'),facilities:(d.serviceItems||[]).map(x=>plain(x.name)),rawFields:Object.fromEntries(Object.entries(d).filter(([k,v])=>typeof v==='string'&&/location|position|notice|rule|guid|limi|walk|address/i.test(k)).map(([k,v])=>[k,plain(v)]))};}
