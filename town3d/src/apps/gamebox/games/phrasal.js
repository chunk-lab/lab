// チャンクストーリーズ: ここにあるのは入口だけ。本体(リポジトリの phrasal/)は、開いたときに初めて、別のページとして枠の中に読む。
// 枠を外すと、3D・音・メモリもまとめて消える(町には何も残らない)
const src = document.currentScript?.src || document.baseURI;
let base = 'phrasal/', rev = window.__APP__?.build;
try { base = new URL(base, src).href; rev = rev || new URL(src).searchParams.get('v'); } catch (e) { }
rev = rev || 'phrasal1';
export default {
  id: 'phrasal', en: 1, title: 'チャンクストーリーズ', desc: '選んだ言葉が実現する！\n句動詞(動詞+前置詞)の組み合わせで、キャラを動かそう！', icon: '🏃',
  start({ host, who, start, exit }) {
    const info = document.createElement('div'); info.style.cssText = 'position:absolute;left:10px;top:calc(10px + env(safe-area-inset-top,0px));z-index:2';
    const back = document.createElement('button'); back.type = 'button'; back.className = 'btn sub'; back.textContent = 'もどる'; back.onclick = exit; info.appendChild(back);
    const f = document.createElement('iframe'); f.title = 'チャンクストーリーズ'; f.allow = 'autoplay; fullscreen';
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;display:block;background:#0b0716';
    const on = e => { if (e.source !== f.contentWindow) return; const t = e.data && e.data.phrasal; if (t === 'ready') { info.remove(); f.contentWindow.focus(); } else if (t === 'exit') exit(); };
    window.addEventListener('message', on);
    f.src = `${base}index.html?box=1&who=${who}&v=${encodeURIComponent(rev)}`; host.append(f, info); start();
    return { stop() { window.removeEventListener('message', on); f.src = 'about:blank'; f.remove(); info.remove(); } };
  },
};
