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
