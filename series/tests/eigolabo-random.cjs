// Optional short-route benchmark. An unfinished attempt only means this
// driver did not find a path. A dictionary query counts as one operation.
module.exports=async function trace(page,cases){
const tap=s=>page.locator(s).tap();
const results=[];
for(const [sentence,lemma,past,syntax] of cases){
 const stats=await page.evaluate(async ([sentence,lemma,past,syntax])=>{
   let count=0,stage='subject';
   const all=s=>[...document.querySelectorAll(s)].filter(b=>(b.getClientRects().length||b.closest('.scene-choices[hidden]')&&b.matches('.follow-next,.story-adjust,[data-suggest]'))&&!b.disabled);
   const find=s=>all(s)[0];
   const click=b=>{if(!b)throw Error(stage);if(b.closest('.scene-choices[hidden]')){
     const star=find('.scene-star');if(!star)throw Error(stage);star.click();count++;
   }
   if(!b.getClientRects().length)throw Error(stage);
   count++;b.click()};
   const input=(b,x)=>{if(!b)throw Error(stage);b.value=x;b.dispatchEvent(new Event('input',{bubbles:true}));count++};
   const line=()=>all('.pic-line .pic-word:not(.blank)>b').map(b=>b.innerText).join(' ').replace(/\s+([.?!])/g,'$1').trim();
   const hit=word=>all('.pic-clauses button:not(.degree-title),.story-rail button').find(b=>b.querySelector('b')?.textContent.toLowerCase()===word.toLowerCase());
   const choose=x=>{if(!hit(x))input(find('.pic-clauses input'),x);click(hit(x))};
   const lookup=x=>{x=x.toLowerCase();click(find('.quick-lookup'));input(find('#slot .pic-type'),x);if(!all('.pic-tile').some(b=>b.dataset.pick?.toLowerCase()===x)&&/^(the|an?) /.test(x)){x=x.replace(/^(the|an?) /,'');input(find('#slot .pic-type'),x)}click(all('.pic-tile').find(b=>b.dataset.pick?.toLowerCase()===x.toLowerCase())||all('.pic-tile').find(b=>b.textContent.startsWith(x+' ')))};
   const [subject,verb,...rest]=sentence.slice(0,-1).split(' ');const key=subject.toLowerCase();
   const particle=syntax[0]?.[1]==='compound:prt'?rest.shift():'';
   const target=rest.join(' ');
   const tags=particle?syntax.slice(1):syntax;
   const split=tags.findIndex(([pos,rel],i)=>i>0&&(pos==='ADP'&&rel==='case'||rel==='advmod'||rel==='obl:tmod'));
   const go=x=>click(find('[data-orb="'+x+'"]'));
   try{
     if(!find('[data-orb=i]')){find('.eg-restart')?.click();await new Promise(r=>setTimeout(r,22))}
     if(!['it','i'].includes(key))go('people');go(key);
     stage='verb';
     if(lemma==='be'){
       go('be');stage='state';
       const time=tags.findIndex((t,i)=>i&&t[1]==='obl:tmod');
       const limit=time>0?time-(tags[time-1][0]==='DET'?1:0):rest.length;
       const state=rest.slice(0,limit).join(' ');
       const adv=/^(very|really|quite|too|so|simply|a little) /.exec(state);
       if(adv){
         click(find('.quick-lookup'));input(find('#slot .pic-type'),state);
         const exact=all('.pic-tile').find(b=>b.dataset.pick===state);
         if(exact)click(exact);
         else{
           const adj=state.slice(adv[0].length);input(find('#slot .pic-type'),adj);
           click(all('.pic-tile').find(b=>b.dataset.pick===adj));
           click(find('.follow-next'));click(find('.story-rail [data-follow=intens]'));
           click(all('.follow-rows button').find(b=>b.firstChild?.textContent===adv[1]));
         }
       }else lookup(state);
       if(limit<rest.length){
         stage='time';click(find('.follow-next'));click(find('.story-rail [data-follow=time]'));lookup(rest.slice(limit).join(' '));
       }
     }
     else{
       if(lemma==='have'&&!particle)go('have');else{go('do');lookup([lemma,particle].filter(Boolean).join(' '))}
       stage='complement';
       const alt=x=>find('[data-suggest="'+x+'"]');
       const pp=all('[data-suggest]').find(b=>target.startsWith(b.textContent.split(' ')[0]+' '));
       const inf=rest.indexOf('to');
       if(!target){}
       else if((find('.pic-clauses')||alt('clause'))&&tags[0]?.[1]==='nsubj'){
         stage='clause';
         if(!find('.pic-clauses'))click(alt('clause'));
         if(find('[data-toggle-that]'))click(find('[data-toggle-that]'));
         choose(rest[0]);choose(rest[1]);if(rest.length>2)choose(rest.slice(2).join(' '));
       }
       else if(tags[0]?.[0]==='ADJ'&&(!rest[1]||split===1)){
         stage='property';
         if(alt('link-state'))click(alt('link-state'));
         lookup(rest[0]);
         if(rest[1]){stage='modifier';click(all('[data-suggest]').find(b=>b.textContent.startsWith(rest[1]+' ')));choose(rest.slice(2).join(' '))}
       }
       else if(tags[0]?.[1]==='iobj'){
         stage='recipient';lookup(rest[0]);stage='quantity';lookup(rest.slice(1).join(' '));
       }
       else if(split>0&&tags.slice(0,split).some(x=>x[1]==='obj')&&inf<0){
         stage='object';if(alt('object'))click(alt('object'));lookup(rest.slice(0,split).join(' '));
         stage='modifier';
         const next=all('[data-suggest]').find(b=>b.textContent.startsWith(rest[split]+' '));
         if(next){click(next);choose(rest.slice(split+1).join(' '))}
         else{click(find('.follow-next'));click(find('.story-rail [data-follow=place]'));lookup(rest.slice(split).join(' '))}

       }
       else if(inf===0&&alt('vc-to')){click(alt('vc-to'));choose(rest[1]);if(rest[2])choose(rest.slice(2).join(' '))}
       else if(pp){click(pp);choose(rest.slice(1).join(' '))}
       else if(/^(in|at|for|to|on|of|like|with|by|from|through|under|around|before|after) /.test(target)){
         click(find('.follow-next'));click(find('.story-rail [data-follow=prep]'));choose(rest[0]);choose(rest.slice(1).join(' '));
       }
       else if(find('.pic-clauses')&&!alt('object')){
         choose(rest[0]);choose(rest[1]);if(rest[2])choose(rest.slice(2).join(' '));
       }else{
         if(alt('object'))click(alt('object'));
         stage='object';
         lookup(inf>0?rest.slice(0,inf).join(' '):target);
         if(inf>0&&alt('noun-to')){click(alt('noun-to'));choose(rest[inf+1]);if(rest[inf+2])choose(rest.slice(inf+2).join(' '))}
       }
       if(hit('このまま'))choose('このまま');
     }
     if(past){stage='past';click(find('.story-adjust'))}
     stage='different';
   }catch(e){if(e.message!==stage)throw e}
   const built=line();const done=!!find('.pic-finish')&&built===sentence;
   const status=done?'exact':stage;
   return {sentence,built,count,status};
 },[sentence,lemma,past,syntax]);
 if(past&&stats.status==='different'&&await page.locator('#slot [data-t=past]:visible').count()){await tap('#slot [data-t=past]');stats.count++;stats.built=await page.locator('.pic-line .pic-word:not(.blank)>b').allInnerTexts().then(x=>x.join(' '));if(stats.built===sentence&&await page.locator('.pic-finish:visible').count())stats.status='exact'}
 await page.evaluate(()=>document.querySelector('.eg-restart')?.click());
 results.push(stats);
}
return results;
};
