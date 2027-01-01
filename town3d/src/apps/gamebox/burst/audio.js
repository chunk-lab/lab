// Synthesized impacts respond to the relative velocity of each contact.
export function sound(base,volume=1){
 let ctx,bus,noise,on=volume>0,playing=false;
 const music=new Audio();music.loop=true;music.preload='none';music.volume=.33*volume;
 function unlock(){
  if(!on)return;
  try{
   if(!ctx){
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    bus=ctx.createGain();bus.gain.value=.55*volume;bus.connect(ctx.destination);
    noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
    const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
   }
   if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  }catch{}
 }
 function song(play){
  playing=play;
  if(!play||!on||document.hidden){music.pause();return}
  if(!music.src)music.src=new URL('burst/arena.mp3',base).href;
  if(music.paused)music.play().catch(()=>{});
 }
 function tone(type,f,end,d,v,delay=0){
  if(!ctx||!on)return;
  const t=ctx.currentTime+delay,a=ctx.createGain();let o,n;
  if(type==='noise'){o=ctx.createBufferSource();o.buffer=noise;n=ctx.createBiquadFilter();n.type='lowpass';o.connect(n);n.connect(a)}
  else{o=ctx.createOscillator();o.type=type;o.connect(a);n=o}
  n.frequency.setValueAtTime(f,t);n.frequency.exponentialRampToValueAtTime(end,t+d);
  a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(v,t+.004);a.gain.exponentialRampToValueAtTime(.0001,t+d);
  a.connect(bus);o.start(t);o.stop(t+d+.01);
 }
 function play(kind,v=1){
  if(!on||!ctx)return;
  switch(kind){
   case 'tap':tone('triangle',700,1220,.12,.32);break;
   case 'arm':tone('sine',240,1830,.35,.4);tone('noise',100,5200,.4,.42);break;
   case 'hit':tone('sine',1360,870,.059,v*.55);tone('noise',4900,550,.072,v*.5);break;
   case 'rail':tone('sine',430,116,.106,v*.51);break;
   case 'launch':tone('noise',6900,165,.23,.92);tone('triangle',720,84,.16,.78);break;
   case 'pot':tone('sine',256,46,.37,.98);tone('triangle',860,1870,.3,.3,.07);tone('noise',3660,750,.2,.49);break;
   case 'magic':tone('noise',6600,310,.32,.7);tone('triangle',470+v*113,56,.35,.45);break;
   case 'claim':tone('sine',820,2180,.24,.35);tone('noise',1800,3500,.21,.39);break;
   case 'steal':tone('sawtooth',130,915,.31,.22);tone('noise',6100,186,.38,.65,.07);tone('sine',90,31,.47,.74,.09);break;
   case 'reverse':tone('noise',480,9200,.85,.73);tone('triangle',3350,94,.98,.38);break;
   case 'encore':tone('noise',5100,1330,.98,.68);tone('sine',456,3610,.67,.41);break;
   case 'crown':tone('sine',202,25,.78,.9);tone('noise',9600,180,.88,.9);tone('triangle',260,1860,.68,.4,.16);break;
   case 'burst':tone('noise',320,9600,.65,.78);tone('sawtooth',39,456,.9,.22);tone('sine',290+26*v,2120+22*v,.5,.33,.36);
    for(let i=0;i<=v%5;i++)tone('noise',4200+153*v,243,.18,.5,.64+i*.085);
    tone('triangle',160+31*v,46,.49,.73,1.16);tone('noise',8200,147,.32,.76,1.16);break;
   case 'ouch':tone('sine',174,27,.77,1);tone('noise',1720,55,.87,.94);tone('sawtooth',94,36,.48,.31);break;
   case 'end':tone('noise',6200,440,.79,.94);tone('sine',480,43,.65,1);tone('triangle',290,1850,.68,.37,.2);break;
  }
 }
 return {unlock,song,play,get on(){return on},toggle(){on=!on;if(!volume)volume=1;if(bus)bus.gain.value=on?.55*volume:0;music.volume=.33*volume;unlock();song(playing);play('tap')},pause(v){if(v){music.pause();ctx?.suspend().catch(()=>{})}else{unlock();song(playing)}},dispose(){music.pause();music.removeAttribute('src');music.load();ctx?.close().catch(()=>{})}};
}
