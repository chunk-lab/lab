import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createDialogueVoice} from '../../src/game/faceSpeech.js';

function fixture(){
  const events=new EventTarget(),document=new EventTarget();
  document.createElement=()=>({setAttribute(){},remove(){}});
  const host={appendChild(el){this.btn=el}};
  let utterance,callback;
  const env=Object.assign(events,{document,SpeechSynthesisUtterance:class{},
    speechSynthesis:{speak:u=>utterance=u,cancel(){}}});
  const ch={faceVoice:f=>callback=f};
  const dialog=createDialogueVoice({list:[{def:{name:'そら',id:'sora'},ch}]},{},assert.fail,env);
  return {dialog,host,ch,env,sample:()=>callback?.(),reading:()=>utterance};
}

test('choice text drives mouth only for residents and stops at completion or skip',()=>{
  const {dialog,sample,reading}=fixture();
  assert.equal(dialog.typewriter('お知らせ',[...'あいう']),undefined);
  const line=dialog.typewriter('そら',[...'きょう、いいね']);
  line.advance(1);assert.ok(sample().opening>0);
  line.advance(4);assert.equal(sample().opening,0);
  line.advance(5);assert.equal(sample().vowel,1);
  line.advance(7);assert.equal(sample(),undefined);
  assert.equal(reading(),undefined);assert.equal(dialog.playing,false);
  const other=dialog.typewriter('sora',[...'おはよう']);
  line.stop();assert.equal(sample().vowel,4);
  other.stop();assert.equal(sample(),undefined);
  dialog.dispose();
});

test('reading takes priority, ending text cannot cancel active speech',()=>{
  const {dialog,sample,host,reading}=fixture();
  const line=dialog.typewriter('sora',[...'おはよう']);
  const close=dialog.button(host,'そら','あいうえお');
  host.btn.onclick({stopPropagation(){}});
  reading().onstart();assert.equal(sample().vowel,0);
  line.advance(4);assert.equal(sample().vowel,0);
  reading().onend();assert.equal(sample(),undefined);close();dialog.dispose();
});

test('late model loading and hiding the page cannot revive stale movement',async()=>{
  const {dialog,sample,ch,env}=fixture();
  const bind=ch.faceVoice;
  let ready;
  ch.faceVoice=null;ch.glbReady=new Promise(resolve=>ready=resolve);
  const first=dialog.typewriter('sora',[...'あいう']);first.stop();
  ch.faceVoice=bind;ready();await ch.glbReady;
  assert.equal(sample(),undefined);
  const second=dialog.typewriter('sora',[...'あいう']);
  env.dispatchEvent(new Event('pagehide'));second.advance(2);assert.equal(sample(),undefined);
  dialog.dispose();
});
