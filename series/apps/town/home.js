/* タイトル(ホーム)：アプリを開いたときの最初の画面。ここから「勉強する」か「街であそぶ(3D)」を選ぶ。
   2Dの地図のかわりに「行き先のリスト」（core/plays.js の表から作る）。3Dの町は、えらんだときだけ読み込む。 */
import { PLAYS } from '../../core/plays.js';
import { LOGO } from '../../core/logos.js';
import { TITLE_VOICE } from '../../core/title_voice.js';
import { SORA, HANA } from '../../core/guide_pics.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const WANT_ICON = { word: '🔤', read: '📖', make: '✏️', talk: '🗣', chill: '☕' };
// 版:組み立てた日時(日本時間)。テスト版が最新かどうか、見分けるための印
export const verText = () => { const b = window.__APP__ && window.__APP__.build, t = b ? parseInt(b, 36) : NaN; if (!isFinite(t)) return 'ver dev'; const d = new Date(t + 9 * 36e5).toISOString(); return 'ver ' + d.slice(5, 10) + ' ' + d.slice(11, 16) + (window.__APP__.rev ? ' ・ ' + window.__APP__.rev : ''); };
export function createHome(core, { st, go3D, openFish, openStudy, has, openEpisode, episodeLabel, episodeSub, episodeList, openEpisodeAt }) {
  let el = null, voice = null, voiced = false;
  // タイトルの声:ページを開いて最初のタイトルで1回。音が出せない(まだ画面にさわっていない)ときは、最初にさわった瞬間に鳴らす
  const sayTitle = () => {
    voiced = true; try { if (!voice) voice = new Audio(TITLE_VOICE); voice.currentTime = 0; const p = voice.play();
      if (p && p.catch) p.catch(() => { const go = () => { if (!playing && el && !el.hidden) { try { voice.currentTime = 0; voice.play().catch(() => { }); } catch (e) { } } }; document.addEventListener('pointerdown', go, { once: true, capture: true }); }); } catch (e) { }
  };
  const movie = window.__APP__?.opening;
  let playing = false;
  // 動画にはロゴを焼き込まない。最後の歌詞のタイミングは完成音源で調整。
  const logoLead = 1.2;
  async function playOpening(ready) {
    if (!movie || playing) return false;
    playing = true;
    voice?.pause();
    const layer = document.createElement('div');
    layer.className = 'town-op';
    layer.style.cssText = 'position:fixed;inset:0;z-index:2147483646;display:grid;place-items:center;background:#79ceff;overflow:hidden;touch-action:none';
    const button = 'position:absolute;border:0;border-radius:24px;background:#163858df;color:white;padding:12px 20px;font:bold 15px system-ui;cursor:pointer';
    layer.innerHTML = `<video playsinline preload="auto" style="position:absolute;width:100%;height:100%;object-fit:contain"></video>
      <img hidden alt="かまってチャンクTOWN" style="position:absolute;width:min(92vw,540px);height:auto">
      <button hidden style="${button}">タップして再生</button>
      <button style="${button};bottom:calc(18px + env(safe-area-inset-bottom,0px));right:16px">スキップ</button>
      <small hidden style="position:absolute;bottom:15%;color:#143963;font-weight:bold">街を準備しています…</small>`;
    const video = layer.querySelector('video'), logo = layer.querySelector('img');
    const [start, skip] = layer.querySelectorAll('button');
    const status = layer.querySelector('small');
    logo.src = LOGO.town;
    document.body.append(layer);
    const reveal = () => { video.style.opacity = '0'; logo.hidden = false; };
    let watchdog, ended = false, frame;
    try {
      const ok = await new Promise(resolve => {
        const finish = success => {
          if (ended) return;
          ended = true; clearTimeout(watchdog); cancelAnimationFrame(frame);
          resolve(success);
        };
        const watch = () => { clearTimeout(watchdog); watchdog = setTimeout(() => finish(false), 15000); };
        const tick = () => {
          if (ended) return;
          if (video.duration > logoLead && video.duration - video.currentTime <= logoLead) reveal();
          else frame = requestAnimationFrame(tick);
        };
        const prompt = () => { clearTimeout(watchdog); start.hidden = false; };
        const play = async () => {
          start.hidden = true; watch();
          try { await video.play(); }
          catch (e) { if (!ended) e.name === 'NotAllowedError' ? prompt() : finish(false); }
        };
        start.onclick = play; skip.onclick = () => finish(true);
        video.onerror = () => finish(false);
        video.onended = () => finish(true);
        video.onpause = () => { if (!ended && !video.ended) prompt(); };
        video.onplaying = () => { if (!ended) { start.hidden = true; watch(); } };
        video.ontimeupdate = () => { if (!ended && !video.paused) watch(); };
        video.src = core.base + movie;
        play(); tick();
      });
      if (!ok) return false;
      reveal(); video.pause(); video.removeAttribute('src'); video.load(); start.remove(); skip.remove();
      const wait = setTimeout(() => { status.hidden = false; }, 350);
      await ready;
      clearTimeout(wait); status.remove();
      voiced = true;
      show();
      const target = el.querySelector('.hm-logo');
      await Promise.allSettled([target.decode(), logo.decode()]);
      if (matchMedia('(prefers-reduced-motion: reduce)').matches || !logo.animate) return true;
      const a = logo.getBoundingClientRect(), b = target.getBoundingClientRect();
      const dx = b.left + b.width/2 - a.left - a.width/2, dy = b.top + b.height/2 - a.top - a.height/2;
      const scale = Math.min(b.width/a.width, b.height/a.height);
      const settings = { duration: 700, easing: 'cubic-bezier(.22,.75,.25,1)', fill: 'both' };
      const animations = [];
      const animate = (node, frames, opts) => { if (node) animations.push(node.animate(frames, opts)); };
      try {
        target.style.visibility = 'hidden';
        animate(logo, [{ transform:'none' }, { transform:`translate(${dx}px,${dy}px) scale(${scale})`, filter:getComputedStyle(target).filter }], settings);
        animate(layer, [{backgroundColor:'#79ceff'}, {backgroundColor:'transparent'}], {...settings, delay:180, duration:600});
        animate(el, [
          {backgroundPosition:'center top -32px, center bottom -32px, center'},
          {backgroundPosition:'center top 0px, center bottom 0px, center'}
        ], {...settings,delay:180,duration:600});
        for (const node of el.querySelectorAll('.hm-box > :not(.hm-head)')) {
          animate(node, [{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}], {...settings,delay:550,duration:400});
        }
        animate(document.querySelector('.tw-dock'), [{opacity:0},{opacity:1}], {...settings,delay:550,duration:400});
        await Promise.allSettled(animations.map(x => x.finished));
      } finally {
        target.style.visibility = '';
        animations.forEach(x => x.cancel());
      }
      return true;
    } catch (e) { console.error('OP', e); return false; }
    finally {
      ended = true; clearTimeout(watchdog); cancelAnimationFrame(frame);
      video.pause(); video.removeAttribute('src'); video.load(); layer.remove(); playing = false;
    }
  }
  const usable = p => p.go.to === '3d' ? true : p.go.to === 'note' ? !!core.study : p.go.to === 'test' ? !!core.level : p.go.to === 'role' ? !!core.roletest && !!core.books : !!core.openGame && has(p.go.game);
  const cont = () => st.get('cont') || null;
  const remember = (c) => st.set('cont', Object.assign({ at: Date.now() }, c));
  const start = p => { remember({ kind: 'play', id: p.id, label: p.n }); if (p.go.to === '3d') go3D(); else core.today.go(p); };
  function draw(msg) {
    const study = PLAYS.filter(p => p.mood !== 'game' && p.go.to !== '3d' && usable(p));
    const fun = PLAYS.filter(p => (p.mood === 'game') && usable(p));
    const c = cont(), cp = c && c.kind === 'play' ? PLAYS.find(p => p.id === c.id) : null, main = c ? (c.kind === 'play' ? cp : { n: c.label || '勉強ノート' }) : null;
    const APPS = [['chunkchunk', 'cc', '今スラ！'], ['stream', 'story', 'Storyミング！'], ['eigonou', 'eigo', '英文組み立てラボ'], ['fish', 'fish', 'イングフィッシュ']].filter(a => a[0] === 'fish' || has(a[0]));
    const row = p => `<button class="hm-row" data-p="${p.id}"><span>${WANT_ICON[p.want] || '・'}</span><b>${esc(p.n)}</b></button>`;
    el.innerHTML = `<div class="hm-box"><div class="hm-head"><img class="hm-logo" src="${LOGO.town}" alt="かまってチャンクTOWN"></div>
      <div class="hm-two"><button class="hm-big hm-les" data-lessons><img src="${SORA}" alt=""><b>英語<br>レッスン</b><small>そらと勉強</small></button><button class="hm-big hm-sto" data-stories><img src="${HANA}" alt=""><b>キャラ<br>ストーリー</b><small>みんなのお話</small></button></div>
      ${msg ? `<div class="hm-err">${esc(msg.text)}<button class="hm-retry" data-retry>もう一度</button></div>` : ''}
      <button class="hm-pic hm-go" data-3d aria-label="街へ行く"></button>
      <div class="hm-apps">${APPS.map(a => `<button class="hm-pic hm-app hm-app-${a[0]}" data-app="${a[0]}" aria-label="${a[2]}"></button>`).join('')}</div>
      <button class="hm-pic hm-st" data-note aria-label="勉強する"></button>
      ${movie ? '<button data-op style="align-self:center;padding:10px 18px;border:0;border-radius:24px;background:#e1f4ff;color:#164877;font-weight:bold">▶ OPを見る</button>' : ''}
      ${core.admin && core.admin.on() ? `<p class="hm-ver">${esc(verText())}</p>` : ''}
      </div>`;
    el.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if ('op' in b.dataset) { playOpening().then(ok => { if (!ok && !playing) core.ui.toast('OPを再生できませんでした'); }); return; }
      if ('lessons' in b.dataset) core.guide && core.guide.sora();
      else if ('stories' in b.dataset) core.guide && core.guide.stories();
      else if ('episode' in b.dataset) openEpisode();
      else if (b.dataset.p) start(PLAYS.find(p => p.id === b.dataset.p));
      else if (b.dataset.app) { if (b.dataset.app === 'fish') openFish(); else { remember({ kind: 'app', id: b.dataset.app, label: b.getAttribute('aria-label') }); core.openGame(b.dataset.app); } }
      else if ('main' in b.dataset) { if (!c) go3D(); else if (c.kind === 'app') core.openGame(c.id); else if (c && c.kind === '3d') go3D(); else if (c && c.kind === 'study') openStudy(); else if (cp) start(cp); else if (main) start(main); }
      else if ('note' in b.dataset) { remember({ kind: 'study', label: '勉強ノート' }); openStudy(); }
      else if ('3d' in b.dataset || 'retry' in b.dataset) go3D();
    };
  }
  function show(msg) {
      if (!el) { el = document.createElement('div'); el.className = 'hm-ov'; document.body.appendChild(el); }
      el.hidden = false; document.body.classList.add('md-home-on'); draw(msg); el.scrollTop = 0;
      if (!voiced) setTimeout(() => { if (!playing && !voiced && el && !el.hidden) sayTitle(); }, 0);   // 導入のときは、ロゴが降りてくる瞬間(dropLogo)に鳴らす
  }
  return {
    show, playOpening,
    // 導入のおわり: ロゴが上から降りてきて、はずんで光る。ほかの部分は、あとからふわっと出る
    dropLogo() {
      if (!el) return; sayTitle(); el.classList.remove('hm-intro'); void el.offsetWidth; el.classList.add('hm-intro');
      const hd = el.querySelector('.hm-head'), img = el.querySelector('.hm-logo');
      if (hd && img) {   // ロゴの形だけに、光の帯を走らせる
        const sh = document.createElement('div'); sh.className = 'hm-shine';   // 位置は offset で(降りてくる途中の動きに左右されない)
        sh.style.cssText += `left:${img.offsetLeft}px;top:${img.offsetTop}px;width:${img.offsetWidth}px;height:${img.offsetHeight}px;-webkit-mask:url("${img.src}") center/contain no-repeat;mask:url("${img.src}") center/contain no-repeat`;
        hd.appendChild(sh); setTimeout(() => sh.remove(), 4200);
      }
      setTimeout(() => el && el.classList.remove('hm-intro'), 4200);
    },
    hide() { if (el) el.hidden = true; document.body.classList.remove('md-home-on'); },
    remember,
  };
}
