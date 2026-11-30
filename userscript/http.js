const HOSTS=new Set(['www.abchina.com','www.abchina.com.cn','h5-quanyi.dragonpass.com.cn']);
export function userscriptOptions(input,init={}){
 const url=new URL(String(input));
 if(url.protocol!=='https:'||!HOSTS.has(url.hostname)||url.username||url.password)throw new Error('只允许读取农行及官网指定服务商的 HTTPS 数据');
 const headers=Object.fromEntries(new Headers(init.headers||{}));
 delete headers['user-agent'];
 return {url:url.href,method:init.method||'GET',headers,data:init.body,responseType:/\.pdf$/i.test(url.pathname)?'arraybuffer':'text',timeout:18000,anonymous:true};
}
export async function userscriptResponse(value,responseType){
 const headers=new Headers();
 for(const line of String(value.responseHeaders||'').split(/\r?\n/)){const colon=line.indexOf(':');if(colon>0)headers.append(line.slice(0,colon).trim(),line.slice(colon+1).trim());}
 const status=Number(value.status);
 if(!Number.isInteger(status)||status<200||status>599)throw new Error('脚本管理器返回了异常网络状态');
 let body=null;
 if(![204,205,304].includes(status)){
  body=value.response??value.responseText??'';
  if(responseType==='arraybuffer'){
   if(typeof body?.arrayBuffer==='function')body=await body.arrayBuffer();
   if(Object.prototype.toString.call(body)!=='[object ArrayBuffer]'&&!ArrayBuffer.isView(body))throw new Error('当前脚本管理器未正确返回 PDF 二进制，请更新管理器后重试');
  }else if(typeof body!=='string')body=JSON.stringify(body);
 }
 return new Response(body,{status,headers});
}
export function makeUserscriptTransport(request){
 return (url,init={})=>new Promise((resolve,reject)=>{
  let options;try{options=userscriptOptions(url,init);}catch(error){reject(error);return;}
  const signal=init.signal;if(signal?.aborted){reject(signal.reason||new DOMException('操作已取消','AbortError'));return;}
  let handle,done=false,timer;
  const finish=(error,value)=>{if(done)return;done=true;clearTimeout(timer);signal?.removeEventListener('abort',cancel);if(error)reject(error);else resolve(value);};
  const cancel=()=>{finish(signal?.reason||new DOMException('操作已取消','AbortError'));handle?.abort?.();};
  signal?.addEventListener('abort',cancel,{once:true});
  timer=setTimeout(()=>{finish(new Error('官网请求超时'));handle?.abort?.();},19000);
  try{handle=request({...options,onload:value=>userscriptResponse(value,options.responseType).then(value=>finish(null,value),finish),onerror:()=>finish(new Error('无法连接官方来源，请检查网络与扩展网站访问权限')),ontimeout:()=>finish(new Error('官网请求超时')),onabort:()=>finish(new DOMException('操作已取消','AbortError'))});
   // Both promise-based GM APIs and callback-based legacy APIs are supported.
   if(typeof handle?.then==='function')handle.then(value=>{if(value&&value.status)userscriptResponse(value,options.responseType).then(value=>finish(null,value),finish);},finish);
  }catch(error){finish(error);}
 });
}