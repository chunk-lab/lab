import { ENV } from './env.js';
import { closeExample } from './examples.js';
import { DB } from './common.js';
import { loadPlay, prepareExpression } from './playsent.js';

const week=7*86400000;
const all=()=>ENV.core?.eigo?.batches() || [];
const town=()=>ENV.core?.config?.appId==='town';
const progress=()=>ENV.store.get('study-v1') || {};
const save=m=>ENV.store.set('study-v1',m);
export const keyOf=x=>'w:'+x.en.trim().replace(/\s+/g,' ').toLowerCase();
const tabs={fresh:'未学習',doing:'途中',done:'学習済み',star:'お気に入り',old:'履歴'};
const el=(tag,text,cls)=>{
  const node=document.createElement(tag);
  if(cls)node.className=cls;
  if(tag==='button')node.type='button';
  if(text!=null)node.textContent=text;
  return node;
};
let list,bar,card,serial=0;
export function closeStudy(){
  closeExample();
  serial++; list?.remove(); bar?.remove(); card?.remove();
  list=bar=card=null;
}

// 旧版の進捗は、当時「つぎへ」で進めた項目の順で読み取る。
function collect(){
  const m=progress(), rows=new Map(), legacy=new Map();
  function put(x,group,own=false) {
    if (!x?.en) return;
    const key=keyOf(x), old=rows.get(key);
    if(old && !own)return;
    rows.set(key,{...x,key,group,own,play:x.play||old?.play});
  }
  for(const b of all().reverse()){
    let index=0;
    for(const x of b.items||[]){
      put(x,b);
      if(x.play){
        const status=b.done||index<b.idx?'done':index===b.idx&&index>0?'doing':null;
        if(status && !legacy.has(keyOf(x)))legacy.set(keyOf(x),status);
        index++;
      }
    }
  }
  const personal={label:'自分で登録',id:'personal'};
  for(const set of DB.sets){
    if(set.packId||set.auto)continue;
    for(const x of set.items||[])put({en:[x.en,x.tail].filter(Boolean).join(' '),ja:x.ja,kind:x.kind,ai:x},personal,true);
    for(const x of set.sentences||[])put({...x,kind:'sentence'},personal,true);
    for(const p of set.plays||[]){
      // 旧版は受信履歴をマイセットにも複製していた。元データは残し、表示だけをまとめる。
      const saved={en:p.expr||p.en,ja:p.ja,play:p};
      if(!rows.has(keyOf(saved)) || rows.get(keyOf(saved)).own)put(saved,personal,true);
    }
  }
  for(const p of DB.memo||[])put({en:p.en,ja:p.ja,play:p},personal,true);
  for(const info of Object.values(m))if(info.star)put(info.star,{label:'お気に入り',id:'star'});
  const groups={fresh:[],doing:[],done:[],star:[],old:[]};
  for(const x of rows.values()){
    const info=m[x.key]||{};
    x.star=!!info.star;
    x.status=info.status||legacy.get(x.key)||'fresh';
    if(x.status==='fresh'&&!x.own&&!x.star&&Date.now()-x.group.at>=week)x.status='old';
    groups[x.status].push(x);
    if(x.star)groups.star.push(x);
  }
  return groups;
}

function update(x,status){
  const m=progress(),key=keyOf(x),entry=m[key]||{};
  if(status==='doing' && entry.status==='done')return;
  entry.status=status; m[key]=entry; save(m);
}
function favorite(x){
  const m=progress(),key=keyOf(x),entry=m[key]||{};
  if(entry.star)delete entry.star;
  else {
    const {group,own,status,key:k,star,...data}=x;
    entry.star=data;
  }
  m[key]=entry; save(m);
}

export function runBatch(id,from){
  const b=all().find(x=>x.id===id);
  if(b)start(b.items,from??(b.done?0:b.idx||0),b);
}
function start(items,from,group){
  if(!items.length)return;
  closeStudy();
  const host=ENV.root.querySelector('.view[data-view="play"]');
  const pill=bar=el('div',null,'eg-btpill');
  const title=el('span',town()?group.label:'学習','t');
  const count=el('span');count.dataset.progress='';
  const star=el('button');
  function paintStar(){
    const marked=!!progress()[keyOf(items[i])]?.star;
    star.textContent=marked?'★':'☆';
    star.setAttribute('aria-label',marked?'お気に入りから外す':'お気に入りに追加');
    star.setAttribute('aria-pressed',String(marked));
  }
  star.onclick=()=>{favorite(items[i]);paintStar();};
  const next=el('button');next.dataset.batchNext='';
  const exit=el('button','✕','qt');exit.setAttribute('aria-label','あとで続ける');
  pill.append(title,count,star,next,exit);
  let i=Math.max(0,Math.min(from,items.length-1));
  function record(done){
    const B=all(),b=B.find(b=>b.id===group.id);
    if(!b||b.done)return;
    b.idx=i;
    if(done){ b.done=true;b.doneAt=Date.now();b.idx=0; }
    ENV.core.eigo.saveBatches(B);
  }
  async function show(){
    const token=++serial,x=items[i];
    paintStar();
    count.textContent=(i+1)+'/'+items.length;
    next.textContent=i===items.length-1?'おわり ✓':'つぎへ ▶';
    next.disabled=true;
    card?.remove();card=null;
    closeExample();
    // 個人の記憶した文はそのまま。旧版が受信表現に足した仮の目的語は引き継がない。
    let play=x.own?x.play:x.play?.clause && x.play.source==='dictionary'?x.play:null;
    if(!play){
      next.disabled=false;
      card=el('div',null,'eg-study-card');
      card.append(el('strong',x.en),el('span','例文を探しています…'),pill);
      ENV.root.append(card);
      try { play=await prepareExpression(x); }
      catch(e) {play={expr:x.en,en:x.en,ja:x.ja,parts:[],error:'例文を取得できませんでした。発音を練習できます'};}
    }
    if(token!==serial)return;
    card?.remove();card=null;
    update(x,'doing');
    if(!play.parts)host.appendChild(pill);
    loadPlay(play,pill);
    next.disabled=false;
  }
  next.onclick=()=>{
    if(next.disabled)return;
    update(items[i],'done');
    if(++i===items.length){
      record(true);closeStudy();
      ENV.core.ui.toast('学習済みに移しました');
      return;
    }
    record(false);show();
  };
  exit.onclick=()=>{record(false);closeStudy();};
  show();
}

export function openList(tab){
  list?.remove();
  const groups=collect();
  tab=tab||(['doing','fresh','star','done','old'].find(k=>groups[k].length)||'fresh');
  const overlay=list=el('div',null,'eg-study'),panel=el('section');
  const heading=el('header'),leave=el('button','✕');
  leave.setAttribute('aria-label','閉じる');
  leave.onclick=()=>overlay.remove();
  heading.append(el('strong',town()?'📥 届いた表現':'📚 学習リスト'),leave);
  const nav=el('div',null,'eg-study-tabs');
  for(const [k,label] of Object.entries(tabs)){
    const button=el('button',label+' '+groups[k].length);
    button.setAttribute('aria-pressed',String(tab===k));
    button.onclick=()=>openList(k);nav.append(button);
  }
  const body=el('div',null,'eg-study-body');
  const rows=groups[tab];
  if(!rows.length)body.append(el('p',tab==='fresh'?'新しい表現はありません。ことば登録から追加できます。':'ここにはまだありません。'));
  function draw(offset){
    for(const [j,x] of rows.slice(offset,offset+30).entries()){
      const line=el('div',null,'eg-study-item'),button=el('button'),star=el('button',x.star?'★':'☆');
      const src=town()?x.group.label:x.own?'自分で登録':'受け取った表現';
      button.append(el('small',src+' ・ '+(x.status==='doing'?'つづきから':tabs[x.status])),el('b',x.en),el('span',x.ja||''));
      star.setAttribute('aria-label',x.star?'お気に入りから外す':'お気に入りに追加');
      star.setAttribute('aria-pressed',String(x.star));
      star.onclick=()=>{const y=body.scrollTop;favorite(x);openList(tab);list.querySelector('.eg-study-body').scrollTop=y;};
      button.onclick=()=>{
        const b=x.group;
        if(x.status==='doing'&&b.items&&!b.done&&tab==='doing'){
          const idx=b.items.findIndex(v=>keyOf(v)===x.key);
          if(idx===b.idx)return runBatch(b.id,idx);
        }
        const part=rows.slice(offset+j).filter(y=>y.group.id===b.id);
        start(part,0,{id:null,label:src});
      };
      line.append(button,star);body.append(line);
    }
    if(offset+30<rows.length){
      const more=el('button','もっと見る');
      more.onclick=()=>{more.remove();draw(offset+30);}; body.append(more);
    }
  }
  draw(0);
  panel.append(heading,nav,body);
  if(town())panel.append(el('small','未学習の受信分は7日後に履歴へ。★と自分で登録した表現は残ります。'));
  overlay.append(panel);overlay.onclick=e=>{if(e.target===overlay)leave.click();};
  ENV.root.append(overlay);
}
ENV.batchUI={open:()=>openList(),runBatch};
