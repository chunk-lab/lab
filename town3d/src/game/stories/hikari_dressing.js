// ビーチのライブのあと、楽屋でヒカリと話す(ひとこと会話)。話はつくらず、おつかれさま・ありがとうの会話だけ。
// 楽屋の中は、物語の「楽屋」の部屋(interiors の dressing)。衣装はアイドル(ライブのあと)
const P = Math.PI;
export async function hikariDressing(d, ctx = {}) {
  const H = 'hikari', fx = ctx.fx || {};
  await d.fade(true, 0.01);
  d.only(['hikari']);
  await (fx.prepare ? fx.prepare(['paid:idol_hikari']) : null);
  fx.outfit && fx.outfit('paid:idol_hikari');
  { const R = d.room('dressing'), [hx, hz] = R(3.0, 2.4), [mx, mz] = R(3.6, 4.6); d.place(H, hx, hz, 0); d.place('me', mx, mz, P); }
  d.shot(H, null, { yaw: 0.5, dist: 3.4, h: 1.7, look: 1.2 });
  await d.fade(false, 0.8);
  await d.say(H, '「あっ、来てくれたんだ! ありがとう!」');
  const asked = new Set();
  for (let n = 0; n < 6; n++) {
    const left = [
      ['「ライブ、すごかったよ!」', '「えへへ、うれしいな! 歌ってる間、みんなの顔がよく見えたよ」'],
      ['「おつかれさま」', '「ありがとう! ちょっと休んだら、また元気になるよ」'],
      ['「また聴きたいな」', '「うん! ライブは毎日あるから、また来てね」'],
    ].map((x, i) => [i, x]).filter(([i]) => !asked.has(i));
    const opts = left.map(([, x]) => x[0]).concat(['「またね」']);
    const c = await d.choose('me', 'なんて話す?', opts);
    if (c >= left.length) break;
    const [i, x] = left[c]; asked.add(i);
    await d.say(H, x[1]);
    if (asked.size === 3) { await d.say(H, '「See you again! また来てね!」'); break; }
  }
  await d.say(H, '「またね! 気をつけて帰ってね」');
  d.hideBox(); await d.fade(true, 0.8);
}
