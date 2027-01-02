// 家具のデータと、持ち物・家(部屋)・配置の保存。ショップと家のアプリで共有する。
// 家具を増やすときは ITEMS に1件足すだけ(build が見た目、w×d が床のマス数、cat がショップの分類)。
//   ふつうの家具 … 床に置く。どんな物の上にも置ける(重ねられる)
//   wall:true     … 壁にかける(ポスター・鏡・棚・窓・壁のあかり)。w は壁にそった幅。モデルは壁にふれる面が z=0、手前に出る
//   ceil:true     … 天井からつるす(ペンダントライト)
//   flat:true     … ラグ。いつも一番下に敷く
// 位置の単位は「半マス」(1マス=U=2)。真ん中にも置ける。
import heights from './furniture_heights.json' with { type: 'json' };
import { createStorage } from '../core/core.js';
import { SETS, FISH_SPEC } from './specimen.js';

export const U = 2;                 // 1マス = 2単位(半マス刻み)
export const WALL_H = 3.4;          // 壁・天井の高さ
export const MAX_OWN = 50;          // 同じ家具は50個まで
export const SIDE_MIN = 4, SIDE_MAX = 20;   // 部屋の一辺(マス)の下限・上限
export const ROOM = 6;              // はじめの部屋の広さ(6×6マス。2026-11-21 から。前に作った家はそのまま)
export const CATS = ['すべて', 'ねる・すわる', 'つくえ・しゅうのう', 'キッチン・おふろ', 'あかり', 'かべ', 'かざり'];

let builders;
export async function prepareFurniture() {
  builders ??= (await import('./furniture-art.js')).builders;
}
const draw = id => (...args) => {
  if (builders) return builders[id](...args);
  // Embedded rooms may open directly, without visiting the shop.
  return prepareFurniture().then(() => builders[id](...args)).catch(console.warn);
};
export const MEDALS = [3, 7, 14, 30, 60, 100, 200, 365];
// 原点が床の中心、正面は +z。大きさは w×d マス(1マス=1)。壁かけは「壁にふれる面が z=0」「幅の中心が x=0」。
export const ITEMS = [
  { id: 'bed', lie: 0.63, cat: 'ねる・すわる', name: 'ベッド', price: 700, w: 2, d: 3, build: draw('bed') },
  { id: 'sofa', sit: 0.4, cat: 'ねる・すわる', name: 'ソファ', price: 500, w: 3, d: 1, build: draw('sofa') },
  { id: 'lowtable', cat: 'つくえ・しゅうのう', name: 'ローテーブル', price: 300, w: 2, d: 1, build: draw('lowtable') },
  { id: 'dining', cat: 'つくえ・しゅうのう', name: 'ダイニングテーブル', price: 500, w: 2, d: 2, build: draw('dining') },
  { id: 'chair', sit: 0.45, cat: 'ねる・すわる', name: 'いす', price: 150, w: 1, d: 1, build: draw('chair') },
  { id: 'shelf', cat: 'つくえ・しゅうのう', name: '本だな', price: 400, w: 2, d: 1, build: draw('shelf') },
  { id: 'rug', cat: 'かざり', name: 'まるいラグ', price: 250, w: 3, d: 3, flat: true, build: draw('rug') },
  { id: 'lamp', cat: 'あかり', name: 'ランプ', price: 200, w: 1, d: 1, build: draw('lamp') },
  { id: 'plant', cat: 'かざり', name: '植木ばち', price: 150, w: 1, d: 1, build: draw('plant') },
  { id: 'tv', cat: 'つくえ・しゅうのう', name: 'テレビ', price: 800, w: 2, d: 1, build: draw('tv') },
  { id: 'bear', cat: 'かざり', name: 'くまのぬいぐるみ', price: 200, w: 1, d: 1, build: draw('bear') },
  { id: 'chest', cat: 'つくえ・しゅうのう', name: 'チェスト', price: 250, w: 1, d: 1, build: draw('chest') },
  { id: 'kotatsu', cat: 'つくえ・しゅうのう', name: 'こたつ', price: 600, w: 2, d: 2, build: draw('kotatsu') },
  // ---- ここから追加 ----
  { id: 'armchair', sit: 0.42, cat: 'ねる・すわる', name: 'ひじかけいす', price: 350, w: 1, d: 1, build: draw('armchair') },
  { id: 'desk', cat: 'つくえ・しゅうのう', name: 'つくえ', price: 450, w: 2, d: 1, build: draw('desk') },
  { id: 'fridge', cat: 'つくえ・しゅうのう', name: 'れいぞうこ', price: 600, w: 1, d: 1, build: draw('fridge') },
  { id: 'piano', cat: 'つくえ・しゅうのう', name: 'ピアノ', price: 1500, w: 2, d: 1, build: draw('piano') },
  { id: 'fireplace', cat: 'つくえ・しゅうのう', name: 'だんろ', price: 1200, w: 3, d: 1, build: draw('fireplace') },
  { id: 'bookstack', cat: 'かざり', name: '本のつみ木', price: 100, w: 1, d: 1, build: draw('bookstack') },
  { id: 'vase', cat: 'かざり', name: '花びん', price: 120, w: 1, d: 1, build: draw('vase') },
  { id: 'standmirror', cat: 'かざり', name: 'すがた見', price: 500, w: 1, d: 1, build: draw('standmirror') },
  // あかり
  { id: 'floorlamp', cat: 'あかり', name: 'フロアライト', price: 350, w: 1, d: 1, build: draw('floorlamp') },
  { id: 'candle', cat: 'あかり', name: 'キャンドル', price: 120, w: 1, d: 1, build: draw('candle') },
  { id: 'pendant', cat: 'あかり', ceil: true, name: 'ペンダントライト', price: 450, w: 1, d: 1, build: draw('pendant') },
  { id: 'walllight', cat: 'あかり', wall: true, name: 'ウォールライト', price: 300, w: 1, d: 1, y0: 1.9, build: draw('walllight') },
  { id: 'stringlight', cat: 'あかり', wall: true, name: 'イルミネーション', price: 350, w: 3, d: 1, y0: 2.6, build: draw('stringlight') },
  { id: 'neon', cat: 'あかり', wall: true, name: 'ネオンサイン', price: 650, w: 2, d: 1, y0: 1.7, build: draw('neon') },
  // かべ
  { id: 'poster', cat: 'かべ', wall: true, name: 'ポスター', price: 150, w: 1, d: 1, y0: 1.5, build: draw('poster') },
  { id: 'poster2', cat: 'かべ', wall: true, name: '星空ポスター', price: 180, w: 1, d: 1, y0: 1.5, build: draw('poster2') },
  { id: 'frame', cat: 'かべ', wall: true, name: 'がくぶち', price: 250, w: 1, d: 1, y0: 1.5, build: draw('frame') },
  { id: 'mirror', cat: 'かべ', wall: true, name: 'かべかけの鏡', price: 400, w: 1, d: 1, y0: 1.4, build: draw('mirror') },
  { id: 'wallshelf', cat: 'かべ', wall: true, name: 'かべ棚', price: 300, w: 2, d: 1, y0: 1.8, build: draw('wallshelf') },
  { id: 'clock', cat: 'かべ', wall: true, name: 'かけ時計', price: 200, w: 1, d: 1, y0: 2.2, build: draw('clock') },
  // ---- キッチン ----
  { id: 'stove', cat: 'キッチン・おふろ', name: 'コンロ', price: 450, w: 1, d: 1, build: draw('stove') },
  { id: 'sink', cat: 'キッチン・おふろ', name: '流し台', price: 550, w: 2, d: 1, build: draw('sink') },
  { id: 'counter', cat: 'キッチン・おふろ', name: 'キッチンカウンター', price: 400, w: 2, d: 1, build: draw('counter') },
  { id: 'cupboard', cat: 'キッチン・おふろ', name: '食器だな', price: 500, w: 1, d: 1, build: draw('cupboard') },
  { id: 'microwave', cat: 'キッチン・おふろ', name: '電子レンジ', price: 300, w: 1, d: 1, build: draw('microwave') },
  { id: 'kettle', cat: 'キッチン・おふろ', name: 'ケトル', price: 120, w: 1, d: 1, build: draw('kettle') },
  // ---- おふろ ----
  { id: 'bathtub', sit: 0.12, cat: 'キッチン・おふろ', name: 'バスタブ', price: 900, w: 2, d: 1, build: draw('bathtub') },
  { id: 'shower', cat: 'キッチン・おふろ', name: 'シャワー', price: 800, w: 1, d: 1, build: draw('shower') },
  { id: 'washbasin', cat: 'キッチン・おふろ', name: '洗面台', price: 500, w: 1, d: 1, build: draw('washbasin') },
  { id: 'bathmat', cat: 'キッチン・おふろ', name: 'バスマット', price: 100, w: 1, d: 1, flat: true, build: draw('bathmat') },
  { id: 'towelrack', cat: 'キッチン・おふろ', wall: true, name: 'タオルかけ', price: 150, w: 1, d: 1, y0: 1.1, build: draw('towelrack') },
  { id: 'bouquet', cat: 'かざり', noshop: true, name: 'そら君の花束', price: 0, w: 1, d: 1, build: draw('bouquet') },
  // ---- ドア(となりの部屋へ) ----
  { id: 'door', cat: 'かべ', wall: true, door: true, name: 'ドア', price: 300, w: 1, d: 1, y0: 0, build: draw('door') },
  { id: 'medal3', cat: 'かべ', wall: true, noshop: true, medal: 3, name: '3日連続メダル', price: 0, w: 1, d: 1, y0: 1.5, build: draw('medal3') },
  { id: 'medal7', cat: 'かべ', wall: true, noshop: true, medal: 7, name: '7日連続メダル', price: 0, w: 1, d: 1, y0: 1.5, build: draw('medal7') },
  { id: 'medal14', cat: 'かべ', wall: true, noshop: true, medal: 14, name: '14日連続メダル', price: 0, w: 1, d: 1, y0: 1.5, build: draw('medal14') },
  { id: 'medal30', cat: 'かべ', wall: true, noshop: true, medal: 30, name: '30日連続メダル', price: 0, w: 1, d: 1, y0: 1.5, build: draw('medal30') },
  { id: 'medal60', cat: 'かべ', wall: true, noshop: true, medal: 60, name: '60日連続メダル', price: 0, w: 1, d: 1, y0: 1.5, build: draw('medal60') },
  { id: 'medal100', cat: 'かべ', wall: true, noshop: true, medal: 100, name: '100日連続メダル', price: 0, w: 1, d: 1, y0: 1.5, build: draw('medal100') },
  { id: 'medal200', cat: 'かべ', wall: true, noshop: true, medal: 200, name: '200日連続メダル', price: 0, w: 1, d: 1, y0: 1.5, build: draw('medal200') },
  { id: 'medal365', cat: 'かべ', wall: true, noshop: true, medal: 365, name: '365日連続メダル', price: 0, w: 1, d: 1, y0: 1.5, build: draw('medal365') },
  { id: 'window', drape: 'windowDrape', cat: 'かべ', wall: true, name: 'まど', price: 500, w: 2, d: 1, y0: 1.0, build: draw('window') },
];
// 英語の釣り堀でもらうもの(お店では売らない)。標本はセットの数だけ、魚の標本は魚の数だけ
ITEMS.push({ id: 'tank', cat: 'かざり', name: '水槽', price: 1200, w: 2, d: 1, build: draw('tank') });
ITEMS.push(
  { id: 'tallwindow', drape: 'tallwindowDrape', cat: 'かべ', wall: true, name: '縦長のまど', price: 800, w: 2, d: 1, y0: 0.3, build: draw('tallwindow') },
  { id: 'partition', cat: 'かざり', name: 'パーテーション', price: 400, w: 2, d: 1, build: draw('partition') }
);
for (const s of SETS) ITEMS.push({ id: 'sp_' + s.id, cat: 'かざり', noshop: true, spec: s.id, name: `${s.look.name}の標本`, price: 0, w: 1, d: 1, build: draw('sp_' + s.id) });
for (const f of FISH_SPEC) ITEMS.push({ id: 'fs_' + f.id, cat: 'かざり', noshop: true, name: `${f.name}の標本`, price: 0, w: 1, d: 1, build: draw('fs_' + f.id) });
export const ITEM = Object.fromEntries(ITEMS.map(i => [i.id, i]));

// 新しい家具の高さは制作時に確定。標本は共通のびんの高さ。
export const heightOf = id => heights[id] ?? (id.startsWith('fs_') ? 0.81 : 0.69);
export const kindOf = id => (ITEM[id].wall ? 'wall' : ITEM[id].ceil ? 'ceil' : ITEM[id].flat ? 'flat' : 'floor');

// ---- 家(部屋)：コインで1列・1行ずつ広げる/ダイヤで広げる・部屋ごと増やす ----
// 部屋 {id, name, cols, rows, sx, sy(間取り図の上の場所), from(つながっている部屋)}
const ROOM_NAMES = ['リビング', 'ベッドルーム', '書斎', 'ダイニング', 'ゲストルーム', 'サンルーム', 'ギャラリー', 'ホール', 'シアタールーム', 'ライブラリー', 'ガレージ', 'テラス'];
export const ROOM_TYPES = [['', 'ふつう'], ['kitchen', 'キッチン'], ['bath', 'バスルーム']];
const ROOM_TYPE_NAME = { kitchen: 'キッチン', bath: 'バスルーム' };
const DEF_COST = { coinsPerLine: 3000, coinLines: 3, gemsPerRoom: 25 };   // 1列・1行: 最初の部屋だけコインで3回まで。あとはダイヤで部屋ごと・行と列それぞれ 1,2,4,8… / 部屋を増やす: 25,50,100…
const st = createStorage('town:furn:');
let _expire = null; export const onHouseRead = f => { _expire = f; };   // 借りた部屋の期限切れは、家を読むときに、その場で返す(タイマーで見張らない)
export const houseData = {
  get() {
    if (_expire) { const f = _expire; _expire = null; try { f(); } finally { _expire = f; } }
    const h = st.get('house');
    if (h && h.rooms && h.rooms.length) return h;
    // 前から遊んでいる人(家具を持っている・置いている)は、前の広さ(8×8)のまま。はじめての人だけ 6×6
    const old = (st.get('put') || st.get('inv') || st.get('room')) && !st.get('newHome'), n = old ? 8 : ROOM;
    const nh = { rooms: [{ id: 'r1', name: ROOM_NAMES[0], cols: n, rows: n, sx: 0, sy: 0, from: null }] }; st.set('house', nh); return nh;
  },
  save: v => st.set('house', v),
  room(id) { const h = this.get(); return h.rooms.find(r => r.id === id) || h.rooms[0]; },
  cost(c) { return Object.assign({}, DEF_COST, c || {}); },
  // 1列(1行)広げる値段: { coins: コイン(使えないとき null), gems: ダイヤ }
  linePrice(roomId, axis, c0) {
    const h = this.get(), r = h.rooms.find(x => x.id === roomId) || h.rooms[0], c = this.cost(c0), first = h.rooms[0] && r.id === h.rooms[0].id;
    return { coins: first && (r.cx || 0) < c.coinLines ? c.coinsPerLine : null, gems: 2 ** ((r.gx || {})[axis] || 0) };
  },
  // 部屋を増やす値段(借りている部屋は数えない): 25,50,100…
  roomPrice(c0) { const h = this.get(), n = h.rooms.filter(r => !r.rent).length; return this.cost(c0).gemsPerRoom * 2 ** Math.max(0, n - 1); },
  // 1列(axis 'cols')・1行('rows')広げる。via 'coins'|'gems'。広げるのは壁と反対側(家具は動かない)
  expand(roomId, axis, via, ctx) {
    const h = this.get(), r = h.rooms.find(x => x.id === roomId); if (!r) return 'へやが見つからないよ';
    if (r[axis] >= SIDE_MAX) return `これ以上は広げられないよ(${SIDE_MAX}マスまで)`;
    const c = this.cost(ctx.house);
    const pr = this.linePrice(roomId, axis, ctx.house);
    if (via === 'gems') { const need = pr.gems; if (!ctx.gems) return 'ダイヤが使えない場所だよ'; if (ctx.gems.get() < need) return `ダイヤが足りないよ(あと ${need - ctx.gems.get()})`; if (!ctx.gems.spend(need)) return 'ダイヤが足りないよ'; r.gx = r.gx || {}; r.gx[axis] = (r.gx[axis] || 0) + 1; }
    else if (pr.coins == null) return 'この部屋は、ダイヤで広げてね';
    else { if (ctx.wallet.get() < pr.coins) return `コインが足りないよ(あと ${pr.coins - ctx.wallet.get()})`; if (!ctx.wallet.spend(pr.coins, 'house')) return 'コインが足りないよ'; r.cx = (r.cx || 0) + 1; }
    r[axis]++; this.save(h); return '';
  },
  // 部屋を増やす(ダイヤだけ)。つながる部屋 parentId の空いている側(間取り図で)にくっつける
  addRoom(parentId, ctx) {
    if (!ctx.gems) return { err: 'ダイヤが使えない場所だよ' };
    const price = this.roomPrice(ctx.house), at = this.spot(parentId);
    if (!at) return { err: 'これ以上は つながらないよ' };
    if (ctx.gems.get() < price) return { err: `ダイヤが足りないよ(あと ${price - ctx.gems.get()})` };
    if (!ctx.gems.spend(price)) return { err: 'ダイヤが足りないよ' };
    return { room: this.putRoom(at, {}) };
  },
  // 新しい部屋を置ける場所(借りている部屋のとなりには、つなげない)
  spot(parentId) {
    const h = this.get(), base = h.rooms.filter(r => !r.rent), p = base.find(x => x.id === parentId) || base[0];
    const used = new Set(h.rooms.map(r => r.sx + ',' + r.sy)), sides = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    for (const r of [p, ...base]) for (const [dx, dy] of sides) if (!used.has((r.sx + dx) + ',' + (r.sy + dy))) return { r, sx: r.sx + dx, sy: r.sy + dy };
    return null;
  },
  // 部屋を作る(お金はここでは払わない)。spec: {name, cols, rows, type, rent}
  putRoom(at, spec) {
    const h = this.get(), n = h.rooms.length;
    const room = { id: 'r' + (Date.now().toString(36)) + Math.random().toString(36).slice(2, 4), name: spec.name || ROOM_NAMES[n] || `へや ${n + 1}`, cols: spec.cols || 6, rows: spec.rows || 6, sx: at.sx, sy: at.sy, from: at.r.id };
    if (spec.type) room.type = spec.type; if (spec.rent) room.rent = spec.rent; for (const k of ['wall', 'floor', 'cw', 'cf']) if (spec[k] != null) room[k] = spec[k];
    h.rooms.push(room); this.save(h); return room;
  },
  removeRoom(id) { const h = this.get(); h.rooms = h.rooms.filter(r => r.id !== id); this.save(h); },
  setType(roomId, type) { const h = this.get(), r = h.rooms.find(x => x.id === roomId); if (!r) return; const was = r.type || ''; r.type = type || ''; if (!r.name || ROOM_NAMES.includes(r.name) || r.name === ROOM_TYPE_NAME[was]) r.name = ROOM_TYPE_NAME[r.type] || r.name; this.save(h); },
  // かべ紙・床の色。own=true は自分で作った色(払ったので、その部屋でずっと使える)
  setColor(roomId, k, c, own = false) { const h = this.get(), r = h.rooms.find(x => x.id === roomId); if (!r) return; r[k] = c; if (own) r[k === 'wall' ? 'cw' : 'cf'] = c; this.save(h); },
  rename(roomId, name) { const h = this.get(), r = h.rooms.find(x => x.id === roomId); if (r) { r.name = String(name).slice(0, 10) || r.name; this.save(h); } },
};

// ---- 持ち物 {家具id: 個数} と、配置 [{uid, id, room, gx, gz, r}] (壁かけは {wall:'n'|'w', gx(壁にそった位置), y}) ----
export const furn = {
  inv: () => st.get('inv') || {},
  // 配置。むかしの保存(8×8・1マス単位)があれば、半マス単位に直して引き継ぐ
  placed() {
    let v = st.get('put');
    if (!v) {
      const old = st.get('room');
      v = Array.isArray(old) ? old.filter(p => p.id && !p.room).map(p => ({ uid: p.uid, id: p.id, room: 'r1', gx: p.gx * U, gz: p.gz * U, r: p.r || 0 })) : [];
      if (!Array.isArray(old) && !st.get('inv')) {   // はじめての人だけ、最初の部屋に机といすを置いておく(持ち物にも1つずつ入れる)
        v = [{ uid: 'init-desk', id: 'desk', room: 'r1', gx: 6, gz: 2, r: 0 }, { uid: 'init-chair', id: 'chair', room: 'r1', gx: 7, gz: 4, r: 2 }];
        st.set('inv', { desk: 1, chair: 1 }); st.set('newHome', 1);
      }
      st.set('put', v);
    }
    if (!st.get('chairFix')) { st.set('chairFix', 1); const c = v.find(p => p.uid === 'init-chair' && !p.r); if (c) { c.r = 2; st.set('put', v); } }   // 最初のいすの向きを180度反対に(1回だけ)
    return v.filter(p => ITEM[p.id]);
  },
  savePlaced: v => st.set('put', v),
  saveInv: v => st.set('inv', v),
  owned(id) { return this.inv()[id] || 0; },
  // 勉強を続けたメダル(もらった日数のリスト)を、持ち物に入れる。新しく入ったものを返す
  take(id) { const inv = this.inv(); if (inv[id] > 0) { inv[id]--; if (!inv[id]) delete inv[id]; this.saveInv(inv); return true; } const put = this.placed(), i = put.findIndex(p => p.id === id); if (i >= 0) { put.splice(i, 1); this.savePlaced(put); return true; } return false; },   // 混ぜて使った標本を消す(持ち物 → なければ置いてあるもの)
  give(id, n = 1) { const inv = this.inv(); inv[id] = (inv[id] || 0) + n; this.saveInv(inv); },
  grantMedals(days) { const inv = this.inv(), out = []; for (const n of days || []) { const id = 'medal' + n; if (ITEM[id] && !inv[id]) { inv[id] = 1; out.push(ITEM[id]); } } if (out.length) this.saveInv(inv); return out; },
  placedCount(id) { return this.placed().filter(p => p.id === id).length; },
  // カゴ {家具id: 個数}。お店を出ても残る。お金が減るのは「まとめて買う」を押したときだけ
  cart: () => { const c = st.get('cart') || {}, o = {}; for (const id in c) if (ITEM[id] && c[id] > 0) o[id] = c[id]; return o; },
  saveCart: v => st.set('cart', v),
  total(cart) { return Object.entries(cart).reduce((a, [id, n]) => a + ITEM[id].price * n, 0); },
  // カゴの数を変える(持っている数＋カゴの数が MAX_OWN を超えないように)。変えたあとの個数を返す
  setQty(id, n) {
    const cart = this.cart(); n = Math.max(0, Math.min(MAX_OWN - this.owned(id), n | 0));
    if (n) cart[id] = n; else delete cart[id]; this.saveCart(cart); return n;
  },
  // まとめて払う。足りなければ何も買わずに理由を返す(空文字なら成功)
  buyCart(wallet) {
    const cart = this.cart(), ids = Object.keys(cart);
    if (!ids.length) return 'カゴが空だよ';
    for (const id of ids) if (this.owned(id) + cart[id] > MAX_OWN) return `${ITEM[id].name}は${MAX_OWN}個までだよ`;
    const total = this.total(cart);
    if (wallet.get() < total) return `コインが足りないよ(あと ${total - wallet.get()})`;
    if (!wallet.spend(total, 'furniture')) return 'コインが足りないよ';
    const inv = this.inv(); for (const id of ids) inv[id] = (inv[id] || 0) + cart[id];
    this.saveInv(inv); this.saveCart({}); return '';
  },
};

// ---- 置き場所の計算(単位は半マス) ----
// 床の家具の大きさ(半マス単位、まわした向き込み)
export function size(p) { const it = ITEM[p.id]; const w = it.w * U, d = it.d * U; return p.r % 2 ? [d, w] : [w, d]; }
// 壁かけの壁にそった幅(半マス単位)
export const wallLen = p => ITEM[p.id].w * U;
// 部屋の中におさまっているか(重なりは自由なので、はみ出しだけを見る)
export function inside(rm, p) {
  const k = kindOf(p.id);
  if (k === 'wall') { const len = p.wall === 'n' ? rm.cols * U : rm.rows * U; return p.gx >= 0 && p.gx + wallLen(p) <= len; }
  const [w, d] = size(p);
  const dx = p.id === 'partition' && w === U ? 0.9 : 0, dz = p.id === 'partition' && d === U ? 0.9 : 0;
  return p.gx >= -dx && p.gz >= -dz && p.gx + w <= rm.cols * U + dx && p.gz + d <= rm.rows * U + dz;
}
// 各家具の置き高さ。ラグ→ほかの床の家具の順に、下にある物の上に重ねていく(何の上にも置ける)。
// list の後ろにある物ほど上にのる。{uid: y} を返す
export function stackY(list) {
  const out = {}, floor = list.filter(p => { const k = kindOf(p.id); return k === 'flat' || k === 'floor'; })
    .sort((a, b) => (kindOf(a.id) === 'flat' ? 0 : 1) - (kindOf(b.id) === 'flat' ? 0 : 1));
  const done = [];
  for (const p of floor) {
    const [w, d] = size(p); let y = 0;
    // 間仕切りは隣接家具と配置枠が重なっても常に床。上にも載せない。
    if (p.id === 'partition') { out[p.uid] = 0; continue; }
    for (const o of done) {
      const [ow, od] = size(o.p);
      if (p.gx < o.p.gx + ow && o.p.gx < p.gx + w && p.gz < o.p.gz + od && o.p.gz < p.gz + d) y = Math.max(y, o.y + heightOf(o.p.id));
    }
    out[p.uid] = y; done.push({ p, y });
  }
  for (const p of list) { const k = kindOf(p.id); if (k === 'wall') out[p.uid] = p.y ?? ITEM[p.id].y0; else if (k === 'ceil') out[p.uid] = WALL_H - heightOf(p.id); }
  return out;
}
// 買った家具を置く場所をさがす(あいている所を優先。なければ重ねる)
export function findSpot(rm, list, p, near = null) {   // near:{x,z}(マス×U)があれば、そこにいちばん近い空き(=カメラの手前)
  const k = kindOf(p.id);
  if (k === 'wall') {
    const it = ITEM[p.id], len = wallLen(p);
    for (const side of ['n', 'w']) {
      const total = (side === 'n' ? rm.cols : rm.rows) * U;
      const cand = [];
      for (let gx = 0; gx + len <= total; gx += 1) {
        const q = { ...p, wall: side, gx, y: it.y0 };
        const clash = list.some(o => kindOf(o.id) === 'wall' && o.wall === side && o.uid !== p.uid && gx < o.gx + wallLen(o) && o.gx < gx + len && Math.abs((o.y ?? ITEM[o.id].y0) - it.y0) < 1.0);
        if (!clash) { if (!near) return q; cand.push(q); }
      }
      if (cand.length) { const c = side === 'n' ? near.x : near.z; cand.sort((a, b) => Math.abs(a.gx + len / 2 - c) - Math.abs(b.gx + len / 2 - c)); return cand[0]; }
    }
    return { ...p, wall: 'n', gx: 0, y: it.y0 };
  }
  if (k === 'ceil') { return { ...p, gx: Math.floor((rm.cols * U - U) / 2), gz: Math.floor((rm.rows * U - U) / 2), r: 0 }; }
  let best = null, bd = 1e9;
  for (let r = 0; r < 2; r++) for (let gz = 0; gz <= rm.rows * U; gz += U) for (let gx = 0; gx <= rm.cols * U; gx += U) {
    const q = { ...p, gx, gz, r }; if (!inside(rm, q)) continue;
    const [w, d] = size(q);
    const clash = list.some(o => { if (o.id === 'partition' || o.uid === p.uid || (kindOf(o.id) !== 'floor' && kindOf(o.id) !== 'flat')) return false; const [ow, od] = size(o); return q.gx < o.gx + ow && o.gx < q.gx + w && q.gz < o.gz + od && o.gz < q.gz + d; });
    if (!clash || kindOf(p.id) === 'flat') { if (!near) return q; const dd = Math.hypot(gx + w / 2 - near.x, gz + d / 2 - near.z) + r * 0.01; if (dd < bd) { bd = dd; best = q; } }
  }
  if (best) return best;
  return { ...p, gx: 0, gz: 0, r: 0 };   // あいている所がなければ、すみに重ねる
}
