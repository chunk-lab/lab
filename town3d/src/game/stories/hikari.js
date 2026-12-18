// ヒカリ「町のアイドル」。ほし広場でのあいさつと「使ってみる」体験。
export async function hikariStory(d, ctx = {}) {
  const H = 'hikari', me = ctx.name?.() || 'あなた', fx = ctx.fx || {};
  const stage = { x: 5.2, z: 8.6 };
  const pair = () => d.shot('me', H, { yaw: 1.2, dist: 3.4, h: 1.45, look: 0.84 });
  const close = () => d.shot(H, null, { yaw: -0.16, dist: 2.15, h: 1.58, look: 1.30 });
  const time = () => fx.elapsed?.() ?? 0;
  const until = async mark => {
    if (globalThis.__storyRec || !fx.elapsed) return;
    const limit = performance.now() + (Math.max(0, mark - time()) + .5) * 1000;
    while (time() < mark && performance.now() < limit) await d.wait(Math.min(.08, mark - time()));
  };
  await d.fade(true, .01);
  d.only([H]); d.hour(15.5); d.wx('sun', 'snap');
  d.place(H, stage.x, stage.z, 0);
  d.place('me', 2.5, 12.6, Math.PI);
  await d.title('ヒカリ', '町のアイドル');
  // 通りかかった主人公の目に、まず練習中の足取りと振りが入る。
  d.shot(H, null, { anchor: stage, yaw: .48, width: 2.65, dist: 2.65, h: 1.4, look: .98,
    arc: { angle: -.65, progress: () => time() / 5.48 } });
  fx.practice?.();
  try {
    await d.fade(false, .8);
    await d.wait(.65);
    await d.say('narr', 'ほし広場。\n「かまってチャンク」を歌いながら 踊っている人がいる。');
    d.hideBox();
    await d.walk('me', 4.38, 10.2, 2.15);
    d.face('me', H);
    pair();
    await d.say('me', '「すごい！ 本物のアイドルみたい！」');
    await until(5.48);
  } finally { fx.stopDance?.(); }
  d.hideBox(); d.face(H, 'me');
  await d.wait(.34);
  fx.wave?.();
  await d.say(H, '「だって本物だもん！\nチャンクタウンのアイドル、ヒカリだよっ！」');
  await d.say('me', `「はじめまして。最近引っ越してきた${me}です」`);
  d.hideBox(); fx.settle?.();
  await d.wait(.34); close();
  await d.wait(.55);
  await d.say(H, `「……${me}？」`);
  d.hideBox(); await d.wait(.75);
  pair();
  await d.say('me', '「どうかした？」');
  await d.say(H, '「ううん、ボクも小さい頃に引っ越したから……」');
  await d.say(H, '「仲良しだった子と離れるのが嫌で、いっぱい泣いちゃったんだ」');
  await d.say('me', '「僕も小さい頃、仲の良かった友達が引っ越しちゃってさ」');
  await d.say('me', '「ひーくんっていうんだけど、元気にしてるかなぁ」');
  close();
  await d.say(H, '「……ふふっ。きっと元気だよ！」');

  pair();
  await d.say('me', '「君はここで歌の練習？」');
  await d.say(H, '「うん！ 最近は英語の歌にも挑戦してるんだ！」');
  await d.say(H, '「知らない英語が出てきたときは、画面左の✨『使ってみる』が便利だよ！」');
  await d.say(H, '「ちょっと一緒にやってみよっか！」');
  await d.game('useit');
  await d.say('me', '「アイドルも勉強するんだね」');
  await d.say(H, '「もちろん！ 目指すは世界のヒカリだからねっ！」');
  await d.say(H, `「じゃあ、練習の続き！ ${me}も聴いていってよ！」`);

  // 主人公が少し下がって場所を空ける。ショート版の最初の3フレーズ。
  d.hideBox();
  await d.walk('me', 3.6, 11.25, 2);
  d.face('me', H); d.face(H, 0);
  await d.wait(.45);
  const end = 8.30, fadeAt = 5.53;
  d.shot(H, null, { anchor: stage, yaw: -.21, width: 2.65, dist: 2.55, h: 1.2, look: .97,
    arc: { angle: .51, progress: () => time() / end } });
  try {
    await fx.perform?.(end, end - fadeAt);
    await until(fadeAt + .42);
    await d.fade(true, Math.max(.1, Math.min(1.95, end - time() - .4)));
    await until(end);
  } finally { fx.stopDance?.(); }

  // 歌い終えた夕方へ。礼をしてから駆け寄り、感想を待つ。
  d.hour(17); d.face(H, 'me');
  d.shot(H, null, { yaw: -.22, width: 1.7, dist: 2.55, h: 1.21, look: .76 });
  await d.wait(.55);
  await d.fade(false, .8);
  fx.bow?.();
  await d.wait(2.25);
  fx.settle?.(); pair();
  await d.walk(H, 4.35, 10, 2.6);
  d.face(H, 'me'); d.face('me', H); pair();
  await d.wait(.35);
  const a = await d.choose(H, '「どうだった？」', ['「すごくよかった！」', '「ファンになっちゃった！」', '「なんだか懐かしかった」']);
  if (a === 2) {
    await d.say(H, '「……懐かしい？」');
    await d.say('me', '「さっき話した、引っ越していった友達もよく歌ってくれてたんだ。なんか思い出しちゃって」');
    close();
    await d.say(H, '「……そっか。」');
    d.hideBox(); await d.wait(.48);
    await d.say(H, '「じゃあボクがその友達の代わりに歌ってあげるね。また聴きに来てね！」');
    pair();
    await d.say('me', '（ファンになっちゃった…かも）');
  } else {
    await d.say(H, a === 0 ? '「えへへ、ありがとっ！ また聴きに来てね！」' : '「やったぁ！ また聴きに来てね！」');
  }
  d.hideBox();
  fx.wave?.();
  d.shot('me', H, { yaw: 1.2, dist: 5.4, h: 2, look: .88, snap: false });
  await d.wait(1.2);
  await d.friend(H, 5);
  await d.endCard('ヒカリ「町のアイドル」', 'おしまい');
}
