export const DOMESTIC_URL = 'https://www.abchina.com.cn/cn/CreditCard/CardServices/AirportVIP/';
export const OVERSEAS_URL = 'https://www.abchina.com/cn/PersonalServices/ABCPromotion/National/jwgb20260702.htm';
export const DP_ORIGIN = 'https://h5-quanyi.dragonpass.com.cn';
export const DEFAULT_PRODUCT = { categoryType: 'SL', proCode: 'SL1184003001', tenantCode: '1184' };
export const DP_URL = `${DP_ORIGIN}/#/verification/station?${new URLSearchParams(DEFAULT_PRODUCT)}`;
export const OVERSEAS_CARDS = ['Visa 全球支付尊享白金卡', 'Visa 尊然白金卡（精粹芯片版）', 'Visa 尊然白金卡（典藏芯片版）', 'Visa YES 育见白金卡（教育工作者版）'];

// Airport codes supplement the bank's Chinese airport names; they never determine eligibility.
const AIRPORTS = [
 ['北京首都','北京','PEK'],['北京大兴','北京','PKX'],['包头','包头','BAV'],['满洲里','满洲里','NZH'],['呼和浩特','呼和浩特','HET'],['赤峰','赤峰','CIF'],['西双版纳','西双版纳','JHG'],['昆明','昆明','KMG'],['腾冲','腾冲','TCZ'],['成都双流','成都','CTU'],['重庆','重庆','CKG'],['兰州','兰州','LHW'],['福州','福州','FOC'],['泉州','泉州','JJN'],['厦门','厦门','XMN'],['深圳','深圳','SZX'],['桂林','桂林','KWL'],['南宁','南宁','NNG'],['贵阳','贵阳','KWE'],['杭州','杭州','HGH'],['温州','温州','WNZ'],['宁波','宁波','NGB'],['济南','济南','TNA'],['合肥','合肥','HFE'],['青岛','青岛','TAO'],['南昌','南昌','KHN'],['赣州','赣州','KOW'],['上海虹桥','上海','SHA'],['上海浦东','上海','PVG'],['沈阳','沈阳','SHE'],['天津','天津','TSN'],['太原','太原','TYN'],['武汉','武汉','WUH'],['宜昌','宜昌','YIH'],['长沙','长沙','CSX'],['乌鲁木齐','乌鲁木齐','URC'],['新疆红旗坡','阿克苏','AKU'],['青海玉树','玉树','YUS'],['青海曹家堡','西宁','XNN'],['拉萨','拉萨','LXA'],['郑州','郑州','CGO'],['哈尔滨','哈尔滨','HRB'],['石家庄','石家庄','SJW'],['长春','长春','CGQ'],['西安','西安','XIY'],['广州','广州','CAN'],['珠海','珠海','ZUH'],['揭阳','揭阳','SWA'],['惠州','惠州','HUZ'],['银川','银川','INC'],['大连','大连','DLC'],['湛江','湛江','ZHA']
];
export function plain(value = '') {
 return String(value).replace(/<br\s*\/?\s*>/gi,'\n').replace(/<\/(?:p|div|li)>/gi,'\n').replace(/<[^>]*>/g,'').replace(/&nbsp;|&#160;/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/\u0000/g,'').trim();
}
export function findDocumentLinks(html, base = DOMESTIC_URL) {
 const links = [...html.matchAll(/<a[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)].map(m=>({url:new URL(m[1],base).href,text:plain(m[2])}));
 const details=links.find(x=>/机场贵宾.*服务详情/.test(x.text));
 const cards=links.find(x=>/机场贵宾.*产品列表/.test(x.text));
 if(!details||!cards) throw new Error('官网名单链接结构发生变化，未覆盖现有数据');
 for(const link of [details,cards]) if(!/^https:\/\/www\.abchina\.com(?:\.cn)?\/.*\.pdf$/i.test(link.url)) throw new Error('名单附件不在农行官方域名');
 return {details:details.url,cards:cards.url};
}
function cleanText(t){return t.replace(/^\s*\d{1,3}\s*$/gm,'').replace(/\r/g,'').replace(/\n{3,}/g,'\n\n').trim();}
export function parseDomestic(text) {
 const content=cleanText(text); const matches=[]; let expected=1;
 for(const m of content.matchAll(/^(\d{1,3})[.．、]\s*([^\n]*机场[^\n]*)/gm)) if(+m[1]===expected){matches.push({index:m.index,number:expected});expected++;}
 if(matches.length<20) throw new Error('境内 PDF 解析异常，保留原名单');
 return matches.map((m,i)=>{
  const block=content.slice(m.index,matches[i+1]?.index??content.length).trim();
  const titleEnd=block.indexOf('贵宾室位置');
  const title=block.slice(0,titleEnd>0?titleEnd:block.indexOf('\n')).replace(/^\d+[.．、]\s*/,'').replace(/\s+/g,'');
  const airport=title.replace(/[（(].*$/,'');
  const meta=AIRPORTS.find(x=>airport.includes(x[0]));
  const fields={}; const re=/(贵宾室位置|服务时间|使用方式|服务内容|携带宾客礼遇|备注|注)[：:]/g; const sections=[...block.matchAll(re)];
  for(let n=0;n<sections.length;n++){const p=sections[n];const value=block.slice(p.index+p[0].length,sections[n+1]?.index??block.length).trim();fields[p[1]]=fields[p[1]]?fields[p[1]]+'\n'+value:value;}
  const how=fields['使用方式']||'';
  return {id:`domestic-${m.number}`,scope:'domestic',airport,city:meta?.[1]||airport.replace(/(?:国际)?机场$/,''),code:meta?.[2]||'',country:'中国内地',region:(title.match(/[（(]([^）)]+)[）)]/)||[])[1]||'',title,fields,location:fields['贵宾室位置']||'',hours:fields['服务时间']||'',booking:/无需预约/.test(how)?'无需预约':/预约/.test(how)?'需预约':'查看使用方式',restricted:/仅限|仅针对|仅面向|仅支持/.test(block),raw:block};
 });
}
export function parseCards(text){
 const cards=[];
 for(const line of text.split('\n')){const m=line.match(/^(.+?)\s+机场贵宾\s+/);if(m)cards.push({name:m[1].trim(),rule:line.slice(m[0].length).trim()});}
 if(cards.length<10)throw new Error('卡种表解析异常，保留原适用卡种');
 return cards;
}
export function parseStations(data){
 if(!Array.isArray(data)||data.length<20)throw new Error('境外名单返回异常，保留原名单');
 const seen=new Set();
 return data.filter(s=>s.stationType==='airport'&&!seen.has(s.stationCode)&&seen.add(s.stationCode)).map(s=>({id:s.stationCode,scope:s.trafficSiteAround==='domestic'?'domestic':'overseas',airport:s.stationName,city:s.city||'',country:s.country==='中国'?({'HKG':'中国香港','MFM':'中国澳门','TPE':'中国台湾','TSA':'中国台湾','KHH':'中国台湾'}[s.iataCode]||'中国'):s.country||'未标注',code:s.iataCode||'',stationCode:s.stationCode,location:'查看可用贵宾厅、航站楼和位置',booking:'须先领取权益凭证',source:'dragonpass'}));
}
export function extractProduct(html){
 const m=html.replace(/&amp;/g,'&').match(/https:\/\/h5-quanyi\.dragonpass\.com\.cn\/[^\s<>"']*proCode=[^\s<>"']+/);
 if(!m)throw new Error('农行境外公告的服务商链接已变化');
 const url=new URL(m[0]); const query=new URLSearchParams(url.hash.split('?')[1]||url.search);
 const product={categoryType:query.get('categoryType'),proCode:query.get('proCode'),tenantCode:query.get('tenantCode')};
 if(product.categoryType!=='SL'||!product.proCode||!product.tenantCode)throw new Error('官方境外名单参数不完整');
 return product;
}
export function expiryFrom(html){const t=plain(html);const m=t.match(/(20\d{2})年(\d{1,2})月(\d{1,2})日至(20\d{2})年(\d{1,2})月(\d{1,2})日/);return m?`${m[4]}-${m[5].padStart(2,'0')}-${m[6].padStart(2,'0')}`:null;}
export function overseasCardsFrom(html){const text=plain(html);const block=text.match(/二、\s*服务对象\s*([\s\S]*?)三、\s*服务内容/);if(!block)throw new Error('境外公告适用卡种结构发生变化');const prefix=block[1].split(/主卡|持卡人/)[0];const names=prefix.split(/[、，,]/).map(s=>s.trim().replace(/^Visa\s*/i,'Visa ').replace(/YES\s*育见/,'YES 育见')).filter(s=>s&&/卡/.test(s));if(names.length<1)throw new Error('境外公告未返回可识别的适用卡种');return names.map(name=>({name}));}
export function normalCard(s){return s.toLowerCase().replace(/[\s（()）]/g,'').replace(/芯片版|版/g,'');}
export function cardMatch(a,b){if(normalCard(a)===normalCard(b))return true;return /visa.*尊然白金|visa.*版尊然白金/.test(a.toLowerCase())&&/visa.*尊然白金|visa.*版尊然白金/.test(b.toLowerCase())&&((/精粹/.test(a)&&/精粹/.test(b))||(/典藏/.test(a)&&/典藏/.test(b)))&&!/套卡/.test(a+b);}
