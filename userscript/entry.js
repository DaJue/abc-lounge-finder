import 'core-js/actual/index.js';
import {extractText,getDocumentProxy} from 'unpdf';
import seed from '../src/data/seed.json';
import {DOMESTIC_URL} from '../src/model.js';
import {setSourceTransport} from '../src/sources.js';
import {createPhoneDirectory} from '../mobile/directory.js';
import {abortable} from '../mobile/http.js';
import {makeUserscriptTransport} from './http.js';
import {makeUserscriptStorage} from './storage.js';
import {setUIContext} from './ui-context.js';
import html from '../web/index.html?text';
import css from '../web/style.css?text';
import shellCss from './shell.css?text';

const LAUNCH=DOMESTIC_URL+'#abc-lounge';
const BROWSER=typeof __ABC_SCRIPT_BROWSER__==='string'?__ABC_SCRIPT_BROWSER__:'Edge';
const SHORTCUT_LAUNCH=BROWSER==='Safari'?LAUNCH:LAUNCH.replace('https://','microsoft-edge-https://');
const api=typeof GM==='object'?GM:{};
const get=typeof GM_getValue==='function'?GM_getValue:api.getValue?.bind(api);
const set=typeof GM_setValue==='function'?GM_setValue:api.setValue?.bind(api);
const request=typeof GM_xmlhttpRequest==='function'?GM_xmlhttpRequest:api.xmlHttpRequest?.bind(api);
const {read,write}=makeUserscriptStorage({get,set});
let started=false;

function shortcutHelp(root){
 root.getElementById('modal-title').textContent='桌面快捷方式';
 root.getElementById('modal-kicker').textContent='iPhone · 一键在 '+BROWSER+' 打开';
 root.getElementById('modal-body').innerHTML='<p>在 iPhone 的“快捷指令”中新建快捷指令，加入“URL”和“打开 URL”两个操作。URL 填下面的地址：</p><p><code style="user-select:all;word-break:break-all">'+SHORTCUT_LAUNCH+'</code></p><p>将快捷指令命名为“贵宾厅查询”，选择“添加到主屏幕”，再设置图标。'+(BROWSER==='Safari'?'请将默认浏览器设为 Safari，确保快捷指令在 Safari 中打开。':'')+'以后点击桌面图标，'+BROWSER+' 会打开查询入口，脚本自动显示本界面。</p><p class="note">此入口在 '+BROWSER+' 内运行，保留浏览器工具栏。请使用普通浏览器窗口，独立网页 App 窗口不保证运行脚本扩展。首次打开仍需要加载官网入口；完全断网时能否重新启动取决于浏览器网页缓存。</p>';
 root.getElementById('modal').showModal();
}
async function launch(){
 if(started||document.getElementById('abc-lounge-shell'))return;started=true;
 const host=document.createElement('div');host.id='abc-lounge-shell';
 host.style.cssText='all:initial!important;position:fixed!important;inset:0!important;z-index:2147483647!important;display:block!important;overflow:hidden!important;height:100%!important;min-height:0!important;background:white!important;color:#123d32!important;';
 if(CSS.supports('height','100dvh'))host.style.setProperty('height','100dvh','important');
 const root=host.attachShadow({mode:'open'});
 const style=document.createElement('style');
 // Keep scrolling inside the shadow tree: the host's !important reset must not reset it.
 style.textContent=css.replace(':root{','.abc-shell{').replace('body{margin:0}', '.abc-shell{margin:0}')+'\n'+shellCss;
 const scroller=document.createElement('div');scroller.id='abc-lounge-scroll';scroller.className='abc-scroll';scroller.tabIndex=0;scroller.setAttribute('role','region');scroller.setAttribute('aria-label','贵宾厅查询内容');
 const shell=document.createElement('div');shell.className='abc-shell';shell.lang='zh-CN';
 shell.innerHTML=html.match(/<body>([\s\S]*?)<script /)[1];
 scroller.append(shell);root.append(style,scroller);document.documentElement.append(host);document.documentElement.style.overflow='hidden';if(document.body){document.body.style.overflow='hidden';document.body.inert=true;}window.addEventListener('hashchange',()=>{if(location.hash!=='#abc-lounge')location.reload();});
 document.getElementById('abc-lounge-startup')?.remove();
 document.title='农行贵宾厅查询';
 let viewport=document.querySelector('meta[name="viewport"]');if(!viewport){viewport=document.createElement('meta');viewport.name='viewport';document.head.append(viewport);}viewport.content='width=device-width,initial-scale=1,viewport-fit=cover';
 const brand=root.querySelector('.brand');brand.href=LAUNCH;brand.addEventListener('click',e=>{e.preventDefault();scroller.scrollTo({top:0,behavior:'smooth'});});
 const install=root.getElementById('install');install.innerHTML='<span aria-hidden="true">↗</span> 桌面快捷方式';install.addEventListener('click',event=>{event.stopImmediatePropagation();shortcutHelp(root);},true);
 root.querySelector('footer').textContent='手机浏览器内运行 · '+BROWSER+' 脚本 v1.1.1 · 非农行官方应用 · 权益以官方实时规则为准';
 root.getElementById('sync').textContent='脚本已启动，正在读取本机缓存…';
 try{
  if(!get||!set||!request)throw new Error('请通过油猴、暴力猴、脚本猫或 Userscripts 运行，并授权联网与本地存储接口。');
  const uiData={};for(const key of ['abc-favorites','abc-catalog']){try{uiData[key]=await read('ui:'+key);}catch{}}
  const storage={get:(key,fallback)=>uiData[key]??fallback,set:(key,value)=>{uiData[key]=value;write('ui:'+key,value).catch(()=>{root.getElementById('sync').textContent+=' · 本地缓存保存失败';});}};
  setSourceTransport(makeUserscriptTransport(request));
  const directory=createPhoneDirectory({seed,read:key=>read('directory:'+key),write:(key,value)=>write('directory:'+key,value),extract:async bytes=>{const pdf=await getDocumentProxy(bytes,{isEvalSupported:false,useWorkerFetch:false,disableFontFace:true});try{return (await extractText(pdf,{mergePages:true})).text;}finally{await pdf.loadingTask.destroy();}}});
  setUIContext({root,storage,fetch:(input,init={})=>{const url=new URL(String(input),'https://query.internal');if(url.origin!=='https://query.internal'||!url.pathname.startsWith('/api/'))return Promise.reject(new Error('无效查询路径'));return abortable(directory.handle(new Request(url.href,{method:init.method||'GET'})),init.signal);}});
  await import('../web/app.js');
 }catch(error){root.getElementById('sync').textContent='查询脚本初始化失败';root.getElementById('sync').className='sync warning';root.getElementById('results').textContent=error.message;root.getElementById('results').setAttribute('aria-busy','false');root.getElementById('close-modal').onclick=()=>root.getElementById('modal').close();}
}
function boot(){
 document.getElementById('abc-lounge-startup')?.remove();
 if(location.hash==='#abc-lounge'){launch();return;}
 const button=document.createElement('button');button.id='abc-lounge-launch';button.textContent='贵宾厅查询';button.type='button';button.style.cssText='position:fixed;right:16px;bottom:24px;z-index:2147483646;padding:13px 18px;background:#007d61;color:#fff;border:0;border-radius:12px;font:600 15px sans-serif;box-shadow:0 4px 18px #0003';button.addEventListener('click',()=>{location.hash='abc-lounge';button.remove();launch();});document.documentElement.append(button);
 window.addEventListener('hashchange',()=>{if(location.hash==='#abc-lounge'){button.remove();launch();}});
}
boot();