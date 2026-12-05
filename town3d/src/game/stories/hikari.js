// ヒカリ「ファン1号」。町のアイドル。名前を聞いて一瞬かたまる → ライブの券(ファン1号席) → ずっと前の公園(昔の写真の色) → 楽屋の鏡 → ビーチのライブ。
// 主人公は最後まで気づかない(気づいているのはヒカリと、見ている人だけ)。衣装の入れかえ・写真の色・ステージ・歌は ctx.fx(main の小道具)
const P = Math.PI;
const BX = 1400, BZ = 0;   // 海辺のビーチ(places.js の BEACH_AT)
const ST = [27, -11], STH = 0.8;   // ステージ(places.js の STAGE・STAGE_H)
export async function hikariStory(d, ctx = {}) {
  const H = 'hikari', me = (ctx.name && ctx.name()) || 'あなた', fx = ctx.fx || {};
  await d.fade(true, 0.01);
  d.only(['hikari']);
  await (fx.prepare ? fx.prepare(['paid:idol_hikari', 'paid:boy_hikari']) : null);   // この話で使う体(アイドル・男の子の格好)を、はじめに読む
  d.hour(14); d.wx('sun', 'snap');
  // ---- 広場 ----
  d.place(H, 5.2, 8.6, P / 2); d.place('me', 5.2, 13.6, P);
  d.shot(H, null, { yaw: 0.9, dist: 5.5, h: 2.0, look: 1.0 });
  await d.title('ヒカリ', 'ファン1号');
  await d.fade(false, 1.2);
  await d.say('narr', '広場のすみで、だれかが ふりつけの練習をしている。');
  await d.say(H, '「ワン、ツー、スリー……ターン! ……っと、と」');
  d.place('me', 5.2, 11.4, P); d.face(H, 'me'); d.face('me', H);
  d.shot('me', H, { yaw: 1.2, dist: 5, h: 2.0, look: 1.0 });
  await d.say(H, '「あ、見られてた? えへへ」');
  await d.say(H, '「やっほー! キミ、見ない顔だね。\nボク、ヒカリ。この町で、アイドルやってるんだ」');
  const a = await d.choose('me', `${me}は……`, ['「アイドル?」', '「はじめまして」']);
  if (a === 0) await d.say(H, '「そ。ほんものの。\n……って言っても、この町のみんなは、ふつうに話しかけてくるけどね」');
  else await d.say(H, '「うん、はじめまして!」');
  await d.say('me', `「${me}です。最近、この町に来ました」`);
  await d.say(H, `「……${me}?」`);
  await d.say('narr', 'ヒカリの動きが、一瞬だけ止まった。');
  await d.say(H, '「……ううん、なんでもない! よろしくね!」');
  await d.say(H, '「この町はね、だれもボクを 特別あつかいしないの。\nだから、ここにいると落ち着くんだ」');
  await d.say(H, '「そうだ。これ、あげる」');
  d.note('🎫 ヒカリ ビーチライブ\n\nファン1号席', 'ライブの券');
  await d.say(H, '「ビーチでライブがあるの。キミの席は、いちばん前!」');
  d.note('');
  const b = await d.choose('me', `${me}は……`, ['「1号? 来たばかりなのに?」', '「ありがとう、行くね」']);
  if (b === 0) await d.say(H, '「えへへ、ヒミツ♪」');
  else await d.say(H, '「ぜったいだよ? 約束!」');
  await d.say('narr', 'ヒカリは、くるっと回って 走っていった。');
  // ---- ずっと前(昔の写真の色) ----
  d.hideBox(); await d.fade(true, 0.9);
  d.hour(16); fx.sepia && fx.sepia(true); fx.outfit && fx.outfit('paid:boy_hikari'); d.scale(H, 0.62, true);
  d.place('me', 300, 300, 0);   // 小さいころの主人公は、映さない(声だけ)
  d.place(H, 40, 18, 0); d.caption('ずっと前');
  d.shot(H, null, { yaw: 0.6, dist: 4.2, h: 1.2, look: 0.55 });
  await d.fade(false, 1.0);
  await d.say('narr', '小さな公園。\nひとりの男の子が、ベンチの前で 歌っていた。');
  d.caption('');
  await d.say('narr', '「男のくせに、歌なんか歌ってやんの!」\n年上の子たちの、笑い声。');
  d.face(H, P * 0.85);
  await d.say('narr', '男の子は、下を向いて だまってしまった。');
  await d.say('narr', 'そこへ、小さな子が わって入った。');
  await d.say('me', '「やめなよ。いい歌じゃん」');
  await d.say('narr', '年上の子たちは、つまらなそうに 行ってしまった。\nその子は、ベンチにすわって、最後まで 聴いてくれた。');
  d.face(H, 0.3);
  await d.say('me', '「……もう1回、きいていい?」');
  await d.say(H, '「……うん!」');
  await d.say('narr', 'それが、男の子の、はじめてのお客さんだった。');
  await d.say('narr', '次の週、男の子は 遠くの町へ引っこした。\nお礼は、言えないままだった。');
  // ---- 楽屋 ----
  d.hideBox(); await d.fade(true, 0.9);
  fx.sepia && fx.sepia(false); d.scale(H, 1, true); fx.outfit && fx.outfit('paid:idol_hikari');
  d.hour(18);
  { const R = d.room('dressing'), [hx, hz] = R(3.0, 2.3), [mx, mz] = R(6.0, 5.0); d.place(H, hx, hz, P); d.place('me', mx + 300, mz + 300, 0); }
  d.caption('ライブの前・楽屋');
  d.shot(H, null, { yaw: 0.5, dist: 3.0, h: 1.8, look: 1.3 });
  await d.fade(false, 0.9);
  d.caption('');
  await d.say('narr', '鏡の前。');
  await d.say(H, '「……ボクは女の子。みんなのアイドル」');
  await d.say(H, '「あの日のボクは、もういない」');
  await d.say(H, '「……だから、気づかれなくていい」');
  await d.say('narr', 'ヒカリは、小さく息をすって、楽屋を出た。');
  // ---- ビーチのライブ ----
  d.hideBox(); await d.fade(true, 0.9);
  d.hour(19.5); fx.beach && fx.beach(true, true);
  d.set(H, { y: STH }); d.place(H, BX + ST[0], BZ + ST[1] + 0.2, 0);
  d.place('me', BX + ST[0], BZ + ST[1] + 5.4, P);
  d.caption('ビーチライブ');
  d.shot(H, null, { yaw: 0.25, dist: 8, h: 2.6, look: 1.9 });
  await d.fade(false, 1.0);
  d.caption('');
  await d.say(H, '「みんなー! 来てくれて、ありがとー!」');
  await d.say(H, '「聞いてください。『かまってチャンク』!」');
  d.hideBox(); fx.dance && fx.dance(true); fx.song && fx.song('short');
  d.shot(H, null, { yaw: 0.15, dist: 5.5, h: 2.2, look: 1.8 });
  await d.wait(9);
  d.shot('me', H, { yaw: 1.0, dist: 7, h: 2.4, look: 1.4 });
  d.caption('ヒカリは、何度も いちばん前の席を見た。');
  await d.wait(8);
  d.caption('');
  d.shot(H, null, { yaw: -0.3, dist: 6, h: 2.0, look: 1.8 });
  await d.wait(8);
  fx.dance && fx.dance(false); fx.song && fx.song(null);
  d.shot('me', H, { yaw: 1.0, dist: 6, h: 2.2, look: 1.4 });
  await d.say(H, '「ありがとー! ……いちばん前のキミも、ありがとね!」');
  await d.say('me', '「……もう1回、きいていい?」');
  await d.say('narr', 'ヒカリは、わらいながら 目をこすった。');
  await d.say(H, '「……うん。何回でも」');
  // ---- おわり ----
  d.hideBox(); await d.fade(true, 0.9);
  fx.beach && fx.beach(true, false); d.set(H, { y: 0 });
  d.hour(21); d.place(H, BX + 18, BZ + 4, 0); d.place('me', BX + 300, BZ + 300, 0);
  d.shot(H, null, { yaw: 0.35, dist: 5, h: 1.8, look: 1.2 });
  await d.fade(false, 1.0);
  await d.say('narr', 'ライブのあと。\nだれもいない浜辺で、ヒカリは 海を見ていた。');
  await d.say(H, '「……ずるいなぁ。\nまた、同じこと 言うんだもん」');
  await d.say('narr', '今日もヒカリは、町のアイドル。\nファン1号の席は、いつも いちばん前。');
  await d.friend(H);
  await d.endCard('ヒカリ', 'おしまい');
}
