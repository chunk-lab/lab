import { SETS, LV_NAME, RAR, FISH_SPEC, spec, decorOf, growNeed } from '../../game/specimen.js';
import { classic, creations, titles } from '../../game/reef_book.js';
import { reefIcon } from './reef.js';

export const blueprints = [
  ...classic.map((needs,i)=>{
    const lv=1+Math.floor(i/4),rar=i%4;
    return {...decorOf({lv,rar}),lv,rar,needs,section:0};
  }),
  ...creations.map(([name,en,shape,rar,needs],i)=>({
    name,en,shape,rar,needs,lv:i+4,section:i<60?1+Math.floor(i/12):6
  }))
];
const byKey = new Map(blueprints.map(b=>[b.shape,b]));
const stock = key => SETS.filter(s=>(s.lv-1)*8+s.k%8===key);
const fishName = id => FISH_SPEC.find(f=>f.id===id)?.name;
const groups=['基本','渚','化石','宝石','海底','上位','幻想生物'];
export function inventory(){
  const own=spec.own(), items=new Set(spec.decor().map(d=>decorOf(d).shape));
  const coll=spec.coll();
  const grown=new Set([...spec.grown(),...spec.tank().filter(f=>f.g>=growNeed(f)).map(f=>f.id),
    ...Object.keys(coll).filter(k=>coll[k]>0).map(k=>k.split(':')[0])]);
  const dreams=new Set(spec.dreams());
  const got=k=>typeof k==='number'?stock(k).some(s=>own[s.id]&&!own[s.id].crack):
    byKey.has(k)?items.has(k)||dreams.has(k):grown.has(k);
  return {got,ready:b=>b.needs.every(got)};
}
// 生成は初回だけ。素材は解放条件として参照し、標本・魚・家具を消費しない。
export function forge(key,uid){
  const b=byKey.get(key), inv=inventory();
  if(!b||inv.got(key)||!inv.ready(b))return false;
  if(b.section===6)spec.addDream(key);
  else {
    spec.addDecor({uid,lv:b.lv,rar:b.rar,at:Date.now()});
    spec.addRecipe(b.lv+':'+b.rar);
  }
  return true;
}
const marks=['🐚','🐚','🪨','💧','🔮','⭐','🪸','🫧','💎','🐚','🪨','🦷','🟠','🟨','🟢','🌿','♦','💎','❇','🔮','🫧','🍃','💠','☄'];
const itemIcon=(k,w)=>typeof k==='number'?marks[k]:reefIcon(k,w);
function material(k,got) {
  let name, hint;
  if(typeof k==='number'){
    const s=stock(k)[0];
    name=titles[15+k][0];
    hint=LV_NAME[s.lv]+'・セット'+s.no+' など（色違い可）';
    if(!got&&stock(k).some(t=>spec.cracked(t.id)))hint='ひびあり ・ '+hint+'を復習';
  }else if(byKey.has(k)){
    name=byKey.get(k).name;hint='作り方を見る ›';
  }else{
    name=fishName(k);hint='釣って最後まで育てる';
  }
  return `<button class="rf-need" ${byKey.has(k)?'data-plan="'+k+'"':'disabled'}><i>${itemIcon(k,40)}</i><span>${name}<small>${hint}</small></span><b>${got?'✓':'未入手'}</b></button>`;
}
export const forgeStyle=`
.rf-tabs{display:flex;gap:6px;flex-wrap:wrap;padding:5px 0}
.rf-tabs button,.rf-open,.rf-back,.rf-list button,.rf-need,.rf-hero button,.rf-cta{border:0;border-radius:14px;font:inherit;font-weight:800;cursor:pointer}
.rf-tabs button,.rf-back{color:#226583;background:#e8f3fb;padding:8px 11px;font-size:13px}
.rf-tabs .on{background:#10688a;color:white}
.rf-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.rf-list button,.rf-hero{background:radial-gradient(ellipse at 48% 24%,#2197ab,#13456f 61%,#152d58);color:white;text-align:center;padding:9px;position:relative;border-radius:17px;overflow:hidden}
.rf-list button{font-size:13px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end}
.rf-list button i,.rf-hero i{font-size:11px;position:absolute;left:8px;top:8px;color:#ffdb83}
.rf-list small,.rf-hero small,.rf-need small{display:block;font-weight:600;font-size:11px}
.rf-list small{color:#94e5f5;margin-top:5px}
.rf-list .rf-ready{box-shadow:inset 0 0 0 3px #ffc551}
.rf-list .rf-ready small{color:#ffdf85}
.rf-hero{margin:8px 0;font-size:18px;padding:8px 8px 15px}
.rf-hero button{display:block;margin:6px auto;color:#103c63;font-size:13px;background:#b9ffff;padding:7px 18px}
.rf-need{display:flex;align-items:center;gap:8px;background:#ebf8fc;width:100%;text-align:left;color:#19466a;font-size:14px;padding:6px 10px;margin:6px 0;opacity:1}
.rf-need i{font-size:24px;width:44px;text-align:center;font-style:normal}
.rf-need b{margin-left:auto;color:#178687;font-size:12px}
.rf-need small{color:#466c84}
.rf-cta{display:block;width:100%;background:linear-gradient(120deg,#ffce5f,#ffe59d);color:#733a1b;padding:13px;margin:10px 0;box-shadow:0 3px #e79937}
.rf-cta:disabled{color:#415a70;background:#dfe8ef;box-shadow:none}
.fz .mixfx.transmute{--wash:#092845;background:radial-gradient(ellipse at 50% 44%,var(--wash),#060d26 62%,#030718);isolation:isolate;touch-action:none;container-type:size}
.transmute .aureole{position:absolute;top:44%;left:50%;width:min(92%,71cqh);aspect-ratio:1;transform:translate(-50%,-50%);color:var(--g);pointer-events:none}
.aureole i,.aureole:after,.aureole:before{content:"";position:absolute;inset:0;border:1px solid currentColor;border-radius:50%;opacity:.68;animation:mxSpin 26s linear infinite}
.aureole:before{inset:2%;background:repeating-conic-gradient(currentColor 0 1deg,transparent 1deg 5deg);mask-image:radial-gradient(circle,transparent 65%,#000 65.4%);opacity:.52}
.aureole:after{inset:12%;background:repeating-conic-gradient(currentColor 0 2deg,transparent 2deg 30deg);mask-image:radial-gradient(circle,transparent 60%,#000 61%);animation-direction:reverse}
.aureole i{inset:7%;border-style:dashed;animation-duration:40s}
.aureole i:before,.aureole i:after{content:"✦";position:absolute;top:50%;left:0;transform:translate(-50%,-50%);font:28px serif;text-shadow:0 0 16px currentColor}
.aureole i:after{left:100%}
.transmute .aureole>b{position:absolute;inset:25%;border:1px solid currentColor;transform:rotate(45deg);opacity:.5;box-shadow:0 0 45px var(--g)}
.transmute.fired .aureole>b{inset:-24%;opacity:0;transition:all .42s ease-out}
.transmute.fired .aureole{filter:drop-shadow(0 0 6px var(--g))}
.fz .transmute .reef-view{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}
.fz .transmute .mxi{z-index:1}
.transmute .mxc{z-index:2}
.transmute .mxt{top:76%;font-size:16px}
.transmute .seal,.transmute .skip{position:absolute;top:10%;font:900 12px system-ui;letter-spacing:4px;color:var(--g);text-shadow:0 0 15px var(--g)}
.transmute .skip{top:auto;bottom:5%;font-size:12px;color:#c1d5e5;letter-spacing:1px}
.transmute .reveal{position:absolute;inset:0;z-index:3;text-align:center;animation:mxPop .6s ease-out}
.transmute .grade{position:absolute;top:8%;width:100%;font:italic 950 clamp(24px,6cqh,52px) system-ui;letter-spacing:5px;color:var(--g);text-shadow:0 0 23px var(--g)}
.transmute .reward{position:absolute;bottom:5%;left:0;width:100%;display:grid;justify-items:center;gap:6px}
.transmute .reward b{font-size:clamp(18px,3.6cqh,28px);letter-spacing:1px;text-shadow:0 2px 14px #070725}
.transmute .reward small{font-size:13px;color:#b5dbf5}
.transmute .reward button{border:0;padding:12px 18px;background:#172846;color:white;border-radius:25px;font:bold 14px system-ui;margin:5px}
.transmute .reward [data-look]{background:var(--g);color:#0b203b}
.transmute .fallback{position:absolute;top:44%;left:50%;transform:translate(-50%,-50%)}
.transmute.fired .seal,.transmute.fired .skip{display:none}
.transmute.fired:before{content:"";position:absolute;inset:-30%;background:repeating-conic-gradient(at 50% 46%,transparent 0 13deg,var(--g) 15deg 16deg,transparent 20deg);opacity:.15;mask-image:radial-gradient(ellipse,#000,transparent 63%);animation:mxSpin 24s linear infinite}
@media(max-height:500px){.transmute .reward{bottom:1%;gap:0}.transmute .reward small{display:none}.transmute .grade{top:3%}}
`;
export function workshop(sc,{redraw,inspect,place,toast,animate,uid}){
  let group=0,selected='',stack=[],only=false;
  function page(){
    const inv=inventory(), b=byKey.get(selected);
    if(b){
      const have=inv.got(selected),can=inv.ready(b),alive=b.section===6;
      const bond={d36:'小さな宝箱',chest:'深海の沈没船',d9:'光る真珠貝',pearlshell:'星降る珊瑚礁',pillar:'海神の宝珠',d11:'古代の柱',d41:'結晶の洞窟',d22:'海底火山'}[selected];
      const shown=spec.show().includes(selected+':0');
      return `<button class="rf-back" data-rf="back">‹ 戻る</button>
        <div class="rf-hero"><i>${alive?'幻想':RAR[b.rar]}</i>${reefIcon(selected,128)}
        <div>${b.name}</div><small>${b.en}</small><button data-rf="look">3Dで見る</button></div>
        ${bond?'<p class="nt">✦ 「'+bond+'」と一緒に飾ると、光の粒が行き交います。</p>':''}
        <strong>${alive?'育てた魚':b.section===5?'必要な飾り':'必要な素材'}</strong>
        ${b.needs.map(k=>material(k,inv.got(k))).join('')}
        <small>合成しても標本・魚・飾りは残ります。</small>
        ${have?`<button class="rf-cta" data-rf="place">${alive?shown?'展示をやめる':'水槽で泳がせる':'水槽に置く'}</button>`:
        `<button class="rf-cta" data-rf="make" ${can?'':'disabled'}>${can?alive?'✦ 誕生させる':'✦ 合成する':'あと '+b.needs.filter(k=>!inv.got(k)).length+' 種類'}</button>`}`;
    }
    const list=blueprints.filter(b=>only?inv.ready(b)&&!inv.got(b.shape):b.section===group);
    return `<div class="rf-tabs">${groups.map((n,i)=>`<button data-group="${i}" class="${group===i&&!only?'on':''}">${n}</button>`).join('')}<button data-group="-1" class="${only?'on':''}">今作れるもの</button></div>
      <p class="nt">完成品を選ぶと、作り方と材料の集め方が見られます。材料は何度でも使えます。</p>
      <div class="rf-list">${list.map(b=>{
        const have=inv.got(b.shape),n=b.needs.filter(inv.got).length;
        return `<button class="${!have&&n===b.needs.length?'rf-ready':''}" data-plan="${b.shape}"><i>${b.section===6?'✦':RAR[b.rar]}</i>${reefIcon(b.shape,108)}${b.name}<small>${have?'✓ 入手済み':n===b.needs.length?'合成できる！':'素材　'+n+' / '+b.needs.length}</small></button>`;
      }).join('')}</div>${list.length?'':'<p class="nt">今作れるものはありません。ほかのタブで欲しいものを選んでみよう。</p>'}`;
  }
  function showResult(b){
    animate(b,b.needs.map(k=>typeof k==='number'?'p'+k:k),b.needs.map(k=>itemIcon(k,76)));
  }
  function click(e){
    const t=e.target.closest('[data-rf],[data-group],[data-plan]');
    if(!t)return false;
    const a=t.dataset.rf,b=byKey.get(selected);
    if(t.dataset.plan){if(selected)stack.push(selected);selected=t.dataset.plan;}
    else if(t.dataset.group){only=t.dataset.group==='-1';if(!only)group=+t.dataset.group;selected='';stack=[];}
    else if(a==='back')selected=stack.pop()||'';
    else if(a==='look'){inspect(selected,b.name);return true;}
    else if(a==='make'&&forge(selected,uid()))showResult(b);
    else if(a==='place'&&b&&inventory().got(selected)){
      if(b.section===6){
        const list=spec.show(),key=selected+':0',i=list.indexOf(key);
        if(i>=0)list.splice(i,1);
        else if(list.length>=spec.showSlots()){toast('魚タブで展示枠を空けてね');return true;}
        else list.push(key);
        spec.saveShow(list);place();
      }else place(b);
      return true;
    }
    redraw();
    return true;
  }
  return {page,click};
}
