import 'core-js/actual/iterator/index.js';
import {Capacitor,CapacitorHttp} from '@capacitor/core';
import {Preferences} from '@capacitor/preferences';
import {Browser} from '@capacitor/browser';
import {App} from '@capacitor/app';
import {extractText} from 'unpdf';
import seed from '../src/data/seed.json';
import {setSourceTransport} from '../src/sources.js';
import {makeNativeTransport,abortable} from './http.js';
import {createPhoneDirectory} from './directory.js';

async function boot(){
 if(!Capacitor.isNativePlatform())throw new Error('此安装包需要在安卓或 iPhone App 内运行；普通浏览器预览不能代替原生网络接口。');
 window.__ABC_NATIVE__=true;
 const uiData={};
 for(const key of ['abc-favorites','abc-catalog']){try{const result=await Preferences.get({key:'ui-'+key});if(result.value)uiData[key]=JSON.parse(result.value);}catch{}}
 window.__ABC_NATIVE_STORAGE__={get:(key,fallback)=>uiData[key]??fallback,set:(key,value)=>{uiData[key]=value;Preferences.set({key:'ui-'+key,value:JSON.stringify(value)}).catch(()=>{document.getElementById('sync').textContent+=' · 手机缓存写入失败';});}};
 setSourceTransport(makeNativeTransport(options=>CapacitorHttp.request(options)));
 const directory=createPhoneDirectory({seed,
  read:async key=>{const result=await Preferences.get({key:'abc-directory-'+key});return result.value?JSON.parse(result.value):null;},
  write:async(key,data)=>Preferences.set({key:'abc-directory-'+key,value:JSON.stringify(data)}),
  extract:async bytes=>(await extractText(bytes,{mergePages:true})).text
 });
 const originalFetch=window.fetch.bind(window);
 window.fetch=(input,init={})=>{
  const url=new URL(typeof input==='string'||input instanceof URL?String(input):input.url,location.href);
  if(url.protocol===location.protocol&&url.host===location.host&&url.pathname.startsWith('/api/')){
   return abortable(directory.handle(new Request('https://phone.internal'+url.pathname+url.search,{method:init.method||'GET'})),init.signal);
  }
  return originalFetch(input,init);
 };
 document.documentElement.classList.add('native-app');
 await import('../web/app.js');
 document.getElementById('install').classList.add('hidden');
 document.querySelector('footer').textContent='手机独立运行 · 非农行官方应用 · 权益以官方实时规则为准';
 document.addEventListener('click',event=>{
  const anchor=event.target.closest('a[href]');if(!anchor)return;
  const href=anchor.getAttribute('href');if(!/^https:\/\//i.test(href||''))return;
  event.preventDefault();Browser.open({url:anchor.href}).catch(()=>{document.getElementById('sync').textContent='无法打开官方页面，请稍后重试。';});
 });
 App.addListener('appStateChange',({isActive})=>{if(isActive&&!document.getElementById('refresh').disabled)document.getElementById('refresh').click();});
 if(Capacitor.getPlatform()==='android')App.addListener('backButton',()=>{const modal=document.getElementById('modal');if(modal.open)modal.close();else App.minimizeApp();});
}
boot().catch(error=>{document.getElementById('sync').textContent='手机应用初始化失败';document.getElementById('sync').className='sync warning';document.getElementById('results').textContent=error.message;document.getElementById('results').setAttribute('aria-busy','false');});
