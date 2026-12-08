// Mixamoリグ入りのGLB(ちびキャラ)を、makeCharacter と同じ使い方(root/height/update/wave)で動かす。
// 読み込み中・失敗時は、元のコード製キャラのまま動く(落ちない)。
import { THROWIN } from './throw_clip.js';
import * as THREE from 'three';
import SUPINE_FOOT from './supine_foot.json';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import OCA from './oca_pose.json';
import MC from './motion_clips.json';
// 骨の向き(関節→次の関節)だけを写す動き。骨のねじれ方は体ごとに違うので、向きを体の向き(腰→背骨・左右の脚)基準で合わせる
// data: { ch: 骨→次の関節, frames: [{ t, d: 骨→[右,上,前] }] }。オカリナのポーズ(ユーザーさん作 mio)・投げる動き(Throw In)
// 動かす前(読みこんだまま)の骨の形を写しておく(安い)。動きを作るのは、使うときに初めて(重いので、読みこみの時にはしない)
function restSnap(model) { const L = []; model.traverse(o => { if (o.isBone) L.push([o, o.position.clone(), o.quaternion.clone(), o.scale.clone()]); }); return L; }
function dirClip(model, snap, data, name, upBone = 'Spine') {
  model.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(model.matrixWorld).invert(), tv = new THREE.Vector3(), ts = new THREE.Vector3();
  const bones = snap.map(x => x[0]), LQ = new Map(snap.map(x => [x[0], x[2]])), RM = new Map();
  for (const [b, p, q, sc] of snap) { const local = new THREE.Matrix4().compose(p, q, sc), pm = RM.get(b.parent) || new THREE.Matrix4().multiplyMatrices(inv, b.parent.matrixWorld); RM.set(b, pm.clone().multiply(local)); }
  const by = new Map(bones.map(b => [b.name.replace(':', '').replace(/^mixamorig/, ''), b])), g = n => by.get(n);
  if (!g('Hips') || !g(upBone) || !g('LeftUpLeg') || !g('RightUpLeg')) return null;
  const wp = b => new THREE.Vector3().setFromMatrixPosition(RM.get(b)), wq = b => { const q = new THREE.Quaternion(); RM.get(b).decompose(tv, q, ts); return q; };
  const up = wp(g(upBone)).sub(wp(g('Hips'))).normalize(), rt = wp(g('RightUpLeg')).sub(wp(g('LeftUpLeg')));
  rt.addScaledVector(up, -rt.dot(up)).normalize(); const fw = new THREE.Vector3().crossVectors(rt, up);
  const RP = new Map(bones.map(b => [b, wp(b)])), RQ = new Map(bones.map(b => [b, wq(b)]));
  const P0 = new Map(bones.map(b => { if (!b.parent || b.parent.isBone) return [b, null]; const q = new THREE.Quaternion(); new THREE.Matrix4().multiplyMatrices(inv, b.parent.matrixWorld).decompose(tv, q, ts); return [b, q]; }));
  const out = new Map(), times = data.frames.map(f => f.t);
  data.frames.forEach((fr, i) => {
    const W = new Map();
    for (const b of bones) {
      const pW = W.get(b.parent) || P0.get(b) || new THREE.Quaternion();
      let Wb = pW.clone().multiply(LQ.get(b));
      const key = b.name.replace(':', '').replace(/^mixamorig/, ''), d = fr.d[key], c = d && g(data.ch[key]);
      if (c) {
        const v = RP.get(c).clone().sub(RP.get(b)).applyQuaternion(Wb.clone().multiply(RQ.get(b).clone().invert())).normalize();
        const want = new THREE.Vector3().addScaledVector(rt, d[0]).addScaledVector(up, d[1]).addScaledVector(fw, d[2]).normalize();
        Wb = new THREE.Quaternion().setFromUnitVectors(v, want).multiply(Wb);
        const L = pW.clone().invert().multiply(Wb).normalize();
        if (!out.has(b.name)) out.set(b.name, new Float32Array(times.length * 4));
        out.get(b.name).set([L.x, L.y, L.z, L.w], i * 4);
      }
      W.set(b, Wb);
    }
  });
  return new THREE.AnimationClip(name, times[times.length - 1], [...out].map(([n, v]) => new THREE.QuaternionKeyframeTrack(n + '.quaternion', times, v)));
}

// 住人id → モデル。全員の骨の初期の数値は self_mio と同じ(tools/unify_bones.py)。正面も全員 +z(rotY は 0)
export const GLB_MODELS = {
  baron: { url: 'models/baron.glb', rotY: 0, sex: 'm' },
  koharu: { url: 'models/koharu.glb', rotY: 0, animFrom: 'hana' },
  yuzu: { url: 'models/yuzu.glb', rotY: 0, animFrom: 'hana' },
  shiori: { url: 'models/shiori.glb', rotY: 0, animFrom: 'hana' },
  maru: { url: 'models/maru.glb', rotY: 0, animFrom: 'hana' },
  mii: { url: 'models/mii.glb', rotY: 0, animFrom: 'hana' },
  gon: { url: 'models/gon.glb', rotY: 0, sex: 'm', animFrom: 'sora' },
  choco: { url: 'models/choco.glb', rotY: 0, sex: 'm', animFrom: 'sora' },
  'player:ren': { url: 'models/player_ren.glb', rotY: 0, sex: 'm' },   // プレイヤー(男の子)
  'player:mio': { url: 'models/player_mio.glb', rotY: 0 },   // プレイヤー(女の子)
  // 「player:」は ほかのプレイヤー(かんたんな体)。自分が操る体は「self:」で別にしてある(動きのデータが入っていない体は animFrom の体の動きを借りる)
  'self:ren': { url: 'models/self_ren.glb', rotY: 0, animFrom: 'sora', sex: 'm' },
  'self:mio': { url: 'models/self_mio.glb', rotY: 0, animFrom: 'hana' },
  luna: { url: 'models/luna.glb', rotY: 0 },
  tetsu: { url: 'models/philosopher.glb', rotY: 0, sex: 'm' },
  suna: { url: 'models/shiomi.glb', rotY: 0 },   // 正面の向きは tools/unify_bones.py でモデルに入れた
  sora: { url: 'models/sora.glb', rotY: 0, sex: 'm' },
  hana: { url: 'models/hana.glb', rotY: 0 },
  hikari: { url: 'models/hikari.glb', rotY: 0, animFrom: 'hana' },
  'paid:boy_hikari': { url: 'paid/hikari_boy.glb', rotY: 0, animFrom: 'hana', dance: 'paid/dance.json' },   // ヒカリ(男の格好。町の外へ出かけるとき用。使い道はこれから)。ふだんは読まない
  'paid:idol_hikari': { url: 'paid/hikari_idol.glb', rotY: 0, animFrom: 'hana', dance: 'paid/dance.json' },   // ヒカリ(アイドル衣装)。ビーチのライブで踊る。ふだんは読まない
};
// モデルの場所: town.js を読み込んだ場所の横の models/(1つのHTMLで動かすときは、ページの横の models/)。tarot・bgm と同じやり方
const SCRIPT_SRC = (() => { try { return (document.currentScript && document.currentScript.src) || ''; } catch (e) { return ''; } })();
const urlOf = u => { try { return SCRIPT_SRC ? new URL(u, SCRIPT_SRC).href : u; } catch (e) { return u; } };
export const urlModels = urlOf;   // models/ の中のファイルの場所
const loader = new GLTFLoader();
const cache = new Map();
// 版の印(組み立てのときに作る models/versions.json)。読めなくても、印なしで読みに行く
const verP = {};
const versions = (dir = 'models') => verP[dir] || (verP[dir] = fetch(urlOf(dir + '/versions.json'), { cache: 'no-cache' }).then(r => (r.ok ? r.json() : {})).catch(() => ({})));
// モデルは、版(?v=)つきの名前でブラウザの保存場所(Cache API)に取っておく。2回目からはネットに取りに行かない。版が変わったときだけ入れ替える
const STORE = 'town-glb-v1';
async function fetchGlb(url) {
  let c = null;
  try { c = await caches.open(STORE); const hit = await c.match(url); if (hit) { stat.now = nm(url) + ' を保存から読む'; return await hit.arrayBuffer(); } } catch (e) { c = null; }
  stat.now = nm(url) + ' をダウンロード';
  const r = await fetch(url); if (!r.ok) throw new Error('glb ' + r.status);
  if (c) { try { await c.put(url, r.clone()); const key = new URL(url, location.href).pathname; for (const k of await c.keys()) { const u = new URL(k.url); if (u.pathname === key && k.url !== new URL(url, location.href).href) await c.delete(k); } } catch (e) { } }
  return await r.arrayBuffer();
}
// キャラの絵の画質: 自動(スマホ=軽量 / パソコン=高画質)・高画質・軽量。「せってい」で変えると、次に町を開いたときから
export const TEX_MODE = (() => { let m = 'auto'; try { m = localStorage.getItem('hoshimiya:chartex') || 'auto'; } catch (e) { } if (m !== 'hi' && m !== 'lite') { try { m = matchMedia('(pointer:coarse)').matches ? 'lite' : 'hi'; } catch (e) { m = 'hi'; } } return m; })();
// 読む場所と版の印を決める。軽量版がないモデルは、ふつうの版を読む
async function pickUrl(url) {
  const f = url.split('/').pop();
  if (url.startsWith('paid/')) { if (TEX_MODE === 'lite') { const vl = await versions('paid_lite'); if (vl[f]) return urlOf('paid_lite/' + f) + '?v=' + vl[f]; } const v = await versions('paid'); return urlOf(url) + (v[f] ? '?v=' + v[f] : ''); }
  if (TEX_MODE === 'lite' && url.startsWith('models/')) { const v = await versions('models_lite'); if (v[f]) return urlOf('models_lite/' + f) + '?v=' + v[f]; }
  const v = await versions('models'); return urlOf(url) + (v[f] ? '?v=' + v[f] : '');
}
// 体ごとの「測った値」(背の倍率・足元の高さ・座る位置など)。モデルが同じなら毎回同じなので、前もって測って models/measure.json に入れておく
// (作り方: tools/gen_measure.mjs)。表の値が古い(モデルや動きを差し替えた・測り方を変えた)ときだけ、その場で測る
export const MEASURE_VER = 1;   // 測り方(足元・座る位置の計算)を変えたら 1 増やす → 古い表は使われず、その場で測る
export const glbMeasured = {};   // その場で使った値(表を作るとき用)
let measP = null;
const measures = () => measP || (measP = Promise.all([fetch(urlOf('models/measure.json'), { cache: 'no-cache' }).then(r => (r.ok ? r.json() : {})).catch(() => ({})), versions('models'), versions('paid')]).then(([m, v, pv]) => ({ m, v, pv })));   // 水着(paid)のモデルの版は paid/versions.json
function preOf(T, id, spec) {
  const e = T && T.m[id], f = u => u.split('/').pop(), vv = spec.url.startsWith('paid/') ? T.pv || {} : T.v; if (!e || e.cv !== MEASURE_VER || e.mv !== vv[f(spec.url)]) return null;
  if (spec.animFrom && e.av !== T.v[f(GLB_MODELS[spec.animFrom].url)]) return null;
  return e;
}
// 読みこみは2つずつ順番に(全員いっぺんに読むとスマホが重くなる)。プレイヤーを先に
const queue = []; let running = 0, CONC = 2; const stat = { total: 0, done: 0, now: '' }; const readyScenes = [];   // now = いま何をしているか(読み込み中のバーに出す)
export const glbStat = () => ({ ...stat });
const nm = u => (u.split('/').pop() || '').split('?')[0].replace(/\.glb$/, '');
export const setGlbConc = n => { CONC = n; pump(); };
const pump = () => { while (running < CONC && queue.length) { const j = queue.shift(); running++; j.run().finally(() => { running--; pump(); }); } };
const load = (url, first) => {
  if (!cache.has(url)) cache.set(url, new Promise((ok, ng) => {
    stat.total++; const job = { run: () => pickUrl(url).then(u => fetchGlb(u)).then(buf => { stat.now = nm(url) + ' をひらく'; return buf; }).then(buf => new Promise((res, rej) => loader.parse(buf, '', res, rej))).then(g => { toonify(g.scene); readyScenes.push(g.scene); stat.done++; ok(g); }, e => { stat.done++; cache.delete(url); ng(e); }) };   // 失敗した結果は覚えない(次に必要になったとき、読みに行き直す)
    first ? queue.unshift(job) : queue.push(job); pump();
  }));
  return cache.get(url);
};
// 町の明るさに合わせる: Tripo のモデルは絵に陰影が入っているので、町のキャラと同じアニメ調の陰影にして、絵の色を少し自分で光らせる(暗く沈まない)
const ramp = new THREE.DataTexture(new Uint8Array([150, 150, 150, 255, 205, 205, 205, 255, 245, 245, 245, 255, 255, 255, 255, 255]), 4, 1, THREE.RGBAFormat);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
export const GLB_LOOK = { glow: 0.45 };   // 絵の自分の光り(0〜1)。上げると明るく、平たくなる
function toonify(root) {
  const made = new Map();
  root.traverse(o => {
    if (!o.isMesh) return;
    const conv = m => {
      if (made.has(m)) return made.get(m);
      const t = new THREE.MeshToonMaterial({ map: m.map || null, color: m.map ? 0xffffff : (m.color || new THREE.Color(0xffffff)), gradientMap: ramp, transparent: m.transparent, alphaTest: m.alphaTest, side: m.side,
        emissive: 0xffffff, emissiveMap: m.map || null, emissiveIntensity: GLB_LOOK.glow });
      made.set(m, t); return t;
    };
    o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material);
  });
}
// 大きさの試し(?sizetest=1 の画面のつまみ)が、出ている全員の大きさを変えられるように
export const glbChars = new Set();
// 大きさ: 住人は2.0・自分は1.7が標準。変えたいときは「せってい」のつまみで(この端末に残る)。URLの ?npcsize= ?playersize= は確認用
const Q = (() => { try { return new URLSearchParams(location.search); } catch (e) { return new URLSearchParams(); } })();
const num = k => parseFloat(Q.get(k)) || 0;
const SZ_KEY = 'hoshimiya:size';
const savedSz = (() => { try { return JSON.parse(localStorage.getItem(SZ_KEY)) || {}; } catch (e) { return {}; } })();
export const SIZE_NOW = { npc: num('npcsize') || savedSz.npc || 2.0, player: num('playersize') || savedSz.player || 1.7, mascot: 1.0 };
export function setGlbSize(k, v) {   // 「せってい」のつまみから。出ている全員の背が、その場で変わる
  SIZE_NOW[k] = v; try { localStorage.setItem(SZ_KEY, JSON.stringify({ npc: SIZE_NOW.npc, player: SIZE_NOW.player, mascot: SIZE_NOW.mascot })); } catch (e) { }
  if (k === 'mascot') return;   // チャンクくんは、ふだん1の大きさで固定
  for (const g of glbChars) if (g.player === (k === 'player')) g.ch.setHeight(v);
}

const SIT_HIP = 0.17;   // 腰の骨から座面までの高さ(m)の見当(実機で合わせる)
// ダンス(浴衣のキャラを見る): 標準の骨の数値の表(assets/paid/dance.json)。必要になった時に1回だけ読む
let danceP = null; const danceTable = u => danceP || (danceP = pickUrl(u).then(x => fetch(x)).then(r => r.json()));
const danceClip = D => new THREE.AnimationClip('dance', D.dur, Object.entries(D.rot).map(([b, e]) => new THREE.QuaternionKeyframeTrack(b + '.quaternion', e.t, e.v)));
// オカリナ: もらったポーズの骨ごとの数値(oca_pose.json)を、そのまま入れるだけ。全員の骨の初期の数値が同じなので、1つのクリップを全員で使う
let ocaC = null;
const ocaClip = () => ocaC || (ocaC = new THREE.AnimationClip('oca', 1, Object.entries(OCA).map(([b, q]) => new THREE.QuaternionKeyframeTrack(b + '.quaternion', [0, 1], [...q, ...q]))));
// 座る・寝る・乗る・投球: 前もって作った決まったデータ(motion_clips.json。作り方 tools/gen_clips/)をそのまま入れるだけ。
// 骨の初期の数値は全員同じなので、回転は全員共通。腰の位置(体の大きさで変わる)だけ体ごとの表を使う
const mcRot = {};
const mcTracks = key => mcRot[key] || (mcRot[key] = Object.entries(MC.rot[key] || {}).map(([b, e]) => new THREE.QuaternionKeyframeTrack(b + '.quaternion', e.t, e.v)));
// 主人公の「ぜんぶの動き」(assets/models/motions_all.json・キャラを見るで使う)。データをそのまま入れるだけ
let allMotP = null;
export const loadAllMotions = () => allMotP || (allMotP = fetch(urlOf('models/motions_all.json')).then(r => (r.ok ? r.json() : null)).catch(() => { allMotP = null; return null; }));   // キャラを見るを開いたときだけ読む
function dataClip(D, key, file, bones) {
  const R0 = D.rot[key]; if (!R0) return null; const h = D.hips[file] && D.hips[file][key];
  const tr = Object.entries(R0).filter(([b]) => bones.has(b)).map(([b, e]) => new THREE.QuaternionKeyframeTrack(b + '.quaternion', e.t, e.v));
  if (h) tr.push(new THREE.VectorKeyframeTrack('mixamorigHips.position', h.t, h.v));
  return new THREE.AnimationClip(key, D.dur[key], tr);
}
function mcClip(name, key, file, bones) {
  if (!MC.rot[key]) return null; const h = MC.hips[file] && MC.hips[file][key];
  const tr = mcTracks(key).filter(t => bones.has(t.name.slice(0, -11))); if (h) tr.push(new THREE.VectorKeyframeTrack('mixamorigHips.position', h.t, h.v));
  return new THREE.AnimationClip(name, MC.dur[key], tr);
}
// 顔をこちらへ向けるときの、姿勢ごとの決まり(1つの姿勢の数字を変えても、ほかの姿勢には効かない)。角度はラジアン。w=[胸,首,頭]それぞれの[左右,上下]の配分
const LOOK = {
  stand:  { yaw: 1.2,  up: 0.44, down: -0.44, w: [[0.2, 0.25], [0.35, 0.3], [0.45, 0.45]] },   // 立つ・歩く・すわる: 左右70度・上下25度
  prone:  { yaw: 0.79, up: 1.05, down: -0.26, w: [[0.2, 0.25], [0.35, 0.3], [0.45, 0.45]] },   // うつぶせ(足パタパタ): 左右45度・上60度
  supine: { yaw: 0.79, up: 0.79, down: -0.26, w: [[0.2, 0.25], [0.35, 0.3], [0.45, 0.45]] },   // あおむけ: 左右45度・上45度
};
const lookKind = ch => (ch.pose === 'lie' ? (ch.lieKind === 'goro' ? 'prone' : 'supine') : 'stand');
const lkV = new THREE.Vector3(), lkUp = new THREE.Vector3(), lkRt = new THREE.Vector3(), lkF = new THREE.Vector3(), lkU = new THREE.Vector3(), lkS = new THREE.Vector3(), lkD = new THREE.Vector3(), lkQ = new THREE.Quaternion(), lkP = new THREE.Quaternion(), lkW = new THREE.Quaternion(), lkW2 = new THREE.Quaternion();
export function useGlb(ch, id, { height, first } = {}) {
  if (!height) height = 1.3;   // 住人のふだんの背(プレイヤーは約1.65)
  const spec = GLB_MODELS[id]; if (!spec) return ch;
  // 読みこみ中は前のコード製の体を出さない(出てから入れかわると見苦しい)。失敗したときだけ戻す
  const old = ch.root.children.slice(); old.forEach(o => { o.visible = false; });
  const player = id.startsWith('player:') || id.startsWith('self:');
  height = player ? SIZE_NOW.player : (height !== 1.3 ? height : SIZE_NOW.npc);   // 確認用の住人ごとの背(?npcsizes=1)だけは、そちらを優先
  // 読みこみに失敗したら、少し待って読み直す(3回まで)。読めたら、その場で本物の体にする
  const pre = player || !!first;
  const loadAll = () => Promise.all([load(spec.url, pre), spec.animFrom ? load(GLB_MODELS[spec.animFrom].url, pre) : null, measures().catch(() => null), spec.dance ? danceTable(spec.dance) : null]);
  const tryLoad = n => loadAll().catch(e => (n >= 3 ? Promise.reject(e) : new Promise(r => setTimeout(r, 2500 * (n + 1))).then(() => tryLoad(n + 1))));
  ch.glbFailed = false;
  ch.glbReady = tryLoad(0).then(([gltf0, src, T, dsrc]) => {
    stat.now = nm(spec.url) + ' の体と動きを準備';
    const gltf = src && !(gltf0.animations && gltf0.animations.length) ? { scene: gltf0.scene, animations: src.animations } : gltf0;
    // 同じモデルを複数体出してもいいように、骨ごと複製する
    const model = cloneSkinned(gltf.scene);
    const holder = new THREE.Group(); holder.rotation.y = spec.rotY; holder.add(model);
    model.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
    if (src && gltf !== gltf0) gltf.animations = src.animations;   // 動きを借りる体(はな・そらの動きを、そのまま使う。骨の初期の数値は全員同じ)
    const mixer = new THREE.AnimationMixer(model);
    const bindQ = new Map(); model.traverse(o => { if (o.isBone) bindQ.set(o, o.quaternion.clone()); });   // 骨の初期の姿勢(Tポーズ)。平らに寝る形を作るときに使う
    const clip = n => gltf.animations.find(a => a.name === n);
    const act = {}; for (const [k2, n] of [['idle', 'Breathing Idle'], ['walk', 'Standard Walk'], ['bow', 'Quick Formal Bow'], ['wave', 'Waving'], ['run', 'Standard Run']]) { const c = clip(n); if (c) act[k2] = mixer.clipAction(c); }
    if (dsrc) act.dance = mixer.clipAction(danceClip(dsrc)); else if (clip('dance')) act.dance = mixer.clipAction(clip('dance'));   // おどる: ch.dancing=true の間だけ(立っている時)
    if (!act.idle && act.dance) act.idle = act.dance;   // 標準の動きがない体(チョコの浴衣=骨の名前がちがう)は、これまでどおり立ち=ダンス   // ダンス: 前もって作った骨の数値の表(tools/gen_dance.py)をそのまま入れるだけ。この体は、ずっとこの動き
    // 座る・寝転ぶ: ミクサモの本物の動き(体に合わせて補正)
    // オカリナ・かかえて投げる動きは、使うときに初めて作る(読みこみを重くしない)
    const snap = restSnap(model), lazy = {
      throwin: () => { const tc = dirClip(model, snap, THROWIN, 'throwin'); if (!tc) return; act.throwin = mixer.clipAction(tc); act.throwin.setLoop(THREE.LoopOnce, 1); act.throwin.clampWhenFinished = true;
        act.carryUp = mixer.clipAction(new THREE.AnimationClip('carryUp', tc.duration, tc.tracks.filter(t => !/(Hips|Leg|Foot|Toe)/.test(t.name)))); },   // かかえている間: 上半身だけ(足は歩き・立ちのまま)
    };
    ch._lazy = k => { const f = lazy[k]; if (!f) return; lazy[k] = null; try { f(); } catch (e) { console.warn(k, e); } };
    const mf = spec.url.split('/').pop(), bset = new Set(), male = spec.sex === 'm'; model.traverse(o => { if (o.isBone) bset.add(o.name); });
    const SC = { ok: bset.has('mixamorigHips'), sit: mcClip('Sit', male ? 'sitM' : 'sitW', mf, bset), lay: mcClip('Lay', male ? 'lay' : 'flutter', mf, bset), sleep: mcClip('Sleep', 'sleep', mf, bset), rideF: mcClip('RideF', 'rideF', mf, bset), rideB: mcClip('RideB', 'rideB', mf, bset), layLoop: !male }; if (SC.ok) { if (SC.sit) act.sit = mixer.clipAction(SC.sit); if (SC.lay) { act.lay = mixer.clipAction(SC.lay); if (SC.layLoop) act.lay.setLoop(THREE.LoopRepeat, Infinity); else { act.lay.setLoop(THREE.LoopOnce, 1); act.lay.clampWhenFinished = true; } } for (const k2 of ['rideF', 'rideB']) if (SC[k2]) act[k2] = mixer.clipAction(SC[k2]).setLoop(THREE.LoopRepeat, Infinity);   // チャンクくんに乗る(前むき・後ろむき)
    if (SC.sleep) { act.sleep = mixer.clipAction(SC.sleep); act.sleep.setLoop(THREE.LoopOnce, 1); act.sleep.clampWhenFinished = true; } }
    try { if (!SC.ok) throw 0; const c = mcClip('Roll', 'roll', mf, bset); if (c) { act.roll = mixer.clipAction(c); act.roll.setLoop(THREE.LoopOnce, 1); act.roll.clampWhenFinished = true; } } catch (e) { }   // よける(Mixamo「Falling To Roll」をその場で)
    try { if (!SC.ok) throw 0; const c = mcClip('bowl', 'bowl', mf, bset); act.bowl = mixer.clipAction(c); act.bowl.setLoop(THREE.LoopOnce, 1); act.bowl.clampWhenFinished = true; } catch (e) { }   // 投球の動き(ボウリング)
    for (const k2 of ['bow', 'wave']) if (act[k2]) { act[k2].setLoop(THREE.LoopOnce, 1); act[k2].clampWhenFinished = true; }
    // 大きさと足元は「待機の姿勢で骨を動かした形」で測る(骨を動かす前の形で測ると、足が地面に埋まる)
    // 待機の動きを何コマか見て、いちばん低い足元・いちばん高い頭で測る(動きの途中で沈まないように)
    const idleBox = () => {
      if (!act.idle) return posedBox(holder);
      act.idle.play(); const dur = act.idle.getClip().duration, all = new THREE.Box3();
      for (let i = 0; i <= 4; i++) { act.idle.time = dur * i / 4; mixer.update(0); all.union(posedBox(holder)); }
      act.idle.time = 0; mixer.update(0); return all;
    };
    const pre0 = window.__glbNoPre ? null : preOf(T, id, spec), pre = pre0 && Object.keys(act).every(n => pre0.foot && pre0.foot[n] != null) ? pre0 : null;
    let k, baseX, baseZ; const footOf = new Map();
    if (pre) { k = pre.k; holder.scale.setScalar(k); baseX = pre.px; baseZ = pre.pz; holder.position.set(baseX, 0, baseZ); for (const [n, a] of Object.entries(act)) footOf.set(a, pre.foot[n]); }   // 前もって測った値
    else {
    const box = idleBox(), size = box.getSize(new THREE.Vector3());
    k = 1 / size.y; holder.scale.setScalar(k);   // ここでは背を1にそろえ、背の高さは外側(wrap)の大きさで決める
    const b2 = idleBox(), c = b2.getCenter(new THREE.Vector3());
    holder.position.set(-c.x, -b2.min.y, -c.z); baseX = -c.x; baseZ = -c.z;
    // 動きごとの足元(歩くと腰が下がる、など)。動きを切りかえたら、その動きの足元に合わせて高さをなめらかに直す
    for (const a of Object.values(act)) {
      const prev = holder.position.y; holder.position.y = 0;
      mixer.stopAllAction(); a.reset().play(); const dur = a.getClip().duration; let m = Infinity;
      for (let i = 0; i <= 14; i++) { a.time = dur * i / 14; mixer.update(0); m = Math.min(m, posedBox(holder).min.y); }
      a.stop(); holder.position.y = prev; footOf.set(a, -m);
    }
    if (act.roll && act.idle) footOf.set(act.roll, footOf.get(act.idle));   // よける(前転): 腰の上下は動きのデータどおり。いちばん低い姿勢に合わせて体ごと持ち上げると、うくので、立ち姿と同じ足元にする
    }
    mixer.stopAllAction(); if (act.idle) { act.idle.reset().play(); mixer.update(0); holder.position.y = footOf.get(act.idle); }
    if (Object.keys(OCA).every(b => model.getObjectByName(b))) act.oca = mixer.clipAction(ocaClip());
    // あおむけに平らに寝る形(どのキャラも同じ決まり): 骨の初期の姿勢(Tポーズ)のまま、体を後ろへ90度たおし(頭は後ろ側)、腕を体の横へ下ろす。
    //   いちばん低い所(背中)が足元(0)に来るように1回だけ測る → 置き場所の面の高さに置くだけで、ぴったり寝る。前の「寝る動き」(斜めに浮く)は使わない
    if (bindQ.size) {
      const idleQ = new Map(); if (act.idle) { mixer.stopAllAction(); act.idle.reset().play(); mixer.update(0); for (const n of ['Neck', 'Head']) { const b = model.getObjectByName('mixamorig' + n) || model.getObjectByName('mixamorig:' + n); if (b) idleQ.set(b, b.quaternion.clone()); } }   // 首と頭は、ふつうに立っている時の角度(顔がまっすぐ前)を使う
      const cur = new Map(); bindQ.forEach((q, b) => { cur.set(b, b.quaternion.clone()); b.quaternion.copy(q); }); holder.updateMatrixWorld(true);
      { const hb = model.getObjectByName('mixamorigHead') || model.getObjectByName('mixamorig:Head'); if (hb) { const hq = new THREE.Quaternion(); hb.getWorldQuaternion(hq); hq.invert(); ch._hf = new THREE.Vector3(0, 0, 1).applyQuaternion(hq).normalize(); ch._hu = new THREE.Vector3(0, 1, 0).applyQuaternion(hq).normalize(); } }   // 頭の正面・上の向き: Tポーズ(骨の初期の姿勢)では体の正面(+z)を向いているので、そこから1回だけ決める(待機の動きの首の傾きに左右されない)
      const B0 = n => model.getObjectByName('mixamorig' + n) || model.getObjectByName('mixamorig:' + n), hipsB = B0('Hips'), laB = B0('LeftArm'), raB = B0('RightArm');
      const P = new THREE.Quaternion(), R = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Z = new THREE.Vector3(0, 0, 1);
      const turn = (b, axis, ang) => { b.parent.getWorldQuaternion(P); R.setFromAxisAngle(axis, ang); return P.clone().invert().multiply(R).multiply(P).multiply(bindQ.get(b)); };   // 体の向き(holderの外)で回して、骨の中の向きに直す
      const tracks = []; bindQ.forEach((q, b) => { let v = idleQ.get(b) || q; if (b === hipsB) v = turn(b, X, -Math.PI / 2); else if (b === laB) v = turn(b, Z, -1.3); else if (b === raB) v = turn(b, Z, 1.3); tracks.push(new THREE.QuaternionKeyframeTrack(b.name + '.quaternion', [0], v.toArray())); });
      cur.forEach((q, b) => b.quaternion.copy(q));
      if (hipsB) { act.sleep = mixer.clipAction(new THREE.AnimationClip('supine', 1, tracks));
        const y0 = holder.position.y; holder.position.y = 0; mixer.stopAllAction(); act.sleep.reset().play(); mixer.update(0); footOf.set(act.sleep, SUPINE_FOOT[mf] != null ? SUPINE_FOOT[mf] : -bonesMinY(holder));   // 寝たときの足元は、前もって測った表の値を入れるだけ(表にない体だけ、骨の位置から軽く決める)
        if (window.__measureSupine) (window.__supFoot = window.__supFoot || {})[mf] = +(-bodyMinY(holder)).toFixed(4);   // 表を作るとき(確認用)だけ、体の表面で測る holder.position.y = y0;
        mixer.stopAllAction(); if (act.idle) { act.idle.reset().play(); mixer.update(0); holder.position.y = footOf.get(act.idle); } }
    }   // オカリナ(足元の測りの後で足す。骨が全部ある体だけ)
    const wrap = new THREE.Group(); wrap.add(holder); wrap.scale.setScalar(height);
    // 座った動きの腰の高さ(背に対する割合)。座面に合わせるときの基準
    let sitHipN = 0; const sitHipOf = () => { mixer.stopAllAction(); act.sit.reset().play(); act.sit.time = act.sit.getClip().duration * 0.5; mixer.update(0); holder.position.y = 0; wrap.updateMatrixWorld(true); const hb = model.getObjectByName('mixamorigHips') || model.getObjectByName('mixamorig:Hips'); const y = new THREE.Vector3().setFromMatrixPosition(hb.matrixWorld).y / height; act.sit.stop(); mixer.stopAllAction(); if (act.idle) { act.idle.reset().play(); mixer.update(0); holder.position.y = footOf.get(act.idle); } return y; };
    // 座ったときの、お尻の下の高さ(sitContN)と、腰の前後左右のずれ(sitDX,sitDZ)を、体ごとに測る(体つきがちがっても、座面にぴったり乗せるため)
    let sitContN = 0, sitDX = 0, sitDZ = 0, sitRad = 0.05;
    if (pre && pre.sit) { ({ hip: sitHipN, cont: sitContN, dx: sitDX, dz: sitDZ, rad: sitRad } = pre.sit); }
    else if (act.sit) {
      sitHipN = sitHipOf();
      try {
        mixer.stopAllAction(); act.sit.reset().play(); act.sit.time = act.sit.getClip().duration * 0.5; mixer.update(0); const px = holder.position.x, pz = holder.position.z; holder.position.y = 0; wrap.updateMatrixWorld(true);
        const hb = model.getObjectByName('mixamorigHips') || model.getObjectByName('mixamorig:Hips'), hp = new THREE.Vector3().setFromMatrixPosition(hb.matrixWorld).divideScalar(height);
        // お尻の下 = ももの中心線の高さ − ももの太さ(スカートなどの布も含めた太さ)
        const Wp = n => new THREE.Vector3().setFromMatrixPosition((model.getObjectByName('mixamorig' + n) || model.getObjectByName('mixamorig:' + n)).matrixWorld).divideScalar(height);
        const J = Wp('LeftUpLeg'), K = Wp('LeftLeg'), ax = K.clone().sub(J), ax2 = ax.lengthSq(), ds = [], v = new THREE.Vector3(), w = new THREE.Vector3();
        model.traverse(o => {
          if (!o.isSkinnedMesh) return; o.skeleton.update();
          const bn = o.skeleton.bones.map(b => b.name.replace(':', '')), si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight;
          for (let i = 0; i < si.count; i++) {
            let bi = 0, bw = -1; for (let j = 0; j < 4; j++) { const q = sw.getComponent(i, j); if (q > bw) { bw = q; bi = si.getComponent(i, j); } }
            if (bn[bi] !== 'mixamorigLeftUpLeg') continue;
            o.getVertexPosition(i, v); v.applyMatrix4(o.matrixWorld).divideScalar(height);
            const t = w.copy(v).sub(J).dot(ax) / ax2; if (t < 0.15 || t > 0.85) continue;
            ds.push(w.copy(v).sub(J).addScaledVector(ax, -t).length());
          }
        });
        ds.sort((p, q) => p - q);
        const rad = ds.length > 20 ? ds[Math.floor(ds.length * 0.5)] : 0.04;
        sitRad = rad;
        sitContN = (J.y + K.y) / 2 - rad; sitDX = hp.x - px; sitDZ = hp.z - pz; const ys = ds;
        (window.__seatDbg = window.__seatDbg || {})[id] = { lat: (() => { const a = Wp('LeftUpLeg').sub(Wp('RightUpLeg')); return [+a.x.toFixed(3), +a.z.toFixed(3)]; })(), hip: +sitHipN.toFixed(3), cont: +sitContN.toFixed(3), dz: +sitDZ.toFixed(3), dx: +sitDX.toFixed(3), n: ys.length };
        act.sit.stop(); mixer.stopAllAction(); if (act.idle) { act.idle.reset().play(); mixer.update(0); holder.position.y = footOf.get(act.idle); }
      } catch (e) { sitContN = sitHipN - 0.1; }
    }
    // チャンクくんに乗る姿勢: お尻の下の高さと、腰の前後左右のずれを測る(乗る面に、お尻をぴったり合わせるため)
    const rideM = pre && pre.ride ? { ...pre.ride } : {};
    if (!(pre && pre.ride)) for (const k2 of ['rideF', 'rideB']) if (act[k2]) try {
      const a = act[k2], y0 = holder.position.y, px = holder.position.x, pz = holder.position.z;
      mixer.stopAllAction(); a.reset().play(); a.time = 0; mixer.update(0); holder.position.y = 0; wrap.updateMatrixWorld(true);
      const hb = model.getObjectByName('mixamorigHips') || model.getObjectByName('mixamorig:Hips'), hp = new THREE.Vector3().setFromMatrixPosition(hb.matrixWorld).divideScalar(height);
      rideM[k2] = { cont: hp.y - sitRad * 1.25, dx: hp.x - px, dz: hp.z - pz };
      a.stop(); mixer.stopAllAction(); holder.position.y = y0; if (act.idle) { act.idle.reset().play(); mixer.update(0); holder.position.y = footOf.get(act.idle); }
    } catch (e) { }
    { const foot = {}; for (const [n, a] of Object.entries(act)) foot[n] = footOf.get(a); glbMeasured[id] = { live: !pre, cv: MEASURE_VER, k, px: baseX, pz: baseZ, foot, sit: act.sit ? { hip: sitHipN, cont: sitContN, dx: sitDX, dz: sitDZ, rad: sitRad } : null, ride: rideM, pre: !!pre }; }   // 表を作るとき用・点検用
    // すわる・ひざをつく・ピアノ: 骨を直接まげる(3Dの体には、この動きのデータがないので)。まげた分だけ腰を下げて、いすの高さに合わせる
    const hipsV = new THREE.Vector3();
    const Bn = n => (model.getObjectByName('mixamorig' + n) || model.getObjectByName('mixamorig:' + n)), bn = { lu: Bn('LeftUpLeg'), ll: Bn('LeftLeg'), ru: Bn('RightUpLeg'), rl: Bn('RightLeg'), la: Bn('LeftArm'), ra: Bn('RightArm'), lf: Bn('LeftForeArm'), rf: Bn('RightForeArm') };
    const headB = Bn('Head'), neckB = Bn('Neck'), chestB = Bn('Spine2');   // 顔をこちらへ向けるとき(ch.lookAt)に回す骨
    const dq = new THREE.Quaternion(), eu = new THREE.Euler(); let poseK = 0, poseName = null;
    const rest = new Map(Object.values(bn).filter(Boolean).map(b => [b, b.quaternion.clone()]));   // 動かす前の向き(毎回ここからまげるので、ずれがたまらない)
    const bend = (b, x, y, z, k) => { if (!b) return; eu.set(x * k, y * k, z * k); dq.setFromEuler(eu); b.quaternion.copy(rest.get(b)).multiply(dq); };
    // 体に重ねるポーズ(ビーチバレーなど): ch.ovl = { k:0〜1, L/R: { arm, fore, thigh, shin, foot: [キャラから見た向き x=左 y=上 z=前] }, lean: 前かがみ(ラジアン) }
    //   骨の向きを「キャラから見た方向」で決める(左右の骨の軸のちがいを気にしなくてよい)。足を曲げた分の沈みは ch.legDrop(m) に入れる
    const OV = { L: { arm: [Bn('LeftArm'), Bn('LeftForeArm')], fore: [Bn('LeftForeArm'), Bn('LeftHand')], thigh: [Bn('LeftUpLeg'), Bn('LeftLeg')], shin: [Bn('LeftLeg'), Bn('LeftFoot')], foot: [Bn('LeftFoot'), Bn('LeftToeBase')] },
      R: { arm: [Bn('RightArm'), Bn('RightForeArm')], fore: [Bn('RightForeArm'), Bn('RightHand')], thigh: [Bn('RightUpLeg'), Bn('RightLeg')], shin: [Bn('RightLeg'), Bn('RightFoot')], foot: [Bn('RightFoot'), Bn('RightToeBase')] }, spine: Bn('Spine'), spine1: Bn('Spine1') };
    const oA = new THREE.Vector3(), oB = new THREE.Vector3(), oD = new THREE.Vector3(), oQ = new THREE.Quaternion(), oW = new THREE.Quaternion(), oP = new THREE.Quaternion(), oR = new THREE.Quaternion();
    const ovAim = (b, c, d, k) => {
      if (!b || !c || !d) return;
      b.updateWorldMatrix(true, false); c.updateWorldMatrix(false, false);
      oA.setFromMatrixPosition(b.matrixWorld); oB.setFromMatrixPosition(c.matrixWorld).sub(oA).normalize();
      oD.set(d[0], d[1], d[2]).normalize().applyQuaternion(oR);
      oQ.setFromUnitVectors(oB, oD); oW.identity().slerp(oQ, k);
      b.getWorldQuaternion(oP); oP.premultiply(oW); b.parent.getWorldQuaternion(oQ); b.quaternion.copy(oQ.invert().multiply(oP));
    };
    const ovRot = (b, axis, ang) => { if (!b || !ang) return; oD.set(...axis).applyQuaternion(oR); oW.setFromAxisAngle(oD, ang); b.getWorldQuaternion(oP); oP.premultiply(oW); b.parent.getWorldQuaternion(oQ); b.quaternion.copy(oQ.invert().multiply(oP)); };
    ch._ovlApply = () => {
      const O = ch.ovl; ch.legDrop = 0; if (!O || !(O.k > 0.001)) return;
      ch.root.updateWorldMatrix(true, false); ch.root.getWorldQuaternion(oR);
      if (O.lean) { ovRot(OV.spine, [1, 0, 0], O.lean * 0.55 * O.k); ovRot(OV.spine1, [1, 0, 0], O.lean * 0.45 * O.k); }
      if (O.twist) { ovRot(OV.spine, [0, 1, 0], O.twist * 0.5 * O.k); ovRot(OV.spine1, [0, 1, 0], O.twist * 0.5 * O.k); }
      let span = 0, full = 0;
      for (const sd of ['L', 'R']) { const P = O[sd]; if (!P) continue; for (const part of ['thigh', 'shin', 'foot', 'arm', 'fore']) if (P[part]) ovAim(OV[sd][part][0], OV[sd][part][1], P[part], O.k); }
      for (const sd of ['L', 'R']) { const [u, l] = OV[sd].thigh, f = OV[sd].shin[1]; if (!u || !l || !f) continue; u.updateWorldMatrix(true, false); l.updateWorldMatrix(false, false); f.updateWorldMatrix(false, false);
        oA.setFromMatrixPosition(u.matrixWorld); oB.setFromMatrixPosition(l.matrixWorld); oD.setFromMatrixPosition(f.matrixWorld);
        const len = oA.distanceTo(oB) + oB.distanceTo(oD); full = Math.max(full, len); span = Math.max(span, oA.y - oD.y); }
      if (full) ch.legDrop = Math.max(0, full * 0.985 - span);
      ch.root.updateMatrixWorld(true);
    };
    (window.__glbBones = window.__glbBones || {})[id] = bn; (window.__glbChar = window.__glbChar || {})[id] = ch;   // 点検用
    ch.root.add(wrap);
    ch.setHeight = h => { wrap.scale.setScalar(h); ch.height = h; };
    const entry = { id, player, ch }; glbChars.add(entry); ch.glbOff = () => glbChars.delete(entry);
    // 点検用: いまの足元の高さ(地面=0 からのずれ)を測れるようにしておく
    // (高さを切りかえる途中ではなく、いまの動きで落ちついたときの高さで測る)
    (window.__glbFeet = window.__glbFeet || {})[id] = () => { if (ch.pose === 'sit' || ch.pose === 'piano' || ch.pose === 'lie' || ch.pose === 'ride' || fadeT > 0 || cur === act.walk || cur === act.run) return { foot: 0, top: 0 }; const y = holder.position.y, ty = footOf.get(cur); if (ty !== undefined) holder.position.y = ty; ch.root.updateMatrixWorld(true); const b = posedBox(holder, ch.root); holder.position.y = y; return { foot: +b.min.y.toFixed(3), top: +b.max.y.toFixed(3) }; };;
    let cur = null, lock = 0;
    let prev = null, fadeT = 0;   // 切りかえ中は、前の動きと今の動きの、高いほうの足元に合わせる(まざった姿勢で沈まない)
    const play = (name, fade = 0.25) => {
      const a = act[name]; if (!a || cur === a) return;
      a.reset().fadeIn(fade).play(); if (cur) cur.fadeOut(fade); prev = cur; fadeT = fade; cur = a;
    };
    cur = act.idle || null; if (!cur) play('idle', 0);
    ch.canDance = !!act.dance && act.idle !== act.dance;
    ch.height = height; ch.glb = true; ch.hasLay = !!(act.lay || act.sleep);
    const base = ch.update;
    ch.update = (dt, speed) => {
      const sitK = !!act.sit && (ch.pose === 'sit' || ch.pose === 'piano'), layK = !!(act.lay || act.sleep) && ch.pose === 'lie', goro = layK && ch.lieKind === 'goro' && !!act.lay, lieClip = goro ? 'lay' : act.sleep ? 'sleep' : 'lay';   // ゴロゴロ=lay(男:横向き寝 女:足パタパタ) ねる=sleep(あおむけ)
      const rideN = ch.pose === 'ride' ? (ch.rideKind === 'back' ? 'rideB' : 'rideF') : null, rideK = !!(rideN && act[rideN] && rideM[rideN]);
      if (ch.pose === 'carry' && !act.carryUp) ch._lazy('throwin');
      if (rideK) play(rideN, 0.35); else if (sitK) play('sit', 0.4); else if (act.oca && ch.pose === 'harp') play('oca', 0.4);
      else if (layK) play(lieClip, 0.4);
      else if (lock > 0) lock -= dt;
      else play(act.run && (cur === act.run ? speed > 3.0 : speed > 4.2) ? 'run' : speed > 0.05 ? 'walk' : (ch.dancing && act.dance ? 'dance' : 'idle'));   // 歩き⇔走りは少し幅をもたせる(行ったり来たりしない)
      if (act.carryUp) { const on = ch.pose === 'carry' && cur !== act.throwin;   // 頭の上にかかえる(上半身だけ重ねる)
        if (on && !ch._carryOn) { ch._carryOn = true; const a = act.carryUp; a.reset(); a.setEffectiveWeight(8); a.play(); a.time = 0.1; a.paused = true; }
        else if (!on && ch._carryOn) { ch._carryOn = false; act.carryUp.stop(); } }
      if (cur === act.run) act.run.timeScale = Math.max(0.7, Math.min(1.4, speed / 5));
      if (cur === act.walk) act.walk.timeScale = Math.max(0.6, Math.min(1.6, speed / 2.2));
      for (const b of [chestB, neckB, headB]) if (b && b._mod) { b.quaternion.copy(b._base); b._mod = false; }   // 前のコマで首を向けた分は、動きを進める前にもとにもどす(動きがその骨を動かさなくても、毎回もとの姿勢から測れる)
      mixer.update(dt);
      if (act.lay || act.sleep) wrap.rotation.y = layK ? (lieClip === 'lay' ? Math.PI / 2 : 0) : 0;   // ねる動きは体が横(x)向きなので、キャラの前後(z)に沿うように回す(頭が後ろ側)
      // 座る・寝る: 腰がキャラの真ん中(x,z=0)にくるように、毎コマそろえる(体ごとに腰の位置がちがっても、途中で横にずれたり、寝る場所がずれたりしない)
      if (sitK || layK) { const hb = Bn('Hips'); if (hb) { wrap.updateMatrixWorld(true); hipsV.setFromMatrixPosition(hb.matrixWorld); wrap.worldToLocal(hipsV); holder.position.x -= hipsV.x; holder.position.z -= hipsV.z; } }
      // 家の中などの「寝転ぶ」: あおむけに倒す(3Dの体には寝る動きがないので、向きだけ変える)
      const lie = ch.pose === 'lie' && !act.lay && !act.sleep; if (lie !== !!ch._lie) { ch._lie = lie; wrap.rotation.x = lie ? -Math.PI / 2 : 0; wrap.position.set(0, lie ? 0.12 : 0, lie ? ch.height / 2 : 0); }
      const want = (ch.pose === 'sit' && !act.sit) || ch.pose === 'piano' || ch.pose === 'kneel' ? ch.pose : null;
      if (want) poseName = want; poseK += ((want ? 1 : 0) - poseK) * Math.min(1, dt * 9); if (poseK < 0.01 && !want) { poseK = 0; poseName = null; }
      let drop = 0;
      if (poseK > 0 && poseName) {
        const k = poseK;
        if (poseName === 'kneel') { bend(bn.lu, -1.2, 0, 0, k); bend(bn.ll, 1.25, 0, 0, k); bend(bn.ru, 0.2, 0, 0, k); bend(bn.rl, 1.9, 0, 0, k); drop = 0.19 * ch.height / 1.7 * k; }   // ひざが地面につく高さまで
        else { if (!act.sit) { bend(bn.lu, -1.5, 0, 0.06, k); bend(bn.ru, -1.5, 0, -0.06, k); bend(bn.ll, 1.5, 0, 0, k); bend(bn.rl, 1.5, 0, 0, k); const sc = ch.height / 1.7, u = ch.seatH != null ? (ch.seatH - 0.387 * sc) / 1.8 : 0; drop = (0.035 * ch.height - u) * k; }   // seatH=座面の高さ(m): 腰が座面の少し上にくるように下げる量を決める(測定: 腰=0.452×背/1.7+1.8×u)
   // この体は腰がもともと低い(背の0.27倍)ので、いすの高さまで少しだけ下げる
          if (poseName === 'piano') {   // 腕は「キャラから見た向き」で決める(左右の骨の軸のちがいで、左腕だけおかしな方へ曲がっていたため)
            ch.root.updateMatrixWorld(true); ch.root.getWorldQuaternion(oR);
            for (const [sd, sx] of [['L', 1], ['R', -1]]) { ovAim(OV[sd].arm[0], OV[sd].arm[1], [0.12 * sx, -0.6, 0.75], k); ovAim(OV[sd].fore[0], OV[sd].fore[1], [-0.18 * sx, -0.22, 1], k); }
          } }
        ch.root.updateMatrixWorld(true);
      }
      if (ch.ovl) ch._ovlApply(); else ch.legDrop = 0;
      if (fadeT > 0) fadeT -= dt;
      let ty = -drop +  Math.max(footOf.get(cur) ?? -Infinity, fadeT > 0 && prev ? footOf.get(prev) ?? -Infinity : -Infinity); if (sitK) ty = (ch.seatH != null ? ch.seatH : 0.45) / ch.height - sitContN;   // お尻の下を、座面に合わせる
      if (rideK) ty = (ch.rideY || 0) / ch.height - rideM[rideN].cont;
      if (ty > -Infinity) holder.position.y += (ty - holder.position.y) * (rideK && ch.rideSnap ? 1 : Math.min(1, dt * 8));   // うかんで上下する間は、乗っている人をおくれずに合わせる
      // 顔をこちらへ向ける: ch.lookAt(見る所・世界の座標)があれば、頭から見た「左右」「上下」に、首と頭(上を見るときは胸も少し)を回す
      //   頭の正面と上の向きは、前を向いて立つ待機の姿勢で1回だけ記録したもの(ch._hf・ch._hu)。寝ていても頭を基準にするので、首がねじれない
      { const L = ch.lookAt; ch._lk = (ch._lk || 0) + ((L ? 1 : 0) - (ch._lk || 0)) * Math.min(1, dt * 4);
        if (!(ch._lk > 0.01) && headB && headB._out) for (const b of [chestB, neckB, headB]) if (b) b._out = null;   // 向くのをやめたら、なめらかにする元をすてる
        if (ch._lk > 0.01 && headB && ch._hf) {
          // (もとの姿勢へのもどしは、動きを進める前にすませてある)
          ch.root.updateMatrixWorld(true);
          headB.getWorldQuaternion(lkQ); lkF.copy(ch._hf).applyQuaternion(lkQ); lkU.copy(ch._hu).applyQuaternion(lkQ); lkS.crossVectors(lkU, lkF).normalize();
          if (L) { headB.getWorldPosition(lkV); lkD.copy(L).sub(lkV).normalize(); const df = lkD.dot(lkF), du = lkD.dot(lkU), ds = lkD.dot(lkS), T = LOOK[lookKind(ch)];
            ch._bk = ch._bk ? df < -0.2 : df < -0.45;   // 顔の後ろ側(約115度より後ろ)なら向かない。境目には幅を持たせて、行ったり来たりしない
            if (ch._bk) { ch._ty = 0; ch._tp = 0; }
            else { const hz = Math.hypot(ds, df), yaw = Math.atan2(ds, df) * Math.min(1, hz / 0.5), pit = Math.asin(Math.max(-1, Math.min(1, du))); ch._ty = Math.max(-T.yaw, Math.min(T.yaw, yaw)); ch._tp = Math.max(T.down, Math.min(T.up, pit)); } }   // 相手が頭の真上に近いほど左右は弱める(左右の計算が不安定になってガクンとならないように)
          else { ch._ty = 0; ch._tp = 0; }
          const kk = Math.min(1, dt * 4); ch._ay = (ch._ay || 0) + ((ch._ty || 0) - (ch._ay || 0)) * kk; ch._ap = (ch._ap || 0) + ((ch._tp || 0) - (ch._ap || 0)) * kk;
          const yA = ch._ay * ch._lk, pA = ch._ap * ch._lk;
          const W = LOOK[lookKind(ch)].w; for (const [b, wy, wp] of [[chestB, W[0][0], W[0][1]], [neckB, W[1][0], W[1][1]], [headB, W[2][0], W[2][1]]]) { if (!b) continue;
            (b._base || (b._base = new THREE.Quaternion())).copy(b.quaternion);
            b.parent.getWorldQuaternion(lkP); lkW.setFromAxisAngle(lkU, yA * wy).multiply(lkW2.setFromAxisAngle(lkS, -pA * wp));
            b.quaternion.copy(lkP).invert().multiply(lkW).multiply(lkP).multiply(b._base); if (b._out) b.quaternion.copy(b._out.slerp(b.quaternion, Math.min(1, dt * 10))); (b._out || (b._out = new THREE.Quaternion())).copy(b.quaternion); /* 出す角度もなめらかに(動きの切りかわり目で首がガクンとはねないように) */ b._mod = true; b.updateMatrixWorld(true); }
        } }
      if (!(sitK || layK)) { const tx = rideK ? -rideM[rideN].dx : baseX, tz = rideK ? -rideM[rideN].dz : baseZ, kk = Math.min(1, dt * 8); holder.position.x += (tx - holder.position.x) * kk; holder.position.z += (tz - holder.position.z) * kk; }   // 座るときは、腰が座面の真上に来るように
    };
    (window.__hipsL = window.__hipsL || []).push({ id, f: () => { ch.root.updateMatrixWorld(true); const hb = model.getObjectByName('mixamorigHips') || model.getObjectByName('mixamorig:Hips'); const w = new THREE.Vector3().setFromMatrixPosition(hb.matrixWorld), r = new THREE.Vector3().setFromMatrixPosition(ch.root.matrixWorld); return [+(w.x - r.x).toFixed(3), +(w.y - r.y).toFixed(3), +(w.z - r.z).toFixed(3), +holder.position.x.toFixed(3), +holder.position.z.toFixed(3), +(-sitDX).toFixed(3), String(ch.pose), +baseX.toFixed(3)]; } });
    ch.wave = () => { if (act.wave) { play('wave', 0.2); lock = 3.2; } };
    ch._dbg = () => ({ cur: cur && cur.getClip().name, t: cur && +cur.time.toFixed(3), ts: cur && cur.timeScale, w: cur && +cur.getEffectiveWeight().toFixed(2), lock: +lock.toFixed(2) });   // テスト用
    // ぜんぶの動き(主人公): 足元は立ち姿と同じ決まった値(腰の上下は動きのデータどおり)。その場では測らない
    ch.addMotions = D => { if (!D || !D.hips || !D.hips[mf]) return 0; let n = 0; for (const key of Object.keys(D.rot)) { const k = 'm:' + key; if (act[k]) { n++; continue; } const c = dataClip(D, key, mf, bset); if (!c) continue; act[k] = mixer.clipAction(c); footOf.set(act[k], footOf.get(act.idle)); n++; } return n; };
    ch.playMotion = (key, loop = true) => { const k = 'm:' + key, a = act[k]; if (!a) return false; a.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, Infinity); a.clampWhenFinished = !loop; if (cur === a) cur = null; play(k, 0.2); lock = 1e9; return true; };
    ch.stopMotion = () => { lock = 0; };
    ch.roll = (dur = 0.9) => { const a = act.roll; if (!a) return false; if (cur === a) cur = null; play('roll', 0.06); a.timeScale = (MC.dur.roll || 1.8) / dur; lock = dur; return true; };   // よける: 前転を dur 秒で
    ch.bow = () => { if (act.bow) { play('bow', 0.2); lock = 2.2; } };
    // ボウリング: hold=投球の動きを from 秒めから流して、さいごの姿勢で止める / free=止めた姿勢から、ゆっくり元にもどる
    ch.hand = () => model.getObjectByName('mixamorigRightHand');
    ch.throwGo = () => { if (!act.throwin) ch._lazy('throwin'); const a = act.throwin; if (!a) return false; if (ch.pose === 'carry') ch.pose = null; cur = null; play('throwin', 0.05); a.time = 0.2; a.paused = false; lock = 0.8; return true; };   // かかえた物を投げる
    ch.hold = (name, from = 0, fade = 0.15) => { const a = act[name]; if (!a) return false; if (cur === a) { cur = null; } play(name, fade); a.time = from; a.paused = false; lock = 1e9; return true; };
    ch.free = (fade = 0.5) => { lock = 0; if (act.idle) { cur === act.idle ? 0 : play('idle', fade); } };
    void base;
  }).catch(e => { ch.glbFailed = true; old.forEach(o => { o.visible = true; }); console.warn('GLB読み込み失敗(コード製キャラのまま):', spec.url, e); });
  return ch;
}

// 骨を動かしたあとの形の箱(base を基準の座標で)。base を省くと holder の親の座標
// 表にない体のための、軽い決め方: 背中・腰・足の骨のいちばん低い所から、体の厚みの半分(背の0.07倍)だけ下
function bonesMinY(holder) {
  holder.updateMatrixWorld(true); const inv = holder.parent ? new THREE.Matrix4().copy(holder.parent.matrixWorld).invert() : new THREE.Matrix4(), v = new THREE.Vector3(); let m = Infinity;
  holder.traverse(o => { if (o.isBone && /^mixamorig:?(Hips|Spine|Spine1|Spine2|LeftUpLeg|RightUpLeg|LeftLeg|RightLeg)$/.test(o.name)) { v.setFromMatrixPosition(o.matrixWorld).applyMatrix4(inv); if (v.y < m) m = v.y; } });
  return m === Infinity ? 0 : m - 0.07;
}
// 体(頭と髪をのぞく)のいちばん低い所。寝たときに、後ろ頭の髪のふくらみで体が浮かないように、背中・腰・足で床に付ける(1回だけ測る)
function bodyMinY(holder) {
  holder.updateMatrixWorld(true); const inv = holder.parent ? new THREE.Matrix4().copy(holder.parent.matrixWorld).invert() : new THREE.Matrix4(), v = new THREE.Vector3(); let m = Infinity;
  holder.traverse(o => {
    if (!o.isSkinnedMesh) return; o.skeleton.update(); const pos = o.geometry.attributes.position, si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight; if (!si) return;
    const skip = o.skeleton.bones.map(b => !/^mixamorig:?(Hips|Spine|Spine1|Spine2|LeftShoulder|RightShoulder|LeftArm|RightArm|LeftForeArm|RightForeArm|LeftHand|RightHand|LeftUpLeg|RightUpLeg|LeftLeg|RightLeg|LeftFoot|RightFoot)$/.test(b.name));
    for (let i = 0; i < pos.count; i++) { let bj = si.getX(i), bw = sw.getX(i); for (const k of [1, 2, 3]) { const w = sw.getComponent(i, k); if (w > bw) { bw = w; bj = si.getComponent(i, k); } } if (skip[bj]) continue;
      v.fromBufferAttribute(pos, i); o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld).applyMatrix4(inv); if (v.y < m) m = v.y; }
  });
  return m === Infinity ? posedBox(holder).min.y : m;
}
function posedBox(holder, base) {
  holder.updateMatrixWorld(true);
  const inv = base ? new THREE.Matrix4().copy(base.matrixWorld).invert() : (holder.parent ? new THREE.Matrix4().copy(holder.parent.matrixWorld).invert() : new THREE.Matrix4());
  const box = new THREE.Box3(), b = new THREE.Box3();
  holder.traverse(o => {
    if (!o.isMesh) return;
    if (o.isSkinnedMesh) { o.skeleton.update(); o.computeBoundingBox(); b.copy(o.boundingBox); }
    else { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b.copy(o.geometry.boundingBox); }
    box.union(b.applyMatrix4(o.matrixWorld).applyMatrix4(inv));
  });
  return box;
}

// SkeletonUtils.clone と同じ働き(three/examples の SkeletonUtils を使う)
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';

// 読み込み画面用: プレイヤー2人ぶんなど、まだ頼まれていないモデルも先に読み込んでおく

// 町のマスコット「チャンクくん」:動きの入った雲のGLB。移動中は Cloud_Crawl、止まっているときは Cloud_Idle をループ再生する
// (体のゆがみ・6本の足の動きもそのまま再生。人間用の動きの自動適用はしない。位置と向きは、ゲーム側が root で動かす)
const mascotModels = [], MORPH_GAIN = 2.5;
export function useChunkkunGlb(ch) {
  const old = ch.root.children.slice(); old.forEach(o => { o.visible = false; });
  load('models/chunkkun.glb', false).then(gltf => {
    const model = cloneSkinned(gltf.scene); toonify(model);
    model.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
    model.scale.setScalar(1.25 * SIZE_NOW.mascot); mascotModels.push(model);   // 足元は y=0、顔は +z(ゲームの前向き)
    ch.root.add(model);
    const mixer = new THREE.AnimationMixer(model);
    const act = {}; for (const [k, n] of [['idle', 'Cloud_Idle'], ['crawl', 'Cloud_Crawl']]) { const c = THREE.AnimationClip.findByName(gltf.animations, n); if (c) act[k] = mixer.clipAction(c).setLoop(THREE.LoopRepeat, Infinity); }
    if (!act.idle && !act.crawl) { old.forEach(o => { o.visible = true; }); ch.root.remove(model); return; }
    let cur = null;
    const go = a => { if (!a || a === cur) return; a.reset().play(); if (cur) a.crossFadeFrom(cur, 0.25, false); cur = a; };
    go(act.idle || act.crawl);
    const morphs = []; model.traverse(o => { if (o.isMesh && o.morphTargetInfluences && o.morphTargetInfluences.length) morphs.push(o); });
    let wt = 0;
    let sk = 1;
    ch.update = (dt, speed) => {
      if (ch.snapScale) { sk = ch.rideScale || 1; ch.snapScale = false; }   // 物語: ぽんっと一瞬で大きさを変える
      sk += ((ch.rideScale || 1) - sk) * Math.min(1, dt * 3); model.scale.setScalar(1.25 * sk);   // 乗っている間は大きくなる(1人=2 / 2人=3)。ゆっくり変わる
      ch.scaleNow = sk;
      const mv = speed > 0.05; go(mv ? (act.crawl || act.idle) : (act.idle || act.crawl)); mixer.update(dt);
      wt += dt * (mv ? 3.2 : 1.9);   // ふくらみを大きく(動きの値を増幅)+待機中もずっとふわふわ(ゆっくりした波を重ねる)
      for (const m of morphs) { const a = m.morphTargetInfluences; for (let i = 0; i < a.length; i++) a[i] = a[i] * MORPH_GAIN + (Math.sin(wt - i * 1.7) * 0.5 + 0.5) * (mv ? 0.5 : 0.4); }
    };
  }).catch(() => { old.forEach(o => { o.visible = true; }); });
  return ch;
}
// 表を作るとき用(tools/gen_measure.mjs): 全員を、その場で測って glbMeasured に入れる
if (typeof window !== 'undefined') { window.__glbMeasured = glbMeasured; window.__glbLoadAll = () => Object.keys(GLB_MODELS).filter(id => !id.startsWith('paid:')).forEach(id => useGlb({ root: new THREE.Group(), update() { } }, id));   // 点検用: 町では出番の人だけ読むので、点検のときは全員を読む
  window.__glbLive = (all) => all ? Object.keys(glbMeasured) : Object.keys(glbMeasured).filter(k => glbMeasured[k].live);   // 確認用: 表を使わず、その場で測った体(ふだんは空)
  window.__glbMeasureAll = want => { window.__glbNoPre = true; const ids = want || Object.keys(GLB_MODELS).filter(id => !id.startsWith('paid:')); ids.forEach(id => useGlb({ root: new THREE.Group(), update() { } }, id)); return ids; }; }
export function glbPreload(ids) { for (const id of ids) { const m = GLB_MODELS[id]; if (m) load(m.url, false).catch(() => { }); } }
// 画面に出す準備(絵をGPUに送る・光り方を作る)を、1体ずつ間をあけて済ませる。町に入ってからのカクつきをなくす
export async function glbWarm(renderer, camera) {
  stat.now = 'えがく準備(色と光の計算)';
  for (const sc of readyScenes) {
    sc.traverse(o => { if (!o.isMesh) return; const ms = Array.isArray(o.material) ? o.material : [o.material]; for (const m of ms) for (const k of ['map', 'emissiveMap']) if (m && m[k]) { try { renderer.initTexture(m[k]); } catch (e) { } } });
    try { renderer.compile(sc, camera); } catch (e) { }
    await new Promise(r => requestAnimationFrame(() => r()));
  }
}
