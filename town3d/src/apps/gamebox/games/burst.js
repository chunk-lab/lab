// A separate lazy game. The classic 8/9-ball implementation owns its own controls and rules.
const src = document.currentScript?.src || document.baseURI;
const base = new URL('./', src).href;
const rev = window.__APP__?.build || new URL(src).searchParams.get('v') || 'crown1';
let pending;
function load() {
  if (window.BreakBurst) return Promise.resolve(window.BreakBurst);
  if (!pending) pending = new Promise((ok, fail) => {
    const node = document.createElement('script');
    node.src = new URL('burst/game.js?v=' + encodeURIComponent(rev), base).href;
    node.onload = () => window.BreakBurst ? ok(window.BreakBurst) : fail(Error('起動できませんでした'));
    node.onerror = () => fail(Error('ゲームを読み込めませんでした'));
    document.head.append(node);
  }).catch(e => { pending = null; throw e; });
  return pending;
}
export default {
  id: 'breakburst', title: 'クラウンボール', icon: '👑', desc: 'ポケット争奪ビリヤード！ 17人の必殺技・1人／2人対戦',
  start({ host, ...hooks }) {
    let alive = true, game;
    const status = document.createElement('div'), back = document.createElement('button'), retry = document.createElement('button');
    status.style.cssText = 'position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:16px;color:white;background:#080c29';
    back.textContent = 'もどる'; back.className = 'btn sub'; back.onclick = hooks.exit;
    retry.textContent = 'もう一度'; retry.className = 'btn'; retry.onclick = open;
    host.append(status);
    function open() {
      status.replaceChildren('クラウンボール 準備中…', back);
      load().then(lib => {
        if (!alive || !host.isConnected) return;
        game = lib.mount(host, { base, ...hooks }); status.remove();
      }).catch(e => { if (alive) status.replaceChildren(e.message, retry, back); });
    }
    open();
    return { stop() { alive = false; game?.stop(); status.remove(); } };
  },
};
