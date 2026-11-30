const HOSTS=new Set(['www.abchina.com','www.abchina.com.cn','h5-quanyi.dragonpass.com.cn']);
export function nativeOptions(input,init={}){
 const url=new URL(String(input));if(url.protocol!=='https:'||!HOSTS.has(url.hostname)||url.username||url.password)throw new Error('仅允许读取农行及官网指定服务商的 HTTPS 数据');
 const headers=Object.fromEntries(new Headers(init.headers||{}));let data=init.body;
 if(typeof data==='string'&&headers['content-type']?.includes('application/json'))data=JSON.parse(data);
 return {url:url.href,method:init.method||'GET',headers,data,responseType:/\.pdf$/i.test(url.pathname)?'arraybuffer':'text',connectTimeout:18000,readTimeout:18000,disableRedirects:false};
}
export function nativeResponse(value,responseType){
 const headers=new Headers();for(const [key,val] of Object.entries(value.headers||{}))headers.set(key,Array.isArray(val)?val.join(', '):String(val));
 const status=Number(value.status);if(!Number.isInteger(status)||status<200||status>599)throw new Error('手机网络请求返回了异常状态');
 let body=null;
 if(![204,205,304].includes(status)){
  const isJson=(headers.get('content-type')||'').includes('json');
  if(responseType==='arraybuffer'&&!isJson&&typeof value.data==='string'){
   const text=value.data.replace(/^data:[^;]+;base64,/, '');const binary=atob(text);body=Uint8Array.from(binary,c=>c.charCodeAt(0));
  }else body=typeof value.data==='string'?value.data:JSON.stringify(value.data??null);
 }
 return new Response(body,{status,headers});
}
export function abortable(promise,signal){
 if(!signal)return promise;
 if(signal.aborted)return Promise.reject(signal.reason||new DOMException('操作已取消','AbortError'));
 return new Promise((resolve,reject)=>{const cancel=()=>reject(signal.reason||new DOMException('操作已取消','AbortError'));signal.addEventListener('abort',cancel,{once:true});promise.then(resolve,reject).finally(()=>signal.removeEventListener('abort',cancel));});
}
export function makeNativeTransport(request){return async(url,init={})=>{const options=nativeOptions(url,init);const value=await abortable(request(options),init.signal);return nativeResponse(value,options.responseType);};}
