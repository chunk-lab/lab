import {mount, clamp, shuffle, rnd, ink, gold, pink, mint, teams} from './arcade/stage.js';
import {badge} from './arcade/badges.js';
import {loadDict} from '../en_data.js';
import {SW} from '../stream_words.js';
import {eyes} from './arcade/scenes.js';

export default {
  id: 'shiritori', en: 1, title: 'しりとり爆弾', icon: badge('shiritori'), desc: 'ひとつの導火線を押しつけろ！',
  rule: '最後の文字で始まる3文字以上の英単語を入力。使った単語は同じラウンドで使えないよ。導火線は2人で1本。爆発前に相手の苦手な頭文字を返そう。',
  options: [{ key: 'to', label: '何本先取', choices: [[2, '2本'], [3, '3本'], [5, '5本']], def: 3 }, { key: 'fuse', label: '爆弾の長さ', choices: [[0, 'ふつう'], [1, '長め']], def: 0 }],
  start(host){return mount(host,game);}
};

const keys=['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'];
const initial='bcdfghlmprst';
function game(e){
  const {opt:o,two,host,cpu,sound,box,grad,dot,line,poly,star,label,wrap,at}=e;
  const goal=o.trial?1:o.to||3,full=o.fuse?50:30;
  let dict,byLetter,phase='load',offline=false,turn=0,time,used,word,letter,entry,hint,issue,delay,wait,air,clock,round=0;
  const known={},weak=[],identity=host.players[1].cpu?.id||host.players[1].name;
  let target='',mind='',typo=false,slip=false;
  function setup(d){
    if(e.dead||dict)return;
    dict=new Map();byLetter={};
    for(const r of d.list){
      if(r.rank>=20000||!/^[a-z]{3,}$/.test(r.w)||dict.has(r.w))continue;
      dict.set(r.w,r);(byLetter[r.w[0]]??=[]).push(r.w);
    }
    // 固定の語彙。CPUはこの手持ちからしか答えられない
    let hash=7;for(const c of identity)hash=(hash*31+c.charCodeAt(0))>>>0;
    const roll=()=>((hash=Math.imul(hash,1664525)+1013904223>>>0)/4294967296);
    for(const l of 'abcdefghijklmnopqrstuvwxyz'){
      const n=cpu(380,900,1950);
      known[l]=(byLetter[l]||[]).filter(w=>dict.get(w).rank<n && roll()<.73);
    }
    weak.push(...Object.keys(known).filter(x=>known[x].length>1&&'esdt'.includes(x)===false).sort((a,b)=>known[a].length-known[b].length).slice(0,2));
    for(const l of weak)known[l]=known[l].slice(0,1);
    play();
  }
  function fallback(){
    if(dict||e.dead)return;offline=true;
    setup({list:Object.values(SW).flat().map(([w,pos,ja],rank)=>({w:w.toLowerCase(),ps:[[pos,ja]],rank}))});
  }
  if(host.lexicon)setup(host.lexicon);else loadDict(host.dictUrl).then(setup).catch(fallback);
  function play(){
    time=full;used=new Set();word='';turn=round++%2;air=0;
    begin(initial[Math.floor(Math.random()*initial.length)]);
  }
  function begin(l){
    letter=l;entry=l;hint='';issue='';delay=0;phase='play';
    clock=Math.ceil(time);
    if(!two&&turn){
      const bag=known[l]||[],left=shuffle(bag.filter(w=>!used.has(w)));
      target=left.find(w=>w.length<=6)||left[0]||'';
      const repeat=bag.some(w=>used.has(w))&&Math.random()<.45;
      mind=repeat?'さっき使った…':left.length<3?'えーっと…':'考え中…';
      wait=(.48+4/(1+left.length*.38))*cpu(1.5,1,.74)*rnd(.72,1.7)+(repeat?2:0);
      if(!target){mind='出てこない…';wait=rnd(3,5);}
      typo=Math.random()<cpu(.45,.28,.14);slip=false;
    }
  }
  const options=()=> (byLetter[letter]||[]).filter(w=>!used.has(w));
  function reject(text){issue=text;delay=1.15;sound('ng');}
  function send(w){
    if(w.length<3)return reject('3文字以上で入力しよう');
    if(w[0]!==letter)return reject(letter.toUpperCase()+' から始めよう');
    if(!dict.has(w))return reject('辞書にない単語です');
    if(used.has(w))return reject('使用済みの単語です');
    word=w;used.add(w);
    air=.74;phase='pass';delay=0;issue='';hint='';sound('throw');
    if(!turn||two){
      const row=dict.get(w),[pos,ja]=row.ps[0];
      host.learn?.({en:w,ja,pos,multi:row.ps.length,src:'しりとり爆弾'});
      e.burst(turn,180,e.h*.6,mint,14,'PASS !');
    }
  }
  function act(s,k){
    if(phase!=='play'||turn!==s)return;
    issue='';delay=0;
    if(k==='OK'){send(entry);return;}
    if(k==='?'){
      const shortlist=options().filter(w=>w.startsWith(entry)&&w.length>entry.length).slice(0,100);
      const w=shortlist.find(x=>x.length<=6)||shortlist[0];
      if(!w){reject('少し消してからヒントを押そう');return;}
      hint=w.slice(0,Math.min(w.length-1,entry.length+1)).toUpperCase()+'…   '+dict.get(w).ps[0][1];
      sound('item');return;
    }
    hint='';
    if(k==='←')entry=entry.slice(0,Math.max(1,entry.length-1));
    else if(entry.length<32)entry+=k.toLowerCase();
    sound('tap');
  }
  function boom(){
    phase='boom';e.scores[1-turn]++;sound('boom');air=1.65;
    e.burst(turn,180,e.h*.34,pink,48);
  }
  function tick(dt){
    if(!dict){if(e.t>5)fallback();return;}
    if(phase==='pass'){
      if((air-=dt)<=0){
        turn=1-turn;begin(word.slice(-1));
        if(!options().length)boom();
      }return;
    }
    if(phase==='boom'){
      if((air-=dt)<=0){if(Math.max(...e.scores)>=goal)e.end(used.size+' 語のラリー');else play();}return;
    }
    delay=Math.max(0,delay-dt);time=Math.max(0,time-dt);
    if(time<=0){boom();return;}
    if(time<6&&Math.ceil(time)<clock){clock=Math.ceil(time);sound('tick');}
    if(!two&&turn&&(wait-=dt)<=0){
      if(!target){boom();return;}
      wait=rnd(.16,.38)*cpu(1.6,1.25,.89);
      if(slip){entry=entry.slice(0,-1);slip=false;mind='あ、違う！';wait+=.55;}
      else if(typo&&entry.length>=2){entry+=target[entry.length]==='e'?'r':'e';typo=false;slip=true;wait+=.55;}
      else if(entry.length<target.length){entry+=target[entry.length];mind='入力中';sound('tap');}
      else send(entry);
    }
  }
  function key(ev){
    if(!two&&turn===1||ev.repeat||!dict)return;
    const k=ev.key==='Enter'?'OK':ev.key==='Backspace'?'←':ev.key;
    if(k==='OK'||k==='←'||/^[A-Za-z]$/.test(k)){ev.preventDefault();act(turn,k);}
  }
  function draw(s,h){
    e.sky(h,'#311839','#983447','#281631',e.t);
    if(!dict){e.toast('LOADING','辞書を準備中');return;}
    const mine=turn===s,live=mine&&phase==='play',compact=h<515,top=clamp(h*.45,116,348);
    e.hud(s,'FUSE  /  '+goal+'本先取',offline?'基本辞書で対戦':used.size+' 語のラリー');
    label(mine?'あなたの番':'相手の番',57,64,15,teams[turn],96);
    label(time.toFixed(1)+' s',304,64,21,time<6?gold:'#fff',88);
    e.meter(12,81,88,8,time/full,time<6?pink:gold);
    if(!two)label('苦手 '+weak.join('・').toUpperCase(),304,89,13,gold,94);
    const passing=phase==='pass',hot=time<6;
    const u=passing?1-air/.74:0,r=Math.min(1.24,(top-60)/104);
    const by=44+(top-44)*.56;
    at(180+(mine?-1:1)*Math.sin(u*Math.PI*2)*49,by+Math.sin(e.t*5)*3-Math.sin(u*Math.PI)*13,r,()=>{
      if(phase==='boom'){star(0,0,74,'#ff5731',13);star(0,0,55,gold,11);return;}
      dot(0,5,48,grad(-41,85,'#55558b','#292449','#100f27'),hot?pink:'#ffb461',3);
      box(-15,-48,30,15,'#af6751',4,ink,2);
      const len=Math.max(5,36*time/full);
      line('#ffc591',6,0,-48,11,-59,11+len,-57);
      star(11+len,-57,14+4*Math.cos(e.t*22),gold,8,.39);dot(11+len,-57,6,'#fff');
      eyes(e,0,-13,1.45,hot?3:1,'#fff');
      label((passing?word.slice(-1):letter).toUpperCase(),0,19,35,gold);
    },hot?.09*Math.cos(e.t*30):Math.sin(e.t*4)*.07);
    if(!compact){
      label(word?word.toUpperCase()+'    ›    '+(passing?word.slice(-1):letter).toUpperCase():'この文字からスタート',180,top-38,16,gold,320);
      if(word)label(dict.get(word).ps[0][1],180,top-16,11,'#fff',322);
    }
    const start=top+Math.min(105,(h-top)*.30),last=h-Math.min(73,(h-top)*.22);
    box(11,top,338,start-top-6,'#17142f',13,live?mint:'#bf83a9');
    const status=delay?issue:hint||(!live?passing?'爆弾をパス！':!two?mind:'相手の番':word&&compact?word.toUpperCase()+'  の次は？':'最初の1文字は入力済み');
    label(status,180,top+(start-top)*.21,compact?11:13,delay?pink:gold,314);
    label((passing?word:entry).toUpperCase()+(live?'_':''),180,top+(start-top)*.61,compact?22:30,'#fff',312);
    const rh=(last-start)/3;
    keys.forEach((row,j)=>{
      row.split('').forEach((k,i)=>{
        const r=[(360-row.length*35)/2+35*i,start+rh*j,32,rh-3];
        e.button(s,r,k,live?()=>act(s,k):null,live?'#fff7ec':'#553959',17,live?ink:'#a492ba');
      });
    });
    const bh=h-last-8;
    e.button(s,[8,last,87,bh],'ヒント',live?()=>act(s,'?'):null,'#644374',14,'#fff');
    e.button(s,[102,last,77,bh],'←',live?()=>act(s,'←'):null,'#805372',19,'#fff');
    e.button(s,[186,last,166,bh],live?'パス！  ▶':'待機中',live?()=>act(s,'OK'):null,live?mint:'#865679',17,live?ink:'#fff');
    if(phase==='boom')e.toast('BOOM !',host.players[1-turn].name+'  ＋1',gold,top+24);
  }
  return {draw,key,tick,title:'しりとり爆弾',guide:'導火線は2人で1本！ 最後の文字から始めて、爆発する前にパス。'};
}
