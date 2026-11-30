import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {readFile,writeFile,rename,mkdir} from 'node:fs/promises';

const root=fileURLToPath(new URL('../',import.meta.url));
const dataDir=process.env.LOUNGE_DATA_DIR||path.join(root,'.local-data');
const workerPath=process.env.LOUNGE_WORKER_PATH||path.join(root,'dist/server/index.js');
const port=Number(process.env.LOUNGE_PORT||4173);
await mkdir(dataDir,{recursive:true});
const inflightWrites=new Map();
// The same cache contract as the Worker, stored on this computer only.
globalThis.caches={default:{
 async match(url){const key=String(url).split('/').at(-1);if(!['domestic','overseas'].includes(key))return;try{return new Response(await readFile(path.join(dataDir,key+'.json'),'utf8'));}catch{return;}},
 async put(url,response){const key=String(url).split('/').at(-1);if(!['domestic','overseas'].includes(key))return;const contents=await response.text();const previous=inflightWrites.get(key)||Promise.resolve();const next=previous.catch(()=>{}).then(async()=>{const dest=path.join(dataDir,key+'.json');const temp=dest+'.tmp';await writeFile(temp,contents);await rename(temp,dest);});inflightWrites.set(key,next);await next;}
}};
const {default:worker}=await import(pathToFileURL(workerPath).href);
function isPrivate(address=''){const ip=address.replace(/^::ffff:/,'');return ip==='::1'||ip.startsWith('127.')||ip.startsWith('10.')||ip.startsWith('192.168.')||/^172\.(1[6-9]|2\d|3[01])\./.test(ip);}
const active=new Set();
const server=http.createServer(async(req,res)=>{
 try{
  const peer=req.socket.remoteAddress||'';
  if(!isPrivate(peer)){res.writeHead(403);res.end('Local network only');return;}
  const hostname=(req.headers.host||'').split(':')[0].toLowerCase();
  if(!(hostname==='localhost'||isPrivate(hostname)||hostname===os.hostname().toLowerCase()||hostname===os.hostname().toLowerCase()+'.local')){res.writeHead(403);res.end('Invalid local host');return;}
  if(req.url==='/__local/health'){res.setHeader('Content-Type','application/json');res.end(JSON.stringify({app:'abc-lounge-local',port,local:true}));return;}
  const response=await worker.fetch(new Request('http://'+req.headers.host+req.url,{method:req.method,headers:req.headers}),{}, {waitUntil(promise){active.add(promise);promise.catch(e=>console.error('Cache write:',e.message)).finally(()=>active.delete(promise));}});
  res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
 }catch(e){res.writeHead(500,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify({error:e.message}));}
});
server.on('error',error=>{if(error.code==='EADDRINUSE')console.error('Port '+port+' is already in use. Open http://localhost:'+port+' or close the other instance.');else console.error(error.message);process.exitCode=1;});
server.listen(port,'0.0.0.0',()=>{
 console.log('\nABC Lounge Finder - LOCAL\n');
 console.log('Computer: http://localhost:'+port);
 for(const values of Object.values(os.networkInterfaces()))for(const item of values||[])if(item.family==='IPv4'&&!item.internal&&isPrivate(item.address))console.log('Phone on same Wi-Fi: http://'+item.address+':'+port);
 console.log('\nKeep this service running. Press Ctrl+C to stop.');
 console.log('Official sources are fetched directly. No cloud hosting or account is required.\n');
});
async function shutdown(){server.close();await Promise.allSettled([...active]);process.exit(0);}
process.on('SIGINT',shutdown);process.on('SIGTERM',shutdown);
