// The data contains only selected example frames. Turn them into the same editable
// clause and temporary vocabulary used by saved sentences, never a personal set.
import { frameKey } from './lesson-forms.js';
import { lessons } from './lessons.js';
import { newClause, LEX } from './engine.js';

const key = s => (s || '').trim().toLowerCase().replace(/\s+/g,' ');
const ownerOf=new Map();
for(const [owner,ids] of Object.entries({
 my:[33,48,63,86,87,124,135,137,162,179,232,233,331,360,427,432,635,638,664,822,934],
 our:[29,118,176,216,224,283,314,436,633,721,794,802,885,889,930],
 his:[70,110,206,214,345,463,527,588,589,720,763,813,815,833],
 her:[40,79,84,99,114,123,140,153,166,203,222,239,240,243,299,327,356,359,412,422,487,489,564,581,595,601,612,617,625,629,634,654,670,675,693,695,700,743,780,786,788,790,795,801,812,817,844,851,916],
 their:[43,156,174,177,414,435,449,456,494,498,811,827],your:[913]
}))for(const i of ids)ownerOf.set(i,owner);
const bySentence = new Map();
for (const [head, spec] of lessons) bySentence.set(spec[1],head);

export function lessonRows(head,rows) {
  const spec=lessons.get(key(head));
  if(!spec)return rows;
  const en=spec[1], row=rows.find(x=>x.en===en);
  if(!row&&!spec[17])return rows;
  return [{...row,en,ja:row?.ja||spec[17],editable:true},...rows.filter(x=>x.en!==en)];
}

export function lessonPlay(head,row) {
  const name=bySentence.get(row?.en);
  const spec=lessons.get(name);
  if(!spec)return null;
  const [id,en,subject,plural,verb,particle,rest,tense,modal,negative,adverb,lead,manner,place,time,past,pp,newJa]=spec;
  const words=[], c=newClause();
  const add=(kind,text,extra={})=>{
    const ref='el_'+id+'_'+kind+'_'+words.length;
    const term=LEX?.[kind]?.find(v=>!v.custom&&v.en===text&&!v.tail&&!v.prep);
    words.push({id:ref,kind,en:text,ja:term?.ja||'',e:term?.e||'',...extra});
    return ref;
  };
  const human=/\b(?:aunt|sister|brother|mother|father|parents|grandmother|baby|person|someone|anyone|everyone|nobody|teacher|dentist|owner|visitor|child|children|doctor|manager|guide|student|students|driver|gardener|speaker|coach|cook|builder|uncle|farmer|writer|nurse|colleague|president|publisher|guests|hikers|workers|passengers|members|critics|families|residents|travelers|dancers|classmates|neighbors|people|poets|friends|babies|athlete|pupils)\b/i.test(subject)&&id!==574;
  c.subj=/^(I|you|he|she|it|we|they)$/.test(subject)?'p:'+key(subject):'t:'+add('things',subject,{pl:!!plural,thing:true});
  c.qfree=true;
  c.tense=tense; c.neg=!!negative; c.modal=modal==='will'&&tense==='fut'?null:modal||null;
  c.q=en.endsWith('?')?{wh:null}:null;
  if(lead)c.lead=add('leads',lead.trim(),{g:'link',nc:lead.endsWith(' ')});
  const suffix =
    [34,98,153,259,343,630,720,741,796,817,845].includes(id)?'何のために':
    [73,95,123,263,352,626,637,706,898].includes(id)?'状況・理由':
    [156,157,160,242,353,357,407,412,440,464,497,500,559,575,594,933].includes(id)?'どんなとき':
    id===70?'どんな状態で':'';
  if(verb==='be'){
    c.pred={k:'s',id:add('states',rest,{jt:'na'})};
  }else{
    const base=LEX?.verbs?.find(v=>!v.custom&&v.en===verb&&!v.tail&&!v.prep);
    const data={fr:rest&&!suffix?'tr':'intr',tail:particle||undefined,t:['any'],jt:base?.jt||'g'};
    if(past)data.past=past;
    if(pp)data.pp=pp;
    if(verb==='have')data.s3='has';
    if(verb==='do')data.s3='does';
    if(verb==='go')data.s3='goes';
    if(verb==='excel')data.ing='excelling';
    if(verb==='defer')data.ing='deferring';
    if(verb==='refer')data.ing='referring';
    if(verb==='prefer')data.ing='preferring';
    if(base?.an)data.an=base.an;
    c.pred={k:'v',id:add('verbs',verb,data)};
    if(rest&&!suffix){
      c.obj='t:'+add('things',rest,{thing:true});
      c.freeObj=true;c.useObj=true;
    }
  }
  if(manner)c.manner=add('manners',manner);
  if(place)c.place=add('places',place,{to:place,jn:'',jat:''});
  if(time)c.time=add('times',time,{ts:['pres','past','fut','prog','pastprog','perf','pastperf','perfprog']});
  const ja=row.ja||newJa||'';
  c.lesson={id,en,ja,adverb,verb:c.pred.id,object:c.obj,manner:c.manner,subject:c.subj,place:c.place,time:c.time};
  c.lesson.nonhuman=c.subj.startsWith('t:')&&!human;
  const owner=ownerOf.get(id);
  if(owner)c.lesson.owner=owner;
  if(suffix){
    c.lesson.label=suffix;
    c.lesson.end=rest;
    c.lesson.options=[rest,...(id===796?['to meet the deadline','to earn extra money','to finish the project']:[])];
  }
  const pronoun=({I:'私',he:'彼',she:'彼女',we:'私たち',they:'彼ら',you:'あなた',this:'これ',it:'それ'})[subject];
  const topic=ja.match(/^([^、。は]{1,15})は/);
  if(pronoun){
    if(ja.startsWith(pronoun+'は')||ja.startsWith(pronoun+'には'))c.lesson.topic=pronoun;
  }else if(topic&&!lead&&!/^(昨日|今日は|今朝|昨年|今日|明日|この時|その時|私|彼女|彼|一方|今週|この場合)/.test(topic[1])){
    c.lesson.topic=topic[1].replace(/に$/,'');
  }
  c.lesson.tense=tense;c.lesson.negative=!!negative;
  c.lesson.special=!!lead||!!adverb||[6,28,31,125,126,196,313,636,697,710,734,756,782,819,868].includes(id);
  c.lesson.frame=frameKey(c);
  return {expr:head||name,en,ja,words,clause:c,source:'dictionary'};
}
