// 場面ごとの中身を、画面(play.js)が使う同じ形にそろえる。カフェは brain.js / practice.js、ほかは台本(scenes/*.txt)
import { createTalk, MENU, MISSIONS } from './brain.js';
import { PHRASES, FRAMES, phraseList, rushList, frameList, weakList, noteOf, judge } from './practice.js';
import { createSceneTalk, buildDrills, judgeScene } from './scene.js';
const plan = (title, P, rush, F, last) => [{ a: 'p', ja: '定番フレーズをおぼえる', title, list: () => phraseList(P) }, { a: 'r', ja: '声だけで返す', title: '声だけで返す', list: rush }, ...F.map(f => ({ a: f.k, ja: f.en, title: f.en, frame: 1, list: () => frameList(f) })), { a: 'talk', ja: last }];

export const cafeHead = { id: 'cafe', icon: '☕', title: 'カフェで注文', cat: '買う・食べる', n: FRAMES.length + 3 };
export const cafeKit = () => ({
  ...cafeHead, title: 'カフェで英会話', src: 'カフェで英会話', role: '店員さん', lead: '', place: 'お店で注文', enter: 'お店に入る', go: '店員さんに話しかける', bow: 1, better: 'もっと自然に',
  head1: 'お店の定番フレーズ', text1: 'For here, or to go? など、店員さんの言葉が分かって、返せるように。', board: Object.values(MENU).map(m => `<span>${m.icon} ${m.a.replace(/^an? (piece of )?/, '')} $${m.price}</span>`).join(' '),
  plan: plan('お店の定番フレーズ', PHRASES, rushList, FRAMES, 'お店で注文する'), missions: MISSIONS, judge, note: noteOf, weak: weakList,
  blank: ({ f }) => (f.k === 'like' ? "What's ＿＿ like?" : f.k === 'good' ? '' : f.head + ' ＿＿' + (/[?]$/.test(f.en) ? '?' : '.')),
  talk: n => createTalk(Math.random, n ? undefined : 'none', MISSIONS[n % MISSIONS.length]), at: t => (t.S.step === 'order' && t.S.sold ? 'out' : t.S.step),
  end: (t, all) => (t.S.sold && !t.S.where ? ['売り切れ、残念!', 'でも、ちゃんと英語で断れたね。'] : [all ? '目的、達成!' : '注文できた!', t.orderJa() + ' ・ $' + t.total()]),
});
export function sceneKit(C) {
  const { phrases, frames } = buildDrills(C), order = phrases.map((p, i) => [(i * 3 + 2) % phrases.length, p]).sort((a, b) => a[0] - b[0]);   // 覚えた順では出さない(決まった並び)
  return {
    ...C, src: 'シチュエーション練習', place: '話してみる', enter: '会話を始める', go: '始める', bow: /店|係|ホテル|受付|案内所|美容師/.test(C.role), better: 'こんな言い方も', head1: '相手の定番フレーズ', text1: '相手の言葉が分かって、返せるように。',
    plan: plan('相手の定番フレーズ', phrases, () => order.map(([, p]) => ({ t: 'rush', k: p.k, p })), frames, '話してみる'), judge: judgeScene, note: k => phrases.find(p => p.k === k),
    weak: set => phraseList(phrases.filter(p => set.has(p.k))), blank: it => it.bl || '', talk: n => createSceneTalk(C, n), at: t => t.S.step,
    end: (t, all) => (all ? ['目的、達成!', '言いたいことが、ちゃんと伝わったね。'] : ['最後まで話せた!', 'つぎは、上の札を全部 ✅ にしてみよう。']),
  };
}
