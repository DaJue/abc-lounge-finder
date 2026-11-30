import {build} from 'esbuild';
import {mkdir,readFile,writeFile,copyFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const safari=process.argv.includes('--safari');
const dest=path.resolve(root,safari?'dist/userscript/safari':'dist/userscript/edge');await mkdir(dest,{recursive:true});
const metadata=`// ==UserScript==
// @name         农行贵宾厅查询
// @namespace    personal.abc-lounge
// @version      1.1.1
// @description  境内境外机场查询；每次查询前检查官方名单；数据保存在本机。非农行官方应用。
// @match        https://www.abchina.com.cn/cn/CreditCard/CardServices/AirportVIP/*
// @match        https://www.abchina.com/cn/CreditCard/CardServices/AirportVIP/*
// @connect      www.abchina.com.cn
// @connect      www.abchina.com
// @connect      h5-quanyi.dragonpass.com.cn
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM.xmlHttpRequest
// @grant        GM.getValue
// @grant        GM.setValue
// @sandbox      DOM
// @inject-into  content
// @run-at       document-end
// @noframes
// ==/UserScript==`;
const result=await build({absWorkingDir:root,entryPoints:['userscript/entry.js'],bundle:true,write:false,format:'iife',platform:'browser',target:['chrome100','safari15'],minify:true,external:['node:*'],define:{'process.env.NODE_ENV':'"production"','__ABC_SCRIPT_BROWSER__':JSON.stringify(safari?'Safari':'Edge')},banner:{js:metadata+'\n'+await readFile(path.join(root,'userscript/bootstrap.js'),'utf8')},plugins:[{name:'userscript-ui',setup(build){build.onLoad({filter:/[\\/]web[\\/]app\.js$/},async args=>({contents:"import {uiDocument as document,uiWindow as window,localFetch as fetch} from '../userscript/ui-context.js';\n"+await readFile(args.path,'utf8'),loader:'js'}));build.onResolve({filter:/\?text$/},args=>({path:path.resolve(args.resolveDir,args.path.slice(0,-5)),namespace:'raw-text'}));build.onLoad({filter:/.*/,namespace:'raw-text'},async args=>({contents:await readFile(args.path,'utf8'),loader:'text'}));}}]});
const output=path.join(dest,'农行贵宾厅查询.user.js');await writeFile(output,result.outputFiles[0].contents);
const icons=JSON.parse(await readFile(path.join(root,'src/data/icons.json'),'utf8'));await writeFile(path.join(dest,'桌面图标.png'),Buffer.from(JSON.parse(icons.ICON_512),'base64'));
await copyFile(path.join(root,safari?'docs/SAFARI.md':'docs/EDGE.md'),path.join(dest,'使用说明.md'));
console.log(JSON.stringify({output,size:result.outputFiles[0].contents.length}));
if(safari){
 await copyFile(path.join(root,'userscript/diagnostic.user.js'),path.join(dest,'可选-运行检测.user.js'));
}
