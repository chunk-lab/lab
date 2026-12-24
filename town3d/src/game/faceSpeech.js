// The browser speaks the original text. This lightweight timeline only controls the face.
const kana=['あぁかがさざただなはばぱまゃやらわゎ','いぃきぎしじちぢにひびぴみりゐ','うぅくぐすずつづぬふぶぷむゅゆるゔ','えぇけげせぜてでねへべぺめれゑ','おぉこごそぞとどのほぼぽもょよろを'];
const common={hello:'eo',hi:'ai',how:'au',you:'u',your:'o',are:'a',today:'uei',good:'u',morning:'moi',i:'ai',my:'mai',is:'i',name:'neim',the:'e',thank:'a',thanks:'a',nice:'ai',meet:'mi',to:'u',what:'a',we:'i',like:'ai',this:'i',do:'u',it:'i',have:'a',fine:'ai',english:'ii',lets:'e',love:'a',one:'a',two:'u',three:'i',a:'a',and:'a',can:'a',time:'ai',school:'u'};
const readings={今日:'きょう',明日:'あした',昨日:'きのう',元気:'げんき',天気:'てんき',私:'わたし',日本語:'にほんご',英語:'えいご',名前:'なまえ',大好:'だいす',一緒:'いっしょ',練習:'れんしゅう',話:'はな',読:'よ',楽:'たの',朝:'あさ',何:'なに',食:'た',今:'いま',口:'くち',動:'うご',確認:'かくにん',勉強:'べんきょう',表情:'ひょうじょう',学校:'がっこう',友達:'ともだち',先生:'せんせい'};
const tokens=new RegExp("[a-z]+(?:['’][a-z]+)*|"+Object.keys(readings).join('|')+'|.','giu');
const japanese=/[ぁ-ヿ一-龯々ｦ-ﾟ]/u;
export const language=text=>japanese.test(text)?'ja-JP':'en-US';
function english(word){
 word=word.toLowerCase().replace(/['’]/g,'');
 if(Object.hasOwn(common,word))return common[word];
 const pairs={ee:'i',ea:'i',oo:'u',ou:'au',ow:'ou',oa:'o',ai:'ei',ay:'ei',ey:'ei',oi:'oi',oy:'oi',igh:'ai',au:'o',aw:'o',y:'i',u:'a'};
 word=word.replace(/([aeiou])([^aeiou])e$/,(_,v,c)=>({a:'ei',e:'i',i:'ai',o:'ou',u:'u'})[v]+c);
 return (word.match(/igh|ee|ea|oo|ou|ow|oa|ai|ay|ey|oi|oy|au|aw|[aiueoybmp]/g)||['e']).map(c=>pairs[c]||c).join('');
}
export function timeline(text){
 const frames=[];
 let duration=0,last=0;
 function add(index,vowel,ms,strength=1){
  frames.push({index,vowel,at:duration,ms,strength});duration+=ms;
  if(vowel>=0)last=vowel
 }
 for(const {0:token,index} of text.matchAll(tokens)){
  if(/^[a-z]/i.test(token)){
   const letters=english(token), n=letters.length;
   const ms=Math.max(82,Math.min(210,(138+token.length*43)/n));
   for(const c of letters)add(index,'aiueo'.indexOf(c),/[bmp]/.test(c)?68:ms);
   continue
  }
  if(/[、,，:：;；]/.test(token)){add(index,-1,220);continue}
  if(/[。.!！?？…\n]/.test(token)){add(index,-1,290);continue}
  if(/\s/.test(token))continue;
  for(let c of readings[token]||token.normalize('NFKC')){
   if(/[ァ-ヶ]/.test(c))c=String.fromCharCode(c.charCodeAt(0)-96);
   let v=kana.findIndex(row=>row.includes(c));
   if(c==='ー'){add(index,last,110,.85);continue}
   if(/[んっ]/.test(c)){add(index,-1,102);continue}
   if(/[ゃゅょぁぃぅぇぉ]/.test(c)&&frames.at(-1)?.vowel>=0){
    last=frames.at(-1).vowel=v;continue
   }
   if(v>=0){
    if(/[まみむめもぱぴぷぺぽばびぶべぼ]/.test(c))add(index,-1,46);
    add(index,v,130)
   }else if(/[一-龯々0-9]/.test(c)){
    // Unknown readings get a subdued syllabic movement.
    add(index,0,116,.59);add(index,3,113,.54)
   }
  }
 }
 return {frames,duration}
}
const closed={vowel:-1,opening:0};
// Only scale the animation. Text reveal speed and speech playback stay unchanged.
const speechFraction=.75, textMultiplier=10;
function mouthAt(f,t){
  if(!f||f.vowel<0)return closed;
  const progress=Math.max(0,(t-f.at)/f.ms);
  return {vowel:f.vowel,opening:f.strength*(.32+.68*Math.sin(Math.PI*progress)**.7)}
}
export function createReader(env,update,now=()=>performance.now()){
 let current=null,playing=false,plan,origin,deadline,offset,prevIndex,cursor,rate,watchdog,parts;
 function finish(message='',cancel=false){
  const previous=current;
  current=null;playing=false;clearTimeout(watchdog);
  if(previous&&cancel)try{env.speechSynthesis.cancel()}catch{}
  update(message)
 }
 function stop(){if(current)finish('',true)}
 function next(lang){
  try{
   const engine=env.speechSynthesis,part=parts.shift(),u=new env.SpeechSynthesisUtterance(part);
   current=u;playing=false;plan=timeline(part);prevIndex=-1;offset=0;cursor=0;
   u.lang=lang;u.rate=rate;
   const voices=(engine.getVoices?.()||[]).filter(v=>v.lang?.slice(0,2).toLowerCase()===lang.slice(0,2));
   const voice=voices.find(v=>v.localService&&v.lang===lang)||voices.find(v=>v.lang===lang)||voices.find(v=>v.localService)||voices[0];
   if(voice)u.voice=voice;
   const start=()=>{
    if(current!==u||playing)return;
    clearTimeout(watchdog);playing=true;origin=now();
    deadline=origin+plan.duration*speechFraction/rate;
    watchdog=setTimeout(()=>{if(current===u)finish('読み上げが止まりました。もう一度お試しください。',true)},Math.max(20000,part.length*1200/rate+8000));
    update(lang==='ja-JP'?'日本語で読み上げ中':'英語で読み上げ中')
   };
   u.onstart=start;
   u.onboundary=e=>{
    if(current!==u||e.name==='sentence'||!Number.isInteger(e.charIndex)||e.charIndex<=prevIndex||e.charIndex>=part.length)return;
    start();
    const at=plan.frames.findIndex(f=>f.index===e.charIndex);
    if(at<0)return;
    cursor=at;const frame=plan.frames[at];
    prevIndex=e.charIndex;origin=now();offset=frame.at
   };
   u.onend=()=>{
    if(current!==u)return;
    clearTimeout(watchdog);
    if(parts.length)next(lang);else finish()
   };
   u.onerror=e=>{
    if(current!==u)return;
    const info={'not-allowed':'音声の再生を許可してからお試しください。','language-unavailable':'端末にこの言語の読み上げ音声がありません。','voice-unavailable':'端末の読み上げ音声を確認してください。',network:'音声を取得できません。通信環境を確認してください。'};
    finish(info[e.error]||'読み上げできませんでした。端末の音声設定をご確認ください。')
   };
   watchdog=setTimeout(()=>{if(current===u&&!playing)finish('音声が開始されません。端末の読み上げ設定をご確認ください。',true)},10000);
   update('音声を準備中…');
   if(engine.paused)engine.resume();
   engine.speak(u)
  }catch{finish('読み上げを開始できません。ブラウザの音声設定をご確認ください。',true)}
 }
 function play(text,lang,speed){
  stop();text=text.trim();
  if(!text)return finish('読み上げる文章を入力してください。');
  if(!env.speechSynthesis||!env.SpeechSynthesisUtterance)return finish('このブラウザでは読み上げを利用できません。');
  rate=speed;
  // Re-anchor to actual playback on every sentence, even on engines without word events.
  parts=text.replace(/([。！？]+)|([.!?])\s+/gu,'$1$2\n').split(/\n+/).map(s=>s.trim()).filter(Boolean);
  next(lang||language(text))
 }
 function sample(){
  if(!playing)return closed;
  const time=now();
  // Boundary events can resync a word but must not extend the sentence.
  if(time>=deadline)return closed;
  const t=offset+(time-origin)*rate/speechFraction;
  while(cursor<plan.frames.length && t>=plan.frames[cursor].at+plan.frames[cursor].ms)cursor++;
  return mouthAt(plan.frames[cursor],t)
 }
 return {play,stop,sample,get active(){return !!current},get playing(){return playing}}
}

// 住人の発話だけを扱う。学習音声やナレーションからは呼ばない。
export function createDialogueVoice(residents, opt, notify, env=window) {
 let active=null,typing=null;
 const resident=who=>residents.list.find(r=>r.def.id===who||r.def.name===who);
 const stop=()=>{typing?.stop();active?.stop()};
 // Prepare the silent mouth poses once. Finishing the printed line does
 // not interrupt them. Use the character renderer's existing clock.
 function typewriter(who,chars,tickMs){
  typing?.stop();
  const actor=resident(who),speaker=actor?.ch;
  if(!speaker||!chars.length||(!speaker.faceVoice&&!speaker.glbReady))return;
  const plan=timeline(chars.join(''));
  const last=plan.frames.findLast(f=>f.vowel>=0);
  if(!last)return;
  // Do not stretch sentence-final punctuation into a long silent tail.
  const span=last.at+last.ms;
  const count=chars.length*textMultiplier,frames=[];
  let cursor=0;
  for(let i=0;i<count;i++){
   const t=(i+.5)*span/count;
   while(cursor<plan.frames.length&&t>=plan.frames[cursor].at+plan.frames[cursor].ms)cursor++;
   frames.push(mouthAt(plan.frames[cursor],t));
  }
  const start=performance.now();
  let bound=false,timer;
  const sample=(time=performance.now())=>frames[Math.floor((time-start)/tickMs)]||closed;
  const session=typing={
   bind(){
    if(typing!==session||active||actor.ch!==speaker||!speaker.faceVoice)return;
    speaker.faceVoice(sample);bound=true;
   },
   stop(){
    if(typing!==session)return;
    typing=null;clearTimeout(timer);
    if(bound&&!active)speaker.faceVoice?.(null);
   }
  };
  timer=setTimeout(session.stop,count*tickMs);
  if(speaker.faceVoice)session.bind();
  else speaker.glbReady.then(session.bind,()=>{});
  return session;
 }
 const hide=()=>{if(env.document.hidden)stop()};
 env.document.addEventListener('visibilitychange',hide);
 env.addEventListener('pagehide',stop);
 function button(host,who,text,lang=''){
  const actor=resident(who);
  if(!actor||!text?.trim())return;
  const btn=env.document.createElement('button');
  btn.type='button';btn.className='tw-voice';
  const label=on=>{
   btn.textContent=on?'■ 停止':'▶ 聞く';
   btn.setAttribute('aria-label',on?'読み上げを停止':actor.def.name+'のセリフを読み上げる');
   btn.setAttribute('aria-pressed',String(on))
  };
  label(false);host.appendChild(btn);
  const reader=createReader(env,msg=>{
   label(reader.active);
   if(!reader.active){
    if(active===reader){active=null;speaker?.faceVoice?.(null)}
    if(msg)notify(msg)
   }
  });
  let speaker;
  btn.onclick=e=>{
   e.stopPropagation();
   if(reader.active){reader.stop();return}
   stop();
   // Stop pending Android retries from the learning player before speaking.
   opt.speakStop?.();
   speaker=actor.ch;
   active=reader;
   reader.play(text,lang,1);
   const bind=()=>{if(active===reader&&speaker===actor.ch)speaker?.faceVoice?.(reader.sample)};
   if(speaker?.faceVoice)bind();
   else speaker?.glbReady?.then(bind,()=>{});
  };
  return ()=>{reader.stop();btn.remove()};
 }
 return {button,typewriter,stop,get playing(){return !!active},dispose(){
  stop();env.document.removeEventListener('visibilitychange',hide);
  env.removeEventListener('pagehide',stop)
 }};
}

// 聞き取り問題は既存プレイヤーを使う。再生開始前・解答者の発話中は相手を動かさない。
export function questionVoice(opt, actor) {
 let owner=null;
 function release(){
  if(owner){actor?.faceVoice?.(null);owner=null}
 }
 function read(text){
  release();
  if(!opt.speak)return;
  if(!actor){opt.speak(text);return}
  const job=owner={};
  const end=()=>{if(owner===job)release()};
  try {
   opt.speak(text,{
    onstart(){
     if(owner!==job)return;
     const plan=timeline(text),origin=performance.now();
     let i=0;
     actor.faceVoice?.(now=>{
      const t=(now-origin)/speechFraction;
      while(i<plan.frames.length && t>=plan.frames[i].at+plan.frames[i].ms)i++;
      return mouthAt(plan.frames[i],t);
     });
    },
    onend:end, onerror:end
   })
  }catch{end()}
 }
 return {read,release}
}
