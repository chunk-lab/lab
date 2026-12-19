// Only the original chunks can carry these references. A replacement chosen by
// the learner can name a different owner and must not inherit the old binding.
const owner = {
  i:'my', you:'your', he:'his', she:'her', it:'its', we:'our', they:'their',
  this:'its', that:'its', these:'their', those:'their'
};
export function lessonChunks(c,out){
  const ref=c.lesson;
  if(!ref||!c.pred||c.pred.id!==ref.verb)return;
  const who=(c.subj||'').slice(2), id=ref.id;
  for(const part of out){
    if(!part.en)continue;
    const field=part.key.slice(2);
    if(field==='lead' && id===834&&c.tense==='pres')part.en=part.en.replace('had I','have I');
    if(field==='lead' && id===31 && (!c.neg||c.q)){part.en=c.q?'':'Yes,';continue;}
    if(field==='freq' && id===694 && c.modal!=='would'){part.en='';continue;}
    if(!['state','obj','time','place','lessonEnd'].includes(field)) continue;
    if(field==='obj' && c.obj!==ref.object)continue;
    if(field==='place' && c.place!==ref.place)continue;
    if(field==='time' && c.time!==ref.time)continue;
    if(field==='lessonEnd' && ref.end!==ref.options?.[0])continue;
    if(ref.owner && owner[who] && c.subj!==ref.subject){
      const re=new RegExp('\\b'+ref.owner+'\\b','g');
      part.en=part.en.replace(re,owner[who]);
    }
    if(id===26 && owner[who])part.en=part.en.replace('when I study','when '+(who==='i'?'I':who)+' '+(c.tense==='past'?'studied':['he','she','it','this','that'].includes(who)?'studies':'study'));
    if(id===157 && owner[who])part.en=part.en.replace('when she saw me','when '+(who==='i'?'I':who)+' saw '+(who==='i'?'you':'me'));
    const subj=who==='i'?'I':who;
    const third=['he','she','it','this','that'].includes(who);
    const self=({i:'myself',you:'yourself',he:'himself',she:'herself',it:'itself',we:'ourselves',they:'themselves'})[who];
    if(self&&[296,358].includes(id))part.en=part.en.replace(/yourself|himself/,self);
    if(owner[who]){
      if(id===73)part.en=part.en.replace('she was',subj+(['we','you','they','these','those'].includes(who)?' were':' was'));
      if(id===353)part.en=part.en.replace('you smell',subj+(third?' smells':' smell'));
      if(id===493)part.en=part.en.replace('I am',subj+(third?' is':who==='i'?' am':' are'));
      if(id===832)part.en=part.en.replace('I see',subj+(third?' sees':' see'));
      if(id===677)part.en=part.en.replace('she fails',subj+(third?' fails':' fail'));
    }
    if(id===694&&c.modal!=='would')part.en=part.en.replace(/ than .*$/,'');
    if(field==='time' && c.tense!==ref.tense){
      if(/^(past|pastprog|pastperf)$/.test(c.tense))part.en=part.en.replace(/tomorrow/,'yesterday').replace(/next /,'last ').replace(/so far|now/,'then');
      if(/^fut/.test(c.tense))part.en=part.en.replace(/yesterday/,'tomorrow').replace(/last /,'next ').replace(/so far|now/,'later');
      if(/^(pres|prog|perf)$/.test(c.tense))part.en=part.en.replace(/yesterday|tomorrow/,'today').replace(/(?:last|next) /,'this ');
    }
    if(id===297 && c.tense==='past')part.en=part.en.replace('bag this is','bag this was');

    if(c.neg){
      if(id===125)part.en='either French or German';
      if(id===196||id===710)part.en=part.en.replace(/^no /,'any ');
      if(id===697)part.en='a dancer';
      if(id===756)part.en=part.en.replace('nothing','anything');
      if(id===782)part.en=part.en.replace('by no means ','');
      if(id===819)part.en=part.en.replace('nothing but','anything but');
      if(id===87||id===128)part.en=part.en.replace(/already$/,'yet');
      if(id===694)part.en=part.en.replace(/ than .*$/,'');
    }else{
      if(id===6||id===124)part.en=part.en.replace(/ yet$/,'');
      if(id===31)part.en=part.en.replace(/^any /,'some ');
      if(id===126)part.en=part.en.replace(/ either$/,', too');
      if(id===313)part.en=part.en.replace('anymore','now');
      if(id===915)part.en='a bicycle and even a new car';
    }
  }
}

// Limit the use of the supplied translation to the corresponding frame.
// In particular, never present the old translation as the translation of a
// different verb, object or adjunct entered in the editor.
const names={i:'私',you:'あなた',she:'彼女',he:'彼',we:'私たち',they:'彼ら',it:'それ',this:'これ',that:'あれ',these:'これら',those:'あれら'};
const jaFields=['subj','neg','q','tense','qfree','lesson'];
export function frameKey(c){
  return JSON.stringify(Object.entries(c).filter(([k,v])=>!jaFields.includes(k)&&v&&
    (k!=='subs'||Object.keys(v).length)).sort(([x],[y])=>x.localeCompare(y)));
}
export function lessonTranslation(c,source){
  const l=c.lesson;
  if(source===l.en)return l.ja;
  if(l.id===297&&l.frame===frameKey(c)&&names[c.subj?.slice(2)]&&['past','pres'].includes(c.tense)){
    const verb=c.tense==='past'?(c.neg?'知りませんでした':'知っていました'):(c.neg?'知りません':'知っています');
    return names[c.subj.slice(2)]+'はこれが誰のかばんか'+verb+(c.q?'か。':'。');
  }
  if(l.id===796 && c.pred?.id===l.verb && c.manner===l.manner && !c.place&&!c.time&&!c.freq&&!c.modal&&!c.lead&&!c.passive){
    const purpose=({'to make up for lost time':'遅れを取り戻すために','to meet the deadline':'締め切りに間に合わせるために','to earn extra money':'追加の収入を得るために','to finish the project':'プロジェクトを終えるために','':''})[l.end];
    const subject=names[c.subj?.slice(2)];
    if(purpose!=null&&subject&&['past','pres','fut'].includes(c.tense)){
      const verb=c.tense==='past'?(c.neg?'頑張りませんでした':'頑張りました'):(c.neg?'頑張りません':'頑張ります');
      return subject+'は'+purpose+(purpose?'、':'')+'もっと'+verb+(c.q?'か。':'。');
    }
  }
  const fallback='元の例文の訳：'+l.ja;
  if(l.frame!==frameKey(c)||l.end!==l.options?.[0])return fallback;
  let ja=l.ja, who=names[c.subj?.slice(2)];
  const change=c.subj!==l.subject;
  if(change){
    if(!who||!l.topic)return fallback;
    ja=ja.replace(l.topic,who);
  }
  const ask=!!c.q, past=c.tense==='past';
  if(c.neg===l.negative && c.tense===l.tense && ask===l.en.endsWith('?'))return ja;
  if(l.special || !['past','pres'].includes(c.tense)||!['past','pres'].includes(l.tense)||c.modal)return fallback;
  const ending=ja.match(/(ませんでした|ません|ました|ます|でした|です)(か)?[。？]$/);
  if(!ending || !!ending[2]!==l.en.endsWith('?'))return fallback;
  const stem=ja.slice(0,ending.index);
  if(/^(ます|ました|ません|ませんでした)$/.test(ending[1])){
    if(l.negative!==ending[1].startsWith('ません') || (l.tense==='past')!==ending[1].endsWith('た'))return fallback;
    return stem+(c.neg?(past?'ませんでした':'ません'):(past?'ました':'ます'))+(ask?'か。':'。');
  }
  if(l.negative || c.neg || (l.tense==='past')!==(ending[1]==='でした') || /い$/.test(stem))return fallback;
  return stem+(past?'でした':'です')+(ask?'か。':'。');
}
