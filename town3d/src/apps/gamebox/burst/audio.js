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
   case 'beat':tone('sine',172,51,.34,.82);tone('square',790*v,1520*v,.21,.12);break;
   case 'burst':tone('noise',320,9600,.65,.78);tone('sawtooth',39,456,.9,.22);tone('sine',290,2120,.5,.33,.36);break;
   case 'ouch':tone('sine',174,27,.77,1);tone('noise',1720,55,.87,.94);tone('sawtooth',94,36,.48,.31);break;
   case 'end':tone('noise',6200,440,.79,.94);tone('sine',480,43,.65,1);tone('triangle',290,1850,.68,.37,.2);break;
  }
 }
 return {unlock,song,play,get on(){return on},toggle(){on=!on;if(!volume)volume=1;if(bus)bus.gain.value=on?.55*volume:0;music.volume=.33*volume;unlock();song(playing);play('tap')},pause(v){if(v){music.pause();ctx?.suspend().catch(()=>{})}else{unlock();song(playing)}},dispose(){music.pause();music.removeAttribute('src');music.load();ctx?.close().catch(()=>{})}};
}
