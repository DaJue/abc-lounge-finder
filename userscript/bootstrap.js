// Visible before PDF and compatibility libraries initialize.
(function(){try{
 if(document.getElementById('abc-lounge-startup')||document.getElementById('abc-lounge-shell'))return;
 var badge=document.createElement('div');badge.id='abc-lounge-startup';badge.setAttribute('role','status');
 badge.style.cssText='position:fixed!important;left:12px!important;right:12px!important;top:12px!important;z-index:2147483647!important;background:#007d61!important;color:white!important;padding:14px!important;border-radius:10px!important;font:15px sans-serif!important;';
 badge.textContent='贵宾厅脚本已启动，正在准备界面…';document.documentElement.appendChild(badge);
 setTimeout(function(){if(badge.isConnected)badge.textContent='脚本已执行，但查询界面尚未启动。请打开 Userscripts 菜单后刷新页面；仍失败时请使用包内运行检测。';},12000);
}catch(error){console.error('贵宾厅脚本启动提示失败',error);}})();
