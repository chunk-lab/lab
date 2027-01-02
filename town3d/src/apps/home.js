import { restOn, floorRest, standPoint, followGuest, linkHands } from '../game/roomLife.js';
import { isBathFixture, bathCast, canStartBath } from '../game/bathAccess.js';
import { resolveWalk, stepRoom, followRoom } from '../game/roomWalk.js';
// ショップ(家具を買う)と、あなたの家(家具を置く)。データは src/game/furniture.js
import * as THREE from 'three';
import { confirmPay } from '../ui/pay.js';
import { makeCharacter, LOOKS } from '../world/character.js';
import { useGlb } from '../world/glbchar.js';
async function openCharView(host, ctx) {
  try {
    const mod = await import('./charview.js');
    if (host.isConnected) mod.openCharView(host, ctx);
  } catch(e) { console.warn(e); ctx.toast?.('読み込めなかったよ'); }
}
import { createInput } from '../game/input.js';
import { snapCanvas, shotCard, flash } from '../game/photos.js';
import { fmtN, clamp } from '../core/core.js';
import { createHomeMenu, HOME_MENU } from './home_menu.js';
import { furn as FURN, houseData as HOUSE } from '../game/furniture.js';
import { models } from '../game/model_rooms.js';
import { soloStoreFor, soloReq, soloStore } from '../game/solo.js';
import { NPC_NAME } from '../game/social.js';
import { ITEMS, ITEM, CATS, U, WALL_H, MAX_OWN, SIDE_MAX, furn, houseData, size, wallLen, kindOf, heightOf, inside, stackY, findSpot, ROOM_TYPES } from '../game/furniture.js';
import { loadScenery, sceneryUrl } from '../world/bldglb.js';
import icons from './furniture_icons.json' with { type: 'json' };

const ink = '#5a4a6b';

const btn = (bg = 'linear-gradient(160deg,#ffd0dc,#ffb3c1)', fg = '#fff') => `border:0;border-radius:999px;padding:9px 16px;font:inherit;font-weight:800;color:${fg};background:${bg};cursor:pointer;white-space:nowrap`;

// 家・モデルルームでだけ読み込み、形と画像を共有する。選択色は個別。
let atelier, pending;
function loadFurniture() {
  return pending ||= new Promise(resolve => {
    loadScenery('atelier', scene => { atelier = scene; resolve(true); }, () => { pending = null; resolve(false); });
  });
}
// 旧データの true は左右ともあり。左=1、右=2。
const drapeMask = value => value === true ? 3 : value || 0;
function makeModel(id, draped = false, ready) {
  const g = new THREE.Group();
  const specimen = id.startsWith('sp_') || id.startsWith('fs_');
  const part = atelier?.getObjectByName(specimen ? 'plinth' : id)?.clone();
  if (part) {
    part.userData.furnitureShared = true;
    part.material = part.material.clone();
  }
  if (!part || specimen || id === 'tank' || id === 'shower') ITEM[id].build(g, part, ready);
  else g.add(part);
  if (draped && ITEM[id].drape) {
    for (const [bit, side, x] of [[1, 'L', -0.78], [2, 'R', 0.78]]) {
      if (!(drapeMask(draped) & bit)) continue;
      const cloth = atelier?.getObjectByName(ITEM[id].drape + side)?.clone();
      if (cloth) {
        cloth.userData.furnitureShared = true;
        cloth.material = cloth.material.clone();
        g.add(cloth);
      } else {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.3, heightOf(id), 0.06), new THREE.MeshLambertMaterial({ color: 0x78cec2 }));
        panel.position.set(x, id === 'window' ? 0.7 : 1.4, 0.24); g.add(panel);
      }
    }
  }
  return g;
}

// 店頭では事前に撮影した一覧画像だけを使う。
function thumbnail(id, size) {
  const icon = icons[id];
  if (!icon) return '';
  const [file, pos] = icon;
  return `<span data-th="${id}" style="display:block;width:${size}px;height:${size}px;background:url('${sceneryUrl(file)}') ${pos}/400% 400% no-repeat"></span>`;
}

const askName = () => new Promise(res => { const v = prompt('モデルルームの名前(12文字まで)', ''); res(v == null ? null : v.trim().slice(0, 12)); });
export const shopApp = {
  mount(el, ctx) {
    const box = document.createElement('div');
    box.style.cssText = `position:absolute;inset:0;display:flex;flex-direction:column;font-family:inherit;color:${ink}`;
    el.appendChild(box);
    let view = ctx.params && ctx.params.tab === 'model' ? 'model' : 'list', msg = '', cat = 'すべて';
    try { houseData.get(); const so = models.soon(); if (so.length) msg = so.map(o => `📅 借りている「${o.name}」は、あと${o.days}日で返却だよ。`).join(' '); } catch (e) { }
    const paid = () => { try { return !!(ctx.member && ctx.member.paid()); } catch (e) { return false; } };
    // 町のホームセンターから開いたとき(タブも「家から」も指定なし)は、最初から作る画面(空の6×6の部屋)で始める
    if (!(ctx.params && (ctx.params.tab || ctx.params.from === 'home' || ctx.params.coach))) {
      try {
        const L = models.list(); let m = L[L.length - 1];
        if (!m && models.slots(paid()) > 0) m = models.create('モデルルーム 1');
        if (m) setTimeout(() => { try { ctx.open('home', { model: m.id }); } catch (e) { console.error(e); } }, 0);
      } catch (e) { console.error(e); }
    }
    const tabs = () => `<div style="display:flex;gap:6px;padding:4px 16px 8px"><button data-v="list" style="${btn(view === 'list' ? undefined : '#ece7f3', view === 'list' ? '#fff' : ink)};flex:1">🛋 家具</button><button data-v="model" style="${btn(view === 'model' ? undefined : '#ece7f3', view === 'model' ? '#fff' : ink)};flex:1">🏠 モデルルーム</button></div>`;
    const ymd = t => { const d = new Date(t); return `${d.getMonth() + 1}月${d.getDate()}日`; };
    const qtyBtn = (id, d, label, on = true) => `<button data-q="${id}" data-d="${d}" style="width:34px;height:34px;border-radius:50%;border:0;font:inherit;font-weight:900;font-size:18px;line-height:1;color:#fff;background:${on ? 'linear-gradient(160deg,#c9b8ea,#b19cd9)' : '#d9d2e3'};${on ? 'cursor:pointer' : 'cursor:default'}">${label}</button>`;
    const stepper = id => {
      const c = furn.cart()[id] || 0, room = MAX_OWN - furn.owned(id);
      return `<div style="display:flex;align-items:center;justify-content:center;gap:10px">${qtyBtn(id, -1, '−', c > 0)}<b style="min-width:20px;font-size:16px">${c}</b>${qtyBtn(id, 1, '＋', c < room)}</div>`;
    };
    const head = (title, sub) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 16px 4px"><h2 style="margin:0;font-size:20px">${title}</h2><b style="background:#fff3cf;border-radius:999px;padding:6px 14px">🪙 <span data-bind="coins">${fmtN(ctx.wallet.get())}</span>${ctx.gems ? ` 💎 <span data-bind="gems">${fmtN(ctx.gems.get())}</span>` : ''}</b></div><p style="margin:0;padding:0 16px 8px;font-size:13px;color:#8d7f9e">${sub}</p>`;
    let lastView = '', lastCat = '';
    // ---- お店の案内(coach): 家具をカゴに入れる → カゴを見る → まとめて買う → 家に置く(家の案内へつづく)。光ったボタンを、本物で押して進む ----
    const CO = ctx.params && ctx.params.coach ? (() => {
      const cheap = ITEMS.filter(it => !it.noshop).slice().sort((a, b) => a.price - b.price)[0];
      const T = ['① 好きな家具の「＋」を押して、カゴに入れよう。お金が減るのは、さいごに「まとめて買う」を押したときだけだよ。', '② 「カゴを見る」を押そう。', '③ 「まとめて買う」を押して、買ってみよう。', '④ 買えたね! つぎは、家に置いてみよう。'];
      const SEL = [`[data-q="${cheap && cheap.id}"][data-d="1"]`, '[data-v="cart"]', '[data-pay]', null];
      const inv0 = () => ITEMS.reduce((a, it) => a + furn.owned(it.id), 0), n0 = inv0();
      if (cheap && ctx.wallet.get() < cheap.price) ctx.wallet.add(cheap.price - ctx.wallet.get(), 'tutorial');   // いちばん安い家具が買えるぶんだけ、案内用にわたす
      let st = 0, go = false;
      return {
        pre() {
          if (st === 0 && Object.keys(furn.cart()).length) st = 1;
          if (st === 1 && view === 'cart') st = 2;
          if (st === 1 && !Object.keys(furn.cart()).length) st = 0;
          if (st === 2 && inv0() > n0) st = 3;
          msg = T[st] + (st === 0 && cheap ? `(${cheap.name} 🪙${cheap.price} が買いやすいよ)` : '');
          if (st === 3 && !go) { go = true; setTimeout(() => { try { ctx.open('home', { coach: true }); } catch (e) { } }, 2200); }
        },
        post() { const el = SEL[st] && box.querySelector(SEL[st]); if (el) { el.style.outline = '4px solid #ffd166'; el.style.outlineOffset = '3px'; if (st === 0) try { el.scrollIntoView({ block: 'center' }); } catch (e) { } } },
      };
    })() : null;
    const draw = () => { if (CO) CO.pre(); draw1(); if (CO) CO.post(); };
    const draw1 = () => {   // 数を変えるたびに作りなおすので、同じ画面なら見ていた位置(スクロール)を保つ
      const keep = lastView === view && lastCat === cat ? (box.querySelector('.sc')?.scrollTop || 0) : 0;
      paint(); lastView = view; lastCat = cat;
      const sc = box.querySelector('.sc'); if (sc) sc.scrollTop = keep;
    };
    const paint = () => {
      if (view === 'model') {   // ---- モデルルーム ----
        const L = models.list(), max = models.slots(paid()), g = ctx.gems ? ctx.gems.get() : 0;
        const card = m => {
          const price = models.buyPrice(m, ctx.house), rent = m.rent;
          return `<div style="background:#fff;border-radius:18px;padding:12px;margin-bottom:10px;box-shadow:0 2px 10px #0001">
            <div style="display:flex;justify-content:space-between;align-items:baseline"><b style="font-size:16px">🏠 ${m.name}</b><small style="color:#8d7f9e">${m.cols}×${m.rows}マス・家具 ${models.count(m)}点</small></div>
            ${rent ? `<div style="font-size:12px;color:#e0556b;margin:4px 0">📅 借りています(${ymd(rent.until)}まで)。期限がきたら、部屋と家具を返します。</div>` : ''}
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
              ${rent ? '' : `<button data-mx="edit" data-id="${m.id}" style="${btn('linear-gradient(160deg,#9fe3c0,#6fcf9f)')};flex:1">✏️ 作る・なおす</button>`}
              <button data-mx="buy" data-id="${m.id}" style="${btn(g >= price ? 'linear-gradient(160deg,#9fd0ff,#6fb2f0)' : '#d9d2e3')};flex:1">💎 ${price} まるごと買う</button>
              <button data-mx="rent" data-id="${m.id}" style="${btn(g >= models.RENT_GEMS ? undefined : '#d9d2e3')};flex:1">📅 ${rent ? '1か月 延長' : '1か月 借りる'} 💎 ${models.RENT_GEMS}</button>
              ${rent ? '' : `<button data-mx="del" data-id="${m.id}" style="${btn('#d9d2e3', ink)}">🗑</button>`}
            </div>${m.paidRent && !rent ? '' : m.paidRent ? `<div style="font-size:11px;color:#8d7f9e;margin-top:4px">借りた分(💎${m.paidRent})を、買う値段から引いています(半分まで)</div>` : ''}</div>`;
        };
        box.innerHTML = head('ホームセンター', msg || '家具の置き方ごと、部屋をまるごと登録できるよ。登録した部屋は、まるごと買う(家具は新品で付く)か、1か月だけ借りられる。') + tabs()
          + `<div class="sc" style="flex:1;overflow:auto;padding:4px 16px 12px">
            <div style="font-size:12px;color:#8d7f9e;margin-bottom:8px">登録できる部屋: ${L.length} / ${max}${paid() ? '' : '(有料会員は3つまで)'}　💎 ${fmtN(g)}</div>
            ${L.map(card).join('')}
            ${L.length < max ? `<button data-mx="new" style="${btn()};width:100%">＋ 新しくモデルルームを作る</button>` : ''}
            <p style="font-size:11px;color:#8d7f9e;line-height:1.6">・まるごと買う: 部屋を増やす分 + 6×6より広い分 + 1ダイヤで、家具もぜんぶ付いてくる(1つずつ買うよりお得)<br>・借りる: 1か月 ${models.RENT_GEMS}ダイヤ。自動では更新しないよ。期限の3日前にお知らせ。借りている間は、その部屋は作りなおせない</p></div>`;
        return;
      }
      const cart = furn.cart(), total = furn.total(cart), n = Object.values(cart).reduce((a, b) => a + b, 0), coins = ctx.wallet.get();
      if (view === 'cart') {
        const rows = Object.entries(cart).map(([id, q]) => `<div style="display:flex;align-items:center;gap:10px;background:#fff;border-radius:16px;padding:8px 10px;margin-bottom:8px;box-shadow:0 2px 8px #0001">
          ${thumbnail(id, 48)}
          <div style="flex:1;min-width:0"><div style="font-weight:800;font-size:14px">${ITEM[id].name}</div><div style="font-size:12px;color:#8d7f9e">🪙 ${ITEM[id].price} × ${q} = <b style="color:${ink}">${ITEM[id].price * q}</b></div><div style="font-size:12px;color:#8d7f9e">いま ${furn.owned(id)}こ → 買うと ${furn.owned(id) + q}こ</div></div>${stepper(id)}</div>`).join('');
        const short = total - coins;
        box.innerHTML = head('カゴ', msg || 'ここで数を変えて、さいごに まとめて払うよ。')
          + `<div class="sc" style="flex:1;overflow:auto;padding:4px 16px">${rows || '<p style="text-align:center;color:#8d7f9e;margin-top:40px">カゴは空だよ</p>'}</div>
          <div style="padding:10px 16px calc(14px + env(safe-area-inset-bottom,0px));background:#fffaf0;box-shadow:0 -2px 10px #0001">
            <div style="display:flex;justify-content:space-between;font-weight:800"><span>ごうけい（${n}点）</span><span>🪙 ${total}</span></div>
            <div style="display:flex;justify-content:space-between;font-size:13px;color:#8d7f9e;margin:2px 0 10px"><span>はらったあとの コイン</span><span>${short > 0 ? `<b style="color:#e0556b">あと ${short} たりない</b>` : '🪙 ' + (coins - total)}</span></div>
            <div style="display:flex;gap:8px"><button data-v="list" style="${btn('#d9d2e3', ink)};flex:1">もどる</button><button data-pay style="${btn(n && short <= 0 ? undefined : '#d9d2e3')};flex:2;${n && short <= 0 ? '' : 'cursor:default'}">まとめて買う</button></div></div>`;
        return;
      }
      box.innerHTML = head('ホームセンター', msg || '気に入った家具を、カゴに入れよう。お金が減るのは、さいごに「まとめて買う」を押したときだけ。') + tabs() + `<div style="padding:0 16px 6px"><button data-fish style="border:0;border-radius:999px;padding:7px 14px;font:inherit;font-weight:800;background:#e3f2ff;color:#3d6a8f">🎣 つり道具はこちら</button> <button data-gbox style="border:0;border-radius:999px;padding:7px 14px;font:inherit;font-weight:800;background:#f3e9ff;color:#6b4a9a">🎮 ゲーム機(チャンクボックス)</button></div>`
        + `<div style="display:flex;gap:6px;overflow-x:auto;padding:0 16px 8px">${CATS.map(c => `<button data-c="${c}" style="${btn(c === cat ? undefined : '#ece7f3', c === cat ? '#fff' : ink)};padding:6px 12px;font-size:13px">${c}</button>`).join('')}</div>
        <div class="sc" style="flex:1;overflow:auto;padding:4px 16px 12px"><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px">${ITEMS.filter(it => !it.noshop && (cat === 'すべて' || it.cat === cat)).map(it => {
          const own = furn.owned(it.id);
          return `<div style="background:#fff;border-radius:18px;padding:10px;box-shadow:0 2px 10px #0001;text-align:center">
            <div style="height:74px;display:flex;align-items:center;justify-content:center">${thumbnail(it.id, 74)}</div>
            <div style="font-weight:800;font-size:14px">${it.name}</div>
            <div style="font-size:12px;color:#8d7f9e;margin:2px 0 6px">🪙 ${it.price}　もっている: ${own}</div>${own >= MAX_OWN ? '<div style="font-size:12px;color:#8d7f9e;height:34px;line-height:34px">これ以上は もてないよ</div>' : stepper(it.id)}</div>`;
        }).join('')}</div></div>
        <div style="padding:10px 16px calc(14px + env(safe-area-inset-bottom,0px));background:#fffaf0;box-shadow:0 -2px 10px #0001;display:flex;align-items:center;gap:12px">
          <div style="flex:1;font-weight:800">カゴ ${n}点<br><span style="font-size:13px;color:#8d7f9e">ごうけい 🪙 ${total}</span></div>
          ${ctx.params && ctx.params.from === 'home' ? `<button data-home style="${btn('#d9d2e3', ink)}">🏠 家へ</button>` : ''}<button data-v="cart" style="${btn(n ? undefined : '#d9d2e3')};${n ? '' : 'cursor:default'}">カゴを見る</button></div>`;
    };
    box.onclick = async e => {
      const mx = e.target.closest('[data-mx]');
      if (mx) {
        const k = mx.dataset.mx, id = mx.dataset.id, m = id && models.get(id);
        if (k === 'new') { const nm = await askName(); if (nm == null) return; const nm2 = models.create(nm || `モデルルーム ${models.list().length + 1}`); ctx.open('home', { model: nm2.id }); return; }
        if (k === 'edit' && m) { ctx.open('home', { model: m.id }); return; }
        if (k === 'del' && m) { if (!confirm(`「${m.name}」を消しますか？`)) return; models.remove(m.id); msg = '消したよ。'; draw(); return; }
        if (k === 'buy' && m) {
          const price = models.buyPrice(m, ctx.house); if (!(await confirmPay({ label: `「${m.name}」をまるごと買う(家具${models.count(m)}点つき)`, price, have: ctx.gems ? ctx.gems.get() : 0, icon: '💎', unit: 'ダイヤ', yes: 'かう' }))) return;
          const r = models.buy(m.id, ctx); msg = r.err || `「${m.name}」が、あなたの家にできたよ！`; draw(); return;
        }
        if (k === 'rent' && m) {
          if (!(await confirmPay({ label: m.rent ? `「${m.name}」を1か月 延長する` : `「${m.name}」を1か月 借りる(期限がきたら、部屋と家具を返します)`, price: models.RENT_GEMS, have: ctx.gems ? ctx.gems.get() : 0, icon: '💎', unit: 'ダイヤ', yes: m.rent ? '延長する' : '借りる' }))) return;
          const r = models.rent(m.id, ctx); msg = r.err || (r.extended ? `${ymd(r.until)}まで 延長したよ。` : `「${m.name}」を借りたよ！ ${ymd(r.until)}まで、家に部屋があるよ。`); draw(); return;
        }
      }
      if (e.target.closest('[data-fish]')) { ctx.open('fishing', { tab: 'shop' }); return; }
      if (e.target.closest('[data-gbox]')) { ctx.open('gamebox', { from: 'home' }); return; }
      if (e.target.closest('[data-home]')) { ctx.open('home'); return; }
      const ch = e.target.closest('[data-c]');
      if (ch) { cat = ch.dataset.c; draw(); return; }
      const q = e.target.closest('[data-q]');
      if (q) { const id = q.dataset.q, cur = furn.cart()[id] || 0; furn.setQty(id, cur + +q.dataset.d); msg = ''; draw(); return; }
      const v = e.target.closest('[data-v]')?.dataset.v;
      if (v) { if (v === 'cart' && !Object.keys(furn.cart()).length) return; view = v; msg = ''; draw(); return; }
      if (e.target.closest('[data-pay]')) {
        const snap = furn.cart(), items = Object.keys(snap), tot = furn.total(snap);
        if (tot > 0 && !(await confirmPay({ label: `家具のカゴ(${items.length}しゅるい)`, price: tot, have: ctx.wallet.get(), yes: 'かう' }))) return;   // 買う前に確認
        const err = furn.buyCart(ctx.wallet);
        if (err) msg = err; else { msg = `買ったよ！ ${items.map(id => ITEM[id].name + '×' + snap[id]).join('、')}(🪙 ${tot}) のこり 🪙 ${ctx.wallet.get()}。「あなたの家」に置いてみよう。`; view = 'list'; ctx.emit('buy', { items }); }
        draw();
      }
    };
    draw();
    return { unmount() { box.remove(); } };
  },
};

let homeR = null;
export const homeApp = {
  mount(el, ctx) {
    const MODEL = ctx.params && ctx.params.model ? models.storeFor(ctx.params.model) : null;   // ホームセンターのモデルルームを作る(自宅と同じ画面で、保存先だけ別)
    // 単体マージの部屋(params.solo = 'room' 自分の部屋 / 'req' 依頼の部屋)。保存も、お金も、単体専用(町の家・コイン・ダイヤには さわらない)
    const SOLO = !MODEL && ctx.params && (ctx.params.solo === 'room' || ctx.params.solo === 'req') ? soloStoreFor(ctx.params.solo) : null, SREQ = !!SOLO && ctx.params.solo === 'req';
    if (SOLO) ctx = { ...ctx, wallet: { get: () => 0, add: () => 0, give: () => 0, spend: () => false }, gems: null, member: null, house: null, storage: soloStore.scope('home') };
    const toMerge = (o = {}) => { try { ctx.open('merge', { solo: true, ...o }); } catch (e) { ctx.close && ctx.close(); } };
    const houseData = MODEL ? MODEL.houseData : SOLO ? SOLO.houseData : HOUSE, furn = MODEL ? MODEL.furn : SOLO ? SOLO.furn : FURN;
    const root = document.createElement('div');
    if (ctx.params && ctx.params.chars) setTimeout(() => { try { openCharView(root, ctx); } catch (e) { } }, 600);   // 「キャラを見る」を直接ひらく(確認用・ほかの画面から来たとき)
    root.style.cssText = `position:absolute;inset:0;display:flex;flex-direction:column;font-family:inherit;color:${ink};background:linear-gradient(#fdf0f3,#eaf4ff)`;
    root.innerHTML = `<div class="plan" style="display:flex;align-items:center;gap:8px;padding:8px 10px 2px"></div>
      <div class="cv" style="flex:1;position:relative;min-height:0;touch-action:none"><div class="zm" style="position:absolute;right:8px;bottom:8px;display:flex;flex-direction:column;gap:6px;z-index:3"></div></div>
      <div class="tip" style="text-align:center;font-size:12px;color:#8d7f9e;padding:4px 10px;min-height:18px"></div>
      <div class="ctl" style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;padding:0 10px 6px"></div>
      <div class="inv" style="display:flex;gap:8px;overflow-x:auto;padding:6px 10px 12px"></div>
      <div class="car"></div>
      <div class="sheet" style="position:absolute;inset:0;z-index:20;background:#0006;display:none;align-items:flex-end;justify-content:center"></div>`;
    el.appendChild(root);
    const verEl = document.createElement('div'); if (SOLO) verEl.hidden = true; verEl.textContent = 'ver ' + (typeof __BUILD__ === 'string' ? __BUILD__ : 'dev'); verEl.style.cssText = 'position:absolute;left:50%;transform:translateX(-50%);top:4px;font:700 10px/1 monospace;color:#8d7f9e;pointer-events:none;z-index:5;opacity:.85'; root.appendChild(verEl);
    const car = root.querySelector('.car'), cv = root.querySelector('.cv'), tip = root.querySelector('.tip'), ctl = root.querySelector('.ctl'), inv = root.querySelector('.inv'), planEl = root.querySelector('.plan'), sheet = root.querySelector('.sheet');

    // 部屋の3D(必要なときだけ描き直す)
    const renderer = homeR || (homeR = new THREE.WebGLRenderer({ antialias: true, alpha: true }));   // 描画器は使いまわす(閉じるたびに捨てると、閉じるのに何秒もかかった)
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    cv.appendChild(renderer.domElement);
    renderer.domElement.className = 'tw-canvas'; renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
    const scene = new THREE.Scene();
    scene.add(new THREE.AmbientLight(0xffffff, 2.1));
    const sun = new THREE.DirectionalLight(0xffffff, 1.3); sun.position.set(6, 12, 8); scene.add(sun);
    const lm = c => new THREE.MeshLambertMaterial({ color: c });
    const cam = new THREE.PerspectiveCamera(38, 1, 0.1, 140);
    const PAL = [[0xf8e6c8, 0xffe9ef, 0xe9f3ff], [0xe8dcc8, 0xe6f4e8, 0xfff3d9], [0xdfe6f3, 0xf3e8ff, 0xe8f6ff], [0xf3dcd0, 0xfff0e0, 0xf0f7ea], [0xe3e8d8, 0xeaf0ff, 0xfdeaf0]];

    let dirty = true, raf = 0, walk = false, last = performance.now();
    // mode:'view' ながめる(下のメニューでえらんで開く。家具は動かない) / 'edit' もようがえ(いままでの配置の操作)
    let pinLast = 0, mode = 'view', menu = null, fx = null, glowT = 0, glowUid = null;
    const draw = () => { dirty = true; };
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (walk) { updateWalk(dt); renderer.render(scene, cam); return; }
      if (fx) {   // えらんだ家具のほうへ、カメラがすっと寄る
        const t = Math.min(1, (now - fx.t0) / 420), e = 1 - Math.pow(1 - t, 3);
        panX = fx.a.x + (fx.b.x - fx.a.x) * e; panZ = fx.a.z + (fx.b.z - fx.a.z) * e; zoom = fx.a.zoom + (fx.b.zoom - fx.a.zoom) * e; resize(); if (t >= 1) fx = null;
      }
      if (pin.visible) { const ph = (now - glowT) / 1000; if (ph < 5 && now - pinLast > 33) { pinLast = now; arrow.position.y = pinTop + Math.abs(Math.sin(ph * 3)) * 0.22; ring.material.opacity = 0.55 + 0.35 * Math.cos(ph * 4); glow.material.opacity = 0.7 + 0.3 * Math.cos(ph * 4); dirty = true; } else if (ph >= 5 && ph < 5.1) { arrow.position.y = pinTop + 0.1; ring.material.opacity = 0.8; glow.material.opacity = 1; dirty = true; } }   // 目じるしは、ふわふわ動く(ながめているときだけ)
      if (dirty) { dirty = false; renderer.render(scene, cam); }
    };

    // 家と配置のデータ
    let house = houseData.get(), curId = house.rooms[0].id, placed = furn.placed(), meshes = new Map(), selUid = null, Y = {};
    const cur = () => house.rooms.find(r => r.id === curId) || house.rooms[0];
    const list = () => placed.filter(p => p.room === cur().id);
    const save = () => furn.savePlaced(placed);
    const uidOf = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    // ひとつもどる(何手か前まで)・一時記憶
    const hist = [], snap = () => JSON.stringify(placed);
    const remember = before => { if (before !== snap()) { hist.push(before); if (hist.length > 40) hist.shift(); } };
    const restore = st => { placed = JSON.parse(st); save(); if (!placed.some(p => p.uid === selUid)) selUid = null; drag = null; bad = false; relayout(); ui(); };

    // 部屋のかべ・ゆか(広げたときも作りなおす)
    const shell = new THREE.Group(); scene.add(shell);
    let walls = null;
    const wallVis = () => { if (!walls) return; walls.n.visible = Math.cos(camYaw) > -0.05; walls.w.visible = Math.sin(camYaw) > -0.05; };   // カメラ側の壁は消す(向こうが見えるように)
    const dispose = g => g.traverse(o => { if (o.isMesh) { if (!o.userData.furnitureShared) o.geometry.dispose(); o.material.dispose(); } });
    function buildShell() {
      shell.children.slice().forEach(c => { shell.remove(c); dispose(c); });
      const r = cur(), C = r.cols, R = r.rows; let pal = r.type === 'kitchen' ? [0xeef1f4, 0xfffaf0, 0xf2f7ee] : r.type === 'bath' ? [0xdff0f6, 0xf2fbfd, 0xe6f4fa] : PAL[house.rooms.indexOf(r) % PAL.length];
      if (r.floor != null || r.wall != null) pal = [r.floor ?? pal[0], r.wall ?? pal[1], r.wall != null ? new THREE.Color(r.wall).multiplyScalar(0.94).getHex() : pal[2]];   // 自分で選んだ床・かべの色
      const tile = () => { if (!r.type) return null; const gh = new THREE.GridHelper(Math.max(C, R), Math.max(C, R) * 2, 0xc8d3dc, 0xc8d3dc); gh.scale.set(C / Math.max(C, R), 1, R / Math.max(C, R)); gh.position.set(C / 2, 0.012, R / 2); return gh; };   // キッチン・おふろはタイルの床
      if (walk) {   // 歩くとき:かべは「中から見える面だけ」の板(外から見ると消えるので、カメラが外に出ても部屋が見える)
        const fl = new THREE.Mesh(new THREE.BoxGeometry(C, 0.3, R), lm(pal[0])); fl.position.set(C / 2, -0.15, R / 2);
        const wl = (w, c, x, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, WALL_H), lm(c)); m.position.set(x, WALL_H / 2, z); m.rotation.y = ry; return m; };
        shell.add(fl, wl(C, pal[1], C / 2, 0, 0), wl(R, pal[2], 0, R / 2, Math.PI / 2), wl(R, pal[2], C, R / 2, -Math.PI / 2), wl(C, pal[1], C / 2, R, Math.PI)); const tg = tile(); if (tg) shell.add(tg);
        return;
      }
      const floor = new THREE.Mesh(new THREE.BoxGeometry(C, 0.3, R), lm(pal[0])); floor.position.set(C / 2, -0.15, R / 2);
      const grid = new THREE.GridHelper(Math.max(C, R), Math.max(C, R), 0xe9cfa6, 0xeed8b4); grid.scale.set(C / Math.max(C, R), 1, R / Math.max(C, R)); grid.position.set(C / 2, 0.01, R / 2);
      const w1 = new THREE.Mesh(new THREE.BoxGeometry(C, WALL_H, 0.25), lm(pal[1])); w1.position.set(C / 2, WALL_H / 2, -0.125);
      const w2 = new THREE.Mesh(new THREE.BoxGeometry(0.25, WALL_H, R), lm(pal[2])); w2.position.set(-0.125, WALL_H / 2, R / 2);
      shell.add(floor, grid, w1, w2); walls = { n: w1, w: w2 }; wallVis();
    }
    // 拡大・縮小(ボタン・マウスのホイール・ピンチ)と、拡大中のスクロール(2本指でうごかす)
    let zoom = 1, panX = 0, panZ = 0, baseDist = 15, camYaw = Math.PI / 4, camPitch = 0.56;   // 見る向き(ドラッグ・↺↻で変えられる)
    const ZMIN = 0.45, ZMAX = 3.2;
    const setZoom = z => { zoom = Math.max(ZMIN, Math.min(ZMAX, z)); resize(); };
    let sizeW = 0, sizeH = 0;
    function resize() {
      const w = cv.clientWidth || 300, h = cv.clientHeight || 300, r = cur(), big = Math.max(r.cols, r.rows);
      if (w !== sizeW || h !== sizeH) { sizeW = w; sizeH = h; renderer.setSize(w, h, false); } cam.aspect = w / h;
      if (walk) { cam.fov = 55; cam.updateProjectionMatrix(); return; }
      cam.fov = 38;   // 歩いているときのカメラは毎フレーム決める
      baseDist = Math.max(15, 6.4 / (cam.aspect * 0.344)) * Math.max(1, big / 8 * 0.97);
      const dist = baseDist / zoom, cx = r.cols / 2 + panX, cz = r.rows / 2 + panZ;
      const D = dist * 1.04, cp = Math.cos(camPitch); cam.position.set(cx + Math.sin(camYaw) * cp * D, Math.sin(camPitch) * D, cz + Math.cos(camYaw) * cp * D); cam.lookAt(cx, 0.9, cz); wallVis();
      cam.updateProjectionMatrix(); draw();
    }
    const zm = root.querySelector('.zm'), zb = 'width:40px;height:40px;border-radius:50%;border:0;font:inherit;font-weight:900;font-size:20px;line-height:1;color:#fff;background:linear-gradient(160deg,#c9b8ea,#b19cd9);box-shadow:0 2px 6px #0003;cursor:pointer';
    zm.innerHTML = `<button data-z="in" style="${zb}" aria-label="拡大">＋</button><button data-z="out" style="${zb}" aria-label="縮小">−</button><button data-z="reset" style="${zb};font-size:14px;background:#d9d2e3;color:${ink}" aria-label="もとの大きさ">⟲</button>`;
    zm.onpointerdown = e => e.stopPropagation();
    zm.onclick = e => { const z = e.target.closest('[data-z]')?.dataset.z; if (!z) return; if (z === 'reset') { panX = 0; panZ = 0; camYaw = Math.PI / 4; camPitch = 0.56; setZoom(1); } else setZoom(zoom * (z === 'in' ? 1.3 : 1 / 1.3)); };
    // 左下:見る向き・一時記憶・記憶までもどる・ひとつもどる
    const hz = document.createElement('div'); hz.style.cssText = 'position:absolute;left:8px;bottom:8px;display:flex;gap:6px;z-index:3'; cv.appendChild(hz);
    const hb = (k, ic, lab) => `<button data-h="${k}" style="${zb};width:46px;height:46px;font-size:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#fff;color:${ink}" aria-label="${lab}">${ic}<span style="font-size:8px;font-weight:800;margin-top:1px">${lab}</span></button>`;
    hz.innerHTML = hb('l', '↺', '向き') + hb('r', '↻', '向き') + hb('memo', '💽', '記憶') + hb('back', '⏪', '記憶へ') + hb('undo', '↩️', 'ひとつ');
    hz.onpointerdown = e => e.stopPropagation();
    hz.onclick = e => {
      const h = e.target.closest('[data-h]')?.dataset.h; if (!h) return;
      if (h === 'l' || h === 'r') { camYaw += (h === 'l' ? -1 : 1) * Math.PI / 4; resize(); return; }
      if (h === 'memo') { const m = snap(); ctx.storage.set('memo', m); tip.textContent = '💽 いまの配置を記憶したよ。⏪でここまで戻れるよ。'; return; }
      if (h === 'back') { const m = ctx.storage.get('memo'); if (!m) { tip.textContent = 'まだ記憶していないよ。💽で記憶してね。'; return; } const before = snap(); restore(m); remember(before); tip.textContent = '⏪ 記憶した配置に戻したよ。(↩️でやり直しも取り消せる)'; return; }
      if (h === 'undo') { if (!hist.length) { tip.textContent = 'これより前には戻れないよ。'; return; } restore(hist.pop()); tip.textContent = `↩️ ひとつ戻したよ。(あと${hist.length}回戻れる)`; }
    };
    cv.addEventListener('wheel', e => { if (walk) return; e.preventDefault(); setZoom(zoom * Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
    const ro = new ResizeObserver(resize); ro.observe(cv);

    // 家具の表示
    const outline = new THREE.BoxHelper(new THREE.Object3D(), 0xff7fa0); outline.visible = false; outline.renderOrder = 9; outline.material.depthTest = false; scene.add(outline);
    const glow = new THREE.BoxHelper(new THREE.Object3D(), 0xffb800); glow.visible = false; glow.renderOrder = 9; glow.material.depthTest = false; glow.material.transparent = true; scene.add(glow);
    const tint = (uid, on) => { const m = uid && meshes.get(uid); if (m) m.traverse(o => { if (o.isMesh && o.material && o.material.emissive) o.material.emissive.setHex(on ? 0x4a3500 : 0); }); };
    // 目じるし:家具の上で上下する金色の矢印と、床の光る輪(壁の家具は矢印だけ)
    const pin = new THREE.Group(), gold = new THREE.MeshBasicMaterial({ color: 0xffb800, transparent: true, depthTest: false });
    const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 20), gold); arrow.rotation.x = Math.PI; arrow.renderOrder = 10;
    const ring = new THREE.Mesh(new THREE.RingGeometry(1, 1.14, 48), new THREE.MeshBasicMaterial({ color: 0xffc93c, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthTest: false })); ring.rotation.x = -Math.PI / 2; ring.renderOrder = 10;
    pin.add(arrow, ring); pin.visible = false; scene.add(pin);
    let pinTop = 0;
    function placePin(m) {
      const bb = new THREE.Box3().setFromObject(m), c = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3());
      pin.position.set(c.x, 0, c.z); pinTop = bb.max.y + 0.45; arrow.position.y = pinTop;
      ring.visible = bb.min.y < 0.25; ring.position.y = 0.03; const r = Math.max(sz.x, sz.z) * 0.62 + 0.15; ring.scale.set(r, r, r);
    }
    function setGlow(uid) { if (glowUid && glowUid !== uid) tint(glowUid, false); glowUid = uid; const m = uid && meshes.get(uid); glow.visible = !!m; pin.visible = !!m; if (m) { glow.setFromObject(m); placePin(m); tint(uid, true); glowT = performance.now(); } draw(); }
    const fly = (x, z, zm) => { fx = { a: { x: panX, z: panZ, zoom }, b: { x, z, zoom: zm }, t0: performance.now() }; };
    // 下のメニューでえらんだものの家具を光らせて、そこへ寄る(ほかの部屋にあれば、その部屋に切りかえる)
    function focusItem(it) {
      if (mode !== 'view' || walk || !it) return;
      const ids = it.fur || [], here = list().find(q => ids.includes(q.id));
      let p = here; if (!p) for (const id of ids) { p = placed.find(q => q.id === id && house.rooms.some(r => r.id === q.room)); if (p) break; }
      if (!p) { setGlow(null); fly(0, 0, 1); return; }
      if (p.room !== cur().id) enterRoom(p.room);
      const m = meshes.get(p.uid); if (!m) { setGlow(null); return; }
      const c = new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3()), r = cur();
      fly(c.x - r.cols / 2, c.z - r.rows / 2, 1.4); setGlow(p.uid);
    }
    let opening = 0;
    function run(it) {   // えらんだものの画面を開く
      if (!it) return;
      if (it.act !== 'deco' && it.act !== 'walk' && it.act !== 'chars') { if (Date.now() - opening < 1500) return; opening = Date.now(); menu && menu.busy('ひらいています…'); }
      if (it.act === 'deco') {
        mode = 'edit'; setGlow(null); fly(0, 0, 1); ui();
        // 指を離した直後の「クリック」が、同じ場所に出た「もようがえを終える」などに当たって、すぐ閉じてしまうのを防ぐ
        const sh = [tip, ctl, inv, hz]; sh.forEach(e => { e.style.pointerEvents = 'none'; }); setTimeout(() => sh.forEach(e => { e.style.pointerEvents = ''; }), 600);
        return;
      }
      if (it.act === 'walk') { setGlow(null); enterWalk(); return; }
      if (it.act === 'chars') { setGlow(null); openCharView(root, ctx); return; }
      if (it.act === 'study') { ctx.emit('study'); return; }
      if (it.act === 'shop') { ctx.open('shop', { from: 'home' }); return; }
      if (it.act === 'gbox') { ctx.open('gamebox', { from: 'home' }); return; }
      if (it.act === 'tank') { ctx.open('fishing', { tab: 'tank', from: 'home' }); return; }
      if (it.act === 'album') { ctx.open('album', { from: 'home' }); return; }
      if (it.act === 'out') { ctx.close(); return; }
    }
    function clearMeshes() { for (const m of meshes.values()) { scene.remove(m); dispose(m); } meshes = new Map(); }
    // 空の部屋ではまだ読まない。通信中や失敗時は従来の家具で操作できる。
    let requested = false;
    function make(p) {
      if (!atelier && !requested) {
        requested = true;
        loadFurniture().then(loaded => {
          if (!loaded || !root.isConnected) return;
          clearMeshes(); relayout(); tint(glowUid, true);
        });
      }
      const g = makeModel(p.id, p.draped, draw), pick = new THREE.Group(); pick.add(g); pick.userData.uid = p.uid; pick.userData.draped = p.draped;
      g.userData.uid = p.uid;
      g.traverse(o => { if (o.isMesh) o.userData.uid = p.uid; });
      scene.add(pick); meshes.set(p.uid, pick);
    }
    // いまの部屋の家具を、重ねる高さも含めてぜんぶ置きなおす
    function relayout() {
      const L = list(); Y = stackY(L);
      for (const p of L) {
        const old = meshes.get(p.uid);
        if (old && old.userData.draped !== p.draped) { scene.remove(old); dispose(old); meshes.delete(p.uid); }
        if (!meshes.has(p.uid)) make(p);
        const m = meshes.get(p.uid), k = kindOf(p.id), y = Y[p.uid] || 0;
        if (k === 'wall') {
          const len = wallLen(p) / U, a = p.gx / U + len / 2;
          if (p.wall === 'w') { m.position.set(0, y, a); m.rotation.y = Math.PI / 2; } else { m.position.set(a, y, 0); m.rotation.y = 0; }
        } else if (k === 'ceil') { m.position.set((p.gx + U / 2) / U, y, (p.gz + U / 2) / U); m.rotation.y = 0; }
        else { const [w, d] = size(p); m.position.set((p.gx + w / 2) / U, y, (p.gz + d / 2) / U); m.rotation.y = -p.r * Math.PI / 2; }
      }
      for (const [uid, m] of meshes) if (!L.some(p => p.uid === uid)) { scene.remove(m); dispose(m); meshes.delete(uid); }
      mark(); draw();
    }
    let bad = false;
    function mark() {
      const m = selUid && meshes.get(selUid);
      outline.visible = !!m; if (m) { outline.setFromObject(m); outline.material.color.set(bad ? 0xff3030 : 0xff7fa0); }
      const g = glowUid && meshes.get(glowUid); if (g) { glow.setFromObject(g); placePin(g); } else { glow.visible = false; pin.visible = false; }
    }
    function enterRoom(id) {
      curId = id; selUid = null; bad = false; zoom = 1; panX = 0; panZ = 0; clearMeshes(); buildShell(); resize(); relayout(); ui();
    }

    function remaining(id) { return furn.owned(id) - placed.filter(p => p.id === id).length; }
    const gemsOf = () => (ctx.gems ? ctx.gems.get() : null);
    function planUI() {
      if (SOLO) { planEl.innerHTML = soloPlan(); return; }
      const xs = house.rooms.map(r => r.sx), ys = house.rooms.map(r => r.sy), x0 = Math.min(...xs), y0 = Math.min(...ys), W = Math.max(...xs) - x0 + 1, H = Math.max(...ys) - y0 + 1;
      const tiles = house.rooms.map(r => `<button data-room="${r.id}" style="grid-column:${r.sx - x0 + 1};grid-row:${r.sy - y0 + 1};${btn(r.id === cur().id ? undefined : '#fff', r.id === cur().id ? '#fff' : ink)};border-radius:10px;padding:4px 6px;font-size:11px;box-shadow:0 1px 5px #0002;min-width:56px;overflow:hidden;text-overflow:ellipsis">${r.name}<br><span style="font-weight:600;opacity:.75">${r.cols}×${r.rows}</span></button>`).join('');
      planEl.innerHTML = `<div style="flex:1;min-width:0;overflow:auto"><div style="display:grid;grid-template-columns:repeat(${W},auto);grid-template-rows:repeat(${H},auto);gap:4px;width:max-content" title="間取り">${tiles}</div></div>
        <div style="text-align:right;font-weight:800;font-size:13px;line-height:1.5;white-space:nowrap">🪙 <span data-bind="coins">${fmtN(ctx.wallet.get())}</span>${gemsOf() != null ? `<br>💎 <span data-bind="gems">${fmtN(gemsOf())}</span>` : ''}</div>
        ${mode === 'edit' ? `<button data-a="size" style="${btn('linear-gradient(160deg,#9fe3c0,#6fcf9f)')};padding:8px 12px;font-size:13px">🏠 ${MODEL ? '広さ' : SREQ ? '色' : SOLO ? '広げる・色' : 'ひろげる'}</button>` : ''}${MODEL ? `<button data-a="mdone" style="${btn('linear-gradient(160deg,#ffb3c7,#ff7fa0)')};padding:8px 12px;font-size:13px">✅ 登録して もどる</button>` : ''}`;
    }
    function ui() {
      planUI();
      const view = mode === 'view';
      tip.style.display = view ? 'none' : ''; ctl.style.display = view ? 'none' : ''; inv.style.display = view ? 'none' : 'flex'; hz.style.display = view ? 'none' : 'flex'; car.style.display = view ? '' : 'none';
      if (view) { selUid = null; outline.visible = false; tip.textContent = 'スライドしてえらぶ。真ん中のアイコンか、光っている家具をタップで開くよ。'; return; }
      const p = placed.find(x => x.uid === selUid), k = p && kindOf(p.id);
      tip.textContent = p ? `${ITEM[p.id].name}をえらび中。ドラッグで動かせるよ。ほかの家具はダブルタップでえらぶ。` : (Object.keys(furn.inv()).length ? '家具はダブルタップでえらぶよ。何もない所をドラッグで向きを変えられるよ。' : (SOLO ? (SREQ ? '置ける家具がないよ。マージの「🛠 家具」で作るか、わたしの部屋から「しまう」と使えるよ。' : 'まだ置ける家具がないよ。マージの「🛠 家具」で作ろう。') : 'まだ家具がないよ。ショップで買ってこよう。'));
      const canLock = p && ITEM[p.id].cat === 'かざり';   // かざりだけ、ロックできる(まちがって動かさない・しまわない)
      if (p && p.lk) tip.textContent = `${ITEM[p.id].name}は🔒位置ロック中(動かないよ)。動かすときは、ロックをはずしてね。`;
      const drapeButton = (bit, label) => {
        const on = !!(drapeMask(p.draped) & bit);
        return `<button data-a="drape" data-side="${bit}" aria-pressed="${on}" style="${btn(on ? '#367f7e' : '#ece7f3', on ? '#fff' : ink)};padding:8px 10px">${on ? '✓ ' : ''}${label}</button>`;
      };
      if (p && ITEM[p.id].drape) tip.textContent = '正面から見た左右のカーテンを、それぞれつけ外しできます。';
      ctl.innerHTML = p ? `${ITEM[p.id].drape ? drapeButton(1, '左') + drapeButton(2, '右') : ''}${canLock ? `<button data-a="lock" style="${btn(p.lk ? '#8f7bd0' : '#a99bbb')}">${p.lk ? '🔓 ロックをはずす' : '🔒 ロック'}</button>` : ''}${(k === 'floor' || k === 'flat') ? `<button data-a="rot" style="${btn('linear-gradient(160deg,#c9b8ea,#b19cd9)')}">まわす</button>` : ''}<button data-a="del" style="${btn('linear-gradient(160deg,#ffcf9f,#ffb27a)')}">しまう</button><button data-a="off" style="${btn('#d9d2e3')}">おわり</button>` : (SOLO ? (SREQ ? `<button data-a="sgive" style="${btn('linear-gradient(160deg,#ffe08a,#ffc93c)', ink)}">🎁 この部屋をわたす</button>` : '') + `<button data-a="smake" style="${btn('linear-gradient(160deg,#ffd0dc,#ffb3c1)')}">🛠 家具をつくる</button>` : `<button data-a="done" style="${btn('linear-gradient(160deg,#ffe08a,#ffc93c)', ink)}">✓ もようがえを終える</button><button data-a="shop" style="${btn('linear-gradient(160deg,#ffd0dc,#ffb3c1)')}">🛒 家具を買う</button>`);
      const owned = ITEMS.filter(it => furn.owned(it.id) > 0);
      inv.innerHTML = owned.map(it => { const r = remaining(it.id); return `<button data-i="${it.id}" style="${btn(r > 0 ? '#fff' : '#ece7f3', r > 0 ? ink : '#a99bbb')};box-shadow:0 1px 6px #0002;${r > 0 ? '' : 'cursor:default'}">${it.name} ×${r}</button>`; }).join('');
    }

    // ひろげる・部屋を増やす
    let sheetMsg = '';
    const WALLS = [0xffe9ef, 0xe9f3ff, 0xfff3d9, 0xe6f4e8, 0xf3e8ff, 0xffffff, 0xf0e6dc, 0xdfe3ea], FLOORS = [0xf8e6c8, 0xd9b68c, 0xa9805a, 0xe8e2da, 0xcfe3d4, 0xf3d5dc];
    const hx = n => '#' + (n >>> 0).toString(16).padStart(6, '0');
    function colorRows(r) {   // かべ紙・床の色: 見本は無料 / 自分で作る色は 💎1(作った色は、その部屋でずっと使える)
      const sw = (k, c, on) => `<button data-x="col" data-k="${k}" data-c="${c}" title="" style="width:34px;height:34px;border-radius:10px;border:${on ? '3px solid #ff7fa0' : '2px solid #e3dbea'};background:${hx(c)};padding:0;flex:none"></button>`;
      const row = (k, label, list, curC, own) => `<div style="background:#fff;border-radius:16px;padding:10px 12px;margin-bottom:8px;box-shadow:0 2px 8px #0001"><div style="font-weight:800;margin-bottom:6px">${label}</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">${list.map(c => sw(k, c, curC === c)).join('')}${own != null && !list.includes(own) ? sw(k, own, curC === own) : ''}
        <label style="${btn('linear-gradient(160deg,#ffd6e3,#ffb3c7)', ink)};padding:6px 10px;font-size:12px;position:relative;cursor:pointer">🎨 自分で作る 💎1<input type="color" data-own="${k}" value="${hx(curC ?? list[0])}" style="position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer"></label></div></div>`;
      const out = row('wall', 'かべ紙の色', WALLS, r.wall ?? null, r.cw ?? null) + row('floor', '床の色', FLOORS, r.floor ?? null, r.cf ?? null);
      return SOLO ? out.replace(/<label[^]*?<\/label>/g, '') : out;   // 単体: 自分で作る色(ダイヤ)はない
    }
    // ---- 単体マージの部屋: 上の帯・広げるシート・わたす ----
    function soloPlan() {
      const coin = '';   // 部屋づくりでは、お金を使わない
      const sz = `<button data-a="size" style="${btn('linear-gradient(160deg,#9fe3c0,#6fcf9f)')};padding:8px 10px;font-size:12px;flex:none">🏠 ${SREQ ? '色' : '広げる・色'}</button>`;
      let info;
      if (SREQ) {
        const q = soloReq.get(), ck = soloReq.check(q);
        info = `<div style="font-size:12px;line-height:1.45"><b>${NPC_NAME[q.who] || q.who}</b>「${q.text}」<br>${ck.rows.map(r => `<span style="white-space:nowrap;color:${r.have >= r.n ? '#2f9e62' : ink}">${r.have >= r.n ? '✅' : '⬜'}${r.cat} ${Math.min(r.have, r.n)}/${r.n}</span>`).join(' ')}</div>`;
      } else {
        const g = houseData.growInfo(), n = cur().cols;
        info = `<div style="font-size:12px;line-height:1.45"><b>${n}×${n}</b> の部屋<br>${g.max ? 'いちばん広い部屋だよ!' : `<span style="color:${g.have >= g.need ? '#2f9e62' : ink}">すてき度 ${Math.min(g.have, g.need)}/${g.need}</span> ・ Lv${g.item.lv}以上の品 ${g.item.n}こ で広がる`}</div>`;
      }
      return `<div style="flex:1;min-width:0">${info}</div>${coin}${sz}`;
    }
    function soloSheet(r) {
      const g = SREQ ? null : houseData.growInfo();
      const grow = !g ? '' : `<div style="background:#fff;border-radius:16px;padding:10px 12px;margin-bottom:8px;box-shadow:0 2px 8px #0001">
        <div style="font-weight:800">部屋を広げる（いま ${r.cols}×${r.rows}）</div>
        ${g.max ? '<div style="font-size:13px;color:#8d7f9e;margin-top:4px">これ以上は広げられないよ</div>' : `<div style="font-size:13px;margin:6px 0 8px;line-height:1.6">${g.have >= g.need ? '✅' : '⬜'} すてき度 ${g.need}（いま ${g.have}。置いた家具の★の合計）<br>⬜ マージで Lv${g.item.lv}以上の品を ${g.item.n}こ おさめる（品は なくなるよ）<br><span style="color:#8d7f9e;font-size:12px">広げると ${r.cols + 1}×${r.rows + 1} になって、作れる家具がふえることがあるよ</span></div>
        <button data-x="sgrow" style="${btn(g.ok ? undefined : '#d9d2e3')};width:100%">${g.ok ? '🧩 マージで品をおさめて広げる' : `すてき度が あと ${g.need - g.have} たりないよ`}</button>`}</div>`;
      sheet.style.display = 'flex';
      sheet.innerHTML = `<div style="background:#fffaf0;border-radius:22px 22px 0 0;width:min(520px,100%);max-height:88%;overflow:auto;padding:14px 16px calc(16px + env(safe-area-inset-bottom,0px))">
        <h3 style="margin:0 0 6px">🏠 ${SREQ ? '依頼の部屋の色' : r.name + 'の 広さ・色'}</h3>${sheetMsg ? `<p style="margin:0 0 8px;font-size:13px;color:#e0556b">${sheetMsg}</p>` : ''}
        ${grow}${colorRows(r)}
        ${SREQ ? '' : `<div style="background:#fff;border-radius:16px;padding:10px 12px;margin-bottom:10px;box-shadow:0 2px 8px #0001"><div style="font-weight:800;margin-bottom:6px">部屋の名前</div><input class="nm" value="${r.name}" maxlength="10" style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:10px;border:2px solid #e3dbea;font:inherit"></div>`}
        <button data-x="close" style="${btn('#d9d2e3', ink)};width:100%">とじる</button></div>`;
    }
    function soloGive() {   // わたす前に、なくなる家具を見せて確認する
      const q = soloReq.get(), ck = soloReq.check(q);
      if (!ck.ok) { tip.textContent = 'まだ そろっていないよ: ' + ck.rows.filter(r => r.have < r.n).map(r => `${r.cat} あと${r.n - r.have}こ`).join('、'); return; }
      const rw = soloReq.reward(q), names = q.put.map(p => ITEM[p.id] && ITEM[p.id].name).filter(Boolean);
      sheet.style.display = 'flex';
      sheet.innerHTML = `<div style="background:#fffaf0;border-radius:22px 22px 0 0;width:min(520px,100%);padding:14px 16px calc(16px + env(safe-area-inset-bottom,0px))">
        <h3 style="margin:0 0 6px">🎁 ${NPC_NAME[q.who] || q.who}に わたす</h3>
        <p style="margin:0 0 8px;font-size:13px;line-height:1.6">置いた家具 ${names.length}こ(${names.join('、')})は、わたすと なくなるよ。</p>
        <p style="margin:0 0 12px;font-size:13px;line-height:1.6">ごほうび: ⚙生成機のパーツ 💗なかよし${rw.early ? ` 📜「${rw.earlyName}」の作り方` : ''}</p>
        <div style="display:flex;gap:8px"><button data-x="close" style="${btn('#d9d2e3', ink)};flex:1">やめる</button><button data-x="sgok" style="${btn()};flex:2">わたす</button></div></div>`;
    }
    function soloTip() { tip.textContent = SREQ ? '条件の家具を置いたら「🎁 この部屋をわたす」。わたした家具は なくなるよ。' : '家具を置いて、部屋を育てよう。すてき度(置いた家具の★の合計)がたまったら、マージの品をおさめて広げられるよ。'; }
    function openSheet() {
      const r = cur(), g = gemsOf(), M = !!houseData.model;
      if (SOLO) { soloSheet(r); return; }
      const row = (axis, label) => {
        const full = r[axis] >= SIDE_MAX, P = houseData.linePrice(r.id, axis, ctx.house);
        const cb = P.coins != null ? `<button data-x="${axis}" data-via="coins" style="${btn(ctx.wallet.get() >= P.coins ? undefined : '#d9d2e3')};flex:1">🪙 ${fmtN(P.coins)}</button>` : '';
        const gb = g != null && !M ? `<button data-x="${axis}" data-via="gems" style="${btn(g >= P.gems ? 'linear-gradient(160deg,#9fd0ff,#6fb2f0)' : '#d9d2e3')};flex:1">💎 ${P.gems}</button>` : '';
        const mb = M ? `<button data-x="${axis}" data-via="free" style="${btn()};flex:1">＋ 広げる</button><button data-x="${axis}" data-via="shrink" style="${btn('#d9d2e3', ink)};flex:1">− せまく</button>` : '';
        return `<div style="background:#fff;border-radius:16px;padding:10px 12px;margin-bottom:8px;box-shadow:0 2px 8px #0001">
          <div style="font-weight:800">${label}（いま ${r[axis]}マス${full ? '・これ以上は広げられないよ' : ''}）</div>
          ${full && !M ? '' : `<div style="display:flex;gap:8px;margin-top:8px">${M ? mb : cb + gb}</div>`}
          ${!M && P.coins == null && !full ? '<div style="font-size:11px;color:#8d7f9e;margin-top:4px">この部屋は、ダイヤで広げられるよ(1マスごとに 1→2→4→8…)</div>' : ''}</div>`;
      };
      sheet.style.display = 'flex';
      sheet.innerHTML = `<div style="background:#fffaf0;border-radius:22px 22px 0 0;width:min(520px,100%);max-height:88%;overflow:auto;padding:14px 16px calc(16px + env(safe-area-inset-bottom,0px))">
        <div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0">🏠 ${r.name}の 広さ・色</h3><b style="background:#fff3cf;border-radius:999px;padding:5px 12px;font-size:13px">🪙 <span data-bind="coins">${fmtN(ctx.wallet.get())}</span>${g != null ? ` 💎 <span data-bind="gems">${fmtN(g)}</span>` : ''}</b></div>
        <p style="margin:6px 0 10px;font-size:13px;color:#8d7f9e">${sheetMsg || 'いまは ' + r.cols + '列 × ' + r.rows + '行。' + (M ? '広さは自由に変えられるよ。' : '1列・1行ごとに広げられるよ(かべの反対がわにのびるから、家具は動かないよ)。') + 'かべ紙と床の色は、見本なら無料で変えられるよ。'}</p>
        ${row('cols', 'よこ（列）を1つ')}${row('rows', 'たて（行）を1つ')}
        ${g != null && !M ? `<div style="background:#fff;border-radius:16px;padding:10px 12px;margin-bottom:8px;box-shadow:0 2px 8px #0001"><div style="font-weight:800">もうひとつ、部屋を増やす（${house.rooms.length}部屋・💎 ${houseData.roomPrice(ctx.house)}）</div><div style="font-size:12px;color:#8d7f9e;margin:2px 0 8px">いまの部屋のとなりに、新しい部屋がつながるよ。ダイヤだけで増やせるよ。</div><button data-x="room" style="${btn(g >= houseData.roomPrice(ctx.house) ? 'linear-gradient(160deg,#9fd8ff,#6cb8f0)' : '#d9d2e3')};width:100%">💎 ${houseData.roomPrice(ctx.house)} で 部屋を増やす</button></div>` : ''}
        ${colorRows(r)}
        <div style="background:#fff;border-radius:16px;padding:10px 12px;margin-bottom:8px;box-shadow:0 2px 8px #0001"><div style="font-weight:800;margin-bottom:6px">部屋の種類</div><div style="display:flex;gap:6px">${ROOM_TYPES.map(([k, n]) => `<button data-x="type" data-t="${k}" style="${btn((r.type || '') === k ? undefined : '#ece7f3', (r.type || '') === k ? '#fff' : ink)};flex:1;padding:8px 0;font-size:13px">${n}</button>`).join('')}</div><div style="font-size:12px;color:#8d7f9e;margin-top:6px">キッチン・バスルームは、床がタイルになるよ。家具はショップの「キッチン・おふろ」から。</div></div>
        <div style="background:#fff;border-radius:16px;padding:10px 12px;margin-bottom:10px;box-shadow:0 2px 8px #0001"><div style="font-weight:800;margin-bottom:6px">部屋の名前</div><input class="nm" value="${r.name}" maxlength="10" style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:10px;border:2px solid #e3d9f0;font:inherit;color:${ink}"></div>
        <button data-x="close" style="${btn('#d9d2e3', ink)};width:100%">とじる</button></div>`;
    }
    sheet.addEventListener('change', async e => {
      const inp = e.target.closest && e.target.closest('[data-own]'); if (!inp) return;
      const k = inp.dataset.own, c = parseInt(inp.value.slice(1), 16), r = cur();
      if (!ctx.gems) { sheetMsg = 'ダイヤが使えない場所だよ'; openSheet(); return; }
      if (!(await confirmPay({ label: `${k === 'wall' ? 'かべ紙' : '床'}の色を作る(この部屋でずっと使えるよ)`, price: 1, have: ctx.gems.get(), icon: '💎', unit: 'ダイヤ', yes: '作る' }))) { openSheet(); return; }
      if (!ctx.gems.spend(1)) { sheetMsg = 'ダイヤが足りないよ'; openSheet(); return; }
      houseData.setColor(r.id, k, c, true); house = houseData.get(); sheetMsg = '色を作ったよ！'; buildShell(); draw(); ui(); openSheet();
    });
    sheet.onclick = async e => {
      if (e.target === sheet) { sheet.style.display = 'none'; return; }
      const b = e.target.closest('[data-x]'); if (!b) return;
      const x = b.dataset.x, r = cur();
      if (x === 'close') { const nm = sheet.querySelector('.nm'); if (nm && nm.value.trim() && nm.value !== r.name) { houseData.rename(r.id, nm.value.trim()); house = houseData.get(); } sheet.style.display = 'none'; sheetMsg = ''; ui(); return; }
      if (x === 'sgok' && SREQ) {
        const res = soloReq.deliver(); sheet.style.display = 'none'; if (res.err) { tip.textContent = res.err; return; }
        placed = furn.placed(); clearMeshes(); relayout(); draw(); ui();
        tip.textContent = `🎉 ${NPC_NAME[res.who] || res.who}「ありがとう!」 ⚙パーツ${res.rw.early ? ` 📜「${res.rw.earlyName}」が作れるようになったよ` : ''}`;
        setTimeout(() => toMerge({ reqDone: 1 }), 1800); return;
      }
      if (x === 'sgrow' && SOLO) { if (houseData.growInfo().ok) toMerge({ grow: 1 }); return; }
      if (x === 'grow' && SOLO) { const err = houseData.grow(); sheetMsg = err; house = houseData.get(); if (!err) { placed = furn.placed(); buildShell(); resize(); relayout(); sheet.style.display = 'none'; ui(); tip.textContent = `🎉 部屋が ${cur().cols}×${cur().rows} に広がったよ!`; return; } openSheet(); return; }
      if (x === 'col') { houseData.setColor(r.id, b.dataset.k, +b.dataset.c); house = houseData.get(); buildShell(); draw(); ui(); openSheet(); return; }
      if (x === 'type') { houseData.setType(r.id, b.dataset.t); house = houseData.get(); buildShell(); ui(); openSheet(); return; }
      if (x === 'room') {
        { if (ctx.gems && !(await confirmPay({ label: '部屋をふやす', price: houseData.roomPrice(ctx.house), have: ctx.gems.get(), icon: '💎', unit: 'ダイヤ' }))) return; }
        const res = houseData.addRoom(r.id, ctx);
        if (res.err) sheetMsg = res.err; else { house = houseData.get(); sheetMsg = ''; sheet.style.display = 'none'; enterRoom(res.room.id); tip.textContent = `「${res.room.name}」ができたよ！ 家具を置いてみよう。`; return; }
        openSheet(); return;
      }
      if (houseData.model) { const err = houseData.expand(r.id, x, b.dataset.via); sheetMsg = err || ''; house = houseData.get(); placed = furn.placed(); buildShell(); resize(); relayout(); ui(); openSheet(); return; }   // モデルルームは、ただで広げたり、せまくしたりできる
      { const P = houseData.linePrice(r.id, x, ctx.house), g = b.dataset.via === 'gems'; if (!(await confirmPay(g ? { label: `${x === 'cols' ? 'よこ' : 'たて'}に 1マス 広げる`, price: P.gems, have: ctx.gems ? ctx.gems.get() : 0, icon: '💎', unit: 'ダイヤ' } : { label: `${x === 'cols' ? 'よこ' : 'たて'}に 1マス 広げる`, price: P.coins, have: ctx.wallet.get() }))) return; }
      const err = houseData.expand(r.id, x, b.dataset.via, ctx);
      sheetMsg = err || `${x === 'cols' ? 'よこ' : 'たて'}に 1マス 広がったよ！`;
      house = houseData.get(); buildShell(); resize(); relayout(); ui(); openSheet();
    };

    // 操作
    planEl.onclick = e => {
      const id = e.target.closest('[data-room]')?.dataset.room; if (id && id !== cur().id) { enterRoom(id); return; }
      if (e.target.closest('[data-a="size"]')) { sheetMsg = ''; openSheet(); }
      if (e.target.closest('[data-a="mdone"]')) { try { ctx.open('shop', { tab: 'model' }); } catch (er) { ctx.close && ctx.close(); } }
    };
    ctl.onclick = e => {
      const a = e.target.closest('[data-a]')?.dataset.a, p = placed.find(x => x.uid === selUid);
      if (a === 'done') { if (MODEL) { try { ctx.open('shop', { tab: 'model' }); } catch (e) { ctx.close && ctx.close(); } return; } mode = 'view'; selUid = null; mark(); ui(); focusItem(menu && menu.current()); return; }
      if (SOLO && a === 'sback') { toMerge(); return; }
      if (SOLO && a === 'smake') { toMerge({ craft: 1 }); return; }
      if (SOLO && a === 'sgive') { soloGive(); return; }
      if (a === 'walk') { enterWalk(); return; }
      if (a === 'album') { ctx.open('album', { from: 'home' }); return; }
      if (a === 'shop') { ctx.open('shop', { from: 'home' }); return; }   // ネットショッピング(家からそのままショップへ)
      if (a === 'gbox') { ctx.open('gamebox', { from: 'home' }); return; }   // チャンクボックス(英語対戦・あそびゲーム)
      if (a === 'tank') { ctx.open('fishing', { tab: 'tank', from: 'home' }); return; }   // 水槽(英語の釣り堀で釣った魚を育てる)
      if (a === 'study') { ctx.emit('study'); return; }   // 組み込み先(かまってチャンクTOWN)の勉強部屋を開く
      if (!a || !p) return;
      const before = snap();
      if (a === 'off') selUid = null;
      else if (a === 'drape' && ITEM[p.id].drape) {
        p.draped = drapeMask(p.draped) ^ Number(e.target.closest('[data-side]').dataset.side);
        save();
      }
      else if (a === 'lock') { if (ITEM[p.id].cat === 'かざり') { p.lk = p.lk ? 0 : 1; save(); } }
      else if (a === 'del') { placed = placed.filter(x => x !== p); selUid = null; save(); }
      else if (a === 'rot') {
        const rm = cur();
        for (const r of [1, 2, 3]) {
          const q = { ...p, r: (p.r + r) % 4 };
          // 回したあとにはみ出すときは、はみ出さないようにずらして試す
          const [w, d] = size(q);
          if (q.id === 'partition') {
            const [pw, pd] = size(p);
            q.gx = clamp(p.gx + (pw - w) / 2, 0, rm.cols * U - w);
            q.gz = clamp(p.gz + (pd - d) / 2, 0, rm.rows * U - d);
          } else { q.gx = Math.min(q.gx, rm.cols * U - w); q.gz = Math.min(q.gz, rm.rows * U - d); }
          if (inside(rm, q)) { Object.assign(p, q); save(); break; }
        }
      }
      remember(before); ui(); relayout();
    };
    inv.onclick = e => {
      const id = e.target.closest('[data-i]')?.dataset.i; if (!id || remaining(id) <= 0) return;
      const rm = cur(), near = { x: Math.max(0, Math.min(rm.cols, cam.position.x)) * U, z: Math.max(0, Math.min(rm.rows, cam.position.z)) * U };   // カメラにいちばん近い所(手前)に出す
      const before = snap(), p = findSpot(rm, list(), { uid: uidOf(), id, room: rm.id, gx: 0, gz: 0, r: 0 }, near);
      placed.push(p); selUid = p.uid; save(); remember(before); ui(); relayout();
    };

    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), pt = new THREE.Vector3();
    const groundAt = y => new THREE.Plane(new THREE.Vector3(0, 1, 0), -y);
    function aim(e) { const r = cv.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, cam); }
    function hitUid(e) { aim(e); const h = ray.intersectObjects([...meshes.values()], true)[0]; return h?.object.userData.uid || null; }
    // ゆか側：つかんだ位置からのずれ off を保ったまま、半マスにそろえる
    function cellFor(e, p, off) {
      aim(e); const k = kindOf(p.id);
      if (!ray.ray.intersectPlane(groundAt(k === 'ceil' ? Y[p.uid] : (Y[p.uid] || 0)), pt)) return null;
      const rm = cur(), [w, d] = k === 'ceil' ? [U, U] : size(p), cx = pt.x * U + (off ? off.x : 0), cz = pt.z * U + (off ? off.z : 0);
      if (p.id === 'partition') {
        // 既存の中心座標を保ち、薄い側は壁際まで、両軸とも0.05マス刻み。
        const edge = (center, len, total) => clamp(Math.round((center - len / 2) * 10) / 10, len === U ? -0.9 : 0, total * U - len + (len === U ? 0.9 : 0));
        return { gx: edge(cx, w, rm.cols), gz: edge(cz, d, rm.rows) };
      }
      return { gx: Math.max(0, Math.min(rm.cols * U - w, Math.round(cx - w / 2))), gz: Math.max(0, Math.min(rm.rows * U - d, Math.round(cz - d / 2))) };
    }
    // かべ側：どちらの壁か・壁にそった位置・高さ
    const wallN = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), wallW = new THREE.Plane(new THREE.Vector3(1, 0, 0), 0), v2 = new THREE.Vector3();
    function wallFor(e, p) {
      aim(e); const rm = cur(), len = wallLen(p), hh = heightOf(p.id); let best = null;
      if (ray.ray.intersectPlane(wallN, v2) && v2.x >= 0 && v2.x <= rm.cols && v2.y >= 0 && v2.y <= WALL_H) best = { side: 'n', a: v2.x, y: v2.y, t: v2.distanceTo(ray.ray.origin) };
      if (ray.ray.intersectPlane(wallW, v2) && v2.z >= 0 && v2.z <= rm.rows && v2.y >= 0 && v2.y <= WALL_H) { const t = v2.distanceTo(ray.ray.origin); if (!best || t < best.t) best = { side: 'w', a: v2.z, y: v2.y, t }; }
      if (!best) return null;
      const total = (best.side === 'n' ? rm.cols : rm.rows) * U;
      return { wall: best.side, gx: Math.max(0, Math.min(total - len, Math.round(best.a * U - len / 2))), y: Math.round(Math.max(0.1, Math.min(WALL_H - hh - 0.05, best.y - hh / 2)) * 10) / 10 };
    }
    const mover = (e, p, off) => (kindOf(p.id) === 'wall' ? wallFor(e, p) : cellFor(e, p, off));
    const toTop = p => { placed = placed.filter(x => x !== p); placed.push(p); };   // 動かした家具は一番上にのる
    let drag = null;
    // この部屋の操作は、外側(町の操作)に伝えない(伝わると、町のほうが指を横取りして動けなくなる)
    for (const t of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) cv.addEventListener(t, e => e.stopPropagation());
    const ptrs = new Map(); let pinch = null;
    const pinchState = () => { const [a, b] = [...ptrs.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; };
    cv.onpointerdown = e => {
      if (walk) return;
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size === 2) {   // 2本指：つかんでいた家具はもとにもどして、拡大・縮小とスクロールに切りかえる
        if (drag) { Object.assign(drag.p, drag.from); drag = null; relayout(); }
        turn = null; pinch = { ...pinchState(), zoom }; return;
      }
      if (ptrs.size > 2) return;
      const u = hitUid(e);
      if (u && u === selUid && !(placed.find(x => x.uid === u) || {}).lk) {   // えらんでいる家具だけ、つかんで動かせる(ロック中は動かせない)
        const p = placed.find(x => x.uid === u), k = kindOf(p.id); bad = false;
        let off = null;
        if (k !== 'wall') { aim(e); if (ray.ray.intersectPlane(groundAt(Y[u] || 0), pt)) { const [w, d] = k === 'ceil' ? [U, U] : size(p); off = { x: p.gx + w / 2 - pt.x * U, z: p.gz + d / 2 - pt.z * U }; } }
        drag = { p, from: { ...p }, before: snap(), off, moved: false, id: e.pointerId }; cv.setPointerCapture(e.pointerId); mark(); draw();
        return;
      }
      // それ以外:ドラッグなら見る向きを変える。タップなら(はなしたときに)ダブルタップの判定・えらび中の家具をそこへ
      turn = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: camYaw, pitch: camPitch, moved: false, uid: u }; cv.setPointerCapture(e.pointerId);
    };
    let turn = null, lastTap = null;
    function tapAt(e, u) {
      const now = performance.now();
      if (mode === 'view') {   // ながめるとき:家具をタップすると、その画面が開く(動かすのは、もようがえのときだけ)
        const p = u && list().find(x => x.uid === u), it = p && menu && menu.itemFor(p.id);
        if (p && isBathFixture(p.id) && ownedBathCast().length) { setGlow(null); enterWalk(); chooseBath(p); return; }
        if (it) { menu.select(it.k); run(it); } else if (p) { tip.textContent = `${ITEM[p.id].name}。動かすときは「🛋 もようがえ」から。`; tip.style.display = ''; clearTimeout(tapAt.t); tapAt.t = setTimeout(() => { if (mode === 'view') tip.style.display = 'none'; }, 2500); }
        return;
      }
      if (u) {
        if (lastTap && lastTap.uid === u && now - lastTap.t < 450) { selUid = u; bad = false; lastTap = null; ui(); mark(); draw(); return; }   // ダブルタップでえらぶ
        lastTap = { uid: u, t: now };
        if (u !== selUid) tip.textContent = 'えらぶときは、ダブルタップしてね。';
        return;
      }
      lastTap = null;
      if (selUid) {
        const p = placed.find(x => x.uid === selUid); if (p && p.lk) { tip.textContent = '🔒 位置ロック中だよ(動かせない)'; return; }
        const c = p && mover(e, p, null);
        if (c) { const before = snap(), from = { ...p }; Object.assign(p, c); if (inside(cur(), p)) { toTop(p); save(); remember(before); } else { Object.assign(p, from); tip.textContent = 'そこには置けないよ。'; } relayout(); }
      }
    }
    cv.onpointermove = e => {
      if (walk) return;
      if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && ptrs.size >= 2) {
        const c = pinchState(), k = baseDist / zoom * 2 * Math.tan(19 * Math.PI / 180) / (cv.clientHeight || 300);
        const dx = c.mx - pinch.mx, dy = c.my - pinch.my, r = cur();
        const rx = Math.cos(camYaw), rz = -Math.sin(camYaw), fx = -Math.sin(camYaw), fz = -Math.cos(camYaw); panX = Math.max(-r.cols / 2, Math.min(r.cols / 2, panX + k * (-rx * dx + fx * dy))); panZ = Math.max(-r.rows / 2, Math.min(r.rows / 2, panZ + k * (-rz * dx + fz * dy)));
        pinch.mx = c.mx; pinch.my = c.my; zoom = Math.max(ZMIN, Math.min(ZMAX, pinch.zoom * c.d / pinch.d)); resize(); return;
      }
      if (turn && e.pointerId === turn.id) {
        const dx = e.clientX - turn.x, dy = e.clientY - turn.y; if (Math.hypot(dx, dy) > 8) turn.moved = true;
        if (turn.moved) { camYaw = turn.yaw - dx * 0.008; camPitch = Math.max(0.22, Math.min(1.4, turn.pitch + dy * 0.005)); resize(); }
        return;
      }
      if (!drag || e.pointerId !== drag.id) return;
      const c = mover(e, drag.p, drag.off); if (!c) return;
      if (Object.keys(c).some(k => c[k] !== drag.p[k])) { drag.moved = true; Object.assign(drag.p, c); relayout(); }
    };
    const up = e => {
      ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null;
      if (turn && e.pointerId === turn.id) { const t0 = turn; turn = null; if (!t0.moved && e.type === 'pointerup') tapAt(e, t0.uid); return; }
      if (!drag || e.pointerId !== drag.id) return;
      const p = drag.p;
      if (drag.moved && !inside(cur(), p)) { Object.assign(p, drag.from); tip.textContent = 'そこには置けないよ。'; } else if (drag.moved) { toTop(p); save(); remember(drag.before); }
      drag = null; relayout();
    };
    cv.onpointerup = up; cv.onpointercancel = up;

    // ---- 歩く(自分が部屋の中に立って、歩きまわる。写真も撮れる) ----
    // お客さん(はなちゃん):手をつないで歩く・となりにすわる/ねる・話す
    const guest = ctx.params && ctx.params.guest || null;
    const GL = k => { const L = (guest && guest.lines && guest.lines[k]) || ['…']; return L[Math.floor(Math.random() * L.length)]; };
    let gch = null, gPose = null, gHold = false, gK = 0, gx = 0, gz = 0, gry = 0, gBub = null, gBubT = 0;
    const holdP = new THREE.Vector3();
    let wPose = null, wy = 0, wLast = '', wInput = null, wme = null, wyaw = 0.8, wpitch = 0.3, wdist = 4.2, wx = 0, wz = 0, wry = 0, wspeed = 0, blockers = [], wUI = null;
    const editEls = [planEl, tip, ctl, inv, zm, hz, car];
    // 入浴はこの部屋に置いた家具と、その人が所持する水着に限定する。運営の確認時だけ全員。
    let bathSession = null, bathPicker = null;
    // キャラを見る画面と同じ既存の運営フラグ。会員・誕生月は購入扱いにしない。
    const bathAdmin = () => { try { return JSON.parse(localStorage.getItem('cs:core:admin')) === true; } catch { return false; } };
    const ownedBathCast = () => !MODEL && !SOLO ? bathCast(ctx.member, bathAdmin()) : [];
    const bathAllowed = (p, ids) => !MODEL && !SOLO && canStartBath(ctx.member, list(), p, ids, bathAdmin());
    function closeBathPicker() { bathPicker?.remove(); bathPicker = null; }
    function endBath() {
      const s = bathSession; bathSession = null;
      if (!s) return;
      s.view?.dispose();
      if (wme) wme.root.visible = true;
      if (gch) gch.root.visible = true;
      [wyaw, wpitch, wdist] = s.camera;
      for (const b of wUI?.querySelectorAll('[data-w="talk"],[data-w="bye"],[data-w="goro"]') || []) b.style.display = '';
      wLast = '';
    }
    function bathMessage(msg) {
      if (!wUI) return;
      const d = document.createElement('div'); d.textContent = msg;
      d.style.cssText = 'position:absolute;left:50%;top:62px;transform:translateX(-50%);background:#fffaf2;border-radius:12px;padding:8px 12px;z-index:6;font-size:13px;text-align:center;color:#5a4a6b;pointer-events:none';
      wUI.appendChild(d); setTimeout(() => d.remove(), 3500);
    }
    async function startBath(p, ids) {
      closeBathPicker();
      if (bathSession || !walk || MODEL || SOLO || !bathAllowed(p, ids)) return;
      const fixture = meshes.get(p.uid); if (!fixture) return;
      const s = { p, ids, fixture, camera:[wyaw,wpitch,wdist], view:null };
      bathSession = s; wspeed = 0; wLast = '';
      wme.root.visible = false; if (gch) gch.root.visible = false;
      for (const b of wUI.querySelectorAll('[data-w="talk"],[data-w="bye"],[data-w="goro"]')) b.style.display = 'none';
      wyaw = fixture.rotation.y + (p.id === 'bathtub' ? -.55 : .35); wpitch = p.id === 'bathtub' ? .38 : .17;
      // 縦長スマホでも浴槽の左右が切れない距離から始める。
      wdist = p.id === 'bathtub' ? clamp(2.32 / (2 * Math.tan(cam.fov*Math.PI/360) * Math.min(1,cam.aspect)),3.25,9) : 2.8;
      bathMessage('準備中…');
      try {
        const { createBathView } = await import('../game/bathView.js');
        // 動きを読み始める直前にも再確認。購入状態や部屋が変わったら何も表示しない。
        if (bathSession !== s) return;
        if (!bathAllowed(p, ids) || meshes.get(p.uid) !== fixture) { endBath(); return; }
        const view = await createBathView({ scene, fixture, ids, bath:p.id === 'bathtub' });
        if (bathSession !== s || !bathAllowed(p, ids) || meshes.get(p.uid) !== fixture) {
          view.dispose(); if (bathSession === s) endBath(); return;
        }
        s.view = view; wLast = '';
      } catch (e) {
        if (bathSession === s) { endBath(); bathMessage('読みこめなかったよ。もう一度ためしてね。'); }
        console.warn('home bath', e);
      }
    }
    function chooseBath(p) {
      const cast = ownedBathCast();
      if (!cast.length || !isBathFixture(p.id) || !list().includes(p)) return;
      closeBathPicker();
      if (cast.length === 1) { startBath(p, [cast[0].id]); return; }
      const pick = bathPicker = document.createElement('div');
      pick.style.cssText = 'position:absolute;left:50%;bottom:80px;transform:translateX(-50%);background:#fffaf2;border-radius:18px;padding:12px;box-shadow:0 4px 16px #0003;z-index:6;display:flex;flex-direction:column;gap:8px;min-width:200px;max-width:90%;color:#5a4a6b';
      const opt = cast.map(c => '<option value="'+c.id+'">'+c.name+'</option>').join('');
      pick.innerHTML = '<label>キャラクター<select data-first style="display:block;width:100%;font:inherit;padding:8px">'+opt+'</select></label>'
        + (p.id === 'bathtub' ? '<label>いっしょに入る<select data-second style="display:block;width:100%;font:inherit;padding:8px"><option value="">ひとり</option>'+opt+'</select></label>' : '')
        + '<button data-start style="border:0;border-radius:999px;font:inherit;font-weight:800;padding:10px;background:#ffe08a;color:#5a4a6b">はじめる</button><button data-cancel style="border:0;border-radius:999px;padding:8px;font:inherit;background:#ece7f3;color:#5a4a6b">やめる</button>';
      const first=pick.querySelector('[data-first]'), second=pick.querySelector('[data-second]');
      const sync=()=>{if(!second)return;for(const o of second.options)o.disabled=o.value===first.value;if(second.value===first.value)second.value='';};
      first.onchange=sync;sync();
      pick.querySelector('[data-start]').onclick=()=>startBath(p,[first.value,...(second?.value?[second.value]:[])]);
      pick.querySelector('[data-cancel]').onclick=closeBathPicker;
      wUI.appendChild(pick);
    }
    function updateBath(dt, inp) {
      const s = bathSession;
      if (!s) return false;
      if (!bathAllowed(s.p, s.ids) || meshes.get(s.p.uid) !== s.fixture) { endBath(); return false; }
      wyaw -= inp.camDX*.006; wpitch=clamp(wpitch+inp.camDY*.004,.05,1.2); wdist=clamp(wdist+inp.zoom*.6,1.8,9);
      const pos=s.fixture.position, y=pos.y+(s.p.id==='bathtub'?.68:1.03);
      cam.position.set(pos.x+Math.sin(wyaw)*Math.cos(wpitch)*wdist,y+Math.sin(wpitch)*wdist,pos.z+Math.cos(wyaw)*Math.cos(wpitch)*wdist);
      cam.lookAt(pos.x,y,pos.z);
      s.view?.update(dt);
      const label=s.view?'🚪 おわる':'✕ やめる';
      if (wLast!==label && wUI) {wLast=label;const b=wUI.querySelector('[data-w="act"]');b.style.display='';b.textContent=label;}
      return true;
    }
    function calcBlockers() {   // ゆかにじかに置いてある背の高い家具は、とおれない
      blockers = []; Y = stackY(list());
      for (const p of list()) {
        const k = kindOf(p.id); if (k !== 'floor' || (Y[p.uid] || 0) > 0.05 || heightOf(p.id) < 0.35) continue;
        const [w, d] = size(p);
        const bx = p.id === 'partition' && w === U ? 0.46 : 0.05, bz = p.id === 'partition' && d === U ? 0.46 : 0.05;
        blockers.push({ x0: p.gx / U + bx, x1: (p.gx + w) / U - bx, z0: p.gz / U + bz, z1: (p.gz + d) / U - bz });
      }
    }
    function walkTo(nx, nz) { return resolveWalk(nx, nz, cur(), blockers); }
    const standForWalk = () => { standUp(); return [wx,wz]; };
    function updateWalk(dt) {
      const inp = wInput.read();
      if (updateBath(dt, inp)) return;
      [wx, wz, wry, wspeed, wyaw, wpitch, wdist] =
        stepRoom(dt, inp, walkTo, wx, wz, wry, wspeed, wyaw, wpitch, wdist, wPose, standForWalk);
      if (gch) guestUpdate(dt);
      wme.root.position.set(wx, wPose ? wy : 0, wz); wme.root.rotation.y = wry; wme.update(dt, wspeed); wme.root.visible = wdist > 1.9;
      const look = new THREE.Vector3(wx, 1.1, wz), op = wpitch;
      if (wPose) { const lie = wme.pose === 'lie'; const mx = gPose ? (wx + gx) / 2 : wx, mz = gPose ? (wz + gz) / 2 : wz, k = lie ? 0.1 : 0.7; look.set(mx + Math.sin(wyaw) * k, lie ? wy : 0.6 + wy * 0.5, mz + Math.cos(wyaw) * k); }   // すわる・ねるときは、2人が画面の上のほうに見えるように
      followRoom(cam, look, wx, wz, wyaw, op, wdist);
      cv.dataset.wp = wx.toFixed(2) + ',' + wz.toFixed(2);
      // 近くに座れる・寝られる家具があれば、ボタンを出す
      const near = wPose ? wPose.p : seatNear(), door = !wPose && !near ? doorNear() : null;
      const label = wPose ? '🧍 立つ' : near ? (ITEM[near.id].lie ? '🛏 寝る' : near.id === 'bathtub' ? '🛁 入る' : near.id === 'shower' ? '🚿 シャワー' : '🪑 座る') : door ? '🚪 となりの部屋へ' : '';
      if (label !== wLast && wUI) { wLast = label; const b = wUI.querySelector('[data-w="act"]'); b.style.display = label ? '' : 'none'; b.textContent = label; }
    }
    function guestSay(t, sec = 3) {
      if (!wUI) return; gBub?.remove(); gBub = document.createElement('div'); gBub.textContent = `${guest.name}「${t}」`;
      gBub.style.cssText = 'position:absolute;left:50%;top:64px;transform:translateX(-50%);max-width:80%;background:#fffaf2;color:#5a4a6b;border-radius:16px;padding:8px 14px;font-size:14px;font-weight:700;box-shadow:0 2px 8px #0003;pointer-events:none;z-index:5;text-align:center';
      wUI.appendChild(gBub); gBubT = sec;
    }
    function guestUpdate(dt) {
      if (gBubT > 0 && (gBubT -= dt) <= 0) { gBub?.remove(); gBub = null; }
      let sp; [gx, gz, gry, gHold, gK, sp] = followGuest(dt, walkTo, wx, wz, wry, gx, gz, gry, gHold, gK, gPose);
      gch.pose = gPose ? gPose.pose : null; gch.seatH = gPose ? gPose.seatH : null; gch.lieKind = gPose ? gPose.kind : null;
      gch.root.position.set(gx, gPose ? gPose.y : 0, gz); gch.root.rotation.y = gry;
      linkHands(holdP, wme, gch, wx, wz, gx, gz, wPose, gPose, gHold);
      gch.update(dt, sp < 0.08 ? 0 : sp);
    }
    // となりにすわる/ねる(自分の左)
    function guestPose(pose, y, seatH, kind) {
      if (!gch) return;
      const sn = Math.sin(wry), cs = Math.cos(wry);
      gPose = { x: wx + cs * 0.6, z: wz - sn * 0.6, ry: wry, y, pose, seatH, kind };
    }
    function floorLie() {   // 家具がなくても、床にゴロゴロ
       [wx, wz, wy, wPose] = floorRest(walkTo, wx, wz, wry, wme, gch); wspeed = 0; wyaw = wry; wpitch = 0.95; wdist = 3.0;
      guestPose('lie', wme.hasLay ? 0.02 : 0.14, undefined, 'goro');
      if (gch) guestSay(GL('goro'));
    }
    function guestTalk() {
      if (!gch) return;
      const where = wPose ? (wme.pose === 'lie' ? (wPose.floor ? '床にならんでゴロゴロ寝転んで' : 'ベッドにならんで寝転んで') : 'ならんですわって') : '部屋でくつろいで';
      const first = wPose && wme.pose === 'lie' ? GL('talkLie') : GL('talk');
      guest.chat(`いま「${ctx.player?.name || 'あなた'}」の家に遊びに来ていて、${where}、手をつないでおしゃべりしている。`, first);
    }
    function doorNear() {   // ドアのそば(壁かけのドア)
      for (const p of list()) {
        if (!ITEM[p.id].door) continue;
        const a = p.gx / U + wallLen(p) / U / 2, dx = p.wall === 'w' ? 0.45 : a, dz = p.wall === 'w' ? a : 0.45;
        if (Math.hypot(wx - dx, wz - dz) < 1.1) return p;
      }
      return null;
    }
    function goThroughDoor() {
      const others = house.rooms.filter(r => r.id !== cur().id);
      if (!others.length) { if (gch) guestSay('部屋をふやすと、ここから行けるんだって'); else { tip.textContent = '部屋をふやすと、ドアからとなりの部屋へ行けるよ'; } return; }
      const go = id => {
        curId = id; selUid = null; clearMeshes(); buildShell(); relayout(); calcBlockers();
        const d = list().find(p => ITEM[p.id].door), rm = cur();
        if (d) { const a = d.gx / U + wallLen(d) / U / 2; [wx, wz] = walkTo(d.wall === 'w' ? 2.6 : a, d.wall === 'w' ? a : 2.6); wry = d.wall === 'w' ? Math.PI / 2 : 0; wdist = Math.min(wdist, 2.2); }
        else { [wx, wz] = walkTo(rm.cols / 2, rm.rows - 1); wry = Math.PI; }
        wyaw = wry + Math.PI; wPose = null; wme.pose = null; wLast = '';
        if (gch) { gPose = null; gHold = false; gx = wx + Math.cos(wry) * 0.62; gz = wz - Math.sin(wry) * 0.62; [gx, gz] = walkTo(gx, gz); }
        resize();
      };
      if (others.length === 1) return go(others[0].id);
      const pick = document.createElement('div'); pick.style.cssText = 'position:absolute;left:50%;bottom:80px;transform:translateX(-50%);background:#fffaf2;border-radius:18px;padding:10px;box-shadow:0 4px 16px #0003;z-index:6;display:flex;flex-direction:column;gap:6px;min-width:180px';
      pick.innerHTML = `<b style="font-size:13px;color:${ink};text-align:center">どの部屋へ?</b>` + others.map(r => `<button data-r="${r.id}" style="border:0;border-radius:999px;padding:9px 14px;font:inherit;font-weight:800;background:#ffe9a8;color:${ink}">${r.name}</button>`).join('') + `<button data-r="" style="border:0;border-radius:999px;padding:7px;font:inherit;background:#ece7f3;color:${ink}">やめる</button>`;
      pick.onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; pick.remove(); if (b.dataset.r) go(b.dataset.r); };
      wUI.appendChild(pick);
    }
    function seatNear() {
      let best = null, bd = 0.8;
      const bathOK = ownedBathCast().length > 0;
      for (const p of list()) {
        const it = ITEM[p.id]; if (isBathFixture(p.id) ? !bathOK : !(it.sit || it.lie)) continue;
        const [w, d] = size(p), dx = Math.max(p.gx / U - wx, 0, wx - (p.gx + w) / U), dz = Math.max(p.gz / U - wz, 0, wz - (p.gz + d) / U), dd = Math.hypot(dx, dz);
        if (dd < bd) { bd = dd; best = p; }
      }
      return best;
    }
    // 家具に座る/寝る(家具のむきに合わせる)。立つときは、家具の前(ベッドは横)へ
    function takePose(p) {
      if (isBathFixture(p.id)) { chooseBath(p); return; }
      const it = ITEM[p.id], [w, d] = size(p), cx = (p.gx + w / 2) / U, cz = (p.gz + d / 2) / U, yaw = -p.r * Math.PI / 2;
      let pair; [wx, wz, wry, wy, wPose, pair] = restOn(p, it, cx, cz, yaw, Y[p.uid] || 0, wx, wz, wme, gch); wspeed = 0; if (it.lie) { wyaw = wry; wpitch = 0.95; wdist = 3.0; }
      if (pair) { guestPose(it.sit ? 'sit' : 'lie', wy, it.sit, 'sleep'); guestSay(GL(it.sit ? 'sit' : 'lie')); }
    }
    function standUp() {
      if (!wPose) return;
      [wx, wz] = standPoint(wPose, walkTo);
      wPose = null; wme.pose = null; wme.seatH = null; wy = 0;
      if (gPose) { gPose = null; gHold = false; gK = 0; gx = wx + Math.cos(wry) * 0.62; gz = wz - Math.sin(wry) * 0.62; [gx, gz] = walkTo(gx, gz); }
    }
    function enterWalk() {
      if (walk) return;
      const rm = cur(); selUid = null; mark(); drag = null; ptrs.clear(); pinch = null;
      walk = true; buildShell(); outline.visible = false;
      calcBlockers();
      editEls.forEach(e => { e._d = e.style.display; e.style.display = 'none'; });
      wme = useGlb(makeCharacter(typeof ctx.player?.look === 'string' ? LOOKS[ctx.player.look] || LOOKS.mio : LOOKS.mio), (ctx.player?.look === 'ren' ? 'self:ren' : 'self:mio')); scene.add(wme.root);   // 町と同じ3Dの姿で
      // はじめは、かべぎわのあいた場所
      wPose = null; wLast = ''; wx = rm.cols / 2; wz = rm.rows - 1; [wx, wz] = walkTo(wx, wz); wry = Math.PI; wyaw = 0.2; wpitch = 0.3; wdist = 4.2; wspeed = 0;
      if (guest && !gch) {
        if (guest.late && guest.late()) { setTimeout(() => { guestSayLate(); }, 300); guest.leave?.(); }
        else { gch = useGlb(makeCharacter(guest.look), guest.id); scene.add(gch.root); gx = wx - 0.9; gz = wz; gry = wry; gPose = null; gHold = false; }
      }
      wInput = createInput(cv, { onAction: () => {} });
      wUI = document.createElement('div');
      const wb = 'position:absolute;z-index:4;border:0;border-radius:999px;font:inherit;font-weight:800;box-shadow:0 2px 8px #0003;cursor:pointer';
      wUI.innerHTML = `<button data-w="back" style="${wb};left:10px;top:10px;padding:9px 14px;background:#fffaf2;color:${ink}">✏️ へんしゅうにもどる</button>
        <button data-w="shot" aria-label="写真をとる" style="${wb};right:12px;bottom:12px;width:58px;height:58px;font-size:26px;background:linear-gradient(160deg,#ffd0dc,#ffb3c1)">📷</button>
        <button data-w="album" style="${wb};right:12px;bottom:80px;padding:8px 12px;font-size:13px;background:#fffaf2;color:${ink}">🖼 アルバム</button>
        <button data-w="act" style="${wb};left:50%;transform:translateX(-50%);bottom:18px;padding:12px 22px;font-size:16px;background:linear-gradient(160deg,#ffe08a,#ffc93c);color:${ink};display:none">座る</button>
        ${gch ? `<button data-w="talk" style="${wb};left:10px;bottom:18px;padding:11px 16px;font-size:14px;background:#fffaf2;color:${ink}">💬 ${guest.name}と話す</button><button data-w="bye" style="${wb};left:10px;bottom:72px;padding:8px 14px;font-size:13px;background:#fffaf2;color:${ink}">👋 バイバイ</button>` : ''}<button data-w="goro" style="${wb};right:12px;bottom:148px;padding:8px 12px;font-size:13px;background:#fffaf2;color:${ink}">🛌 ゴロゴロ</button>
        <div data-w="hint" style="position:absolute;left:0;right:0;top:56px;text-align:center;font-size:12px;color:#fff;text-shadow:0 1px 3px #0008;pointer-events:none">下を なぞって歩く／上を なぞって見まわす／ピンチで近づく(パソコンは WASD・ドラッグ・ホイール)</div>`;
      cv.appendChild(wUI); setTimeout(() => wUI && wUI.querySelector('[data-w="hint"]')?.remove(), 6000);
      wUI.onpointerdown = e => e.stopPropagation();
      wUI.onclick = e => {
        const w = e.target.closest('[data-w]')?.dataset.w;
        if (w === 'back') exitWalk();
        else if (w === 'album') ctx.open('album', { from: 'home', walk: true });
        else if (w === 'act') { if (bathSession) endBath(); else if (wPose) standUp(); else { const n = seatNear(); if (n) takePose(n); else if (doorNear()) goThroughDoor(); } }
        else if (w === 'talk') guestTalk();
        else if (w === 'bye') guestBye();
        else if (w === 'goro' && !bathSession) { if (wPose) standUp(); floorLie(); }
        else if (w === 'shot') {   // 見えたまま撮る(ボタンなどは写らない)
          const was = wme.root.visible; renderer.render(scene, cam);
          const src = snapCanvas(renderer.domElement); flash(root);
          shotCard(root, src, { gems: ctx.gems, cfg: ctx.photo, openAlbum: () => ctx.open('album', { from: 'home', walk: true }) });
        }
      };
      resize();
    }
    function exitWalk() {
      if (!walk) return;
      closeBathPicker(); endBath();
      walk = false; wInput && wInput.dispose(); wInput = null; wUI && wUI.remove(); wUI = null;
      if (wme) { scene.remove(wme.root); if (!wme.glb) dispose(wme.root); wme = null; }   // 3Dの姿は町と共有しているので、すてない
      if (gch) { scene.remove(gch.root); if (!gch.glb) dispose(gch.root); gch = null; gPose = null; } gBub = null;
      editEls.forEach(e => { e.style.display = e._d || ''; });
      buildShell(); resize(); relayout(); ui();
    }

    buildShell(); resize(); relayout();
    menu = createHomeMenu(car, { items: () => HOME_MENU.filter(m => !m.need || m.need(ctx, furn)), startKey: ctx.storage.get('menuK'), onOpen: run,
      onPick: it => { try { ctx.storage.set('menuK', it.k); } catch (e) { } focusItem(it); } });
    ui(); loop();
    if (ctx.params && (ctx.params.walk || guest)) enterWalk();   // お客さんがいるときは、はじめから歩く(部屋の中で一緒に)
    if (gch) setTimeout(() => guestSay(GL('enter')), 400);
    function guestBye() {   // お客さんに帰ってもらう(町では、一緒に歩くのもおわり)
      if (!gch) return; const nm = guest.name;
      guestSay(guest.lines && guest.lines.bye ? GL('bye') : 'またね! 楽しかった〜'); try { guest.leave && guest.leave(); } catch (e) { }
      setTimeout(() => { if (!gch) return; scene.remove(gch.root); if (!gch.glb) dispose(gch.root); gch = null; gPose = null; gHold = false; gBub = null; wme.holdTo = null; wUI && wUI.querySelectorAll('[data-w="talk"],[data-w="bye"]').forEach(e => e.remove()); }, 1100);
    }
    function guestSayLate() { const b = document.createElement('div'); b.textContent = `${guest.name}「今日はもう遅いから、帰るね。また遊ぼ!」`; b.style.cssText = 'position:absolute;left:50%;top:64px;transform:translateX(-50%);max-width:80%;background:#fffaf2;color:#5a4a6b;border-radius:16px;padding:8px 14px;font-size:14px;font-weight:700;box-shadow:0 2px 8px #0003;z-index:30'; root.appendChild(b); setTimeout(() => b.remove(), 3500); }   // アルバムから「部屋にもどる」で、歩いていたところへ
    const offW = ctx.wallet.onChange ? ctx.wallet.onChange(() => planUI()) : null;
    ctx.setTitle?.(MODEL ? 'モデルルームを作る' : SREQ ? '依頼の部屋' : SOLO ? 'わたしの部屋' : 'あなたの家');
    if (!MODEL && !SOLO) try { for (const o of models.soon()) setTimeout(() => { tip.textContent = `📅 借りている「${o.name}」は、あと${o.days}日で返却だよ。延長はホームセンターで。`; }, 800); } catch (e) { }
    if (MODEL) { car.style.display = 'none'; run({ act: 'deco' }); tip.textContent = '下から家具をえらんで置こう。置いたまま保存されるよ。「🏠 ひろげる」で広さも変えられる。'; }
    // ---- 物語の案内(coach): もようがえ → 家具を置く → かべ紙の色、をやりながら教える。おわったら話にもどる ----
    if (SOLO) { car.style.display = 'none'; run({ act: 'deco' }); soloTip(); }
    if (ctx.params && ctx.params.coach && !MODEL && !SOLO) {
      const n0 = furn.placed().length, r0 = cur(), c0 = [r0.wall, r0.cw, r0.floor, r0.cf].join();
      const gave = !ITEMS.some(it => furn.owned(it.id) > 0); if (gave) furn.give('chair', 1);   // 置く家具をひとつも持っていない人には、いすを1つあげる
      let st = 0, bye = false; const ce = document.createElement('div');
      ce.style.cssText = 'margin:2px 10px 0;background:#141a36;color:#fff;border:3px solid #ffd166;border-radius:12px;padding:6px 12px;font:700 14px/1.5 inherit;pointer-events:none';   // 上のバー(「ひろげる」ボタン)に重ねず、そのすぐ下に並べる
      root.insertBefore(ce, root.querySelector('.cv'));
      const T = ['① 下の「🛋 もようがえ」を押そう', '② 下にならんだ家具をタップして、部屋に置いてみよう' + (gave ? '(いすを1つプレゼント！)' : ''), '③「🏠 ひろげる」を押して、かべ紙の色を変えてみよう(見本の色は無料)', 'できた！ もうすぐ、物語にもどるよ'];
      const cupd = () => {
        if (st === 0 && mode === 'edit') st = 1;
        if (st === 1 && furn.placed().length > n0) st = 2;
        if (st === 2) { const r = cur(); if ([r.wall, r.cw, r.floor, r.cf].join() !== c0) st = 3; }
        ce.textContent = T[st];
        if (st === 3 && !bye) { bye = true; setTimeout(() => { try { ctx.close(); } catch (e) { } }, 2500); }
      };
      root.addEventListener('pointerup', () => setTimeout(cupd, 400), true); root.addEventListener('click', () => setTimeout(cupd, 400), true);
      cupd();
    }
    return {
      unmount() {
        cancelAnimationFrame(raf); ro.disconnect(); offW && offW(); if (walk) exitWalk();
        clearMeshes(); dispose(shell); outline.geometry.dispose();
        renderer.domElement.remove(); root.remove();
      },
    };
  },
};
