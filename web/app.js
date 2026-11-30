const $=id=>document.getElementById(id);
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>s.toLowerCase().replace(/[\s（()）]/g,'').replace(/芯片版|版/g,'');
function cardMatch(a,b){if(norm(a)===norm(b))return true;return /visa.*尊然白金|visa.*版尊然白金/.test(a.toLowerCase())&&/visa.*尊然白金|visa.*版尊然白金/.test(b.toLowerCase())&&((/精粹/.test(a)&&/精粹/.test(b))||(/典藏/.test(a)&&/典藏/.test(b)))&&!/套卡/.test(a+b);}
const VISA='Visa YES 育见白金卡（教育工作者版）';
const OFFICIAL_DOMESTIC='https://www.abchina.com.cn/cn/CreditCard/CardServices/AirportVIP/';
const OFFICIAL_OVERSEAS='https://www.abchina.com/cn/PersonalServices/ABCPromotion/National/jwgb20260702.htm';
const state={scope:'domestic',card:'',country:'',city:'',airport:'',q:'',onlyFavorites:false,limit:24,catalog:null,busy:false};
const storage={get(key,fallback){if(window.__ABC_NATIVE_STORAGE__)return window.__ABC_NATIVE_STORAGE__.get(key,fallback);try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}},set(key,value){if(window.__ABC_NATIVE_STORAGE__){window.__ABC_NATIVE_STORAGE__.set(key,value);return;}try{localStorage.setItem(key,JSON.stringify(value));}catch{}}};
const favorites=new Set(storage.get('abc-favorites',[]));
state.catalog=storage.get('abc-catalog',null);
if(state.catalog)for(const s of ['domestic','overseas'])if(state.catalog[s])state.catalog[s]={...state.catalog[s],status:'stale',error:'尚未完成本次更新'};
let revision=0,modalRevision=0,installPrompt=null,lastFocus=null;
const when=iso=>iso?new Intl.DateTimeFormat('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(iso)):'尚未成功更新';
const fullWhen=iso=>iso?new Date(iso).toLocaleString('zh-CN',{hour12:false}):'未知';
function allItems(){return ['domestic','overseas'].flatMap(sourceKey=>(state.catalog?.[sourceKey]?.items||[]).map(x=>({...x,sourceKey,key:sourceKey+':'+x.id})));}
function supports(source){return !state.card||state.catalog?.[source]?.cards.some(c=>cardMatch(c.name,state.card));}
function baseItems(){return allItems().filter(x=>x.scope===state.scope&&supports(x.sourceKey));}
function selectOptions(id,items,placeholder,selected){$(id).innerHTML=`<option value="">${esc(placeholder)}</option>`+items.map(x=>`<option value="${esc(typeof x==='string'?x:x.value)}">${esc(typeof x==='string'?x:x.label)}</option>`).join('');$(id).value=selected;}
function unique(items){return [...new Set(items.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'zh-CN'));}
function rebuildFilters(){
 const cards=[VISA,...unique(['domestic','overseas'].flatMap(k=>state.catalog?.[k]?.cards?.map(c=>c.name)||[])).filter(c=>c!==VISA)];
 selectOptions('card',cards,'全部卡种／权益',state.card);
 const base=baseItems();const countries=unique(base.map(x=>x.country));
 if(state.country&&!countries.includes(state.country))state.country='';
 selectOptions('country',countries,'全部国家／地区',state.country);
 const byCountry=base.filter(x=>!state.country||x.country===state.country);const cities=unique(byCountry.map(x=>x.city));
 if(state.city&&!cities.includes(state.city))state.city='';
 selectOptions('city',cities,'全部城市',state.city);
 const byCity=byCountry.filter(x=>!state.city||x.city===state.city);
 if(state.airport&&!byCity.some(x=>x.key===state.airport))state.airport='';
 selectOptions('airport',byCity.sort((a,b)=>a.airport.localeCompare(b.airport,'zh-CN')).map(x=>({value:x.key,label:x.airport+(x.code?' · '+x.code:'')})),'全部机场',state.airport);
}
function showCardNote(){
 const note=$('card-note');let text='';let warning=false;
 if(state.card){
  const activeSources=['domestic','overseas'].filter(k=>supports(k)&&state.catalog?.[k]?.items.some(x=>x.scope===state.scope));
  if(!activeSources.length){text='当前接入的官方名单未明确确认此卡在该区域的权益。这不等同于已确认不可用，请通过农行掌银或客服核实。';warning=true;}
  else text='按官网公布的卡种范围筛选。各机场可能另有发卡分行、会员等级或航班限制，请查看详情。';
  if(/育见/.test(state.card))text+=' 当前对应的是教育工作者版；其他育见卡版本需另行核实。';
 }
 if(state.scope==='overseas')text+=(text?' ':'')+(state.catalog?.overseas?.summary||'境外列表对应农行指定高端产品权益，请核对官方使用规则。');
 if(state.catalog?.[state.scope]?.expired){text='当前接入的权益公告已到期，列表仅供地点参考；请通过官方渠道确认续期及资格。'+text;warning=true;}
 note.textContent=text;note.className='notice'+(warning?' warning':'')+(text?'':' hidden');
 $('official-link').href=state.scope==='domestic'?OFFICIAL_DOMESTIC:OFFICIAL_OVERSEAS;
}
function updateStatus(){
 const sources=['domestic','overseas'].map(k=>state.catalog?.[k]);const fresh=sources.filter(x=>x?.status==='fresh');const status=$('sync');
 status.className='sync'+(fresh.length===2?'':' warning');
 status.textContent=fresh.length===2?`本次查询前已检查境内、境外官方名单 · ${when(state.catalog.queriedAt)}`:sources.map((s,i)=>`${i===0?'境内':'境外'}：${s?.status==='fresh'?'更新成功':`更新失败，使用上次数据（${when(s?.checkedAt)}）`}`).join('；');
 const source=state.catalog?.[state.scope];
 $('source-time').textContent=`来源：${source?.label||'官方名单'} · 最近成功检查 ${when(source?.checkedAt)}${source?.validUntil?' · 权益有效至 '+source.validUntil:''}`;
}
function filtered(){const q=state.q.trim().toLocaleLowerCase();return baseItems().filter(x=>(!state.country||x.country===state.country)&&(!state.city||x.city===state.city)&&(!state.airport||x.key===state.airport)&&(!state.onlyFavorites||favorites.has(x.key))&&(!q||[x.airport,x.city,x.country,x.code,x.title,x.raw].some(t=>String(t||'').toLocaleLowerCase().includes(q))));}
const heart=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.7a5.5 5.5 0 0 0-7.8 0L12 5.8l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.5a5.5 5.5 0 0 0 0-7.8Z"/></svg>`;
function render(){
 if(!state.catalog)return;rebuildFilters();showCardNote();updateStatus();
 const items=filtered();$('count').textContent=`${items.length} 个机场`;
 $('favorite-toggle').setAttribute('aria-pressed',state.onlyFavorites);
 if(!items.length){
  const noCard=state.card&&!baseItems().length;
  $('results').innerHTML=`<div class="empty"><strong>${noCard?'暂无已确认的适用机场':'没有找到匹配的机场'}</strong>${noCard?'可切换区域，或查看全部卡种名单后向农行核实。':'试试其他国家、城市、机场名称或三字码。'}<br><button class="outline" data-action="reset">清除筛选，查看全部</button>${noCard&&state.scope==='domestic'&&supports('overseas')?'<button class="primary" data-action="switch-overseas">查询境外及港澳台</button>':''}</div>`;
 }else $('results').innerHTML=items.slice(0,state.limit).map(x=>`<article class="airport-row"><div class="airport-meta"><div class="eyebrow">${esc(x.scope==='domestic'?x.city:x.country+' · '+x.city)}</div><h3>${esc(x.airport)}</h3><span class="iata">${esc(x.code||'官方名单')}</span></div><div class="location"><span class="location-label">${x.sourceKey==='domestic'?'贵宾厅位置':'可用服务'}</span><span class="location-summary">${esc(x.location.replace(/\n/g,' ').replace(/^◆/,''))}</span><span class="tag">${esc(x.booking)}</span>${x.restricted?'<span class="tag restricted">有额外条件</span>':''}</div><div class="row-actions"><button class="primary details-button" data-action="details" data-key="${esc(x.key)}">查看详情</button><button class="icon-button" data-action="favorite" data-key="${esc(x.key)}" aria-label="${favorites.has(x.key)?'取消收藏':'收藏'}${esc(x.airport)}" aria-pressed="${favorites.has(x.key)}">${heart}</button></div></article>`).join('');
 $('results').setAttribute('aria-busy','false');$('more').classList.toggle('hidden',items.length<=state.limit);
}
function loading(){state.busy=true;$('refresh').disabled=true;$('search-button').disabled=true;$('count').textContent='更新中';$('source-time').textContent='正在为本次查询检查官方来源';if(state.catalog)showCardNote();$('results').setAttribute('aria-busy','true');$('results').innerHTML='<div class="empty">正在检查境内、境外官方名单…<br>完成后显示本次查询结果</div>';$('sync').className='sync loading';$('sync').textContent='查询前自动更新中…';$('more').classList.add('hidden');}
async function query(){
 const own=++revision;state.q=$('search').value;state.limit=24;loading();
 try{
  const response=await fetch('/api/catalog',{cache:'no-store',signal:AbortSignal.timeout(43000)});if(!response.ok)throw new Error('数据服务暂不可用');
  const next=await response.json();if(!next.domestic?.items||!next.overseas?.items)throw new Error('名单格式异常');
  if(own!==revision)return;
  // Prefer a newer successful device snapshot when a server instance falls back to its bundled baseline.
  for(const key of ['domestic','overseas'])if(next[key].status!=='fresh'&&state.catalog?.[key]&&new Date(state.catalog[key].checkedAt)>new Date(next[key].checkedAt))next[key]={...state.catalog[key],status:'stale',error:next[key].error,attemptedAt:next[key].attemptedAt};
  state.catalog=next;storage.set('abc-catalog',next);
 }catch(error){if(own!==revision)return;
  if(state.catalog)for(const key of ['domestic','overseas'])state.catalog[key]={...state.catalog[key],status:'stale',error:error.message,attemptedAt:new Date().toISOString()};
  else{$('sync').className='sync warning';$('sync').textContent='更新失败，当前设备还没有可用的历史名单。';$('results').innerHTML='<div class="empty"><strong>暂时无法连接数据来源</strong>请检查网络后重试，或直接查看农行官方说明。<br><button class="outline" data-action="retry">重新查询</button></div>';$('results').setAttribute('aria-busy','false');}
 }finally{if(own===revision){state.busy=false;$('refresh').disabled=false;$('search-button').disabled=false;if(state.catalog)render();}}
}
function openModal(title,kicker,body){modalRevision++;lastFocus=document.activeElement;$('modal-title').textContent=title;$('modal-kicker').textContent=kicker;$('modal-body').innerHTML=body;if(!$('modal').open)$('modal').showModal();$('modal').scrollTop=0;return modalRevision;}
function section(title,text){return text?`<section><h3>${esc(title)}</h3><p>${esc(text)}</p></section>`:'';}
function sourceLink(url,label='查看官方原文'){return `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)} ↗</a>`;}
async function details(key){
 const item=allItems().find(x=>x.key===key);if(!item)return;
 const source=state.catalog[item.sourceKey];
 if(item.sourceKey==='domestic'){
  openModal(item.airport,`${item.city} · ${item.code} · 农行境内机场贵宾服务`,Object.entries(item.fields).map(([k,v])=>section(k,v)).join('')+section('机场附加说明',item.title!==item.airport?item.title:'')+`<div class="note">适用卡种需同时满足官方产品列表和本机场的额外条件。${sourceLink(source.documents.details,'机场服务详情 PDF')} · ${sourceLink(source.documents.cards,'适用卡种 PDF')}<br>最近成功检查：${esc(fullWhen(source.checkedAt))}${source.status==='stale'?'<br>本次更新失败，以上为上次成功数据。':''}</div>`);
  return;
 }
 const turn=openModal(item.airport,`${item.country} · ${item.city} · ${item.code}`,`<p class="note">${esc(source.rule)}</p><p>正在读取本机场实时贵宾厅…</p>`);
 try{const r=await fetch('/api/lounges?station='+encodeURIComponent(item.stationCode),{cache:'no-store',signal:AbortSignal.timeout(24000)});const data=await r.json();if(!r.ok)throw new Error(data.error);if(turn!==modalRevision)return;
 $('modal-body').innerHTML=`<p class="note">${esc(source.rule)}</p>`+(data.items.length?data.items.map(l=>`<section class="lounge"><h3>${esc(l.name)}</h3><p>${esc([l.terminal,l.security,l.departures].filter(Boolean).join(' · '))}</p>${l.status?`<p>${esc(l.status)}</p>`:''}<button class="text-button" data-action="lounge" data-code="${esc(l.code)}" data-station="${esc(item.stationCode)}" data-name="${esc(l.name)}">位置、营业时间与使用条件 →</button><div id="detail-${esc(l.code)}"></div></section>`).join(''):'<p>来源未返回可用贵宾厅，请从官方入口核实。</p>')+`<p class="small">实时读取：${esc(fullWhen(data.checkedAt))} · ${sourceLink(data.sourceUrl,'服务商实时查询')}</p>`;
 }catch(e){if(turn===modalRevision)$('modal-body').innerHTML=`<p>实时详情读取失败：${esc(e.message)}。请从官网指定服务商页面查看。</p>${sourceLink('https://h5-quanyi.dragonpass.com.cn/#/verification/station?categoryType=SL&proCode='+encodeURIComponent(source.product.proCode)+'&tenantCode='+encodeURIComponent(source.product.tenantCode))}`;}
}
async function lounge(button){
 const turn=modalRevision;const target=$('detail-'+button.dataset.code);button.disabled=true;target.innerHTML='<p class="small">正在读取…</p>';
 try{const r=await fetch('/api/lounge?'+new URLSearchParams({code:button.dataset.code,station:button.dataset.station}),{cache:'no-store',signal:AbortSignal.timeout(24000)});const data=await r.json();if(!r.ok)throw new Error(data.error);if(turn!==modalRevision)return;const d=data.detail;
 target.innerHTML=section('位置',[d.terminal,d.security,d.address,d.location].filter(Boolean).join('\n'))+section('营业时间（机场当地时间）',d.hours||'来源未标注，请向现场核实')+section('服务设施',d.facilities.join('、'))+section('服务商说明',d.notice)+section('其他提示',d.tips)+`<p class="note">服务商页面可能显示通用规则。农行权益的服务时长、携伴条件以当前农行公告及持有权益凭证为准。位置和限制请再次核对权益二维码页面。</p>`;
 }catch(e){if(turn===modalRevision)target.innerHTML=`<p class="notice warning">详情读取失败：${esc(e.message)}</p>`;}finally{button.disabled=false;}
}
function about(){const c=state.catalog;openModal('数据与更新','来源透明 · 查询前自动检查',`<p>每次打开应用、提交搜索、更改卡种／国家／城市／机场或切换境内外时，先检查两个官方来源，再显示查询结果。加载更多和收藏仅操作已完成本次更新的结果。</p><p>境内：重新读取农行服务页及其当前 PDF 附件；附件未变时复用解析结果。境外：重新读取农行公告链接，再读取该权益的龙腾公开机场名单。更新失败不覆盖上次数据，并显示失败状态和最近成功检查时间。</p>`+['domestic','overseas'].map(key=>{const s=c?.[key];return `<section class="source-block"><h3>${key==='domestic'?'境内机场名单':'境外及港澳台名单'}</h3><p>${sourceLink(s?.url||(key==='domestic'?OFFICIAL_DOMESTIC:OFFICIAL_OVERSEAS))}</p><p>${esc(s?.items.length??'—')} 个机场 · ${s?.status==='fresh'?'本次检查成功':'本次未更新成功'}<br>最近成功检查：${esc(fullWhen(s?.checkedAt))}<br>内容最近变更：${esc(fullWhen(s?.updatedAt))}${s?.validUntil?'<br>权益公告有效至：'+esc(s.validUntil):''}${s?.error?'<br>更新信息：'+esc(s.error):''}</p>${s?.documents?'<p>'+sourceLink(s.documents.details,'境内机场服务详情 PDF')+'<br>'+sourceLink(s.documents.cards,'适用卡种 PDF')+'</p>':''}</section>`;}).join('')+'<p class="note">“全部”表示本应用已接入的这两份公开名单全部条目；其他消费达标券、分行专属及非公开权益未必覆盖。卡种筛选依据官方产品表与公告，不构成最终使用资格判断。未确认的卡种不推断适用。境外公告到期后明确提示待核实续期。</p><p>收藏和离线历史名单只保存在当前设备。离线查询无法检查更新，将明确显示上次成功数据。应用不收集银行卡号或农行登录信息。</p>');}
function toast(text){$('toast').textContent=text;$('toast').classList.remove('hidden');setTimeout(()=>$('toast').classList.add('hidden'),2400);}
function switchScope(scope){state.scope=scope;state.country=state.city=state.airport='';for(const tab of document.querySelectorAll('[data-scope]'))tab.setAttribute('aria-selected',tab.dataset.scope===scope);$('results-panel').setAttribute('aria-labelledby',scope+'-tab');rebuildFilters();query();}
$('search-form').addEventListener('submit',event=>{event.preventDefault();query();});
$('search').addEventListener('search',()=>{if(!$('search').value)query();});
for(const id of ['card','country','city','airport'])$(id).addEventListener('change',()=>{state[id]=$(id).value;if(id==='card'||id==='country')state.city=state.airport='';if(id==='city')state.airport='';rebuildFilters();query();});
for(const tab of document.querySelectorAll('[data-scope]')){tab.addEventListener('click',()=>switchScope(tab.dataset.scope));tab.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const scope=e.key==='Home'?'domestic':e.key==='End'?'overseas':state.scope==='domestic'?'overseas':'domestic';$(scope+'-tab').focus();switchScope(scope);}});}
$('refresh').addEventListener('click',query);
$('favorite-toggle').addEventListener('click',()=>{state.onlyFavorites=!state.onlyFavorites;state.limit=24;query();});
$('more').addEventListener('click',()=>{state.limit+=40;render();});
$('about').addEventListener('click',about);
$('visa-filter').addEventListener('click',()=>{state.card=VISA;rebuildFilters();query();});
$('close-modal').addEventListener('click',()=>$('modal').close());
$('modal').addEventListener('close',()=>{modalRevision++;lastFocus?.focus?.();});
$('modal').addEventListener('click',event=>{if(event.target===$('modal')){const r=$('modal').getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)$('modal').close();}});
document.addEventListener('click',event=>{const b=event.target.closest('[data-action]');if(!b)return;const action=b.dataset.action;if(action==='details')details(b.dataset.key);if(action==='lounge')lounge(b);if(action==='favorite'){const key=b.dataset.key;favorites.has(key)?favorites.delete(key):favorites.add(key);storage.set('abc-favorites',[...favorites]);render();}if(action==='reset'){state.card=state.country=state.city=state.airport=state.q='';state.onlyFavorites=false;$('search').value='';rebuildFilters();query();}if(action==='retry')query();if(action==='switch-overseas')switchScope('overseas');});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;});
$('install').addEventListener('click',async()=>{if(installPrompt){await installPrompt.prompt();const result=await installPrompt.userChoice;installPrompt=null;if(result.outcome==='accepted')toast('已添加到主屏幕');}else openModal('添加到主屏幕','安卓与 iPhone 均可使用','<h3>iPhone / iPad</h3><p>使用 Safari 打开本页面，点“分享”，再选“添加到主屏幕”。</p><h3>安卓</h3><p>使用 Chrome 或支持的浏览器打开本页面，在菜单中选择“安装应用”或“添加到主屏幕”。</p><p class="note">本地版本无需云端登录。手机需与电脑连接同一 Wi-Fi，并打开启动窗口显示的局域网地址；电脑上的服务需保持运行。普通 HTTP 局域网页面不支持完整的 PWA 离线安装，可添加主屏幕入口。</p>');});
window.addEventListener('online',()=>{if(!state.busy)query();});
if(!window.__ABC_NATIVE__&&'serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
if(state.catalog)rebuildFilters();query();
