// node build.mjs town eigonou && node tests/eigolabo-navigation.cjs
// Playwright + Chromium. CHROMIUM_PATH may point to a local executable.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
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
 await page.waitForFunction(()=>!!window.launchLab);
 if(app==='town')await page.evaluate(()=>window.launchLab());
 const tap=s=>page.locator(s).tap();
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
 await page.waitForSelector('[data-orb=i]');
 if(app==='town')await page.waitForSelector('.md-preload',{state:'hidden',timeout:60000});
 await draft(/だれ/);
 const orb=k=>tap('[data-orb="'+k+'"]');
 const pick=word=>page.getByText(word,{exact:true}).filter({visible:true}).first().tap();
 const lookup=async word=>{
   await tap('.quick-lookup');await page.locator('#slot input:visible').last().fill(word);await pick(word);
 };
 const suggest=key=>tap('[data-suggest="'+key+'"]');
 const adjective=async (subject,w)=>{await orb(subject);await orb('be');await lookup(w)};
 const verb=async w=>{await orb('i');await orb('do');await lookup(w)};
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
 await verb('want');await page.waitForSelector('[data-suggest=vc-to]');
 await pick('人を選ぶ');await pick('him');await suggest('caus-to');await pick('run');
 await draft(/want.*him.*to.*run/s);
 await tap('.eg-restart');await verb('enjoy');await suggest('vc-ing');await pick('running');
 await draft(/enjoy.*running/s);
 await tap('.eg-restart');await adjective('i','good');await suggest('first-prep');
 await pick('…ing');await pick('running');await pick('このまま');await draft(/good.*at running/s);
 await tap('.eg-restart');await orb('i');await page.waitForSelector('.mw-bubble');
 await orb('be');await orb('happy');await page.waitForSelector('[data-suggest=adj-to]');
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
