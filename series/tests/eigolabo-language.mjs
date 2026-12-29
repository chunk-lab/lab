import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
import {readFileSync} from 'node:fs';
import {speechText} from '../core/pronunciation.js';

const dir=fileURLToPath(new URL('../games/eigonou/src/',import.meta.url));
const bundle=await build({stdin:{resolveDir:dir,contents:`
import {ENV} from './env.js';
import * as engine from './engine.js';
import * as ps from './playsent.js';
import {APP,normalize,init_play} from './play.js';
import {practiceLex,init_common,DB} from './common.js';
import {init_slot} from './slot.js';
import {init_reel} from './reel.js';
import {options} from './picture/choices.js';
${['i18n','vocab','vocab_a1','vocab_a2','cefr_map','engine','pv_user','idioms','vcomp','loc','of','emoji_fix'].map(k=>"import {init_"+k+"} from './"+k+".js'; init_"+k+"();").join('\n')}
ENV.store={get:()=>null,set:()=>{}};
engine.buildLex([]);init_common();init_play();init_reel();init_slot();
window.qa={ENV,ps,engine,practiceLex,APP,normalize,options,DB};
`},bundle:true,write:false,logLevel:'silent',loader:{'.css':'empty'}});
const w=new JSDOM('<body>',{url:'https://example.test',runScripts:'outside-only'}).window;
w.eval(bundle.outputFiles[0].text);
const {ENV,ps,engine:E,practiceLex,APP,normalize,options,DB}=w.qa;
const load=(c,words=[])=>{
 practiceLex(words);
 APP.S={main:ps.fillC(c)};APP.active='main';normalize();
 return E.sentenceText(APP.S);
};
test('既存のbe登録、通常のbe、beを先頭に持つ語',()=>{
 const be={kind:'verbs',id:'legacy',en:'be',past:'bed',pp:'bed',fr:'intr',ja:'いる'};
 for(const [subj,form] of [['p:i','am'],['p:she','is'],['p:it','is'],['p:they','are'],['t:book','is']]){
   const text=load({subj,pred:{k:'v',id:be.id}},[be]);
   assert.ok(text.endsWith(' '+form+'.'),text);
   assert.equal(options('V').rows.filter(r=>r.key==='be').length,1);
   assert.ok(load({subj,pred:{k:'s',id:null}},[be]).endsWith(' '+form+'.'));
 }
 for(const [tense,end] of [['past','was ready'],['perf','has been ready'],['fut','will be ready']]){
   assert.equal(load({subj:'p:it',tense,pred:{k:'v',id:be.id}},[{...be,tail:'ready'}]),'It '+end+'.');
 }
});
test('実教材の同綴語を品詞と活用で区別し、画面用の文は変えない',()=>{
 for(const k of 'abcdefghijklmnopqrstuvwxyz'){
   const file=new URL('../core/dict/exc/'+k+'.js',import.meta.url);
   try{w.eval(readFileSync(file,'utf8'))}catch(e){if(e.code!=='ENOENT')throw e}
 }
 let n=0;
 for(const {w:words,c,en} of Object.values(w.__csExc).filter(x=>/\blives\b/.test(x.en))){
   const text=load(c,words),parts=E.sentenceParts(APP.S);
   const speech=speechText(text,parts);
   assert.ok(speech.includes(/our lives/.test(en)?'lyves':'livz'),speech);
   assert.equal(E.sentenceText(APP.S),text);
   n++;
 }
 assert.ok(n>=16);
 for(const [tense,hint] of [['pres','reed'],['past','red'],['perf','red']]){
   const text=load({subj:'p:i',pred:{k:'v',id:'read'},tense});
   assert.ok(speechText(text,E.sentenceParts(APP.S)).includes(hint),text);
 }
});
const target='If you want';
const good={en:'If you want, I can help you.',main:{subject:'I',modal:'can',verb:'help',object:'you'},
 sub:{join:'if',front:true,clause:{subject:'you',verb:'want',verb_fr:'intr',verb_ja:'望む'}}};
test('設定なし・失敗・不正な対応で固定文にすり替えず保存もしない',async()=>{
 const before=JSON.stringify(DB);
 for(const result of [null,{...good,main:{subject:'I',verb:'walk',tense:'past'},en:'If you want, I walked.'},{en:'I walked.',main:{subject:'I',verb:'walk'}},{...good,en:'If you want, I can try.'},new Error('offline')]){
   ENV.core={ai:{ready:result!==null,askJSON:async()=>{if(result instanceof Error)throw result;return result}}};
   let msg;
   assert.equal(await ps.runTry({en:target},m=>msg=m),null);
   assert.ok(msg);
   assert.equal(JSON.stringify(DB),before);
 }
 assert.equal(await ps.prepareExpression({en:target,kind:'leads'}),null);
});
test('条件節・助動詞・be・場所を保存してから再構成できる',async()=>{
 for(const [en,spec] of [[target,good],['if',{en:'If it rains, we will stay home.',main:{subject:'we',verb:'stay',verb_ja:'いる',place:'home',place_ja:'家で',tense:'fut'},sub:{join:'if',front:true,clause:{subject:'it',verb:'rain',verb_ja:'雨が降る'}}}],['be',{en:'The book is on the table.',main:{subject:'the book',verb:'be',place:'on the table',place_ja:'テーブルの上'}}],['ready',{en:'Is it ready?',main:{subject:'it',verb:'be',state:'ready',state_ja:'準備ができている',question:true}}]]){
   ENV.core={ai:{ready:true,askJSON:async(system,user)=>{assert.match(system,/sub/);assert.equal(JSON.parse(user).target,en);return spec}}};
   const p=await ps.makePlay({en},null,false);
   assert.ok(p,spec.en);assert.equal(p.source,'ai');
   assert.equal(load(p.clause,p.words),spec.en);
 }
});
test('be を含む表現や接続詞と文頭表現が別の枠に入る',async()=>{
 for(const [target,spec] of [
   ['be happy',{en:'She is happy.',main:{subject:'she',verb:'be',state:'happy',state_ja:'うれしい'}}],
   ['although',{en:'Although I was tired, I walked.',main:{subject:'I',verb:'walk',tense:'past'},sub:{join:'although',front:true,clause:{subject:'I',verb:'be',state:'tired',state_ja:'疲れている',tense:'past'}}}],
   ['by the way',{en:'By the way, she is happy.',main:{lead:'By the way',lead_ja:'ところで',subject:'she',verb:'be',state:'happy'}}],
   ['because of',{en:'Because of the rain, we stayed home.',main:{lead:'Because of the rain',lead_ja:'雨のため',subject:'we',verb:'stay',verb_ja:'いる',tense:'past',place:'home',place_ja:'家で'}}]
 ]){
   ENV.core={ai:{ready:true,askJSON:async()=>spec}};
   const p=await ps.makePlay({en:target},null,false);
   assert.ok(p,spec.en);assert.equal(load(p.clause,p.words),spec.en);
 }
});
