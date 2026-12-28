// 見本のデータから、アプリに入れる部品を作る → 出力先/verbcore_data.js
import fs from 'fs';import zlib from 'zlib';import {defs,USED} from './lib.mjs';import {V,make} from './all.mjs';
const out=process.argv[2],w={};new Function('window',fs.readFileSync('pub/data.js','utf8'))(w);
const PEOPLE='i she he you boy girl mom man teacher worker'.split(' ');
const cast=(g,h)=>h==='i'?g:g.replaceAll('#a-i-','#a-@-').replaceAll(`#a-${h}-`,'#a-i-').replaceAll('#a-@-',`#a-${h}-`);
const D={};for(const [label,core,mean,svg,k] of w.VERBS){D[k]={label:label,core,mean,svg};for(const h of PEOPLE)for(const m of cast(svg,h).matchAll(/#a-([^"]+)/g))USED.add(m[1])}
const order=Object.fromEntries(Object.keys(D).sort().map(k=>[k,D[k]]));
const F=defs();const ids=new Set([...F.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]));const miss=new Set;
for(const k in D)for(const h of PEOPLE)for(const m of cast(D[k].svg,h).matchAll(/#(a-[^"]+)/g))if(!ids.has(m[1]))miss.add(m[1]);
const t=`/* 動詞のコアイメージ 104語・109枚（自動で作ったデータ。手で直さない。作り直しは 動詞コア104語/export.mjs） */\nexport const VERBDEFS=${JSON.stringify(F)};\nexport const VERBCORE={\n${Object.entries(order).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')}\n};\n`;
fs.writeFileSync(out+'/verbcore_data.js',t);
console.log(Object.keys(D).length,'枚',t.length/1024|0,'KB 圧縮',zlib.gzipSync(t).length/1024|0,'KB 部品',F.length/1024|0,'足りない部品',[...miss].slice(0,5),'人が出ない',Object.keys(D).filter(k=>!D[k].svg.includes('#a-i-')).join(' '));
console.log('点線の丸',Object.keys(D).filter(k=>D[k].svg.includes('class="orb"')).join(' '));
