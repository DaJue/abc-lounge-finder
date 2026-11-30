import {build} from 'esbuild';
import {mkdir,copyFile,readFile,writeFile} from 'node:fs/promises';
const icons=JSON.parse(await readFile('src/data/icons.json','utf8'));
await mkdir('dist/server',{recursive:true});
await build({entryPoints:['src/worker.js'],outfile:'dist/server/index.js',bundle:true,format:'esm',platform:'browser',target:'es2022',minify:true,external:['node:*'],define:icons,plugins:[{name:'text',setup(b){b.onResolve({filter:/\?text$/},args=>({path:new URL(args.path.replace(/\?text$/,''),'file:///'+args.resolveDir.replace(/\\/g,'/')+'/').pathname.replace(/^\/([A-Za-z]:)/,'$1'),namespace:'raw'}));b.onLoad({filter:/.*/,namespace:'raw'},async args=>({contents:await readFile(decodeURIComponent(args.path),'utf8'),loader:'text'}));}}]});

console.log('Built dist/server/index.js');
