import {extractText} from 'unpdf';
import seed from './data/seed.json';
import html from '../web/index.html?text';
import css from '../web/style.css?text';
import client from '../web/app.js?text';
import sw from '../web/sw.js?text';
import {updateDomestic,updateOverseas,dragonpass,safeDetail} from './sources.js';
import {DP_ORIGIN} from './model.js';
const memory={};const running={};
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin'};
function json(value,status=200){return new Response(JSON.stringify(value),{status,headers:{...headers,'Content-Type':'application/json; charset=utf-8'}});}
function asset(body,type,extra={}){return new Response(body,{headers:{...headers,'Content-Type':type,...extra}});}
async function cached(name){
 if(memory[name])return memory[name];
 try{if(typeof caches!=='undefined'){const r=await caches.default.match('https://abc-directory-cache.internal/v3/'+name);if(r)return memory[name]=await r.json();}}catch{}
 return seed[name];
}
async function sync(name,ctx){
 if(running[name])return running[name];
 running[name]=(async()=>{const previous=await cached(name);try{
  const next=name==='domestic'?await updateDomestic(previous,async bytes=>(await extractText(bytes,{mergePages:true})).text):await updateOverseas(previous);
  memory[name]=next;
  if(typeof caches!=='undefined')ctx.waitUntil(caches.default.put('https://abc-directory-cache.internal/v3/'+name,new Response(JSON.stringify(next),{headers:{'Cache-Control':'public,max-age=604800','Content-Type':'application/json'}})).catch(()=>{}));
  return next;
 }catch(e){return {...previous,status:'stale',attemptedAt:new Date().toISOString(),error:e.message};}
 finally{delete running[name];}})();return running[name];
}
function expose(source){const {documents,...rest}=source;const expired=!!source.validUntil&&new Date(Date.now()+8*3600e3).toISOString().slice(0,10)>source.validUntil;return {...rest,expired,documents:documents?{details:documents.details.url,cards:documents.cards.url}:undefined};}
const icon=`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" rx="108" fill="#007d61"/><path d="M91 268v-38l119 12 50-130h32l-14 131 105 14c25 4 25 24 0 28l-105 14 14 101h-32l-50-100z" fill="white"/></svg>`;
export default {async fetch(request,env={},ctx={waitUntil:()=>{}}){
 const url=new URL(request.url);
 try{
  if(request.method!=='GET')return json({error:'仅支持读取'},405);
  if(url.pathname==='/api/catalog'){
   const [domestic,overseas]=await Promise.all([sync('domestic',ctx),sync('overseas',ctx)]);
   return json({domestic:expose(domestic),overseas:expose(overseas),queriedAt:new Date().toISOString(),coverage:'农行公开境内名单与指定境外权益网络'});
  }
  if(url.pathname==='/api/lounges'){
   const station=url.searchParams.get('station');const current=await cached('overseas');
   if(!/^[A-Za-z0-9_-]{1,40}$/.test(station||'')||!current.items.some(x=>x.stationCode===station))return json({error:'无效机场'},400);
   const data=await dragonpass('lounge',current.product,{stationCode:station});
   const list=data.lounge?.netWorks||[];
   return json({items:list.map(x=>({code:x.networkCode,name:x.networkName,terminal:x.terminalName,security:x.securityTypeName,departures:x.departureTypeDesc,status:x.loungeStatus,facilities:(x.serviceInfoItemList||[]).map(y=>y.name)})),checkedAt:new Date().toISOString(),sourceUrl:`${DP_ORIGIN}/#/verification/stationDetail?${new URLSearchParams({...current.product,stationCode:station,stationName:current.items.find(x=>x.stationCode===station).airport})}`});
  }
  if(url.pathname==='/api/lounge'){
   const code=url.searchParams.get('code'),station=url.searchParams.get('station');const current=await cached('overseas');
   if(!/^N[0-9A-Za-z_-]{1,35}$/.test(code||'')||!current.items.some(x=>x.stationCode===station))return json({error:'无效贵宾厅'},400);
   const data=await dragonpass('detail',current.product,{serviceCode:code,networkCode:code,stationCode:station});
   return json({detail:safeDetail(data),checkedAt:new Date().toISOString()});
  }
  if(url.pathname==='/app.js')return asset(client,'text/javascript; charset=utf-8');
  if(url.pathname==='/style.css')return asset(css,'text/css; charset=utf-8');
  if(url.pathname==='/sw.js')return asset(sw,'text/javascript; charset=utf-8',{'Service-Worker-Allowed':'/'});
  if(url.pathname==='/icon.svg')return asset(icon,'image/svg+xml');
  if(url.pathname==='/icon-192.png'||url.pathname==='/icon-512.png')return asset(Uint8Array.from(atob(url.pathname.includes('192')?ICON_192:ICON_512),c=>c.charCodeAt(0)),'image/png');
  if(url.pathname==='/manifest.webmanifest')return json({id:'/',name:'农行贵宾厅查询',short_name:'贵宾厅查询',lang:'zh-CN',start_url:'/',scope:'/',display:'standalone',background_color:'#ffffff',theme_color:'#007d61',icons:[{src:'/icon-192.png',sizes:'192x192',type:'image/png',purpose:'any maskable'},{src:'/icon-512.png',sizes:'512x512',type:'image/png',purpose:'any maskable'}]});
  if(url.pathname==='/')return asset(html,'text/html; charset=utf-8',{'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'self'"});
  return json({error:'页面不存在'},404);
 }catch(e){return json({error:e.message||'数据读取失败'},502);}
}};
