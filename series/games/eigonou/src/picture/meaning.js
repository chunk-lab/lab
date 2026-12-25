import {sentenceParts,N,predV,predS,predHead} from '../engine.js';
import {APP} from '../play.js';
import {labSenses} from './senses.js';
// Reading model. The native clause is authoritative. Never edit a clause inside the renderer.
export const labParts = (()=>{
  const group={i:['i'],you:['you'],he:['he'],she:['she'],we:['i','you'],they:['he','she']};
  const timeLabels={past:'過去',pres:'現在',fut:'未来',prog:'進行中',pastprog:'過去進行',futprog:'未来進行',perf:'現在完了',pastperf:'過去完了',futperf:'未来完了',perfprog:'完了進行',pastperfprog:'過去完了進行',futperfprog:'未来完了進行'};
  const space={to:'行き先まで',toward:'その方向へ',towards:'その方向へ',from:'出発点から',into:'外から中へ',in:'範囲の中',inside:'内側',outside:'外側',on:'面に接する',onto:'面の上へ',over:'上を越える',under:'下にある',above:'上にある',below:'下にある',behind:'後ろ側',through:'中を通り抜ける','across from':'向かい側',across:'端から端へ',near:'すぐ近く',by:'すぐそば',beside:'隣に',between:'間に',around:'周囲に',along:'沿って',at:'この地点',up:'上へ',down:'下へ',out:'中から外へ',off:'離れる',with:'一緒に',for:'目的・用途',of:'結びつき',after:'その後',before:'その前'};
  const roles={subj:'中心',verb:'動き',obj:'対象',iobj:'相手',by:'行った人',place:'場所',state:'状態',time:'いつ',manner:'どのように',aux:'時・気持ち',neg:'打ち消し',freq:'頻度',qaux:'問いかけ',wh:'知りたい部分',thing:'あるもの',there:'存在',cj:'つながり',than:'比べる相手',scope:'比べる範囲',sobj:'状態の対象',prep:'関係',to:'目的',lead:'前提',with:'一緒に',tail:'補足',if:'条件',that:'内容'};
  function cast(id,entity,avoid=[]){
    let k=(id||'').replace(/^p:/,''),name=(entity?.en||'').toLowerCase();
    if(group[k]){
      const members=group[k].slice();
      if(k==='we'&&avoid.includes('you'))members[1]=avoid.includes('he')?'she':'he';
      if(k==='they'&&avoid.includes('he'))return ['she','youPeer'];
      if(k==='they'&&avoid.includes('she'))return ['he','youPeer'];
      return members;
    }
    if(!id?.startsWith('p:')||k==='it'||entity?.thing||entity?.animal||/\b(cat|dog|horse|duck|bird|cow|animal|chicken|lion|fox|pig|monkey|frog|sheep|elephant|rabbit|bear|mouse|fish|tiger)s?\b/.test(name))return [];
    const female=/\b(girl|aunt|sister|woman|daughter|wife|mother|grandmother|lady|mom|mum|grandma)s?\b/.test(name)||entity?.g==='f';
    const male=/\b(boy|uncle|brother|man|men|son|husband|father|grandfather|dad|grandpa)s?\b/.test(name);
    let first=female?'she':male?'he':avoid.includes('he')?'she':'he';
    return entity?.pl?[first,female?'shePeer':male?'hePeer':first==='he'?'she':'he']:[first];
  }
  function prop(str){
    const m=String(str||'').toLowerCase().match(/\b(stones?|pebbles?|cans?|balls?|football|basketball|volleyball|flowers?|books?|boxes|box|apples?|watches|watch|gift|present|notebooks?|bottles?|cups?|letters?|cards?|tickets?|pens?|pencils?|keys?|phone|bag|camera|umbrella|cake|hat|sandwich|banana|orange|cookie|bread|water|paper|doll|toy|coin|glasses|money)$/);
    if(!m)return '';
    return ({football:'ball',volleyball:'ball',basketball:'ball',balls:'ball',flowers:'flower',books:'book',notebooks:'book',notebook:'book',boxes:'box',apples:'apple',watches:'watch'})[m[1]]||m[1];
  }
  function sense(word,ja,context,state,link){
    const choose=(v,cue)=>({...labSenses.get(v),cue:cue||labSenses.get(v)?.cue||ja});
    if(state)return link&&['turn','get','become','grow'].includes(link)?choose('become'):{path:'keep',icon:'state',cue:'主語の状態'};
    if(!word)return {path:'idle',icon:'dot',cue:'だれ・なに'};
    if(word==='have'){
      if(/食べ|飲む/.test(ja)||/\b(breakfast|lunch|dinner|supper)\b/.test(context))return choose(/飲/.test(ja)?'drink':'eat');
      if(/言い争|討論|話す/.test(ja))return choose('discuss');
      if(/入って|ついて|のって|生えて/.test(ja))return choose('contain');
      if(/休み/.test(ja))return choose('rest');
      if(/楽し/.test(ja))return choose('enjoy');
      if(/開く|する|している/.test(ja))return choose('do',ja);
    }
    if(word==='hold'&&/開く|行う|meeting|party|festival|event/.test(ja+context))return choose('organize','催しを開く');
    if(word==='hold'&&/入って/.test(ja))return choose('contain');
    if(word==='play'&&/piano|guitar|instrument|harp|music|violin|drum|flute|song|演奏|ひく/.test(context+ja))return choose('sing','演奏する');
    if(word==='play'&&/soccer|football/.test(context))return choose('kick','サッカーをする');
    if(word==='run'&&/流れ/.test(ja))return choose('flow');
    if(word==='run'&&/遅れ/.test(ja))return choose('delay');
    if(/^(give|make|have)$/.test(word)&&/speech|talk|lecture|発表|伝える/.test(context+ja))return choose('speak');
    if(/^(take|get|catch|go|come|give|have|hold|see|look|stand|find|make|show|save|grow|draw|meet|feel|lose|call|use|leave|get|bring|play|break)$/.test(word)){
      for(const [rx,w] of [[/時間が|かかる/,'delay'],[/探す|さがす/,'search'],[/乗る/,'ride'],[/散歩/,'walk'],[/中に入|入る/,'enter'],[/消える/,'vanish'],[/増える/,'increase'],[/会う/,'meet'],[/下り|しずむ/,'fall'],[/描く|かく/,'write'],[/示す|表す/,'show'],[/なくす|失う/,'lose'],[/負け/,'fail'],[/起こる|行われる/,'happen'],[/送る|送って/,'send'],[/取りのぞ|取り除く/,'remove'],[/つれて|持っていく/,'carry'],[/見学|見る|見える/,'see'],[/起きる/,'wake'],[/入れる/,'put'],[/座る/,'sit'],[/助け|救う/,'protect'],[/になる|くなる/,'become'],[/受け取る|もらう/,'receive']])if(rx.test(ja))return choose(w,ja);
    }
    return labSenses.get(word)||{path:'across',icon:'spark',cue:ja||word,open:true};
  }
  function read(){
    let parts=sentenceParts(APP.S).filter(p=>p.en&&!p.hole&&!p.subStart&&!p.subEnd).map(p=>({...p,role:p.key.split('.').pop(),cl:p.key.split('.')[0]}));
    const main=APP.S.main;
    // Before a complement is chosen the native engine holds its preposition
    // back. Keep it attached to the verb for the draft and spoken cue only.
    const waiting=predV(main);
    if(waiting?.prep&&!main.obj&&!main.subs?.comp&&!['obj','action'].includes(main.q?.wh)&&
       !parts.some(p=>p.cl==='m'&&p.role==='prep')){
      const part=parts.find(p=>p.cl==='m'&&p.role==='verb');
      if(part&&!part.en.endsWith(' '+waiting.prep))part.en+=' '+waiting.prep;
    }
    if(!parts.length&&!main.subj&&!main.pred&&!main.thing)return null;
    const scenes={};
    for(const key of new Set(['m',...parts.map(p=>p.cl)])){
      const sub=main.subs?.[key],raw=key==='m'?main:sub?.c;
      // Mirror the native shared predicate ('and', 'but', 'or') and the
      // relative head without changing the stored lesson.
      const cl=raw?.share?{...raw,tense:main.tense,modal:main.modal,neg:main.neg}:raw;
      if(!cl)continue;
      const tokens=parts.filter(p=>p.cl===key);
      const txt=r=>tokens.find(x=>x.role===r)?.en||'';
      const state=cl.pred?.k==='s'||cl.type==='exist',v=predV(cl),st=predS(cl),word=state?(cl.link||'be'):v?.en?.trim().toLowerCase()||'';
      // Non-finite clauses carry no second subject in the English ribbon.
      // Keep the same actor on screen without adding a pronoun to the sentence.
      const implicit=!cl.subj&&(key==='purpose'||key==='part'||key==='comp'&&cl.vform);
      const head=key==='rel'&&sub.gap!=='o'
        ?sub.head==='pred'?predHead(main):sub.head==='thing'?main.thing:
          sub.head==='subj'?(main.passive?main.obj:main.subj):main.obj
        :null;
      const sid=head||(key==='caus'?main.obj:cl.share||implicit?main.subj:cl.subj)||((implicit?main:cl).type==='imp'?'p:you':null);
      const subj=N(sid),target=state&&st?st:N(cl.type==='exist'?cl.thing:cl.useObj?cl.obj:null),rec=N(cl.iobj);
      const receiver=cast(cl.iobj,rec),cast1=cl.q?.wh==='subj'?[]:cast(sid,subj,receiver);
      const agent=cl.passive?(txt('by').replace(/^by /i,'')||subj?.en):txt('subj')||subj?.en;
      const person=sid?.slice(2),who=group[person]?person:cast1[0]||'';
      const thing=(cl.passive?txt('subj'):txt('obj'))||txt('thing')||txt('state')||target?.en||st?.en||'';
      const gloss=v?.ja||st?.ja||'',context=thing.toLowerCase()+' '+(v?.tail||'');
      const type=cl.subs?.caus && /^(make|let|have|help)$/.test(word)
        ?{path:'across',icon:'hand',cue:{make:'相手を動かす',let:'相手に任せる',have:'相手にしてもらう',help:'相手を助ける'}[word]}
        :sense(word,gloss,context,state,cl.link);
      const soccer=word==='play'&&type.icon==='feet',noun=prop(thing);
      const action=soccer?'kick':v?.pv||v?.tail||v?.prep?'phrase':word||'idle';
      const item=soccer?'ball':noun||(word==='kick'?'ball':'box');
      const pending=['kick','hold','give'].includes(action)&&!thing&&!soccer;
      const recipient=receiver[0]||null;
      const objOK=(!thing||noun||soccer)&&(!(word==='kick')||!thing||['ball','box','apple','stone','pebble','can'].includes(noun));
      const canRig=!!(cast1.length&&!cl.passive&&cl.q?.wh!=='obj'&&(
        (!word)||(['walk','run'].includes(word)&&!thing&&type.icon==='steps'||word==='run'&&type.icon==='fast'&&!thing)||
        (action==='kick'&&objOK)||(action==='hold'&&objOK&&type.icon==='hand')||
        (action==='give'&&objOK&&type.icon==='parcel'&&(!cl.iobj||recipient)&&receiver.length<2)));
      const place=txt('place'),sobj=txt('sobj');
      const extra=tokens.find(t=>t.addedPrep||t.role==='with');
      const ref=cl.sobj||cl.prepObj?.ref||cl.phrases?.[extra?.cat]?.ref||(extra?.role==='with'?cl.with:null);
      const related=N(ref),relatedCast=cast(ref,related,cast1);
      const attached=extra||[cl.cpm,cl.opm,cl.spm].map((post,i)=>post&&{
        en:post.en,ja:post.ja,post:true,role:i===0?'state':(i===1)!==!!cl.passive?'obj':'subj'
      }).find(Boolean);
      const expression=implicit&&key==='comp'&&!main.neg?predS(main)?.en:'';
      const relation=(sobj||place||txt('prep')||v?.prep||v?.tail||'').toLowerCase();
      const preposition=relation.match(/^(across from|out of|in front of|next to|away from|on top of)\b/)?.[0]||relation.split(' ')[0];
      // A non-finite verb has a form, but no independent tense of its own.
      const inherited=implicit||key==='caus';
      const tense=(inherited?main.tense:cl.tense)||'pres',future=tense.startsWith('fut'),past=tense.startsWith('past'),progressive=tense.endsWith('prog'),perfect=tense.includes('perf');
      const neg=!!cl.neg||cl.freq==='never'||tokens.some(x=>/\bnot\b|n't\b/.test(x.en));
      const subjectLabel=cl.q?.wh==='subj'?'?':agent||txt('there')||txt('wh')||'';
      const objLabel=cl.q?.wh==='obj'?'?':thing;
      const tn=txt('verb')||word;
      const identity=JSON.stringify([key,sid,cl.iobj,word,thing,place,tense,neg,cl.modal,cl.q,tokens.map(x=>x.en)]);
      const core=word==='be'?(cl.type==='exist'?'そこにある':st?.ja||'状態'):gloss;
      scenes[key]={key,tokens,who,cast:cast1,sid,recipient,receiver:recipient,receivers:receiver,other:recipient,actors:[subj,target,rec],
        degree:cl.degree,comparison:txt('than')||txt('scope'),against:cl.than?cast(cl.than,N(cl.than)):[],
        word,verb:action,displayVerb:tn,gloss:core,type,rig:canRig,pending,item,soccer,subj:subjectLabel,obj:objLabel,iobj:txt('iobj')||rec?.obj||rec?.en||'',
        passive:!!cl.passive,state,form:cl.type,place,preposition,sobj,related,relatedCast,attached,expression,time:txt('time'),manner:txt('manner'),freq:txt('freq'),modal:cl.modal,modalText:txt('aux'),neg,
        question:!!cl.q,tense,future,past,progressive,perfect,theme:tense.startsWith('past')?'#98521c':future?'#6545bd':'#047c71',
        title:cl.type==='imp'?'指示':timeLabels[tense]||'現在',rate:/slow/i.test(txt('manner'))?.72:/fast|quick/i.test(txt('manner'))?1.35:1,
        identity,focus:'verb',signature:tokens.map(p=>p.en).join(' ')};
    }
    return {scenes,parts,signature:parts.map(p=>p.en).join(' ').replace(/^./,s=>s.toUpperCase()),identity:JSON.stringify(Object.values(scenes).map(s=>s.identity)),key:APP.active==='main'?'m':APP.active};
  }
  return {read,roles,space,timeLabels,cast,prop};
})();
export function conceptForDraft(model){
  if(!model)return null;
  return {...model.scenes[model.key]||model.scenes.m,model,draft:true,identity:model.identity,signature:model.signature};
}
export function draftFocus(prev,data,r,sub,last){
  if(!prev)return data.word?'verb':'subj';
  if(prev.tense!==data.tense)return 'aux';
  if(prev.sid!==data.sid)return 'subj';
  if(prev.word!==data.word||prev.neg!==data.neg)return 'verb';
  if(prev.iobj!==data.iobj)return 'iobj';
  if(data.attached&&prev.attached?.en!==data.attached.en)return data.attached.role;
  if(prev.obj!==data.obj)return data.state?'state':'obj';
  for(const role of ['sobj','place','time','manner','freq'])if(prev[role]!==data[role])return role;
  return ({S:'subj',V:'verb',O:sub==='iobj'?'iobj':data.state?'state':'obj',T:data.place?'place':'time',L:'lead'})[r]||last||'verb';
}
