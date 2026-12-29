import {MD,MODALS,allowedModals,isPerson} from '../engine.js';
import {MPAT} from '../idioms.js';
import {FRAME_SET} from '../slot.js';

// Keep the positions stable even when a question or a thing rules a choice out.
export const frameRays=[
 ['haveto','義務'],['needto','必要'],['want','願い'],['wouldlike','希望'],
 ['feellike','気分'],['tendto','傾向'],['usedto','以前'],['supposedto','決まり']
];
export const frameOf=m=>m.semi||(FRAME_SET.has(m.modal)||MPAT[m.modal]&&MD(m.modal)?.en.includes(' ')?m.modal:null);
export const pendingFrame=prefix=>prefix.startsWith('frame:')?prefix.slice(6):'';
export const requiresPerson=id=>['want','wouldlike','feellike','managedto','getto','hadbetter','meaningto','thinkingof','mightwant','dontmind'].includes(id);
export function frameChoices(m){
 const allowed=new Set(allowedModals(m).map(p=>p.id));
 const all=(window.allowedModalsAll||allowedModals)(m);
 const thing=m.subj&&!isPerson(m.subj);
 const ids=new Set([...FRAME_SET,...MODALS.filter(p=>MPAT[p.id]&&p.en.includes(' ')&&allowed.has(p.id)).map(p=>p.id)]);
 return [...ids].map(id=>all.find(p=>p.id===id)).filter(f=>{
   if(!f)return false;
   const pat=MPAT[f.id];
   if(m.q&&pat?.noq||m.neg&&pat?.noneg)return false;
   if(thing&&requiresPerson(f.id))return false;
   return true;
 });
}
