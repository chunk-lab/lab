// カフェの練習の中身と判定(画面・3Dのことは何も知らない)。場面を増やすときは、この形で「相手の定番」と「自分の言い回し」を書く
import { hear, clean } from './brain.js';

// 相手(店員さん)が言う定番フレーズ。聞いて分かって、返せればいい。why=なぜそう言うか、rep=返し方、ok=通じたか
export const PHRASES = [
  { k: 'order', en: 'What can I get for you?', ja: 'ご注文は?', why: '「あなたに、何を持ってきましょうか?」が元の形。お店に入ると、まずこれを聞かれるよ。', rep: [['Can I get a latte, please?', 'ラテをください。'], ['Can I have a minute?', 'ちょっと考えてもいいですか?']], ok: h => h.items.length || /\b(minute|moment|second|looking|not ready|recommend)\b/.test(h.t), tip: 'ほしい物を言うか、「ちょっと待って」と言ってみよう' },
  { k: 'size', en: 'What size would you like?', ja: 'サイズは、どうしますか?', why: 'would you like は「ほしいですか?」の、ていねいな言い方。What size がつくと「どのサイズが?」になるよ。', rep: [['Medium, please.', 'Mでお願いします。'], ['Small is fine.', 'Sでいいです。']], ok: h => h.size, tip: 'small / medium / large のどれかを言ってみよう' },
  { k: 'where', en: 'For here, or to go?', ja: '店内で? それとも、お持ち帰り?', why: '「ここ(here)で食べる用? 持って行く(go)用?」を短くした形。主役も動きもないけど、お店ではこれで決まり文句。', rep: [['For here, please.', '店内でお願いします。'], ['To go, please.', '持ち帰りでお願いします。']], ok: h => h.where, tip: 'For here か To go で答えてみよう' },
  { k: 'else', en: 'Anything else?', ja: 'ほかには、よろしいですか?', why: '「ほかに(else)何か(anything)?」だけ。Would you like が前に省略されているよ。', rep: [["That's all, thanks.", 'それで全部です。'], ['And a cookie, please.', 'あと、クッキーも。']], ok: h => h.no || h.items.length, tip: '「それで全部」か、もう1つたのんでみよう' },
  { k: 'out', en: "Sorry, we're out of lattes.", ja: 'ごめんなさい、ラテは売り切れです。', why: 'be out of 〜 で「〜を切らしている」。中身が外(out)に出ていって、もうない感じ。', rep: [["Then I'll have a coffee.", 'じゃあ、コーヒーにします。'], ["That's okay. Thank you.", '大丈夫です。ありがとう。']], ok: h => h.items.some(k => k !== 'latte') || h.no || h.thanks || h.yes || /\b(all right|alright|no problem|then)\b/.test(h.t), tip: 'ほかの物にするか、「大丈夫」と言ってみよう' },
  { k: 'name', en: 'Can I get a name for the order?', ja: 'お名前を、うかがえますか?', why: 'できあがった時に、名前で呼ぶため。本名でなくてもいいから、短い呼び名でOK。', rep: [["It's Ken.", 'ケンです。'], ['Mika.', 'ミカです。']], ok: h => h.t && !h.again, tip: "It's のあとに、呼んでほしい名前を言ってみよう" },
  { k: 'bye', en: 'Here you go.', ja: 'はい、どうぞ。', why: '物を手わたす時の、決まった言い方。「あなたが、ここへ行く」とは訳さないよ。', rep: [['Thank you!', 'ありがとう!'], ['Thanks. Have a nice day!', 'ありがとう。よい一日を!']], ok: h => h.thanks, tip: 'お礼を言ってみよう' },
];
// 会話のときだけ出てくるセリフの解説(店員さんのセリフの「解説」を押すと出る)
export const MORE = {
  cookie: { en: 'Would you like a cookie with that?', ja: 'ご一緒に、クッキーはいかがですか?', why: 'Would you like 〜? は、人に何かをすすめる時の形。with that は「その注文といっしょに」。', rep: [['Yes, please.', 'はい、お願いします。'], ["I'm good, thanks.", 'けっこうです。']] },
  first: { en: 'Is this your first time here?', ja: 'ここは初めてですか?', why: 'first time で「初めて」。お店の人が、話しかけるきっかけによく使うよ。', rep: [['Yes, it is.', 'はい、そうです。'], ["No, I come here often.", 'いいえ、よく来ます。']] },
};
export const noteOf = k => MORE[k] || PHRASES.find(p => p.k === k) || null;

// 自分が言う言い回し。strict=今日の形、loose=ほかの言い方でも通じる形、w=入れる言葉。ask=店員さんが先に言うセリフ
const F_GET = /\bcan i (get|have|got)\b/, F_WANT = /\b(can|could|may) (i|we)\b|\bi'?d (like|love)\b|\bi would like\b|\bi'?ll\b|\bi want\b|\bplease\b/;
const F_HAVE = /\b(i'?ll|i will|all|i'?d|aisle|isle) (have|take|get)\b|\bi have\b/, F_YOU = /\b(could|can|would|will) you\b/, F_LIKE = /\b(what'?s|what is|what are|what|how'?s|how is)\b.*\b(like|taste)\b|\bhow('?s| is)\b/, F_GOOD = /\bi'?m (good|fine|okay|ok|all set|full)\b|\bno,? thank/;
export const FRAMES = [
  { k: 'get', en: 'Can I get 〜?', ja: '〜をもらえる?', feel: '気軽に、ほしい時。お店でも友だちにも使えるよ。', head: 'Can I get', strict: F_GET, loose: F_WANT, items: [
    { t: 'copy', en: 'Can I get a latte?', ja: 'ラテをもらえますか?', w: /\b(lattes?|late|lotte|ladder|latter|lottie)\b/, say: 'a latte' },
    { t: 'swap', icon: '🫖', it: '紅茶', en: 'Can I get a tea?', ja: '紅茶をもらえますか?', w: /\b(teas?|tee|t)\b/, say: 'a tea' },
    { t: 'swap', icon: '🍰', it: 'ケーキ', en: 'Can I get a piece of cake?', ja: 'ケーキをもらえますか?', w: /\bcakes?\b/, say: 'a piece of cake' },
    { t: 'scene', icon: '💧', it: 'のどがかわいた。お水がほしいな。', en: 'Can I get some water?', ja: 'お水をもらえますか?', w: /\bwater\b/, say: 'some water' }] },
  { k: 'have', en: "I'll have 〜.", ja: '〜にします。', feel: 'メニューを見て「これに決めた!」という時。', head: "I'll have", strict: F_HAVE, loose: F_WANT, items: [
    { t: 'copy', en: "I'll have a coffee.", ja: 'コーヒーにします。', w: /\b(coffees?|copy|cofee)\b/, say: 'a coffee' },
    { t: 'swap', icon: '🍊', it: 'オレンジジュース', en: "I'll have an orange juice.", ja: 'オレンジジュースにします。', w: /\b(orange|juice)\b/, say: 'an orange juice' },
    { t: 'swap', icon: '🍪', it: 'クッキー', en: "I'll have a cookie.", ja: 'クッキーにします。', w: /\bcookies?\b/, say: 'a cookie' },
    { t: 'scene', icon: '🥪', it: '迷ったけど、サンドイッチに決めた!', en: "I'll have a sandwich.", ja: 'サンドイッチにします。', w: /\b(sandwich(es)?|sand witch)\b/, say: 'a sandwich' }] },
  { k: 'could', en: 'Could you 〜?', ja: '〜してもらえますか?', feel: '相手に、何かしてほしい時。ていねいで、だれにでも使えるよ。', head: 'Could you', strict: F_YOU, loose: /\bplease\b/, items: [
    { t: 'copy', en: 'Could you say that again?', ja: 'もう一度、言ってもらえますか?', w: /\b(again|repeat|once more|one more time)\b/, say: 'say that again' },
    { t: 'swap', icon: '🔥', it: '温める(warm it up)', en: 'Could you warm it up?', ja: '温めてもらえますか?', w: /\b(warm|heat|worm|war)\b/, say: 'warm it up' },
    { t: 'swap', icon: '✂️', it: '半分に切る(cut it in half)', en: 'Could you cut it in half?', ja: '半分に切ってもらえますか?', w: /\b(cut|half|cat)\b/, say: 'cut it in half' },
    { t: 'scene', icon: '💨', it: '店員さんが早口! ゆっくり話してほしい。', en: 'Could you speak more slowly?', ja: 'もっとゆっくり話してもらえますか?', w: /\b(slow|slowly|slower)\b/, say: 'speak more slowly' }] },
  { k: 'like', en: "What's 〜 like?", ja: '〜は、どんな感じ?', feel: 'まだ知らない物の、味やようすを聞く時。この like は「好き」ではなくて「〜のような」。', head: "What's … like?", strict: F_LIKE, loose: /\b(tell me about|how does)\b/, items: [
    { t: 'copy', en: "What's the cake like?", ja: 'ケーキは、どんな感じ?', w: /\b(cakes?|kick)\b/, say: 'the cake' },
    { t: 'swap', icon: '🥪', it: 'サンドイッチ', en: "What's the sandwich like?", ja: 'サンドイッチは、どんな感じ?', w: /\b(sandwich(es)?|sand witch)\b/, say: 'the sandwich' },
    { t: 'swap', icon: '🫖', it: '紅茶', en: "What's the tea like?", ja: '紅茶は、どんな感じ?', w: /\b(teas?|tee|t)\b/, say: 'the tea' },
    { t: 'scene', icon: '🍩', it: '初めて見るドーナツ。どんな味かな?', en: "What's the donut like?", ja: 'ドーナツは、どんな感じ?', w: /\b(donuts?|doughnuts?|do nuts?)\b/, say: 'the donut' }] },
  { k: 'good', en: "I'm good, thanks.", ja: 'けっこうです。ありがとう。', feel: 'いらない時の、感じのいい断り方。「私は、もう足りているよ」という気持ち。', head: "I'm good, thanks.", strict: F_GOOD, loose: /\b(no|not|nope|that's all|that's it)\b/, items: [
    { t: 'copy', en: "I'm good, thanks.", ja: 'けっこうです。ありがとう。' },
    { t: 'swap', icon: '🍪', it: 'すすめられたけど、いらない', ask: ['Would you like a cookie with that?', 'ご一緒に、クッキーはいかがですか?'], en: "I'm good, thanks.", ja: 'けっこうです。ありがとう。' },
    { t: 'scene', icon: '☕', it: 'もう、おなかいっぱい。', ask: ['Would you like some more coffee?', 'コーヒーのおかわりは、いかがですか?'], en: "I'm good, thanks.", ja: 'けっこうです。ありがとう。' }] },
];

// 練習の順番。card=説明 / reply=説明を見たすぐあとに返す / rush=声だけ聞いて返す / intro=言い回しの説明 / copy=まねする / swap=入れかえる / scene=場面だけ見て言う
export const phraseList = (P = PHRASES) => P.flatMap(p => [{ t: 'card', p, k: p.k }, { t: 'reply', p, k: p.k }]);
const RUSH = ['where', 'order', 'bye', 'else', 'size', 'name', 'out'];   // 覚えた順では出さない(決まった並び)
export const rushList = () => RUSH.map(k => ({ t: 'rush', k, p: PHRASES.find(p => p.k === k) }));
export const frameList = f => [{ t: 'intro', f, k: f.k }, ...f.items.map(i => ({ ...i, f, k: f.k }))];
// 会話でつまずいた所 → もどって練習する物
export function weakList(steps) {
  const F = new Set(), P = new Set();
  for (const s of steps) { if (s === 'order') F.add('get'); else if (s === 'cookie') F.add('good'); else if (PHRASES.some(p => p.k === s)) P.add(s); }
  return [...FRAMES.filter(f => F.has(f.k)).flatMap(frameList), ...phraseList(PHRASES.filter(p => P.has(p.k)))];
}
export const modelOf = i => (i.p ? { en: i.p.rep[0][0], ja: i.p.rep[0][1] } : { en: i.en, ja: i.ja });

// 声の候補のどれかで通じれば OK。通じなかったら、足りない所を1つだけ言う
export function judge(item, alts) {
  const L = [].concat(alts).filter(x => clean(x)); if (!L.length) return null;
  if (item.p) { const hit = L.find(a => item.p.ok(hear(a))); return hit ? { ok: true, you: hit, msg: '通じた!' } : { ok: false, you: L[0], msg: item.p.tip }; }
  const f = item.f, R = L.map(a => { const c = clean(a), w = !item.w || item.w.test(c), s = f.strict.test(c), l = s || f.loose.test(c); return { a, w, s, l, n: (w ? 2 : 0) + (s ? 2 : l ? 1 : 0) }; }), b = R.reduce((x, y) => (y.n > x.n ? y : x));
  if (b.w && b.l) return { ok: true, you: b.a, msg: b.s ? '通じた!' : `それでも通じるよ! 今日の形は「${f.head}」` };
  return { ok: false, you: b.a, msg: item.w && b.w ? `そこは聞こえたよ! 「${f.head}」の形にしてみよう` : item.w && b.l ? `「${f.head}」は言えてる! あとは「${item.say}」` : 'もう一度、ゆっくり言ってみよう' };
}
