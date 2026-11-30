import {writeFile,mkdir} from 'node:fs/promises';
import {extractText} from 'unpdf';
import {updateDomestic,updateOverseas} from '../src/sources.js';
const extract=async bytes=>(await extractText(bytes,{mergePages:true})).text;
const [domestic,overseas]=await Promise.all([updateDomestic(null,extract),updateOverseas(null)]);
await mkdir('src/data',{recursive:true});
await writeFile('src/data/seed.json',JSON.stringify({domestic,overseas}));
console.log(JSON.stringify({domestic:domestic.items.length,overseas:overseas.items.length,cards:domestic.cards.length,savedAt:domestic.checkedAt}));
