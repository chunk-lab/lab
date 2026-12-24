// The native index is 36 KB. The existing dictionary fetches just the requested initial.
export function labExamples(api,root){
  const modal=document.createElement('dialog');
  modal.className='lab-examples';
  modal.innerHTML='<div class="lab-sheet"><div class="lab-head"><strong>例文を選ぶ</strong><button type="button" class="lab-dismiss">閉じる</button></div><input type="search" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="英単語で検索" placeholder="英単語で検索"><div class="lab-found" aria-live="polite"></div><div class="lab-grid"></div></div>';
  root.appendChild(modal);
  const close=modal.querySelector('button'),input=modal.querySelector('input'),status=modal.querySelector('.lab-found'),list=modal.querySelector('.lab-grid');
  let heads=[],pending=false,request=0;
  const picks=['kick','park','give','to','book','read','want','if','by','and','get','they'];
  function exit(){request++;if(modal.open)modal.close();modal.remove()}
  close.onclick=exit;modal.oncancel=exit;
  modal.onclick=ev=>{if(ev.target===modal)exit()};
  modal.showModal();status.textContent='読み込み中…';
  async function select(word){
    if(pending||!word)return;
    const mark=++request;
    pending=true;status.textContent=word+' …';
    try{
      const row=await api.entry(word);
      if(mark!==request||!modal.open||!modal.isConnected)return;
      if(!row)throw Error('Unknown entry');
      api.useEntry(word,row);exit();
    }catch(err){if(mark===request)status.textContent='もう一度選んでください'}
    finally{pending=false}
  }
  function search(){
    const str=input.value.trim().toLowerCase();
    let found=str?heads.filter(w=>w.startsWith(str)).concat(heads.filter(w=>!w.startsWith(str)&&w.includes(str))):heads;
    if(str&&found.includes(str))found=[str,...found.filter(w=>w!==str)];
    status.textContent=(str?'検索結果　':'全 ')+found.length.toLocaleString('ja-JP')+' 件';
    list.replaceChildren();list.scrollTop=0;
    let n=0;
    function fill(){
      const end=Math.min(n+90,found.length);
      while(n<end){
        const word=found[n++],b=document.createElement('button');b.type='button';b.textContent=word;
        if(!str&&picks.includes(word))b.className='lab-sample';
        b.onclick=()=>select(word);list.append(b);
      }
    }
    fill();list.onscroll=()=>{if(list.scrollTop+list.clientHeight>=list.scrollHeight-130)fill()};
    input.onkeydown=ev=>{if(ev.key==='Enter'&&!ev.isComposing&&str&&found[0]){ev.preventDefault();select(found[0])}};
  }
  api.index().then(rows=>{
    const dict=rows.flat();
    heads=[...picks.filter(w=>dict.includes(w)),...dict.filter(w=>!picks.includes(w)).sort()];
    input.oninput=search;search();
  }).catch(()=>status.textContent='例文一覧を読み込めませんでした');
}
