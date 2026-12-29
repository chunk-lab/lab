// English TTS accepts plain text on both hosts. Only change the spoken copy,
// and only with a matching grammatical chunk. Keep clip and dictionary keys intact.
const verbHints = { lives:'livz', live:'liv', use:'yooz', close:'cloze', record:'recórd', present:'prezent' };
const nounHints = { lives:'lyves', use:'yooss' };
export function speechText(text, parts) {
  if(!parts?.length || !/\b(?:lives?|read|use|close|record|present)\b/i.test(text))return text;
  let start=0, result='';
  const lower=text.toLowerCase();
  for(const part of parts){
    const en=part.en?.trim().toLowerCase();
    if(!en||part.hole)continue;
    const at=lower.indexOf(en,start);
    if(at<0||/[a-z]/.test(lower[at-1]||'')||/[a-z]/.test(lower[at+en.length]||''))continue;
    const role=part.role||part.key?.split('.').pop();
    const original=text.slice(at,at+en.length);
    result+=text.slice(start,at);
    if(role==='verb'){
      result+=original.replace(/^[a-z]+/i,w=>{
        const k=w.toLowerCase();
        if(k==='read')return ['past','pp'].includes(part.verbForm)?'red':'reed';
        return Object.hasOwn(verbHints,k)?verbHints[k]:w;
      });
    }else if(['subj','obj','iobj','by','thing','place','manner','with'].includes(role)){
      result+=original.replace(/\b(lives|use)\b/gi,w=>nounHints[w.toLowerCase()]);
    }else if(role==='state'&&en==='live')result+='lyve';
    else result+=original;
    start=at+en.length;
  }
  return result+text.slice(start);
}
