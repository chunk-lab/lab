// node tests/eigolabo-prediction.cjs — exercises the native grammar without
// mounting a lesson or recording any history. The fixtures never train the ranker.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const esbuild=require('esbuild');

async function scan(){
 const dir=path.resolve(__dirname,'../core/dict/exc');
 const rows={};
 for(const name of fs.readdirSync(dir).filter(n=>/^[a-z]\.js$/.test(n))){
   const script=fs.readFileSync(path.join(dir,name),'utf8').trim();
   Object.assign(rows,JSON.parse(script.slice(script.indexOf(',')+1,-2)));
 }
 const index=fs.readFileSync(path.join(dir,'index.js'),'utf8');
 const keys=JSON.parse(index.slice(index.indexOf('['),index.lastIndexOf(']')+1)).flat();
 assert.equal(keys.length,Object.keys(rows).length);
 const contents=`
 import {ENV} from './env.js';
 import {APP,normalize,init_play} from './play.js';
 import {init_common,practiceLex} from './common.js';
 import {fillC} from './playsent.js';
 import {labParts} from './picture/meaning.js';
 import {continuations} from './picture/follow.js';
 import {compass} from './picture/directions.js';
 import {init_reel} from './reel.js';
 import {init_slot} from './slot.js';
 import {buildLex} from './engine.js';
 ENV.store={get:()=>({}),set:()=>{}};
 ${['i18n','vocab','vocab_a1','vocab_a2','cefr_map','engine','pv_user','idioms','vcomp','loc','of','emoji_fix'].map(k=>"import {init_"+k+"} from './"+k+".js'; init_"+k+"();").join('\n')}
 buildLex([]);init_common();init_play();init_reel();init_slot();
 window.scan=entries=>{
   let suggested=0;
   for(const [key,row] of entries){
     practiceLex(row.w||[]);
     Object.assign(APP,{S:{main:JSON.parse(JSON.stringify(fillC(row.c)))},active:'main',finished:false});
     normalize();
     const m=APP.S.main,model=labParts.read(),before=JSON.stringify(m);
     const list=continuations(m,{select(){},show(){},ready:true});
     const {best,ordered,variants}=compass(m,{model},list,'');
     if(best&&(!variants[best.key]||best!==ordered[0]))throw Error(key+': unreachable suggestion');
     if(JSON.stringify(m)!==before)throw Error(key+': prediction changed document');
     if(best)suggested++;
   }
   return suggested;
 };`;
 const bundle=await esbuild.build({stdin:{contents,resolveDir:path.resolve(__dirname,'../games/eigonou/src')},
   logLevel:'error',bundle:true,write:false,loader:{'.css':'empty'}});
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
   const page=await browser.newPage();
   await page.addScriptTag({content:bundle.outputFiles[0].text});
   const suggested=await page.evaluate(entries=>window.scan(entries),keys.map(k=>[k,rows[k]]));
   console.log({checked:keys.length,suggested});
 }finally{await browser.close()}
}
scan().catch(e=>{console.error(e);process.exitCode=1});
