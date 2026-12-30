// node build.mjs town eigonou && node tests/eigolabo-start.cjs
// Playwright + Chromium. CHROMIUM_PATH may point to a local executable.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
async function check(browser,app,reducedMotion){
 const instant=reducedMotion==='instant';
 const page=await browser.newPage({isMobile:true,hasTouch:true,reducedMotion:instant?'no-preference':reducedMotion,viewport:{width:385,height:760}});
 page.setDefaultTimeout(20000);
 const dist=path.resolve(__dirname,"..","dist",app);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{
   const u=new URL(r.request().url());
   if(u.host!=='lab.local')return r.abort();
   const file=path.join(dist,u.pathname.endsWith('/')?u.pathname+'index.html':u.pathname);
   if(!file.startsWith(dist+path.sep)||!fs.existsSync(file))return r.abort();
   return r.fulfill({path:file});
 });
 // Fresh profile, original scripts, no seeded tutorial state or internal launcher.
 if(instant)await page.addInitScript(()=>{
   // Suppress only the transition under test, retaining the normal host.
   const animate=Element.prototype.animate;
   Element.prototype.animate=function(...args){
     const effect=animate.apply(this,args);
     if(this.classList.contains('role-flight'))effect.finish();
     return effect;
   };
 });
 await page.goto('http://lab.local/',{waitUntil:'domcontentloaded'});
 const enter=()=>page.locator('.hm-app-eigonou').tap();
 if(app==='town'){
   await page.getByText('スキップ',{exact:true}).first().tap();
   await enter();
 }
 const cue=page.locator('.role-flight');
 async function read(prompt){
   await cue.filter({hasText:prompt}).waitFor({state:'visible'});
   await page.waitForTimeout(550);
   assert.match(await cue.innerText(),prompt);
   const visible=await cue.evaluate(el=>{
     const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
     const stage=el.closest('.assembly');
     return r.width>100&&r.height>45&&x>0&&y>0&&x<innerWidth&&y<innerHeight&&
       getComputedStyle(el).opacity==='1'&&stage.contains(document.elementFromPoint(x,y));
   });
   assert.ok(visible,app+' '+reducedMotion+' '+prompt);
   if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+app+'-'+reducedMotion+'-'+prompt.source+'.png'});
 }
 await read(/だれ/);
 await cue.waitFor({state:'detached',timeout:4500});
 if(app==='town'){
   await page.locator('.eg-home').tap();await enter();await read(/だれ/);
 }
 await page.locator('[data-orb=i]').tap();await read(/どうする/);
 await page.locator('[data-orb=be]').tap();await read(/どんな/);
 await page.locator('.role-skip').tap();assert.equal(await cue.count(),0);
 assert.deepEqual(errors,[]);console.log('startup OK',app,reducedMotion);
 await page.close();
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
   for(const motion of ['instant','reduce','no-preference'])
     for(const app of ['eigonou','town'])await check(browser,app,motion);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
