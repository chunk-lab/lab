// Ordered by meaning: an explicit action takes priority over its generic cue.
// The same keys feed the offline sampler, the player and the coverage report.
const faces={
 laugh:'happy',giggle:'happy',cry:'sad',weep:'sad',frown:'upset',
 rest:'relaxed',chill:'relaxed',relax:'relaxed',celebrate:'excited',
 welcome:'kind',greet:'kind',panic:'afraid',regret:'sad',worry:'afraid'
};
const byMove={
 sit:'sit',stand:'stand',squat:'squat',kneel:'kneel',
 sleep:'sleep',lie:'sleep',faint:'sleep',wake:'stretch',stretch:'stretch',cheer:'stretch',
 wave:'wave',wavehand:'wave',clap:'clap',bow:'bend',crawl:'bend',creep:'bend',
 pick:'bend',lift:'bend',sneak:'bend',nod:'nod',agree:'nod',swim:'swim'
};
const byIcon={
 chat:'talk',sound:'talk',note:'talk',talk:'talk',arc:'throw',ball:'throw',clash:'throw',
 clean:'work',food:'work',cut:'work',tool:'work',blocks:'work',press:'work',mix:'work',plus:'work',crack:'work',
 shield:'stop',stop:'stop',wall:'stop',pulse:'pulse'
};
const jumpKinds=['skip','leap','hop','dance'];
export const jumpKey=move=>jumpKinds.includes(move)?move:'jump';
const poses=['smile','jump',...jumpKinds,'listen','sip','eat','look','photo','think','heart','read',
 'in','down','out','gesture',...Object.values(byMove),...Object.values(byIcon)];
export const gestures=[...new Set(poses)];
export function gestureKey({move:v,icon,path}){
 if(v==='smile'||v==='grin')return 'smile';
 if(Object.hasOwn(faces,v))return 'face:'+faces[v];
 if((icon==='steps'||icon==='fast')&&!['crawl','creep','sneak'].includes(v))
   return icon==='fast'||v==='jog'||v==='hurry'?'run':'walk';
 if(['sit','stand','squat','kneel'].includes(v))return v;
 if(icon==='jump'||v==='exercise'||v==='dance')return jumpKey(v);
 if(Object.hasOwn(byMove,v))return byMove[v];
 if(icon==='phone'||icon==='ear'||v==='listen')return 'listen';
 if(icon==='cup')return 'sip';
 if(['mouth','nose','breath'].includes(icon))return 'eat';
 if(['eye','lens','camera'].includes(icon))return v==='photo'?'photo':'look';
 if(icon==='thought'||icon==='ask'||v==='wait')return 'think';
 if(icon==='heart'||v==='hug')return 'heart';
 if(icon==='book'||icon==='pen'||v==='type')return 'read';
 if(Object.hasOwn(byIcon,icon))return byIcon[icon];
 if(['hand','parcel','box','arrow','cart','link','coin','bag','dot','drop','shirt'].includes(icon))
   return path==='in'?'in':path==='down'?'down':'out';
 return 'gesture';
}
