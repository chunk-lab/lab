// node build.mjs town eigonou && node tests/eigolabo-navigation.cjs
// Playwright + Chromium. CHROMIUM_PATH may point to a local executable.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
// Exercise real touch sequences rather than synthesising a button click.
async function checkContacts(page,app){
 const touch=await page.context().newCDPSession(page);
 const reset=()=>page.locator('.eg-restart').tap();
 const cue=page.locator('.role-flight');
 const wait=ms=>page.waitForTimeout(ms);
 const role=async re=>{
   await cue.waitFor({state:'visible'});
   assert.match(await cue.innerText(),re);
 };
 await role(/だれ/);
 await page.evaluate(()=>{
   window.crossed=[];
   document.addEventListener('click',e=>{
     if(e.isTrusted&&e.detail&&e.target.closest('[data-orb]'))crossed.push(e.target.closest('[data-orb]').dataset.orb);
   },true);
 });
 const center=async key=>{
   const r=await page.locator('[data-orb="'+key+'"]').boundingBox();
   return {x:r.x+r.width/2,y:r.y+r.height/2};
 };
 const send=(type,p)=>touch.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:p?[p]:[]});
 for(const duration of [200,500,1000,2000]){
   const p=await center('i');
   await send('Start',p);
   await wait(90);await role(/だれ/);
   await send('Move',{x:p.x+3,y:p.y-2});
   await wait(duration-90);
   assert.equal(await page.locator('[data-orb=be]:visible').count(),0);
   await send('End');await wait(320);
   await role(/どうする/);
   assert.equal(await cue.evaluate(el=>getComputedStyle(el).opacity),'1');
   await reset();
 }
 const p=await center('i');
 await send('Start',p);await wait(160);await send('Cancel');await wait(50);
 assert.equal(await page.locator('[data-orb=i]:visible').count(),1);
 // Two genuine presses at identical coordinates, no debounce interval.
 for(let n=0;n<2;n++){
   await send('Start',p);await wait(76);await send('End');
 }
 await role(/どんな/);
 assert.match(await page.locator('.pic-line').innerText(),/am/);
 await reset();
 for(const long of [false,true]){
   await send('Start',p);await wait(110);
   const you=await center('you');
   if(long){
     for(const f of [.3,.55,.8,1]){
       await send('Move',{x:p.x,y:p.y+(you.y-p.y)*f});await wait(66);
     }
     await wait(380);
   }else await send('Move',{x:p.x,y:p.y-42});
   await send('End');await wait(230);
   await role(/どうする/);
   assert.match(await page.locator('.pic-line').innerText(),/You/i);
   await reset();
 }
 // Move deliberately through You and back onto be in one stroke.
 await send('Start',p);await wait(100);
 const up=await center('you');
 await send('Move',up);await wait(180);
 await role(/どうする/);
 const be=await center('be');
 await send('Move',be);await wait(100);await send('End');await wait(230);
 await role(/どんな/);
 assert.match(await page.locator('.pic-line').innerText(),/are/);
 await reset();
 assert.deepEqual(await page.evaluate(()=>crossed),[]);
 // A slow host must not use up the initial prompt behind its loading layer.
 await page.evaluate(()=>{
   const cover=document.createElement('div');
   cover.className='md-preload';cover.id='test-loader';
   cover.style.cssText='position:fixed;inset:0;background:white;z-index:99999';
   document.body.append(cover);
   document.querySelector('.eg-restart').click();
 });
 await wait(2250);assert.equal(await cue.count(),0);
 await page.evaluate(()=>document.querySelector('#test-loader').remove());
 await role(/だれ/);await wait(600);
 assert.equal(await cue.evaluate(el=>getComputedStyle(el).opacity),'1');
 console.log('contacts OK',app);
}
async function check(browser,app,width){
 const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width,height:width===320?660:760}});
 page.setDefaultTimeout(4500);
 const dist=path.resolve(__dirname,'../dist',app);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{
   const u=new URL(r.request().url());
   if(u.host!=='lab.local')return r.abort();
   const file=path.join(dist,u.pathname.endsWith('/')?u.pathname+'index.html':u.pathname);
   if(!file.startsWith(dist+path.sep)||!fs.existsSync(file))return r.abort();
   if(u.pathname!=='/app.js')return r.fulfill({path:file});
   // Expose only the host's normal game launcher in this test page.
   const body=fs.readFileSync(file,'utf8').replace('core.openGame = (g, o) => {','window.launchLab=()=>core.openGame("eigonou"); core.openGame = (g, o) => {');
   return r.fulfill({contentType:'application/javascript',body});
 });
 await page.addInitScript(()=>{
   localStorage.setItem('cs:core:tut:eigonou','1');
   localStorage.setItem('eigo.build.visual.1','classic');
 });
 await page.goto('http://lab.local/?intro=0',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>!!window.launchLab,null,{timeout:30000});
 if(app==='town')await page.evaluate(()=>window.launchLab());
 const tap=async s=>{
   const button=page.locator(s);
   if(await page.locator('.scene-choices[hidden]').locator(s).count()&&!await button.isVisible())
     await page.locator('.scene-star').tap();
   await button.tap();
 };
 let order;
 async function menu(key){
   await tap('.eg-more');
   const keys=await page.locator('dialog.eg-menu [data-action]').evaluateAll(bs=>bs.map(b=>b.dataset.action));
   if(order)assert.deepEqual(keys,order);else order=keys;
   await tap('dialog.eg-menu [data-action="'+key+'"]');
 }
 async function draft(pattern){
   await page.waitForSelector('#app[data-editor=picture] #slot.picture-mode .pic-line');
   assert.match(await page.locator('#slot .pic-line').innerText(),pattern);
   assert.equal(await page.locator('.eg-more').count(),1);
   assert.equal(await page.locator('.eg-recover,.slact:visible').count(),0);
 }
 // Cold start, before any route or reset, even with a legacy preference.
 await page.waitForSelector('[data-orb=i]',{timeout:30000});
 if(app==='town')await page.waitForSelector('.md-preload',{state:'hidden',timeout:60000});
 await draft(/だれ/);
 assert.equal(await page.locator('.pic-footer:visible,.picture-player:visible,.next-options:visible').count(),0);
 if(process.env.EIGOLAB_GUM){
   if(width===360){
     const data=require('node:child_process').execFileSync('python3',[path.join(__dirname,'eigolabo-sample.py'),process.env.EIGOLAB_GUM]);
     const results=await require('./eigolabo-random.cjs')(page,JSON.parse(data));
     console.log(JSON.stringify({app,results}));
     assert.deepEqual(errors,[]);
   }
   await page.close();
   return;
 }
 if(width===360)await checkContacts(page,app);
 const orb=k=>tap('[data-orb="'+k+'"]');
 const pick=async word=>{
   const target=page.getByText(word,{exact:true}).filter({visible:true}).first();
   const input=page.locator('.pic-clauses input:visible');
   if(!await target.count()&&await input.count())await input.fill(word);
   await target.tap();
 };
 const lookup=async word=>{
   await tap('.quick-lookup');await page.locator('#slot input:visible').last().fill(word);await pick(word);
 };
 const suggest=key=>tap('[data-suggest="'+key+'"]');
 if(width===320){
   await tap('.scene-star');await tap('.scene-choices .pic-browse');
   assert.equal(await page.locator('#app>.nav:visible').count(),0);
   assert.equal(await page.locator('.pic-tabs,.page-arrow').count(),0);
   await tap('.picture-ring .ring-center');await page.waitForSelector('[data-orb=i]');
   await menu('settings');await tap('[data-k=assembly][data-v=slow]');
   await menu('make');await orb('i');await page.waitForSelector('.role-flight');
   // Test the visible question, including time spent reading it.
   const stillReading=async()=>{
     const cue=page.locator('.role-flight');
     assert.equal(await cue.innerText().then(s=>s.includes('どうする')),true);
     assert.equal(await cue.evaluate(el=>getComputedStyle(el).opacity),'1');
   };
   await page.waitForTimeout(2250);await stillReading();
   await tap('.role-skip');assert.equal(await page.locator('.role-flight').count(),0);
   await orb('be');await orb('happy');await suggest('adj-to');
   await page.waitForSelector('.pending-role[data-role=V]');await lookup('help');
   await page.waitForSelector('.pending-role[data-role=O]');await lookup('you');
   await menu('settings');await tap('[data-k=assembly][data-v=off]');
   await menu('make');await tap('.eg-restart');await orb('i');
   assert.equal(await page.locator('.role-flight').count(),0);
   await tap('.orb-undo');await draft(/だれ/);
   await menu('settings');await tap('[data-k=assembly][data-v=normal]');await menu('make');
   await orb('i');await stillReading();
   await page.waitForTimeout(1050);
   assert.match(await page.locator('.role-flight').innerText(),/どうする/);
   await orb('be');assert.match(await page.locator('.role-flight').innerText(),/どんな/);
   await tap('.eg-restart');
 }
 const adjective=async (subject,w)=>{await orb(subject);await orb('be');await lookup(w)};
 const verb=async w=>{await orb('i');await orb('do');await lookup(w)};
 // Exercise each continuation through the visible picker. Looking only at
 // generated tokens misses options which are behind an object wheel.
 const more=async key=>{await tap('.follow-next');await tap('.story-rail [data-follow="'+key+'"]')};
 const line=async expected=>{
   assert.equal((await page.locator('.pic-line b').allInnerTexts()).join(' '),expected);
   await page.waitForSelector('.pic-finish:visible');
   await tap('.eg-restart');
 };
 // Use actual touch events: move between two tiles, cancel outside, repeat.
 const touch=await page.context().newCDPSession(page);
 const finger=async (type,selector,dx=0,dy=0)=>{
   const box=selector&&await page.locator(selector).boundingBox();
   await touch.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:box?[{x:box.x+box.width/2+dx,y:box.y+box.height/2+dy}]:[]});
   if(type==='Move')await page.waitForTimeout(110);if(type==='End')await page.waitForTimeout(400);
 };
 const flick=async (x,y)=>{
   await finger('Start','.quick-lookup');await finger('Move','.quick-lookup',x,y);await finger('End');
 };
 const swipeAcross=async (selector,sign=-1)=>{
   const r=await page.locator(selector).boundingBox();
   const p=f=>({x:r.x+r.width*(.5+sign*f),y:r.y+Math.min(r.height/3,80)});
   await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[p(-.33)]});
   for(const f of [-.16,.06,.30]){
     await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[p(f)]});
     await page.waitForTimeout(25);
   }
   await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   await page.waitForTimeout(220);
 };
 await orb('i');
 for(const zone of ['.orb-head .orb-callout','.orb-chest .orb-callout']){
   await tap(zone);
   await page.waitForSelector(zone.includes('head')?'.mw-board:not(.mw-frames)':'.mw-board.mw-frames');
   await page.keyboard.press('Escape');
 }
 await tap('.quick-lookup');
 const counts=()=>page.innerText('.lex-pages');
 const first=await counts();await swipeAcross('.lex-grid');
 assert.notEqual(await counts(),first);await swipeAcross('.lex-stage',1);
 assert.equal(await counts(),first);await tap('.lex-stage button:last-of-type');
 assert.notEqual(await counts(),first);await swipeAcross('.lex-grid',1);
 assert.equal(await counts(),first);
 await tap('.quick-lookup');await draft(/どうする/);
 await orb('be');await orb('happy');await suggest('adj-to');
 const list='.pic-clauses';
 const current=()=>page.innerText(list+' .page-pair span');
 const label=await current();
 await swipeAcross(list);assert.notEqual(await current(),label);
 await swipeAcross(list,1);assert.equal(await current(),label);
 await pick('help');await pick('you');await line('I am happy to help you.');
 await tap('.mw-frame');await tap('[data-modal-choice=want]');
 assert.equal(await page.locator('[data-orb=it]').isDisabled(),true);
 await orb('i');await orb('do');await lookup('play');await orb('soccer');
 await draft(/want/i);await tap('.eg-restart');
 console.log('paging OK',app,width);
 const tile=w=>'.lex [data-pick="'+w+'"]';
 await flick(0,-66);await tap('.lex-tools button:first-child');
 await page.waitForSelector('.lex-grid .pic-tile');
 await tap('.quick-lookup');await orb('i');
 await flick(-88,0);await tap('.alphabet button:first-child');
 assert.equal(await page.inputValue('.lex input'),'a');
 await tap('.quick-lookup');await tap('.quick-lookup');
 await finger('Start',tile('walk'));await finger('Move',tile('run'));
 await page.waitForSelector('.lex-image svg');
 assert.match(await page.innerText('.lex-stage'),/run/);
 await finger('Move','.lex-stage');await finger('End');
 assert.equal(await page.locator('.lex[open]').count(),1);
 await finger('Start',tile('run'));await finger('Move',tile('kick'));await finger('End');
 await draft(/kick/);await tap('.eg-restart');
 await orb('i');await tap('.quick-lookup');await page.fill('.lex input','走る');await tap(tile('run'));await line('I run.');
 await orb('i');await lookup('watch');await lookup('TV');await line('I watch TV.');
 await orb('i');await orb('be');await lookup('happy');await suggest('adj-to');await lookup('help');await lookup('you');await line('I am happy to help you.');
 await orb('i');await lookup('walk');await suggest('first-prep');await lookup('school');await line('I walk to school.');
 await orb('i');await flick(-68,-68);await page.fill('.lex input','want to');await tap(tile('want to'));await lookup('play');await orb('soccer');await line('I want to play soccer.');
 await tap('.quick-lookup');await page.selectOption('.lex select','*');await page.fill('.lex input','run');
 await page.waitForSelector(tile('run'));await tap('.quick-lookup');await draft(/だれ/);
 await orb("i");await lookup("go");await tap(".quick-lookup");await page.selectOption(".lex select","A");await page.fill(".lex input","to");await page.waitForSelector(".lex-stage svg");await tap(tile("to"));await lookup("school");await line("I go to school.");
 console.log('dictionary OK',app,width);
 // Same spelling, three different attachments. Use the picture itself.
 await finger('Start','[data-orb=it]');await finger('Move','[data-orb=that]');await finger('End');
 await orb('be');await lookup('good');await line('That is good.');
 await verb('like');await orb('that');await line('I like that.');
 await verb('like');await orb('dog');await orb('go-rel');await pick('runs');await line('I like the dog that runs.');
 for(const [w,dir] of [['assume',2],['remember',2],['see',2],['important',2]]){
   if(w==='important')await adjective('it',w);else await verb(w);
   const link='[data-orb=go-clause].that-link';
   assert.equal(await page.locator(link).getAttribute('data-direction'),String(dir));
   assert.equal(await page.locator('[data-orb=that]').count(),0);
   assert.equal(await page.locator(link+' canvas').count(),1);
   if(w==='remember'){
     await finger('Start','[data-orb=object]');await finger('Move',link);await finger('End');
   }else await tap(link);
   await pick('you');await pick('play');await pick('soccer');
   await line((w==='important'?'It is important':'I '+w)+' that you play soccer.');
 }
 await adjective('it','important');await suggest('clause');await pick('you');await pick('study');await pick('English');await line('It is important that you study English.');
 await adjective('it','possible');await suggest('clause');await pick('they');await pick('play');await pick('soccer');await line('It is possible that they play soccer.');
 await adjective('it','kind');await suggest('first-prep');await pick('you');await suggest('adj-to');await pick('help');await pick('me');await line('It is kind of you to help me.');
 await verb('avoid');await suggest('vc-ing');await pick('running');await line('I avoid running.');
 await verb('assume');await suggest('clause');await pick('you');await pick('play');await pick('soccer');await line('I assume that you play soccer.');
 await verb('have');await lookup('chance');await suggest('noun-to');await pick('buy');await pick('it');await line('I have a chance to buy it.');
 await verb('run');await more('manner');await pick('fast');await suggest('mdeg-more');await pick('you');await line('I run faster than you.');
 await verb('walk');await suggest('first-prep');await pick('school');await suggest('purpose');await pick('study');await pick('English');await line('I walk to school to study English.');
 await verb('pretend');await suggest('vc-to');await pick('sleep');await line('I pretend to sleep.');
 await adjective('i','interested');await suggest('first-prep');await pick('…ing');await pick('playing');await pick('soccer');await line('I am interested in playing soccer.');
 await verb('know');await suggest('wh-how');await pick('play');await pick('soccer');
 await line('I know how to play soccer.');
 await verb('decide');await more('wh-what');await pick('eat');
 await line('I decide what to eat.');
 await verb('get');await suggest('object');await lookup('it');await line('I get it.');
 // One route per construction, including changes of sense and scope.
 await orb('it');await orb('do');await lookup('seem');await lookup('fair');await line('It seems fair.');
 await verb('get');await suggest('link-state');await lookup('tired');await line('I get tired.');
 await adjective('i','very tired');await line('I am very tired.');
 await verb('feel');await lookup('worried');await line('I feel worried.');
 await verb('feel');await lookup('a breeze');await line('I feel a breeze.');
 await verb('feel');await lookup('happy');await line('I feel happy.');
 await verb('hang up');await lookup('the phone');await line('I hang up the phone.');
 await verb('pull out');await lookup('a paper tissue');await line('I pull out a paper tissue.');
 await verb('have');await lookup('a big red ball');await line('I have a big red ball.');
 await verb('have');await lookup('no idea');await line('I have no idea.');
 await verb('give');await lookup('him');await lookup('a little water');await line('I give him a little water.');
 await verb('assume');await suggest('clause');await tap('[data-toggle-that]');await pick('you');await pick('play');await pick('soccer');await line('I assume you play soccer.');
 await verb('learn');await more('wh-where');await pick('go');await line('I learn where to go.');
 console.log('continuations OK',app,width);
 // Actually reopen the same trigger after focus returns. A captured blur
 // used to close the next dialog before the user's finger had lifted.
 const chooseWheel=async(selector,id)=>{
   await tap(selector);
   await tap('.lab-modal-wheel [data-modal-choice="'+id+'"]');
 };
 const head=id=>chooseWheel('.orb-head',id);
 const frame=id=>chooseWheel('.mw-frame',id);
 const finish=async()=>{
   await tap('.pic-finish');await page.getByText(/文を変化させて/).first().tap();
   await page.waitForSelector('#dkbars .dk-frame');
 };
 const finalText=async expected=>{
   const line=(await page.locator('#scene').innerText()).replace(/👆/gu,'').replace(/\s+/g,' ').trim();
   assert.ok(line.includes(expected),line+' should include '+expected);
 };
 const change=async(id,expected)=>{
   await chooseWheel('#dkbars .dk-frame',id);
   await finalText(expected);
   await page.waitForSelector('#dkbars .dkmb');
 };
 await orb('i');
 for(const id of ['can','must','should','']){
   await head(id);if(id)await draft(new RegExp(id));
 }
 await frame('want');await lookup('play');await orb('soccer');await finish();
 await finalText('I want to play soccer.');
 for(const [id,text] of [['supposedto','am supposed to play'],['feellike','feel like playing'],['wouldlike','would like to play'],['needto','need to play'],['haveto','have to play'],['usedto','used to play'],['tendto','tend to play'],['want','want to play']]){
   await change(id,'I '+text+' soccer.');
 }
 await chooseWheel('.dk-frame','');await tap('.mw-list [data-frame=""]');
 await finalText('I play soccer.');
 await menu('home');
 await chooseWheel('.mw-bubble','can');await chooseWheel('.mw-bubble','will');
 await orb('it');await head('should');await head('');
 await tap('.mw-frame');
 for(const id of ['want','wouldlike','feellike','usedto'])assert.ok(await page.locator('[data-modal-choice="'+id+'"]').isDisabled());
 await tap('[data-modal-choice=supposedto]');await lookup('work');await finish();
 await finalText('Is it supposed to work?');
 await change('needto','Does it need to work?');
 await change('supposedto','Is it supposed to work?');
 await menu('home');await orb('wh');await orb('Where');await frame('want');
 await orb('people');await orb('you');await orb('do');await lookup('go');await finish();
 await finalText('Where do you want to go?');
 await change('wouldlike','Where would you like to go?');
 await change('supposedto','Where are you supposed to go?');
 await menu('home');
 console.log('wheels OK',app,width);
 await adjective('it','important');
 await suggest('first-prep');await pick('me');await draft(/important.*for me/s);
 await tap('.follow-next');
 assert.equal(await page.locator('.story-rail [data-follow]').first().getAttribute('data-follow'),'adj-to');
 await tap('.story-rail [data-follow="adj-to"]');await pick('study');await pick('English');
 await draft(/important.*for me.*to.*study.*English/s);
 await tap('.pic-finish');await page.waitForSelector('#app.lab-wide');
 assert.match(await page.locator('#app').innerText(),/わたしが英語を勉強するのは大切だ/);
 await tap('.eg-restart');
 await verb('want');await tap('.scene-star');await page.waitForSelector('[data-suggest=vc-to]');
 await pick('人を選ぶ');await pick('him');await suggest('caus-to');await pick('run');
 await draft(/want.*him.*to.*run/s);
 await tap('.eg-restart');await verb('enjoy');await suggest('vc-ing');await pick('running');
 await draft(/enjoy.*running/s);
 await tap('.eg-restart');await adjective('i','good');await suggest('first-prep');
 await pick('…ing');await pick('running');await pick('このまま');await draft(/good.*at running/s);
 await tap('.eg-restart');await orb('i');await page.waitForSelector('.orb-head');
 await orb('be');await orb('happy');await page.waitForSelector('[data-suggest=adj-to]',{state:'attached'});
 await tap('.pic-finish');await page.getByText(/文を変化させて/).first().tap();
 const bar=page.locator('#dkpanel .dkmb');await bar.waitFor();
 assert.ok(await bar.evaluate(b=>b.scrollWidth<=b.clientWidth&&Array.from(b.children).every(x=>x.scrollWidth<=x.clientWidth+1)));
 const pos=async i=>{const r=await bar.locator('[data-i="'+i+'"]').boundingBox();return [r.x+r.width/2,r.y+r.height/2]};
 await page.mouse.move(...await pos(1));await page.mouse.down();
 await page.waitForSelector('#dkpanel .dkbub:visible');
 await page.mouse.move(...await pos(6),{steps:8});await page.mouse.up();
 assert.match(await page.locator('#app').innerText(),/I\s*can.*be.*happy/s);
 await bar.locator('[data-i="0"]').tap();
 assert.equal(await bar.locator('[aria-pressed=true]').innerText(),'ー');
 await menu('home');
 await tap('[data-orb=i]');
 // Make exactly one picture render fail. No fallback to the classic editor.
 await page.evaluate(()=>{
   const slot=document.querySelector('#slot');
   slot.replaceChildren=()=>{delete slot.replaceChildren;throw Error('test draw failure')};
 });
 await tap('[data-orb=be]');
 await page.waitForSelector('#app[data-editor=picture]');
 await page.locator('.eg-recover').getByText('もう一度表示').tap();
 await draft(/I.*am/s);
 await tap('.eg-restart');await tap('#slundo button');
 await draft(/I.*am/s);
 await tap('[data-orb=happy]');await draft(/happy/);
 await menu('switch');await page.waitForSelector('#app[data-editor=classic]');
 await tap('.eg-resume');await draft(/happy/);
 await menu('switch');await menu('words');await menu('make');await draft(/happy/);
 await menu('try');await tap('[data-own]');
 await tap('.quick-lookup');await page.waitForSelector('#slot input');await tap('.quick-lookup');
 await tap('[data-orb=it]');await tap('[data-orb=be]');await draft(/It.*is/s);
 if(app==='town'){
   await tap('.eg-home');await page.waitForSelector('.eg-more',{state:'detached'});
   await page.evaluate(()=>window.launchLab());await draft(/It.*is/s);
 }
 await menu('examples');await tap('[data-head=have]');
 await page.waitForSelector('#app.lab-wide');
 await menu('save');await menu('saved');await tap('[data-l=m0]');
 await page.getByText(/文を変化させて/).first().tap();
 await page.getByText('she',{exact:true}).filter({visible:true}).first().tap();
 const sentence=async()=>assert.match(await page.locator('#app').innerText(),/She.*has.*two dogs/is);
 await sentence();
 await tap('.tfuku:visible');await page.waitForSelector('.fktabs');await menu('make');
 await sentence();await menu('settings');await menu('make');await sentence();
 await tap('.eg-restart');await page.waitForSelector('[data-orb=i]');
 await menu('undo');await sentence();
 await menu('home');await page.waitForSelector('[data-orb=it]');await draft(/だれ/);
 assert.deepEqual(errors,[]);
 console.log('OK',app,width);
 await page.close();
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{for(const app of ['eigonou','town'])for(const width of [320,360])await check(browser,app,width)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
