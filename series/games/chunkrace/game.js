// The solo package reads exactly the same renderer, rules and content as the TV in town.
export default {
 id:'chunkrace',name:'チャンクレース',right:'game:chunkrace',
 async mount(el,ctx){
  await ctx.loadScript(ctx.base+'race.js');
  if(!el.isConnected)return;
  const base=ctx.base,core=ctx.core,btn=document.querySelector('button[aria-label="勉強ノート"]');
  const prev=btn?.style.display;
  const datum=p=>({kind:p.word?'word':'sentence',en:p.word||/[.?!]$/.test(p.phrase)?p.phrase:p.phrase+'!',ja:p.ja,src:'チャンクレース'});
  const instance=window.ChunkRace3D.mount(el,{
   base,rev:window.__APP__?.build,read:()=>ctx.store.get('progress-v1'),write:v=>ctx.store.set('progress-v1',v),
   sound:ctx.sound,speech:ctx.speech,
   learn:p=>core.daylog?.addWord(datum(p)),note:p=>core.notebook.add({...datum(p),kind:p.word?'word':'short'}),
   start:d=>ctx.report('raceStart',d),finish:d=>ctx.report('done',{play:'gamebox.en',game:'race',min:Math.round(d.seconds/6)/10,...d}),
   screen:k=>{if(btn)btn.style.display=k==='menu'?prev:'none';}
  });
  return {unmount(){if(btn)btn.style.display=prev;instance.unmount();}};
 }
};

