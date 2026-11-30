// A stalled extension storage call must not leave the query screen loading forever.
export function makeUserscriptStorage({get,set,timeout=4000}){
 const keyPrefix='abc-lounge-v1:';
 const bounded=operation=>new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(new Error('扩展本地存储超时，请重新打开 Userscripts 菜单后刷新')),timeout);
  Promise.resolve().then(operation).then(resolve,reject).finally(()=>clearTimeout(timer));
 });
 return {
  async read(key){const value=await bounded(()=>get(keyPrefix+key,null));return typeof value==='string'?JSON.parse(value):value;},
  write:(key,value)=>bounded(()=>set(keyPrefix+key,JSON.stringify(value)))
 };
}
