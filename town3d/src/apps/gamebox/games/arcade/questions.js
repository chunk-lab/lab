import {shuffle} from './stage.js';
import {pickSentence, sentences} from '../../en_data.js';

export function questions(level){
  const recent=[],all=sentences().flatMap(q=>q.chunks);
  function next(){
    const q=pickSentence(level,0,recent);
    recent.push(q);if(recent.length>6)recent.shift();
    return q;
  }
  const plain=s=>s.trim().toLowerCase().replace(/[.,!?。、！？]/g,'');
  function choices(q,index,n,side){
    const target=q.chunks[index],out=[target],used=new Set(q.chunks.map(c=>plain(c[side])));
    const blocked=new Set(all.filter(c=>plain(c.en)===plain(target.en)||plain(c.ja)===plain(target.ja)).map(c=>plain(c[side])));
    const candidates=shuffle(all);
    for(const c of [...candidates.filter(c=>c.role===target.role),...candidates]){
      const k=plain(c[side]);
      if(!k||used.has(k)||blocked.has(k))continue;used.add(k);out.push(c);
      if(out.length===n)break;
    }
    return shuffle(out);
  }
  return {next,choices};
}
export function learn(host,q,src){host.learn?.({kind:'sentence',en:q.en,ja:q.ja,src});}
