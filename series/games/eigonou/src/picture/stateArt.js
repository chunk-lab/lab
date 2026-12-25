// An adjective's image describes the subject. A noun in its complement
// ("afraid of dogs") is a separate target, never a replacement for the mood.
import {LEX} from '../engine.js';
import {art} from './property.js';

let known;
const extra=new Map();
for(const line of `
🌅 awake
🪑 absent
😲 amazed striking
🟢 available
👁️ aware conscious alert obvious
📈 better superior
📉 inferior worse
🙏 blessed humble
🗓️ booked planning
🛫 bound
💪 capable stronger tough
⚠️ cautious critical sensitive
🪙 cheaper
🧩 complicated
🤝 cooperative dependent loyal tolerant
⬇️ deep
⌛ delayed due
↔️ detached
🎯 determined keen
👑 dominant honoured
🥱 dull idle inactive
🧹 dusty
🤩 eager
✅ effective valid proof
＝ equal
❗ essential
😨 fearful
🫗 filled
🤸 flexible
🍀 fortunate
☣️ harmful
💧 humid
🌱 immature
🛡️ immune
🚫 incompatible invalid unable useless
❌ incorrect
🧍 independent
😐 indifferent
📣 known vocal
↩️ left
❔ likely probable uncertain
🪢 loose slack
🙂 mellow
🔇 mute silent
📍 near
🧺 neat
🏁 over
🎨 painted
😨 pale
⬜ plain
📖 read
🍑 ripe
🪨 rough stiff
⛩️ sacred
🤏 scarce smaller
🏖️ shallow
✂️ sharp
🍋 sour tart
◼︎ stark
⏸️ static
🚧 stuck
🫂 sympathetic
💡 typical
😟 uneasy
⚖️ unstable
♻️ used
📊 variable volatile
🙋 who
❓ whose
0 zero
🌐 hollow
👋 welcome
`.trim().split('\n')){
 const [symbol,...keys]=line.split(' ');
 for(const k of keys)extra.set(k,symbol);
}
const skip=/^(?:(?:very|too|really|more|the most|so|quite|a little|extremely|highly|exactly|fully|nearly|much|mostly|partly|largely|rather|still|somewhat|slightly|altogether|widely|surprisingly|usually|unusually|truly) )+/;
export function stateArt(label,entity){
 const text=String(entity?.en||label||'').toLowerCase().trim();
 if(!known){
   known=new Map();
   for(const a of LEX?.states||[])if(!a.noun&&a.e&&a.e!=='💫'&&!a.e.startsWith('data:'))known.set(a.en.toLowerCase(),a.e);
 }
 if(!entity?.noun){
   const clean=text.replace(skip,'');
   const k=clean.split(' ')[0];
   if(/^made /.test(clean)){
     for(const [material,icon] of [['brick','🧱'],['glass','🥛'],['wood','🪵'],['cotton','🧶'],['gold','🪙'],['brass','🎺'],['iron','⚙️'],['copper','🪙']])if(clean.endsWith(material))return icon;
   }
   if(clean==='due to heavy rain')return '🌧️';
   if(clean==='at the bottom')return '⬇️';
   if(clean==='at a small hotel')return '🏨';
   const cue=known.get(clean)||extra.get(k)||known.get(k);
   if(cue)return cue;
 }
 return art(text,entity)||art(label,entity);
}
