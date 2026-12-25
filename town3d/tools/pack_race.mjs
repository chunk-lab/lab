// Single-file offline distribution; no changes to the series build or global host.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const home=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const dir=path.resolve(home,'src/apps/gamebox/chunkrace');
const assets=path.resolve(home,'assets/chunkrace');
const dst=path.resolve(process.argv[2]||path.join(home,'dist/ChunkRace.html'));
const modules=new Map();
function include(file){
 if(modules.has(file))return;
 let src=fs.readFileSync(path.join(dir,file),'utf8');
 src=src.replace(/^import +\{([^}]+)\} +from +'(\.\.?\/[\w.-]+)';/gm,(_,names,fileName)=>{
  const name=fileName.replace(/^\.\//,'');
  include(name);return 'const {'+names+'}=units['+JSON.stringify(name)+'];';
 });
 const fields=Array.from(src.matchAll(/^export (?:class|function|const) (\w+)/gm),m=>m[1]);
 src=src.replace(/^export /gm,'');
 modules.set(file,'units['+JSON.stringify(file)+']=(()=>{\n'+src+'\nreturn {'+fields.join(',')+'};})();');
}
include('entry.js');
const blobs={};
for(const file of fs.readdirSync(assets).sort())if(/\.(kart|mp3)$/.test(file))blobs[file]=fs.readFileSync(path.join(assets,file)).toString('base64');
const script='"use strict";(()=>{const units={};\n'+[...modules.values()].join('\n')+'\nconst assets='+JSON.stringify(blobs)+';\n'+
 `window.ChunkRace3D.mount(document.getElementById('game'),{
  bytes(name){const str=atob(assets[name]),a=new Uint8Array(str.length);for(let j=0;j<str.length;j++)a[j]=str.charCodeAt(j);return Promise.resolve(a.buffer);}
 });})();`;
fs.mkdirSync(path.dirname(dst),{recursive:true});
fs.writeFileSync(dst,`<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>チャンクレース | CHUNK RACE</title><style>html,body,main{margin:0;position:fixed;inset:0;background:#101f42;color:white;touch-action:none;overflow:hidden;overscroll-behavior:none}canvas{outline:none}</style></head><body><main id="game"><noscript>JavaScript を有効にしてください。</noscript></main><script>${script.replace(/<\/script/gi,'<\\/script')}</script></body></html>`);
console.log(dst,fs.statSync(dst).size);

