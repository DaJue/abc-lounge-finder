let current;
export function setUIContext(context){current=context;}
export const uiDocument={
 getElementById:id=>current.root.getElementById(id),
 querySelector:selector=>current.root.querySelector(selector),
 querySelectorAll:selector=>current.root.querySelectorAll(selector),
 addEventListener:(...args)=>current.root.addEventListener(...args),
 get activeElement(){return current.root.activeElement;}
};
export const uiWindow={
 __ABC_NATIVE__:true,
 get __ABC_NATIVE_STORAGE__(){return current.storage;},
 addEventListener:(...args)=>window.addEventListener(...args)
};
export function localFetch(input,init={}){return current.fetch(input,init);}