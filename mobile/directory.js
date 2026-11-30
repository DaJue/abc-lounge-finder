import {updateDomestic,updateOverseas,dragonpass,safeDetail} from '../src/sources.js';
import {DP_ORIGIN} from '../src/model.js';

export function createPhoneDirectory({seed,read,write,extract,updates={domestic:updateDomestic,overseas:updateOverseas},queryDragonpass=dragonpass}){
 const memory={},pending={};
 async function current(key){
  if(memory[key])return memory[key];
  try{const item=await read(key);if(item&&item.source===key&&Array.isArray(item.items)&&Array.isArray(item.cards))return memory[key]=item;}catch{}
  return memory[key]=seed[key];
 }
 async function sync(key){
  if(pending[key])return pending[key];
  pending[key]=(async()=>{const old=await current(key);try{
   const next=key==='domestic'?await updates[key](old,extract):await updates[key](old);
   memory[key]=next;
   try{await write(key,next);}catch{next.storageWarning='名单检查成功，但手机未能保存新的离线缓存';}
   return next;
  }catch(error){return {...old,status:'stale',attemptedAt:new Date().toISOString(),error:error.message};}
  finally{delete pending[key];}})();return pending[key];
 }
 function expose(source){const {documents,...rest}=source;return {...rest,expired:!!source.validUntil&&new Date(Date.now()+8*3600e3).toISOString().slice(0,10)>source.validUntil,documents:documents?{details:documents.details.url,cards:documents.cards.url}:undefined};}
 const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}});
 return {async handle(input){
  const request=input instanceof Request?input:new Request(input);const url=new URL(request.url);
  if(request.method!=='GET')return json({error:'仅支持读取'},405);
  try{
   if(url.pathname==='/api/catalog'){
    const [domestic,overseas]=await Promise.all([sync('domestic'),sync('overseas')]);
    return json({domestic:expose(domestic),overseas:expose(overseas),queriedAt:new Date().toISOString(),coverage:'手机直接读取官方公开名单'});
   }
   if(['/api/lounges','/api/lounge'].includes(url.pathname)){
    const overseas=await current('overseas'),station=url.searchParams.get('station');
    const airport=overseas.items.find(x=>x.stationCode===station);
    if(!airport||!/^[A-Za-z0-9_-]{1,40}$/.test(station||''))return json({error:'无效机场'},400);
    if(url.pathname==='/api/lounges'){
     const data=await queryDragonpass('lounge',overseas.product,{stationCode:station});
     return json({items:(data.lounge?.netWorks||[]).map(x=>({code:x.networkCode,name:x.networkName,terminal:x.terminalName,security:x.securityTypeName,departures:x.departureTypeDesc,status:x.loungeStatus,facilities:(x.serviceInfoItemList||[]).map(y=>y.name)})),checkedAt:new Date().toISOString(),sourceUrl:`${DP_ORIGIN}/#/verification/stationDetail?${new URLSearchParams({...overseas.product,stationCode:station,stationName:airport.airport})}`});
    }
    const code=url.searchParams.get('code');if(!/^N[0-9A-Za-z_-]{1,35}$/.test(code||''))return json({error:'无效贵宾厅'},400);
    const data=await queryDragonpass('detail',overseas.product,{serviceCode:code,networkCode:code,stationCode:station});
    return json({detail:safeDetail(data),checkedAt:new Date().toISOString()});
   }
   return json({error:'查询路径不存在'},404);
  }catch(error){return json({error:error.message||'手机查询失败'},502);}
 }};
}
