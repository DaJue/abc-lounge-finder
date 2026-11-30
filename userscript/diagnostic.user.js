// ==UserScript==
// @name         农行贵宾厅 · Safari 运行检测
// @namespace    personal.abc-lounge.diagnostic
// @version      1.0.0
// @description  只显示本地检测横幅，不联网、不读取账号信息。确认后可删除。
// @match        https://www.abchina.com.cn/cn/CreditCard/CardServices/AirportVIP/*
// @match        https://www.abchina.com/cn/CreditCard/CardServices/AirportVIP/*
// @grant        none
// @inject-into  content
// @run-at       document-end
// @noframes
// ==/UserScript==
(function(){
 var button=document.createElement('button');
 button.textContent='✓ Safari 扩展已运行（点此关闭）';
 button.style.cssText='position:fixed!important;bottom:12px!important;left:12px!important;right:12px!important;z-index:2147483647!important;background:#007d61!important;color:white!important;border:0!important;padding:16px!important;font:16px sans-serif!important;border-radius:12px!important;';
 button.onclick=function(){button.remove();};document.documentElement.appendChild(button);
})();
