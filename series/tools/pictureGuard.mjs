// Build-time checks only. No audit code or fixture data in the shipping app.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {forms} from '../core/verbForms.js';
import {VERBCORE} from '../core/verbcore_data.js';
import {rig} from '../games/eigonou/src/picture/rig.js';
import {shapes} from '../games/eigonou/src/picture/property.js';

const root=fileURLToPath(new URL('../games/eigonou/src/picture/',import.meta.url));
const budgetURL=new URL('./pictureBudget.json',import.meta.url);
const files=()=>fs.readdirSync(root,{recursive:true}).filter(name=>/\.(css|js|mjs|svg|png|webp|gif|avif)$/i.test(name)).sort();
export function operations(src){
 const counts={};
 for(const [,op] of src.matchAll(/\b(Math\s*\.\s*(?:sin|cos|tan|atan2|acos|asin|exp|hypot|sqrt|pow|random)|requestAnimationFrame|setInterval|requestVideoFrameCallback|new\s+Image|OffscreenCanvas)\s*\(/g)){
   const key=op.replace(/\s/g,'');
   counts[key]=(counts[key]||0)+1;
 }
 return counts;
}
function inventory(){
 const rows={};
 for(const name of files().filter(name=>/\.m?js$/.test(name))){
   const row=operations(fs.readFileSync(path.join(root,name),'utf8'));
   if(Object.keys(row).length)rows[name.replaceAll('\\','/')]=row;
 }
 return rows;
}
export function checkPicture(meta){
 const errors=[];
 const included=new Set(Object.values(meta.outputs).flatMap(o=>Object.entries(o.inputs).filter(([,d])=>d.bytesInOutput).map(([f])=>path.resolve(f))));
 for(const file of files())if(!included.has(path.join(root,file)))errors.push('ビルドに含まれない素材・描画: '+file);
 const budget=JSON.parse(fs.readFileSync(budgetURL));
 for(const [name,counts] of Object.entries(inventory())){
   for(const [op,n] of Object.entries(counts)){
     const previous=budget[name]?.[op]||0;
     if(n>previous)errors.push(name+' '+op+' '+previous+' → '+n+'（生成時か再生中か確認）');
   }
 }
 for(const k of new Set([...Object.keys(rig.sizes),...shapes])){
   if(!shapes.has(k)||rig.sizes[k]?.length!==2||!rig.sizes[k].every(n=>Number.isFinite(n)&&n>0))errors.push('物の絵と関節側の寸法が不一致: '+k);
 }
 for(const [key,data] of Object.entries(VERBCORE)){
   if(!data.svg||!data.core||forms[key.replace(/\d+$/,'')]!==key.replace(/\d+$/,''))errors.push('動詞の登録漏れ: '+key);
 }
 for(const [key,base] of Object.entries(forms))if(!Object.hasOwn(VERBCORE,base))errors.push('参照先がない活用形: '+key);
 if(errors.length)throw Error(errors.join('\n'));
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 // Print only. A reviewer must approve the specific changed entries.
 console.log(JSON.stringify(inventory(),null,2));
}
