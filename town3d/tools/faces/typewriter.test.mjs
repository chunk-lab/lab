import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createDialogueVoice,createReader,questionVoice} from '../../src/game/faceSpeech.js';

function fixture(){
  const events=new EventTarget(),document=new EventTarget();
  document.createElement=()=>({setAttribute(){},remove(){}});
  const host={appendChild(el){this.btn=el}};
  let utterance,callback;
  const env=Object.assign(events,{document,SpeechSynthesisUtterance:class{},
    speechSynthesis:{speak:u=>utterance=u,cancel(){}}});
  const ch={faceVoice:f=>callback=f};
  const dialog=createDialogueVoice({list:[{def:{name:'そら',id:'sora'},ch}]},{},assert.fail,env);
  return {dialog,host,ch,env,sample:time=>callback?.(time),reading:()=>utterance};
}

test('text animation lasts ten reveal durations, without stretching trailing punctuation',t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  t.mock.method(performance,'now',()=>100);
  const {dialog,sample,reading}=fixture();
  assert.equal(dialog.typewriter('お知らせ',[...'あいう'],32),undefined);
  assert.equal(dialog.typewriter('そら',[...'……'],32),undefined);
  const line=dialog.typewriter('そら',[...'あいう。'],32);
  const printed=4*32;
  t.mock.timers.tick(printed);
  assert.equal(sample(100+printed).vowel,0);
  assert.equal(sample(100+printed*5).vowel,1);
  assert.equal(sample(100+printed*10-1).vowel,2);
  assert.equal(sample(100+printed*10).opening,0);
  t.mock.timers.tick(9*printed);assert.equal(sample(),undefined);
  assert.equal(reading(),undefined);assert.equal(dialog.playing,false);
  const other=dialog.typewriter('sora',[...'おはよう'],32);
  line.stop();assert.equal(sample().vowel,4);
  other.stop();assert.equal(sample(),undefined);
  dialog.dispose();
});

test('reading takes priority and text never resumes after the speech ends',()=>{
  const {dialog,sample,host,reading}=fixture();
  const line=dialog.typewriter('sora',[...'おはよう'],32);
  const close=dialog.button(host,'そら','あいうえお');
  host.btn.onclick({stopPropagation(){}});
  reading().onstart();assert.equal(sample().vowel,0);
  line.stop();assert.equal(sample().vowel,0);
  reading().onend();assert.equal(sample(),undefined);close();dialog.dispose();
});

test('speech ends at 75% of estimated time even with delayed boundary and end events',()=>{
  const {env,reading}=fixture();
  let now=0;
  const reader=createReader(env,()=>{},()=>now);
  reader.play('あいうえ','ja-JP',1);
  const voice=reading();
  assert.equal(voice.rate,1);voice.onstart();
  now=97.5;assert.equal(reader.sample().vowel,1);
  now=389;assert.equal(reader.sample().vowel,3);
  now=390;assert.equal(reader.sample().opening,0);
  voice.onboundary({charIndex:2,name:'word'});
  now=410;assert.equal(reader.sample().opening,0);
  assert.equal(reader.playing,true);voice.onend();assert.equal(reader.active,false);
  reader.play('あいうえ','ja-JP',.5);reading().onstart();
  now+=550;assert.ok(reader.sample().opening>0);
  reading().onend();assert.equal(reader.sample().opening,0);
});

test('question audio also stops animating without waiting for a delayed end event',t=>{
  t.mock.method(performance,'now',()=>100);
  let hooks;
  const {ch,sample}=fixture();
  const q=questionVoice({speak:(_,h)=>hooks=h},ch);
  q.read('あいうえ');hooks.onstart();
  assert.equal(sample(489).vowel,3);
  assert.equal(sample(490).opening,0);
  hooks.onend();assert.equal(sample(),undefined);
});

test('late model loading and hiding the page cannot revive stale movement',async()=>{
  const {dialog,sample,ch,env}=fixture();
  const bind=ch.faceVoice;
  let ready;
  ch.faceVoice=null;ch.glbReady=new Promise(resolve=>ready=resolve);
  const first=dialog.typewriter('sora',[...'あいう'],32);first.stop();
  ch.faceVoice=bind;ready();await ch.glbReady;
  assert.equal(sample(),undefined);
  dialog.typewriter('sora',[...'あいう'],32);
  env.dispatchEvent(new Event('pagehide'));assert.equal(sample(),undefined);
  dialog.dispose();
});
