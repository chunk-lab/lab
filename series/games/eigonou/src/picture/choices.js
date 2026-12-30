// Resolve the small, stable shelves against today's native vocabulary (including user sets).
// Never use the example corpus as a whitelist. Opening a shelf does not edit APP.S.
import {toast} from '../common.js';
import {verbLinks} from '../patterns.js';
import {fwBakeEntry} from '../qfw.js';
import {LINKV} from '../vocab_a1.js';
import {attrJa,INTENS,LEX, MD, N, V, predV, needsObj, setModal} from '../engine.js';
import {APP,objFits,verbFitsSubj} from '../play.js';
import {SB,sbM,sbAdjAll,sbFr,sbNP0,sbDetOk,sbApply,sbField,sbDo,sbVerbList,sbSetIobj,sbBeSet,SB_FRAMES} from '../slot.js';
import {routeChoices,motionPaths} from '../loc.js';
import {reelSet,reelFix,reelCands} from '../reel.js';
import {BIGX,bigAdd,bigMake} from '../bigdict.js';
import {compatibleFrame} from './phrases.js';
import {objRankRefs,objRankBig} from '../objrank.js';
import {subjectTraits} from './traits.js';
export {subjectTraits};

export const persons={I:'わたし',you:'あなた',he:'彼',she:'彼女',we:'自分を含む',they:'自分以外'};
const groups={
  who:[
    ['👪','家族','mother father brother sister grandmother grandfather family parents child baby'],
    ['🎓','人・仕事','teacher student friend doctor nurse boy girl man woman player'],
    ['🐕','生き物','dog cat bird rabbit fish horse elephant bear lion duck cow'],
    ['🌳','自然','tree flower sky sun moon mountain river star water sea'],
    ['🍎','食べ物・飲み物','apple bread sandwich cake pizza egg banana orange rice water juice coffee tea milk'],
    ['🌳','場所','park school garden town city classroom shop library beach station house room'],
    ['🏙️','街・乗り物','school shop park car bus bike train boat plane building house'],
    ['🎒','身の回り','book bag phone pen ball box key chair desk watch pencil camera']
  ],
  move:[
    ['👟','動く','walk run kick jump go come swim dance fly climb stop ride sit sleep stand'],
    ['🖐️','手を使う','hold give take put throw open close make get use bring send play catch buy carry'],
    ['👀','見る・聞く','see look watch hear listen find notice read search show'],
    ['💬','伝える','say talk speak tell ask call answer write teach sing'],
    ['💭','気持ち・考え','like love want know remember hope understand feel forget learn need hate believe'],
    ['🍽️','暮らす','eat drink cook sleep wash study live work clean help enjoy have wear smile'],
    ['🚩','移動・出会い','arrive leave cross follow meet visit reach stay wait turn move'],
    ['🎨','つくる・変える','build draw paint break change improve grow'],
    ['🎁','やりとり','offer receive share sell save keep choose'],
    ['🏆','挑戦','plan prepare practice start finish win check'],
    ['💡','伝える・反応','describe explain discuss display surprise affect cause depend'],
    ['📦','中と外','contain include cover touch'],
    ['🌦️','自然・変化','rain rise fall']
  ],
  obj:[
    ['🍎','食べ物','apple bread sandwich cake pizza egg banana orange rice dinner lunch breakfast meat fish cookie'],
    ['🥤','飲み物','water juice coffee tea milk soda bottle cup glass'],
    ['⚽','遊び・運動','ball football stone can pebble box basketball soccer music guitar piano tennis toy'],
    ['🎒','身の回り','book flower box bag notebook pen pencil key letter phone gift card camera umbrella'],
    ['🏠','家・街','chair bed table door window car bike train house city park shop school'],
    ['🤝','人・生き物','friend teacher mother father boy girl baby dog cat flower bird fish']
  ]
};
// Preserve the original illustrated shortcuts for specific verbs. Other
// verbs use the learning dictionary in its original ranked order.
const props={
  eat:'apple bread sandwich cake pizza banana',drink:'water milk tea juice coffee soda',
  read:'book letter newspaper magazine story message',play:'soccer baseball tennis piano guitar basketball',
  write:'letter book story name message word',throw:'ball stone box apple paper bag',
  open:'door box window book bag bottle',see:'dog cat bird friend doctor flower',ride:'bike horse bus train bicycle car',
  kick:'ball stone can pebble football box',give:'flower book ball gift apple letter',hold:'book ball flower box apple bag'};
export function takesObject(m){
 const v=predV(m);
 return !!v&&v.fr!=='cl'&&!m.subs?.comp?.c?.vform&&!['obj','action'].includes(m.q?.wh)&&
   (needsObj(m)||v.fr==='both');
}
export function objectPrompt(m){
 const v=predV(m);
 if(!v)return '何を？';
 if(v.prep)return v.prep+' のあとに来る人・物は？';
 if(v.t?.length&&v.t.every(t=>t==='person'||t==='animal'))return '誰を？';
 return ({watch:'何を見る？',give:'何を渡す？',kick:'何を蹴る？',hold:'何を持つ？',show:'何を見せる？',read:'何を読む？',eat:'何を食べる？',drink:'何を飲む？'})[v.id]||'何を？';
}
const short=s=>String(s||'').trim().toLowerCase().replace(/^(?:the|a|an|my|our|his|her|their) /,'');
export const roleName={S:'だれ・なに？',V:'どうする？',O:'なにを？',R:'だれに？',C:'どんな感じ？',P:'どこで・どこへ？',T:'いつ？',M:'どんなふうに？',L:'はじめに'};
export const slotKey={S:'subj',V:'verb',O:'obj',R:'iobj',P:'place',T:'time',M:'manner',C:'state',L:'lead'};
export const slotRole={subj:'S',verb:'V',obj:'O',iobj:'R',place:'P',time:'T',manner:'M',state:'C',lead:'L',aux:'V',neg:'V',qaux:'V',by:'S',freq:'M'};
const field={S:['S','noun'],V:['V','verb'],O:['O','noun'],C:['O','noun'],R:['O','iobj'],P:['T','place'],T:['T','time'],M:['V','vpost'],L:['L','lead']};
export function verb(){return predV(sbM())?.en?.toLowerCase()||''}
export function linkSense(v){
 return v&&!v.tail&&!v.prep&&!v.caus&&Object.hasOwn(LINKV,v.en)?v.en:null;
}
function linkProfile(link){
 if(!link)return;
 if(link==='taste')return 'delicious sweet hot good bitter sour cold bad';
 if(link==='sound'||link==='seem')return 'good interesting easy great bad strange difficult nice';
 if(link==='feel')return 'happy excited better warm sad tired sick worried';
}
export function nextRole(){
 const m=sbM();
 if(!m.subj)return 'S';
 if(!m.pred||SB.pend)return 'V';
 if(SB.beDef)return 'C';
 if(!takesObject(m))return 'more';
 if(predV(m).dt==='to'&&predV(m).fr==='tr'&&!m.passive&&!m.iobj&&!m.obj)return 'R';
 if(!m.obj)return 'O';
 return 'more';
}
// A place is an adjunct of one clause, never a mutation of its verb.
// Keep the native place ID when it says exactly what the learner picked.
// E.g. for "go", park normally means "to the park", but an explicit
// "in the park" must stay "in the park" instead of becoming a destination.
export function applyPlace(m,row){
 if(m.phrases)delete m.phrases.place;
 m.pbare=false;
 if(m===sbM())sbFr('place',false);
 if(!row||row.native!==false){m.place=row?.data[2]||null;return}
 m.place=null;
 const p=row.en.match(/^(?:in front of|out of|next to|on top of|across from|[^ ]+)/)?.[0];
 (m.phrases||={}).place={role:'place',p,en:row.en,ja:row.ja};
}
export function choose(role,row,target=sbM()){
 const m=sbM(),[r,k]=field[role];
 // A linking verb may also take a direct object. Resolve that sense
 // before the state picker can silently turn the verb back into be.
 if(role==='C'&&m.link&&m.link!=='become'&&!row.intensity&&row.register!=='states'&&
    (row.np||!LEX.states.some(s=>!s.noun&&s.en===row.en))){
   const action=dictionaryWord('V',m.link);
   const noun=row.np?nounQuery('O',row.key,[]):dictionaryWord('O',row.key);
   const base=noun?.base||noun;
   if(!base?.ref||!['tr','both'].includes(action?.raw.fr)){
     toast('この動詞に続けるようすを選んでください');return false;
   }
   if(base.register)bigAdd(base.register,base.raw);
   const ref=noun.np?fwBakeEntry(base.ref,noun.np.det,false,noun.modifier):base.ref;
   if(!ref)return false;
   bigAdd(action.register,action.raw);
   SB.beDef=false;SB.np.C=null;SB.np.O=noun.np||null;
   sbDo(()=>{
     m.link=null;m.pred={k:'v',id:action.raw.id};
     m.useObj=m.freeObj=true;m.obj=ref;m.oadj=m.poss=null;
     reelFix(m);
   });
   return;
 }
 if(row.intensity&&role==='C'){
   if(row.register)bigAdd(row.register,row.raw);
   SB.beDef=false;SB.np.C=null;
   sbDo(()=>{
     reelSet('state',m,row.raw.id);
     m.intens=row.intensity;m.degree=m.than=m.scope=null;
   });
   return;
 }
 if(row.np){
   const prev=SB.np[role];
   SB.np[role]=row.np;
   let ref=null;
   if(row.base){
     if(row.base.register)bigAdd(row.base.register,row.base.raw);
     ref=fwBakeEntry(row.base.ref,row.np.det,false,row.modifier);
   }
   if(!sbApply(role,ref)){SB.np[role]=prev;return false}
   if(role==='C')SB.beDef=false;
   return;
 }
 if(row.register)bigAdd(row.register,row.raw);
 if(role==='P'||target!==m&&(role==='T'||role==='M')){
   const slot=slotKey[role];
   if(target===m){SB.r=r;SB.sub=k;SB.nxt=null}
   sbDo(()=>{
     if(slot==='place')applyPlace(target,row);
     else {
       if(slot==='time'&&target.phrases)delete target.phrases.time;
       target[slot]=row.data[2];
       if(slot==='manner'){target.mintens=null;target.mdeg=target.mthan=null}
     }
   });
   return;
 }
 SB.r=r;SB.sub=k;SB.nxt=null;
 if(role==='V'&&row.data[3]==='v'&&predV(m)?.id!==row.data[2]){
   // Do not let the subject's last object turn into the next verb's answer.
   const v=V(row.data[2]);
   if(m.obj&&!objFits(v,m.obj))SB.np.O=null;
 }
 if(role==='S'&&row.person){
   SB.np.S=null;
   sbDo(()=>{
     const ref='p:'+row.person;
     if(m.keep)m.subj=ref;else reelSet('subj',m,ref);
     for(const s of Object.values(m.subs||{}))if(s.c?.share)s.c.subj=ref;
     if((ref===m.iobj&&['p:i','p:you'].includes(ref))||(ref==='p:we'&&m.iobj==='p:i'))m.iobj=null;
   });
 }else if(role==='R')sbSetIobj(row.data[2],true);
 else if(role==='V'&&row.data[3]==='b')sbBeSet(true,row.link);
 else if(role==='V'&&row.data[3]==='f'&&!m.pred){
   sbDo(()=>{SB.pend=null;setModal(m,row.data[2]);reelFix(m)});
 }
 else if(row.ref&&(role==='S'||role==='O')){
   if(row.fromDictionary)bigAdd('things',row.raw);
   const np=SB.np[role];
   if(np&&(np.adj?.length||np.post||np.det&&np.det!=='auto')){
     sbField(r,k).pick(row.data);return;
   }
   SB.np[role]=null;
   sbDo(()=>{
     if(role==='S')reelSet('subj',m,row.ref);
     else {m.useObj=true;m.freeObj=true;reelSet('obj',m,row.ref)}
   });
 }
 else {
   if(role==='V'){
     const v=predV(m);
     if(row.data[3]==='v'&&v?.id===row.data[2]&&!SB.pend&&!SB.beDef)return;
     if(row.data[3]==='v'){
       APP.reelObjMemo=null;SB.beDef=false;
       if(v?.id!==row.data[2]&&!V(row.data[2])?.dt)m.iobj=null;
     }
   }
   sbField(r,k).pick(row.data);
   if(role==='V'&&!m.obj)SB.np.O=null;
 }
}
export function options(role,target=sbM()){
 const m=target,word=predV(m)?.en?.toLowerCase()||'',frame=SB.pend;
 const rows=[], seen=new Set(), labels=new Map(), shelves=[];
 function add(data,raw,person){
   const [en,ja]=data;
   if(!en)return;
   const key=en.trim().toLowerCase(), id=key+'|'+(data[3]||'');
   if(seen.has(id))return;
   seen.add(id);
   const item={en,ja:ja||'',key,data,raw,person,terms:key.split(/[ -]/).filter(Boolean)};
   rows.push(item);
   if(!labels.has(key))labels.set(key,item);
   const simple=short(key);
   if(!labels.has(simple))labels.set(simple,item);
   return item;
 }
 function getWords(names){return names.split(' ').map(n=>labels.get(n)).filter(Boolean)}
 let first=[], traits;
 if(role==='S'||role==='O'||role==='C'){
   if(role==='S')for(const [en,ja] of Object.entries(persons))add([en,ja],N('p:'+en.toLowerCase()),en.toLowerCase());
   const f=sbField(...field[role]);
   const v=role==='O'?predV(m):null;
   const sense=v?.caus?LEX.verbs.find(x=>x.en===v.en&&!x.caus&&!x.prep&&!x.tail&&x.fr!=='cl')||v:v;
   const ranked=sense?objRankRefs(sense.id)||[]:[];
   const refs=new Map();
   for(const [pool,tag] of [[LEX.people,'p:'],[LEX.things,'t:']]) for(const o of pool){
     const k=o.en.toLowerCase().replace(/^(the|a|an) /,'');
     if(!refs.has(k)||/^an? /.test(o.en))refs.set(k,{o,ref:tag+o.id});
   }
   const pool=role==='C'&&m.pred?.k!=='s'?sbAdjAll():f.all();
   if(v){
     // Include multi-word and big dictionary entries omitted by sbNounAll.
     // Resolve homographs by reference, never by whichever label came last.
     const addRef=ref=>{
       const n=N(ref);if(!n||ref===m.subj||ref===m.iobj)return;
       const name=n.pron?n.obj||n.en:n.en.replace(/^(a|an|the) /i,'');
       const it=add([name,n.ja],n);
       if(it)it.ref=ref;
     };
     for(const ref of ranked)addRef(ref);
     for(const id of ['you','he','she','i','we','they','it'])if(N('p:'+id)?.pron)addRef('p:'+id);
   }
   for(const pair of pool){
     const entry=refs.get(pair[0].toLowerCase());
     const it=add(pair,entry?.o);
     if(it&&role!=='C')it.ref=entry?.ref;
   }
   if(role==='S'||role==='O'){
     for(const id of ['that','this','these','those']){
       const ref='p:'+id,n=N(ref);
       if(!n?.pron)continue;
       const item=labels.get(id)||add([id,n.ja],n);
       item.ref=ref;
     }
   }
   if(role==='S'){
     const it=add(['it','それ'],N('p:it'));if(it)it.ref='p:it';
     // The full dictionary normally registers these nouns on a verb's
     // object list. Offer the same IDs for a first-word selection too.
     if(!predV(m))for(const key of ['flower','park','school','town','city','shop','library','beach','station','room']){
       if(labels.has(key))continue;
       const e=objRankBig('n',key);
       if(!e)continue;
       const [,raw]=bigMake('n',e,'obj');
       const item=add([key,raw.ja],raw);
       if(item){item.ref='t:'+raw.id;item.fromDictionary=true}
     }
   }
   if(role==='C'){
     traits=subjectTraits(m.subj);
     const profile=linkProfile(m.link);
     if(profile){
       const keys=profile.split(' ');
       traits={...traits,title:'どんな感じ？',keys,default:keys[0]};
     }
     const allowed=new Set(LEX.states.filter(x=>!x.noun).map(x=>x.en.toLowerCase()));
     traits.keys=traits.keys.map(k=>allowed.has(k)&&labels.has(k)?k:'');
     if(!traits.keys.includes(traits.default))traits.default=traits.keys.find(Boolean);
     if(traits.keys.includes('full'))labels.get('full').ja='いっぱい';
     if(traits.keys.includes('thin'))labels.get('thin').ja='薄い';
     first=getWords([traits.default,...traits.keys.filter(k=>k!==traits.default)].join(' '));
     // Use the same short list at the front of Browse and Dictionary.
     const rest=rows.filter(row=>!first.includes(row));
     rows.splice(0,rows.length,...first,...rest);
   }else if(role==='S')first=getWords('i you he she we they');
   else if(v){
     first=getWords(props[sense.id]||'').filter(x=>x.ref&&x.ref!==m.iobj&&x.ref!==m.subj);
     const rankedSet=new Set(ranked);
     const relevant=rows.filter(it=>it.ref&&it.ref!==m.iobj&&it.ref!==m.subj&&(rankedSet.has(it.ref)||objFits(sense,it.ref)));
     for(const it of relevant)if(first.length<6&&!first.includes(it))first.push(it);
     if(relevant.length)shelves.push({icon:v.e||'↗',title:'この動詞と使う',members:relevant});
   }
 }else if(role==='V'){
   const base={...m,subj:m.subj||'p:i'};
   for(const x of sbVerbList(base,'')){
     const v=V(x[2]);
     // Registering a dictionary sense must not change the default
     // choice next time the learner picks the same linking verb.
     if(v.big&&linkSense(v)&&!frame)continue;
     if(!compatibleFrame(m,v))continue;
     add([...x,'v'],v);
   }
   if(!frame){
     for(const v of LEX.verbs)if(v.fr==='cl'&&!v.hidden&&!labels.has(v.en.toLowerCase())&&verbFitsSubj(base,v)&&compatibleFrame(m,v))
       add([v.en,v.ja,v.id,'v'],v);
     // When a word also has an ordinary verb sense, keep that entry
     // and offer the linking sense from the same continuation menu.
     for(const [word,x] of Object.entries(LINKV)){
       if(labels.has(word))continue;
       // Preserve the particle and preposition paths of a dictionary
       // verb even if only its linking sense is in the small lexicon.
       const ordinary=verbLinks[word]&&dictionaryWord('V',word);
       if(ordinary&&verbFitsSubj(base,ordinary.raw)&&compatibleFrame(m,ordinary.raw)){
         const item=add(ordinary.data,ordinary.raw);
         if(item)item.register=ordinary.register;
         continue;
       }
       const row=add([word,x.lab,'__link_'+word,'b']);
       row.link=word;
     }
     add(['be','ようす・状態','__be','b']);
     for(const id of SB_FRAMES){const x=MD(id);if(x?.en)add([x.en,x.ja,id,'f'])}
     for(const x of LEX.states)if(!x.noun&&x.en)add(['be '+x.en,x.ja,x.id,'s'],x);
   }
   first=getWords(frame?'walk run kick hold give eat':'walk run kick hold give be');
 }else{
   if(role==='P'){
     const motion=!!predV(m)?.motion,ball=word==='kick'||word==='throw';
     const canMove=motion||ball||/^(walk|run|jump|drive|ride|swim|fly|move|hurry|rush|travel|carry|bring|send|take|pass|push|pull|roll|climb|dance)$/.test(word);
     const places=[...(canMove?motionPaths:[]),...(ball?routeChoices:[]),...LEX.places];
     function place(p,to){
       const en=to?p.to:p.en;
       if(!en||p.hidden)return;
       const row=add([en,(to?p.jat:p.ja)||p.ja,p.id],p);
       if(row){row.native=to===motion||p.to===p.en;row.static=!to&&motion}
     }
     for(const p of places)place(p,motion);
     if(canMove&&m.type==='normal')for(const p of places)if(p.en!==p.to)place(p,!motion);
     const targets=ball?['across the field','toward the goal','into the goal','over the wall','in the park','at school']:motion?['to the park','to school','home','at school','in the park','through the tunnel']:['in the park','at school','at home','by the river','in the room','in the garden'];
     first=targets.map(k=>labels.get(k)).filter(Boolean);
   }else{
     if(target!==sbM()&&(role==='T'||role==='M')){
       const pool=role==='T'?LEX.times:LEX.manners;
       const available=new Set(reelCands(slotKey[role],m));
       for(const x of pool)if(!x.hidden&&available.has(x.id))add([x.en,x.ja,x.id],x);
     }else for(const x of sbField(...field[role]).all())if(role!=='R'||!['p:we','p:they'].includes(x[2])||x[2]!==m.subj)add(x,role==='R'?N(x[2]):null);
     if(role==='R')first=getWords('me you him her us them').filter(x=>!(m.subj==='p:we'&&x.key==='me'));
     if(role==='T')first=getWords('today yesterday tomorrow now tonight recently');
     if(role==='M')first=getWords('slowly quickly fast hard together carefully');
   }
 }
 const group=role==='S'?'who':role==='V'?'move':role==='O'?'obj':'';
 for(const [icon,title,list] of groups[group]||[]){
   if(role==='V'&&!frame){
     for(const word of list.split(' ')){
       if(labels.has(word))continue;
       const entry=dictionaryWord('V',word);
       if(!entry||!verbFitsSubj({...m,subj:m.subj||'p:i'},entry.raw)||!compatibleFrame(m,entry.raw))continue;
       const row=add(entry.data,entry.raw);
       if(row)row.register=entry.register;
     }
   }
   const members=getWords(list);
   // The lesson's take means 撮る. Its dictionary sense is the hand action.
   // Keep both, with 撮る next to other visual actions.
   if(role==='V'&&!frame&&title==='手を使う'){
     const take=members.findIndex(row=>row.key==='take'&&/撮/.test(row.ja));
     const hand=take>=0&&dictionaryWord('V','take');
     if(hand&&verbFitsSubj({...m,subj:m.subj||'p:i'},hand.raw)&&compatibleFrame(m,hand.raw))
       members[take]=hand;
   }
   if(role==='V'&&title==='見る・聞く'&&/撮/.test(labels.get('take')?.ja))members.push(labels.get('take'));
   if(members.length)shelves.push({icon,title,members});
 }
 if(role!=='O'||!first.length)for(const row of rows){if(first.length>=6)break;if(!first.includes(row))first.push(row)}
 return {rows,first:first.slice(0,6),shelves,traits};
}
// Keep exact spellings first, including a separate word inside a longer chunk.
// Dictionary expansion is exact and lazy. Browsing must not register
// tens of thousands of inflections in the lesson lexicon.
const dictionaryKinds={V:['v'],C:['a'],M:['r'],O:['p','an','n'],S:['p','an','n']};
export function dictionaryWord(role,word){
 if(!BIGX||!/^[a-z]{2,}$/.test(word))return;
 const kinds=dictionaryKinds[role]||[];
 for(const k of kinds){
   const e=BIGX[k].find(x=>x.w===word);if(!e)continue;
   return expanded(role,k,e);
 }
}
function expanded(role,k,e){
   const word=e.w;
   const [register,raw]=bigMake(k,e,role==='S'?'thing':'obj');
   const ref=['S','O'].includes(role)?(register==='people'?'p:':'t:')+raw.id:null;
   return {key:word,en:word,ja:raw.ja,terms:[word],raw,register,ref,data:[word,raw.ja,raw.id,role==='V'?'v':null]};
}
// Reuse the existing noun editor for article / possessive + adjective + noun.
// Never treat an arbitrary sentence as a dictionary entry.
function nounQuery(role,input,rows){
 if(!['S','O','C'].includes(role)||!input.includes(' '))return;
 const match=/^(a few|a little|a|an|the|my|your|his|her|our|their|this|that|these|those|no|some|every|each|many|much|several|both) ((?:[a-z]+ ){0,3})([a-z]+)$/.exec(input);
 if(!match)return;
 const [,det,mods,noun]=match;
 const adj=mods.trim()?mods.trim().split(' '):[];
 const entry=rows.find(r=>r.key===noun&&!r.person)||dictionaryWord('O',noun);
 if(!entry||entry.raw?.pron||!sbDetOk(det,noun))return;
 // Resolve every modifier before committing. Keep a single native noun
 // reference, including its tags, for rendering, edits and saved sentences.
 const attrs=[];
 for(const [i,a] of adj.entries()){
   const state=LEX.states.find(s=>!s.noun&&!s.loc&&s.en===a)||dictionaryWord('C',a)?.raw;
   if(a==='very'&&adj[i+1]&&dictionaryWord('C',adj[i+1])){attrs.push('とても');continue}
   if(state)attrs.push(attrJa(state));
   else{
     const modifier=i===adj.length-1&&dictionaryWord('O',a);
     if(modifier?.register!=='things')return;
     attrs.push(modifier.ja);
   }
 }
 const modifier=adj.length?{en:adj.join(' '),id:adj.join('_'),attr:attrs.join('')}:null;
 const base=role!=='C'&&entry.ref?entry:null;
 return {key:input,en:input,ja:attrs.join('')+entry.ja,raw:entry.raw,data:[input,entry.ja],base,modifier,np:{...sbNP0(),noun,det,adj}};
}
// A typed modifier uses the same two editable fields as the visual picker.
function modifiedState(input){
 for(const [id,[word,ja]] of Object.entries(INTENS)){
   if(!input.startsWith(word+' '))continue;
   const a=input.slice(word.length+1);
   const raw=LEX.states.find(s=>!s.noun&&!s.loc&&!s.hidden&&s.en===a);
   const entry=raw?{raw}:dictionaryWord('C',a);
   if(entry)return {...entry,key:input,en:input,ja:ja+entry.raw.ja,intensity:id,data:[input,ja+entry.raw.ja]};
 }
}
export function search(rows,input,role){
 const exact=[],front=[],inside=[],letters=new Set();
 for(const row of rows){
   let match=false;
   for(const part of row.terms)if(part.startsWith(input)){
     match=true;const c=part[input.length];if(c&&/[a-z]/.test(c))letters.add(c);
   }
   if(!match&&!row.key.startsWith(input)&&!row.key.includes(' '+input))continue;
   if(row.key===input)exact.push(row);else if(row.key.startsWith(input))front.push(row);else inside.push(row);
 }
 if(role&&!exact.length){
   const row=role==='C'&&modifiedState(input)||nounQuery(role,input,rows)||dictionaryWord(role,input);
   if(row&&(role!=='V'||compatibleFrame(sbM(),row.raw)&&verbFitsSubj(sbM(),row.raw)))exact.push(row);
 }
 return {hits:exact.concat(front,inside),letters};
}

// Keep the vocabulary read-only until the user actually drops on a word.
export const normalizeQuery=s=>String(s||'').normalize('NFKC').trim().toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
export function lookupRows(rows,q,role){
 const ja=/[^ -~]/.test(q);
 const hits=ja?rows.filter(r=>normalizeQuery(r.ja).includes(q)):search(rows,q,role).hits;
 const seen=new Set(hits.map(x=>x.key));
 if(BIGX&&q&&(ja||/^[a-z]+$/.test(q))){
   for(const k of dictionaryKinds[role]||[]){
     for(const e of BIGX[k]){
       if(!(ja?normalizeQuery(e.ja).includes(q):e.w.startsWith(q))||seen.has(e.w))continue;
       const row=expanded(role,k,e);
       if(role==='V'&&(!compatibleFrame(sbM(),row.raw)||!verbFitsSubj(sbM(),row.raw)))continue;
       seen.add(row.key);hits.push(row);
     }
   }
 }
 if(ja)hits.sort((a,b)=>normalizeQuery(a.ja).indexOf(q)-normalizeQuery(b.ja).indexOf(q)||a.ja.length-b.ja.length);
 return hits;
}
