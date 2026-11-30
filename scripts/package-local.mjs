import {mkdir,copyFile,readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {constants} from 'node:fs';
const project=fileURLToPath(new URL('../',import.meta.url));
const dest=path.resolve(project,'../农行贵宾厅本地版');
await mkdir(path.join(dest,'runtime'),{recursive:true});
await copyFile(path.join(project,'dist/server/index.js'),path.join(dest,'app.mjs'));
let server=await readFile(path.join(project,'scripts/local-server.mjs'),'utf8');
server=server.replace("new URL('../',import.meta.url)","new URL('./',import.meta.url)").replace("path.join(root,'dist/server/index.js')","path.join(root,'app.mjs')");
await writeFile(path.join(dest,'server.mjs'),server);
try{await copyFile(process.execPath,path.join(dest,'runtime/node.exe'),constants.COPYFILE_EXCL);}catch(error){if(error.code!=='EEXIST')throw error;}
await writeFile(path.join(dest,'start.cmd'),'@echo off\r\nsetlocal\r\ncd /d "%~dp0"\r\nruntime\\node.exe server.mjs\r\npause\r\n');
await writeFile(path.join(dest,'使用说明.txt'),'农行贵宾厅查询 — 本地运行版\r\n\r\n1. 双击 start.cmd。无需安装依赖或登录云端账号。\r\n2. 电脑打开 http://localhost:4173 。\r\n3. 安卓和 iPhone 连接与电脑相同的 Wi-Fi，使用启动窗口显示的局域网地址（例如 http://192.168.1.10:4173）。\r\n4. 电脑和启动窗口需保持运行，关闭服务后手机无法访问。可按 Ctrl+C 退出。\r\n5. 每次提交查询、更改卡种或地理筛选，先检查农行官方来源，再显示结果。自动更新需要互联网。\r\n6. 更新失败会显示上次成功数据及时间，不会假装已更新。成功名单保存在本地 .local-data 文件夹。\r\n7. 育见卡排在“全部卡种／权益”下方；官网明确适用的是 Visa YES 育见白金卡（教育工作者版）。\r\n8. 境内名单和境外指定权益分开；“全部”限于已接入的公开名单，使用资格以官方权益凭证及公告为准。\r\n9. 普通 HTTP 局域网页面可在手机浏览器使用，完整 PWA 离线安装需要 HTTPS；可添加主屏幕入口。\r\n\r\n服务仅接受本机及私有局域网连接，不使用云托管，不上传查询或收藏。外部网络仅用于读取农行和官网指定服务商的公开数据。\r\n内置 Node.js 运行时来自本机 Codex 官方运行依赖。源码位于相邻的 lounge-finder 文件夹。\r\n','utf8');
console.log(dest);
