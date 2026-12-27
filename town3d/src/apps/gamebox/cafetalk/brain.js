// カフェの英会話(お試し)の「頭」。AIは使わない。聞き取った英語から言葉を拾って、決まった返事を選ぶだけ(画面・3Dのことは何も知らない)
export const MENU = {   // re: 音声認識がよく書きまちがえる形も入れてある
  coffee: { a: 'a coffee', pl: 'coffees', ja: 'コーヒー', icon: '☕', price: 3, like: ["It's a little bitter, and it smells great.", "少し苦くて、とてもいい香りですよ。"], drink: 1, re: 'coffees?|copy|cofee|covfefe' },
  latte: { a: 'a latte', pl: 'lattes', ja: 'ラテ', icon: '🥛', price: 4, like: ["It's creamy and not too strong.", "まろやかで、強すぎない味ですよ。"], drink: 1, re: 'lattes?|late|lotte|lottie|ladder|latter|lattice' },
  tea: { a: 'a tea', pl: 'teas', ja: '紅茶', icon: '🫖', price: 3, like: ["It's light, and a little sweet.", "すっきりして、少し甘い味ですよ。"], drink: 1, re: 'teas?|tee' },
  juice: { a: 'an orange juice', pl: 'orange juices', ja: 'オレンジジュース', icon: '🍊', price: 4, like: ["It's fresh and a little sour.", "しぼりたてで、少しすっぱいですよ。"], drink: 1, re: 'orange juices?|orange|juices?' },
  donut: { a: 'a donut', pl: 'donuts', ja: 'ドーナツ', icon: '🍩', price: 2, like: ["It's soft and really sweet.", "ふわふわで、とても甘いですよ。"], re: 'donuts?|doughnuts?|do nuts?' },
  cake: { a: 'a piece of cake', pl: 'cakes', ja: 'ケーキ', icon: '🍰', price: 5, like: ["It's light, and not too sweet.", "軽くて、甘すぎない味ですよ。"], re: 'cakes?' },
  sandwich: { a: 'a sandwich', pl: 'sandwiches', ja: 'サンドイッチ', icon: '🥪', price: 6, like: ["It's big! It has ham, egg, and cheese.", "大きいですよ! ハムと卵とチーズが入っています。"], re: 'sandwich(?:es)?|sand witch' },
  cookie: { a: 'a cookie', pl: 'cookies', ja: 'クッキー', icon: '🍪', price: 2, like: ["It's crispy, with lots of chocolate.", "サクサクで、チョコがたっぷりですよ。"], re: 'cookies?' },
};
const IDS = Object.keys(MENU), ANY = IDS.map(k => MENU[k].re).join('|');
const RE = Object.fromEntries(IDS.map(k => [k, new RegExp(`\\b(?:${MENU[k].re})\\b`)]));
const SIZE = { small: /\b(small|smaller|s size)\b/, medium: /\b(medium|middle|regular|m size|m)\b/, large: /\b(large|big|bigger|l size|l)\b/ };
const SIZE_JA = { small: 'S', medium: 'M', large: 'L' };
const NOT = new RegExp(`\\b(?:not|no|without|instead of|don't want|don't need|don't like)\\s+(?:a |an |the |any )?(?:(?:small|medium|large) )?(?:${ANY})\\b`, 'g');
const QTY = new RegExp(`\\b(two|2|three|3)\\s+(?:(?:small|medium|large|big) )?(?:${ANY})\\b`);
const LIST = 'We have coffee, lattes, tea, orange juice, donuts, cake, sandwiches, and cookies.', LIST_JA = 'コーヒー、ラテ、紅茶、オレンジジュース、ドーナツ、ケーキ、サンドイッチ、クッキーがあります。';

export const clean = s => String(s || '').toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
export function hear(raw) {
  const t = clean(raw), s = t.replace(NOT, ' '), h = { raw: String(raw || '').trim(), t };
  h.items = IDS.filter(k => RE[k].test(s));
  const z = s.replace(/'\w+/g, ''); h.size = Object.keys(SIZE).find(k => SIZE[k].test(z)) || null;   // I'm の m を、Mサイズと取らない
  const q = s.match(QTY); h.qty = q ? (/two|2/.test(q[1]) ? 2 : 3) : 1;
  h.where = /\b(to|two|2|too|the) ?go\b|\btogo\b|\btake ?(it )?(out|away|home)\b|\btaking (it )?(out|away|home)\b/.test(t) ? 'go' : /\b(for|four|4|from) ?(here|hear|hair)\b|\beat(ing)? (in|here|it here)\b|\bdine in\b|\bstay(ing)?\b|\b(in|right) here\b|^(yes |yeah )?here( please)?$/.test(t) ? 'here' : null;
  h.polite = /\bplease\b|\b(can|could|may) (i|we|you)\b|\b(i'd|i would|we'd) (like|love)\b|\bi'll (have|take|get|go)\b|\blet me (have|get)\b|\bcan't i\b/.test(t);
  h.blunt = /\b(give me|gimme|i want)\b/.test(t);
  h.yes = /\b(yes|yeah|yep|yup|sure|ok|okay|of course|sounds good|why not|i am|it is)\b/.test(t);
  h.no = /\b(no|nope|not|nah|i'm good|i'm fine|i'm okay|that's all|that's it|that's everything|nothing|never mind)\b/.test(t);
  h.thanks = /\b(thank|thanks|thank you|you too|bye|goodbye|see you|have a (good|nice|great)|cheers)\b/.test(t);
  h.hello = /\b(hello|hi|hey|good (morning|afternoon|evening))\b/.test(t);
  h.how = /\bhow are you\b|\bhow's it going\b|\bhow are you doing\b/.test(t);
  h.again = /\b(pardon|sorry|excuse me|say (that|it) again|one more time|once more|repeat|speak slow(ly|er)?|more slowly|slower|what did you say|i don't understand|didn't catch)\b/.test(t);
  h.rec = /\b(recommend|recommendation|suggest|popular|best|favorite|what's good|what is good)\b/.test(t);
  h.price = /\bhow much\b|\bprice\b|\bcost\b/.test(t);
  h.like = /\b(what'?s|what is|what are)\b.*\blike\b|\bhow('?s| is| does)\b.*\b(taste|cake|donut|doughnut|sandwich|cookie|tea|coffee|latte|juice)\b/.test(t) && !/\bwould you\b/.test(t);
  h.favor = /\b(?:could|can|would) you (?:please )?(?:warm|heat|worm|cut|put|add|make|pack)\b/.test(t); h.water = /\bwater\b/.test(t);
  h.menu = /\b(what (do|kind|kinds|drinks|food|size|sizes)|what's on|menu|do you have (any)?thing)\b/.test(t);
  const w = t.match(/\b(?:(?:can|could|may) (?:i|we) (?:have|get)|i'd like|i would like|i'll (?:have|take)|give me|i want|do you have)\s+(.+)$/);
  h.other = !!w && !h.items.length && !/^(it|that|this|one|some|please|a|the)?( please)?$/.test(w[1]);   // メニューにない物をたのんだ
  h.score = h.items.length * 3 + (h.size ? 2 : 0) + (h.where ? 2 : 0) + ['again', 'rec', 'price', 'menu', 'how', 'thanks', 'yes', 'no', 'polite'].filter(k => h[k]).length;
  return h;
}
// 音声認識の候補(いちばん自信のある順)から、いまの場面で通じるものを選ぶ
export function best(alts, step) {
  const L = (Array.isArray(alts) ? alts : [alts]).filter(Boolean).map(hear); if (!L.length) return null;
  const v = h => h.score + (step === 'size' && h.size ? 5 : 0) + (step === 'where' && h.where ? 5 : 0) + ((step === 'cookie' || step === 'first') && (h.yes || h.no) ? 4 : 0);
  return L.reduce((a, b) => (v(b) > v(a) ? b : a));
}

const L = (en, ja) => ({ en, ja });
const EVENTS = ['soldout', 'cookie', 'first', 'none'];
// 会話の目的。need=伝わればいいこと、ask=先に聞いてみること
export const MISSIONS = [
  { ja: 'ラテのMサイズを、持ち帰りで買おう', need: { drink: 'latte', size: 'medium', where: 'go' } },
  { ja: '紅茶のLサイズを、店内で飲もう', need: { drink: 'tea', size: 'large', where: 'here' } },
  { ja: 'コーヒーのSとドーナツを、店内で', need: { drink: 'coffee', size: 'small', food: 'donut', where: 'here' } },
  { ja: 'オレンジジュースのMとサンドイッチを、持ち帰りで', need: { drink: 'juice', size: 'medium', food: 'sandwich', where: 'go' } },
  { ja: 'ケーキがどんな感じか聞いてから、店内で食べよう', need: { food: 'cake', where: 'here' }, ask: 'like' },
  { ja: 'おすすめを聞いてから、好きな飲み物を持ち帰ろう', need: { drink: 'any', where: 'go' }, ask: 'rec' },
  { ja: 'サンドイッチの値段を聞いてから、持ち帰りで買おう', need: { food: 'sandwich', where: 'go' }, ask: 'price' },
];
const ASK_JA = { like: '「どんな感じ?」と聞く', rec: 'おすすめを聞く', price: '値段を聞く' }, WHERE_JA = { go: '持ち帰り', here: '店内' };
export function createTalk(rnd = Math.random, ev, mission) {
  const pick = a => a[Math.floor(rnd() * a.length)];
  const S = { step: 'order', drink: null, foods: [], size: null, qty: 1, where: null, event: ev || pick(EVENTS), sold: null, extra: false, named: false, asked: {}, miss: 0, log: [], done: false, line: null }, need = mission?.need || { drink: 'latte', size: 'medium', where: 'go' };
  const ASK = {
    order: () => L('What can I get for you?', 'ご注文は?'),
    size: () => L('What size would you like? Small, medium, or large?', 'サイズはどうしますか? S、M、L がありますよ。'),
    cookie: () => L('Would you like a cookie with that?', 'ご一緒にクッキーはいかがですか?'),
    first: () => L('By the way, is this your first time here?', 'ところで、ここは初めてですか?'),
    where: () => L('For here, or to go?', '店内で? それともお持ち帰り?'),
    else: () => L('Anything else?', 'ほかには、よろしいですか?'),
    name: () => L('Can I get a name for the order?', 'お名前を、うかがえますか?'),
    bye: () => L('Here you go. Have a nice day!', 'はい、どうぞ。よい一日を!'),
  };
  const one = k => MENU[k].a.replace(/^a /, S.size && MENU[k].drink ? `a ${S.size} ` : 'a ').replace(/^an /, S.size && MENU[k].drink ? `a ${S.size} ` : 'an ');
  const num = { 2: 'two', 3: 'three' };
  const nameD = () => (S.qty > 1 ? `${num[S.qty]} ${S.size ? S.size + ' ' : ''}${MENU[S.drink].pl}` : one(S.drink));
  const order = () => [S.drink && nameD(), ...S.foods.map(k => MENU[k].a)].filter(Boolean);
  const join = a => (a.length < 2 ? a[0] || '' : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  const orderJa = () => [S.drink && `${MENU[S.drink].ja}${S.size ? `(${SIZE_JA[S.size]})` : ''}${S.qty > 1 ? ` ${S.qty}つ` : ''}`, ...S.foods.map(k => MENU[k].ja)].filter(Boolean).join('と');
  const total = () => (S.drink ? (MENU[S.drink].price + (S.size === 'large' ? 1 : 0)) * S.qty : 0) + S.foods.reduce((n, k) => n + MENU[k].price, 0);
  const add = (...p) => L(p.filter(Boolean).map(x => x.en).join(' '), p.filter(Boolean).map(x => x.ja).join(' '));
  const out = (line, o = {}) => { S.line = line; return { say: line, step: S.step, done: S.done, ...o }; };
  const ask = (...pre) => add(...pre, ASK[S.step]());
  function next(...pre) {   // うまっていない所を、順に聞く
    if (!S.drink && !S.foods.length) S.step = 'order';
    else if (S.drink && !S.size) S.step = 'size';
    else if (S.event === 'cookie' && !S.foods.includes('cookie')) { S.event = 'none'; S.step = 'cookie'; }
    else if (!S.extra) { S.extra = true; S.step = 'else'; }
    else if (S.event === 'first') { S.event = 'none'; S.step = 'first'; }
    else if (!S.where) S.step = 'where';
    else if (!S.named) { S.step = 'name'; const n = total(); S.miss = 0; return out(ask(...pre, L(`So, ${join(order())}${S.where === 'go' ? ', to go' : ''}. That'll be ${n} dollars.`, `${orderJa()}${S.where === 'go' ? '、お持ち帰り' : ''}ですね。${n}ドルです。`)), { ok: true }); }
    else { S.step = 'bye'; S.miss = 0; return out(ask(...pre), { ok: true, serve: S.drink || S.foods[0] }); }
    S.miss = 0; return out(ask(...pre), { ok: true });
  }
  // お手本(その場面で言うといい文)
  function model() {
    const alt = S.sold === 'latte' ? 'coffee' : 'latte', cap = x => x[0].toUpperCase() + x.slice(1);
    const want = need.drink && need.drink !== 'any' ? need.drink : need.drink ? alt : need.food, k = want === S.sold ? alt : want, f = need.food && !S.foods.includes(need.food) && S.sold !== need.food ? need.food : null;
    return { order: () => (mission?.ask && !S.asked[mission.ask] ? { like: L(`What's the ${need.food} like?`, `${MENU[need.food || 'cake'].ja}は、どんな感じですか?`), rec: L('What do you recommend?', 'おすすめは何ですか?'), price: L(`How much is the ${need.food}?`, `${MENU[need.food || 'cake'].ja}は、いくらですか?`) }[mission.ask] : S.sold ? L(`Then I'll have ${MENU[k].a}, please.`, `じゃあ、${MENU[k].ja}にします。`) : L(`Can I get ${MENU[k].a}, please?`, `${MENU[k].ja}をください。`)),
      size: () => L(`${cap(need.size || 'medium')}, please.`, `${SIZE_JA[need.size || 'medium']}でお願いします。`), else: () => (f ? L(`And ${MENU[f].a}, please.`, `あと、${MENU[f].ja}もお願いします。`) : L("That's all, thanks.", 'それで全部です。')),
      cookie: () => (f === 'cookie' ? L('Yes, please.', 'はい、お願いします。') : L("I'm good, thanks.", 'けっこうです。ありがとう。')), first: () => L('Yes, it is. I love this place.', 'はい、初めてです。いいお店ですね。'),
      where: () => (need.where === 'here' ? L('For here, please.', '店内でお願いします。') : L('To go, please.', '持ち帰りでお願いします。')), name: () => L("It's Ken.", 'ケンです。'), bye: () => L('Thank you. You too!', 'ありがとう。あなたもね!') }[S.step]();
  }
  // 目的のうち、伝わったもの(画面の札と、終わりのまとめに使う)
  function goals() {
    const G = [], got = k => (MENU[k]?.drink ? S.drink === k : S.foods.includes(k)), has = k => got(k) || (S.sold === k && !!(S.drink || S.foods.length)), lab = k => (S.sold === k ? `${MENU[k].ja}→ほかの物` : MENU[k].ja);
    if (mission?.ask) G.push({ ja: ASK_JA[mission.ask], ok: !!S.asked[mission.ask] });
    if (need.drink) G.push(need.drink === 'any' ? { ja: '好きな飲み物', ok: !!S.drink } : { ja: lab(need.drink), ok: has(need.drink) });
    if (need.size) G.push({ ja: SIZE_JA[need.size] + 'サイズ', ok: S.size === need.size || (S.sold === need.drink && !S.drink && S.foods.length > 0) });
    if (need.food) G.push({ ja: lab(need.food), ok: has(need.food) });
    if (need.where) G.push({ ja: WHERE_JA[need.where], ok: S.where === need.where });
    return G;
  }
  const TIP = { order: '飲み物か食べ物をたのんでみよう', size: 'サイズ(S・M・L)を伝えよう', cookie: 'クッキーがいるか、いらないかを答えよう', first: 'このお店が初めてかどうか、答えよう', where: 'ここで食べるか、持ち帰るかを伝えよう', else: 'ほかにもたのむか、「それで全部」と伝えよう', name: '呼んでほしい名前を、短く伝えよう', bye: 'お礼を言って、お店を出よう' };
  const BJA = { cookie: b => (/^No/.test(b) ? 'いいえ、けっこうです。' : 'はい、お願いします。'), bye: () => 'ありがとう。あなたもね!', where: () => '持ち帰りでお願いします。', size: b => ({ S: 'S', M: 'M', L: 'L' }[b[0]] || '') + 'でお願いします。', order: b => (/^No/.test(b) ? 'いいえ、大丈夫です。ありがとう。' : IDS.filter(k => b.includes(MENU[k].a.replace(/^an? /, '')) || (S.drink === k && RE[k].test(clean(b)))).map(k => MENU[k].ja).join('と') + 'をください。') };
  const note = (h, better) => S.log.push({ step: S.step, q: S.line?.en || '', you: h.raw, better: better || null, ja: better ? (BJA[/^Can I/.test(better) ? 'order' : /, please\.$/.test(better) && /^(Small|Medium|Large)/.test(better) ? 'size' : /^To go/.test(better) ? 'where' : S.step]?.(better) || '') : '' });
  function reply(alts) {
    const h = best(alts, S.step); if (!h || !h.t || S.done) return null;
    const at = S.step, info = h.items.length || h.size || h.where;
    // --- 名前は、何と言ってもらってもいい(聞きまちがえた名前で呼ばない) ---
    if (at === 'name' && !h.again && !h.price && !h.how) { note(h); S.named = true; return next(L('Thanks! One moment, please.', 'ありがとうございます! 少々お待ちください。')); }
    // --- 店員さんへの質問 ---
    if (h.like) { const k = h.items[0] || S.offer || S.drink || S.foods[0]; if (k) { note(h); S.asked.like = true; return out(ask(L(...MENU[k].like)), { ok: true }); } }
    if (h.water && !h.items.length) { note(h); return out(ask(L("Sure! I'll get you some water.", 'はい! お水をお持ちしますね。')), { ok: true }); }
    if (h.favor && !info) { note(h); return out(ask(L('Sure, no problem!', 'はい、大丈夫ですよ!')), { ok: true }); }
    if (h.price && !(h.where || h.size && at === 'size')) { note(h); S.asked.price = true; const k = h.items[0] || S.drink || S.foods[0]; return out(ask(k ? L(`${one(k).replace(/^./, c => c.toUpperCase())} is ${MENU[k].price + (S.size === 'large' && MENU[k].drink ? 1 : 0)} dollars.`, `${MENU[k].ja}は${MENU[k].price + (S.size === 'large' && MENU[k].drink ? 1 : 0)}ドルです。`) : L('Drinks are 3 or 4 dollars.', '飲み物は3ドルか4ドルです。')), { ok: true }); }
    if (h.rec && at === 'order') { note(h); S.asked.rec = true; const k = S.sold === 'latte' ? 'coffee' : 'latte'; return out(add(L(`I'd go with the ${k}. It's really good today. Would you like one?`, `${MENU[k].ja}がおすすめ。今日はとってもおいしいですよ。いかがですか?`)), { ok: true, offer: (S.offer = k) }); }
    if (h.menu && !info) { note(h); return out(at === 'size' ? L('We have small, medium, and large.', 'S、M、Lがありますよ。') : ask(L(LIST, LIST_JA)), { ok: true }); }
    if (h.again && !info) { S.log.push({ step: at, q: S.line?.en || '', you: h.raw, better: null, good: '聞き返せた!' }); return out(S.line, { ok: true, slow: true }); }
    if (h.how && !info) { note(h); return out(ask(L("I'm doing great, thanks for asking!", '元気ですよ、聞いてくれてありがとう!')), { ok: true }); }
    // --- 注文をうめる ---
    let changed = null, better = null, items = h.items;
    if (at === 'order' && S.offer && h.yes && !h.no && !items.length) items = [S.offer];
    if (/\bthat's (all|it|everything)\b/.test(h.t)) S.extra = true;   // 「それで全部」と先に言われたら、「ほかには?」は聞かない
    if (at === 'else' && !items.length && !h.where && !h.size) {
      if (h.no) { note(h); return next(L('Okay!', 'はい!')); }
      if (h.yes) { note(h); return out(L('Sure! What would you like?', 'はい! 何にしますか?'), { ok: true }); }
    }
    if (at === 'cookie') items = items.filter(k => k !== 'cookie');   // クッキーの返事は、下の「はい・いいえ」で見る
    if (items.length && at !== 'bye') {
      if (S.sold && items.includes(S.sold)) { S.miss++; note(h); return out(L(`Sorry, no ${MENU[S.sold].pl} today. How about something else?`, `ごめんなさい、今日は${MENU[S.sold].ja}がないんです。ほかの物はいかがですか?`), { ok: true }); }
      if (S.event === 'soldout') { const k = items[0]; S.event = 'none'; S.sold = k; note(h, !h.polite ? `Can I get ${MENU[k].a}, please?` : null); if (h.where) S.where = h.where; if (h.size) S.size = h.size; S.step = 'order'; S.offer = null; return out(L(`Oh, I'm so sorry! We're out of ${MENU[k].pl === 'cakes' ? 'cake' : MENU[k].pl} today. Would you like something else?`, `あっ、ごめんなさい! 今日は${MENU[k].ja}が売り切れなんです。ほかの物はいかがですか?`), { ok: true, oops: true }); }
      const d = items.find(k => MENU[k].drink); if (d) { if (S.drink && S.drink !== d) changed = d; S.drink = d; S.qty = h.qty; }
      for (const k of items) if (!MENU[k].drink && !S.foods.includes(k)) S.foods.push(k);
      if (at === 'order' && !h.polite) better = `Can I get ${join(order())}, please?`;
    }
    if (h.size && at !== 'bye') { if (/\b(middle|m size|m|s size|l size|l)\b/.test(h.t)) better = `${h.size[0].toUpperCase() + h.size.slice(1)}, please.`; S.size = h.size; }
    if (h.where && at !== 'bye') { S.where = h.where; if (h.where === 'go' && /\btake|taking/.test(h.t)) better = 'To go, please.'; }
    const got = items.length || (h.size && S.drink) || (h.where && (S.drink || S.foods.length)), nice = h.polite ? L(pick(['Sure!', 'Of course!', 'Absolutely!']), 'かしこまりました!') : L('Okay.', 'はい。');
    if (at === 'bye') { note(h, h.thanks ? null : 'Thank you. You too!'); S.done = true; return out(h.thanks ? L("You're welcome! See you again!", 'どういたしまして! また来てくださいね!') : L('Thanks for coming! See you again!', 'ご来店ありがとう! また来てくださいね!'), { ok: true }); }
    if (at === 'cookie' && !(h.where && !h.yes && !h.no)) {
      if (h.no || h.yes || h.polite || h.items.includes('cookie')) {
        const n = h.no && !(h.yes && !/\bno\b/.test(h.t)); note(h, n ? (/\bthank/.test(h.t) || /i'm (good|fine|okay)/.test(h.t) ? null : 'No, thank you.') : h.polite ? null : 'Yes, please.');
        if (!n) S.foods.push('cookie'); return next(n ? L('No problem.', '大丈夫ですよ。') : L('Great choice!', 'いいですね!'));
      }
    }
    if (at === 'first' && (h.yes || h.no || /\b(first|time|before|often|every|always|second|usually)\b/.test(h.t))) { const n = h.no || /\b(before|often|every|always|second|usually)\b/.test(h.t); note(h); return next(n ? L('Oh, welcome back!', 'あら、おかえりなさい!') : L("Welcome! I hope you like it here.", 'ようこそ! 気に入ってもらえるとうれしいです。')); }
    if (got) { note(h, better); S.offer = null; return next(changed ? L(`Sure, ${MENU[changed].a} instead.`, `では、${MENU[changed].ja}に変えますね。`) : nice); }
    if (at === 'order') {
      if (S.sold && h.no) { note(h, "No, that's okay. Thank you."); S.done = true; return out(L('No problem. Come back anytime!', 'わかりました。またいつでも来てくださいね!'), { ok: true }); }
      if (S.sold && h.yes) { note(h); return out(ask(L('Great!', 'よかった!')), { ok: true }); }
      if (S.offer && h.no) { S.offer = null; note(h); return out(ask(L('No problem.', '大丈夫ですよ。')), { ok: true }); }
      if (h.other) { S.miss++; note(h); return out(L("Sorry, we don't have that here. " + LIST, 'ごめんなさい、それは置いてないんです。' + LIST_JA), { ok: true }); }
      if (h.hello || h.thanks || h.no) { note(h); return out(ask(h.no ? L('No problem, take your time.', '大丈夫、ゆっくり選んでくださいね。') : L('Hi there!', 'こんにちは!')), { ok: true }); }
    }
    // --- 通じなかった: 1回目は聞き返す、2回目はゆっくり言い直してヒント、3回目からはお手本 ---
    S.miss++; const again = { order: L('What would you like?', '何にしますか?'), size: L('Small, medium, or large?', 'S、M、Lのどれにしますか?'), cookie: L('Would you like a cookie? Yes or no?', 'クッキーはいりますか?'), first: L('Is this your first time here?', 'ここは初めてですか?'), where: L('Will you eat here, or take it home?', 'ここで食べますか? 持って帰りますか?'), else: L('Would you like anything else?', 'ほかに、何かいりますか?') }[at] || S.line;
    const line = add(S.miss === 1 ? L(pick(['Sorry?', 'Pardon me?', 'Sorry, what was that?']), 'ごめんなさい、もう一度いいですか?') : L("Sorry, I didn't catch that.", 'ごめんなさい、聞き取れませんでした。'), again);
    return out(line, { ok: false, slow: S.miss > 1, hint: Math.min(2, S.miss - 1) });
  }
  return { S, goals, start: () => out(add(L(pick(['Hi! Welcome!', 'Hello! Welcome to our cafe!', 'Hi there!']), 'こんにちは! いらっしゃいませ!'), ASK.order())), reply, model, tip: () => TIP[S.step], total, orderJa };
}
