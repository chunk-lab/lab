const chapters=[
 ['買い物・外食','cafe fit back wrong hair',2,2,508,507,'#ff7538'],
 ['旅行・観光','way train bag hotel guide town',514,2,508,507,'#10b9f3'],
 ['人付き合い','meet again invite late|movie memory news think|gift cheer congrats advice|decline decide makeup leave',2,514,1020,507,'#f94f8f'],
 ['トラブル','sick lost phone noise',2,1027,508,507,'#a069fc'],
 ['仕事','call online favor dayoff mistake',514,1027,508,507,'#12d2ae']
].map(([name,ids,x,y,w,h,color])=>({name,pages:ids.split('|').map(s=>s.split(' ')),vb:[x,y,w,h].join(' '),color}))
const topics=['出会い・約束','雑談・話題','喜び・励まし・相談','言いにくいこと']
const arrow='<svg viewBox="0 0 36 42" width="100%" height="100%"><path d="M8 7Q8 2 13 5L31 18Q35 21 31 24L13 37Q8 40 8 35Z" fill="#ffe334" stroke="#20122a" stroke-width="4" stroke-linejoin="round"/></svg>'
const chip=(t)=>'<strong class="poptext" data-copy="'+t+'">'+t+'</strong>'
const back='<button class="gback" aria-label="戻る" data-back>‹</button>'
export function groupList(el,L,count,go,o,CSS,s,lib){
 const image=c=>'<svg aria-hidden="true" class="art" viewBox="'+c.vb+'" preserveAspectRatio="xMidYMid slice"><image width="1024" height="1536" href="'+lib.base+'groups.webp?v='+encodeURIComponent(lib.rev)+'"/></svg>' 
 const dict=Object.fromEntries(L.map(t=>[t.id,t]))
 function show(){
 const c=chapters[s.chapter],page=s.part||0
 const top=c?back+'<div class="gbanner turner"><button data-flip="-1" aria-label="前のページ">◀</button>'+chip(c.name)+'<button data-flip="1" aria-label="次のページ">▶</button></div>':back+'<div class="gbanner">'+chip(c?c.name:'場面をえらぼう')+'</div>'
 const index=()=>'<main class="all5">'+chapters.map((v,j)=>'<button class="group gr'+j+'" data-group="'+j+'" style="--hue:'+v.color+'"><i class="gslice">'+image(v)+'</i><span class="gname">'+chip(v.name)+'</span><span class="gnum">'+v.pages.flat().length+'<small>場面</small></span><span class="garr">'+arrow+'</span></button>').join('')+'</main>'
 const leaf=()=>'<div class="scenePage" style="--hue:'+c.color+'"><div class="widePic">'+image(c)+'</div>'+(c.pages.length===1?'':'<div class="topic"><button data-turn="-1" aria-label="前へ">'+arrow+'</button><span>'+topics[page]+'</span><button data-turn="1" aria-label="次へ">'+arrow+'</button></div><div class="gpips">'+topics.map((t,j)=>'<button aria-label="'+t+'" data-part="'+j+'" class="'+(j===page?'lit':'')+'"></button>').join('')+'</div>')+'<section class="stagegrid len'+c.pages[page].length+'">'+c.pages[page].map((id,j)=>{const x=dict[id];return '<button data-id="'+id+'"><b>'+String(page*4+j+1).padStart(2,'0')+'</b><span>'+(id==='late'?'待ち合わせに遅れた':x.title)+'</span><small>'+count(x)+'/'+x.n+'</small></button>'}).join('')+'</section></div>'
 el.innerHTML='<style>'+CSS+'</style><div class="groom">'+top+(c?leaf():index())+'</div>'
 const stage=el.querySelector('.groom')
 const panel=stage.querySelector('.scenePage')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 function move(k,local=false){
   if(local)s.part=(page+4+k)%4
   else {
    const pages=chapters.flatMap((c,j)=>c.pages.map((_,p)=>[j,p]))
    const here=pages.findIndex(([j,p])=>s.chapter===j&&page===p)
    ;[s.chapter,s.part]=pages[(here+k+pages.length)%pages.length]
   }
   o.sfx?.play('tap')
   show()
   if(!reduce)el.querySelector('.scenePage').animate([{transform:'translateX('+(k*42)+'%)',opacity:.32},{transform:'translateX(0)',opacity:1}],{duration:185,easing:'cubic-bezier(.22,.8,.2,1)'})
 }
 if(c){
   let start,block=false
   stage.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    block=false
    start={x:e.clientX,y:e.clientY,at:performance.now(),id:e.pointerId}
   }
   stage.onpointermove=e=>{
    if(!start||e.pointerId!==start.id)return
    const dx=e.clientX-start.x,dy=e.clientY-start.y
    if(!start.horizontal){
      if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){block=true;start=null;return}
      if(Math.abs(dx)<9||Math.abs(dx)<1.2*Math.abs(dy))return
      start.horizontal=true;block=true;stage.setPointerCapture(e.pointerId)
    }
    if(!reduce)panel.style.transform='translateX('+dx*.72+'px)'
   }
   stage.onpointercancel=()=>{start=null;panel.style.transform='';block=true}
   stage.onpointerup=e=>{
     if(!start||e.pointerId!==start.id)return
     const dx=e.clientX-start.x,dy=e.clientY-start.y,dt=performance.now()-start.at
     start=null
     const drift=panel.style.transform
     panel.style.transform=''
     if(Math.abs(dx)>Math.abs(dy)*1.2&&Math.abs(dx)>(dt<300?24:stage.clientWidth*.15)){
       block=true;e.preventDefault();move(dx<0?1:-1)
     }else if(drift&&!reduce)panel.animate([{transform:drift},{transform:'translateX(0)'}],{duration:125})
   }
   stage.addEventListener('click',e=>{if(block&&e.detail!==0){e.stopImmediatePropagation();e.preventDefault()}},true)
 }
 stage.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;o.sfx?.play('tap')
 if(d.id)return go(b)
 if(d.back!=null){if(!c)return o.exit();s.chapter=null;s.part=0}
 if(d.group!=null){s.chapter=Number(d.group);s.part=0}
 if(d.turn)return move(Number(d.turn),true)
 if(d.flip)return move(+d.flip)
 if(d.part!=null)s.part=Number(d.part)
 show()}
 }
 show()
}

const captions=['カフェで注文','服屋で試着','返品する','料理が違う！','美容院で相談']
const bold=(s)=>'<span class="ink" data-t="'+s+'">'+s+'</span>'
const talk='<svg class="chat" viewBox="0 0 40 40"><path d="M8 29Q2 25 2 17C2 -2 38 -2 38 17Q38 34 18 33L7 39Z" fill="white" stroke="#074736" stroke-width="2"/><path d="M11 18h.1M20 18h.1M29 18h.1" stroke="#095741" stroke-width="5" stroke-linecap="round"/></svg>'
export function practiceMenu(K,cover,memo,miss,esc){
 let i=['cafe','fit','back','wrong','hair'].indexOf(K.id)
 const pick=(a,s)=>'<button data-a="'+a+'">'+(memo.done[a]?'✓ ':'')+esc(s)+'</button>'
 const show=more=>cover('<div class="ready"><div class="intro"><div class="portrait"></div><button class="ret" aria-label="場面一覧へ" data-a="exit">‹</button><div class="caption">'+bold(i<0?esc(K.title):captions[i])+'</div></div><div class="pad">'+(more?'<button data-a="less">‹　練習にもどる</button>'+K.plan.filter(f=>f.frame).map(f=>pick(f.a,f.ja)).join(''):'<div class="goalpaper"><b>今回の目的</b>'+esc(miss.ja)+'</div><button class="action" data-a="talk">'+talk+K.enter+'</button><div class="divider">✦　練習する　✦</div><div class="duo">'+pick('p','おぼえる')+pick('r','声だけで返す')+'</div>'+pick('more','自分の言い回し　›'))+'<small>音声認識を使うと、声が Apple や Google などに送られることがあります。</small></div></div>',{more:()=>show(true),less:()=>show(false)})
 show(false)
}
export const menuStyle = lib => `
@font-face{font-family:TalkRound;src:url("${lib.base}m-plus-rounded-1c.woff2");font-weight:900;font-display:swap}
@font-face{font-family:TalkPop;src:url("${lib.base}dela-gothic-one.woff2");font-display:swap}
.ct .art{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}
.ct .ready{position:absolute;inset:0;overflow:hidden;isolation:isolate;container-type:size;font:900 16px/1.16 TalkRound,sans-serif;--brown:#562306;color:#fff;--sun:#ffd740;background:#864021;touch-action:none}
.ct .ready button{display:grid;place-items:center;color:inherit;font:inherit;background:none;position:relative;border:0;padding:0;cursor:pointer;touch-action:manipulation}
.ct .ready button:active{filter:brightness(.84)}
.ct .ready .ret{position:absolute;left:2.7%;top:1.7%;z-index:6;background:linear-gradient(#fff,#ffefd7);color:#50200c;font:1000 9cqw/.77 Arial;border:.65cqw solid #6d3619;border-radius:34%;width:10cqw;height:9cqw;box-shadow:0 2px 0 #49230e99;display:flex;align-items:center;justify-content:center;padding-bottom:1.4cqw}
.ct .ready .action{border:3px solid #fffacb;box-shadow:0 0 0 2px #d77910,0 0 0 4px #612b0a,0 6px 0 2px #642305,0 10px 10px #43170760,inset 0 3px 0 #fff9,inset 0 -5px 0 #93400a55;background:linear-gradient(#ffde43,#ffa304 48%,#ff8404 49%,#ffb000);font-size:min(8cqw,4.8cqh);border-radius:100px;-webkit-text-stroke:.18em #793507;paint-order:stroke fill;text-shadow:0 3px #632600;display:flex;align-items:center;justify-content:center;gap:10px}
.ct .caption{position:absolute;bottom:8%;left:0;right:0;text-align:center;transform:rotate(-6deg);font:normal 10.5cqw/1.12 TalkPop;letter-spacing:-.065em;pointer-events:none;filter:drop-shadow(0 4px 1px #502100bc)}
.ct .ink{position:relative;display:inline-block;color:#fffde9;-webkit-text-stroke:.21em #562206;paint-order:stroke fill;text-shadow:0 .08em #552107}
.ct .ink:before{content:attr(data-t);position:absolute;inset:0;z-index:-1;-webkit-text-stroke:.36em white;color:white;text-shadow:0 .09em white}
.ct .ready .action{background:linear-gradient(#88f87b,#2ece5e 46%,#02af4b 48%,#07cc54);-webkit-text-stroke:.17em #054825;text-shadow:0 3px #004820;font-size:min(7cqw,4.2cqh)}
.ct .chat{width:9cqw;filter:drop-shadow(0 2px #006c35)}
.ct .ready{display:flex;flex-direction:column;background:#ffc07d}.ct .intro{position:relative;min-height:32%;flex:1}.ct .intro .caption{font-size:8.4cqw;bottom:10%}
.ct .pad{padding:3cqh 5% 1.5cqh;display:grid;gap:1.5cqh;max-height:68%;overflow:auto;touch-action:pan-y;box-shadow:inset 0 4px #ffda83}
.ct .goalpaper{position:relative;background:#fff6de;padding:2.9cqh 6px 1.4cqh;border:3px solid #6a300f;box-shadow:inset 0 0 0 2px #e2b768,0 3px #662606;border-radius:18px;color:#57290a;font-size:4.8cqw}
.ct .goalpaper b{position:absolute;top:0;left:50%;transform:translate(-50%,-55%);background:#c9361f;color:white;padding:4px 20px;font-size:4cqw;white-space:nowrap;border-radius:8px;box-shadow:0 2px #722003}
.ct .pad button{background:linear-gradient(#fffcef,#ffe49c);color:#542307;border:2px solid #853900;border-radius:20px;box-shadow:0 3px #602505;font-size:4.4cqw;min-height:42px;padding:1cqh}
.ct .ready .action{width:93%;margin:1cqh auto .5cqh;min-height:8cqh;color:white}
.ct .duo{display:grid;grid-template-columns:1fr 1fr;gap:6px}.ct .divider{font-size:4.2cqw;text-shadow:0 2px #481c05;-webkit-text-stroke:3px #58270a;paint-order:stroke fill}
.ct .pad small{color:white;font:700 11px/1.3 system-ui;background:#57260cc9;text-align:left;padding:5px;border-radius:6px}
.ct .ready .ret{top:4%}
.ct .ready .ink{ -webkit-text-stroke:.24em #562206}
.ct .groom{position:absolute;inset:0;overflow:hidden;isolation:isolate;container-type:size;background:radial-gradient(#ffffff30 1px,transparent 1.6px) 0 0/5px 5px,linear-gradient(155deg,#2356c1,#120e45 49%,#244ca4);font:900 18px/1.12 TalkRound,sans-serif;color:#fff;touch-action:none}
.ct .groom button{position:relative;display:grid;place-items:center;border:none;padding:0;font:inherit;cursor:pointer;color:inherit;background:transparent;touch-action:manipulation}
.ct .groom button:active{filter:brightness(.82)}
.ct .groom .gback{position:absolute;top:1.5%;left:3%;width:10cqw;height:10cqw;min-height:38px;min-width:38px;background:#fff8e0;border:3px solid #160d35;border-radius:33%;color:#211334;box-shadow:inset 0 -4px #ebc28d,0 3px 0 #110d33;z-index:4;font:1000 10cqw/.82 Arial;padding-bottom:1cqw}
.ct .gbanner{position:absolute;left:17%;width:79%;height:8.7%;top:1.1%;display:grid;place-items:center;transform:rotate(-3deg) skew(-9deg);background:linear-gradient(160deg,#fff34a 0 67%,#ffd31e 67%);color:#181033;box-shadow:0 1cqw 0 #170d2c,inset 0 -3px #ffa703;border:3px solid #1c1136;z-index:2}
.ct .gbanner:after,.ct .gbanner:before{content:'✦';position:absolute;left:4%;font-size:5cqw;color:#ff7230;-webkit-text-stroke:2px #321632;paint-order:stroke fill}
.ct .gbanner:after{left:auto;right:4%}
.ct .poptext{display:inline-block;position:relative;font:normal 6.2cqw/1.24 TalkPop;letter-spacing:-.045em;white-space:nowrap;paint-order:stroke fill;-webkit-text-stroke:.22em #180e2c;text-shadow:0 .1em #180e2c}
.ct .gbanner .poptext{font-size:min(7.3cqw,4.5cqh);-webkit-text-stroke:.17em white;text-shadow:0 2px white}
.ct .all5{position:absolute;inset:11.5% 2.2% max(1.9%,env(safe-area-inset-bottom));display:grid;gap:1.1cqh 1.8cqw;grid-template-columns:1fr 1fr;grid-template-rows:repeat(3,minmax(0,1fr));transform:rotate(-1.4deg)}
.ct .all5 .group{isolation:isolate;box-shadow:0 0 0 2px #100e29,0 4px 0 #100b29;border:3px solid #fff;border-radius:3cqw;background:#17152d;transform:skew(-2deg);transition:scale .15s}
.ct .all5 .group:active{scale:.966}
.ct .gslice{position:absolute;inset:2px;border-radius:2cqw;overflow:hidden}
.ct .gslice .art{transform:skew(2deg) scale(1.045)}
.ct .gslice:after{content:'';position:absolute;inset:0;background:linear-gradient(transparent 65%,#1806267c)}
.ct .gr2{grid-column:span 2}
.ct .group .gname{position:absolute;z-index:1;bottom:4%;left:3%;transform:rotate(-3deg) skew(-4deg);filter:drop-shadow(0 2px 0 #1d1328);display:block}
.ct .gname:before{content:'';position:absolute;bottom:0;left:-6%;right:-6%;height:54%;background:var(--hue);transform:skew(-16deg);z-index:-1;box-shadow:inset 0 -2px #ffffff6b}
.ct .gname .poptext:before{position:absolute;inset:0;content:attr(data-copy);-webkit-text-stroke:.35em white;z-index:-1}
.ct .gname .poptext{font-size:6.7cqw}
.ct .gr0 .poptext{font-size:5.52cqw}
.ct .gr2 .poptext{font-size:8cqw}
.ct .garr{position:absolute;bottom:3%;right:0;width:6.4cqw;height:7cqw;filter:drop-shadow(0 1px 0 white)}
.ct .gnum{position:absolute;left:-.7cqw;top:2%;padding:.6cqw 2cqw 1cqw;background:#231538;color:#fffbed;border-radius:0 1cqw 1cqw 0;transform:skew(-5deg);box-shadow:0 3px var(--hue);font:italic 950 4.5cqw/1 system-ui}
.ct .gnum small{font:900 3cqw TalkRound;margin-left:2px}
.ct .gr2 .garr{width:8cqw;height:8cqw;right:1%}
.ct .scenePage{position:absolute;inset:10.4% 0 max(1.8%,env(safe-area-inset-bottom));display:flex;flex-direction:column}
.ct .widePic{position:relative;flex:1;overflow:hidden;border-block:3px solid white;box-shadow:0 3px #161033;transform:skewY(-2deg);min-height:0}
.ct .widePic .art{transform:skewY(2deg) scale(1.09)}
.ct .topic{display:flex;align-items:center;justify-content:space-between;position:relative;margin:-4cqh 6% 0;min-height:8cqh;transform:rotate(-2deg);font-size:6.6cqw;background:linear-gradient(#ff6495,#f61d6e);border:3px solid #20122d;box-shadow:0 3px 0 #151234,inset 0 0 0 2px white;border-radius:2cqw;text-shadow:0 2px #871540}
.ct .topic button{width:11cqw;height:10cqw}.ct .topic button:first-child{transform:scaleX(-1)}
.ct .gpips{display:flex;justify-content:center;margin:1.6cqh 0 0}
.ct .gpips button{width:8cqw;height:5cqw}.ct .gpips button:after{content:'';width:3cqw;height:3cqw;border-radius:50%;background:white;box-shadow:0 2px #0d0623}
.ct .gpips button.lit:after{background:#ffdc26;width:5cqw;border-radius:20px}
.ct .stagegrid{display:grid;margin:1.3cqh 4.6% 0;gap:1.25cqh}
.ct .groom .stagegrid button{display:flex;align-items:center;text-align:left;background:linear-gradient(103deg,var(--hue) 14%,#fffcf1 14.3%,#fff9eb);height:9.1cqh;color:#211039;border:2px solid #29103a;box-shadow:inset 0 0 0 2px white,inset 0 -5px #ebd8ba,0 3px #140923;transform:skew(-4deg);border-radius:3cqw;font-size:4.55cqw}
.ct .stagegrid b{font:italic 1000 5.2cqw system-ui;width:15%;text-align:center;color:white;text-shadow:0 2px #281042}
.ct .stagegrid span{margin:0 2%;flex:1;transform:skew(4deg)}
.ct .stagegrid small{font:900 3.9cqw system-ui;margin-right:3%;color:#594065}
.ct .ready .caption{font-size:6.8cqw}
.ct .ready .intro{overflow:hidden}
.ct .gr0 .gnum,.ct .gr1 .gnum,.ct .gr3 .gnum{left:auto;right:-.6cqw;border-radius:1cqw 0 0 1cqw}
.ct .gr1 .gnum{top:1%}
.ct .gnum{font-size:4.1cqw;padding:0.65cqw 1.7cqw}
.ct .gnum small{font-size:2.95cqw}
.ct .groom .len6 button{height:max(44px,7.55cqh)}
.ct .scenePage:has(.len6) .widePic .art{transform:skewY(2deg) scale(1.047)}
.ct .scenePage:has(.len5) .widePic .art{transform:skewY(2deg) scale(1.06)}
@media(max-aspect-ratio:9/17){.ct .gr1 .gnum{top:0}}
.ct .scenePage:has(.len6) .widePic .art{height:135%;top:-8%;transform:skewY(2deg) scale(1.045)}
@media(max-aspect-ratio:100/192){.ct .scenePage:has(.len6) .widePic .art{height:121%;top:-9%}}
.ct .groom .turner{display:flex;justify-content:space-between;align-items:center}
.ct .turner:before,.ct .turner:after{display:none}
.ct .groom .turner button{height:100%;width:15%;min-height:42px;font-size:5.4cqw;color:#251640}
.ct .groom .turner .poptext{font-size:min(6.9cqw,4.2cqh)}
.ct .groom,.ct .groom *{touch-action:none!important;-webkit-touch-callout:none;user-select:none;-webkit-user-select:none}
.ct .groom svg{pointer-events:none}
.ct .ready .intro{display:flex;flex-direction:column;isolation:isolate}
.ct .ready .caption{position:relative;bottom:auto;transform:none;padding:.24em 2% .55em;font-size:min(6.3cqw,4cqh);line-height:1.32;background:linear-gradient(transparent,#79371855)}
.ct .ready .pad{grid-auto-rows:max-content;overscroll-behavior:contain}
.ct .ready .intro .bgi{z-index:-1}
.ct .ready .portrait{flex:1;position:relative;min-height:0}
.ct .ready .ret{max-width:12%;max-height:26%}
.ct .ready .goalpaper{line-height:1.28}
.ct .groom button[data-id] span{overflow-wrap:anywhere}
`;
