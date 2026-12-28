// node tools/pictureAudit.mjs OUT.json [BEFORE.json] [headword ...]
// Dev-only Playwright. Output belongs outside the distributed application.
import {createRequire} from 'node:module';
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {bankPlugin} from './poses.mjs';
const [out,before,...words]=process.argv.slice(2);
if(!out)throw Error('Supply an output file outside dist');
const {chromium}=process.env.PW_MODULE?await import(process.env.PW_MODULE):createRequire(import.meta.url)('playwright');
const dir=fileURLToPath(new URL('../core/dict/exc/',import.meta.url));
const rows={};
for(const file of readdirSync(dir).filter(f=>/^[a-z]\.js$/.test(f)).sort()){
 const text=readFileSync(dir+file,'utf8').trim();
 Object.assign(rows,JSON.parse(text.slice(text.indexOf(',')+1,-2)));
}
const index=readFileSync(dir+'index.js','utf8').trim();
const keys=JSON.parse(index.slice(index.indexOf('['),index.lastIndexOf(']')+1)).flat();
if(keys.length!==Object.keys(rows).length||keys.some(k=>!Object.hasOwn(rows,k))||new Set(keys).size!==keys.length)
 throw Error('例文索引と教材の不一致');
const entries=(words.length?words:keys).map(k=>[k,rows[k]]);
const bundle=await build({entryPoints:[fileURLToPath(new URL('./picture/lessonProbe.js',import.meta.url))],
 plugins:[bankPlugin()],bundle:true,write:false,loader:{'.css':'empty'},logOverride:{'duplicate-object-key':'silent'}});
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
try{
 const page=await browser.newPage({viewport:{width:360,height:760},hasTouch:true,isMobile:true});
 await page.addScriptTag({content:bundle.outputFiles[0].text});
 const result=[];
 const swaps=await page.evaluate(data=>window.inspectSwaps(data),Object.fromEntries(["question","kick","book","flower","apple"].map(k=>[k,rows[k]])));
 for(let i=0;i<entries.length;i+=64){
   if(i%512===0)console.log(i,entries.length);
   result.push(...await page.evaluate(batch=>window.inspectLessons(batch),entries.slice(i,i+64)));
 }
 const report={swaps,headwords:entries.length,scenes:result.length,rows:result};
 if(before&&before!=='-'){
   const prev=JSON.parse(readFileSync(before,'utf8'));
   const id=r=>JSON.stringify([r.key,r.cl]);
   const old=new Map([...prev.swaps,...prev.rows].filter(r=>r.key==="@swap"||!words.length||words.includes(r.key)).map(r=>[id(r),r]));
   report.changes=[];
   for(const r of [...swaps,...result]){
     const x=old.get(id(r));old.delete(id(r));
     const differences=['en','verb','core','uses','frames','review'].filter(f=>!x||JSON.stringify(x[f])!==JSON.stringify(r[f]));
     if(differences.length)report.changes.push({key:r.key,cl:r.cl,en:r.en,differences:x?differences:['added']});
   }
   for(const {key,cl,en} of old.values())report.changes.push({key,cl,en,differences:['removed']});
 }
 writeFileSync(out,JSON.stringify(report,null,1));
 console.log({swaps:swaps.length,headwords:entries.length,scenes:result.length,changes:report.changes?.length,review:result.filter(r=>r.review.length).length});
}finally{await browser.close()}
