// ヒカリ「町のアイドル」。ほし広場でのあいさつと「使ってみる」体験。
export async function hikariStory(d, ctx = {}) {
  const H = 'hikari', me = ctx.name?.() || 'あなた', fx = ctx.fx || {};
  const pair = () => d.shot('me', H, { yaw: 1.2, dist: 5, h: 2.0, look: 1.0 });
  await d.fade(true, 0.01);
  d.only([H]); d.hour(14); d.wx('sun', 'snap');
  d.place(H, 5.2, 8.6, Math.PI / 2); d.place('me', 5.2, 13.6, Math.PI);
  d.shot(H, null, { yaw: 0.9, dist: 5.5, h: 2.0, look: 1.0 });
  await d.title('ヒカリ', '町のアイドル');
  fx.dance?.(true);
  await d.fade(false, 1);
  await d.say('narr', 'ほし広場。\n「かまってチャンク」を歌いながら 踊っている人がいる。');
  d.place('me', 5.2, 11.4, Math.PI);
  await d.say('me', '「すごい！ 本物のアイドルみたい！」');
  fx.dance?.(false); d.face(H, 'me'); d.face('me', H); pair();
  await d.say(H, '「だって本物だもん！\nチャンクタウンのアイドル、ヒカリだよっ！」');
  await d.say('me', `「はじめまして。最近引っ越してきた${me}です」`);
  d.shot(H, null, { yaw: 0.3, dist: 3, h: 1.7, look: 1.3 });
  await d.say(H, `「……${me}？」`);
  await d.say('narr', 'ヒカリが じっとこちらを見つめている。');
  pair();
  await d.say('me', '「どうかした？」');
  await d.say(H, '「ううん、ボクも小さい頃に引っ越したから……」');
  await d.say(H, '「仲良しだった子と離れるのが嫌で、いっぱい泣いちゃったんだ」');
  await d.say('me', '「僕も小さい頃、仲の良かった友達が引っ越しちゃってさ」');
  await d.say('me', '「ひーくんっていうんだけど、元気にしてるかなぁ」');
  await d.say(H, '「……ふふっ。きっと元気だよ！」');

  await d.say('me', '「君はここで歌の練習？」');
  await d.say(H, '「うん！ 最近は英語の歌にも挑戦してるんだ！」');
  await d.say(H, '「知らない英語が出てきたときは、画面左の✨『使ってみる』が便利だよ！」');
  await d.say(H, '「ちょっと一緒にやってみよっか！」');
  await d.game('useit');
  await d.say('me', '「アイドルも勉強するんだね」');
  await d.say(H, '「もちろん！ 目指すは世界のヒカリだからねっ！」');
  await d.say(H, `「じゃあ、練習の続き！ ${me}も聴いていってよ！」`);

  // 広場のまま、イントロの冒頭で暗転。
  d.hideBox();
  d.shot(H, null, { yaw: 0.5, dist: 4.8, h: 1.9, look: 1 });
  fx.dance?.(true);
  try {
    fx.song?.('short');
    await d.wait(3);
    await d.fade(true, 1);
  } finally {
    fx.song?.(null); fx.dance?.(false);
  }
  pair(); await d.fade(false, 0.8);
  const a = await d.choose(H, '「どうだった？」', ['「すごくよかった！」', '「ファンになっちゃった！」', '「なんだか懐かしかった」']);
  if (a === 2) {
    await d.say(H, '「……懐かしい？」');
    await d.say('me', '「さっき話した、引っ越していった友達もよく歌ってくれてたんだ。なんか思い出しちゃって」');
    await d.say(H, '「……そっか。\nじゃあボクがその友達の代わりに歌ってあげるね。また聴きに来てね！」');
    await d.say('me', '（ファンになっちゃった…かも）');
  } else {
    await d.say(H, a === 0 ? '「えへへ、ありがとっ！ また聴きに来てね！」' : '「やったぁ！ また聴きに来てね！」');
  }
  await d.friend(H, 5);
  await d.endCard('ヒカリ「町のアイドル」', 'おしまい');
}
