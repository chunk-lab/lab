import {clips} from './voice.js';
// Uses the host’s buses whenever the series shell owns the audio context.
export function raceAudio(host,pref,bytes){
 let ac,bgm,gain,engine,engineVol,wind,loop,buffer,pending,destroyed=false,playing=false,own=false,sayJob=null,voiceAt=0;
 let airNoise;
 let quizSource,quizBuffer,quizPack=-1,quizSerial=0;
 function stopSpeech(){
  quizSerial++;
  if(quizSource){try{quizSource.stop();quizSource.disconnect();}catch{}quizSource=null;}
  try{if(host.speech)host.speech.stop();else if(sayJob)window.speechSynthesis?.cancel();}catch{}
  sayJob=null;
 }
 function music(){
  if(!ac||!playing||destroyed||loop||!pref.music)return;
  if(!buffer){
   if(!pending)pending=bytes('bay.mp3').then(buf=>ac.decodeAudioData(buf)).then(decoded=>{buffer=decoded;music();}).catch(()=>{pending=null;});
   return;
  }
  loop=ac.createBufferSource();loop.buffer=buffer;loop.loop=true;loop.connect(bgm);loop.start();
 }
 function unlock(){
  if(destroyed)return;
  try{
   if(!ac){
    ac=host.sound?.ctx?.();
    if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();own=true;}
    bgm=ac.createGain();gain=ac.createGain();
    bgm.connect(host.sound?.bgmBus||ac.destination);gain.connect(host.sound?.sfxBus||ac.destination);
    gain.gain.value=host.audio?.sfx??.64;bgm.gain.value=.33*(host.audio?.bgm??.8);
   }
   if(ac.state==='suspended')ac.resume()?.catch(()=>{});
  }catch{}
 }
 function motor(){
  if(!ac||!pref.sfx||engine)return;
  engine=ac.createOscillator();engineVol=ac.createGain();wind=ac.createBiquadFilter();wind.type='lowpass';wind.frequency.value=330;
  engine.type='sawtooth';engine.frequency.value=52;engineVol.gain.value=.025;
  engine.connect(wind);wind.connect(engineVol);engineVol.connect(gain);engine.start();
 }
 function start(){playing=true;unlock();music();motor();}
 function stop(){
  playing=false;
  if(loop){loop.stop();loop.disconnect();loop=null;}
  if(engine){engine.stop();engine.disconnect();engineVol.disconnect();wind.disconnect();engine=null;}
  stopSpeech();
 }
 // Reuse one short noise buffer for tyres, passing air and collisions.
 function whoosh(kind){
  if(!ac.createBuffer)return;
  if(!airNoise){
   airNoise=ac.createBuffer(1,Math.ceil(ac.sampleRate*.54),ac.sampleRate);
   const data=airNoise.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  }
  const part=ac.createBufferSource(),filter=ac.createBiquadFilter(),vol=ac.createGain();
  const t=ac.currentTime,crash=kind==='hit',skid=kind==='slide',len=crash?.23:skid?.39:.48;
  part.buffer=airNoise;filter.type=crash?'lowpass':'bandpass';
  filter.frequency.setValueAtTime(crash?1150:skid?1850:260,t);
  filter.frequency.exponentialRampToValueAtTime(crash?72:skid?620:2120,t+len);
  vol.gain.setValueAtTime(.001,t);
  vol.gain.exponentialRampToValueAtTime(crash?.36:skid?.075:.126,t+(crash?.007:.064));
  vol.gain.exponentialRampToValueAtTime(.001,t+len);
  part.connect(filter);filter.connect(vol);vol.connect(gain);part.start(t);part.stop(t+len);
 }
 function effect(kind){
  if(!ac||!pref.sfx||destroyed)return;
  if(['power','slide','drift','hit','go'].includes(kind))whoosh(kind);
  const sweep={word:[810,1360,.125],ready:[650,1890,.21],count:[500,490,.165],go:[925,1270,.39],hit:[202,44,.36],wrong:[366,206,.21],click:[497,716,.073],win:[410,1630,.66],power:[138,920,.34],drift:[310,1344,.22]}[kind];
  if(!sweep)return;
  const [from,to,len]=sweep,o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
  o.type=kind==='hit'?'triangle':'sine';o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+len);
  g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.16,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+len);
  o.connect(g);g.connect(gain);o.start(t);o.stop(t+len+.01);
 }
 function say(phrase,manual=false){
  if(!phrase||(!manual&&(!pref.voice||host.audio?.voice===false)))return;
  stopSpeech();
  try{
   const lang='en-US',rate=manual?.85:1.01;
   if(ac){bgm.gain.setTargetAtTime(.082*(host.audio?.bgm??.8),ac.currentTime,.045);voiceAt=ac.currentTime+Math.min(3,phrase.length*.063+.44);}
   if(host.speech)host.speech.speak(phrase,{lang,rate,manual});
   else if(window.speechSynthesis){
    sayJob=new SpeechSynthesisUtterance(phrase);sayJob.lang=lang;sayJob.rate=rate;
    window.speechSynthesis.speak(sayJob);
   }else return false;
   return true;
  }catch{return false;}
 }
 async function listen(index,text){
  stopSpeech();unlock();
  if(!ac)return say(text,true);
  const serial=quizSerial;
  try{
   const [pack,offset,duration]=clips[index];
   if(!quizBuffer||quizPack!==pack){
    const decoded=await ac.decodeAudioData(await bytes('listen'+(pack||'')+'.mp3'));
    if(serial!==quizSerial||destroyed)return;
    quizBuffer=decoded;quizPack=pack;
   }
   if(serial!==quizSerial||destroyed)return;
   quizSource=ac.createBufferSource();quizSource.buffer=quizBuffer;
   quizSource.connect(ac.destination);quizSource.start(0,offset,duration);
   return true;
  }catch{if(serial===quizSerial)return say(text,true);}
 }
 function update(c){
  if(!ac)return;
  if(engine){engine.frequency.setTargetAtTime(44+c.v*3.6+Math.sin(c.s*.6)*1.5,ac.currentTime,.064);engineVol.gain.setTargetAtTime(c.pit?.002:c.skid?.062:c.boost?.044:.03,ac.currentTime,.05);}
  if(voiceAt&&ac.currentTime>=voiceAt){bgm.gain.setTargetAtTime(.33*(host.audio?.bgm??.8),ac.currentTime,.13);voiceAt=0;}
 }
 return {start,stop,unlock,effect,say,listen,stopSpeech,update,dispose(){stop();destroyed=true;gain?.disconnect();bgm?.disconnect();if(own)ac.close()?.catch(()=>{});}};
}

