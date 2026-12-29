import {wardrobe} from './identity.js';
import {refine} from './context.js';
import {largeAction} from './largeActions.js';
import {sentenceParts,N,predV,predS,predHead} from '../engine.js';
import {APP} from '../play.js';
import {labSenses,phraseActions} from './senses.js';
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
    if(/^(everybody|everyone|all|(?:the |a |one |a young |the young )?couple)\b/.test(name))return ['he','she'];
    const female=/\b(girl|aunt|sister|woman|daughter|wife|women|mother|grandmother|lady|mom|mum|grandma)s?\b/.test(name)||entity?.g==='f';
    const male=/\b(boy|uncle|brother|man|men|son|husband|father|grandfather|dad|grandpa)s?\b/.test(name);
    let first=female?'she':male?'he':avoid.includes('he')?'she':'he';
    return entity?.pl?[first,female?'shePeer':male?'hePeer':first==='he'?'she':'he']:[first];
  }
  function prop(str){
    const m=String(str||'').toLowerCase().match(/\b(stones?|pebbles?|cans?|balls?|football|basketball|volleyball|flowers?|books?|boxes|box|apples?|watches|watch|gift|present|notebooks?|bottles?|cups?|letters?|cards?|tickets?|pens?|pencils?|keys?|phone|bag|camera|umbrella|cake|hat|sandwich|banana|orange|cookie|bread|water|paper|doll|toy|coin|glasses|money)$/);
    if(!m)return '';
    return ({football:'ball',volleyball:'ball',basketball:'ball',balls:'ball',flowers:'flower',books:'book',notebooks:'book',notebook:'book',boxes:'box',apples:'apple',watches:'watch'})[m[1]]||m[1];
  }
  function sense(word,ja,context,state,link,id){
    const choose=(v,cue)=>{
      const action=labSenses.get(v);
      return {...action,move:v,cue:cue||(!ja||/^(する|している|いる|ある|出す)$/.test(ja)?action?.cue:ja)};
    };
    if(state)return link&&['turn','get','become','grow'].includes(link)?choose('become'):{path:'keep',icon:'state',cue:'主語の状態'};
    if(!word)return {path:'idle',icon:'dot',cue:'だれ・なに'};
    // Distinguish posture and location, a meeting from a physical grip,
    // and senses that depend on the object rather than the base spelling.
    if(word==='stand'&&/置いて|建って/.test(ja))return choose('stay');
    if(word==='stand'&&/並ぶ/.test(ja))return choose('line');
    if(word==='stand'&&/なる/.test(ja))return choose('become');
    if(word==='sit'&&/とまる/.test(ja))return choose('perch');
    if(word==='go'&&/消える/.test(ja))return choose('vanish');
    if(word==='live'&&/出てくる/.test(ja))return choose('appear');
    if(word==='put'&&/入れる|しまう/.test(ja))return choose('insert');
    if(word==='hold'&&/開く|行う|meeting|party|festival|event/.test(ja+context))return choose('gathering','催しを開く');
    if(word==='save'&&/貯め|money/.test(ja+context))return choose('savecoin');
    if(word==='offer'&&/見わたせる/.test(ja))return choose('see');
    if(word==='shoot'&&/撮/.test(ja))return choose('photo');
    if(word==='lie'&&/置いて|ある/.test(ja))return choose('stay');
    if(word==='give'&&/kiss/.test(context))return choose('kiss');
    if(word==='give'&&/review/.test(context))return choose('check');
    if(word==='give'&&/performance/.test(context))return choose('perform');
    if(word==='give'&&/keynote/.test(context))return choose('speak');
    if(word==='take'&&/かかる/.test(ja))return choose('duration','時間がかかる');
    if(word==='wear'&&/watch/.test(context))return choose('wrist');
    if(word==='wear'&&/hat/.test(context))return choose('hat');
    if(word==='play'&&/game|chess|cards?|puzzle/.test(context))return choose('game');
    if(word==='turn'&&/黄色|茶色|金色/.test(ja))return choose('recolor');
    const action=phraseActions.get(id);
    if(action)return choose(action);
    if(word==='take'&&/撮|photo|picture/.test(ja+context))return choose('photo');
    if(word==='get'&&/手に入れ|得る/.test(ja))return choose('get');
    if(word==='get'&&/着く/.test(ja))return choose('arrive');
    if(word==='get'&&/exercise/.test(context))return choose('exercise');
    if(word==='lie'&&/うそ|嘘/.test(ja))return choose('pretend');
    if(word==='miss'&&/恋し/.test(ja))return choose('wish');
    if(word==='leave'&&/忘れ|置|残/.test(ja))return choose(/忘れ/.test(ja)?'lose':'put');
    if(word==='call'&&/電話/.test(ja))return choose('phone');
    if(word==='grab'&&/食べ/.test(ja))return choose('eat');
    if(word==='beat'&&/負か/.test(ja))return choose('defeat');
    if(word==='pass'&&/渡/.test(ja))return choose('give');
    if(word==='spend'&&/過ご/.test(ja))return choose('wait');
    if(word==='cover'&&/取り上げ|あつか/.test(ja))return choose('discuss');
    if(word==='share'&&/話|発表|教え/.test(ja))return choose('tell');
    if(word==='give'&&/answer|speech|advice|information|message|report|talk/.test(context))return choose('tell');
    if(word==='give'&&/look|glance/.test(context))return choose('look');
    if(word==='draw'&&/引|ひく/.test(ja))return choose('pull');
    if(word==='show'&&/案内/.test(ja))return choose('guide');
    if(word==='hold'&&/だく/.test(ja))return choose('hug');
    if(word==='keep'&&/守る/.test(ja))return choose('protect');
    if(word==='make'){
      if(/statement|comment|request|promise/.test(context))return choose('tell');
      if(/noise|ticks/.test(context))return choose('sound');
      if(/編む|編んで/.test(ja))return choose('knit');
      if(/shot/.test(context))return choose('score');
      if(/effort/.test(context))return choose('try');
      if(/plan|preparations/.test(context))return choose('plan');
      if(/profit/.test(context))return choose('savecoin');
      if(/tea|coffee/.test(context))return choose('brew');
      if(/choice/.test(context))return choose('choose');
      if(/mistake/.test(context))return choose('fail');
      if(/落ち着かせる/.test(ja))return choose('relax');
      if(/焼く|bread|cake|cookies|soup|pizza/.test(ja+context))return choose('cook');
      if(/する|させ|変え/.test(ja))return choose('change');
      if(/走る/.test(ja))return choose('run');
      if(/決める/.test(ja))return choose('decide');
    }
    if(word==='have'){
      if(/smell|scent/.test(context))return choose('emit');
      if(/taste/.test(context))return choose('taste');
      if(/idea|dream/.test(context))return choose('think');
      if(/feeling/.test(context))return choose('feel');
      if(/受け取|もらう/.test(ja))return choose('receive');
      if(/見る|見える/.test(ja))return choose('see');
      if(/食べ|飲む/.test(ja)||/\b(breakfast|lunch|dinner|supper)\b/.test(context))return choose(/飲/.test(ja)?'drink':'eat');
      if(/言い争|討論|話す/.test(ja))return choose('discuss');
      if(/入って|ついて|のって|生えて/.test(ja))return choose('contain');
      if(/休み/.test(ja))return choose('rest');
      if(/楽し/.test(ja))return choose('enjoy');
      if(/している/.test(ja))return choose('contain');
      if(/開く/.test(ja))return choose('gathering');
    }
    if(word==='hold'&&/入って/.test(ja))return choose('contain');
    if(word==='play'&&/piano|guitar|instrument|harp|music|violin|drum|flute|song|演奏|ひく/.test(context+ja))return choose('sing','演奏する');
    if(word==='play'&&/soccer|football/.test(context))return choose('kick','サッカーをする');
    if(word==='run'&&/流れ/.test(ja))return choose('flow');
    if(word==='run'&&/遅れ/.test(ja))return choose('delay');
    if(/^(give|make|have)$/.test(word)&&/speech|talk|lecture|発表|伝える/.test(context+ja))return choose('speak');
    if(/^(take|get|catch|go|come|give|have|hold|see|look|stand|find|make|show|save|grow|draw|meet|feel|lose|call|use|leave|get|bring|play|break)$/.test(word)){
      for(const [rx,w] of [[/時間が|かかる/,'delay'],[/探す|さがす/,'search'],[/乗る/,'ride'],[/散歩/,'walk'],[/中に入|入る/,'enter'],[/消える/,'vanish'],[/増える/,'increase'],[/会う/,'meet'],[/下り|しずむ/,'fall'],[/描く|かく/,'write'],[/示す|表す/,'show'],[/なくす|失う/,'lose'],[/負け/,'fail'],[/起こる|行われる/,'happen'],[/送る|送って/,'send'],[/取りのぞ|取り除く/,'remove'],[/つれて|持っていく/,'carry'],[/見学|見る|見える/,'see'],[/起きる/,'wake'],[/入れる/,'put'],[/座る/,'sit'],[/助け|救う/,'protect'],[/になる|くなる/,'become'],[/受け取る|もらう/,'receive']])if(rx.test(ja))return choose(w,ja);
    }
    if(labSenses.has(word))return choose(word);
    const alias=id?.startsWith('b_')&&largeAction(word);
    if(alias)return choose(alias);
    return {path:'across',icon:'spark',cue:ja||word,open:true};
  }
  function read(){
    let parts=sentenceParts(APP.S).filter(p=>p.en&&!p.hole&&!p.subStart&&!p.subEnd).map(p=>({...p,role:p.key.split('.').pop(),cl:p.key.split('.')[0]}));
    // Only refine the visual cue. The source sentence and its saved translation stay intact.
    for(const part of parts){
      if(part.role==='wh'&&part.ja==='どう？'){
        if(part.en==='what')part.ja='なに？';
        if(part.en==='who')part.ja='だれ？';
      }
      if(part.role==='aux'&&/^please/i.test(part.en)){
        part.ja=/don['’]t/i.test(part.en)?'〜しないでください':'〜してください';
      }
    }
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
      const purposeActor=key==='purpose'&&!cl.subj&&main.obj&&/^(dispatch|send|appoint|employ|hire|choose|select|assign|order|invite|pay|persuade|train)$/.test(predV(main)?.en||'')&&N(main.obj)?.p;
      const sid=head||(key==='comp'&&sub.adjId&&main.prepObj?.actor?main.prepObj.ref:null)||(purposeActor?main.obj:null)||(key==='caus'?main.obj:cl.share||implicit?main.subj:cl.subj)||((implicit?main:cl).type==='imp'?'p:you':null);
      const subj=N(sid),target=state&&st?st:N(cl.type==='exist'?cl.thing:cl.useObj?cl.obj:null),rec=N(cl.iobj);
      const receiver=cast(cl.iobj,rec),cast1=cl.q?.wh==='subj'?[]:cast(sid,subj,receiver);
      // Implicit subjects keep the possessive already inflected in the
      // parent clause (her friend), never a raw dictionary template.
      const owner=sid===main.obj?'obj':'subj';
      const displayName=subj?.en?.includes('{poss}')&&key!=='m'?parts.find(p=>p.key==='m.'+owner)?.en||subj.en:subj?.en;
      const agent=cl.passive?(txt('by').replace(/^by /i,'')||displayName):txt('subj')||displayName;
      const person=sid?.slice(2),who=group[person]?person:cast1[0]||'';
      const thing=(cl.passive?txt('subj'):txt('obj'))||txt('thing')||txt('state')||target?.en||st?.en||'';
      const gloss=v?.ja||st?.ja||'',context=thing.toLowerCase()+' '+(v?.tail||'');
      const type=cl.subs?.caus && /^(make|let|have|help)$/.test(word)
        ?{path:'across',icon:'hand',move:word==='help'?'help':'cause',cue:{make:'相手を動かす',let:'相手に任せる',have:'相手にしてもらう',help:'相手を助ける'}[word]}
        :sense(word,gloss,context,state,cl.link,v?.id);
      const soccer=word==='play'&&type.icon==='feet',noun=/\b(?:basketball|volleyball|baseball)s?$/i.test(thing)?'':prop(thing);
      const action=soccer?'kick':v?.pv||v?.tail||v?.prep?'phrase':word||'idle';
      const literal=!type.move||action===type.move;
      const item=soccer?'ball':noun||(word==='kick'?'ball':'box');
      const pending=literal&&['kick','hold','give'].includes(action)&&!thing&&!soccer;
      const recipient=receiver[0]||null;
      const objOK=(!thing||noun||soccer)&&(!(word==='kick')||!thing||['ball','box','apple','stone','pebble','can'].includes(noun));
      const canRig=!!(literal&&cast1.length&&!cl.passive&&cl.q?.wh!=='obj'&&(
        (!word)||(['walk','run'].includes(action)&&!thing&&type.icon==='steps'||action==='run'&&type.icon==='fast'&&!thing)||
        (action==='kick'&&objOK)||(action==='hold'&&objOK&&type.icon==='hand')||
        (action==='give'&&objOK&&type.icon==='parcel'&&(!cl.iobj||recipient)&&receiver.length<2)));
      const place=txt('place').replace(/,$/,'').trim(),sobj=txt('sobj');
      const extra=tokens.find(t=>t.role!=='place'&&(t.addedPrep||t.role==='with'));
      const landmark=cl.phrases?.place?.ref;
      const location=N(landmark),locationCast=cast(landmark,location,cast1);
      const ref=cl.sobj||cl.prepObj?.ref||cl.phrases?.[extra?.cat]?.ref||(extra?.role==='with'?cl.with:null);
      const related=N(ref),relatedCast=cast(ref,related,cast1);
      const attached=extra||[cl.cpm,cl.opm,cl.spm].map((post,i)=>post&&{
        en:post.en,ja:post.ja,post:true,role:i===0?'state':(i===1)!==!!cl.passive?'obj':'subj'
      }).find(Boolean);
      const expression=implicit&&key==='comp'&&!main.neg?predS(main)?.en:'';
      // 'look at him in the park' has two distinct relations. Only the
      // clause's own place can position the actors or become a place hit.
      const relation=text=>text.toLowerCase().match(/^(across from|out of|in front of|next to|away from|on top of|[a-z]+)\b/)?.[0]||'';
      const preposition=relation(place),sobjPrep=relation(sobj);
      const prep=cl.prepObj?.role==='sobj'?cl.prepObj:null;
      const actionVerb=prep?.actionVerb;
      const activity=actionVerb?sense(actionVerb,'','',false):null;
      const particle=[v?.tail,v?.prep].filter(Boolean).join(' ');
      // A non-finite verb has a form, but no independent tense of its own.
      const inherited=implicit||key==='caus';
      const tense=(inherited?main.tense:cl.tense)||'pres',future=tense.startsWith('fut'),past=tense.startsWith('past'),progressive=tense.endsWith('prog'),perfect=tense.includes('perf');
      const neg=!!cl.neg||cl.freq==='never'||tokens.some(x=>/\bnot\b|n't\b/.test(x.en));
      const subjectLabel=cl.q?.wh==='subj'?'?':agent||txt('there')||txt('wh')||'';
      const objLabel=cl.q?.wh==='obj'?'?':thing;
      const tn=txt('verb')||word;
      const identity=JSON.stringify([key,sid,cl.iobj,word,type.move,particle,thing,place,landmark,tense,neg,cl.modal,cl.q,tokens.map(x=>[x.role,x.en])]);
      const core=word==='be'?(cl.type==='exist'?'そこにある':st?.ja||'状態'):gloss;
      scenes[key]={key,tokens,who,cast:cast1,sid,recipient,receiver:recipient,receivers:receiver,other:recipient,actors:[subj,target,rec],
        degree:cl.degree,comparison:txt('than')||txt('scope'),against:cl.than?cast(cl.than,N(cl.than)):[],
        word,verb:action,displayVerb:tn,gloss:core,type,rig:canRig,pending,item,soccer,subj:subjectLabel,obj:objLabel,iobj:txt('iobj')||rec?.obj||rec?.en||'',
        passive:!!cl.passive,state,form:cl.type,place,preposition,location,locationCast,particle,sobjPrep,sobj,activity,prepGloss:prep?.ja,related,relatedCast,attached,expression,time:txt('time'),manner:txt('manner'),freq:txt('freq'),modal:cl.modal,modalText:txt('aux'),neg,
        question:!!cl.q,tense,future,past,progressive,perfect,theme:tense.startsWith('past')?'#98521c':future?'#6545bd':'#047c71',
        title:cl.type==='imp'?'指示':timeLabels[tense]||'現在',rate:/slow/i.test(txt('manner'))?.72:/fast|quick/i.test(txt('manner'))?1.35:1,
        identity,focus:'verb',signature:tokens.map(p=>p.en).join(' ')};
    }
    for(const s of Object.values(scenes)){refine(s,scenes);s.wardrobe=wardrobe(s);
      if(s.word==='hug'&&s.obj){
        const members=s.actors[1]?.p?cast('p:'+s.actors[1].id,s.actors[1],s.cast):s.wardrobe.objectPeople;
        if(members.length===1)s.wardrobe.partner=members[0];
      }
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
