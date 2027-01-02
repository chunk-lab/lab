import { bindFace } from './face.js';
// Mixamoリグ入りのGLB(ちびキャラ)を、makeCharacter と同じ使い方(root/height/update/wave)で動かす。
// 読み込み中・失敗時は、元のコード製キャラのまま動く(落ちない)。
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import OCA from './oca_pose.json';
import SLEEP_W from './sleep_pose.json';   // ねる(女)の骨ごとの最終の数値と、面にしずませる量(身長比)。作り方: 寝る姿勢ちょうせい
import STAND from './stand_pose.json';   // 立ち姿(男・女)の骨ごとの最終の数値。作り方 tools/gen_stand/
// 骨の向き(関節→次の関節)だけを写す動き。骨のねじれ方は体ごとに違うので、向きを体の向き(腰→背骨・左右の脚)基準で合わせる
// data: { ch: 骨→次の関節, frames: [{ t, d: 骨→[右,上,前] }] }。オカリナのポーズ(ユーザーさん作 mio)・投げる動き(Throw In)
// (スローインを読み込みのときに計算していた restSnap・dirClip は、前もって作ったデータに替えたので消した)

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
  // ---- 着がえ(浴衣・水着)。キャラを見る・ビーチ・動きのデータ作り(tools)は、すべてここだけを見る(別の場所に書かない) ----
  'paid:yk_choco': { url: 'paid/choco_yk.glb', rotY: 0, sex: 'm', animFrom: 'sora', dance: 'paid/dance.json' },
  'paid:yk_hana': { url: 'paid/hana_yk.glb', rotY: 0, animFrom: 'hana', dance: 'paid/dance.json' },
  'paid:yk_mii': { url: 'paid/mii_yk.glb', rotY: 0, animFrom: 'hana', dance: 'paid/dance.json' },
  'paid:yk_shiori': { url: 'paid/shiori_yk.glb', rotY: 0, animFrom: 'hana', dance: 'paid/dance.json' },
  'paid:yk_luna': { url: 'paid/luna_yk.glb', rotY: 0, animFrom: 'hana', dance: 'paid/dance.json' },
  'paid:yk_koharu': { url: 'paid/koharu_yk.glb', rotY: 0, animFrom: 'hana', dance: 'paid/dance.json' },
  'paid:yk_yuzu': { url: 'paid/yuzu_yk.glb', rotY: 0, animFrom: 'hana', dance: 'paid/dance.json' },
  'paid:yk_hikari': { url: 'paid/hikari_yk.glb', rotY: 0, animFrom: 'hana', dance: 'paid/dance.json' },
  'paid:choco': { url: 'paid/choco_mz.glb', rotY: 0, animFrom: 'hana' },
  'paid:hana': { url: 'paid/hana_mz.glb', rotY: 0, animFrom: 'hana' },
  'paid:mii': { url: 'paid/mie_mz.glb', rotY: 0, animFrom: 'hana' },
  'paid:shiori': { url: 'paid/shiori_mz.glb', rotY: 0, animFrom: 'hana' },
  'paid:luna': { url: 'paid/luna_mz.glb', rotY: 0, animFrom: 'hana' },
  'paid:koharu': { url: 'paid/koharu_mz.glb', rotY: 0, animFrom: 'hana' },
  'paid:yuzu': { url: 'paid/yuzu_mz.glb', rotY: 0, animFrom: 'hana' },
  'paid:hikari': { url: 'paid/hikari_mz.glb', rotY: 0, animFrom: 'hana' },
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
export const MEASURE_VER = 2;   // 2: 動きごとの置き場所の表(fix)
const FIX_TOL = 0.004, FIX_TIMED = new Set(['sit', 'lay', 'sleep', 'roll']), FIX_LIE = new Set(['lay', 'sleep']), FIX_AIR = new Set(['run', 'dance', 'm:Jump', 'm:Running', 'm:Standard Run', 'm:WomanRunning']);   // TIMED=左右・前後も時刻ごと。AIR=宙にうく動き(高さは1つの数。ほかの動きは、どの時刻も体のいちばん低い所が地面)   // 測り方(足元・座る位置の計算)を変えたら 1 増やす → 古い表は使われず、その場で測る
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
// 自宅の入浴では既存のGLBの形・絵だけを共有する。立ち姿や通常の動作は読み込まない。
export function loadBathModel(id, nv, ni) {
  const spec=GLB_MODELS[id];
  if(!spec || !/^paid\/[^/]+_mz\.glb$/.test(spec.url)) return Promise.reject(Error('bath model'));
  const valid=g=>{let m;g.scene.traverse(o=>{if(!m&&o.isSkinnedMesh)m=o;});return m?.geometry.attributes.position.count===nv&&m.geometry.index?.count===ni;};
  return load(spec.url,false).then(async g=>{
    if(valid(g))return g;
    // 軽量版で頂点数が違う場合だけ原版を読み込む。
    const name=spec.url.split('/').pop(), vs=await versions('paid'), url=urlOf(spec.url)+(vs[name]?'?v='+vs[name]:'');
    const data=await fetchGlb(url);
    const original=await new Promise((res,rej)=>loader.parse(data,'',res,rej));
    toonify(original.scene);
    if(!valid(original))throw Error('bath model shape changed');
    return original;
  });
}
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
const motionData = new Map(), motionRequests = new Map(), retryAt = new Map();
async function readMotion(key) {
  if (typeof __MOTION_SPLIT__ !== 'undefined' && __MOTION_SPLIT__) {
    const res = await fetch(urlOf(__MOTION_URLS__[key]));
    if (!res.ok) throw new Error('motion ' + key + ' HTTP ' + res.status);
    return res.json();
  } else {
    const { default: all } = await import('./motion_clips.json');
    if (key.endsWith('-hips')) return Object.fromEntries(Object.entries(all.hips).map(([f,d])=>[f,d[key.slice(0,-5)]]));
    return { rot: all.rot[key], dur: all.dur[key] };
  }
}
export function prepareMotion(key) {
  if (motionData.has(key)) return Promise.resolve(true);
  if (motionRequests.has(key)) return motionRequests.get(key);
  if (Date.now() < retryAt.get(key)) return Promise.resolve(false);
  const request = readMotion(key).then(data => {
    if (data.rot) data.tracks = Object.entries(data.rot).map(([b,e]) =>
      new THREE.QuaternionKeyframeTrack(b + '.quaternion', e.t, e.v));
    motionData.set(key, data.tracks ? { tracks:data.tracks, dur:data.dur } : data);
    return true;
  }).catch(e => {
    console.warn('motion', key, e);
    retryAt.set(key, Date.now() + 3000);
    return false;
  }).finally(() => motionRequests.delete(key));
  motionRequests.set(key, request);
  return request;
}
// 主人公の「ぜんぶの動き」(assets/models/motions_all.json・キャラを見るで使う)。データをそのまま入れるだけ
let allMotP = null;
export const loadAllMotions = () => allMotP || (allMotP = fetch(urlOf('models/motions_all.json')).then(r => (r.ok ? r.json() : null)).catch(() => { allMotP = null; return null; }));   // キャラを見るを開いたときだけ読む
function dataClip(D, key, file, bones) {
  const R0 = D.rot[key]; if (!R0) return null; const h = D.hips[file] && D.hips[file][key];
  const tr = Object.entries(R0).filter(([b]) => bones.has(b)).map(([b, e]) => new THREE.QuaternionKeyframeTrack(b + '.quaternion', e.t, e.v));
  if (h) tr.push(new THREE.VectorKeyframeTrack('mixamorigHips.position', h.t, h.v));
  return new THREE.AnimationClip(key, D.dur[key], tr);
}
// 顔をこちらへ向けるときの、姿勢ごとの決まり(1つの姿勢の数字を変えても、ほかの姿勢には効かない)。角度はラジアン。w=[胸,首,頭]それぞれの[左右,上下]の配分
const LOOK = {
  stand:  { yaw: 1.2,  up: 0.44, down: -0.44, w: [[0.2, 0.25], [0.35, 0.3], [0.45, 0.45]] },   // 立つ・歩く: 左右70度・上下25度(相手の顔の高さを見る)
  sit:    { yaw: 1.2,  up: 0.44, down: -0.44, w: [[0.2, 0.25], [0.35, 0.3], [0.45, 0.45]] },   // すわる・乗る: 左右70度・上下25度(見上げるのが自然)
  prone:  { yaw: 0.79, up: 1.05, down: -0.26, w: [[0.2, 0.25], [0.35, 0.3], [0.45, 0.45]] },   // うつぶせ(足パタパタ): 左右45度・上60度
  supine: { yaw: 0.79, up: 0.79, down: -0.26, w: [[0.2, 0.25], [0.35, 0.3], [0.45, 0.45]] },   // あおむけ: 左右45度・上45度
};
const lookKind = ch => (ch.pose === 'lie' ? (ch.lieKind === 'goro' ? 'prone' : 'supine') : ['sit', 'piano', 'ride', 'kneel', 'pet'].includes(ch.pose) ? 'sit' : 'stand');
const lkV = new THREE.Vector3(), lkUp = new THREE.Vector3(), lkRt = new THREE.Vector3(), lkF = new THREE.Vector3(), lkU = new THREE.Vector3(), lkS = new THREE.Vector3(), lkD = new THREE.Vector3(), lkQ = new THREE.Quaternion(), lkP = new THREE.Quaternion(), lkW = new THREE.Quaternion(), lkW2 = new THREE.Quaternion();
// 水着の試作で確定した一周期の変位（身長比、鉛直・左右の2組）。歩行は平滑化済み。
// 速度を変えても足運びと同期するよう、AnimationAction の時刻を使う。
const SWIM_CURVES = {"walk":[[0.002907834,3.2905e-05,0.001687664,0.000256769],
  [0.003231602,-0.000233419,0.001985982,0.00040699],
  [0.003441881,-0.000476246,0.002203074,0.000525989],
  [0.003516721,-0.000680809,0.002319811,0.000608901],
  [0.003440683,-0.000833323,0.002320802,0.000650539],
  [0.003206987,-0.000922051,0.002196603,0.000646365],
  [0.002819267,-0.000938567,0.001945976,0.000593897],
  [0.002292654,-0.000879077,0.001577754,0.00049418],
  [0.001653856,-0.000745547,0.00111174,0.000352898],
  [0.000939848,-0.000546353,0.000578117,0.000180776],
  [0.000194849,-0.000296199,1.5004e-05,-6.884e-06],
  [-0.000534234,-1.5168e-05,-0.000535628,-0.00019152],
  [-0.001203161,0.000273069,-0.001032975,-0.000353288],
  [-0.001775474,0.000543671,-0.001442345,-0.000473407],
  [-0.002226375,0.000773321,-0.001739133,-0.000536503],
  [-0.0025447,0.000942775,-0.001911193,-0.000532621],
  [-0.002732782,0.001038891,-0.001959398,-0.000458605],
  [-0.002804379,0.001055824,-0.001896444,-0.000318664],
  [-0.002781115,0.000995265,-0.001744195,-0.000124026],
  [-0.002688079,0.000865722,-0.001530016,0.000108264],
  [-0.002549225,0.000681029,-0.001282614,0.000357237],
  [-0.002383353,0.000458408,-0.001028049,0.000600292],
  [-0.002201366,0.000216422,-0.000786575,0.00081557],
  [-0.002005313,-2.6814e-05,-0.000570821,0.000984103],
  [-0.001789329,-0.000254933,-0.000385486,0.001091492],
  [-0.001542183,-0.000454078,-0.000228387,0.001129015],
  [-0.001250841,-0.000613233,-9.2457e-05,0.001094112],
  [-0.000904314,-0.000724305,3.1829e-05,0.000990297],
  [-0.000497076,-0.000782149,0.000154025,0.000826518],
  [-3.149e-05,-0.000784598,0.000281663,0.000616059],
  [0.000481154,-0.000732519,0.000418837,0.000375109],
  [0.001021077,-0.000629826,0.000565571,0.000121199],
  [0.001561797,-0.000483417,0.000718002,-0.000128277],
  [0.002072903,-0.000303019,0.000869259,-0.00035725],
  [0.002523304,-0.000100914,0.001010801,-0.00055179],
  [0.002884432,0.00010846,0.001133887,-0.000700554],
  [0.003132938,0.000309114,0.001230849,-0.000794984],
  [0.003252567,0.000484371,0.001295936,-0.000829384],
  [0.00323513,0.000618025,0.001325654,-0.000801006],
  [0.003080631,0.000695755,0.001318653,-0.000710228],
  [0.002796767,0.000706659,0.00127534,-0.000560812],
  [0.002397987,0.0006447,0.001197363,-0.000360203],
  [0.001904298,0.000509825,0.001087135,-0.000119734],
  [0.001339913,0.000308541,0.000947488,0.000145414],
  [0.000731809,5.3794e-05,0.000781495,0.000416692],
  [0.000108221,-0.000235881,0.000592465,0.000673178],
  [-0.000502864,-0.000537885,0.00038408,0.000893123],
  [-0.001075196,-0.000827553,0.000160596,0.001055905],
  [-0.001585698,-0.001080397,-7.301e-05,0.001144169],
  [-0.002015807,-0.001274302,-0.000311025,0.001145857],
  [-0.002352615,-0.001391447,-0.00054719,0.001055849],
  [-0.002589651,-0.001419798,-0.000775059,0.000876944],
  [-0.002727108,-0.001354134,-0.00098844,0.000620029],
  [-0.002771326,-0.001196615,-0.001181737,0.000303348],
  [-0.002733453,-0.00095687,-0.001350026,-4.9067e-05],
  [-0.002627394,-0.000651508,-0.001488816,-0.000409697],
  [-0.002467403,-0.000302875,-0.001593625,-0.000750345],
  [-0.002265784,6.2996e-05,-0.001659586,-0.001045134],
  [-0.002031206,0.000419073,-0.001681338,-0.001273286],
  [-0.001767947,0.000740207,-0.001653313,-0.001421209],
  [-0.001476156,0.001005657,-0.001570396,-0.001483543],
  [-0.001153002,0.00120076,-0.001428802,-0.001462994],
  [-0.000794414,0.001317533,-0.001226971,-0.001369066],
  [-0.000397071,0.001354302,-0.000966291,-0.001216029],
  [3.9659e-05,0.001314651,-0.000651556,-0.001020559],
  [0.000512131,0.001206092,-0.000291112,-0.000799484],
  [0.001011358,0.001038796,0.000103272,-0.000567993],
  [0.001522635,0.0008246,0.000516749,-0.000338528],
  [0.00202588,0.000576379,0.000931867,-0.000120448],
  [0.002496663,0.000307743,0.001329134,7.9593e-05]],"run":[[-0.007,-0.001399,-0.0045648,-0.0022729],
  [-0.0065932,-0.0019047,-0.0041611,-0.0024565],
  [-0.0049463,-0.0016621,-0.0026804,-0.0015934],
  [-0.0035155,-0.0018022,-0.0025352,-0.0010822],
  [-0.0020174,-0.0012116,-0.0015139,-4.9e-06],
  [-0.000378,-0.0009086,0.0003527,0.0016629],
  [0.0006112,-0.0003098,0.0013068,0.0022856],
  [0.0014412,0.0003387,0.0030852,0.003],
  [0.0016976,0.000734,0.0030856,0.0025503],
  [0.0028605,0.0012669,0.0037076,0.0015279],
  [0.0028707,0.001314,0.0028637,0.0005674],
  [0.0032504,0.0013276,0.0020587,-0.0008965],
  [0.0027452,0.0010651,0.0010164,-0.0013214],
  [0.0029479,0.0007232,0.00054,-0.0014722],
  [0.0024027,0.0004062,0.0001081,-0.0010656],
  [0.0034519,0.0003155,0.0004654,-0.0005289],
  [0.0030848,0.0002075,0.00039,-5.59e-05],
  [0.0025513,-8.2e-05,-0.0003143,0.0005871],
  [0.0015086,-0.0002152,-0.0005719,0.0008285],
  [-0.0006713,-0.0005134,-0.0001259,0.0019231],
  [-0.0018681,-0.000462,1.4e-05,0.0019128],
  [-0.0045549,0.0006854,-0.0005321,0.0014926],
  [-0.0050377,0.0012111,-0.0007225,0.0008097],
  [-0.0062346,0.0025938,-0.0018962,-0.0007198],
  [-0.0054222,0.0026475,-0.0018368,-0.0012325],
  [-0.0041202,0.0028,-0.0010847,-0.0017249],
  [-0.002492,0.0020636,-0.0003993,-0.0012237],
  [-0.0003641,0.0012908,-7.71e-05,-0.0011644],
  [0.0008417,0.0004582,8.39e-05,-0.0005009],
  [0.0015593,-0.0006864,-0.0011545,-0.0009819],
  [0.0017274,-0.001192,-0.0012286,-0.0007367],
  [0.0031675,-0.0018673,-6.13e-05,-0.0004799],
  [0.0032231,-0.0018134,0.000599,-0.0001178],
  [0.003295,-0.0014836,0.0016878,0.0003834],
  [0.0026123,-0.0009996,0.0017616,0.0005543],
  [0.0029184,-0.0002908,0.0026098,0.0007898],
  [0.0023982,0.0001006,0.0022208,0.0007008],
  [0.0031397,4.41e-05,0.0029049,0.0012009],
  [0.0026961,-2.28e-05,0.0021935,0.0010908],
  [0.0029138,-0.0003585,0.0015823,0.0014453],
  [0.0021385,-0.000383,0.0005324,0.0011159],
  [-0.0005466,-0.0004445,-0.0019707,-0.0007747],
  [-0.0020537,-0.0003955,-0.0027388,-0.0014517],
  [-0.0062391,-0.0011859,-0.005,-0.0025698]]};
const SWIM_GAIN = { walk: 4, run: 4, sleep: 1 };
// 各水着GLBのバインド姿勢で測った基準位置。通常服・浴衣・別衣装は対象外。
const SWIM_SHAPE = {
  luna_mz: [0,0,0,0], koharu_mz: [.353343,.021474,.52123,.029283], shiori_mz: [.353343,.029283,.525134,.033187],
  hana_mz: [.329917], mie_mz: [.329917], yuzu_mz: [.36896], choco_mz: [.346503]
};
function addSwimPhase(out, action, key) {
  if (!action?.enabled || !action.isScheduled()) return;
  const gain = action.getEffectiveWeight() * SWIM_GAIN[key];
  if (!(gain > 0)) return;
  const table = SWIM_CURVES[key], n = table.length;
  const x = action.time / action.getClip().duration * n, i = Math.floor(x) % n, u = x - Math.floor(x);
  const a = table[(i+n-1)%n], b = table[i], c = table[(i+1)%n], d = table[(i+2)%n];
  for (let k=0; k<4; k++) {
    out[k] += gain * (b[k] + .5*u*(c[k]-a[k]+u*(2*a[k]-5*b[k]+4*c[k]-d[k]+u*(3*(b[k]-c[k])+d[k]-a[k]))));
  }
}
function bindSwimMotion(model, file, act) {
  const shape = SWIM_SHAPE[file];
  if (!shape) return null;
  const offset = new Float32Array(4), rest = {value:0}, owned = [];
  // 頂点はGLBのローカル軸。スキニングの前に補正し、共有の骨・頂点・クリップは変更しない。
  const general = shape.length === 1;
  const weights = general ? `
    float f = .72*smoothstep(ref.x-.06,ref.x+.24,p.y);
    float r = .5*(1.-f)*smoothstep(.06,.29,p.y);
  ` : file === 'luna_mz' ? `
    float f = smoothstep(.119,.192,p.z)*smoothstep(.457,.509,p.y)*(1.-smoothstep(.553,.623,p.y))*(1.-smoothstep(.083,.135,abs(p.x)));
    float r = (1.-smoothstep(-.021,.052,p.z))*smoothstep(.255,.320,p.y)*(1.-smoothstep(.370,.439,p.y))*(1.-smoothstep(.095,.145,abs(p.x)));
  ` : `
    float side = .72*(1.-smoothstep(.089,.139,abs(p.x)));
    float f = side*smoothstep(.044,.109,p.z-ref.w)*smoothstep(-.079,-.014,p.y-ref.z)*(1.-smoothstep(.026,.09,p.y-ref.z));
    float r = side*(1.-smoothstep(-.078,-.018,p.z-ref.y))*smoothstep(-.115,-.037,p.y-ref.x)*(1.-smoothstep(.011,.073,p.y-ref.x));
  `;
  const block = `{
    const float s = .99951171875;
    vec3 p = position.yzx*s + vec3(0.,${file==='choco_mz'?'.4851075':'.499756'},0.);
    vec4 ref = swimRef;
    ${weights}
    vec3 delta = vec3(swimShift.yx*f+swimShift.wz*r,0.);
    ${general ? 'delta.z -= swimRest*.017*f;' : 'delta += swimRest*vec3(p.x*(.135*f+.08*r),0.,-.015*f+.008*r);'}
    transformed += delta.zxy/s;
  }`;
  model.traverse(mesh => {
    if (!mesh.isSkinnedMesh) return;
    const mat = mesh.material = mesh.material.clone();
    owned.push(mat);
    mat.customProgramCacheKey = () => 'town-swim-1-' + file;
    mat.onBeforeCompile = shader => {
      shader.uniforms.swimShift = {value:offset};
      shader.uniforms.swimRest = rest;
      shader.uniforms.swimRef = {value:new THREE.Vector4(shape[0],shape[1]||0,shape[2]||0,shape[3]||0)};
      shader.vertexShader = 'uniform vec4 swimShift, swimRef;\nuniform float swimRest;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n'+block);
    };
  });
  return {
    update() {
      offset.fill(0);
      addSwimPhase(offset,act.walk,'walk');
      addSwimPhase(offset,act.run,'run');
      rest.value = act.sleep?.enabled && act.sleep.isScheduled() ? act.sleep.getEffectiveWeight()*SWIM_GAIN.sleep : 0;
    },
    dispose() { for (const mat of owned) mat.dispose(); }
  };
}

export function useGlb(ch, id, { height, first, waitFor } = {}) {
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
  // 体ごとの腰の位置のデータ(models/hips/<id>.json。tools/gen_measure.mjs で作る): 動きごとの足元の高さ・左右・前後を、腰の位置に前もって入れてある
  const hipsFile = T => { const e = preOf(T, id, spec); return e && e.hb ? fetch(urlOf('models/hips/' + id.replace(/:/g, '_') + '.json?v=' + e.mv + (e.av || '') + (player ? '-pet2' : ''))).then(r => (r.ok ? r.json() : null)).catch(() => null) : null; };
  // 足元の再計測時も、独立に収録した猫のストロークは引き継ぐ。
  let petSource;
  ch.glbReady = (waitFor ? waitFor.then(() => tryLoad(0)) : tryLoad(0)).then(r => Promise.resolve(window.__glbNoPre && !player ? null : hipsFile(r[2])).then(hb => {
    if (player) petSource = hb;
    return [...r, window.__glbNoPre ? null : hb];
  })).then(async ([gltf0, src, T, dsrc, HB]) => {
    stat.now = nm(spec.url) + ' の体と動きを準備';
    const gltf = src && !(gltf0.animations && gltf0.animations.length) ? { scene: gltf0.scene, animations: src.animations } : gltf0;
    // 同じモデルを複数体出してもいいように、骨ごと複製する
    const model = cloneSkinned(gltf.scene);
    const holder = new THREE.Group(); holder.rotation.y = spec.rotY; holder.add(model);
    model.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
    if (src && gltf !== gltf0) gltf.animations = src.animations;   // 動きを借りる体(はな・そらの動きを、そのまま使う。骨の初期の数値は全員同じ)
    const mixer = new THREE.AnimationMixer(model);
    const hipsBindP = (model.getObjectByName('mixamorigHips') || model.getObjectByName('mixamorig:Hips'))?.position.clone();   // 腰の初期の位置(腰の位置のデータがない動きを、腰のデータにするとき用)
    const bindQ = new Map(); model.traverse(o => { if (o.isBone) bindQ.set(o, o.quaternion.clone()); });   // 骨の初期の姿勢(Tポーズ)。平らに寝る形を作るときに使う
    const clip = n => gltf.animations.find(a => a.name === n);
    const act = {}; for (const [k2, n] of [['idle', 'Breathing Idle'], ['walk', 'Standard Walk'], ['bow', 'Quick Formal Bow'], ['wave', 'Waving'], ['run', 'Standard Run']]) { const c = clip(n); if (c) act[k2] = mixer.clipAction(c); }
    if (dsrc) act.dance = mixer.clipAction(danceClip(dsrc)); else if (clip('dance')) act.dance = mixer.clipAction(clip('dance'));   // おどる: ch.dancing=true の間だけ(立っている時)
    if (!act.idle && act.dance) act.idle = act.dance;   // 標準の動きがない体(チョコの浴衣=骨の名前がちがう)は、これまでどおり立ち=ダンス   // ダンス: 前もって作った骨の数値の表(tools/gen_dance.py)をそのまま入れるだけ。この体は、ずっとこの動き
    const mf = spec.url.split('/').pop(), bset = new Set(), male = spec.sex === 'm'; model.traverse(o => { if (o.isBone) bset.add(o.name); });
    // 立ち姿: 前もって決めた骨ごとの最終の数値(stand_pose.json)を、そのまま入れるだけ(男・女で別)。全員の骨の初期の数値が同じなので、1つのデータを全員で使う。足元の高さは腰の表(HB.t.idle)に前もって入れる
    if (act.idle && act.idle !== act.dance && bset.has('mixamorigHips')) {
      const tr = Object.entries(STAND[male ? 'm' : 'w']).filter(([b]) => bset.has(b)).map(([b, q]) => new THREE.QuaternionKeyframeTrack(b + '.quaternion', [0, 1], [...q, ...q]));
      const ht = act.idle.getClip().tracks.find(t => /Hips\.position$/.test(t.name)); if (ht) { const hp = Array.from(ht.values.slice(0, 3)); tr.push(new THREE.VectorKeyframeTrack(ht.name, [0, 1], [...hp, ...hp])); }   // 腰の位置は、その体がもっていた元の立ち動作の最初のコマのまま(借りた歩き・走りと同じ基準。ないと体が横にずれる)
      mixer.uncacheAction(act.idle.getClip()); act.idle = mixer.clipAction(new THREE.AnimationClip('idle', 1, tr));
    }
    const rigged = bset.has('mixamorigHips');
    const keys = { sit:male?'sitM':'sitW', lay:male?'lay':'flutter', rideF:'rideF', rideB:'rideB',
      roll:'roll', bowl:'bowl', throwin:'throwin', sleep:'sleep' };
    const labels = { sit:'Sit', lay:'Lay', rideF:'RideF', rideB:'RideB', roll:'Roll', sleep:'Sleep' };
    function files(n) {
      const key = keys[n];
      return HB?.t?.[n] ? [key] : [key, key + '-hips'];
    }
    function install(n) {
      const key = keys[n], data = motionData.get(key);
      const tracks = data.tracks.filter(t => bset.has(t.name.slice(0, -11)));
      const h = motionData.get(key + '-hips')?.[mf];
      if (!HB?.t?.[n] && h) tracks.push(new THREE.VectorKeyframeTrack('mixamorigHips.position', h.t, h.v));
      const clip = new THREE.AnimationClip(labels[n] || n, data.dur, tracks);
      const a = act[n] = mixer.clipAction(clip);
      if (n === 'sit' || n === 'rideF' || n === 'rideB' || (n === 'lay' && !male)) a.setLoop(THREE.LoopRepeat, Infinity);
      else { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; }
      if (n === 'throwin') {
        const upper = tracks.filter(t => !/(Hips|Leg|Foot|Toe)/.test(t.name));
        act.carryUp = mixer.clipAction(new THREE.AnimationClip('carryUp', clip.duration, upper));
      }
    }
    // Calibration tools require all poses before their synchronous measurements.
    if (window.__glbNoPre && rigged) {
      const names = Object.keys(keys).filter(n => n !== 'throwin');
      const ok = await Promise.all(names.flatMap(files).map(prepareMotion));
      if (!ok.every(Boolean)) throw new Error('Missing calibration clips');
      names.forEach(install);
    }
    for (const k2 of ['bow', 'wave']) if (act[k2]) { act[k2].setLoop(THREE.LoopOnce, 1); act[k2].clampWhenFinished = true; }
    // 大きさと足元は「待機の姿勢で骨を動かした形」で測る(骨を動かす前の形で測ると、足が地面に埋まる)
    // 待機の動きを何コマか見て、いちばん低い足元・いちばん高い頭で測る(動きの途中で沈まないように)
    const idleBox = () => {
      if (!act.idle) return posedBox(holder);
      act.idle.play(); const dur = act.idle.getClip().duration, all = new THREE.Box3();
      for (let i = 0; i <= 4; i++) { act.idle.time = dur * i / 4; mixer.update(0); all.union(posedBox(holder)); }
      act.idle.time = 0; mixer.update(0); return all;
    };
    const pre0 = window.__glbNoPre ? null : preOf(T, id, spec), pre = pre0 && HB ? pre0 : null;
    let k, baseX, baseZ; const fixOf = new Map(); let live = !pre;   // fixOf: 動きごとの置き場所 {y,x,z}(数、または形が折れる所だけの表)。前もって測った表の数字を入れるだけ
    if (pre) { k = pre.k; holder.scale.setScalar(k); baseX = 0; baseZ = 0; holder.position.set(0, 0, 0); }   // 足元・左右・前後は腰のデータに入っているので、体は原点に置くだけ   // 前もって測った値
    else {
    const box = idleBox(), size = box.getSize(new THREE.Vector3());
    k = 1 / size.y; holder.scale.setScalar(k);   // ここでは背を1にそろえ、背の高さは外側(wrap)の大きさで決める
    const b2 = idleBox(), c = b2.getCenter(new THREE.Vector3());
    holder.position.set(-c.x, -b2.min.y, -c.z); baseX = -c.x; baseZ = -c.z;
    }
    // 表の引き方: 数ならそのまま。表は [時刻, 数, 時刻, 数, …](形が折れる所だけ)で、今の時刻の前後2つの数の間
    // 形が折れる所だけ残す(表を作るときだけ): 間をとなりの2つの数で結んでも、測った値とのずれが FIX_TOL(背の0.4%)以内になる所だけ。全部の差が小さければ1つの数(大きいほう=沈まない)
    const keyOf = (ts, vs) => {
      if (Math.max(...vs) - Math.min(...vs) <= FIX_TOL) return r4(Math.max(...vs));
      const keep = new Set([0, vs.length - 1]), cut = (a, b) => { let w = -1, e = FIX_TOL; for (let i = a + 1; i < b; i++) { const d = Math.abs(vs[i] - (vs[a] + (vs[b] - vs[a]) * (ts[i] - ts[a]) / (ts[b] - ts[a]))); if (d > e) { e = d; w = i; } } if (w >= 0) { keep.add(w); cut(a, w); cut(w, b); } };
      cut(0, vs.length - 1); return [...keep].sort((p, q) => p - q).flatMap(i => [r4(ts[i]), r4(vs[i])]);
    };
    const at = (v, a) => { if (!Array.isArray(v)) return v; const t = a.time; if (t <= v[0]) return v[1]; for (let i = 2; i < v.length; i += 2) if (t <= v[i]) return v[i - 1] + (v[i + 1] - v[i - 1]) * (t - v[i - 2]) / (v[i] - v[i - 2]); return v[v.length - 1]; }, fixY = a => { const f = a && fixOf.get(a); return f ? at(f.y, a) : undefined; };
    // 表を作るとき(と、表が古いときの予備)だけ: 動きを1秒30コマ(速い前転は60コマ)で進めて、体の表面のいちばん低い所が地面(0)にくる高さと、腰が真ん中(0)にくる左右・前後を測る
    //   高さ: 時刻ごと(どの時刻も体のいちばん低い所が地面。足が地面からうかない)。宙にうく動き(走る・おどる・ジャンプ)だけ1つの数。
    //   この値は町では使わず、腰の位置のデータ(ch._bake)に前もって入れる(町で表を引いたり、まぜたりしない)
    //   左右・前後: 座る・寝る・ゴロゴロ・前転はコマごと(腰が真ん中)。ほかは立ち姿と同じ
    const hipsOf = () => model.getObjectByName('mixamorigHips') || model.getObjectByName('mixamorig:Hips'), r4 = v => Math.round(v * 1e3) / 1e3;   // 1mm 単位
    // 立ち姿の腰が真ん中(0)にくる左右・前後(体の箱の真ん中ではなく腰。髪やすそが片方に出ていても、立つ・座る・寝るで体が横にずれない)
    let hipC0 = null; const hipC = () => {
      if (hipC0) return hipC0; const hb = hipsOf(), a = act.idle; if (!hb || !a) return (hipC0 = { x: r4(baseX), z: r4(baseZ) });
      const y0 = holder.position.y, x0 = holder.position.x, z0 = holder.position.z; mixer.stopAllAction(); a.reset().play(); a.time = 0; mixer.update(0); holder.position.set(baseX, 0, baseZ); holder.updateMatrixWorld(true);
      const hp = new THREE.Vector3().setFromMatrixPosition(hb.matrixWorld).applyMatrix4(new THREE.Matrix4().copy(holder.parent ? holder.parent.matrixWorld : new THREE.Matrix4()).invert());
      holder.position.set(x0, y0, z0); return (hipC0 = { x: r4(baseX - hp.x), z: r4(baseZ - hp.z) });
    };
    const measureFix = name => {
      const a = act[name]; if (!a) return; const per = FIX_TIMED.has(name), hb = hipsOf(), hp = new THREE.Vector3(), inv = new THREE.Matrix4();
      const y0 = holder.position.y, x0 = holder.position.x, z0 = holder.position.z;
      mixer.stopAllAction(); if (hb && hipsBindP) hb.position.copy(hipsBindP); a.reset().play(); a.setEffectiveWeight(1); const R = name === 'roll' || name === 'm:Falling To Roll' ? 60 : 30, dur = a.getClip().duration, n = Math.max(1, Math.ceil(dur * R)); const ys = [], xs = [], zs = [];
      for (let i = 0; i <= n; i++) {
        a.time = Math.min(dur, i / R); mixer.update(0); holder.position.set(baseX, 0, baseZ); holder.updateMatrixWorld(true);
        ys.push(-(FIX_LIE.has(name) ? bodyMinY(holder) : posedBox(holder).min.y) - (name === 'sleep' && ch._sleepSink ? ch._sleepSink : 0));   // ねるは、マットレスにしずむ分だけ体を下げる
        if (hb) { inv.copy(holder.parent ? holder.parent.matrixWorld : new THREE.Matrix4()).invert(); hp.setFromMatrixPosition(hb.matrixWorld).applyMatrix4(inv); xs.push(baseX - hp.x); zs.push(baseZ - hp.z); }
      }
      a.stop(); mixer.stopAllAction(); holder.position.set(x0, y0, z0);
      const ts = ys.map((_, i) => Math.min(dur, i / R)), keys = vs => keyOf(ts, vs);
      const c = hipC(), f = { y: FIX_AIR.has(name) ? r4(Math.max(...ys)) : keys(ys), x: per && xs.length ? keys(xs) : c.x, z: per && name !== 'roll' && zs.length ? keys(zs) : c.z };   // 前転は、前に進む分は動きのデータどおり(前後はそろえない)
      fixOf.set(a, f); if (glbMeasured[id]) glbMeasured[id].fix[name] = f;
      if (cur && act.idle) { act.idle.reset().play(); mixer.update(0); }
    };
    mixer.stopAllAction(); if (act.idle) { act.idle.reset().play(); mixer.update(0); holder.position.y = fixY(act.idle) ?? 0; }
    if (Object.keys(OCA).every(b => model.getObjectByName(b))) act.oca = mixer.clipAction(ocaClip());
    // あおむけに平らに寝る形(どのキャラも同じ決まり): 骨の初期の姿勢(Tポーズ)のまま、体を後ろへ90度たおし(頭は後ろ側)、腕を体の横へ下ろす。
    //   いちばん低い所(背中)が足元(0)に来るように1回だけ測る → 置き場所の面の高さに置くだけで、ぴったり寝る。前の「寝る動き」(斜めに浮く)は使わない
    if (HB && HB.sleep && bindQ.size) {   // あおむけに寝る形と、頭の正面・上の向き: 前もって作ったデータ(全員の骨の初期の数値が同じなので、作り方は同じ)
      const tracks = []; for (const [bn, q] of Object.entries(HB.sleep)) if (model.getObjectByName(bn)) tracks.push(new THREE.QuaternionKeyframeTrack(bn + '.quaternion', [0], q));
      act.sleep = mixer.clipAction(new THREE.AnimationClip('supine', 1, tracks)); ch._hf = new THREE.Vector3(...HB.hf); ch._hu = new THREE.Vector3(...HB.hu);
    } else if (bindQ.size) {   // 表を作るときだけ、ここで作る
      const idleQ = new Map(); if (act.idle) { mixer.stopAllAction(); act.idle.reset().play(); mixer.update(0); for (const n of ['Neck', 'Head']) { const b = model.getObjectByName('mixamorig' + n) || model.getObjectByName('mixamorig:' + n); if (b) idleQ.set(b, b.quaternion.clone()); } }   // 首と頭は、ふつうに立っている時の角度(顔がまっすぐ前)を使う
      const cur = new Map(); bindQ.forEach((q, b) => { cur.set(b, b.quaternion.clone()); b.quaternion.copy(q); }); holder.updateMatrixWorld(true);
      { const hb = model.getObjectByName('mixamorigHead') || model.getObjectByName('mixamorig:Head'); if (hb) { const hq = new THREE.Quaternion(); hb.getWorldQuaternion(hq); hq.invert(); ch._hf = new THREE.Vector3(0, 0, 1).applyQuaternion(hq).normalize(); ch._hu = new THREE.Vector3(0, 1, 0).applyQuaternion(hq).normalize(); } }   // 頭の正面・上の向き: Tポーズ(骨の初期の姿勢)では体の正面(+z)を向いているので、そこから1回だけ決める(待機の動きの首の傾きに左右されない)
      const B0 = n => model.getObjectByName('mixamorig' + n) || model.getObjectByName('mixamorig:' + n), hipsB = B0('Hips'), laB = B0('LeftArm'), raB = B0('RightArm');
      const P = new THREE.Quaternion(), R = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Z = new THREE.Vector3(0, 0, 1);
      const turn = (b, axis, ang) => { b.parent.getWorldQuaternion(P); R.setFromAxisAngle(axis, ang); return P.clone().invert().multiply(R).multiply(P).multiply(bindQ.get(b)); };   // 体の向き(holderの外)で回して、骨の中の向きに直す
      const tracks = []; bindQ.forEach((q, b) => { let v = idleQ.get(b) || q; if (b === hipsB) v = turn(b, X, -Math.PI / 2); else if (b === laB) v = turn(b, Z, -1.3); else if (b === raB) v = turn(b, Z, 1.3); tracks.push(new THREE.QuaternionKeyframeTrack(b.name + '.quaternion', [0], v.toArray())); });
      {   // 男も女も、前もって決めた最終の数値をそのまま使う(男女で別のデータ)
        const SLP = male ? SLEEP_W.m : SLEEP_W.w;
        tracks.length = 0; bindQ.forEach((q, b) => { const s = SLP[b.name]; tracks.push(new THREE.QuaternionKeyframeTrack(b.name + '.quaternion', [0], s || (b === hipsB ? turn(b, X, -Math.PI / 2) : q).toArray())); });
        const wp = n => new THREE.Vector3().setFromMatrixPosition(B0(n).matrixWorld), pinv = holder.parent ? new THREE.Matrix4().copy(holder.parent.matrixWorld).invert() : new THREE.Matrix4();
        bindQ.forEach((q, b) => b.quaternion.copy(q)); holder.updateMatrixWorld(true);
        ch._sleepSink = (male ? SLEEP_W.sinkM : SLEEP_W.sinkW) * (wp('HeadTop_End').applyMatrix4(pinv).y - Math.min(wp('LeftFoot').applyMatrix4(pinv).y, wp('RightFoot').applyMatrix4(pinv).y, wp('LeftToeBase').applyMatrix4(pinv).y, wp('RightToeBase').applyMatrix4(pinv).y));   // 身長(頭の先〜足)の割合
      }
      cur.forEach((q, b) => b.quaternion.copy(q));
      if (hipsB) { act.sleep = mixer.clipAction(new THREE.AnimationClip('supine', 1, tracks));
        const y0 = holder.position.y; holder.position.y = 0; mixer.stopAllAction(); act.sleep.reset().play(); mixer.update(0); holder.position.y = y0;
        mixer.stopAllAction(); if (act.idle) { act.idle.reset().play(); mixer.update(0); holder.position.y = fixY(act.idle) ?? 0; } }
    }   // オカリナ(足元の測りの後で足す。骨が全部ある体だけ)
    const swapHips = n => { const a = act[n], h = HB && HB.t && HB.t[n]; if (!a || !h) return; const c = a.getClip(), nc = new THREE.AnimationClip(c.name, c.duration, [...c.tracks.filter(t => !/Hips\.position$/.test(t.name)), new THREE.VectorKeyframeTrack('mixamorigHips.position', h[0], h[1])]);
      const b = mixer.clipAction(nc); b.setLoop(a.loop, a.repetitions); b.clampWhenFinished = a.clampWhenFinished; a.stop(); mixer.uncacheAction(c); act[n] = b; };   // 腰の位置だけ、前もって作ったデータにする
    const fixInit = n => { if (HB) swapHips(n); else { live = true; measureFix(n); if (glbMeasured[id]) glbMeasured[id].live = true; } };
    let cur = null; for (const n of Object.keys(act)) if (n !== 'carryUp') fixInit(n);
    let actL = Object.values(act);   // 切りかえ中にまざっている動きを見るための一覧(動きを足したら入れなおす)   // 全部の動きの置き場所(表の数字を入れるだけ)
    const baseY = pre ? 0 : (fixY(act.idle) ?? 0);
    // 顔(目)の高さ(背に対する割合): 住人がこの体の顔を見るときに使う。表にあればそれ、なければ(表を作るとき)ここで1回だけ測る
    //   立ち姿で、頭(Head)についている点の高さの範囲のまん中
    let eyeN = pre && pre.eye; if (!eyeN) { try { mixer.stopAllAction(); if (act.idle) { act.idle.reset().play(); mixer.update(0); } holder.position.set(baseX, baseY, baseZ); holder.updateMatrixWorld(true); let lo = Infinity, hi = -Infinity; const v = new THREE.Vector3();
      holder.traverse(o => { if (!o.isSkinnedMesh) return; o.skeleton.update(); const hb = new Set(o.skeleton.bones.map((b, i) => (/Head$/.test(b.name) ? i : -1)).filter(i => i >= 0)), P = o.geometry.attributes.position, SI = o.geometry.attributes.skinIndex, SW = o.geometry.attributes.skinWeight;
        for (let i = 0; i < P.count; i++) { let h = 0; for (let c = 0; c < 4; c++) if (hb.has(SI.getComponent(i, c))) h += SW.getComponent(i, c); if (h < 0.5) continue; v.fromBufferAttribute(P, i); o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld); if (v.y < lo) lo = v.y; if (v.y > hi) hi = v.y; } });
      eyeN = Math.round(((lo + hi) / 2) * 1e3) / 1e3; } catch (e) { eyeN = 0.75; } }
    // 頭の骨から目までの高さ(背に対する割合): 住人が相手を見るとき、首の付け根ではなく目から見る向きにする
    let eyeUp = pre && pre.eu; if (eyeUp == null) { const hb = model.getObjectByName('mixamorigHead') || model.getObjectByName('mixamorig:Head'); holder.updateMatrixWorld(true); eyeUp = hb ? Math.round((eyeN - new THREE.Vector3().setFromMatrixPosition(hb.matrixWorld).y) * 1e3) / 1e3 : 0; }
    ch.eyeN = eyeN; ch.eyeUp = eyeUp;   // 腰のデータがない体(表を作るとき・表が古いとき)だけ、立ち姿の値
    mixer.stopAllAction(); if (act.idle) { act.idle.reset().play(); mixer.update(0); } holder.position.set(baseX, baseY, baseZ);
    const wrap = new THREE.Group(); wrap.add(holder); wrap.scale.setScalar(height);
    // 座った動きの腰の高さ(背に対する割合)。座面に合わせるときの基準
    let sitHipN = 0; const sitHipOf = () => { mixer.stopAllAction(); act.sit.reset().play(); act.sit.time = act.sit.getClip().duration * 0.5; mixer.update(0); holder.position.y = 0; wrap.updateMatrixWorld(true); const hb = model.getObjectByName('mixamorigHips') || model.getObjectByName('mixamorig:Hips'); const y = new THREE.Vector3().setFromMatrixPosition(hb.matrixWorld).y / height; act.sit.stop(); mixer.stopAllAction(); if (act.idle) { act.idle.reset().play(); mixer.update(0); holder.position.y = fixY(act.idle) ?? 0; } return y; };
    // 座ったときの、お尻の下の高さ(sitContN)と、腰の前後左右のずれ(sitDX,sitDZ)を、体ごとに測る(体つきがちがっても、座面にぴったり乗せるため)
    let sitContN = 0, sitDX = 0, sitDZ = 0, sitRad = 0.05;
    if (pre && pre.sit) { ({ hip: sitHipN, cont: sitContN, dx: sitDX, dz: sitDZ, rad: sitRad } = pre.sit); }
    else if (act.sit) measureSeat();
    function measureSeat() {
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
        act.sit.stop(); mixer.stopAllAction(); if (act.idle) { act.idle.reset().play(); mixer.update(0); holder.position.y = fixY(act.idle) ?? 0; }
      } catch (e) { sitContN = sitHipN - 0.1; }
    }
    // チャンクくんに乗る姿勢: お尻の下の高さと、腰の前後左右のずれを測る(乗る面に、お尻をぴったり合わせるため)
    const rideM = pre && pre.ride ? { ...pre.ride } : {};
    if (!pre?.ride) for (const n of ['rideF','rideB']) if (act[n]) measureRide(n);
    function measureRide(k2) { try {
      const a = act[k2], y0 = holder.position.y, px = holder.position.x, pz = holder.position.z;
      mixer.stopAllAction(); a.reset().play(); a.time = 0; mixer.update(0); holder.position.y = 0; wrap.updateMatrixWorld(true);
      const hb = model.getObjectByName('mixamorigHips') || model.getObjectByName('mixamorig:Hips'), hp = new THREE.Vector3().setFromMatrixPosition(hb.matrixWorld).divideScalar(height);
      rideM[k2] = { cont: hp.y - sitRad * 1.25, dx: hp.x - px, dz: hp.z - pz };
      a.stop(); mixer.stopAllAction(); holder.position.y = y0; if (act.idle) { act.idle.reset().play(); mixer.update(0); holder.position.y = fixY(act.idle) ?? 0; }
    } catch (e) { }
    }
    // Install only when the caller still wants the pose. A late response never starts an action.
    function ready(n) {
      if (act[n]) return true;
      if (!rigged || !keys[n]) return false;
      let loaded = true;
      for (const key of files(n)) {
        if (!motionData.has(key)) {
          loaded = false;
          if (!motionRequests.has(key) && !(Date.now() < retryAt.get(key))) prepareMotion(key);
        }
      }
      if (!loaded) return false;
      install(n);
      fixInit(n);
      if (n === 'sit' && !pre?.sit) measureSeat();
      if ((n === 'rideF' || n === 'rideB') && !rideM[n]) measureRide(n);
      if (!HB || (n === 'sit' && !pre?.sit) || (n.startsWith('ride') && !pre?.ride)) {
        if (cur) { cur.play(); mixer.update(0); }
      }
      actL = Object.values(act);
      return true;
    }
    ch.prepareMotion = async n => {
      if (act[n]) return true;
      if (!rigged || !keys[n]) return false;
      return (await Promise.all(files(n).map(prepareMotion))).every(Boolean);
    };
    { const fix = {}; for (const [n, a] of Object.entries(act)) if (fixOf.get(a)) fix[n] = fixOf.get(a); glbMeasured[id] = { live, cv: MEASURE_VER, k, px: baseX, pz: baseZ, fix, eye: eyeN, eu: eyeUp, sit: (pre?.sit || act.sit) ? { hip: sitHipN, cont: sitContN, dx: sitDX, dz: sitDZ, rad: sitRad } : null, ride: rideM, pre: !!pre }; }   // 表を作るとき用・点検用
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
    const poseQ = {}; if (HB && HB.pose) for (const [nm, Q] of Object.entries(HB.pose)) poseQ[nm] = Object.entries(Q).map(([b, q]) => [Bn(b), new THREE.Quaternion(...q)]).filter(([b]) => b);   // ひざをつく・ピアノの姿勢(骨ごとの向き)
    // 猫を撫でるときだけ、体ごとに用意した肩・肘・手首の往復を再生する。
    const strokes = HB?.petStroke?.map(row => row.map(q => new THREE.Quaternion(...q)));
    const petArm = [Bn('RightArm'), Bn('RightForeArm'), Bn('RightHand')];
    if (strokes && poseQ.pet) poseQ.pet = poseQ.pet.filter(([bone]) => !petArm.includes(bone));

    // 通常動作 → 姿勢 → 競技 → 視線の順に重ね、次の更新前に逆順で外す。
    // 同じ角度の骨は Mixer が書き直さないため、立ち姿ではなく補正直前の値を保存する。
    const poseBones = [], poseRotations = [];
    let poseCount = 0;
    const saveJoint = bone => {
      if (!bone) return;
      poseBones[poseCount] = bone;
      const q = poseRotations[poseCount] ??= new THREE.Quaternion();
      q.copy(bone.quaternion);
      poseCount++;
    };
    const gazeBones = [chestB, neckB, headB];
    let strokeTime = 0;
    const oA = new THREE.Vector3(), oB = new THREE.Vector3(), oD = new THREE.Vector3(), oQ = new THREE.Quaternion(), oW = new THREE.Quaternion(), oP = new THREE.Quaternion(), oR = new THREE.Quaternion();
    // 静止中は Mixer が同じ回転を書き直さない。構えの補正だけを次の更新前に取り除く。
    let ovBase = null, ovApplied = false;
    const restoreOverlay = () => {
      if (!ovApplied) return;
      for (const [bone, q] of ovBase) bone.quaternion.copy(q);
      ovApplied = false;
      ch.legDrop = 0;
    };
    ch.clearOverlay = () => { ch.ovl = null; restoreOverlay(); };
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
      restoreOverlay();
      const O = ch.ovl; ch.legDrop = 0; if (!O || !(O.k > 0.001)) return;
      if (!ovBase) {
        const bones = [OV.spine, OV.spine1];
        for (const side of [OV.L, OV.R]) for (const [bone] of Object.values(side)) bones.push(bone);
        ovBase = bones.filter(Boolean).map(bone => [bone, new THREE.Quaternion()]);
      }
      for (const [bone, q] of ovBase) q.copy(bone.quaternion);
      ovApplied = true;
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
    const swimMotion = bindSwimMotion(model, nm(spec.url), act);
    bindFace(ch, model, nm(spec.url), urlOf);
    const entry = { id, player, ch }; glbChars.add(entry); ch.glbOff = () => { ch.releaseFace?.(); swimMotion?.dispose(); glbChars.delete(entry); };
    // 点検用: いまの足元の高さ(地面=0 からのずれ)を測れるようにしておく
    // (高さを切りかえる途中ではなく、いまの動きで落ちついたときの高さで測る)
    (window.__glbFeet = window.__glbFeet || {})[id] = () => { if (ch.pose === 'sit' || ch.pose === 'piano' || ch.pose === 'lie' || ch.pose === 'ride' || fadeT > 0 || cur === act.walk || cur === act.run) return { foot: 0, top: 0 }; const y = holder.position.y, ty = fixY(cur); if (ty !== undefined) holder.position.y = ty; ch.root.updateMatrixWorld(true); const b = posedBox(holder, ch.root); holder.position.y = y; return { foot: +b.min.y.toFixed(3), top: +b.max.y.toFixed(3) }; };;
    let lock = 0;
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
      for (const b of gazeBones) if (b && b._mod) { b.quaternion.copy(b._base); b._mod = false; }
      restoreOverlay();
      while (poseCount) {
        const i = --poseCount;
        poseBones[i].quaternion.copy(poseRotations[i]);
      }
      if (ch.pose === 'sit' || ch.pose === 'piano') ready('sit');
      if (ch.pose === 'lie') ready(ch.lieKind === 'goro' ? 'lay' : 'sleep');
      if (ch.pose === 'ride') ready(ch.rideKind === 'back' ? 'rideB' : 'rideF');
      if (ch.pose === 'carry') ready('throwin');
      const sitK = !!act.sit && (ch.pose === 'sit' || ch.pose === 'piano'), layK = !!(act.lay || act.sleep) && ch.pose === 'lie', goro = layK && ch.lieKind === 'goro' && !!act.lay, lieClip = goro ? 'lay' : act.sleep ? 'sleep' : 'lay';   // ゴロゴロ=lay(男:横向き寝 女:足パタパタ) ねる=sleep(あおむけ)
      const rideN = ch.pose === 'ride' ? (ch.rideKind === 'back' ? 'rideB' : 'rideF') : null, rideK = !!(rideN && act[rideN] && rideM[rideN]);
      if (rideK) play(rideN, 0.35); else if (sitK) play('sit', 0.4); else if (act.oca && ch.pose === 'harp') play('oca', 0.4);
      else if (layK) play(lieClip, 0.4);
      else if (lock > 0) lock -= dt;
      else { const brake = speed < (ch._sp || 0) - 8 * dt, accel = speed > (ch._sp || 0) + 1e-4; ch._sp = speed;   // 止まりかけ(1秒に8より速く遅くなっている)は、歩きをはさまずに立ち姿へ。立ち姿からは、速くなっているときだけ歩き出す(走り→歩き→立つ→歩き と続けて切りかわって、足がカクッとしないように)
        play(act.run && (cur === act.run ? speed > 3.0 : speed > 4.2) && !brake ? 'run' : speed > 0.05 && !(brake && speed < 2.0) && (cur !== act.idle || accel) ? 'walk' : (ch.dancing && act.dance ? 'dance' : 'idle')); }   // 歩き⇔走りは少し幅をもたせる(行ったり来たりしない)
      if (act.carryUp) { const on = ch.pose === 'carry' && cur !== act.throwin;   // 頭の上にかかえる(上半身だけ重ねる)
        if (on && !ch._carryOn) { ch._carryOn = true; const a = act.carryUp; a.reset(); a.setEffectiveWeight(8); a.play(); a.time = 0.1; a.paused = true; }
        else if (!on && ch._carryOn) { ch._carryOn = false; act.carryUp.stop(); } }
      if (cur === act.run) act.run.timeScale = Math.max(0.7, Math.min(1.4, speed / 5));
      if (cur === act.walk) act.walk.timeScale = Math.max(0.6, Math.min(1.6, speed / 2.2));
      mixer.update(dt);
      swimMotion?.update();
      if (act.lay || act.sleep) wrap.rotation.y = layK ? (lieClip === 'lay' ? (male ? -1 : 1) * Math.PI / 2 : 0) : 0;   // ねる動きは体が横(x)向きなので、キャラの前後(z)に沿うように回す(頭が後ろ側)
      // 座る・寝る・前転の左右・前後は、前もって測った表(コマごと)の数字を入れるだけ(下の「置き場所」)
      // 家の中などの「寝転ぶ」: あおむけに倒す(3Dの体には寝る動きがないので、向きだけ変える)
      const lie = ch.pose === 'lie' && !act.lay && !act.sleep; if (lie !== !!ch._lie) { ch._lie = lie; wrap.rotation.x = lie ? -Math.PI / 2 : 0; wrap.position.set(0, lie ? 0.12 : 0, lie ? ch.height / 2 : 0); }
      const want = (ch.pose === 'sit' && !act.sit) || ch.pose === 'piano' || ch.pose === 'kneel' || ch.pose === 'pet' ? ch.pose : null;
      if (want) poseName = want === 'pet' && !strokes ? 'kneel' : want; poseK += ((want ? 1 : 0) - poseK) * Math.min(1, dt * 9); if (poseK < 0.01 && !want) { poseK = 0; poseName = null; }
      let drop = 0;
      if (poseK > 0 && poseName) {
        const k = poseK;
        const PD = poseQ[poseName];
        if (!PD && (poseName === 'kneel' || !act.sit)) {
          saveJoint(bn.lu); saveJoint(bn.ll); saveJoint(bn.ru); saveJoint(bn.rl);
        }
        if (poseName === 'pet' && strokes) {
          strokeTime = (strokeTime + dt * 24) % strokes.length;
          const frame = strokes[Math.floor(strokeTime)];
          for (let j = 0; j < petArm.length; j++) if (petArm[j]) { saveJoint(petArm[j]); petArm[j].quaternion.slerp(frame[j], k); }
        }
        if (PD) {
          for (const [b, q] of PD) { saveJoint(b); b.quaternion.slerp(q, k); }
          if (poseName === 'pet' && strokes) drop = HB.petDrop * k;
          else if (poseName === 'kneel' || poseName === 'pet') drop = 0.19 * ch.height / 1.7 * k;
        }   // 前もって作った姿勢(腰の位置のデータといっしょに作る)へ向けるだけ
        else if (poseName === 'kneel') { bend(bn.lu, -1.2, 0, 0, k); bend(bn.ll, 1.25, 0, 0, k); bend(bn.ru, 0.2, 0, 0, k); bend(bn.rl, 1.9, 0, 0, k); drop = 0.19 * ch.height / 1.7 * k; }   // ひざが地面につく高さまで
        else { if (!act.sit) { bend(bn.lu, -1.5, 0, 0.06, k); bend(bn.ru, -1.5, 0, -0.06, k); bend(bn.ll, 1.5, 0, 0, k); bend(bn.rl, 1.5, 0, 0, k); const sc = ch.height / 1.7, u = ch.seatH != null ? (ch.seatH - 0.387 * sc) / 1.8 : 0; drop = (0.035 * ch.height - u) * k; }   // seatH=座面の高さ(m): 腰が座面の少し上にくるように下げる量を決める(測定: 腰=0.452×背/1.7+1.8×u)
   // この体は腰がもともと低い(背の0.27倍)ので、いすの高さまで少しだけ下げる
          if (poseName === 'piano' && !PD) {   // 腕は「キャラから見た向き」で決める(左右の骨の軸のちがいで、左腕だけおかしな方へ曲がっていたため)
            saveJoint(bn.la); saveJoint(bn.lf); saveJoint(bn.ra); saveJoint(bn.rf);
            ch.root.updateMatrixWorld(true); ch.root.getWorldQuaternion(oR);
            for (const [sd, sx] of [['L', 1], ['R', -1]]) { ovAim(OV[sd].arm[0], OV[sd].arm[1], [0.12 * sx, -0.6, 0.75], k); ovAim(OV[sd].fore[0], OV[sd].fore[1], [-0.18 * sx, -0.22, 1], k); }
          } }
        ch.root.updateMatrixWorld(true);
      }
      if (ch.ovl) ch._ovlApply(); else ch.legDrop = 0;
      if (fadeT > 0) fadeT -= dt;
      // 置き場所: 足元・左右・前後は腰のデータに入っているので、体は原点のまま(座る=座面の高さ、乗る=乗る物の高さ、だけを当てる)
      let ty = -drop + baseY; if (sitK) ty = (ch.seatH != null ? ch.seatH : 0.45) / ch.height - sitContN;   // お尻の下を、座面に合わせる
      if (rideK) ty = (ch.rideY || 0) / ch.height - rideM[rideN].cont;
      holder.position.y += (ty - holder.position.y) * ((rideK && ch.rideSnap) || (!sitK && !rideK && !drop) ? 1 : Math.min(1, dt * 8));   // 座る・乗る・ひざをつくの切りかえだけ、なめらかに   // うかんで上下する間は、乗っている人
      // 顔をこちらへ向ける: ch.lookAt(見る所・世界の座標)があれば、頭から見た「左右」「上下」に、首と頭(上を見るときは胸も少し)を回す
      //   頭の正面と上の向きは、前を向いて立つ待機の姿勢で1回だけ記録したもの(ch._hf・ch._hu)。寝ていても頭を基準にするので、首がねじれない
      { const L = ch.lookAt; ch._lk = (ch._lk || 0) + ((L ? 1 : 0) - (ch._lk || 0)) * Math.min(1, dt * 4);
        if (!(ch._lk > 0.01) && headB && headB._out) for (const b of [chestB, neckB, headB]) if (b) b._out = null;   // 向くのをやめたら、なめらかにする元をすてる
        if (ch._lk > 0.01 && headB && ch._hf) {
          // (もとの姿勢へのもどしは、動きを進める前にすませてある)
          ch.root.updateMatrixWorld(true);
          headB.getWorldQuaternion(lkQ); lkF.copy(ch._hf).applyQuaternion(lkQ); lkU.copy(ch._hu).applyQuaternion(lkQ); lkS.crossVectors(lkU, lkF).normalize();
          if (L) { headB.getWorldPosition(lkV); lkV.addScaledVector(lkU, ch.eyeUp * ch.height); lkD.copy(L).sub(lkV).normalize(); const df = lkD.dot(lkF), du = lkD.dot(lkU), ds = lkD.dot(lkS), T = LOOK[lookKind(ch)];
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
      { const tx = rideK ? -rideM[rideN].dx : baseX, tz = rideK ? -rideM[rideN].dz : baseZ, kk = Math.min(1, dt * 8); holder.position.x += (tx - holder.position.x) * kk; holder.position.z += (tz - holder.position.z) * kk; }   // 乗る物の上だけ、乗る位置へ
    };
    (window.__hipsL = window.__hipsL || []).push({ id, f: () => { ch.root.updateMatrixWorld(true); const hb = model.getObjectByName('mixamorigHips') || model.getObjectByName('mixamorig:Hips'); const w = new THREE.Vector3().setFromMatrixPosition(hb.matrixWorld), r = new THREE.Vector3().setFromMatrixPosition(ch.root.matrixWorld); return [+(w.x - r.x).toFixed(3), +(w.y - r.y).toFixed(3), +(w.z - r.z).toFixed(3), +holder.position.x.toFixed(3), +holder.position.z.toFixed(3), +(-sitDX).toFixed(3), String(ch.pose), +baseX.toFixed(3)]; } });
    // (表を作るときだけ) 腰の位置のデータを作る: 測った置き場所(高さ・左右・前後)を、動きの腰の位置に足して、体を原点に置いたときに同じ姿になるようにする。
    //   形が折れる所だけ残す(ずれ0.5mm以内)。座るは左右・前後だけ(高さは座面で決める)。乗るは入れない(乗る物の位置で決める)
    ch._bake = () => {
      if (HB) return null; const hb = hipsOf(); if (!hb) return null;
      holder.position.set(0, 0, 0); holder.updateMatrixWorld(true);
      const Mh = new THREE.Matrix4().copy(holder.parent ? holder.parent.matrixWorld : new THREE.Matrix4()).invert().multiply(hb.parent.matrixWorld), Lm = new THREE.Matrix3().setFromMatrix4(Mh), Li = Lm.clone().invert();
      const out = { t: {} }, v = new THREE.Vector3(), w = new THREE.Vector3(), R = x => +x.toPrecision(6);
      for (const [n, a] of Object.entries(act)) {
        if (n === 'carryUp' || n === 'rideF' || n === 'rideB') continue; const f = fixOf.get(a); if (!f) continue;
        const c = a.getClip(), tr = c.tracks.find(t => /Hips\.position$/.test(t.name)), dur = c.duration;
        const T = new Set([0, dur]); if (tr) for (const t of tr.times) T.add(Math.min(dur, t)); for (const q of ['y', 'x', 'z']) if (Array.isArray(f[q])) for (let i = 0; i < f[q].length; i += 2) T.add(Math.min(dur, f[q][i]));
        const ts = [...T].sort((p, q) => p - q), P = [], H = [];   // P: 腰の位置(体の中)、H: 体の外から見た位置(間引きの目安)
        const interp = tr ? tr.createInterpolant() : null;
        for (const t of ts) {
          if (interp) v.fromArray(interp.evaluate(t)); else v.copy(hipsBindP || hb.position);
          const fk = { time: n === 'walk' || n === 'run' ? 0 : t };   // 歩き・走りは、元の動きの上下をそのまま使う(足元は最初の姿勢で1回だけ合わせる。コマごとに測った足の高さを入れるとギザギザになる)
          w.set(at(f.x, fk) - 0, n === 'sit' ? 0 : at(f.y, fk), at(f.z, fk)).applyMatrix3(Li); v.add(w);
          P.push(v.clone()); H.push(v.clone().applyMatrix3(Lm));
        }
        const keep = new Set([0, ts.length - 1]), cut = (i0, i1) => { let wI = -1, e = 0.0005; for (let i = i0 + 1; i < i1; i++) { const u = (ts[i] - ts[i0]) / ((ts[i1] - ts[i0]) || 1), d = H[i].distanceTo(H[i0].clone().lerp(H[i1], u)); if (d > e) { e = d; wI = i; } } if (wI >= 0) { keep.add(wI); cut(i0, wI); cut(wI, i1); } };
        cut(0, ts.length - 1); const K = [...keep].sort((p, q) => p - q);
        out.t[n] = [K.map(i => R(ts[i])), K.flatMap(i => P[i].toArray().map(R))];
      }
      if (act.sleep) { const sl = {}; for (const t of act.sleep.getClip().tracks) if (/\.quaternion$/.test(t.name)) sl[t.name.slice(0, -11)] = Array.from(t.values.slice(0, 4)).map(R); out.sleep = sl; }
      if (ch._hf) { out.hf = ch._hf.toArray().map(R); out.hu = ch._hu.toArray().map(R); }
      // ひざをつく(脚4本)・ピアノ(座った姿勢で両腕を鍵盤へ)の、骨ごとの向き
      out.pose = {}; const nmOf = b => b.name.replace(':', '').replace(/^mixamorig/, '');
      { const Q = {}; for (const [b, x] of [[bn.lu, -1.2], [bn.ll, 1.25], [bn.ru, 0.2], [bn.rl, 1.9]]) { if (!b) continue; bend(b, x, 0, 0, 1); Q[nmOf(b)] = b.quaternion.toArray().map(R); b.quaternion.copy(rest.get(b)); } out.pose.kneel = Q;
        if (petSource?.petStroke) {
          out.pose.pet = petSource.pose.pet; out.petStroke = petSource.petStroke; out.petDrop = petSource.petDrop;
        }
      }
      if (act.sit) { mixer.stopAllAction(); act.sit.reset().play(); act.sit.time = act.sit.getClip().duration * 0.5; mixer.update(0); ch.root.updateMatrixWorld(true); ch.root.getWorldQuaternion(oR); const Q = {};
        for (const [sd, sx] of [['L', 1], ['R', -1]]) { ovAim(OV[sd].arm[0], OV[sd].arm[1], [0.12 * sx, -0.6, 0.75], 1); ovAim(OV[sd].fore[0], OV[sd].fore[1], [-0.18 * sx, -0.22, 1], 1); for (const b of [OV[sd].arm[0], OV[sd].fore[0]]) if (b) Q[nmOf(b)] = b.quaternion.toArray().map(R); }
        out.pose.piano = Q; act.sit.stop(); mixer.stopAllAction(); if (act.idle) { act.idle.reset().play(); mixer.update(0); } }
      holder.position.set(baseX, baseY, baseZ); return out;
    };
    ch.wave = () => { if (act.wave) { play('wave', 0.2); lock = 3.2; } };
    ch._dbg = () => ({ cur: cur && cur.getClip().name, t: cur && +cur.time.toFixed(3), ts: cur && cur.timeScale, w: cur && +cur.getEffectiveWeight().toFixed(2), lock: +lock.toFixed(2), hy: +holder.position.y.toFixed(4), hb: !!HB, prev: prev && prev.getClip().name, fade: +fadeT.toFixed(2) });   // テスト用
    // ぜんぶの動き(主人公): 足元は立ち姿と同じ決まった値(腰の上下は動きのデータどおり)。その場では測らない
    // 訪問中だけ。立ち姿の足・腰は既存のトラックをそのまま使う。
    ch.visitClips = clips => {
      if (!act.idle) return;
      const installed = [];
      for (const [key, {dur, tracks}] of Object.entries(clips)) {
        const base = act.idle.getClip().tracks.filter(t => !tracks[t.name.split('.')[0]]);
        const upper = Object.entries(tracks).map(([b, q]) => new THREE.QuaternionKeyframeTrack(b + '.quaternion', q.t, q.v));
        const clip = new THREE.AnimationClip('visit:' + key, dur, [...base, ...upper]);
        act['visit:' + key] = mixer.clipAction(clip); installed.push(clip);
      }
      return () => {
        lock = 0; play('idle', 0); prev = null;
        for (const clip of installed) { act[clip.name].stop(); mixer.uncacheClip(clip); delete act[clip.name]; }
      };
    };
    ch.addMotions = D => { if (!D || !D.hips || !D.hips[mf]) return 0; let n = 0; for (const key of Object.keys(D.rot)) { const k = 'm:' + key; if (act[k]) { n++; continue; } const c = dataClip(D, key, mf, bset); if (!c) continue; act[k] = mixer.clipAction(c); fixInit(k); actL = Object.values(act); n++; } return n; };
    ch.playMotion = (key, loop = true) => { const k = 'm:' + key, a = act[k]; if (!a) return false; a.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, Infinity); a.clampWhenFinished = !loop; if (cur === a) cur = null; play(k, 0.2); lock = 1e9; return true; };
    ch.stopMotion = () => { lock = 0; };
    ch.roll = (dur = 0.9, elapsed = 0) => {
      if (elapsed >= dur || !ready('roll')) return false;
      const a = act.roll;
      if (cur === a) cur = null;
      play('roll', 0.06);
      a.timeScale = (a.getClip().duration || 1.8) / dur;
      a.time = elapsed * a.timeScale;
      lock = dur - elapsed;
      return true;
    };   // よける: 前転を dur 秒で
    ch.bow = () => { if (act.bow) { play('bow', 0.2); lock = 2.2; } };
    // ボウリング: hold=投球の動きを from 秒めから流して、さいごの姿勢で止める / free=止めた姿勢から、ゆっくり元にもどる
    ch.hand = () => model.getObjectByName('mixamorigRightHand');
    ch.throwGo = (from = 0.2) => { if (!ready('throwin')) return false; const a = act.throwin; if (!a) return false; if (ch.pose === 'carry') ch.pose = null; if (cur === a) cur = null; play('throwin', 0.05); a.time = from; a.paused = false; lock = from > 0.1 ? 0.8 : a.getClip().duration; return true; };   // かかえた物を投げる(from=0 で最初からまるごと)   // かかえた物を投げる
    ch.hold = (name, from = 0, fade = 0.15) => { if (name === 'bowl' && !ready(name)) return false; const a = act[name]; if (!a) return false; if (cur === a) { cur = null; } play(name, fade); a.time = from; a.paused = false; lock = 1e9; return true; };
    ch.free = (fade = 0.5) => { lock = 0; if (act.idle) { cur === act.idle ? 0 : play('idle', fade); } };
    void base;
  }).catch(e => { ch.glbFailed = true; old.forEach(o => { o.visible = true; }); console.warn('GLB読み込み失敗(コード製キャラのまま):', spec.url, e); });
  return ch;
}

// 骨を動かしたあとの形の箱(base を基準の座標で)。base を省くと holder の親の座標
// 寝る・ゴロゴロを測るときだけ(表を作るとき): 頭(Head)に半分より多くついている点(頭・髪)を除いた、体の表面のいちばん低い所
//   頭の大きいキャラは、頭のうしろが地面につくと体が宙にうくので、背中・おしり・足を地面にのせる(頭は少し地面にしずむ)
function bodyMinY(holder) {
  holder.updateMatrixWorld(true);
  const inv = holder.parent ? new THREE.Matrix4().copy(holder.parent.matrixWorld).invert() : new THREE.Matrix4(), v = new THREE.Vector3(); let m = Infinity;
  holder.traverse(o => {
    if (!o.isSkinnedMesh || !o.visible) return; o.skeleton.update();
    const hi = new Set(o.skeleton.bones.map((b, i) => (/Head/.test(b.name) ? i : -1)).filter(i => i >= 0)), P = o.geometry.attributes.position, SI = o.geometry.attributes.skinIndex, SW = o.geometry.attributes.skinWeight;
    for (let i = 0; i < P.count; i++) {
      let h = 0; for (let c = 0; c < 4; c++) if (hi.has(SI.getComponent(i, c))) h += SW.getComponent(i, c);
      if (h > 0.5) continue;
      v.fromBufferAttribute(P, i); o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld).applyMatrix4(inv); if (v.y < m) m = v.y;
    }
  });
  return m;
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
  ch.glbReady = load('models/chunkkun.glb', false).then(gltf => {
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
  window.__glbLoadAll = () => Object.keys(GLB_MODELS).forEach(id => useGlb({ root: new THREE.Group(), update() { } }, id));   // 確認用(tools/check_live.mjs): ふだんと同じ読み方で全員読む
  window.__glbAllMotions = loadAllMotions; window.__glbMeasureAll = want => { window.__glbNoPre = true; const ids = want || Object.keys(GLB_MODELS); /* 浴衣・水着も前もって測る(町では測らない) */ ids.forEach(id => useGlb({ root: new THREE.Group(), update() { } }, id)); return ids; }; }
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
