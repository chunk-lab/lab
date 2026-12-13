// 新しい版の自動確認: Chrome の手元のコピーは使わずに、今の公開のページを直接見に行き、版の印(build)をくらべる
// ・開いたとき: 新しければ、その場で読み直す(タイトル画面のうちなので、遊んでいる最中にはならない)
// ・ほかのアプリ・タブから戻ってきたとき: 新しければ、画面に「新しい版があります」を出す(押すと読み直す)
const cur = () => (window.__APP__ && window.__APP__.build) || '';
async function latest() {
  try {
    const r = await fetch(location.pathname + '?vc=' + Date.now(), { cache: 'no-store' }); if (!r.ok) return null;
    const m = /"build":"([0-9a-z]+)"/.exec(await r.text()); return m ? m[1] : null;
  } catch (e) { return null; }   // 電波がないときなどは、手元の版のまま
}
const newer = b => b && cur() && b !== cur() && parseInt(b, 36) > parseInt(cur(), 36);
const reload = b => { const u = new URL(location.href); u.searchParams.set('v', b); location.replace(u.toString()); };
let shown = false;
function banner(b) {
  if (shown) return; shown = true;
  const d = document.createElement('button'); d.textContent = '新しい版があります(押すと読み直す)';
  d.style.cssText = 'position:fixed;left:50%;top:calc(8px + env(safe-area-inset-top));transform:translateX(-50%);z-index:9999;background:#ff5a8a;color:#fff;border:2px solid #fff;border-radius:18px;padding:8px 14px;font:600 14px sans-serif;box-shadow:0 2px 8px #0005';
  d.onclick = () => reload(b); document.body.appendChild(d);
}
export function watchUpdate() {
  if (!cur() || location.protocol === 'file:') return;
  // 開いたときの確認は index.html で、何も読む前にすませている(ここでは、戻ってきたときだけ見る)
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') latest().then(b => { if (newer(b)) banner(b); }); });
}
