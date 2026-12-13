// 単品版も町のピアノと同じプレイヤー・譜面・音源を使う。
export default {
  id: 'piano', name: 'ストリートピアノ', right: 'game:piano',
  mount(el, ctx) {
    const frame = document.createElement('iframe');
    frame.title = this.name;
    frame.allow = 'autoplay';
    frame.src = ctx.core.base + 'g/piano/index.html';
    // 単品版の勉強ノートが鍵盤と難易度ボタンを覆わないようにする。
    let note, observer;
    frame.onload = () => {
      observer?.disconnect();
      note = document.querySelector('body > button[aria-label="勉強ノート"]');
      const menu = frame.contentDocument?.getElementById('menu');
      if (!note || !menu) return;
      note.style.top = 'calc(env(safe-area-inset-top) + 4px)';
      const sync = () => { note.hidden = menu.hidden; };
      observer = new MutationObserver(sync);
      observer.observe(menu, { attributes: true, attributeFilter: ['hidden'] });
      sync();
    };
    el.appendChild(frame);
    return { unmount() {
      observer?.disconnect();
      if (note) { note.hidden = false; note.style.top = ''; }
      frame.remove();
    } };
  }
};
