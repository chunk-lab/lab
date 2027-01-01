// node tests/wordbuzz-play.mjs — 入場・中断・再出場・連覇と4択を実際のDOMとlocalStorageで確認。
import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { buildBuzzChoices } from '../tools/buzz_choices.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const dir = mkdtempSync(join(tmpdir(), 'wordbuzz-'));
try {
  for (const lv of [1, 2, 3]) {
    const file = 'oewn26-' + lv + '.json';
    copyFileSync(new URL('../assets/gamebox/' + file, import.meta.url), join(dir, file));
  }
  buildBuzzChoices(dir);
  const page = await browser.newPage({ viewport: { width: 360, height: 740 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const modules = {
    '/buzz/studio.js': 'export const studio=()=>new Proxy({}, {get:()=>()=>{}})',
    '/show.js': 'export const show=()=>new Proxy({}, {get:()=>()=>{}})',
    '/ui/portraits.js': 'export const portrait=()=>""',
    '/en_data.js': 'export const loadDict=async()=>({byW:new Map()})',
    '/core.js': read('src/core/core.js'),
  };
  for (const name of ['index', 'skin', 'rules']) modules['/buzz/' + name + '.js'] = read('src/apps/gamebox/buzz/' + name + '.js');
  await page.route('**/*', route => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/') return route.fulfill({ contentType: 'text/html', body: '<!doctype html><div id="host"></div>' });
    if (modules[path]) return route.fulfill({ contentType: 'text/javascript', body: modules[path] });
    if (!path.startsWith('/gamebox/')) return route.abort();
    const body = path.startsWith('/gamebox/oewn26-choice-')
      ? readFileSync(join(dir, path.slice('/gamebox/'.length)))
      : read('assets' + path);
    return route.fulfill({ contentType: 'application/json', body });
  });
  await page.goto('http://wordbuzz.test/');
  await page.evaluate(async () => {
    const { default: game } = await import('/buzz/index.js');
    const { createStorage } = await import('/core.js');
    const host = document.querySelector('#host'), storage = createStorage('test:');
    const type = 'opt:wordbuzz', choice = type + ':choice';
    const $ = s => host.querySelector(s);
    const check = (ok, label) => { if (!ok) throw Error(label + ' (' + host.buzz?.phase + ')'); };
    const click = s => { check($(s) && !$(s).disabled, s); $(s).click(); };
    const wait = async () => {
      for (let i = 0; i < 500 && $('.start')?.disabled; i++) await new Promise(r => setTimeout(r, 10));
      check($('.start')?.textContent === '出場する！' && !$('.start').disabled, 'load');
    };
    let active, frame, t, denied = false;
    // ゲームの時計だけを進め、入力する前にCPUが押すのを防ぐ。
    window.requestAnimationFrame = cb => { if (cb.name === 'loop') frame = cb; return 1; };
    async function open() {
      active?.stop();
      t = performance.now();
      active = game.start({ host, ctx: { storage }, enter: start => { if (!denied) start(); }, finish() {} });
      await wait();
    }
    const advance = () => frame(t += 250);
    const reach = phase => {
      for (let i = 0; i < 150 && host.buzz.phase !== phase; i++) advance();
      check(host.buzz.phase === phase, 'expected ' + phase);
    };
    const expect = (key, lv, best, pts) => {
      const r = storage.get(key);
      check(r.lv === lv && r.best === best && r.pts === pts, key + JSON.stringify(r));
    };
    const leave = () => { click('.pause'); click('.leaveMatch'); };
    const press = key => window.dispatchEvent(new KeyboardEvent('keydown', { key }));
    const buzz = () => { reach('ask'); click('.push'); reach('type'); };
    const answer = () => '[data-choice="' + (host.buzz.question.choices.indexOf(host.buzz.question.word) + 1) + '"]';
    const again = async () => { click('.again'); await Promise.resolve(); await Promise.resolve(); reach('stage'); };
    storage.set(type, { lv: 1, best: 3, pts: 750 });
    await open();
    click('[data-level="2"]'); await wait(); expect(type, 1, 3, 750);
    denied = true; click('.start'); expect(type, 2, 3, 750);
    denied = false; click('.start'); buzz();
    check($('.send') && !$('.choices'), 'typing');
    for (const ch of host.buzz.question.word) press(ch);
    press('Enter'); reach('answer'); leave();
    await open(); expect(type, 2, 3, 750);
    click('[data-mode="choice"]'); click('[data-level="3"]'); click('[data-mode="type"]');
    await wait(); check($('.levels .on').dataset.level === '2', 'restore typing difficulty');
    click('[data-mode="choice"]'); await wait();
    for (const lv of [1, 2, 3, 0]) {
      click('[data-level="' + lv + '"]'); await wait(); click('.start'); buzz();
      check(host.querySelectorAll('[data-choice]').length === 4 && !$('.send'), 'choices');
      click('.lang'); check($('.meaning').lang === 'ja', 'translation');
      leave(); await wait(); expect(choice, lv, 0, 0);
    }
    click('.start'); buzz();
    const original = host.buzz.question.choices;
    const wrong = original.findIndex(w => w !== host.buzz.question.word) + 1;
    click('[data-choice="' + wrong + '"]'); reach('miss'); reach('ask');
    check($('.push').disabled, 'cooldown');
    for (let i = 0; i < 12; i++) advance();
    buzz(); check(host.buzz.question.choices === original, 'same choices on retry');
    click('.pause'); press('1'); click('.resume'); click('.skip'); reach('miss'); leave(); await wait();
    click('.start'); buzz(); reach('miss'); leave(); await wait();
    click('.start');
    for (let n = 1; n <= 2; n++) {
      for (let i = 0; i < 6; i++) {
        buzz();
        if (i % 2) press($(answer()).dataset.choice);
        else click(answer());
        reach('answer');
      }
      reach('results'); expect(choice, 0, n, 700); expect(type, 2, 3, 750);
      check($('.rankbig i').textContent.includes('更新') === (n === 1), 'record message');
      await again();
    }
    leave(); await wait(); expect(choice, 0, 2, 700);
    click('[data-mode="type"]'); await wait(); click('.start');
    for (let i = 1; i <= 4; i++) { reach('ask'); host.buzz.spot = i; host.buzz.win(); }
    reach('results'); expect(type, 2, 3, 750);
    await again(); leave(); await open();
    click('[data-mode="choice"]'); await wait(); click('.start'); expect(choice, 0, 2, 700);
    storage.set(type, { lv: 1, best: 3 }); await open(); click('.start'); expect(type, 1, 3, 0);
    storage.remove(type); await open(); click('.start'); expect(type, 0, 0, 0);
    active.stop();
  });
  assert.deepEqual(errors, []);
  console.log('Word Buzz play OK');
} finally {
  rmSync(dir, { recursive: true, force: true });
  await browser.close();
}
