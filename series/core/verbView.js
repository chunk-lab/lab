import {forms} from './verbForms.js';
import {loadScript} from './host.js';
export const verbKey = w => Object.hasOwn(forms,w) ? forms[w] : '';
export function loadVerbs(){
 if(window.__csVerbs)return Promise.resolve(window.__csVerbs);
 if(!window.__csVerbPromise){
   window.__csVerbPromise=loadScript((window.__APP__?.base||'./')+'g/verbcore.js')
     .then(()=>window.__csVerbs).catch(()=>{delete window.__csVerbPromise;return null});
 }
 return window.__csVerbPromise;
}
const senses={
 play:{play:/遊ぶ|あそぶ|試合/,play2:/演奏|弾く|ひく|奏で/,play3:/演じ|役を/},
 work:{work:/仕事|働く(?!機械)|はたらく/,work2:/機能|効く|働く機械|作動|うまくいく/},
 leave:{leave:/出る|去る|出発|離れ/,leave2:/置き忘|置いていく|残す|忘れ/,leave3:/そのまま|ままに|任せ|まかせ|放って/}
};
export function meaningKey(word,ja=''){
 if(!Object.hasOwn(senses,word))return word;
 const keys=Object.keys(senses[word]).filter(k=>senses[word][k].test(ja));
 return keys.length===1?keys[0]:'';
}
export function verbCard(k,o){
 if(!k||typeof customElements==='undefined')return '';
 if(o.pos&&!/^(?:v|verb|動詞|自動詞|他動詞|動|自|他)$/i.test(o.pos))return '';
 const tag='cs-verb-core';
 if(!customElements.get(tag))customElements.define(tag,class extends HTMLElement{
   connectedCallback(){
     if(this.firstChild)return;
     loadVerbs().then(lib=>{
       if(!lib||!this.isConnected||this.firstChild)return;
       const keys=this.dataset.words.split(' ');
       this.innerHTML=keys.map(key=>{
         const data=lib.VERBCORE[key];
         if(!data)return '';
         const svg=lib.verbMove(key,{attr:'style="width:140px;max-width:52%;height:auto;flex:none"'});
         return '<span style="display:flex;align-items:center;justify-content:center;gap:8px">'+svg+
           (this.hasAttribute('no-ja')?'':'<span style="min-width:0;white-space:normal;font-size:15px;line-height:1.35;font-weight:bold">'+data.core+'</span>')+'</span>';
       }).join('');
     });
   }
 });
 const chosen=meaningKey(k,o.meaning);
 const keys=chosen?[chosen]:Object.keys(senses[k]);
 return '<cs-verb-core class="cs-core" data-words="'+keys.join(' ')+'" '+(o.ja===0?'no-ja':'')+' style="display:block;margin:6px auto;max-width:340px;background:white;border-radius:12px;text-align:left;color:#20303f"></cs-verb-core>';
}
