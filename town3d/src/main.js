import { visits } from './game/visits.js';
// ほしみや町:公開 API は mount(要素, 設定) → { unmount, ... } だけ
import { receipt } from './ui/pay.js';
import * as THREE from 'three';
import { createBus, createStorage, createWallet, angleLerp, clamp } from './core/core.js';
import { weather } from './game/weather.js';
import { social, PREFS, memory, DATE_FIRST, UNLOCKS, LV, LV_NAME, NPC_NAME } from './game/social.js';
import { RPG_CSS } from './ui/social_ui.js';
import { finds, setAreaName, setSpotValid, loadHuntFile, TREASURES } from './game/finds.js';
import { createSocialUI } from './ui/social_ui.js';
import { createAppHost } from './core/apps.js';
import { createLocalNet, createWsNet } from './core/net.js';
import { createAudio } from './core/audio.js';
import { createAI, buildSystem, PROVIDERS } from './core/ai.js';
import { openAiSetup, openChat } from './ui/aiui.js';
import { openSoraNote } from './ui/sora.js';
const pianoLiveURL = new URL('piano/index.html?town=1', document.currentScript?.src || document.baseURI).href;
import { openPianoMenu, playSong, runTapGame } from './ui/piano.js';
import { SONGS } from './world/songs.js';
import { furn, prepareFurniture } from './game/furniture.js';
import { openOgiri } from './ui/ogiri.js';
import { createEnv } from './world/env.js';
import { buildCity } from './world/city.js';
import { planTownStart, sceneryReady, setTreeSeason, showroomUrl } from './world/bldglb.js';
import { setWorld, ghToken } from './world/edits.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { microphone } from './world/live-mic.js';
import score from './world/encore.json';
import stand from './world/stand_pose.json';
import { setTake, loadEncore, plazaDance } from './world/encore.js';
import * as studioThree from './world/studio-three.js';
import { createPlacer } from './ui/placer.js';
import { buildAmbient } from './world/ambient.js';
import { rollPose, rollReset, makeCharacter, LOOKS, LOOK_IDS, setCharOutline } from './world/character.js';
import { pm } from './world/premeas.js';
import { prepareMotion, useGlb, glbStat, glbPreload, glbWarm, setGlbConc, setGlbSize, SIZE_NOW , urlModels } from './world/glbchar.js';
// プレイヤーの背(3Dモデル)。確認用: URL に ?playersize=1.8 で変えられる
const PLAYER_H = (() => { try { return parseFloat(new URLSearchParams(location.search).get('playersize')) || 1.6; } catch (e) { return 1.6; } })();
import { setBuildingOutline, eachFoliage, eachTex } from './world/kit.js';
import { createSeasons, SEASONS, seasonOf } from './world/seasons.js';
import { createSnowballs } from './world/snowballs.js';
import { createRecords } from './game/records.js';
import { createBusCar } from './world/bus.js';
import { createPlaces, GOLF_LIST, studioStage } from './world/places.js';
import { setPortraitAlias } from './ui/portraits.js';
import { createResidents, period, findPath, nearestNode, outingOf } from './game/npc.js';
import { createInput } from './game/input.js';
import { createHud, CSS } from './ui/hud.js';
import { APPS } from './apps/registry.js';
import { openFinder } from './ui/finder.js';
import { openNotes } from './ui/notes.js';
import { setEasy } from './apps/gamebox/en_data.js';
import { createEncounter, ENC } from './game/encounter.js';
import { VOICE } from './game/voice.js';
import { bindFace } from './world/face.js';
import { createDialogueVoice } from './game/faceSpeech.js';
import { createCutscene } from './game/cutscene.js';
import { models } from './game/model_rooms.js';
import { spec as fishSpec, growNeed as fishGrowNeed } from './game/specimen.js';
import { INTRO_AT } from './game/intro-at.js';
const STORY_USES = { hana: [['stream', { passage: 'umb1' }]] };   // 物語の中で開くゲーム(はじめに先に読むもの)。町の中のアプリはもう読みこみ済み
const STORY_ROOMS = { mii: ['cafe'], maru: ['library'], hikari_dressing: ['dressing'] };   // 物語で使う部屋(はじめに作っておく)
const STORIES = {
  intro1: () => import('./game/stories/intro.js').then(m => m.introStory1),
  intro2: () => import('./game/stories/intro.js').then(m => m.introStory2),
  intro3: () => import('./game/stories/intro.js').then(m => m.introStory3),
  chunkkun: () => import('./game/stories/chunkkun.js').then(m => m.chunkkunStory),
  yuzu: () => import('./game/stories/yuzu.js').then(m => m.yuzuStory),
  shiori: () => import('./game/stories/shiori.js').then(m => m.shioriStory),
  gon: () => import('./game/stories/gon.js').then(m => m.gonStory),
  choco: () => import('./game/stories/choco.js').then(m => m.chocoStory),
  mii: () => import('./game/stories/mii.js').then(m => m.miiStory),
  suna: () => import('./game/stories/suna.js').then(m => m.sunaStory),
  koharu: () => import('./game/stories/koharu.js').then(m => m.koharuStory),
  baron: () => import('./game/stories/baron.js').then(m => m.baronStory),
  tetsu: () => import('./game/stories/tetsu.js').then(m => m.tetsuStory),
  luna: () => import('./game/stories/luna.js').then(m => m.lunaStory),
  hana: () => import('./game/stories/hana.js').then(m => m.hanaStory),
  maru: () => import('./game/stories/maru.js').then(m => m.maruStory),
  hikari: () => import('./game/stories/hikari.js').then(m => m.hikariStory),
  hikari_dressing: () => import('./game/stories/hikari_dressing.js').then(m => m.hikariDressing)
};   // 物語の芝居(3D)。id → 台本
import { createStage } from './game/encounter3d.js';
import { createInteriors } from './world/interiors.js';
import { createSparkles } from './world/sparkle.js';
import { snapCanvas, shotCard, flash, photos } from './game/photos.js';
import { FW_TYPES, FW_SHOWS, FW_CENTER } from './world/fw-info.js';
import { createSchedule, EVENT_KINDS } from './world/events.js';

let styleRefs = 0;
const VERSION = '0.1.0';

export function mount(container, opt = {}) {
  const bus = createBus();
  const storage = opt.storage || createStorage(opt.storagePrefix || 'town:');
  const settings = Object.assign({ catCoat: 'black', charTex: 'auto', bldg: 'old', bldgTex: '2k', quality: matchMedia('(pointer:coarse)').matches ? 'mid' : 'high', timeSpeed: 1, dlgFont: 19, replyLen: 'normal', adult: 0, birth: '', en: 1, enShort: 0, enLevel: 'easy', tips: 1, enc: 'mid', look: 'mio', name: '', bgm: 0.5, sfx: 0.7 }, storage.get('settings') || {});
  document.documentElement.style.setProperty('--tw-dfs', (settings.dlgFont || 19) + 'px');   // おしゃべりの文字の大きさ
  const save = () => storage.set('settings', settings);
  const wallet = opt.wallet || createWallet(storage, bus);   // 組み込み先から共通の財布を渡せる(2Dと3Dで同じコイン)
  const ai = createAI(storage);
  const PERIOD = { morning: '朝', day: '昼', evening: '夕方', night: '夜' };
  const audio = createAudio(); audio.set({ bgm: settings.bgm, sfx: settings.sfx });
  const offs = [];
  if (!opt.openAdmin) { SIZE_NOW.npc = 2.0; SIZE_NOW.player = 1.7; SIZE_NOW.mascot = 1.0; }   // 大きさを変えられるのは運営だけ(一般は 住人2.0・自分1.7 で固定)
  const on = (t, e, f, o) => { t.addEventListener(e, f, o); offs.push(() => t.removeEventListener(e, f, o)); };

  // ---- DOM ----
  if (styleRefs++ === 0) { const s = document.createElement('style'); s.dataset.town = ''; s.textContent = CSS; document.head.appendChild(s); }
  const root = document.createElement('div'); root.className = 'tw-root'; container.appendChild(root);
  const renderer = new THREE.WebGLRenderer({ stencil: true, antialias: settings.quality === 'high', powerPreference: 'high-performance' });
  renderer.domElement.className = 'tw-canvas';
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = settings.quality !== 'low';
  renderer.shadowMap.type = THREE.PCFShadowMap;
  root.appendChild(renderer.domElement);
  const applyQuality = () => {
    const lite = !!settings.lite;   // 低負荷モード:解像度・影・光のにじみ・ふちどり・噴水・月をかるくする
    renderer.setPixelRatio(Math.min(devicePixelRatio, lite ? 0.75 : settings.quality === 'high' ? 2 : settings.quality === 'mid' ? 1.25 : 1));
    renderer.shadowMap.enabled = lite || settings.quality !== 'low';
    env.setShadows(lite || settings.quality !== 'low', lite ? 512 : settings.quality === 'high' ? 2048 : 1024);
    setFx(settings.quality === 'high' && !lite); resize?.();
    setCharOutline(!lite); setBuildingOutline(!lite); city.setLite(lite); env.setLite(lite); hud.setLite(lite);
    scene.traverse(o => { if (o.material) o.material.needsUpdate = true; });
  };

  // ---- 世界 ----
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.2, 600);

  // 仕上げの光(ブルーム)。「きれい」画質のときだけ。夜の窓・街灯・ネオンがやわらかくにじむ
  let fx = null;
  const setFx = on => {
    if (on && !fx) {
      try {
        const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, stencilBuffer: true });
        const composer = new EffectComposer(renderer, rt);
        composer.addPass(new RenderPass(scene, camera));
        const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.3, 0.6, 1.5);
        composer.addPass(bloom); composer.addPass(new OutputPass());
        fx = { composer, bloom };
      } catch (e) { fx = null; }
    } else if (!on && fx) { fx.composer.dispose(); fx = null; }
  };
  const env = createEnv(scene, { shadows: settings.quality !== 'low' });
  let fwBoomT = 0;
  let fw, eventVersion = 0;
  async function fireworks() {
    const {createFireworks} = await import('./world/fireworks.js');
    if (!disposed) return fw ??= createFireworks(scene, { onBoom: (t, sc) => { if (t === 'dai') { audio.play('bigboom'); return; } if (t === 'mini') { if (Math.random() < 0.3) audio.play('boom', sc); return; } audio.play('boom', sc); } });
  }
  env.hour = opt.hour ?? storage.get('hour') ?? 10;
  env.speed = settings.timeSpeed / 60;
  let curWx = weather.now(); env.setAmbient(curWx, true);   // ふだんの天気(3時間ごと。町と釣りで共通)
  const _d = new Date(), _md = (_d.getMonth() + 1) * 100 + _d.getDate();
  const blossom = opt.blossom ?? (_md >= 325 && _md <= 420);   // 桜は春(3/25〜4/20)だけ
  const last = storage.get('pos');
  const bootAt = performance.now(), timings = {};
  const stamp = name => { timings[name] = Math.round(performance.now() - bootAt); };
  const radius = Math.max(36, settings.camVer === 2 ? Number(settings.camView?.dist) || 0 : 0);
  const startPlan = planTownStart(scene, last?.[0] ?? 0, last?.[1] ?? 13, radius);
  let beginBackground;
  startPlan.background = new Promise(resolve => { beginBackground = resolve; });
  setGlbConc(4);
  glbPreload([settings.look === 'ren' || settings.look === 'sora' ? 'self:ren' : 'self:mio', 'sora', 'hana']);
  const city = buildCity(scene, { quality: settings.quality, blossom, newBldg: settings.bldg === 'new', treeStyle: settings.treeStyle || 'B' });
  setWorld({ colliders: city.colliders, interact: city.interact });   // 配置モードで動かした物に、当たり判定などをついて行かせる
  const placer = createPlacer({ root, canvas: renderer.domElement, camera, scene, colliders: city.colliders, env, groundMats: city.groundMats, toast: m => hud.toast(m), enabled: settings.bldg === 'new' ,
    // 配置モードの「町の外」: 上空から見下ろす視点(歩ける所の外の物も選んで動かせる)。▲▼◀▶で見る場所を動かす
    far: {
      on: () => { placerFar = { x: me.x, z: me.z, dist: cam.dist, pitch: cam.pitch, fog: scene.fog && scene.fog.far }; cam.dist = 120; cam.pitch = 0.75; if (scene.fog) scene.fog.far = 900; },   // 遠くまで見えるように、霧を遠くへ
      off: () => { if (!placerFar) return; cam.dist = placerFar.dist; cam.pitch = placerFar.pitch; if (scene.fog && placerFar.fog) scene.fog.far = placerFar.fog; placerFar = null; },
      pan: (rx, fz) => { if (!placerFar) return; const y = cam.yaw, k = Math.max(6, cam.dist * 0.18); placerFar.x += (Math.cos(y) * rx - Math.sin(y) * fz) * k; placerFar.z += (-Math.sin(y) * rx - Math.cos(y) * fz) * k; },
      zoom: f => { cam.dist = clamp(cam.dist * f, 6, 260); },
      to: (x, z) => { if (placerFar) { placerFar.x = x; placerFar.z = z; } },
    } });
  let placerFar = null;
  setSpotValid((x, z) => { const c = townCollide(x, z, 1.0); return Math.hypot(c[0] - x, c[1] - z) < 0.01; });   // ひろいものは、池・噴水・建物・柵の中や、近づけない所に置かない
  setAreaName((x, z) => city.areaName(x, z)); loadHuntFile();   // 調べる:場所の名前・運営の宝探し(apps/hunt.json)
  const ambient = buildAmbient(scene, city, { quality: settings.quality, blossom, catCoat: settings.catCoat });
  let blossomOn = blossom, testDate = new Date();
  const setBlossom = on => { blossomOn = on; city.setBlossom(on); ambient.setBlossom(on); seasons.petals(on); };
  const seasons = createSeasons(scene, { eachFoliage, eachTex, trees: city.trees, groundMats: city.groundMats, colliders: city.colliders, storage, onSeason: setTreeSeason });
  const curSeason = () => settings.season && settings.season !== 'auto' ? settings.season : seasonOf();
  const applySeason = () => { const s = curSeason(); seasons.set(s); setBlossom(opt.blossom ?? s === 'spring'); };
  const applyDate = d => { testDate = d; env.setMoonDate(d); const md = (d.getMonth() + 1) * 100 + d.getDate(); setBlossom(opt.blossom ?? (md >= 325 && md <= 420)); };
  applySeason();
  let sportHid = null;
  const SPA = () => sport.active || volley.active;   // ゴルフ・フリスビー・ビーチバレーのどれかの最中
  const records = createRecords(storage);
  const residents = createResidents(scene, city.graph, () => env.hour, (x, z, r) => townCollide(x, z, r), startPlan);
  // ヒカリ(男の格好)のバス停: 記録 { met: 初めて話した日, movie: ムービーを見た日, gone: その日バスで出かけた日 }(現実の日付)
  const hbKey = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  const hbDay = d => { let h = 11; for (const c of 'hb' + hbKey(d)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 8 === 0; };   // 男の格好で町の外へ出かける日(8日に1日くらい。日付で決まる)
  let hb = storage.get('hikariBus') || {};
  const hbSave = () => storage.set('hikariBus', hb);
  const hbAway = () => { const t = hbKey(testDate); return hb.movie === t || (!!hb.movie && hb.movie !== t && hbDay(testDate)); };   // この日は、町のヒカリは出かけている
  const outingNow = () => { const o = outingOf(testDate); if (hbAway()) o.add('hikari'); return o; };
  residents.outing = outingNow();   // お出かけの日(ルナ・ヒカリ)
  // 町の雪玉(冬だけ)
  const NPC_SNOW = { mii: ['ひゃっ、つめたい〜! もう、やりましたね〜', 1], baron: ['ぬおっ! わが輩に雪玉とは、いい度胸だ!', 2], gon: ['つめてっ! やったな〜!', 3], koharu: ['きゃっ! ふふ、元気ですね', 1], shiori: ['……つめたい。……おかえし、しましょうか', 2], suna: ['おやおや、冷たいねえ', 2], maru: ['うわっ! まいったな〜!', 2], yuzu: ['ひゃっ! び、びっくりしたです', 1], chunkkun: ['ふわっ!? 雪だ〜!', 1] };
  const snow = createSnowballs(scene, {
    camera, meshes: city.meshes, residents,
    getHand: () => snow.making ? new THREE.Vector3(me.x + Math.sin(me.ry) * 0.5, 0.2, me.z + Math.cos(me.ry) * 0.5) : new THREE.Vector3(me.x + Math.sin(me.ry) * 0.38 + Math.cos(me.ry) * 0.22, 1.05, me.z + Math.cos(me.ry) * 0.38 - Math.sin(me.ry) * 0.22),
    onNpcHit(r) {
      const [line, lv] = NPC_SNOW[r.def.id] || ['わっ! つめたい!', 2];
      audio.play('wave'); hud.say('npc:' + r.def.id, line, 3);
      if (battle.active) return;
      setTimeout(() => { if (!started || hud.busy || appHost.current || battle.active) return; hud.dialog({ name: r.def.name, role: r.def.role, text: `${line} 雪合戦で勝負する?`, choices: [{ label: '⛄ ここで勝負!(2対2)', fn: () => battle.start(r, lv) }, { label: 'やめておく', fn: () => { } }] }); }, 1100);
    },
  });

  // ---- 自分 ----
  const me = { id: storage.get('pid') || 'p' + Math.random().toString(36).slice(2, 10), x: 0, z: 13, ry: Math.PI, speed: 0, ch: null };
  let sport = null;   // 季節のスポーツ(ゴルフ・フリスビー)
  // 3Dの雪合戦(町のその場で 2×2)
  let preparingGame = false;
  async function startGame(load, setup, args) {
    if (preparingGame || disposed) return;
    preparingGame = true;
    const bar = opt.loadingScreen?.('ゲームを準備中…');
    try {
      const [mod, lobby] = await Promise.all([load(), import('./ui/lobby.js')]);
      if (!disposed) return setup(mod, lobby).start(...args);
    } catch (e) {
      console.warn(e);
      if (!disposed) hud.toast('読み込めなかったよ。もう一度試してね');
    } finally { preparingGame = false; bar?.close(); }
  }
  let battle = { active:false, update(){}, start:(...args)=>startGame(async () => {
    const [mod] = await Promise.all([import('./world/snowbattle.js'), prepareMotion('roll'), prepareMotion('throwin')]);
    return mod;
  }, setupBattle, args) };
  function setupBattle({createSnowBattle}, {openLobby}) {
    battle = createSnowBattle({
      faceCam: (x, z, ry) => { cam.yaw = ry + Math.PI; cam.x = x; cam.z = z; cam.pitch = 0.3; cam.dist = 7; },   // ほぼ真うしろから(雪合戦中は高さ固定)
      scene, camera, root, me, residents, meshes: city.meshes, collide: (x, z) => collide(x, z), audio, snowFx: (p, n, s) => snow.fx(p, n, s),
      onEnd({ win, quit, opp }) {
        actSport(null);
        if (quit) { if (!goHome()) hud.toast('雪合戦をやめた'); return; }
        setTimeout(() => hud.dialog({ name: opp?.def.name || '雪合戦', text: win ? 'まいった〜! 強いね。' : 'へへっ、こっちの勝ち! また勝負しよう', choices: [{ label: 'もう一回!', fn: () => opp && battle.start(opp, 2) }, { label: backHome ? '🏠 家にもどる' : 'おわる', fn: () => goHome() }] }), 300);
      },
    });
    { const b0 = battle.start; battle.start = (...a) => { actSport('雪合戦'); return b0(...a); }; }
    { const b1 = battle.start; battle.start = (opp, lv = 2, home = false, slots = null, preset = null) => {   // 雪合戦の準備画面(4人まで。1対1・2対2・ばらばら戦・CPUと組む…を自由に)
        if (slots) return b1(opp, lv, home, slots);
        const near = residents.list.filter(r => r !== opp && r.ch && r.ch.rig && !r.hidden && !r.battle).sort((a, b) => Math.hypot(a.ch.root.position.x - me.x, a.ch.root.position.z - me.z) - Math.hypot(b.ch.root.position.x - me.x, b.ch.root.position.z - me.z));
        const LVN = ['easy', 'easy', 'normal', 'hard'][lv] || 'normal', cpus = residents.list.filter(r => r.ch && r.ch.rig && !r.battle).map(r => ({ id: r.def.id, name: r.def.name }));
        const init = [{ kind: 'me', team: 1 }, near[0] ? { kind: 'cpu', who: near[0].def.id, team: 1 } : { kind: 'none' }, { kind: 'cpu', who: opp.def.id, team: 0, level: LVN }, near[1] ? { kind: 'cpu', who: near[1].def.id, team: 0, level: lv > 1 ? 'normal' : 'easy' } : { kind: 'none' }];
        openLobby({ root, title: '⛄ 雪合戦', sub: `${opp.def.name}と雪合戦! 組み合わせは自由に変えられるよ(4人まで)`, cpus, ffa: true, slots: preset || init,
          validate: out => (new Set(out.map((q, k) => q.team == null ? 'x' + k : q.team)).size < 2 ? 'チームが2つ以上になるようにしてね' : null),
          onStart: sl => b1(opp, lv, home, sl) });
      }; }
    return battle;
  }
  sport = { active:false, dbg:()=>null, focus:()=>null, update(){}, start:(...args)=>startGame(()=>import('./world/sport.js'), setupSport, args) };
  function setupSport({createSport}, {openLobby}) {
    sport = createSport({
      scene, camera, root, me, city, collide: (x, z, r) => collide(x, z, r), audio, wallet, toast: t => hud.toast(t), records, residents,
      getYaw: () => cam.yaw, setYaw: y => { cam.yaw = y; },
      resetView: () => { cam.pitch = CAM_DEF.pitch; cam.dist = CAM_DEF.dist; panOff.x = panOff.z = 0; cam.x = me.x; cam.z = me.z; if (camMode === 'free') camMode = 'follow'; },   // ゴルフ・フリスビーを打つ前に、視点をもとにもどす
      exprPool: () => opt.exprPool?.() || null,
      onGive(x, kind, round) {   // 1ホールごとにもらった表現:その場で勉強ノートと今日のふりかえりに入れる
        opt.onEvent?.('app:event', { name: 'learn', data: { kind: 'expr', en: x.en, ja: x.ja, src: '今日の表現', ex: x.ex, exja: x.exja } });
        opt.onEvent?.('app:event', { name: 'prepareExpr', data: { item: x, round, kind } });
      },
      onExpr(list, practice, kind, round) {   // ホールでもらった表現:勉強ノート・今日のふりかえり・英ラボ(自動登録)へ。開くのは「英ラボで使ってみる」を押したときだけ
        if (list.length) opt.onEvent?.('app:event', { name: 'eigo', data: { round, open: !!practice, label: ({ golf: 'ゴルフ', frisbee: 'フリスビー' })[kind] || 'スポーツ', items: list.map((x, i) => ({ en: x.en, ja: x.ja, ex: x.ex, exja: x.exja, ai: x.ai, play: !!practice && i === 0 })) } });
      },
      onEnd({ kind, quit, total, par, custom }) { actSport(null); if (custom) { const [x, z, ry] = places.clubhouse(); warp(x, z, ry); if (quit) hud.toast('ラウンドをやめた'); return; } if (goHome()) return; if (quit) hud.toast(kind === 'golf' ? 'ゴルフをやめた' : 'フリスビーをやめた'); },
    });
    { const s0 = sport.start; sport.start = (k, o) => { opt.exprPool?.(); markPlay(k); actSport(o && o.course ? 'ゴルフ場' : k === 'golf' ? 'ミニゴルフ' : 'フリスビー'); return s0(k, o); }; }   // 最後に遊んだ日を記録(しばらく遊んでいないものに、さそう)
    { const s1 = sport.start; sport.start = (k, o = {}) => {   // 始める前に準備画面(だれと回るか。CPU=住人・ゴースト=記録)
        if (o.players) return s1(k, o);
        const key = sport.recKeyOf(k, o), sc = n => `${n}`;
        const cpus = residents.list.filter(r => r.ch && r.ch.rig && !r.battle && !r.hidden).map(r => ({ id: r.def.id, name: r.def.name }));
        const ghosts = records.ghosts(key).map(g => ({ id: g.who, name: `${g.name}(${g.score})` }));
        openLobby({ root, title: k === 'golf' ? (o.course ? `⛳ ${o.course.name || 'ゴルフ場'}` : '⛳ きょうのミニゴルフ') : '🥏 きょうのフリスビー', sub: 'いっしょに回る人をえらんでね(4人まで・順番に打つ)', cpus, ghosts, min: 1, ffa: true, slots: o.preset,
          ranking: () => records.list(key).map(r => ({ name: r.name, label: `${r.score}${r.sub != null ? ` (${r.sub >= 0 ? '+' : ''}${r.sub})` : ''}` })),
          options: [{ key: 'skip', label: 'CPU・ゴーストの番を見ない(結果だけ出す)' }],
          onStart: (players, O) => s1(k, { ...o, players, skipOthers: !!(O && O.skip) }) });
      }; }
    return sport;
  }
  // 英語でのおしゃべりだけ「勉強」。日本語のときは何もしない(街でまったりのまま)。最後に話してから2分で終わり
  let chatT = 0;
  bus.on('chat:say', ({ text }) => {
    const en = (String(text).match(/[A-Za-z]/g) || []).length, ja = (String(text).match(/[\u3040-\u30ff\u4e00-\u9fff]/g) || []).length;
    if (en < 4 || en < ja) return;
    opt.onEvent?.('app:event', { name: 'act', data: { layer: 'chat', cat: 'study', label: '英語のおしゃべり' } });
    clearTimeout(chatT); chatT = setTimeout(() => opt.onEvent?.('app:event', { name: 'act', data: { layer: 'chat', cat: null } }), 120000);
  });
  const actSport = (label) => opt.onEvent?.('app:event', { name: 'act', data: { layer: 'sub', cat: label ? 'sport' : null, label } });   // 季節のスポーツの時間を記録(1日の記録)

  storage.set('pid', me.id);
  if (last) { me.x = last[0]; me.z = last[1]; }
  let loadedLook;
  function setLook(id) {
    if (loadedLook === id && me.ch && !me.ch.glbFailed) return;
    loadedLook = id;
    if (me.ch) scene.remove(me.ch.root);
    me.ch = useGlb(makeCharacter(LOOKS[id] || LOOKS.mio), (id === 'ren' ? 'self:ren' : id === 'mio' ? 'self:mio' : 'player:' + (LOOKS[id] ? id : 'mio')), { height: PLAYER_H });
    scene.add(me.ch.root);
  }
  // 自分のキャラは れん(男の子)・みお(女の子)の2人だけ。はな・そらは住人になったので、前に選んでいた人は近いほうへ
  if (!LOOK_IDS.includes(settings.look)) { const was = settings.look, nw = was === 'sora' ? 'ren' : 'mio'; if (!settings.name || settings.name === (LOOKS[was] || {}).name) settings.name = settings.name ? LOOKS[nw].name : settings.name; settings.look = nw; save(); }
  setLook(settings.look);

  const dialogueVoice = createDialogueVoice(residents, opt, msg => hud.toast(msg));
  const hud = createHud(root, bus, dialogueVoice);
  // 町とは別の場所(ゴルフ場・海辺のビーチ)。バス停とアミューズメントセンターから行く
  const places = createPlaces({ scene, hud, wallet, audio, spectator: () => !SPA() && !cut.on && !ride && !seat && !hud.busy && !goTo && !talkingTo ? me : null, warp: (x, z, ry) => warp(x, z, ry), dressing: () => playStory('hikari_dressing') });
  // ビーチバレー(ビーチのコートで。仲間と相手はビーチの住人)
  const busCar = createBusCar(scene), busState = { on: false, tick: null, cam: null, skip: false, hideMe: false };
  { const prevAll = window.__glbLoadAll; window.__glbLoadAll = () => { try { prevAll && prevAll(); } catch (e) { } busCar.load().catch(() => { }); }; }   // 公開前の点検(全モデルを読む)に、バスも入れる
  let volley = { active:false, debug:()=>null, start:(...args)=>startGame(()=>import('./world/volley.js'), setupVolley, [null, ...args]) };
  let volleyMenu = (...args)=>startGame(()=>import('./world/volley.js'), setupVolley, args);
  function setupVolley({createVolley}, {openLobby}) {
    if (places.cur !== 'beach') return {start(){}};
    volley = createVolley({ scene, root, me, camera, places, audio, wallet, hud, onEnd: r => { actSport(null); places.courtBall(true); if (r.quit) hud.toast('ビーチバレーをやめた'); const [x, z] = places.court(); warp(x + 10.5, z - 1, -Math.PI / 2); } });
    volleyMenu = showMenu;
    return { start:(preset, direct)=>direct ? volley.start(direct) : showMenu(preset) };
    function showMenu(preset = null) {
      const all = places.swimmers().filter(p => p.ch.glb !== false);
      const go = (mode, level, to = 5) => { const pool = all.slice().sort(() => Math.random() - 0.5); const mates = mode === 2 ? pool.splice(0, 1) : [], opps = pool.splice(0, mode);
        if (opps.length < mode) { hud.toast('相手がたりないみたい…'); return; }
        places.courtBall(false); actSport('ビーチバレー'); volley.start({ mode, level, mates, opps, court: places.court(), to }); };
      const pts = (mode, level) => hud.dialog({ name: '🏐 ビーチバレー', text: '何点で勝ち?', choices: [5, 3, 7, 11].map(n => ({ label: `${n}点先取`, fn: () => go(mode, level, n) })) });
      const lv = mode => hud.dialog({ name: '🏐 ビーチバレー', text: '相手の強さは?', choices: [{ label: 'やさしい', fn: () => setTimeout(() => pts(mode, 'easy'), 0) }, { label: 'ふつう', fn: () => setTimeout(() => pts(mode, 'normal'), 0) }, { label: 'つよい', fn: () => setTimeout(() => pts(mode, 'hard'), 0) }] });
      hud.dialog({ name: '🏐 ビーチバレー', text: '位置どりはじどう。打つタイミングだけ!\nアタック: 相手コートをタップでねらう → 輪が重なったら、ほかを長押しでジャンプ → 離して打つ(上フリック=フェイント・下フリック=クイック)\nブロック: 打つのに合わせてタップでジャンプ(早めに跳ぶと、トスを押しこむダイレクト!)', choices: [{ label: '▶ 組み合わせをえらぶ', fn: () => setTimeout(lobby, 0) }] });
      if (preset) { try { hud.closeDialog?.(); } catch (e) { } setTimeout(lobby, 0); }
      // 準備画面: 自分のチーム(青)と相手(赤)。1対1か2対2。CPUは浜にいる水着の住人
      function lobby() {
        const cpus = all.map(p => ({ id: p.def.id, name: p.def.name })), pick = all.slice().sort(() => Math.random() - 0.5);
        const init = [{ kind: 'me', team: 1 }, pick[0] ? { kind: 'cpu', who: pick[0].def.id, team: 1 } : { kind: 'none' }, pick[1] ? { kind: 'cpu', who: pick[1].def.id, team: 0 } : { kind: 'none' }, pick[2] ? { kind: 'cpu', who: pick[2].def.id, team: 0 } : { kind: 'none' }];
        const side = (out, mine) => { const myT = out.find(q => q.kind === 'me').team; return out.filter(q => (q.team === myT) === mine); };
        openLobby({ root, title: '🏐 ビーチバレー', sub: '1対1か2対2で遊べるよ', cpus, sideMax: 2, slots: preset || init,
          validate: out => { const myT = out.find(q => q.kind === 'me').team; if (myT == null || out.some(q => q.team == null)) return 'みんなのチームを赤か青にしてね'; const a = side(out, true).length, b = side(out, false).length; return a === b && (a === 1 || a === 2) ? null : '1対1か2対2になるようにしてね'; },
          onStart: out => { const byId = id => all.find(p => p.def.id === id), mates = side(out, true).filter(q => q.kind === 'cpu').map(q => byId(q.who)), oq = side(out, false), opps = oq.map(q => byId(q.who));
            const level = oq.some(q => q.level === 'hard') ? 'hard' : oq.every(q => q.level === 'easy') ? 'easy' : 'normal';
            setTimeout(() => hud.dialog({ name: '🏐 ビーチバレー', text: '何点で勝ち?', choices: [5, 3, 7, 11].map(n => ({ label: `${n}点先取`, fn: () => { places.courtBall(false); actSport('ビーチバレー'); volley.start({ mode: opps.length, level, mates, opps, court: places.court(), to: n }); } })) }), 0); } });
      }
    }
  }
  let placeBack = null;   // 町にもどる所
  const paidOk = () => { try { if (JSON.parse(localStorage.getItem('cs:core:admin')) === true) return true; } catch (e) { } return !!opt.member?.paid?.() || isBirthMonth(); };
  function warp(x, z, ry) { me.x = x; me.z = z; me.ry = ry; cam.x = x; cam.z = z; cam.yaw = ry + Math.PI; goTo = null; approach = null; lookAtR = null; me.speed = 0; }
  let placeBusy = false;
  async function goPlaceNow(id) {
    if (SPA() || battle.active || ride || seat) return;
    if (id === 'beach' && !paidOk()) { hud.dialog({ name: '🏖 海辺のビーチ', text: '海辺のビーチは、有料会員だけが入れる特別な場所です。\n(誕生月は、だれでも入れます)' }); return; }
    if (placeBusy) return; placeBusy = true;
    if (!places.cur) placeBack = [me.x, me.z, me.ry];
    for (const o of residents.list) if (o.follow) { o.follow = false; o.hold = false; }   // 一緒に歩いていた人は、町に残る
    audio.play('open'); input.clear(); input.enabled = false;
    // 読み込み画面(立ち上げ時と同じ・単語の読み上げつき)を出して、場所と体をぜんぶ読み終えてから着く
    const L = opt.loadingScreen ? opt.loadingScreen(id === 'golf' ? '🚌 ゴルフ場へ移動中…' : '🚌 海辺のビーチへ移動中…') : null;
    setGlbConc(4);
    try { await places.prepare(id, p => L && L.set(p)); const [x, z, ry] = places.enter(id); warp(x, z, ry); try { await glbWarm(renderer, camera); } catch (e) { } }
    catch (e) { console.error(e); hud.toast('うまく移動できなかったよ'); }
    finally { setGlbConc(2); L && L.close(); input.enabled = true; placeBusy = false; }
    if (places.cur === id) hud.toast(id === 'golf' ? '⛳ ほしみやゴルフ倶楽部に着いた' : '🏖 海辺のビーチに着いた');
  }
  function leavePlaceNow() { if (!places.cur || SPA()) return; places.leave(); const b = placeBack || [-58, 8, Math.PI]; warp(b[0], b[1], b[2]); placeBack = null; audio.play('close'); hud.toast('町にもどった'); }
  // ---- バスの旅: バス停にバスが来て、潮見さんの運転で行く(ゴルフ場・ビーチ・町へ)。タップでとばせる ----
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const easeOut = k => 1 - Math.pow(1 - k, 2.2);
  function anim(sec, f) { return new Promise(res => { const t0 = performance.now(); const step = () => { const k = busState.skip ? 1 : Math.min(1, (performance.now() - t0) / (sec * 1000)); f(k); if (k >= 1) res(); else requestAnimationFrame(step); }; step(); }); }
  const waitS = async ms => { const t0 = performance.now(); while (!busState.skip && performance.now() - t0 < ms) await sleep(30); };
  const BUS = { halfW: 1.49, seat: [1.95, 0.54], seatY: 0.8, door: 0.15 };   // バスの寸法(モデルは、前=+X・ドアは左がわ(-Z)・運転席は右がわ(+Z))
  const STOP_X = -56.8;   // ドアが街灯(-59, 4.5)の前にこない位置
  const STOP_Z = 2.0;   // 町のバス停: 車道の手前がわの車線のまんなか(車道は z -4〜4、歩道は 4〜6)
  const STOP_TH = Math.PI;   // バス停では、町の中がわから来て、町の外(西)へ走っていく向き
  function busGeo(x, z, th) { const fx = Math.cos(th), fz = -Math.sin(th), dx = -Math.sin(th), dz = -Math.cos(th); return { x, z, th, fx, fz, dx, dz }; }   // dx,dz = ドアがわ(外むき)
  const busAt = (g, along) => { busCar.root.position.set(g.x + g.fx * along, 0, g.z + g.fz * along); busCar.root.rotation.y = g.th; };
  // バスの前(sgn=1)・後ろ(-1)に、建物や木があるか(まっすぐ何m走れるか)を、光線でしらべる
  const busFree = (g, sgn, cap = 90) => (g.x === STOP_X && g.z === STOP_Z && !places.cur ? pm(`busfree:${Math.round(g.x * 100)},${Math.round(g.z * 100)},${Math.round(g.th * 1000)},${sgn},${cap}`, () => busFree0(g, sgn, cap)) : busFree0(g, sgn, cap));   // バス停は前もって測った長さ。呼んだ場所(どこでも呼べる)に来るときだけ、その場で光線で調べる
  const premeasBus = () => [busFree(busGeo(STOP_X, STOP_Z, STOP_TH), -1, 60), busFree(busGeo(STOP_X, STOP_Z, STOP_TH), 1, 30)];   // 表を作るとき用
  const busFree0 = (g, sgn, cap = 90) => { try { const rc = new THREE.Raycaster(), ms = []; scene.traverse(m => { if (m.isMesh && !m.isSkinnedMesh && m.visible && m.geometry) { let q = m, own = false; while (q) { if (q === busCar.root) { own = true; break; } q = q.parent; } if (!own) ms.push(m); } });
    let best = cap; for (const y of [1, 3.5]) for (const w of [-1.3, 0, 1.3]) { rc.set(new THREE.Vector3(g.x + g.dx * w, y, g.z + g.dz * w), new THREE.Vector3(g.fx * sgn, 0, g.fz * sgn)); rc.far = cap;
      for (const m of ms) { let h; try { h = rc.intersectObject(m, false); } catch (e) { continue; } for (const x of h) if (x.distance > 4.6 && x.distance < best) best = x.distance; } }
    return best; } catch (e) { return cap; } };
  const busStartDist = g => Math.max(12, Math.min(places.cur ? 45 : 36, busFree(g, -1, 60) - 5));   // 町では にし通りの中だけ(広場に入らない)   // 来るとき、どこから走ってくるか
  // 行ってしまう: 行く手に物があるときは、手前でとめて すっと消す(すり抜けない)
  const busRunOut = async (g, fade) => {   // 走り去るところは見せない: 少しだけ動きだして、画面を暗くして切りかえる
    const f = fade ? document.createElement('div') : null; if (f) f.style.cssText = 'position:absolute;inset:0;z-index:29;background:#000;opacity:0;pointer-events:none;transition:opacity .7s'; if (f) root.appendChild(f);
    const d = Math.max(0, Math.min(7, busFree(g, 1, 30) - 6)); const t0 = performance.now(); if (f) setTimeout(() => { f.style.opacity = '1'; }, 350);
    await anim(0.9, k => busAt(g, d * k * k)); await waitS(450); busState.runFade = f; };
  const fadeClear = () => { const f = busState.runFade; if (f) { busState.runFade = null; f.style.opacity = '0'; setTimeout(() => f.remove(), 800); } };
  // バスのとまる所: ビーチでは道路の上(ドアは砂浜がわ)、ほかはその場の前
  const busSpot = (px, pz, pry) => { if (places.cur === 'beach' && places.roadAt) { const [, rz] = places.roadAt(); return busGeo(px, rz, Math.PI); } return busGeo(px + Math.sin(pry) * (BUS.halfW + 1.8), pz + Math.cos(pry) * (BUS.halfW + 1.8), pry); };
  async function busTrip(dest) {
    if (busState.on || SPA() || battle.active || ride || seat || placeBusy) return;
    if (dest === 'beach' && !paidOk()) { hud.dialog({ name: '🏖 海辺のビーチ', text: '海辺のビーチは、有料会員だけが入れる特別な場所です。\n(誕生月は、だれでも入れます)' }); return; }
    if (window.__busSkip) return dest === 'town' ? leavePlaceNow() : goPlaceNow(dest);
    busState.on = true; busState.skip = false; busState.hideMe = false; input.clear(); input.enabled = false; try { hud.closeDialog && hud.closeDialog(); } catch (e) { }
    if (boy && boy.ch.root.visible && !hbScene) { boy.ch.root.visible = false; hb.gone = hbKey(testDate); hbSave(); }   // 待っていた男の子も、同じバスに乗った
    const su = residents.list.find(r => r.def.id === 'suna'); const sv = su && { x: su.ch.root.position.x, z: su.ch.root.position.z, hidden: su.hidden, pin: su.pin, pose: su.ch.pose, seatH: su.ch.seatH, vis: su.ch.root.visible };
    const ov = document.createElement('div'); ov.style.cssText = 'position:absolute;inset:0;z-index:30;display:flex;align-items:flex-end;justify-content:center;padding-bottom:70px;pointer-events:auto'; ov.innerHTML = '<span style="background:rgba(0,0,0,.45);color:#fff;font-weight:700;font-size:13px;padding:6px 14px;border-radius:14px;pointer-events:none">タップでとばす</span>'; ov.onpointerdown = e => { e.stopPropagation(); busState.skip = true; }; root.appendChild(ov);
    let curG = null;
    const driver = () => { if (!su || !curG) return; const g = curG, [lx, lz] = BUS.seat, along = (busCar.root.position.x - g.x) * g.fx + (busCar.root.position.z - g.z) * g.fz, bx = busCar.root.position.x, bz = busCar.root.position.z;
      su.pin = { x: bx + g.fx * lx + -g.dx * lz, z: bz + g.fz * lx + -g.dz * lz, y: BUS.seatY, ry: g.th + Math.PI / 2, pose: 'sit' }; su.ch.seatH = 0.5; su.hidden = false; su.ch.root.visible = true; void along; };
    const camSet = (pos, look, k = 0.12) => { if (busState.hold) return; const c = busState.cam || (busState.cam = { pos: pos.slice(), look: look.slice() }); for (let i = 0; i < 3; i++) { c.pos[i] += (pos[i] - c.pos[i]) * k; c.look[i] += (look[i] - c.look[i]) * k; } };
    const sideCam = g => camSet([g.x + g.dx * 9 + g.fx * 6, 6.2, g.z + g.dz * 9 + g.fz * 6], [g.x + g.dx * 1.2 - g.fx * 0.5, 1.5, g.z + g.dz * 1.2 - g.fz * 0.5]);
    const chaseCam = () => { const b = busCar.root.position, g = curG; camSet([b.x - g.fx * 11 + g.dx * 6, 4.6, b.z - g.fz * 11 + g.dz * 6], [b.x + g.fx * 3, 1.4, b.z + g.fz * 3], 0.2); };
    const doorPt = (g, out) => [g.x + g.fx * BUS.door + g.dx * (BUS.halfW + out), g.z + g.fz * BUS.door + g.dz * (BUS.halfW + out)];
    const goTo2 = (x, z, ms = 1100) => { const x0 = me.x, z0 = me.z, ry = Math.atan2(x - x0, z - z0); me.ry = ry; return anim(ms / 1000, k => { me.x = x0 + (x - x0) * k; me.z = z0 + (z - z0) * k; me.speed = k < 1 ? 3 : 0; me.ry = ry; }); };   // 歩いて乗り降り(まわりの物にはぶつからない)
    try {
      // 1) 来る
      try { await busCar.load(); } catch (e) { throw new Error('bus'); }
      const near = !places.cur && Math.hypot(me.x + 58, me.z - 6.2) < 14, px = me.x, pz = me.z, pry = me.ry;
      curG = near ? busGeo(STOP_X, STOP_Z, STOP_TH) : busSpot(px, pz, pry);
      busCar.root.visible = true; busCar.reset(); busCar.swayOn(true); busState.tick = () => { busCar.update(0); driver(); };
      let prepP = 0; const prep = dest === 'town' ? null : places.prepare(dest, p => { prepP = p; }); if (prep) prep.catch(() => { }); void prepP;
      audio.play('open');
      busState.tick = () => { driver(); sideCam(curG); };
      { const sd = busStartDist(curG); await anim(2.8, k => busAt(curG, -sd * (1 - easeOut(k)))); }
      busCar.swayOn(false); busCar.open(); if (su) say1(su, ['おまたせ〜! 乗って乗って!', '出発するよ〜、乗ってね!'], 3);
      await waitS(1300);
      if (near) { if (me.z > 6.6 && Math.abs(me.x + 58) < 3.4) await goTo2(-54.6, me.z, 700); if (me.z > 6.2) await goTo2(-54.6, 6.0, 500); await goTo2(...doorPt(curG, 0.9), 800); } else await goTo2(...doorPt(curG, 0.9), 1300);
      await goTo2(...doorPt(curG, -0.6), 800);
      busState.hideMe = true; busCar.close(); await waitS(1100);
      // 2) はしる
      busCar.swayOn(true); busState.tick = () => { driver(); chaseCam(); }; audio.play('open');
      await busRunOut(curG, true);
      busState.tick = () => { driver(); };
      // 3) 場所をきりかえる
      let L = null;
      if (dest === 'town') { if (!places.cur) { /* 町から町へ: なにもしない */ } leavePlaceNowQuiet(); }
      else { L = opt.loadingScreen ? opt.loadingScreen(dest === 'golf' ? '🚌 ゴルフ場へ移動中…' : '🚌 海辺のビーチへ移動中…') : null; setGlbConc(4); try { await prep; const [x, z, ry] = places.enter(dest); warp(x, z, ry); try { await glbWarm(renderer, camera); } catch (e) { } } finally { setGlbConc(2); L && L.close(); } }
      // 4) ついた
      fadeClear();
      const ax = me.x, az = me.z, ary = me.ry, hereStop = !places.cur && Math.hypot(ax + 58, az - 6.2) < 14;
      curG = hereStop ? busGeo(STOP_X, STOP_Z, STOP_TH) : busSpot(ax, az, ary);
      busCar.root.visible = true; busCar.reset(); busCar.swayOn(true); busState.cam = null; busState.hideMe = true; busState.tick = () => { driver(); sideCam(curG); };
      { const sd = busStartDist(curG); await anim(2.6, k => busAt(curG, -sd * (1 - easeOut(k)))); }
      busCar.swayOn(false); busCar.open(); if (su) say1(su, ['ついたよ〜! いってらっしゃい!', 'とうちゃく! 楽しんでね!'], 3);
      await waitS(1200);
      const dp = doorPt(curG, 0.9); me.x = dp[0]; me.z = dp[1]; me.ry = Math.atan2(curG.dx, curG.dz); busState.hideMe = false; me.ch.root.visible = true;
      if (hereStop) { await goTo2(-54.6, 6.0, 900); await goTo2(-54.6, 8.2, 700); } else await goTo2(ax, az, 1400);
      busCar.close(); await waitS(900);
      busState.cam = null; input.enabled = true; ov.remove();
      if (dest !== 'town') hud.toast(dest === 'golf' ? '⛳ ほしみやゴルフ倶楽部に着いた' : '🏖 海辺のビーチに着いた'); else hud.toast('町にもどった');
      // 5) バスは、行ってしまう
      busCar.swayOn(true); await busRunOut(curG, false);
    } catch (e) { console.error(e); hud.toast('バスがうまく来なかった… いつもの移動にするね'); busState.cam = null; busState.hideMe = false; goTo = null; ov.remove(); if (dest === 'town' ? places.cur : places.cur !== dest) { try { await (dest === 'town' ? leavePlaceNow() : goPlaceNow(dest)); } catch (e2) { } } }
    finally { if (busState.runFade) { const f = busState.runFade; busState.runFade = null; f.style.opacity = '0'; setTimeout(() => f.remove(), 800); } busState.tick = null; busState.cam = null; busState.hideMe = false; busCar.root.visible = false; busCar.swayOn(false); input.enabled = true; busState.on = false; goTo = null; me.ch.root.visible = true;
      if (su) { su.pin = sv.pin || null; su.ch.pose = sv.pose; su.ch.seatH = sv.seatH; su.hidden = sv.hidden; su.ch.root.position.set(sv.x, 0, sv.z); su.ch.root.visible = sv.vis; } ov.remove(); }
  }
  // ---- ヒカリ(男の格好)をバス停で見かける。①ヒカリと話した日より後の日に、初めてバス停へ行ったときのムービー(1回だけ) ②そのあと、ごくたまに(出かける日)バス停で待っている
  // 立つ位置・向き・カメラは、ぜんぶ決まった数値で置くだけ
  const HB = { stop: [-60.6, 6.4], road: Math.PI, me: [-63.5, 7.6, 1.96], look: -1.18, door: [-58.4, 6.16, 4.66],
    cam1: [[-62, 3, 14], [-59.3, 1.4, 6.0]], cam2: [[-65.0, 0, 7.6], [-60.6, 0, 6.4]] };   // cam2 の高さは体の高さに合わせる(下で1回だけ)
  let boy = null, hbScene = false;
  function hbMode() {
    if (places.cur) return null; const t = hbKey(testDate);
    if (hb.met && hb.met !== t && !hb.movie) return 'movie';
    if (hb.movie && hb.movie !== t && hbDay(testDate) && hb.gone !== t) return 'wait';
    return null;
  }
  function hbLoad() {
    const ch = useGlb(makeCharacter(LOOKS.mio), 'paid:boy_hikari'); ch.root.visible = false; scene.add(ch.root);
    boy = { def: { id: 'hikari_boy', name: '？？？' }, ch, speed: 0, ready: false, watch: 0, special: boyTalk };
    Promise.resolve(ch.glbReady).then(() => { boy.ready = true; }).catch(() => { });
  }
  function boyTalk() {
    setTimeout(() => hbBusScene('talk'), 0);   // 話しかけると、バスが来るまで少し話せる(選択肢)
  }
  function stepBoy(dt) {
    if (boy && (hbScene || boy.ch.root.visible)) boy.ch.update(dt, boy.speed);
    if (hbScene || busState.on) return;
    const mode = hbMode();
    if (!mode) { if (boy) boy.ch.root.visible = false; return; }
    if (!boy) hbLoad();
    if (!boy.ready) return;
    const d = Math.hypot(me.x - HB.stop[0], me.z - HB.stop[1]), free = input.enabled && !hud.busy && !appHost.current && !battle.active && !SPA() && !ride && !seat && !cut.on;
    if (mode === 'movie') { if (d < 9 && free) hbBusScene('movie'); return; }
    if (!boy.ch.root.visible) { boy.ch.root.position.set(HB.stop[0], 0, HB.stop[1]); boy.ch.root.rotation.y = HB.road; boy.ch.root.visible = true; boy.watch = 0; }
    if (d < 14 && free) { boy.watch += dt; if (boy.watch > 25) hbBusScene('leave'); }   // しばらく近くにいると、バスが来て乗っていく
  }
  // 運営: いつでも見られる(記録は書きかえない)
  async function hbAdmin(kind) {
    if (!boy) hbLoad();
    try { await boy.ch.glbReady; } catch (e) { }
    boy.ready = true;
    if (kind !== 'movie') { boy.ch.root.position.set(HB.stop[0], 0, HB.stop[1]); boy.ch.root.rotation.y = HB.road; boy.ch.root.visible = true; }
    hbBusScene(kind, true);
  }
  // kind: 'movie'=最初のムービー / 'talk'=待っている日に話しかけた / 'leave'=話しかけずにバスで出かける。会話は選択肢で進む(枠の外を押しても閉じない)
  async function hbBusScene(kind, test = false) {
    if (hbScene || busState.on || !boy || !boy.ready) return;
    hbScene = true; busState.on = true; busState.skip = false; input.clear(); input.enabled = false; approach = null; lookAtR = null; try { hud.closeDialog && hud.closeDialog(); } catch (e) { }
    // とばすのは右上の「スキップ」だけ(画面のほかの所を押してもとばない)
    let pend = null;
    const ov = document.createElement('div'); ov.style.cssText = 'position:absolute;inset:0;z-index:30;pointer-events:none';
    ov.innerHTML = '<button style="position:absolute;top:calc(64px + env(safe-area-inset-top,0px));right:12px;pointer-events:auto;background:rgba(20,26,54,.85);color:#fff;border:2px solid #fff;border-radius:99px;padding:6px 14px;font-weight:800;font-size:13px">スキップ ▶▶</button>';
    ov.querySelector('button').onclick = ev => { ev.stopPropagation(); busState.skip = true; try { hud.closeDialog(); } catch (e) { } if (pend) { const r = pend; pend = null; r(-1); } };
    root.appendChild(ov);
    const ME = settings.name || 'あなた', WHO = '？？？';
    const ask = (name, text, labels) => busState.skip ? Promise.resolve(-1) : new Promise(res => { pend = res; hud.dialog({ name, face: name === WHO ? 'hikari_boy' : undefined, text, bare: true, choices: labels.map((l, i) => ({ label: l, fn: () => { pend = null; res(i); } })) }); });
    const say = (name, text) => ask(name, text, ['▶']);
    const su = residents.list.find(r => r.def.id === 'suna'); const sv = su && { x: su.ch.root.position.x, z: su.ch.root.position.z, hidden: su.hidden, pin: su.pin, pose: su.ch.pose, seatH: su.ch.seatH, vis: su.ch.root.visible };
    const G = busGeo(STOP_X, STOP_Z, STOP_TH), B = boy.ch.root, H = boy.ch.height || 2;
    const driver = () => { if (!su) return; const [lx, lz] = BUS.seat, bx = busCar.root.position.x, bz = busCar.root.position.z; su.pin = { x: bx + G.fx * lx - G.dx * lz, z: bz + G.fz * lx - G.dz * lz, y: BUS.seatY, ry: G.th + Math.PI / 2, pose: 'sit' }; su.ch.seatH = 0.5; su.hidden = false; su.ch.root.visible = true; };
    const shot = c => { busState.cam = { pos: c[0].slice(), look: c[1].slice() }; };
    const c2 = [[HB.cam2[0][0], H * 0.98, HB.cam2[0][2]], [HB.cam2[1][0], H * 0.84, HB.cam2[1][2]]];
    const walkB = (x, z, ms) => { const x0 = B.position.x, z0 = B.position.z; B.rotation.y = Math.atan2(x - x0, z - z0); boy.speed = 2.6; return anim(ms / 1000, k => { B.position.x = x0 + (x - x0) * k; B.position.z = z0 + (z - z0) * k; if (k >= 1) boy.speed = 0; }); };
    try {
      await busCar.load();
      if (kind !== 'leave') warp(HB.me[0], HB.me[1], HB.me[2]);
      B.position.set(HB.stop[0], 0, HB.stop[1]); B.rotation.y = HB.road; B.visible = true; boy.speed = 0;
      let talk = kind === 'talk';
      if (kind === 'movie') {
        shot(HB.cam1); await waitS(2000);
        B.rotation.y = HB.look; shot(c2); await waitS(1600);   // こちらに気づいて、一瞬止まる
        B.rotation.y = HB.road; await waitS(1100);   // 顔をそむけて、帽子を深くかぶる
        talk = (await ask('💭', '(バスを待っている男の子がいる…)', ['話しかける', 'そっとしておく'])) === 0;
      }
      if (talk) {   // バスが来るまで、少しだけ話す
        shot(c2);
        await say(ME, 'バス、待ってるんですか?');
        await say(WHO, '…はい');
        const q = await ask('💭', '(なにか話そうかな…)', ['どこへ行くんですか?', 'どこかで会いました?', '(だまって待つ)']);
        if (q === 0) { await say(ME, 'どこへ行くんですか?'); await say(WHO, '…となり町まで。ちょっと用事で'); }
        else if (q === 1) { await say(ME, 'どこかで会いました?'); await waitS(900); await say(WHO, '…人ちがいです'); }
        else if (q === 2) { shot(HB.cam1); await waitS(2600); }   // しばらく2人で並んで待つ
      }
      shot(HB.cam1);
      busCar.root.visible = true; busCar.reset(); busCar.swayOn(true); busState.tick = () => { driver(); }; audio.play('open');
      { const sd = busStartDist(G); await anim(2.8, k => busAt(G, -sd * (1 - easeOut(k)))); }
      busCar.swayOn(false); busCar.open(); await waitS(700);
      if (kind !== 'leave') await say(WHO, '…バス、来たので');
      await walkB(HB.door[0], HB.door[1], 1300);
      if (kind !== 'leave') { B.rotation.y = HB.look; await waitS(900); }   // 乗る前に、一度だけふり返る
      await walkB(HB.door[0], HB.door[2], 700);
      B.visible = false; boy.speed = 0; busCar.close(); await waitS(1000);
      busCar.swayOn(true); audio.play('open'); await busRunOut(G, false);
    } catch (e) { console.error(e); }
    finally {
      pend = null; try { hud.closeDialog(); } catch (e) { }
      busState.tick = null; busState.cam = null; busCar.root.visible = false; busCar.swayOn(false); B.visible = false; boy.speed = 0;
      if (su) { su.pin = sv.pin || null; su.ch.pose = sv.pose; su.ch.seatH = sv.seatH; su.hidden = sv.hidden; su.ch.root.position.set(sv.x, 0, sv.z); su.ch.root.visible = sv.vis; }
      if (!test) { const t = hbKey(testDate); if (kind === 'movie') hb.movie = t; else hb.gone = t; hbSave(); residents.outing = outingNow(); }
      ov.remove(); input.enabled = true; busState.on = false; hbScene = false;
      if (kind === 'movie') hud.dialog({ name: '💭', text: '(…だれかに似てたような)', choices: [] });
    }
  }
  function leavePlaceNowQuiet() { if (!places.cur) return; places.leave(); const b = placeBack || [-58, 8, Math.PI]; warp(b[0], b[1], b[2]); placeBack = null; }
  const goPlace = id => busTrip(id), leavePlace = () => { if (places.cur && !SPA()) leavePlaceNow(); };
  function busMenu() {
    busCar.load().catch(() => { });   // えらんでいる間に、バスのデータを読んでおく
    hud.dialog({ name: '🚌 バス停', text: 'どこへ行く?', choices: [
      { label: '⛳ ゴルフ場(18ホール)', fn: () => goPlace('golf') },
      { label: `🏖 海辺のビーチ${paidOk() ? '' : '(有料会員)'}`, fn: () => goPlace('beach') },
      ...(social.admin() ? [{ label: '🎬 (運営) ヒカリのバス停ムービー', fn: () => setTimeout(() => hbAdmin('movie'), 0) }, { label: '🎬 (運営) 待っている男の子に話しかける', fn: () => setTimeout(() => hbAdmin('talk'), 0) }, { label: '🎬 (運営) 男の子がバスで出かける', fn: () => setTimeout(() => hbAdmin('leave'), 0) }] : []),
    ] });
  }
  function golfMenu() {
    const now = places.golfNow();
    hud.dialog({ name: '⛳ ほしみやゴルフ倶楽部', text: `いまのコース: ${now.no ? `No.${now.no} ` : ''}${now.name}${now.code ? `(コード ${now.code})` : ''}\nどこをまわる?(パー72。風は毎日かわる)`, choices: [
      { label: '18ホール(パー72)', fn: () => sport.start('golf', { course: places.golfCourse('all') }) },
      { label: '前半 OUT(1〜9番)', fn: () => sport.start('golf', { course: places.golfCourse('out') }) },
      { label: '後半 IN(10〜18番)', fn: () => sport.start('golf', { course: places.golfCourse('in') }) },
      { label: '🗺 コースをかえる(全31コース)', fn: () => setTimeout(golfPick, 0) },
    ] });
  }
  function golfPick() {   // コースえらび: 番号・コードで選べる
    const TH = { forest: '🌲森', lake: '💧池・湖', links: '⛱バンカー', river: '🏞川', mixed: '🎨いろいろ' }, now = places.golfNow().no;
    const row = c => `<button class="gp" data-no="${c.no}" style="display:block;width:100%;text-align:left;margin:4px 0;padding:8px 10px;border-radius:12px;border:2px solid ${c.no === now ? '#e88aa8' : '#e6e0f0'};background:#fff;font:inherit"><b>${c.no ? 'No.' + c.no : '看板'} ${esc2(c.name)}</b> <small style="color:#888">${c.code || ''}</small><br><small>${c.theme ? TH[c.theme] + ' ・ ' : ''}${esc2(c.feats.join('・'))}</small></button>`;
    const all = [{ no: 0, name: 'ほしみやゴルフ倶楽部', code: '', theme: '', feats: ['島のグリーン', 'S字', '直角ドッグレッグ', '湖と川'] }, ...GOLF_LIST];
    const pn = hud.panel(`<h2>コースをえらぶ</h2><input id="gpq" placeholder="番号かコード(例: 12 / ${GOLF_LIST[0].code})" style="width:100%;padding:8px;border-radius:10px;border:2px solid #ddd;font:inherit;box-sizing:border-box"><div id="gpl" style="max-height:52vh;overflow:auto;margin-top:6px">${all.map(row).join('')}</div><button data-x="1" style="margin-top:8px">とじる</button>`, e => {
      if (e.target.closest('[data-x]')) return hud.closePanel();
      const b = e.target.closest('.gp'); if (!b) return;
      const no = +b.dataset.no; hud.closePanel(); hud.toast('コースを準備中…');
      setTimeout(() => { places.setGolfCourse(no); hud.toast(`⛳ ${places.golfNow().name} にしたよ`); golfMenu(); }, 30);
    });
    const q = pn.querySelector('#gpq'), l = pn.querySelector('#gpl');
    q.oninput = () => { const v = q.value.trim().toUpperCase(); l.innerHTML = all.filter(c => !v || String(c.no) === v || (c.code && c.code.includes(v)) || c.name.includes(q.value.trim())).map(row).join('') || '<p>見つからないよ</p>'; };
  }
  const gemsNow = () => (opt.gems ? opt.gems.get() : null);   // ダイヤ(組み込み先があるときだけ表示)
  // The game runs while the normal town loop is suspended. Keep match actors separate
  // from resident schedules, costumes, seat poses and multiplayer positions.
  const chaseCast = new Map();
  function chaseTown() {
    return { scene, renderer, city, bldg: settings.bldg,   // 建物の新旧で、歩ける所と扉の位置の表がちがう
      actor(key) {
        if (!chaseCast.has(key)) {
          const body = key.split('#')[0], look = body.split(':').pop(), ch = makeCharacter(LOOKS[look] || LOOKS.ren);   // 「sora#1」のように番号をつけると、同じ見た目の人を何人でも出せる
          const fallback = ch.root.children.slice();
          useGlb(ch, body, { height: 1.75 });
          fallback.forEach(o => { o.visible = true; });
          ch.glbReady?.then(() => { if (ch.glb) fallback.forEach(o => { o.visible = false; }); });
          chaseCast.set(key, ch);
        }
        return chaseCast.get(key);
      },
      hide() {
        const hidden = [];
        const hide = ch => { if (ch?.root.visible) { hidden.push(ch.root); ch.root.visible = false; } };
        hide(me.ch); residents.list.forEach(r => hide(r.ch)); peers.forEach(p => hide(p.ch));
        return () => { for (const o of hidden) o.visible = true; };
      }
    };
  }
  const appHost = createAppHost({ route: (id, p) => openApp(id, p), paramsFor: (id, p) => id === 'fortune' ? { ...(p || {}), ...fortuneParams() } : id === 'home' ? (medalCheck(), { ...(p || {}), guest: hanaGuest() }) : id === 'gamebox' || id === 'amuse' ? { ...(p || {}), season: curSeason(), guest: hanaGuest(), chaseTown } : id === 'fishing' ? { ...(p || {}), hour: env.hour, season: curSeason(), rain: !!(env.weather && env.weather.rain > 0.2) } : p, root, bus, storage, wallet, getPlayer: () => ({ id: me.id, name: settings.name, look: settings.look }), getAudio: () => audio.get(), getNotes: () => notes.map(n => ({ ...n })), features: opt.features || [], gems: opt.gems || null, house: opt.house || null, photo: opt.photo || null, member: { paid: () => !!(opt.member?.paid?.()) || isBirthMonth(), birthday: () => isBirthMonth(), owns: id => opt.member?.owns?.(id) === true }, dictUrl: opt.dictUrl || null, learn: opt.learn || null });
  APPS.forEach(a => appHost.register(a));
  appHost.register({id: 'pianoLive', title: 'ストリートピアノ', type: 'iframe', bare: true, url: pianoLiveURL});
  setEasy(en => (opt.tooEasy ? opt.tooEasy(en) : false));   // ゲーム機の単語ゲーム: やさしすぎる単語は出しにくくする
  appHost.register({ id: 'merge', title: 'チャンクマージ', bare: true, type: 'module', module: { async mount(el, ctx) {
    el.textContent = 'マージを読み込み中…';
    const header = el.parentElement.querySelector('.tw-app-head');
    header.style.display = '';
    const { createMergeApp } = await import('./apps/merge/app.js');
    header.style.display = 'none';
    el.textContent = '';
    if (!el.isConnected) return;
    return createMergeApp({ sfx: (k, a) => audio.play('mg', [k, a]), quiz: (n, ex) => (opt.battleQs ? opt.battleQs(n, ex) : null), studyPlays: id => (opt.studyPlays ? opt.studyPlays(id) : 0), studySec: () => (opt.studySec ? opt.studySec() : 0), studyList: () => { try { return opt.studyInfo ? opt.studyInfo() : []; } catch (e) { return []; } }, studyGo: id => { try { opt.onEvent && opt.onEvent('app:event', { name: 'play', data: { id } }); } catch (e) { } }, record: (q, ok) => opt.battleRecord && opt.battleRecord(q, ok), lvStep: d => (opt.lvStep ? opt.lvStep(d) : ''),
    // 回復ミッションを出す係(町版)。単体アプリでは、これを渡さなければ マージの中のミッション(英語クイズ)になる
    mission: opt.studyFin ? {
      pick(last) { const C = ['stream.word', 'cc.game', 'stream.read'], dd = x => (x.days == null || x.days > 900 ? 999 : x.days); let L = []; try { L = (opt.studyInfo ? opt.studyInfo() : []).filter(x => C.includes(x.id) && x.id !== last); } catch (e) { } if (!L.length) return null; L.sort((a, b) => dd(b) - dd(a) || Math.random() - 0.5); const x = L[0], f = opt.studyFin(x.id); return { id: x.id, n: x.n, b: { n: f.n, min: f.min, p: opt.studyPlays ? opt.studyPlays(x.id) : 0 } }; },
      stat(m) { const f = opt.studyFin(m.id), pn = opt.studyPlays ? opt.studyPlays(m.id) : 0; return { n: Math.max(f.n - m.b.n, pn - (m.b.p || 0)), min: Math.round((f.min - m.b.min) * 10) / 10 }; },
      go(m) { try { opt.onEvent && opt.onEvent('app:event', { name: 'play', data: { id: m.id, back: 'merge' } }); } catch (e) { } },
    } : null, openTest: () => (opt.openTest ? opt.openTest() : null), speak: t => opt.speak && opt.speak(t, {}), speakStop: () => opt.speakStop && opt.speakStop() }).mount(el, ctx); } } });   // マージゲーム(2Dで完結)
  (opt.apps || []).forEach(a => appHost.register(a)); // 組み込み先から足すアプリ
  { // 運営の印(?admin=1 で付く・?admin=0 で外す)。町の画面の運営用ボタン(単体マージ・英語の釣り堀)は外した
    try { const q = new URLSearchParams(location.search).get('admin'); if (q === '1') localStorage.setItem('cs:core:admin', 'true'); else if (q === '0') localStorage.removeItem('cs:core:admin'); } catch (e) { }
  }
  hud.setCoins(wallet.get(), gemsNow());
  if (opt.gems?.onChange) offs.push(opt.gems.onChange(() => bus.emit('wallet', { coins: wallet.get(), delta: 0, reason: 'sync' })));   // ダイヤが変わったら、コインと同じ知らせで表示を書きかえる(定期的な読み直しはしない)

  // ---- 他のプレイヤー ----
  const peers = new Map();
  const net = opt.net === 'none' ? null : opt.net && typeof opt.net === 'object' ? opt.net : opt.netUrl ? createWsNet(opt.netUrl, opt.room) : createLocalNet({ graph: city.graph, looks: LOOK_IDS.map(k => LOOKS[k]) });
  if (net) {
    net.on('join', p => {
      if (peers.has(p.id)) return;
      const ch = useGlb(makeCharacter(typeof p.look === 'string' ? LOOKS[p.look] || LOOKS.ren : p.look || LOOKS.ren), 'player:' + (p.look === 'mio' ? 'mio' : 'ren'), { height: PLAYER_H });   // ほかのプレイヤーは、かんたんな体(player:)。自分の体(self:)とは別
      ch.root.position.set(p.x ?? 0, 0, p.z ?? 0); scene.add(ch.root);
      peers.set(p.id, { ch, tx: p.x ?? 0, tz: p.z ?? 0, ry: 0, mv: 0, name: p.name });
      hud.tag(p.id, p.name || 'だれか');
    });
    net.on('leave', p => { const q = peers.get(p.id); if (q) { scene.remove(q.ch.root); peers.delete(p.id); hud.untag(p.id); } });
    net.on('state', s => { const q = peers.get(s.id); if (q) { q.tx = s.x; q.tz = s.z; q.ry = s.ry; q.mv = s.mv; } });
    net.on('say', s => hud.say(s.id, s.text));
    net.on('emote', s => peers.get(s.id)?.ch.wave());
  }
  residents.list.forEach(r => hud.tag('npc:' + r.def.id, r.def.name));

  // ---- 入力と会話 ----
  let focus = null, talkingTo = null, started = false;
  const input = createInput(root, { onAction: () => doAction() });
  const cut = createCutscene({ root, scene, dialogueVoice, residents, me, env, input, names: { me: () => settings.name || 'あなた', chunkkun: 'チャンクくん', mii: 'ミイ', maru: 'マルさん', yuzu: 'ゆず', shiori: 'しおりさん', gon: 'ゴン', suna: '潮見さん', luna: 'ルナ', baron: 'ハッタリ男爵', choco: '大喜利チョコ', tetsu: '哲学者', koharu: 'こはる先生', hana: 'はな', sora: 'そら' }, blockers: city.meshes,
    openApp: (id, p) => openApp(id, p), bus, openReader: opt.openReader || null, interiors: createInteriors(scene), warm: () => { try { renderer.compile(scene, camera); } catch (e) { } }, openGame: opt.openGame || null,
    giftFish: (id, n = 1, grown = false) => {   // 物語: 魚を水槽に入れる(grown=育ちきった魚)
      const t = fishSpec.tank(); for (let i = 0; i < n; i++) { const f = { uid: 'gf' + Date.now().toString(36) + i + Math.random().toString(36).slice(2, 5), id, size: 16 + Math.floor(Math.random() * 8), g: 0, day: '', n: 0, at: Date.now(), rk: 0 }; if (grown) f.g = fishGrowNeed(f); t.push(f); }
      fishSpec.saveTank(t); if (grown) fishSpec.markGrown(id, 0); if (!fishSpec.hasTank()) fishSpec.gotTank(); if (!furn.owned('tank')) furn.give('tank');
    },
    tune: () => { audio.unlock(); const t = audio.play('harmonica', audio.pickTune(env.hour)) || { sec: 7 }; const su = residents.list.find(r => r.def.id === 'suna'); if (su) su.harpT = t.sec; return t; },
    reward: (id, n) => {   // 物語のなかよし(1つの話で1回だけ上がる)
      const first = social.markMade('story:' + id); if (first) social.addAff(id, n);
      const lv = social.level(id), aff = social.aff(id), u = (UNLOCKS[id] || []).find(x => x.lv > lv);
      return { gained: first ? n : 0, lvName: LV_NAME[lv], next: u ? { left: Math.max(1, LV[u.lv] - aff), label: (u.label || (u.kind === 'gift' ? 'お礼のプレゼント' : 'デート')).replace(/^\S+\s/, '') } : null, firstTime: social.markMade('tut:aff') };
    } });   // 物語の芝居

  // ---- ベンチにすわる ----
  let seat = null, cutRode = false, cutPax = null;
  function sitOnBench(b0) {
    // 背もたれがないので、立っている側を向いてすわる(前からでも後ろからでも)
    const fx = Math.sin(b0.ry), fz = Math.cos(b0.ry), back = (me.x - b0.x) * fx + (me.z - b0.z) * fz < 0;
    const b = { x: b0.x, z: b0.z, ry: back ? b0.ry + Math.PI : b0.ry };
    const c = Math.cos(b.ry), s = Math.sin(b.ry), dx = me.x - b.x, dz = me.z - b.z;
    const hana = residents.list.find(x => isComp(x) && x.follow && !x.pin);
    let lx = Math.max(-0.55, Math.min(0.55, dx * c - dz * s)); const lz = 0.28;   // 前後: 座面のまん中だと足が座面にめりこむので、ひざ下が前のふちから出るところまで前へ(横から見て合わせた)
    if (hana) lx = -0.36;   // はなちゃんと2人で:はなちゃんは左どなり
    me.x = b.x + lx * c + lz * s; me.z = b.z - lx * s + lz * c; me.ry = b.ry; me.speed = 0;
    seat = { b }; me.ch.pose = 'sit'; me.ch.seatH = 0.54; input.clear();
    if (hana) {
      const hx = 0.36; hana.pin = { x: b.x + hx * c + lz * s, z: b.z - hx * s + lz * c, y: 0, ry: b.ry, pose: 'sit', bench: true }; hana.ch.seatH = 0.54;
      seat.hana = hana; say1(hana, hana.def.id === 'sora' ? ['ふぅ、ちょっと休もうか', 'ここ、いい場所だよな'] : ['ふぅ〜、ちょっと休けい!', 'ここ、すわり心地いいね', 'となり、いい?'], 3);
    }
  }
  const benchSit = () => `いま「${settings.name || 'あなた'}」と、${city.areaName(me.x, me.z)}のベンチにならんですわって、手をつないでいる。`;
  function standFromSeat() {
    if (!seat) return; const b = seat.b, h = seat.hana; seat = null; me.ch.pose = null; me.ch.seatH = null; if (h) h.ch.seatH = null;
    [me.x, me.z] = collide(b.x + Math.sin(b.ry) * 1.1, b.z + Math.cos(b.ry) * 1.1);
    if (h && h.pin && h.pin.bench) { h.pin = null; h.ch.pose = null; h.ch.root.position.set(me.x + Math.cos(me.ry) * 0.62, 0, me.z - Math.sin(me.ry) * 0.62); h.hold = false; h.reT = 0.5; }
  }
  const homes = visits({root, residents, env, me, renderer, input, audio, hud, social, storage, settings, dialogueVoice,
    visitChat:(r,first,context,signal)=>{
      const start=()=>{if(!signal.aborted)freeChat(r,first,context,true)};
      if(ai.ready)start();else openAiSetup({hud,ai,onDone:start});
    },
    urlModels, weather:()=>curWx, known:()=>!!hb.movie, away:hbAway,
    busy:()=>!!(studio || cut.on || appHost.current || places.cur || hbScene || SPA() || battle.active || ride),
    suspended:()=>held || paused || !!appHost.current,
    resume:()=>{timer.update();lastAct=performance.now();}});
  function doAction() {
    if (homes.active) return;
    if (!started || appHost.current || hud.busy || !focus) return;
    audio.unlock();
    if (focus.kind === 'stand') { standFromSeat(); return; }
    if (focus.kind === 'benchtalk') { const r = seat.hana; if (!ai.ready) { openAiSetup({ hud, ai, onDone: () => freeChat(r, 'ねえねえ、なに話す?', benchSit(), true) }); return; } freeChat(r, ['ねえねえ、なに話す?', 'のんびりするの、いいね〜', 'ここ、風が気持ちいいね'][Math.floor(Math.random() * 3)], benchSit(), true); return; }
    if (focus.kind === 'bench') { sitOnBench(focus); return; }
    if (focus.kind === 'residence') { homes.knock(focus.resident); return; }
    if (focus.kind === 'find') { soc.takeFind(focus.ref); return; }
    if (focus.kind === 'piano') { pianoMenu(); return; }
    if (focus.kind === 'spot' && focus.id === 'board' && (seasons.season === 'spring' || seasons.season === 'autumn') && !battle.active && !SPA()) {   // 春・秋は、掲示板からゴルフ/フリスビーに出る
      const k = seasons.season === 'spring' ? 'golf' : 'frisbee';
      hud.dialog({ name: 'ほし広場の掲示板', text: k === 'golf' ? '⛳ きょうのミニゴルフコース(5ホール)が貼り出されている。町じゅうがコースだ!' : '🥏 きょうのフリスビーコース(5ホール)が貼り出されている。町じゅうがコースだ!', choices: [{ label: k === 'golf' ? '⛳ ゴルフに出る' : '🥏 フリスビーに出る', fn: () => sport.start(k) }, { label: '📋 お知らせを見る', fn: () => openApp('board', { from: 'board' }) }] });
      return;
    }
    if (focus.kind === 'sport') { if (!battle.active && !SPA()) sport.start(focus.what); return; }
    if (focus.kind === 'spot' && focus.id === 'busstop') { busMenu(); return; }
    if (focus.kind === 'place') { if (focus.act === 'exit') leavePlace(); else if (focus.act === 'golf') golfMenu(); else if (focus.act === 'volley') volleyMenu(); else places.act(focus); return; }
    if (focus.kind === 'mksnow') { const f = seasons.build(me.x + Math.sin(me.ry) * 1.7, me.z + Math.cos(me.ry) * 1.7); if (f) { audio.play('open'); hud.toast('ころころ…雪だるまができた！'); } return; }
    if (focus.kind === 'snowman') { if (seasons.lift(focus.idx)) { audio.play('open'); hud.toast('雪だるまを持った(もういちど押すと置く)'); } return; }
    if (focus.kind === 'putsnow') { const f = seasons.put(me.x + Math.sin(me.ry) * 1.7, me.z + Math.cos(me.ry) * 1.7); if (f) { audio.play('close'); hud.toast('雪だるまを置いた'); } return; }
    if (focus.kind === 'npc') {
      const near = nearNpcs();
      if (near.length >= 2) {   // 団子のときは、だれと話すか選べる
        hud.dialog({ name: 'ちかくの人', text: 'だれと話す?', choices: near.map(r => ({ label: r.def.name, fn: () => talkTo(r) })) });
      } else talkTo(focus.ref);
    } else if (focus.app) openApp(focus.app, { from: focus.id });
    else if (focus.msg) hud.dialog({ name: focus.name, text: focus.msg });
  }
  function nearNpcs() {
    return residents.list.filter(r => r.ch.root.visible).map(r => ({ r, d: Math.hypot(r.ch.root.position.x - me.x, r.ch.root.position.z - me.z) })).filter(o => o.d < 2.8).sort((a, b) => a.d - b.d).map(o => o.r);
  }
  const bumpUse = k => { const u = storage.get('menuUsed') || {}; u[k] = (u[k] || 0) + 1; storage.set('menuUsed', u); };   // 項目を使った回数(あまりやらない遊びを勧めるのに使う)
  let introTalk = null, introRun = false;   // introRun: 導入の間(誕生日の登録などは、あとで)   // はじめての導入: 決まった人に話しかけたときだけ、決まった会話にする
  function talkTo(r) {
    if (r.special) { input.clear(); r.special(r); return; }   // バス停の男の子(ヒカリ)
    if (r.place) { input.clear(); talkingTo = r; places.talk(r, me.x, me.z); return; }   // ほかの場所の住人(ビーチ)
    if (introTalk && introTalk(r)) return;
    input.clear(); r.talking = true; talkingTo = r;
    if (r.def.id === 'hikari' && !hb.met) { hb.met = hbKey(testDate); hbSave(); }   // ヒカリと初めて話した日
    audio.play('talk');
    let text = residents.lineFor(r, env.hour);
    if (r.def.angler && seasons.season !== 'summer') text = 'のんびり釣りは夏だけのお楽しみでねえ。英語の釣り堀なら、いつでも池においで。';
    const lunaOut = r.def.id === 'luna' && r.ch.root.visible && !appHost.current;   // ルナが外にいる=お出かけ中(館の道具がないので占いはできない)
    if (lunaOut) text = ['たまには外の空気を吸わないとね。星も、昼は休んでいるのよ。', 'あら、こんなところで会うなんて。…これも星の導きかしら。', '夕方には館にもどるわ。占いはそれからね。'][Math.floor(Math.random() * 3)];
    if (isComp(r) && r.follow) text = (r.def.id === 'sora' ? ['ん? どうした?', 'なに?', 'おう、どうした?'] : ['なになに?', 'どうしたの?', 'ん? よんだ?'])[Math.floor(Math.random() * 3)];
    soc.onTalk(r);
    // ---- 話しかけたときのメニュー: ひと言(自動)のあとに「勉強」と「遊び」だけ。くわしい項目は、おして出た2段目に ----
    const kindOf = m => (['school', 'library'].includes(m.app) || ['consult', 'soranote', 'quote', 'teach'].includes(m.act)) ? 'study' : ['follow', 'date', 'invite'].includes(m.act) ? 'bond' : 'play';
    const DESC = { school: '英語の練習ができるよ', library: '長い英文が読めるよ', shop: 'おみやげが買えるよ', omikuji: '運だめしができるよ', fortune: '星で占ってくれるよ', fishing: 'のんびり釣りができるよ', chunkcards: 'カードで勝負できるよ', ogiri: '大喜利で勝負できるよ', quote: '格言を聞けるよ', consult: '英語の相談にのるよ', follow: '一緒に歩けるよ', date: 'カフェでデートできるよ', harmonica: 'オカリナを吹いてもらえるよ' };
    const usedM = storage.get('menuUsed') || {}, APPK = ['school', 'library', 'shop', 'omikuji', 'fortune', 'fishing', 'chunkcards', 'fishing-en'], markM = k => { if (k && !APPK.includes(k)) bumpUse(k); };   // アプリは openApp の中で数える(二重に数えない)
    const backToTalk = () => { const off = bus.on('app:close', () => { off(); setTimeout(() => { if (!appHost.current && !hud.busy && started) talkTo(r); }, 450); }); };   // 釣りから出たら、会話にもどる
    const items = (r.def.menu || []).filter(m => (!m.season || m.season === seasons.season) && soc.menuOk(m) && !(lunaOut && m.app === 'fortune')).map(m => ({ k: kindOf(m), key: m.app || m.act, label: m.act === 'follow' && r.follow ? 'ここでバイバイ' : m.label, fn: () => { if (m.act) return doAct(r, m); openApp(m.app, m.params); if (m.app === 'fishing') backToTalk(); } }));
    if (r.def.id === 'suna') items.push({ k: 'study', key: 'fishing-en', label: '🎣 英語の釣り堀', fn: () => { openApp('fishing', { tab: 'en' }); backToTalk(); } });
    items.push(...soc.choices(r));
    if (!r.def.companion && isComp(r)) items.push({ k: 'bond', key: 'follow', label: r.follow ? 'ここでバイバイ' : '手をつないで一緒に歩こう', fn: () => hanaFollow(r, !r.follow) }, { k: 'bond', key: 'invite', label: '家においでよ', fn: () => doAct(r, { act: 'invite' }) });   // デートできるようになった人
    { const other = residents.list.find(o => o !== r && isComp(o) && o.follow); if (other && !r.follow) for (let i = items.length - 1; i >= 0; i--) if (items[i].key === 'follow' || items[i].key === 'invite') items.splice(i, 1); }   // ほかの人と手をつないで歩いている間は、2人目とは つなげない(先に バイバイしてから)
    items.push({ k: 'play', key: 'invite', label: '🎮 ほかの遊びに誘う', fn: () => inviteMenu(r, items, () => shelf('play')) });
    if (r.def.mascot) items.push({ k: 'play', key: 'ride', label: ride ? '⬇ 降りる' : '☁️ 乗る', fn: () => { try { hud.closeDialog && hud.closeDialog(); } catch (e) { } r.talking = false; talkingTo = null; ride ? rideOff() : rideAsk(r); } });
    const chat = en => () => { r.talking = true; talkingTo = r; if (r.def.id === 'sora') { if (ai.ready) freeChat(r, text); else openAiSetup({ hud, ai, onDone: () => freeChat(r, text) }); return; } if (ai.ready) startChat(r, text, undefined, en); else openAiSetup({ hud, ai, onDone: () => startChat(r, text, undefined, en) }); };
    if (r.def.id === 'sora' && !r.follow) items.push({ k: 'bond', key: 'chat', label: '💬 おしゃべり' + (ai.ready ? '' : '(AIの設定)'), fn: chat(false) });
    if (r.def.id !== 'sora' || r.follow) { const lb = ai.ready ? '' : '(AIの設定)'; items.push({ k: 'study', key: 'chat-en', label: '💬 英語でおしゃべり' + lb, fn: chat(true) }, { k: 'bond', key: 'chat', label: '💬 おしゃべり' + lb, fn: chat(false) }); }
    const guideOf = r.def.id === 'sora' || r.def.id === 'hana';   // そら・はな: 最初に「教えて」「仲良くなる」だけ
    if (guideOf) for (let i = items.length - 1; i >= 0; i--) if (items[i].k === 'study') items.splice(i, 1);
    for (const it of items) { const f = it.fn, key = it.key || it.label; it.fn = () => { markM(key); f(); }; it.ukey = key; }
    // ひと言に足すもの: ゴンのひろいもの・好みのにおわせ・ミイのプレゼント話。なければ、まだ使っていない項目の説明を、たまに
    if (r.def.id === 'gon') { const g = soc.gonDaily(); if (g) text += '\n' + g; }
    const hint = lunaOut || (isComp(r) && r.follow) ? '' : soc.hintLine(r);
    if (hint) text += '\n' + hint;
    else if (Math.random() < 0.15) { const un = items.filter(it => DESC[it.key] && !usedM[it.ukey]); if (un.length) { const it = un[Math.floor(Math.random() * un.length)]; text += `\n「${it.label}」って、まだ試してないよね? ${DESC[it.key]}。`; } }
    // ランダムなおすすめ: だれが言うかに関係なく、町のどの遊び・勉強でも、本当にランダムに(4回に1回ほど)
    const SUGG = [
      { key: 'chunkcards', say: 'カードで勝負してみない?', ok: () => soc.menuOk({ app: 'chunkcards' }), fn: () => openApp('chunkcards', { cpu: 'baron' }) },
      { key: 'school', study: 1, say: '学校で英語の練習、一緒にしない?', fn: () => openApp('school') }, { key: 'library', study: 1, say: '図書館で、長い英文を読んでみない?', fn: () => openApp('library') },
      { key: 'merge', say: 'ほしいものがあるんだ。マージゲームで作って、渡してくれない?', fn: () => openApp('merge') },
      { key: 'shop', say: 'お店をのぞいてみない? おみやげが買えるよ。', fn: () => openApp('shop') }, { key: 'omikuji', say: 'おみくじ、ひいてみない?', fn: () => openApp('omikuji') },
      { key: 'fortune', say: '占ってもらうのはどう?', ok: () => !lunaOut, fn: () => openApp('fortune') }, { key: 'fishing', say: '池で、のんびり釣りしてみない?', fn: () => { openApp('fishing'); backToTalk(); } },
      { key: 'fishing-en', study: 1, say: '英語の釣り堀、行ってみない?', fn: () => { openApp('fishing', { tab: 'en' }); backToTalk(); } },
      { say: 'AIとおしゃべりもできるって知ってる? 設定してみない?', ok: () => !ai.ready, w: 3, fn: () => openAiSetup({ hud, ai, onDone: () => { } }) },
    ].filter(x => !x.ok || x.ok());
    const lessPlayed = list => { const u = storage.get('menuUsed') || {}, m = Math.min(...list.map(x => u[x.key] || 0)); const c = list.filter(x => (u[x.key] || 0) === m); return c[Math.floor(Math.random() * c.length)]; };
    const forMii = r.def.id === 'mii' && !hint && Math.random() < 0.6 ? lessPlayed(SUGG.filter(x => !x.study && x.key)) : null;   // ミイ: あまりやっていないゲームを勧める
    const forKoharu = r.def.id === 'koharu' && !hint && Math.random() < 0.7 ? lessPlayed(SUGG.filter(x => x.study)) : null;   // こはる先生: まだやっていない勉強を勧める
    let sg = forMii ? { ...forMii, say: 'そういえば、あまりやってないよね? ' + forMii.say } : forKoharu ? { ...forKoharu, say: 'まだあまりやってない勉強があるわね。' + forKoharu.say } : !hint && Math.random() < 0.25 && SUGG.length ? (() => { const bag = SUGG.flatMap(x => Array(x.w || 1).fill(x)); return bag[Math.floor(Math.random() * bag.length)]; })() : null;
    if (r.def.id === 'sora' && !hint && !sg && Math.random() < 0.3) sg = { key: 'gamebox', say: 'ねえ、チャンクボックスで いっしょに遊ばない? 英語のミニゲームがあるんだ。', label: '遊ぶ!', fn: () => openApp('gamebox', {}) };   // そら: たまにチャンクボックスにさそう
    if (r.def.mascot && !ride && Math.random() < 0.45) sg = { say: 'ふわ… ぼくに、乗る?', label: '乗る!', fn: () => rideAsk(r) };   // チャンクくんのほうから、たまに聞いてくる
    if (r.visitSg) { sg = r.visitSg; r.visitSg = null; text = sg.say; }   // 自分から話しかけに来たときは、その用件をひと言に
    if (sg && sg.say !== text) text += '\n' + sg.say;
    const role = PREFS[r.def.id] ? `${r.def.role} ・ ${soc.heart(r.def.id)}` : r.def.role;
    const top = () => { r.talking = true; talkingTo = r; hud.dialog({ name: r.def.name, role, text, choices: guideOf ? [{ label: '📖 教えて', fn: () => teach() }, { label: '💗 仲良くなる', fn: () => shelf(['bond', 'play']) }, ...(sg && sg.fn ? [{ label: sg.label || 'やってみる!', fn: sg.fn }] : [])] : [...(sg && sg.fn ? [{ label: sg.label || 'やってみる!', fn: sg.fn }] : []), ...(items.some(it => it.k === 'study') ? [{ label: '📖 勉強', fn: () => shelf('study') }] : []), ...(items.some(it => it.k === 'play') ? [{ label: '🎮 遊び', fn: () => shelf('play') }] : []), { label: '💗 仲良くなる', fn: () => shelf('bond') }] }); };   // 最初の画面は「勉強・遊び・仲良くなる」だけ(そら・はなは「教えて」「仲良くなる」)
    const teach = () => { if (r.def.id === 'sora') { r.talking = false; talkingTo = null; opt.onEvent?.('app:event', { name: 'guide', data: { who: 'sora' } }); return; } hanaTeach(r, top); };
    const shelf = kind => {
      r.talking = true; talkingTo = r;
      const K = [].concat(kind), b = K.includes('bond') ? soc.bondTalk(r) : { text: kind === 'study' ? 'なにを勉強する?' : 'なにして遊ぶ?', extra: [] };
      let ch = [...b.extra, ...items.filter(it => K.includes(it.k))];
      if (K.includes('bond')) ch = groupBond(ch, () => shelf(kind));   // 仲良くなる: 多いときは「あげる・話す・いっしょに」にまとめる
      else if (K.includes('play')) { const inv = ch.find(c => c.key === 'invite'); ch = [...ch.filter(c => c !== inv), ...(inv ? [inv] : [])]; }   // 遊び: その人のいつもの遊びが先、ほかの遊びはいちばん下
      hud.dialog({ name: r.def.name, role, text: b.text, choices: [...ch, { label: '← もどる', fn: top }] });
    };
    function groupBond(L, back) {
      const sub = (label, xs) => xs.length > 1 ? [{ label, fn: () => hud.dialog({ name: r.def.name, role, text: label.replace(/^\S+ /, '') + '…', choices: [...xs, { label: '← もどる', fn: back }] }) }] : xs;
      const st = L.filter(c => /ステータス/.test(c.label)), give = L.filter(c => /🎁|🧩|あげる|プレゼント|渡す/.test(c.label) && !st.includes(c));
      const talk = L.filter(c => c.key === 'chat' || /おしゃべり/.test(c.label)), tog = L.filter(c => ['follow', 'invite', 'date'].includes(c.key) || /一緒に歩|バイバイ|家においで|お出かけ|デート/.test(c.label));
      const play = L.filter(c => c.k === 'play'), rest = L.filter(c => ![st, give, talk, tog, play].some(g => g.includes(c)));
      return [...st, ...sub('🎁 あげる', give), ...sub('💬 話す', talk), ...sub('🚶 いっしょに', tog), ...rest, ...sub('🎮 遊ぶ', play)];
    }
    if (r.def.id === 'hana' && !ai.ready && !storage.get('hanaAi')) { storage.set('hanaAi', 1); hanaAi(r, top); }   // はな: はじめて話しかけたら、AIの登録の案内から
    else top();
    bus.emit('talk', { npc: r.def.id });
  }
  // ---- ことばノート(英語の単語・フレーズ・文を集める。この端末の中だけに保存) ----
  const esc2 = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const notes = storage.get('notes') || [];
  const saveNotes = () => { storage.set('notes', notes); bus.emit('notes', { count: notes.length }); };
  async function fillMeaning(n) {
    if (n.kind === 'sentence' || n.meaning || n.pending || !ai.ready) return;
    n.pending = true;
    try { n.meaning = await ai.explain(n.text, n.sentence); } catch (_) {} finally { n.pending = false; saveNotes(); }
  }
  // 会話で出会った言葉を、その日の記録に入れる(あしたの「前回のふりかえり」の一覧とフラッシュカードに出る)
  const logWord = (en, ja, kind, src) => { en = String(en || '').trim().slice(0, 160); if (en) opt.onEvent?.('app:event', { name: 'learn', data: { en, ja: String(ja || '').slice(0, 80), kind, src: src || 'chat' } }); };
  const seenLine = (en, ja) => logWord(en, ja, 'sentence', 'chat');   // 「訳」を見た文
  // 会話の終わりに、AIが「覚えると役立つ英語の表現」を最大5つ拾って、あしたのふりかえりに入れる(英語のやりとりが3往復以上のときだけ・1回だけ)
  const isEnText = t => { const en = (String(t).match(/[A-Za-z]/g) || []).length, ja = (String(t).match(/[\u3040-\u30ff\u4e00-\u9fff]/g) || []).length; return en >= 8 && en > ja * 2; };
  async function pickPhrases(r, hist) {
    if (!ai.ready || !hist) return;
    const enA = hist.filter(m => m.role === 'assistant' && isEnText(m.text)).length, enU = hist.filter(m => m.role === 'user' && isEnText(m.text)).length;
    if (Math.min(enA, enU) < 3 && enA < 4) return;
    const talk = hist.slice(-24).map(m => (m.role === 'user' ? 'Me: ' : r.def.name + ': ') + m.text).join('\n').slice(-5000);
    try {
      const out = await ai.chat({ system: 'You help a Japanese learner of English review a chat. From the conversation, pick up to 5 natural, reusable English expressions (phrases or short sentences, 2-8 words, as they appeared or in base form) worth remembering. Prefer everyday idioms and collocations over single easy words. Reply ONLY with JSON: [{"en":"...","ja":"自然な日本語の意味"}]', messages: [{ role: 'user', text: talk }], maxTokens: 600, maxChars: 2000 });
      const m = String(out).match(/\[[\s\S]*\]/); if (!m) return;
      const list = JSON.parse(m[0]).filter(x => x && x.en && /[A-Za-z]/.test(x.en)).slice(0, 5);
      list.forEach(x => logWord(String(x.en).trim(), String(x.ja || '').trim(), String(x.en).trim().split(/\s+/).length <= 4 ? 'word' : 'sentence', 'chat'));
      if (list.length) hud.toast(`📝 きょうの表現 ${list.length}こ を、ふりかえりに入れたよ`);
    } catch (e) { }
  }
  // ---- 自分のステータス(RPG風): 英語の経験値と、町での歩み ----
  const PLV = [0, 50, 150, 300, 500, 800, 1200, 1700, 2300, 3000, 4000, 5500, 7500, 10000];
  function myStatus() {
    const E = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const words = notes.filter(n => n.kind === 'word').length, phr = notes.filter(n => n.kind !== 'word').length, usedN = notes.filter(n => n.used).length, metN = met.size;
    const exp = words * 10 + phr * 10 + notes.reduce((a, n) => a + (n.used || 0) * 20, 0) + metN * 2;
    let L = 0; while (L + 1 < PLV.length && exp >= PLV[L + 1]) L++;
    const lo = PLV[L], hi = PLV[L + 1], pct = hi == null ? 100 : Math.round((exp - lo) / (hi - lo) * 100);
    const fr = residents.list.map(r => ({ r, lv: social.level(r.def.id), g: social.gauge(r.def.id) })).filter(x => x.lv > 0).sort((a, b) => b.g.aff - a.g.aff);
    const recent = notes.slice(-8).reverse();
    if (!document.getElementById('tw-rpg-css')) { const st = document.createElement('style'); st.id = 'tw-rpg-css'; st.textContent = RPG_CSS; document.head.appendChild(st); }
    hud.panel(`<div class="rpg">
      <div class="rpg-head"><div class="rpg-hd">
        <div class="rpg-nm">${E(settings.name || 'あなた')}</div><div class="rpg-role">かまってチャンクTOWNの住人</div>
        <div class="rpg-lv"><span>Lv</span><b>${L + 1}</b><em>英語の経験値</em></div>
        <div class="rpg-bar"><i style="width:${pct}%"></i></div>
        <div class="rpg-exp">英語EXP ${exp}${hi != null ? ` <small>つぎのLvまで あと${hi - exp}</small>` : ' <small>さいこうLv!</small>'}</div></div></div>
      <div class="rpg-num"><div><small>📝 覚えた単語</small><b>${words}</b></div><div><small>💬 フレーズ・文</small><b>${phr}</b></div><div><small>✨ 使えた</small><b>${usedN}</b></div></div>
      <div class="rpg-num"><div><small>👀 出会った単語</small><b>${metN}</b></div><div><small>🤝 なかよし</small><b>${fr.length}</b></div><div><small>🪙 コイン</small><b>${wallet.get()}</b></div></div>
      <h4>🤝 なかよしの住人</h4>${fr.length ? `<div class="rpg-chips">${fr.slice(0, 12).map(x => `<span class="ok">${E(NPC_NAME[x.r.def.id] || x.r.def.name)}<small>Lv${x.g.lv} ${E(LV_NAME[x.lv])}</small></span>`).join('')}</div>` : '<p class="rpg-no">まだ いない(話しかけたり、プレゼントしたりしてみよう)</p>'}
      <h4>📝 さいきん覚えた</h4>${recent.length ? `<div class="rpg-chips">${recent.map(n => `<span>${E(n.text)}${n.used ? '<small>使えた</small>' : ''}</span>`).join('')}</div>` : '<p class="rpg-no">まだ ない(会話の英単語を押すと、ほぞんできるよ)</p>'}
      <p class="rpg-tip">EXPのもと: ほぞん+10、自分の英文で使う+20、新しい単語に出会う+2</p>
      <button class="rpg-x" data-x>とじる</button></div>`, e => { if (e.target.closest('[data-x]')) hud.closePanel(); });
  }
  // 相手の英語のセリフで、はじめて出会った単語(よく使うやさしい語はのぞく)。町の中で1語1回だけ数える
  const EASY = new Set('a an the i you he she it we they me him her us them my your his its our their mine yours this that these those is am are was were be been being do does did done have has had will would can could shall should may might must not no yes and or but so if then than because as at by for from in into of on to up out with about over after before again all any some more most very too also just only even still here there now when where what who whom whose which why how well oh ok okay hey hi hello thanks thank please sorry really much many lot lots little good great nice fine like love want need know think see look come go get got make made take say said tell let feel give put keep try one two three time day today tonight tomorrow yesterday thing things something anything nothing everything someone people way back down off own same other another each every both few new old big small first last long right sure maybe yeah wow fun let\'s it\'s i\'m don\'t you\'re that\'s can\'t i\'ll we\'re what\'s'.split(' '));
  const met = new Set(storage.get('metWords') || []);
  const metWords = en => {
    const out = [];
    for (const m of String(en).toLowerCase().match(/[a-z][a-z'’-]*/g) || []) { const w = m.replace(/[’]/g, "'").replace(/'s$/, ''); if (w.length < 3 || EASY.has(w) || met.has(w) || notes.some(n => n.text.toLowerCase() === w)) continue; met.add(w); out.push(w); }
    if (out.length) storage.set('metWords', [...met].slice(-5000)); return out;
  };
  // 自分が打った英文に、ほぞんした単語・フレーズが入っていたら「使えた」として数える
  const usedWords = t => {
    const low = ' ' + String(t).toLowerCase().replace(/[^a-z0-9'’ -]+/g, ' ').replace(/\s+/g, ' ') + ' ', out = [];
    for (const n of notes) { if (n.kind === 'sentence') continue; const k = n.text.toLowerCase().trim(); if (k.length > 1 && /^[a-z]/.test(k) && low.includes(' ' + k + ' ')) { n.used = (n.used || 0) + 1; out.push(n.text); } }
    if (out.length) saveNotes(); return out;
  };
  function addNote({ kind, text, sentence, npc, meaning }) {
    const key = text.trim().toLowerCase(), hit = notes.find(n => n.kind === kind && n.text.toLowerCase() === key);
    if (hit) { hit.count = (hit.count || 1) + 1; hit.npc = npc; saveNotes(); logWord(hit.text, hit.meaning, kind === 'sentence' ? 'sentence' : 'word', 'chat'); return `「${text}」をもう一度ほぞん(×${hit.count})`; }
    const n = { id: 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), kind, text: text.trim(), sentence, npc, date: new Date().toLocaleDateString('ja-JP'), count: 1, meaning: meaning || '' };
    notes.push(n); saveNotes(); fillMeaning(n);
    logWord(n.text, n.meaning, kind === 'sentence' ? 'sentence' : 'word', 'chat');
    opt.onEvent?.('note', { kind, text: n.text, meaning: n.meaning, npc });   // 組み込み先の勉強ノートにも入れる
    return `「${text}」をノートに入れたよ`;
  }
  // ---- 住人との仲(プレゼント・頼みごと)・調べる・宝探し ----
  const sparkles = createSparkles(scene, finds);
  social.onInfo = finds.onChange = () => opt.onEvent?.('app:event', { name: 'snap', data: townSnap() });   // 勉強ノートの「町のひみつ」を、ふえるたびに最新にする
  setTimeout(() => social.onInfo(), 3000);
  // ---- ハートの倍率: 今日クリアしたメインゲームの種類・有料会員・なかよしウィーク(・特別な人は social の中) ----
  const BOND_WEEKS = [];   // なかよしウィーク(全員):{ from: '2027-01-10', to: '2027-01-16' } のように足す(日本時間の日付)
  const bondWeek = () => { try { const t = JSON.parse(localStorage.getItem('town:bondWeek') || '0'); if (t && t > Date.now()) return true; } catch (e) { } const d = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10); return BOND_WEEKS.some(w => d >= w.from && d <= w.to); };
  const paidReal = () => { try { return !!opt.member?.paid?.(); } catch (e) { return false; } };
  social.setBoost({ variety: () => { try { return opt.variety?.() || 1; } catch (e) { return 1; } }, paid: paidReal, week: bondWeek });
  let lastVar = social.varietyMult(), weekSaid = false; try { social.refreshBoost(); } catch (e) { }
  const boostCheck = () => {   // ゲームから戻ったとき: 種類がふえていたら、今日の分をさかのぼって上げる
    try { const v = social.varietyMult(), add = social.refreshBoost(), tot = Object.values(add).reduce((a, b) => a + b, 0);
      if (bondWeek() && !weekSaid) { weekSaid = true; setTimeout(() => hud.toast('💗 なかよしウィーク開催中! ハートが ×2'), 2500); }
      if (v > lastVar) hud.toast(`💗 今日のハート ×${v}!${v < 4 ? `(あと${4 - v}種類で ×4)` : '(最大!)'}${tot ? ` みんなとのなかよし +${tot}` : ''}`); lastVar = v; } catch (e) { }
  };
  const soc = createSocialUI({ openMerge: () => openApp('merge'), hud, wallet, audio, addNote, paid: paidReal, bondWeek,
    onAllFound: () => {   // きょうのかくしもの、ぜんぶ見つけた! → 見つけた言葉を英ラボで使ってみるか聞く(断れる)
      const list = finds.dailyFound().filter(s => ['word', 'phrase', 'proverb', 'passage'].includes(s.kind)).map(s => ({ en: s.c[0], ja: s.c[1], sen: s.kind === 'passage' || s.kind === 'proverb' || /[.!?]$/.test(s.c[0]) }));
      if (!list.length) return;
      hud.dialog({ name: '🎉 ぜんぶ見つけた!', role: 'きょうのかくしもの', text: `きょうのかくしもの ${list.length}こ、ぜんぶ見つけたね! 見つけた言葉を、英ラボで文にして使ってみる?`, choices: [
        { label: '🧠 使ってみる', fn: () => opt.onEvent?.('app:event', { name: 'eigo', data: { open: true, label: '拾い物', items: list.map((x, i) => ({ en: x.en, ja: x.ja, kind: x.sen ? 'sentence' : '', play: i === 0 })) } }) },
        { label: 'あとで', fn: () => { } }] });
    }, startDate: r => special(r, () => startDate(r)), invite: r => doAct(r, { act: 'invite' }), setRain: () => { curWx = weather.now(); env.setAmbient(curWx); }, areaName: (x, z) => city.areaName(x, z), getMe: () => me, canAct: () => started && !appHost.current && !hud.busy, ai, player: () => settings.name || 'あなた' });
  // 「宝を隠す」は、せってい →「運営」タブの中
  const townSnap = () => { const got = finds.treasures(); return { info: social.info(), tre: TREASURES.map(t => ({ i: t[0], n: t[1], g: got.includes(t[1]) })), at: Date.now() }; };   // 勉強ノートの「町のひみつ」に渡す
  function openNoteBook() {
    if (!started || appHost.current || hud.busy) return;
    input.clear(); audio.play('tap');
    if ((opt.features || []).includes('study')) { opt.onEvent?.('app:event', { name: 'study', data: { tab: 'note', sec: 'words', snap: townSnap() } }); return; }   // 勉強ノートにまとめた(単語・表現・文は、ふだんから勉強ノートへ入っている)
    openNotes({
      hud, getNotes: () => notes, getInfo: () => social.info(), getTreasures: () => ({ got: finds.treasures(), all: TREASURES }),
      onDelete: id => { const i = notes.findIndex(n => n.id === id); if (i >= 0) { notes.splice(i, 1); saveNotes(); } },
      onMeaning: async id => { const n = notes.find(x => x.id === id); if (n) await fillMeaning(n); },
    });
  }

  // ---- すれ違いざまの、英語ひとこと(日本語のヒント。キャラごとに決まったセリフを使いまわす) ----
  let tipCool = 20 + Math.random() * 20;
  const tipCoolNpc = {};
  function tipUpdate(dt) {
    tipCool -= dt;
    for (const k in tipCoolNpc) tipCoolNpc[k] -= dt;
    if (!settings.tips || tipCool > 0 || hud.busy || appHost.current || !started) return;
    for (const r of residents.list) {
      const tips = r.def.tips; if (!tips || !r.ch.root.visible || r.talking || r.speed < 0.3 || (tipCoolNpc[r.def.id] || 0) > 0) continue;
      if (Math.hypot(r.ch.root.position.x - me.x, r.ch.root.position.z - me.z) > 3.2) continue;
      r.tipIdx = ((r.tipIdx ?? Math.floor(Math.random() * tips.length)) + 1 + Math.floor(Math.random() * 2)) % tips.length;
      hud.say('npc:' + r.def.id, tips[r.tipIdx], 5);
      tipCool = 40 + Math.random() * 60; tipCoolNpc[r.def.id] = 180;
      break;
    }
  }
  // ---- おとなトーク(18歳以上の自己申告)。きわどい冗談や本音の会話をAIにゆるす。性的な描写などは、いつも禁止 ----
  const ageOf = ds => { const b = new Date(ds); if (isNaN(b)) return -1; const n = new Date(); let a = n.getFullYear() - b.getFullYear(); if (n.getMonth() < b.getMonth() || (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())) a--; return a; };
  const ageOk = () => !!settings.birth && ageOf(settings.birth) >= 18;
  function openAdultSetup() {
    const pn = hud.panel(`<h2>おとなトーク</h2>
      <p class="tw-note">18歳以上の人だけが使えます。オンにすると、住人が(キャラの性格に合う範囲で)ブラックジョークや皮肉、お酒・恋愛、ライトなお色気トークなどにも乗ります。ただし、露骨な性描写や、暴力・差別・違法行為のくわしい話は、いつもしません。ゆず(見習い)とチャンクくんは、この設定とは関係なく、いつもの会話です。</p>
      <p class="tw-note">生年月日はこの端末の中だけに保存して、どこにも送りません。年齢の確認はできないので、自己申告です。</p>
      <div class="tw-row">生年月日<span class="tw-bd" style="display:flex;gap:6px;align-items:center"><input class="tw-by" inputmode="numeric" maxlength="4" placeholder="1990" style="width:4.2em;font-size:16px;text-align:center"> 年 <input class="tw-bm" inputmode="numeric" maxlength="2" placeholder="5" style="width:2.6em;font-size:16px;text-align:center"> 月 <input class="tw-bdd" inputmode="numeric" maxlength="2" placeholder="1" style="width:2.6em;font-size:16px;text-align:center"> 日</span></div>
      <p class="tw-note tw-adult-msg">いまは ${settings.adult && ageOk() ? 'オン' : 'オフ'} です。</p>
      <div class="tw-actions"><button class="tw-btn main" data-ad="on">オンにする</button><button class="tw-btn" data-ad="off">オフにする</button><button class="tw-btn" data-ad="close">とじる</button></div>`);
    const msg = pn.querySelector('.tw-adult-msg'), iy = pn.querySelector('.tw-by'), im = pn.querySelector('.tw-bm'), id = pn.querySelector('.tw-bdd');
    const [py, pm, pd] = (settings.birth || '').split('-'); iy.value = py || ''; im.value = pm ? +pm : ''; id.value = pd ? +pd : '';
    [iy, im, id].forEach((el, i, arr) => {
      el.addEventListener('keydown', e => e.stopPropagation());
      el.addEventListener('input', () => { el.value = el.value.replace(/\D/g, ''); if (el.value.length >= el.maxLength && arr[i + 1]) arr[i + 1].focus(); });   // 入れ終わったら、次の欄へ
    });
    const birthStr = () => {   // 正しい日付なら「年-月-日」、そうでなければ ''
      const y = +iy.value, m = +im.value, d = +id.value; if (!y || !m || !d || y < 1900) return '';
      const t = new Date(y, m - 1, d); if (t.getFullYear() !== y || t.getMonth() !== m - 1 || t.getDate() !== d) return '';
      return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    };
    const inp = { get value() { return settings.birthLock && settings.birth ? settings.birth : birthStr(); } };
    if (settings.birthLock && settings.birth) [iy, im, id].forEach(el => { el.disabled = true; });   // 誕生日はとうろくずみ(変えられない)
    pn.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.ad === 'close') return hud.closePanel();
      if (b.dataset.ad === 'off') { settings.adult = 0; save(); msg.textContent = 'オフにしました。'; return; }
      if (b.dataset.ad === 'on') {
        if (!inp.value || ageOf(inp.value) < 0) { msg.textContent = '生年月日を、年・月・日の順に数字で入れてね。'; return; }
        if (ageOf(inp.value) < 18) { settings.adult = 0; if (!settings.birthLock) settings.birth = ''; save(); msg.textContent = '18歳未満の人は使えません。'; return; }
        settings.birth = inp.value; settings.birthLock = 1; settings.adult = 1; save(); msg.textContent = 'オンにしました。';
      }
    });
  }
  // メニューの「act」:大喜利・格言・オカリナ(アプリを開かない、住人ならではのあそび)
  // デート・家に誘うなどの特別なことは、マージで渡した「とっておきの品」が1つ要る(ダイヤでも可)
  const SPECIAL_GEMS = 3;   // 仮: ダイヤの値段は、あとでまとめて決める
  function special(r, go) {
    const id = r.def.id; if (!PREFS[id] || social.admin() || social.useCredit(id)) { go(); return; }
    const gm = opt.gems; r.talking = true; talkingTo = r;
    hud.dialog({ name: r.def.name, role: r.def.role, text: 'それは特別なことだから、とっておきの品がほしいな。マージゲームで、ほしがってる高めの品を渡してくれたら…!', choices: [{ label: '🧩 マージゲームへ', fn: () => { r.talking = false; openApp('merge'); } }, ...(gm ? [{ label: `💎${SPECIAL_GEMS}で今回だけ`, fn: () => { if (gm.get() >= SPECIAL_GEMS && gm.spend(SPECIAL_GEMS)) { hud.setCoins(wallet.get(), gemsNow()); go(); } else { hud.toast('ダイヤが足りないよ'); r.talking = false; } } }] : []), { label: 'やめる', fn: () => { r.talking = false; } }] });
  }
  function doAct(r, m) {
    if ((m.act === 'date' || m.act === 'invite') && !m._ok) { special(r, () => doAct(r, { ...m, _ok: 1 })); return; }
    if (m.act === 'consult' || m.act === 'soranote') { r.talking = true; talkingTo = r; input.clear(); soraNote(r); return; }
    if (m.act === 'follow') { if (!r.follow && residents.list.some(o => o !== r && isComp(o) && o.follow)) { hud.dialog({ name: r.def.name, role: r.def.role, text: VOICE[r.def.id]?.inviteBusy || 'いま ほかの人と一緒みたいだから、また今度ね!' }); return; } hanaFollow(r, !r.follow); return; }
    if (m.act === 'teach') { teachTopic(r, m.topic); return; }
    if (m.act === 'date') { startDate(r); return; }
    if (m.act === 'invite') { if (env.hour >= 21 || env.hour < 5) { hud.dialog({ name: r.def.name, role: r.def.role, text: VOICE[r.def.id]?.inviteLate || '今日はもう遅いから、また今度ね!' }); return; } if (!r.follow && residents.list.some(o => o !== r && isComp(o) && o.follow)) { hud.dialog({ name: r.def.name, role: r.def.role, text: 'いま ほかの人と一緒みたいだから、また今度ね!' }); return; } hanaFollow(r, true, true); r.hold = false; hud.dialog({ name: r.def.name, role: r.def.role, text: VOICE[r.def.id]?.inviteOk || 'え、いいの? 行く行く!' }); setTimeout(() => { hud.closeDialog?.(); openApp('home', {}); }, 900); return; }
    if (m.act === 'ogiri') {
      r.talking = true; talkingTo = r; input.clear();   // 大喜利をしている間は、その場にいる
      const go = () => openOgiri({ hud, ai, bus, def: r.def, getEn: () => ({ on: !!settings.en, level: settings.enLevel }), setEn: v => { settings.en = v.on ? 1 : 0; save(); bus.emit('lang', { on: !!settings.en }); } });
      if (ai.ready) go(); else openAiSetup({ hud, ai, onDone: go });
    } else if (m.act === 'quote') showQuote(r);
    else if (m.act === 'harmonica') { audio.unlock(); const tune = audio.pickTune(env.hour), t = audio.play('harmonica', tune) || { sec: 7.6, name: '' }; r.harpT = t.sec; hud.say('npc:' + r.def.id, `♪ ${t.name} ♪`, Math.min(12, t.sec)); }
  }
  function showQuote(r) {
    const qs = r.def.quotes; let i = Math.floor(Math.random() * qs.length); if (i === r.qi) i = (i + 1) % qs.length; r.qi = i;
    const q = qs[i], en = !!settings.en;
    r.talking = true; talkingTo = r; input.clear();
    const choices = [];
    if (en) choices.push({ label: 'ことばノートに入れる', fn: () => hud.toast(addNote({ kind: 'phrase', text: q.en, sentence: `${q.who}の言葉`, meaning: q.ja, npc: r.def.name })) });
    choices.push({ label: 'もうひとつ聞く', fn: () => showQuote(r) });
    hud.dialog({ name: r.def.name, role: r.def.role, text: en ? `"${q.en}"(${q.ja}) ― ${q.who}。${q.note}` : `「${q.ja}」― ${q.who}。${q.note}`, choices });
  }
  function startChat(r, first, situation, forceEn) {
    if (r.def.free) return freeChat(r, first, situation);
    const hist = []; ai.warm();
    r.talking = true; talkingTo = r; input.clear();
    const enS = () => !!(forceEn || (settings.en && settings.enShort));   // ふだんの短いおしゃべりは、設定で英語にできる(みじかい返事だと不自然になりやすいので、はじめは日本語)
    openChat({
      hud, bus, name: r.def.name, role: r.def.role, first, meName: settings.name || 'あなた', onClose: () => { soc.remember(r, hist); pickPhrases(r, hist); },
      getEn: () => ({ on: enS(), level: settings.enLevel }),
      setEn: v => { if (v.on) { settings.en = 1; settings.enShort = 1; } else settings.en = 0; settings.enLevel = v.level; save(); bus.emit('lang', { on: !!settings.en }); },
      translate: text => ai.translate(text),
      saveNote: it => addNote({ ...it, npc: r.def.name }), bond: n => social.addAff(r.def.id, n),
      onSeen: seenLine, onUsed: usedWords, onMet: metWords,
      ask: async (t, onPart) => {
        hist.push({ role: 'user', text: t.slice(0, 80) });
        const H = Math.floor(env.hour), M = Math.floor((env.hour % 1) * 60);
        const system = buildSystem({ npc: r.def, player: settings.name || 'あなた', hourText: `${H}時${M}分`, periodText: PERIOD[period(env.hour)], place: city.areaName(r.ch.root.position.x, r.ch.root.position.z), english: enS() ? settings.enLevel : '', adult: ageOk() && !!settings.adult && r.def.adultTalk !== false }) + (memory.prompt(r.def.id, settings.name || 'あなた') ? '\n' + memory.prompt(r.def.id, settings.name || 'あなた') : '');
        try {
          const out = await ai.chat({ system, messages: [{ role: 'assistant', text: first }, ...hist.slice(-6)], onDelta: onPart, adult: ageOk() && !!settings.adult && r.def.adultTalk !== false, ...(enS() ? { maxChars: 300, maxTokens: 300 } : { maxChars: (r.def.maxChars || 90) + 240, maxTokens: (r.def.maxTokens || 160) + 200 }) });
          const shown = out.split('|||')[0].trim();   // 英語・日本語の両方が入っている。履歴とふきだしには、話した側だけを使う
          hist.push({ role: 'assistant', text: shown });
          hud.say('npc:' + r.def.id, shown.length > 46 ? shown.slice(0, 44) + '…' : shown, 4);
          return out;
        } catch (e) { hist.pop(); throw e; }
      },
    });
  }
  // ---- そら君ノート(英語の相談) ----
  function soraNote(r) {
    openSoraNote({
      hud, ai, storage, level: settings.enLevel,
      onNote: it => { const m = addNote({ ...it, npc: 'そら' }); hud.toast(m); return m; },
      onSay: t => hud.say('npc:sora', t, 4),
      onDaily: () => opt.onEvent?.('app:event', { name: 'daily' }),
      openSetup: done => openAiSetup({ hud, ai, onDone: done }),
      games: [
        { label: '🎮 チャンクボックス', fn: () => openApp('gamebox', {}) },
        { label: '📒 ことばノート', fn: () => openNoteBook() },
        ...((opt.features || []).includes('study') ? [{ label: '📚 勉強部屋', fn: () => opt.onEvent?.('app:event', { name: 'study', data: { snap: townSnap() } }) }] : []),
      ],
    });
  }
  // ---- はな: チュートリアルの入口(「なにについて知りたいの?」→ 選ぶと、そのチュートリアルへ) ----
  const hanaSay = (text, choices, r, bare) => { hud.dialog({ name: 'はな', role: r ? (PREFS.hana ? `${r.def.role} ・ ${soc.heart('hana')}` : r.def.role) : '', text, choices, face: 'hana', bare }); if (r) { r.talking = true; talkingTo = r; } };   // 先に会話を出す(出すとき前の会話を閉じて「話し中」が外れるので、そのあとで付ける)
  function hanaTeach(r, back) {
    hanaSay('なにについて知りたいの?', [
      { label: '🔑 AIの登録', fn: () => hanaAi(r, () => hanaTeach(r, back)) },
      { label: '🚶 町の歩き方', fn: () => { r.talking = false; talkingTo = null; movePractice(4); } },
      { label: '🔘 画面のボタン', fn: () => iconTour(r) },
      { label: '🤝 なかよし・ステータス', fn: () => teachTopic(r, 'bond') },
      { label: '🔍 探す・📷 写真', fn: () => teachTopic(r, 'find') },
      { label: '🎣 釣り', fn: () => teachTopic(r, 'fishing') },
      { label: '🏠 家のこと', fn: () => openApp('home', { coach: true }) },
      { label: '🧩 マージゲーム', fn: () => openApp('merge', { coach: 'choco', coachName: '大喜利チョコ' }) },
      ...(back ? [{ label: '← もどる', fn: back }] : [])], r);
  }
  // ---- 住人が教えるチュートリアル: セリフを1つずつ。sel があれば光らせ、wait なら「そのボタンを押す」まで待つ(押しても動かさない) ----
  const TEACH = {
    bond: [
      { t: '住人と話すと「なかよし度(♥)」が少しずつ上がるよ。毎日ちょっとずつ話しかけてみてね。' },
      { t: 'いちばん上がるのはプレゼント! 話しかけて「仲良くなる」→「プレゼントする」で、カフェの品や、マージで作った品をわたせるの。好きな物だと、どーんと上がるよ。' },
      { t: 'なかよし度でLvが上がると、デートや、家に呼ぶみたいな、特別なことができるようになるよ。' },
      { t: '右下の⚙を押してみて!', sel: '.tw-menu', pass: 'open' },
      { t: '「わたしのステータス」を押すと、あなたの英語のLvや、覚えた単語の数が見られるよ。押してみて!', sel: '[data-mystat]', pass: 'close' },
      { t: '「仲良くなる」→「ステータス」で、その人のLv・♥のゲージ・好み・できることが見られるの。わたしのを見せるね!', end: r => soc.statusPanel && soc.statusPanel(r) },
    ],
    find: [
      { t: 'まずは「探す」。このボタンを押してみて!', sel: '.tw-find', pass: 'close' },
      { t: '町のどこかに、英語のカードや宝物がかくれてるの。ヒントを見て歩くと、見つかるよ。見つけたら、図鑑に入るんだ。' },
      { t: 'つぎは写真。📷を押して、1枚撮ってみて!', sel: '.tw-photo', pass: 'close' },
      { t: 'いい写真だね! 好きな角度で町や住人を撮れるよ。ピンチで寄ったり、ドラッグで見上げたりしてみてね。撮った写真はアルバムに残るよ。' },
    ],
    fortune: [
      { t: 'ようこそ。わたしの占いは、星とタロットで、あなたの今日を見るものよ。' },
      { t: '「🔮 占ってもらう」で、カードを引いてもらえるわ。カードには英語の言葉がそえてあるの。意味といっしょに覚えると、忘れにくいわよ。' },
      { t: '正位置と逆位置で、意味が変わるの。占いの結果は、毎日ちがうわ。' },
      { t: '…わたしが町にいない日は、占えないの。会えた日を大切にしてね。', ask: { label: '🔮 占ってもらう', fn: () => openApp('fortune') } },
    ],
    shop: [
      { t: 'いらっしゃい。うちの店のこと、教えようか。' },
      { t: '「お店を見る」で、町で使える物が買える。家具やおみやげ、プレゼント用の品もあるよ。' },
      { t: 'お代はコイン。コインは、ゲームや勉強をすると、たまっていくんだ。右上で今いくら持っているか見られるよ。', sel: '.tw-coins' },
      { t: '買い物で英語を使ってみたいなら、「How much is this?」(これはいくら?)って聞いてくれてもいいよ。', ask: { label: 'お店を見る', fn: () => openApp('shop') } },
    ],
  };
  function teachTopic(r, topic) {
    if (topic === 'shop') { r.talking = false; if (talkingTo === r) talkingTo = null; hud.closeDialog && hud.closeDialog(); openApp('shop', { coach: true }); return; }   // お店の案内は、お店の中(本物のカゴ・買い物をしながら)
    if (topic === 'fishing') { r.talking = false; if (talkingTo === r) talkingTo = null; hud.closeDialog && hud.closeDialog(); openApp('fishing', { coach: true }); return; }   // 釣りの案内は、釣りアプリの中(本物の釣りをしながら)
    const list = TEACH[topic] || [], nm = r.def.id === 'hana' ? 'はな' : (r.def.name || ''), face = r.def.id;
    let i = 0, lit = null, cap = null;
    const R = s => root.querySelector(s) || document.querySelector(s);
    const mark = el => { lit && lit.classList.remove('tw-hl'); lit = el; lit && lit.classList.add('tw-hl'); };
    const unwait = () => { if (cap) { document.removeEventListener('pointerdown', cap.pd, true); document.removeEventListener('click', cap.ck, true); cap = null; } };
    const stop = () => { unwait(); mark(null); r.talking = false; if (talkingTo === r) talkingTo = null; hud.closeDialog && hud.closeDialog(); };
    const say = (text, choices, bare) => { hud.dialog({ name: nm, role: '', text, choices, face, bare }); r.talking = true; talkingTo = r; };
    const next = () => {
      unwait();
      if (i >= list.length) { stop(); return; }
      const st = list[i++], last = i >= list.length, el = st.sel ? R(st.sel) : null;
      mark(el && el.offsetParent ? el : null);
      if (st.pass && lit) {
        say(st.t, [{ label: 'とばす ▶▶', fn: stop }], true);
        const target = lit, mode = st.pass;
        const pd = e => {
          if (!target.contains(e.target)) return;
          unwait(); mark(null); hud.closeDialog && hud.closeDialog(); r.talking = false; if (talkingTo === r) talkingTo = null;   // 会話の窓があると、押しても動かないので、押した瞬間に閉じる(そのあと本物のボタンが動く)
          const q = '.tw-panel,.tw-shot', t0 = Date.now(); let seen = false;
          const iv = setInterval(() => {
            const on = !!document.querySelector(q);
            if (on) seen = true;
            if (mode === 'open' ? seen : (seen && !on) || (!seen && Date.now() - t0 > 2500)) { clearInterval(iv); setTimeout(next, 400); }
          }, 250);
        };
        cap = { pd, ck: () => { } }; setTimeout(() => { if (cap && cap.pd === pd) document.addEventListener('pointerdown', pd, true); }, 0);
        return;
      }
      if (st.wait && lit) {
        say(st.t, [{ label: 'とばす ▶▶', fn: stop }], true);
        const pd = e => { if (!lit || !lit.contains(e.target)) return; e.preventDefault(); e.stopPropagation(); next(); };
        const ck = e => { if (lit && lit.contains(e.target)) { e.preventDefault(); e.stopPropagation(); } };
        cap = { pd, ck }; setTimeout(() => { if (cap && cap.pd === pd) { document.addEventListener('pointerdown', pd, true); document.addEventListener('click', ck, true); } }, 0);
        return;
      }
      const ch = last ? [...(st.ask ? [{ label: st.ask.label, fn: () => { stop(); st.ask.fn(); } }] : []), { label: st.end ? '見せて!' : 'わかった!', fn: () => { if (st.end) { stop(); st.end(r); } else stop(); } }]
        : [{ label: 'つぎへ ▶', fn: next }, { label: 'とばす', fn: stop }];
      say(st.t, ch);
    };
    next();
  }
  // 画面のボタン: 押されたボタンについてだけ教える(押しても、そのボタンは動かない)。「もういい」でおわり
  function iconTour(r) {
    const R = s => root.querySelector(s) || document.querySelector(s);
    const S = [
      ['.tw-clock', '町の時間だよ。時間によって、住人のいる場所や、空の色が変わるの。'],
      ['.tw-coins', 'コイン。ゲームや勉強でたまって、お店やマージゲームで使えるよ。'],
      ['.tw-find', '「探す」で、行きたい場所や住人を探して、すぐに行けるよ。'],
      ['.tw-lang', '📒 ノート。町で集めた英語の言葉が入っているよ。'],
      ['.tw-appsbtn', '🎮 ぜんぶの入口。町の遊びや勉強に、ここからすぐ行けるの。'],
      ['.tw-homebtn', '🏠 自分の家に、すぐもどれるよ。'],
      ['.tw-photo', '📷 写真をとれるよ。みんなと記念写真もとってね!'],
      ['.tw-daily', '🌙 今日はここまで。今日やったことを、ふりかえれるよ。'],
      ['.tw-menu', '⚙ 設定。音の大きさや、AIのキーなどを変えられるよ。'],
      ['[data-e="wave"]', '👋 手をふるよ。近くの住人に、あいさつできるの。'],
      ['[data-e="say"]', '💬 ひとこと。頭の上に、ひとこと出して話せるよ。'],
      ['#twToday', '「今日なにする?」を押すと、そらが、今日やることを一緒に考えてくれるよ。'],
    ].filter(x => { const el = R(x[0]); return el && el.offsetParent !== null; });
    let lit = null, on = true, skip = null;
    const mark = el => { lit && lit.classList.remove('tw-hl'); lit = el; lit && lit.classList.add('tw-hl'); };
    const end = () => { on = false; mark(null); skip && skip.remove(); skip = null; document.removeEventListener('pointerdown', cap, true); document.removeEventListener('click', cap, true); try { hud.closeDialog(); } catch (e) { } };
    function cap(e) {
      if (!on) return;
      if (e.target.closest('.tw-dialog,.tw-tourskip')) return;
      const hit = S.find(x => { const el = R(x[0]); return el && el.contains(e.target); });
      if (!hit) return;
      e.stopPropagation(); e.preventDefault();   // 押したボタンは動かさない
      if (e.type === 'pointerdown') { mark(R(hit[0])); hanaSay(hit[1] + '\n\n他のボタンも知りたい?押してくれたら説明するね。', [], r, true); }   // 押した瞬間に説明(セリフの途中でも)
    }
    skip = document.createElement('button'); skip.className = 'tw-tourskip'; skip.textContent = 'とばす ▶▶';
    skip.style.cssText = 'position:fixed;right:12px;top:calc(64px + env(safe-area-inset-top,0px));z-index:200;border:2px solid #fff;border-radius:999px;background:#1d2340dd;color:#fff;font:800 13px inherit;padding:8px 16px;pointer-events:auto';
    skip.onclick = e => { e.stopPropagation(); end(); };
    root.appendChild(skip);
    document.addEventListener('pointerdown', cap, true); document.addEventListener('click', cap, true);
    hanaSay('どのボタンのことを知りたい?\n好きなボタンを押してみて!', [], r, true);
  }
  // AIの登録: ページへ飛ぶ → キーを作る → コピー → もどってきたら[はりつける]で入れる(キーの形から会社を見分ける)
  const keyProv = k => /^AIza[0-9A-Za-z_\-]{20,}$/.test(k) ? 'gemini' : /^sk-ant-/.test(k) ? 'claude' : /^sk-[A-Za-z0-9_\-]{20,}/.test(k) ? 'openai' : null;
  function hanaAi(r, back) {
    const me = settings.name || 'あなた', P = PROVIDERS.gemini;
    let waiting = false;
    const onVis = () => { if (document.visibilityState === 'visible' && waiting) { waiting = false; pasteAsk('おかえり! キーはコピーできた?\n「はりつける」を押してね。'); } };
    const stopWait = () => { waiting = false; document.removeEventListener('visibilitychange', onVis); };
    const later = { label: 'あとで', fn: () => { stopWait(); hanaSay('うん、いつでも言ってね! わたしに「教えて」って話しかければ、また案内するよ。', [], r); } };
    function pasteAsk(text) {
      hanaSay(text, [{ label: '📋 はりつける', fn: paste }, { label: '🔗 もう一度ページを開く', fn: openPage }, { label: '✏️ 自分で入れる', fn: () => { stopWait(); openAiSetup({ hud, ai, onDone: done }); } }, later], r);
    }
    function openPage() {
      try { window.open(P.keyUrl, '_blank', 'noopener'); } catch (e) { }
      waiting = true; document.removeEventListener('visibilitychange', onVis); document.addEventListener('visibilitychange', onVis);
      pasteAsk('キーをコピーできたら、ここにもどってきてね!\n待ってるよ。');
    }
    async function paste() {
      stopWait(); let k = '';
      try { k = ((await navigator.clipboard.readText()) || '').trim(); } catch (e) { }
      if (!k) { hanaSay('ごめんね、コピーしたものを読めなかったの。\n「自分で入れる」の欄を長押しして、貼り付けてみて。', [{ label: '✏️ 自分で入れる', fn: () => openAiSetup({ hud, ai, onDone: done }) }, later], r); return; }
      const pv = keyProv(k);
      if (!pv) { pasteAsk('うーん、それはキーじゃないみたい。\nキーの横の「コピー」のマークを押してから、もう一度はりつけてね。'); return; }
      ai.configure({ provider: pv, key: k });
      hanaSay('つないでみるね……', [], r);
      try {
        await ai.chat({ system: 'あなたは町の住人です。日本語で、10文字ほどであいさつしてください。', messages: [{ role: 'user', text: 'こんにちは' }], maxTokens: 60, test: true });
        done();
      } catch (e) { pasteAsk(`つながらなかったみたい……\n(${String(e && e.message || e).slice(0, 60)})\nもう一度コピーして、はりつけてみて。`); }
    }
    function done() { stopWait(); audio.play('open'); hanaSay(`やったー! 登録できたよ、${me}!\nこれで、町のみんなと自由におしゃべりできるね。`, back ? [{ label: 'ありがとう!', fn: back }] : [], r); }
    hanaSay(`ねえ${me}、AIって知ってる?\nAIを登録すると、町のみんなと、自由におしゃべりできるの!`, [{ label: 'つぎへ', fn: () =>
      hanaSay('それだけじゃないよ。英語が自然かどうか見てくれたり、例文を作ってくれたり……いろんな便利なことが、AIでできるんだ。\nだから、がんばって登録してね!', [{ label: 'やってみる!', fn: () =>
        hanaSay(`使うのは「Gemini」(Google)がおすすめ。無料で使えるよ。\n① 下のボタンで、ページを開く\n② Googleでログインして「APIキーを作成」を押す\n③ できたキーの横の、コピーのマークを押す\n④ ここに、もどってくる`, [{ label: '🔗 ページを開く', fn: openPage }, later], r) }, later], r) }, later], r);
  }
  // ---- いっしょに出かける住人(はなちゃん・そら君):自由なおしゃべり(決まりごとを足さない)、手をつないで歩く、デート、家に招く ----
  // いっしょに歩く・家に呼べる人:はな・そら、と、デートできるようになった人(好感度でデートが開いた住人)
  const isComp = r => !!(r.def.companion || social.has(r.def.id, 'date'));
  const compOf = () => residents.list.find(x => isComp(x) && x.follow);
  const say1 = (r, arr, sec = 3) => hud.say('npc:' + r.def.id, Array.isArray(arr) ? arr[Math.floor(Math.random() * arr.length)] : arr, sec);
  function freeChat(r, first, situation, low) {
    const hist = []; ai.warm();
    r.talking = true; talkingTo = r; input.clear();
    openChat({
      hud, bus, name: r.def.name, role: r.def.role, first, meName: settings.name || 'あなた', maxLen: 400, low, onClose: () => { soc.remember(r, hist); pickPhrases(r, hist); },
      onSeen: seenLine, onUsed: usedWords, onMet: metWords,
      getEn: () => ({ on: !!settings.en, level: settings.enLevel }),
      setEn: v => { settings.en = v.on ? 1 : 0; settings.enLevel = v.level; save(); bus.emit('lang', { on: !!settings.en }); },
      translate: text => ai.translate(text),
      saveNote: it => addNote({ ...it, npc: r.def.name }), bond: n => social.addAff(r.def.id, n),
      ask: async (t, onPart) => {
        hist.push({ role: 'user', text: t });
        const H = Math.floor(env.hour), M = Math.floor((env.hour % 1) * 60), place = city.areaName(me.x, me.z);
        const sit = situation || (r.follow ? `いま「${settings.name || 'あなた'}」と${r.hold ? '手をつないで' : ''}一緒に町を歩いている。場所は${place}。` : `いま町の${place}で、「${settings.name || 'あなた'}」に話しかけられた。`);
        const system = [
          `あなたは「${r.def.name}」。${r.def.personaOut || r.def.persona}`,
          `季節は${({ spring: '春', summer: '夏', autumn: '秋', winter: '冬' })[seasons.season] || ''}、${PERIOD[period(env.hour)]}の${H}時${M}分。${sit}`,
          memory.prompt(r.def.id, settings.name || 'あなた'),
          `返事の長さは会話に合わせて自然に。長く話す場面では「${({ short: '短め', normal: 'ふつう', long: '長め' })[settings.replyLen] || 'ふつう'}」を目安にする。`,
          settings.en ? `English mode: reply in ${settings.enLevel === 'easy' ? 'simple' : 'natural'} English. After the reply, write " ||| " and a natural Japanese translation.` : '日本語で話す。返事のあとに「 ||| 」と、同じ内容の自然な英語訳を書く。',
        ].join('\n');
        try {
          const out = await ai.chat({ system, messages: [{ role: 'assistant', text: first }, ...hist.slice(-40)], onDelta: onPart, adult: ageOk() && !!settings.adult && r.def.adultTalk !== false, maxTokens: 2048, maxChars: 8000 });
          const shown = out.split('|||')[0].trim();
          hist.push({ role: 'assistant', text: shown });
          hud.say('npc:' + r.def.id, shown.length > 46 ? shown.slice(0, 44) + '…' : shown, 4);
          return out;
        } catch (e) { hist.pop(); throw e; }
      },
    });
  }
  // 一緒にいる住人を、家やゲーム機に「お客さん」として渡す
  const DEFAULT_HOME_LINES = { enter: ['おじゃまします。いい部屋ですね', 'へぇ、ここがあなたの家?'], goro: ['ごろごろ…いい気持ち', 'ふぁ〜、落ちつくなあ'], talk: ['なにを話そうか', 'いい部屋だね'], sit: ['となり、すわるね'], lie: ['ならんで、ごろん'], talkLie: ['こうしてると、話しやすいね'] };
  function hanaGuest() {
    const r = compOf(); if (!r) return null;
    return {
      id: r.def.id, name: r.def.name, look: r.def.look, icon: r.def.icon, lines: r.def.homeLines || DEFAULT_HOME_LINES,
      late: () => env.hour >= 21 || env.hour < 5,
      leave: () => { r.follow = false; r.hold = false; },
      chat: (situation, first) => { if (!ai.ready) { openAiSetup({ hud, ai, onDone: () => freeChat(r, first, situation, true) }); return; } freeChat(r, first, situation, true); },
    };
  }
  const FOLLOW_LINES = { hana: ['いいよ! どこ行く? ついてくね。', 'うん、またね! 楽しかった〜。'], sora: ['いいよ、どこ行く? 付き合うよ。', 'おう、またね! 楽しかったよ。'] };
  function hanaFollow(r, on, quiet) {
    if (on) for (const o of residents.list) if (o !== r && isComp(o) && o.follow) { o.follow = false; o.hold = false; o.ch.holdTo = null; }   // 一緒に歩けるのは1人だけ
    r.follow = on; r.hintT = 25 + Math.random() * 20; r.lastArea = null; r.hold = false; r.reT = 0; r.ev = null; r.lag = r.lagT = 0; r.blockT = 0; r.ch.holdTo = null; me.ch.holdTo = null; guide = null;
    if (!quiet) hud.dialog({ name: r.def.name, role: r.def.role, text: (VOICE[r.def.id]?.follow || FOLLOW_LINES[r.def.id] || FOLLOW_LINES.hana)[on ? 0 : 1] });
  }
  // ---- しばらく遊んでいない遊び・勉強を記録して、誘う ----
  const lastPlay = storage.get('lastPlay') || {};
  const markPlay = k => { lastPlay[k] = Date.now(); storage.set('lastPlay', lastPlay); };
  const daysSince = k => lastPlay[k] ? (Date.now() - lastPlay[k]) / 864e5 : 999;
  const spotOf = id => city.interact.find(i => i.app === id || i.id === id);
  // where:連れて行く場所 / go:着いたらすること
  const PLAYSPOTS = [
    { k: 'fishing', n: '釣り', season: 'summer', where: () => ({ x: 46, z: 21 }), go: () => openApp('fishing', {}), ask: '最近、釣りしてないね。潮見さんの池、行ってみる?' },
    { k: 'golf', n: 'ミニゴルフ', season: 'spring', where: () => spotOf('board'), go: () => sport.start('golf'), ask: '今日のゴルフのコース、もう見た? やりに行こうよ!' },
    { k: 'frisbee', n: 'フリスビー', season: 'autumn', where: () => spotOf('board'), go: () => sport.start('frisbee'), ask: 'ねえ、フリスビーしに行かない? 掲示板にコースが出てるよ' },
    { k: 'chunkcards', n: 'カード', where: () => spotOf('chunkcards'), go: () => openApp('chunkcards', {}), ask: 'カフェでカード勝負、最近してないよね。行ってみる?' },
    { k: 'omikuji', n: 'おみくじ', where: () => spotOf('omikuji'), go: () => openApp('omikuji', {}), ask: '神社のおみくじ、最近ひいてないでしょ? 行こうよ' },
    { k: 'amuse', n: 'アミューズメントセンター', where: () => spotOf('amuse'), go: () => openApp('amuse', {}), ask: 'アミューズメントセンター、久しぶりに行かない?' },
    { k: 'merge', n: 'チャンクマージ', where: () => ({ x: me.x, z: me.z }), go: () => openApp('merge', {}), ask: 'チャンクマージ、やってみない? みんなのほしい物を作ってあげようよ' },
    { k: 'gamebox', n: 'チャンクボックス', where: () => spotOf('home'), go: () => openApp('gamebox', { from: 'home' }), ask: 'ねえ、家のテレビでゲームしようよ! 最近やってないでしょ' },
  ];
  function neglected() {
    return PLAYSPOTS.filter(p => (!p.season || p.season === seasons.season) && daysSince(p.k) >= 3 && p.where()).sort((a, b) => daysSince(b.k) - daysSince(a.k));
  }
  // 勉強(組み込み先の記録から):しばらくしていないもの
  // 勉強の誘い: 聞き取りのエンカウントを「なし」にしている人には来ない。イベント中・配置中・勝負中は来ない。1日2回まで
  const studyInviteOk = () => {
    if ((settings.enc || 'mid') === 'off' || placer.isOpen || cut.on || battle.active || places.cur || date) return false;
    const d = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10), c = storage.get('studyInv') || {};
    return !(c.d === d && c.n >= 2);
  };
  const studyAsk = (r, id) => { countStudyInvite(); let n = 0; try { n = opt.studyFin?.(id)?.n || 0; } catch (e) { } storage.set('studyAsk', { rid: r.def.id, id, n, t: Date.now() }); };   // 「やる」を選んだとき: 回数に数えて、やり終えたか見張る
  let askT = 0;
  const studyAskCheck = () => {   // 誘われた勉強を最後までやったら、誘った住人の好感度アップ
    const a = storage.get('studyAsk'); if (!a) return;
    if (Date.now() - a.t > 3 * 36e5) { storage.set('studyAsk', null); return; }
    let n = 0; try { n = opt.studyFin?.(a.id)?.n || 0; } catch (e) { } if (n <= a.n) return;
    storage.set('studyAsk', null); const r = residents.list.find(x => x.def.id === a.rid); if (!r) return;
    const res = social.addAff(r.def.id, 3);
    setTimeout(() => { if (!hud.busy) hud.dialog({ name: r.def.name, role: r.def.role, text: `いっしょに やってくれて ありがとう! たのしかったね。\n💗 なかよし +${res && res.gained != null ? res.gained : 3}${res && res.lvUp ? '  ⤴ Lvアップ!' : ''}`, choices: [{ label: 'うん!', fn: () => { } }] }); else hud.toast?.(`💗 ${r.def.name}と なかよし +${res && res.gained != null ? res.gained : 3}`); }, 800);
  };
  const countStudyInvite = () => { const d = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10), c = storage.get('studyInv') || {}; storage.set('studyInv', { d, n: c.d === d ? (c.n || 0) + 1 : 1 }); };
  function studyNeglected() {
    let L = []; try { L = opt.studyInfo?.() || []; } catch (e) { }
    return L.filter(x => x.days >= 3).sort((a, b) => b.days - a.days);
  }
  // 連れて行く:手を引いて、道すじを歩く(自分で動かすと、やめる)
  let guide = null;
  function startGuide(r, p) {
    const w = p.where(); if (!w) return;
    const from = nearestNode(city.graph, me.x, me.z), to = nearestNode(city.graph, w.x, w.z);
    guide = { r, p, path: [...findPath(city.graph, from, to).map(id => city.graph.nodes[id]), { x: w.x, z: w.z }], t: 0 };
    r.hold = true; r.holdK = 0; r.lag = 0; r.lagT = 0.45;
    say1(r, VOICE[r.def.id]?.guide || (r.def.id === 'sora' ? ['よし、こっちだよ!', 'ついてきて!'] : ['こっちこっち! 連れてってあげる!', '行こ行こ!']));
  }
  function guideStep(dt, mag) {
    if (!guide || hud.busy || appHost.current) return false;
    if (mag > 0.3) { const r = guide.r; guide = null; r.lagT = 0; say1(r, r.def.id === 'sora' ? 'お、自分で行く? おっけー' : 'あ、自分で行く? おっけー!'); return false; }
    const n = guide.path[0]; if (!n) { guide = null; return false; }
    const dx = n.x - me.x, dz = n.z - me.z, d = Math.hypot(dx, dz);
    if (d < (guide.path.length > 1 ? 1.2 : 1.6)) {
      guide.path.shift();
      if (!guide.path.length) {
        const { r, p } = guide; guide = null; r.lagT = 0;
        if (p.arrive) { p.arrive(); return true; }
        hud.dialog({ name: r.def.name, role: r.def.role, text: `着いた! ${p.n}、やる?`, choices: [{ label: 'やる!', fn: () => { markPlay(p.k); p.go(); } }, { label: 'また今度', fn: () => {} }] });
      }
      return true;
    }
    me.ry = angleLerp(me.ry, Math.atan2(dx, dz), Math.min(1, dt * 6));
    me.speed += (4.6 - me.speed) * Math.min(1, dt * 6);
    const px = me.x, pz = me.z;
    [me.x, me.z] = collide(me.x + Math.sin(me.ry) * me.speed * dt, me.z + Math.cos(me.ry) * me.speed * dt);
    // 途中で何かにぶつかって進めないとき:道すじを今いる所から引きなおす。それでもだめなら次の目印へ進む(案内は最後まで続ける)
    guide.stuck = Math.hypot(me.x - px, me.z - pz) < me.speed * dt * 0.3 ? (guide.stuck || 0) + dt : 0;
    if (guide.stuck > 0.8) {
      guide.stuck = 0; guide.fix = (guide.fix || 0) + 1;
      const dest = guide.path[guide.path.length - 1];
      if (guide.fix % 2 === 1 && dest) { const fr = nearestNode(city.graph, me.x, me.z), to = nearestNode(city.graph, dest.x, dest.z); guide.path = [...findPath(city.graph, fr, to).map(id => city.graph.nodes[id]), dest]; }
      else if (guide.path.length > 1) guide.path.shift();
      else { [me.x, me.z] = [n.x, n.z]; }   // 最後の1歩でも進めないときだけ、その場所に着いたことにする
    }
    return true;
  }
  const HANA_HINTS = {
    spring: ['春と秋は、掲示板にミニゴルフのコースが貼り出されるんだって。毎日ちがうコースなの!'],
    summer: ['夏は潮見さんの池で釣りができるよ。夕方と朝は、よく釣れるんだって!', '魚影が見えても、真上に落とすと逃げちゃうんだって。少し先に落とすといいらしいよ'],
    autumn: ['秋は掲示板からフリスビーに出られるよ。風を読むのがコツなんだって'],
    winter: ['雪玉は長押しすると大きくなるよ! 雪だるまも作れるの', '広場で雪合戦できるって知ってた?'],
    any: ['そら君に聞くと、英語の使い方をノートにまとめてくれるよ', '家のテレビで、チャンクボックスのゲームが遊べるんだよ', 'カフェでミイさんとカード勝負できるよ。ミイさん、ああ見えて強いの', '会話の英語をタップすると、ことばノートに入れられるんだって', '神社のおみくじ、毎日ひけるよ'],
  };
  const SORA_HINTS = { any: ['この町、歩いてるだけで楽しいよな', '腹へったな…カフェ寄ってく?', 'ゲーセンのぷにチャンク、けっこうハマるんだよ', '夕方の空、いい色じゃん'], winter: ['雪合戦なら負けないよ?'], summer: ['夏は池で釣りだよな。潮見さん、たまに大物あげてる'] };
  const PLACE_LINES = {
    hana: [['広場', 'ここ、待ち合わせによく使うんだ〜'], ['カフェ', 'いいにおい…何か飲みたくなっちゃう'], ['公園', 'ここのベンチ、すわると落ちつくよね'], ['神社', 'しーん…ってしてて好きなんだ'], ['図書館', 'しずかにしなきゃね(小声)'], ['学校', 'なつかしい感じするね'], ['ゲームセンター', 'ちょっと遊んでいかない?'], ['ショップ', 'かわいいの売ってるかな?'], ['池', 'アヒルいるかな〜'], ['家', 'ここがあなたの家? いいなぁ']],
    sora: [['広場', '噴水の音、落ちつくよな'], ['カフェ', 'ここのケーキ、うまいんだよ'], ['公園', 'ベンチでぼーっとするの、好きなんだ'], ['神社', 'おみくじ、大吉出たことある?'], ['図書館', 'ここ、よく来るんだ'], ['学校', '懐かしいなぁ'], ['ゲームセンター', '一回だけ遊んでいく?'], ['池', '潮見さん、今日も釣ってるかな']],
  };
  // ---- チャンクくんに乗る: 自分は前むき。手をつないでいる相手がいれば、後ろに背中合わせで乗る。乗っている間、チャンクくんは大きくなる(1人=2 / 2人=3) ----
  let ride = null, rideUIel = null, rideLift = 0; let camDistS = null;
  const chunkOf = () => residents.list.find(x => x.def.mascot);
  const encStage = createStage(renderer, scene);
  const enc = createEncounter({ hud, opt, stage: encStage, openMerge: () => openApp('merge'), name: () => settings.name, music: on => audio.battle(on), hold: r => { r.talking = true; talkingTo = r; }, release: r => { r.talking = false; if (talkingTo === r) talkingTo = null; } });   // エンカウント英語クイズ(住人が近づいて聞いてくる)
  const rideRay = new THREE.Raycaster(), rideDown = new THREE.Vector3(0, -1, 0), rideV = new THREE.Vector3();
  const cloudTop = (root, x, z, fb, y0 = 0) => { try { rideRay.set(rideV.set(x, y0 + 30, z), rideDown); rideRay.far = 40; const h = rideRay.intersectObject(root, true).find(q => q.object.visible); return h ? h.point.y : fb; } catch (e) { return fb; } };   // 雲の上の面の高さ(ふくらみに合わせて動く)
  function rideDrillOn() { ride.stop = rideDrill(rideUIel.querySelector('[data-r=drill]')); if (ride.paused && ride.stop && ride.stop.pause) ride.stop.pause(true); }
  function rideDrill(box) {   // 単語の読み上げの設定どおりに(なければ、まちがえた言葉などをランダムに「英語 → 日本語」で2回ずつ)読み上げる
    if (opt.aloudBand) return opt.aloudBand(box);
    let list = []; try { list = (opt.reviewWords && opt.reviewWords()) || []; } catch (e) { }
    if (!list.length) return () => { };
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[list[i], list[j]] = [list[j], list[i]]; }
    const cut = t => String(t).split(/[、,;;／\/]/).map(x => x.trim()).filter(Boolean);
    const el = document.createElement('div'); el.style.cssText = 'pointer-events:none;background:rgba(255,250,242,.92);border-radius:14px;padding:6px 12px;box-shadow:0 2px 8px #0002;color:#5a4a6b;font-weight:800;max-width:100%;line-height:1.3';
    el.innerHTML = '<b style="font-size:17px"></b><span style="font-size:12px;color:#c9bcd8"> → </span><span style="font-size:14px"></span>'; box.appendChild(el);
    const eEn = el.children[0], eJa = el.children[2]; let alive = true, i = 0, timer = null;
    const say = (text, lang, minMs) => new Promise(res => { const t0 = Date.now(); let done = false; const fin = () => { if (done) return; done = true; clearTimeout(timer); const rest = minMs - (Date.now() - t0); rest > 0 ? (timer = setTimeout(res, rest)) : res(); }; timer = setTimeout(fin, 6000); try { opt.speak ? opt.speak(text, { lang, onend: fin }) : fin(); } catch (e) { fin(); } });
    (async () => {
      while (alive) {
        const w = list[i % list.length]; eEn.textContent = w.en; eJa.textContent = cut(w.ja).slice(0, 2).join('、');
        for (let k = 0; k < 2 && alive; k++) { eEn.style.color = '#e8668a'; await say(w.en, 'en', 900); eEn.style.color = ''; if (!alive) return; eJa.style.color = '#e8668a'; await say((cut(w.ja)[0] || '').replace(/[((][^))]*[))]/g, ''), 'ja', 800); eJa.style.color = ''; }
        if (!alive) return; await new Promise(r => { timer = setTimeout(r, 500); }); i++;
      }
    })();
    return () => { alive = false; clearTimeout(timer); try { opt.speakStop && opt.speakStop(); } catch (e) { } el.remove(); };
  }
  // 周遊コース: 道すじの点をたどって、町をひとまわりして広場にもどる
  const TOUR = ['p0', 'ns-16', 'ns-25', 'ns-36', 'nc18', 'nc30', 'nc18', 'ns-36', 'nc-18', 'nc-30', 'nc-18', 'ns-36', 'ns-25', 'ns-16', 'p0', 'p1', 'p2', 'ew16', 'ew24', 'ew30', 'ew40', 'pk1', 'pk2', 'pk3', 'pk4', 'pk5', 'pk1', 'ew40', 'ew30', 'ew24', 'ew16', 'p2', 'p3', 'p4', 'ns16', 'ns25', 'ns36', 'sc18', 'sc30', 'sc18', 'ns36', 'sc-18', 'sc-30', 'sc-18', 'ns36', 'ns25', 'ns16', 'p4', 'p5', 'p6', 'ew-16', 'ew-25', 'ew-36', 'ew-45', 'sh1', 'sh2', 'sh1', 'ew-45', 'ew-36', 'ew-25', 'ew-16', 'p6', 'p7', 'p0'];
  function tourPath() {
    const G = city.graph, from = nearestNode(G, me.x, me.z), ids = [...findPath(G, from, 'p0'), ...TOUR.slice(1)];
    return ids.map(id => G.nodes[id]).filter(Boolean).map(n => ({ x: n.x, z: n.z }));
  }
  function rideAsk(r) {   // 乗り方をえらぶ
    r.talking = true; talkingTo = r;
    const done = f => () => { try { hud.closeDialog && hud.closeDialog(); } catch (e) { } r.talking = false; talkingTo = null; f && f(); };
    const tour = () => hud.dialog({ name: r.def.name, role: r.def.role, text: 'ふわ… 町をひとまわりするよ。英語も聞く?', choices: [{ label: '🔊 英語を聞きながら', fn: done(() => rideStart('tour', true)) }, { label: '💬 のんびり(おしゃべりだけ)', fn: done(() => rideStart('tour', false)) }, { label: '← もどる', fn: top }] });
    const top = () => hud.dialog({ name: r.def.name, role: r.def.role, text: 'ふわ… どっちにする?', choices: [{ label: '🕹 フリー(自分で動かす)', fn: done(() => rideStart('free', true)) }, { label: '🗺 周遊コース(町をひとまわり)', fn: tour }, { label: 'やめておく', fn: done() }] });
    top();
  }
  function rideTalk() {   // 乗っている間のおしゃべり: 後ろに乗っている人がいればその人と、いなければチャンクくんと
    if (!ride || hud.busy) return; const q = ride.pax || ride.r, nm = settings.name || 'あなた';
    const first = ride.pax ? (q.def.id === 'sora' ? 'おお、高いな! なに話す?' : 'わ〜、高いね! なに話す?') : 'ふわ〜。なに話す?';
    const sit = ride.pax ? `いま「${nm}」と一緒に、町のマスコットの雲「チャンクくん」の背中に乗って、町をのんびり回っている。場所は${city.areaName(me.x, me.z)}。` : `いま「${nm}」を背中に乗せて、町をのんびり回っている。場所は${city.areaName(me.x, me.z)}。`;
    const go = () => startChat(q, first, sit);
    if (ai.ready) go(); else openAiSetup({ hud, ai, onDone: go });
  }
  function rideStart(plan = 'free', listen = true) {
    const r = chunkOf(); if (!r || ride || seat || battle.active || SPA() || places.cur) return;
    const pax = residents.list.find(o => o !== r && isComp(o) && o.follow && !o.hidden && !o.pin) || null;
    try { hud.closeDialog && hud.closeDialog(); } catch (e) { } r.talking = false; if (talkingTo === r) talkingTo = null; approach = null; goTo = null; lookAtR = null; guide = null;
    ride = { r, pax, plan, listen, n: pax ? 3 : 2, stop: null, tour: plan === 'tour' ? tourPath() : null };
    r.ride = true; r.ch.rideScale = ride.n; r.path = []; r.idle = null; r.hidden = false; r.ch.root.visible = true;
    me.x = r.ch.root.position.x; me.z = r.ch.root.position.z; me.ry = r.ch.root.rotation.y; me.speed = 0;
    me.ch.pose = 'ride'; me.ch.rideKind = 'front'; me.ch.holdTo = null;
    if (pax) { pax.ride = true; pax.hold = false; pax.ch.holdTo = null; pax.ch.pose = 'ride'; pax.ch.rideKind = 'back'; pax.path = []; pax.talking = false; }
    if (view !== 'far') { view = 'far'; me.ch.root.visible = true; } camGoal = { dist: pax ? 13 : 10, pitch: 0.42 };   // 乗っている姿が見える近さに
    rideUIel = document.createElement('div'); rideUIel.style.cssText = 'position:absolute;left:12px;right:12px;top:calc(56px + var(--tw-top, 0px));display:flex;gap:8px;align-items:flex-start;justify-content:space-between;pointer-events:none;z-index:6';
    rideUIel.innerHTML = '<div data-r="drill" style="flex:1;min-width:0;display:flex"></div><span style="flex:none;display:flex;flex-direction:column;gap:6px;align-items:flex-end"><button class="tw-btn" data-r="off" style="padding:8px 14px;font-size:13px">⬇ 降りる</button>' + (listen && opt.openAloud ? '<button class="tw-btn" data-r="rp" style="padding:8px 14px;font-size:13px">⏸ 読み上げ</button><button class="tw-btn" data-r="rs" style="padding:8px 14px;font-size:13px">⚙ 読み上げ設定</button>' : '') + (plan === 'tour' ? '<button class="tw-btn" data-r="talk" style="padding:8px 14px;font-size:13px">💬 話す</button>' : '') + '</span>';
    root.appendChild(rideUIel); rideUIel.querySelector('[data-r=off]').onclick = e => { e.stopPropagation(); rideOff(); };
    rideUIel.querySelector('[data-r=off]').onpointerdown = e => e.stopPropagation();
    { const tb = rideUIel.querySelector('[data-r=talk]'); if (tb) { tb.onclick = e => { e.stopPropagation(); rideTalk(); }; tb.onpointerdown = e => e.stopPropagation(); } }
    { const pb = rideUIel.querySelector('[data-r=rp]'); if (pb) { pb.onclick = e => { e.stopPropagation(); ride.paused = !ride.paused; if (ride.stop && ride.stop.pause) ride.stop.pause(ride.paused); pb.textContent = ride.paused ? '▶ 読み上げ' : '⏸ 読み上げ'; }; pb.onpointerdown = e => e.stopPropagation(); }   // 読み上げの一時停止/つづき
      const sb = rideUIel.querySelector('[data-r=rs]'); if (sb) { sb.onclick = e => { e.stopPropagation(); if (ride.stop) { ride.stop(); ride.stop = null; } ride.settings = true; opt.openAloud(); setTimeout(() => { const iv = setInterval(() => { if (!document.querySelector('.cs-ov')) { clearInterval(iv); if (ride) ride.settings = false; } }, 400); }, 700); }; sb.onpointerdown = e => e.stopPropagation(); } }   // 設定を開く(閉じたら、新しい設定で読み直す)
    if (listen) rideDrillOn();
    say1(r, ['ふわ〜、しっかりつかまっててね', 'ふわっ、出発〜'], 2.5);
  }
  function rideEnd(inPlace) {   // inPlace: うかんでいた所から真下に降りたとき(乗っていた人はそのまま。雲とうしろの人を横へ)
    if (!ride) return; const { r, pax } = ride; me.ch.rideSnap = false; if (pax) pax.ch.rideSnap = false; if (ride.stop) ride.stop(); ride = null; rideLift = 0;
    if (rideUIel) { rideUIel.remove(); rideUIel = null; }
    r.ride = false; r.ch.rideScale = 1; r.rideSpeed = 0; r.wait = 3; r.ch.root.position.y = 0;
    me.ch.pose = null; me.ch.rideY = 0; me.speed = 0;
    const sx = Math.cos(me.ry), sz = -Math.sin(me.ry), cx = r.ch.root.position.x, cz = r.ch.root.position.z;
    if (inPlace) { const c = collide(me.x + Math.sin(me.ry) * 2.2, me.z + Math.cos(me.ry) * 2.2, 0.8); r.ch.root.position.set(c[0], 0, c[1]); }
    else [me.x, me.z] = collide(cx + sx * 1.3, cz + sz * 1.3);   // チャンクくんの横に降りる
    if (pax) { pax.ride = false; pax.ch.pose = null; pax.ch.rideY = 0; const c = inPlace ? collide(me.x - sx * 1.3, me.z - sz * 1.3, 0.3) : collide(cx - sx * 1.3, cz - sz * 1.3, 0.3); pax.ch.root.position.set(c[0], 0, c[1]); pax.reT = 0; }
    camGoal = { dist: CAM_DEF.dist, pitch: CAM_DEF.pitch };
  }
  function rideOff() {   // 「降りる」: 浮いているときは、真下まで一気に(建物の上なら近くの空き地へずらして)
    if (!ride) return; if (ride.dive || ride.bn) return;
    if ((ride.alt || 0) < 1.5) { rideEnd(); return; }
    const sk = ride.r.ch.scaleNow || 1, c = collide(me.x, me.z, 1.4 * sk);
    ride.land = Math.hypot(c[0] - me.x, c[1] - me.z) > 0.3 ? c : null; if (ride.land) hud.toast('ここには降りられないので、近くに降ります');
    ride.dive = true; ride.dv = 0; ride.altT = 0; audio.play('wave');
  }
  function rideStep(dt) {   // 毎コマ: チャンクくんと後ろの人を、自分に合わせて動かす(自分の位置=チャンクくんのまん中より少し前)
    if (!ride) return; const { r, pax } = ride;
    if (ride.dive) {   // シューッと降下(だんだん速く)
      ride.dv += 75 * dt; ride.alt = Math.max(0, (ride.alt || 0) - ride.dv * dt); me.speed = 0;
      if (ride.land) { const k = Math.min(1, dt * 3); me.x += (ride.land[0] - me.x) * k; me.z += (ride.land[1] - me.z) * k; }
      if (ride.alt <= 0) { audio.play('open'); ride.dive = false; ride.land = null; ride.altT = 0; ride.bn = { v: Math.min(17, ride.dv * 0.34) }; ride.dv = 0; }   // 着地: やわらかいものの上のように大きくはずむ(そのまま乗っている。もう一度「降りる」で降りる)
    } else if (ride.bn) {   // はずみ: だんだん小さく
      const B = ride.bn; B.v -= 30 * dt; ride.alt += B.v * dt; me.speed = 0;
      if (ride.alt <= 0) { ride.alt = 0; B.v = -B.v * 0.6; if (B.v < 3) ride.bn = null; }
    } else { ride.alt = (ride.alt || 0) + ((ride.altT || 0) - (ride.alt || 0)) * Math.min(1, dt * 1.6); if ((ride.altT || 0) === 0 && ride.alt < 0.03) ride.alt = 0; }   // ふわっと上がる/さがる
    const alt = ride.alt || 0; me.ch.rideSnap = alt > 0.05; if (pax) pax.ch.rideSnap = alt > 0.05;
    if (appHost.current || battle.active || SPA() || seat || !r.ch.root.visible && !sportHid) { rideEnd(); return; }
    if (ride.listen && rideUIel) { if (hud.busy && ride.stop) { ride.stop(); ride.stop = null; } else if (!hud.busy && !ride.stop && !ride.settings) rideDrillOn(); }   // 会話などの間は、読み上げを止める
    const sk = r.ch.scaleNow || 1, fx = Math.sin(me.ry), fz = Math.cos(me.ry), off = (pax ? 0.17 : 0.03) * sk, back = 0.2 * sk;
    const cx = me.x - fx * off, cz = me.z - fz * off;
    r.ch.root.position.set(cx, alt, cz); r.ch.root.rotation.y = me.ry; r.rideSpeed = me.speed; r.speed = me.speed; r.hidden = false;
    r.ch.root.updateMatrixWorld(true);
    const fb = 0.7 * sk + alt, top = cloudTop(r.ch.root, me.x, me.z, fb, alt);
    me.ch.rideY = top - 0.02 * sk; rideLift += (me.ch.rideY - rideLift) * Math.min(1, dt * 4);
    if (pax) { const bx = cx - fx * back, bz = cz - fz * back; pax.ch.root.position.set(bx, 0, bz); pax.ch.root.rotation.y = me.ry + Math.PI; pax.ch.rideY = cloudTop(r.ch.root, bx, bz, fb, alt) - 0.05 * sk; pax.hidden = false; pax.ch.root.visible = true; }
  }
  // 手をつなぐ:プレイヤーの左にならぶ。ときどき少しおくれたり、前へ引っぱったりする(手ははなさない)
  const holdM = new THREE.Vector3();
  let pullBoost = 1;
  function hanaHold(r, dt) {
    const hc = r.ch;
    const seated = r.pin && r.pin.bench;
    if (!r.follow || (r.pin && !seated) || r.hidden) { r.hold = false; hc.holdTo = null; me.ch.holdTo = null; pullBoost = 1; return; }
    if (!seated) {
      const ry = me.ry, tx = me.x + Math.cos(ry) * 0.62, tz = me.z - Math.sin(ry) * 0.62, c = collide(tx, tz, 0.3);
      const blocked = Math.hypot(c[0] - tx, c[1] - tz) > 0.12, P = hc.root.position;
      r.blockT = blocked ? (r.blockT || 0) + dt : 0;
      if (r.hold && r.blockT > 0.9) { r.hold = false; r.holdK = 0; r.reT = 0; r.lag = r.lagT = 0; r.ev = null; pullBoost = 1; }   // 横がずっとふさがっているときだけ、手をはなす
      else if (!r.hold) { r.reT = (blocked || Math.hypot(P.x - tx, P.z - tz) > 3 || r.talking) ? 0 : (r.reT || 0) + dt; if (r.reT > 0.35) { r.hold = true; r.holdK = 0; r.lag = r.lagT = 0; } }
      if (r.hold && !guide) {
        const moving = me.speed > 1;
        r.evT = (r.evT ?? 15 + Math.random() * 15) - (moving ? dt : 0);
        if (!r.ev && r.evT <= 0 && moving && !hud.busy) {
          r.evT = 20 + Math.random() * 25;
          const so = r.def.id === 'sora';
          if (Math.random() < 0.6) { r.ev = { k: 'lag', t: 0 }; say1(r, so ? ['あ、ちょい待って', 'おっと、待って待って'] : ['あっ、待って〜', 'わっ、ちょっと待って!', 'あれ見て…あっ、置いてかないで〜'], 2.5); }
          else { r.ev = { k: 'pull', t: 0 }; say1(r, so ? ['こっち行ってみよう!', 'ほら、早く!'] : ['こっちこっち!', 'ねえ、あっち行ってみよ!', 'はやくはやく〜!'], 2.5); }
        }
        if (r.ev) {
          const e = r.ev; e.t += dt;
          r.lagT = e.k === 'lag' ? (e.t < 1.2 ? -0.5 : 0) : (e.t < 1.6 ? 0.5 : 0);
          pullBoost = e.k === 'pull' && e.t < 1.6 ? 1.25 : 1;
          if (e.t > 2.4) { r.ev = null; r.lagT = 0; pullBoost = 1; }
        }
      } else pullBoost = 1;
      r.lag = (r.lag || 0) + ((r.lagT || 0) - (r.lag || 0)) * Math.min(1, dt * (r.ev && r.ev.k === 'lag' && r.ev.t >= 1.2 ? 3.5 : 2.4));
    }
    if (r.hold || seated) {
      const P = hc.root.position;
      holdM.set((me.x + P.x) / 2, seated ? 0.52 : 0.66, (me.z + P.z) / 2);
      hc.holdTo = holdM; hc.holdArm = 0; me.ch.holdTo = holdM; me.ch.holdArm = 1;
    } else { hc.holdTo = null; me.ch.holdTo = null; }
  }
  function hanaUpdate(dt) {
    const r = compOf();
    if (!r) { if (me.ch.holdTo) me.ch.holdTo = null; pullBoost = 1; guide = null; return; }
    if (r.ride) { pullBoost = 1; return; }   // チャンクくんに乗っている間
    hanaHold(r, dt);
    if (r.pin || hud.busy || appHost.current || !started || r.talking || guide) return;
    const area = city.areaName(me.x, me.z), PL = PLACE_LINES[r.def.id] || PLACE_LINES.hana;
    if (area !== r.lastArea) { r.areaT = (r.areaT || 0) + dt; if (r.areaT > 3) { const prev = r.lastArea; r.lastArea = area; r.areaT = 0; const pl = PL.find(([k]) => area.includes(k)); if (prev && pl && Math.random() < 0.8) { say1(r, pl[1], 4); r.hintT = Math.max(r.hintT, 15); } } }
    else r.areaT = 0;
    r.hintT -= dt;
    if (r.hintT > 0 || r.ev) return;
    r.hintT = 50 + Math.random() * 50;
    // ときどき、しばらくしていない遊び(そら君は勉強も)にさそう
    const so = r.def.id === 'sora';
    if (so && Math.random() < 0.4 && studyInviteOk()) {
      const st = studyNeglected()[0];
      if (st) { hud.dialog({ name: r.def.name, role: r.def.role, text: `そういえば、最近「${st.n}」やってないじゃん。ちょっとやってみない?`, choices: [{ label: 'やる', fn: () => { studyAsk(r, st.id); hanaFollow(r, false, true); opt.onEvent?.('app:event', { name: 'play', data: { id: st.id } }); } }, { label: 'また今度', fn: () => {} }] }); return; }
    }
    if (Math.random() < 0.45) {
      const p = neglected()[0];
      if (p) { hud.dialog({ name: r.def.name, role: r.def.role, text: so ? p.ask.replace('しようよ!', 'しようぜ').replace('してないね', 'してないじゃん') : p.ask, choices: [{ label: '行く!', fn: () => startGuide(r, p) }, { label: 'また今度', fn: () => {} }] }); return; }
    }
    const HS = so ? SORA_HINTS : HANA_HINTS, L = [...(HS[seasons.season] || []), ...HS.any];
    let i = Math.floor(Math.random() * L.length); if (i === r.hintI) i = (i + 1) % L.length; r.hintI = i; say1(r, L[i], 6);
  }
  // カフェのテラス席で、向かい合ってすわっておしゃべり
  let date = null;
  function startDate(r) {
    const cafe = city.buildings.find(b => b.cafe); if (!cafe) { hud.toast('カフェが見つからないみたい'); return; }
    if (!ai.ready) { openAiSetup({ hud, ai, onDone: () => startDate(r) }); return; }
    endDate(true);
    const [nx, nz] = cafe.cafe.face, T = cafe.cafe.tables[1], rx = nz, rz = -nx;   // テーブルの左右にすわる
    const pA = { x: T.x + rx * 0.85, z: T.z + rz * 0.85 }, pB = { x: T.x - rx * 0.85, z: T.z - rz * 0.85 };
    const stools = [pA, pB].map(q => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.44, 14), new THREE.MeshLambertMaterial({ color: 0xc9a28c })); m.position.set(q.x, 0.22, q.z); m.castShadow = true; scene.add(m); return m; });
    standFromSeat();
    me.x = pA.x; me.z = pA.z; me.ry = Math.atan2(-rx, -rz); me.speed = 0; seat = { b: { x: pA.x, z: pA.z, ry: me.ry }, date: true }; me.ch.pose = 'sit'; me.ch.seatH = 0.44; me.ch.holdTo = null;
    r.pin = { x: pB.x, z: pB.z, y: 0, ry: Math.atan2(rx, rz), pose: 'sit' }; r.ch.seatH = 0.44;
    const F = { x: T.x + nx * 2.4, z: T.z + nz * 2.4 }; cam.x = F.x; cam.z = F.z; cam.yaw = Math.atan2(nx, nz); cam.pitch = 0.42; cam.dist = 5.5;
    date = { r, stools, focus: F, wasFollow: r.follow, cam0: { pitch: cam.pitch, dist: cam.dist } }; residents.avoid = { x: T.x, z: T.z, r: 3.2 };
    for (const o of residents.list) if (o !== r && !o.hidden && !(isComp(o) && o.follow) && Math.hypot(o.ch.root.position.x - T.x, o.ch.root.position.z - T.z) < 2.4) { const a = Math.atan2(o.ch.root.position.x - T.x, o.ch.root.position.z - T.z); o.ch.root.position.x = T.x + Math.sin(a) * 3.3; o.ch.root.position.z = T.z + Math.cos(a) * 3.3; }
    const H = env.hour, so = r.def.id === 'sora';
    const first = so ? (H < 11 ? '朝のカフェっていいよな。何たのむ?' : H < 17 ? 'ここのケーキ、うまいんだよ。何にする?' : '夜のカフェって、なんか落ちつくよな') : (H < 11 ? 'モーニング、いい感じだね。何たのむ?' : H < 17 ? 'ここ、前から来てみたかったんだ〜。何にする?' : '夜のカフェって、ちょっと大人な感じしない?');
    freeChat(r, DATE_FIRST[r.def.id] || first, `いま「${settings.name || 'あなた'}」と、町のカフェのテラス席で向かい合ってすわり、デートしている。`, true);
    const off = bus.on('ui:panelClosed', () => { off(); endDate(); });
    date.off = off;
  }
  function endDate(quiet) {
    if (!date) return; const d = date; date = null;
    d.off?.(); d.stools.forEach(m => { scene.remove(m); m.geometry.dispose(); m.material.dispose(); });
    d.r.pin = null; d.r.ch.pose = null; residents.avoid = null; d.r.follow = d.wasFollow; d.r.talking = false;
    if (seat && seat.date) { seat = null; me.ch.pose = null; }
    cam.pitch = d.cam0.pitch; cam.dist = d.cam0.dist;
    if (!quiet) say1(d.r, VOICE[d.r.def.id]?.dateEnd || (d.r.def.id === 'sora' ? '楽しかったよ。また来よう!' : '楽しかった〜! また来ようね'), 4);
  }
  // ---- ストリートピアノ ----
  let pianoGame = null;
  function sitAtPiano() {
    standFromSeat(); const s = city.piano.seat;
    me.x = s.x; me.z = s.z; me.ry = s.ry; me.speed = 0; seat = { b: { x: s.x, z: s.z, ry: 0 }, piano: true }; me.ch.pose = 'piano'; me.ch.seatH = 0.5; me.ch.holdTo = null; input.clear();
    cam.yaw = 1.2; cam.pitch = 0.32; cam.dist = Math.min(cam.dist, 6);   // ななめ横から(うしろの木にかくれないように)
  }
  function pianoMenu() {
    openPianoMenu({
      hud,
      onLive: () => { sitAtPiano(); openApp('pianoLive'); },
      onAuto: id => { sitAtPiano(); audio.unlock(); const sec = playSong(audio, id), nm = (SONGS.find(x => x.id === id) || {}).name; hud.say(me.id, `♪ ${nm} ♪`, Math.min(10, sec)); const s0 = seat; setTimeout(() => { if (seat === s0) me.ch.pose = 'sit'; }, sec * 1000); },
      onTap: id => { sitAtPiano(); audio.unlock(); pianoGame = runTapGame({ root, audio, id, onEnd: r => { pianoGame = null; if (seat && seat.piano) me.ch.pose = 'sit'; if (r.quit) return; const k = r.total ? r.hit / r.total : 0; hud.dialog({ name: '🎹 ' + r.name, text: `${r.hit}/${r.total} 音 ・ Perfect ${r.per} ・ 最大 ${r.combo} combo — ${k >= 0.95 ? 'すばらしい! 拍手がきこえるよ👏' : k >= 0.75 ? 'じょうず!' : k >= 0.5 ? 'いい感じ! もう一回?' : 'れんしゅうあるのみ!'}`, choices: [{ label: 'もう一回', fn: () => pianoMenu() }, { label: 'おわる', fn: () => {} }] }); } }); },
    });
  }
  // ---- 誕生日 ----
  //   その日(この端末の日付で、登録した月日):住人がみんな1回ずつ「おめでとう」/潮見さんがオカリナ/そら君が花束/はなちゃんがピアノ
  //   夜:とくべつな花火+記念写真(アルバムの特別枠・無料)。その月は家のゲーム機が全部無料。翌月はサブスク半額のお知らせ
  let bdayTest = /[?&]bday=1/.test(location.search) ? 'day' : '';
  const bdayMD = () => { const b = settings.birth; if (!b) return null; const [, m, d] = b.split('-').map(Number); return m && d ? { m, d } : null; };
  const isBday = () => { if (bdayTest === 'day' || bdayTest === 'night') return true; const b = bdayMD(), n = new Date(); return !!b && n.getMonth() + 1 === b.m && n.getDate() === b.d; };
  const isBirthMonth = () => { if (bdayTest === 'day' || bdayTest === 'night') return true; const b = bdayMD(); return !!b && new Date().getMonth() + 1 === b.m; };
  const bst = () => { const y = new Date().getFullYear() + (bdayTest ? ':test' : ''); let s = storage.get('bday'); if (!s || s.y !== y) { s = { y, greet: [] }; storage.set('bday', s); } return s; };
  const bsave = s => storage.set('bday', s);
  let bdayCool = 0, bdayHello = false;
  const B_LINES = ['お誕生日おめでとう!', 'Happy birthday! おめでとう!', '今日、誕生日なんだって? おめでとう!', 'おめでとう! すてきな一年になりますように'];
  let bdayShot = null, bdayRelease = 0;
  // ---- 住人のほうから話しかけに来る(ごくたまに): 仲良しがそばにいるとき/勉強をしばらくしていないとき/まだやっていないことがあるとき ----
  let visitCk = 60 + Math.random() * 60, visitCool = 0, visiting = null;
  // ---- エンカウントのゲージ: 歩いた分だけたまる(じっとしていても少しずつ)。場所が変わると、一気に近づく ----
  const ENC_MULT = { off: 0, low: 0.5, mid: 1, high: 2 };   // 設定(なし/すくなめ/ふつう/おおめ)ごとの、たまる速さ
  let encG = 0.2 + Math.random() * 0.3, encPX = null, encPZ = 0, encArea = '', encAreaT = 0, encHour = env.hour, encDay = '';
  const encBoost = () => { encG = Math.max(encG, 0.93); };   // 場所・日時が変わった: すぐに話しかけに来る(7〜20秒ほど)
  bus.on('app:close', () => setTimeout(boostCheck, 600)); setTimeout(boostCheck, 8000);   // 町の釣り堀などから戻ったとき
  bus.on('app:close', encBoost);   // 家・カフェ・お店・ゲームなどから出たとき
  function encTick(dt) {
    const m = ENC_MULT[settings.enc || 'mid'] ?? 1;
    if (encPX == null) { encPX = me.x; encPZ = me.z; }
    const d = Math.hypot(me.x - encPX, me.z - encPZ); encPX = me.x; encPZ = me.z;
    if (d > 8) encBoost(); else encG += (d / 840 + dt / 320) * m;   // 一瞬で遠くへ動いた(ワープ)も、場所が変わったこと
    if (m === 0) { encG = Math.min(encG, 0.5); return; }
    if ((encAreaT -= dt) <= 0) { encAreaT = 0.5; const a = city.areaName(me.x, me.z); if (a && encArea && a !== encArea) encBoost(); if (a) encArea = a; }
    let dh = Math.abs(env.hour - encHour); if (dh > 12) dh = 24 - dh; if (dh > 0.4) encBoost(); encHour = env.hour;   // 時間を変えた
    const dy = testDate.toDateString(); if (encDay && dy !== encDay) encBoost(); encDay = dy;   // 日付を変えた
    if (m > 0 && encG < 1) encG = Math.min(encG, 1);
  }
  // 住人が自分から来てはいけない時(勉強の誘い・ほかの訪問・エンカウント・着いたとき、全部これで見る)
  //   導入・会話の窓やアプリ・座っている・勝負中・場所の中・カメラ・案内中・雪玉を持っている・乗っている・配置モード・物語(イベント)・デート・だれかと一緒に歩いている・だれかと話している
  const noVisit = () => introRun || !started || hud.busy || appHost.current || seat || battle.active || SPA() || places.cur || camMode !== 'follow' || guide || snow.holding || ride || placer.isOpen || cut.on || date || talkingTo || residents.list.some(r => r.follow) || pianoGame || evt || bdayShot || busState.on || petT > 0;   // 何かしている・イベント中・窓を開いている時は、住人から来ない
  function visitUpdate(dt) {
    if (introRun) return;   // 導入の間は、住人から話しかけに来ない
    encTick(dt);
    if (visiting) {
      const r = visiting;
      if (!r.visit) { visiting = null; return; }
      if (noVisit()) { r.visit = null; visiting = null; return; }   // 来る途中で、来てはいけない時になったら、やめる
      if (r.visit.arrived) { visiting = null; r.visit = null; lookAtR = null; if (r.visitSg && r.visitSg.enc) { r.visitSg = null; input.clear(); audio.play('talk'); enc.ask(r); } else talkTo(r); }
      return;
    }
    if (encG >= 1 && !noVisit() && env.hour >= 7 && env.hour < 21 && enc.ready()) {   // エンカウント: 近くの住人が走ってきて、英語クイズで勝負を挑んでくる
      const nr = residents.list.filter(r => r.ch.root.visible && !r.hidden && !r.pin && !r.follow && !r.talking && !r.summonT && !r.def.mascot && !r.def.free && PREFS[r.def.id]).map(r => ({ r, d: Math.hypot(r.ch.root.position.x - me.x, r.ch.root.position.z - me.z) })).filter(o => o.d > 4 && o.d < 22);
      if (nr.length) { const o = nr[Math.floor(Math.random() * nr.length)]; encG = 0; o.r.visit = { t: 0 }; o.r.visitSg = { enc: true, say: '' }; visiting = o.r; visitCool = Math.max(visitCool, 60); enc.warm(); try { audio.battleLoad(); } catch (e) { } return; }
    }
    visitCool -= dt; visitCk -= dt; if (visitCk > 0 || visitCool > 0) return;
    visitCk = 20 + Math.random() * 20;
    if (noVisit() || (settings.enc || 'mid') === 'off' || env.hour < 7 || env.hour >= 21 || Math.random() > 0.3) return;   // 英語の話しかけを切っている人には、ふつうの話しかけも来ない
    const near = residents.list.filter(r => r.ch.root.visible && !r.hidden && !r.pin && !r.follow && !r.talking && !r.summonT && !r.def.mascot && !r.def.free && PREFS[r.def.id]).map(r => ({ r, d: Math.hypot(r.ch.root.position.x - me.x, r.ch.root.position.z - me.z) })).filter(o => o.d > 5 && o.d < 20);
    if (!near.length) return;
    const who = o => o.r.def.id, pickR = a => a[Math.floor(Math.random() * a.length)];
    let o = null, sg = null; const nm = settings.name || 'あなた';
    const neg = studyInviteOk() ? studyNeglected() : [];
    if (neg.length && Math.random() < 0.6) { const t = neg[0]; o = near.find(x => ['koharu', 'sora', 'shiori'].includes(who(x))) || pickR(near); const or = o.r; sg = { say: `${nm}、さいきん「${t.n}」、やってないよね? いっしょにやってみない?`, fn: () => (studyAsk(or, t.id), opt.onEvent?.('app:event', { name: 'play', data: { id: t.id } })) }; }
    if (!sg && Math.random() < 0.5) {   // まだやっていないこと
      const used = storage.get('menuUsed') || {}, TRY = [['school', '学校で英語の練習'], ['library', '図書館で長い英文を読むこと'], ['omikuji', 'おみくじ'], ['fortune', '占い'], ['fishing', '釣り'], ['shop', 'お店めぐり']].filter(t => !used[t[0]] && !(t[0] === 'fortune' && residents.list.find(x => x.def.id === 'luna' && !x.ch.root.visible)));
      if (TRY.length) { const t = pickR(TRY); o = pickR(near); sg = { say: `${t[1]}、まだ一回もしてないよね? 行ってみない?`, fn: () => openApp(t[0]) }; }
    }
    // 誘う中身のない「ちょっといい?」だけの話しかけは、しない(遊び・勉強などに誘うときだけ来る)
    if (!o || !sg) return;
    o.r.visit = { t: 0 }; o.r.visitSg = { ...sg, label: 'やってみる!' }; visiting = o.r; visitCool = 240 + Math.random() * 240;   // つぎの訪問まで、4〜8分あける
  }
  function testStudyInvite() {   // (運営) 句動詞の誘いを今すぐ出す: 条件・確率を無視して、近くの住人が誘いに来る
    const L = residents.list.filter(r => r.ch.root.visible && !r.hidden && !r.pin && !r.follow && !r.talking && !r.def.mascot && !r.def.free && PREFS[r.def.id]).map(r => ({ r, d: Math.hypot(r.ch.root.position.x - me.x, r.ch.root.position.z - me.z) })).filter(o => o.d > 2).sort((a, b) => a.d - b.d);
    if (!L.length) { hud.toast('近くに住人がいないよ'); return; }
    let t = null; try { t = (opt.studyInfo?.() || []).find(x => x.id === 'eigo.prac'); } catch (e) { } t = t || { id: 'eigo.prac', n: '熟語・句動詞' };
    const o = L[0], or = o.r, nm = settings.name || 'あなた';
    o.r.visit = { t: 0 }; o.r.visitSg = { say: `${nm}、さいきん「${t.n}」、やってないよね? いっしょにやってみない?`, label: 'やってみる!', fn: () => (studyAsk(or, t.id), opt.onEvent?.('app:event', { name: 'play', data: { id: t.id } })) }; visiting = o.r;
    hud.toast(`🧪 ${o.r.def.name}が 誘いに来るよ`);
  }
  function birthdayUpdate(dt) {
    if (bdayShot) {
      const b = bdayShot; b.t += dt;
      if (!b.go && b.t > 8) { b.go = true; fireworks().then(f => ['heart', 'kamuro', 'star', 'botan'].forEach(t => f?.launch(t))).catch(console.warn); }   // 大きな花火を4つ
      else if (b.go && (b.t2 += dt) > 2.8) { bdayShot = null; birthdayPhoto(b.S); bdayRelease = 45; }
    }
    if (bdayRelease > 0 && (bdayRelease -= dt) <= 0) { residents.avoid = null; for (const r of residents.list) if (isComp(r) && r.pin && !r.pin.bench) r.pin = null; }
    if (!started || appHost.current || !isBday()) return;
    const s = bst(), nm = settings.name || 'あなた';
    if (!bdayHello) { bdayHello = true; hud.toast(`🎂 ${nm}さん、お誕生日おめでとう!`); }
    bdayCool -= dt; if (bdayCool > 0 || hud.busy || pianoGame || evt) return;
    const near = r => !r.hidden && r.ch.root.visible && Math.hypot(r.ch.root.position.x - me.x, r.ch.root.position.z - me.z) < 3.6;
    const R = id => residents.list.find(x => x.def.id === id);
    // 夜の花火と記念写真
    if (!s.fw && (bdayTest === 'night' || env.hour >= 19 || env.hour < 3)) { s.fw = 1; bsave(s); birthdayNight(); return; }
    // そら君:花束
    const so = R('sora'); if (so && !s.sora && near(so) && !so.pin) { s.sora = 1; bsave(s); furn.give('bouquet'); hud.dialog({ name: 'そら', role: so.def.role, text: `あ、いたいた! ${nm}、誕生日おめでとう。これ、花束。部屋にかざってよ`, choices: [{ label: 'ありがとう!', fn: () => hud.toast('💐 そら君の花束をもらった! 家にかざれるよ') }] }); bdayCool = 3; return; }
    // はなちゃん:ピアノでハッピーバースデー
    const ha = R('hana'); if (ha && !s.hana && (near(ha) || ha.follow) && !ha.pin && (s.hanaT || 0) < Date.now()) {
      hud.dialog({ name: 'はな', role: ha.def.role, text: `${nm}、お誕生日おめでとう! ねえ、ちょっと来て。プレゼントがあるの!`, choices: [
        { label: 'うん!', fn: () => { s.hana = 1; bsave(s); if (!ha.follow) hanaFollow(ha, true, true); const P = city.piano; startGuide(ha, { n: 'ピアノ', where: () => ({ x: P.x + 1.6, z: P.z + 2.4 }), arrive: () => hanaPiano(ha) }); } },
        { label: 'あとでね', fn: () => { s.hanaT = Date.now() + 120000; bsave(s); } }] });
      bdayCool = 3; return;
    }
    // 潮見さん:オカリナ
    const su = R('suna'); if (su && !s.suna && near(su)) { s.suna = 1; bsave(s); audio.unlock(); const t = audio.play('harmonica', 'bday') || { sec: 10 }; su.harpT = t.sec; hud.say('npc:suna', '♪ Happy Birthday ♪', Math.min(12, t.sec)); setTimeout(() => hud.say('npc:suna', `おめでとさん、${nm}。いい一年をな`, 4), t.sec * 1000); bdayCool = t.sec; return; }
    // ほかの住人:1回ずつ「おめでとう」
    for (const r of residents.list) {
      if (s.greet.includes(r.def.id) || !near(r) || r.talking) continue;
      s.greet.push(r.def.id); bsave(s); hud.say('npc:' + r.def.id, B_LINES[Math.floor(Math.random() * B_LINES.length)], 4); bdayCool = 4; return;
    }
  }
  function hanaPiano(r) {
    const P = city.piano, st = P.seat;
    r.pin = { x: st.x, z: st.z, y: -0.04, ry: st.ry, pose: 'piano' };
    me.x = P.x + 1.3; me.z = P.z + 2.0; me.ry = Math.atan2(st.x - me.x, st.z - me.z);
    audio.unlock(); const sec = playSong(audio, 'bday');
    hud.say('npc:hana', '♪ Happy Birthday to you ♪', Math.min(12, sec));
    setTimeout(() => { r.pin = null; r.ch.pose = null; hud.say('npc:hana', `${settings.name || ''}、お誕生日おめでとう! 🎂`, 5); }, sec * 1000 + 300);
  }
  // 夜:3人で花火を見て、記念写真
  function birthdayNight() {
    const S = { x: 0, z: 11.5 }, so = residents.list.find(x => x.def.id === 'sora'), ha = residents.list.find(x => x.def.id === 'hana');
    standFromSeat(); guide = null;
    me.x = S.x; me.z = S.z; me.ry = 0; me.speed = 0;
    for (const [r, dx] of [[ha, -1.05], [so, 1.05]]) if (r) { r.follow = false; r.hold = false; r.pin = { x: S.x + dx, z: S.z, ry: 0, pose: null }; r.ch.holdTo = null; }
    me.ch.holdTo = null;
    cam.x = S.x; cam.z = S.z; cam.yaw = 0; cam.pitch = 0.15; cam.dist = 6;
    runEvent('fw:digest', { birthday: true });
    hud.say('npc:hana', 'わぁ…! 花火、きれい!', 4); setTimeout(() => hud.say('npc:sora', `${settings.name || ''}、誕生日おめでとう!`, 4), 2500);
    bdayShot = { S, t: 0, t2: 0 };   // 写真は町の時間で数える(重い端末でも、花火が開いた瞬間に撮れるように)
    residents.avoid = { x: S.x, z: S.z + 2.6, r: 5 };   // ほかの住人が、写真の前に入らないように
  }
  function birthdayPhoto(S) {
    try {
      const w = renderer.domElement.width, h = renderer.domElement.height, c = new THREE.PerspectiveCamera(62, w / h, 0.1, 600);
      me.x = S.x; me.z = S.z; me.ry = 0; me.ch.root.position.set(S.x, 0, S.z); me.ch.root.rotation.y = 0; me.ch.root.visible = true;
      c.position.set(S.x, 1.25, S.z + 4.3); c.lookAt(S.x, 9, S.z - 40);
      const hid = residents.list.filter(r => !isComp(r) && r.ch.root.visible && Math.hypot(r.ch.root.position.x - S.x, r.ch.root.position.z - (S.z + 3)) < 7);   // 写真の前にいる住人は、うつさない
      hid.forEach(r => { r.ch.root.visible = false; });
      renderer.render(scene, c);
      hid.forEach(r => { r.ch.root.visible = true; });
      const img = new Image();
      img.onload = () => {
        const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const g = cv.getContext('2d'); g.drawImage(img, 0, 0);
        const W = cv.width, fs = Math.round(W * 0.11);
        g.textAlign = 'center'; g.font = `900 ${fs}px Georgia, serif`; g.lineWidth = fs * 0.12; g.strokeStyle = 'rgba(90,40,90,0.7)'; g.fillStyle = '#fff4c2';
        const ty = cv.height * (cv.height > W ? 0.43 : 0.5);   // 花火(上)と3人(下)のあいだに
        g.strokeText('Happy Birthday!', W / 2, ty); g.fillText('Happy Birthday!', W / 2, ty);
        g.font = `700 ${Math.round(fs * 0.32)}px sans-serif`; g.fillStyle = '#fff'; g.fillText(`${settings.name || ''}  ${new Date().toLocaleDateString('ja-JP')}  かまってチャンクTOWN`, W / 2, ty + fs * 0.55);
        photos.addSpecial(cv.toDataURL('image/jpeg', 0.88), 'birthday');
        flash(root); hud.toast('📸 記念写真がアルバムに届いたよ(特別枠)');
      };
      img.src = snapCanvas(renderer.domElement);
    } catch (e) { console.warn('[town] birthday photo', e); }
  }
  // 誕生月がおわった翌月:サブスク半額のお知らせ(1年に1回)
  function birthdayAfter(force) {
    const b = bdayMD(); if (!b && !force) return;
    const n = new Date(), next = b ? b.m % 12 + 1 : 0, key = 'after' + n.getFullYear();
    if (!force && (n.getMonth() + 1 !== next || storage.get('bdayAfter') === key)) return;
    storage.set('bdayAfter', key);
    hud.dialog({ name: '🎁 お誕生月のおまけ', text: '誕生月のゲーム無料はおしまい。ありがとう! いまだけ、サブスクが半額で始められるよ。', choices: [{ label: 'くわしく見る', fn: () => { if (opt.onSubscribe) opt.onSubscribe({ offer: 'birthday-half' }); else hud.toast('アプリ版では、ここから購入の画面が開きます'); } }, { label: 'またあとで', fn: () => {} }] });
  }
  function birthdayTestRun(k) {
    if (k === 'off') { bdayTest = ''; hud.toast('誕生日テストをやめた'); return; }
    if (k === 'after') { birthdayAfter(true); return; }
    bdayTest = k === 'night' ? 'night' : 'day'; storage.set('bday', null); bdayHello = false; bdayCool = 0;
    if (k === 'night') { const s = bst(); s.fw = 0; bsave(s); }
    else { const s = bst(); s.fw = 1; bsave(s); }   // 昼のテストでは、花火は後で(夜のテストで見る)
    hud.toast(k === 'night' ? '🎂 誕生日の夜のテスト:花火と写真' : '🎂 誕生日のテスト:住人に会いに行ってみてね');
  }
  function openApp(id, params) {
    try { if (loadPct >= 1) residents.prepare(env.hour, 4); } catch (e) { }   // 画面が切りかわるときに、この先に出てくる住人の体を読んでおく
    if (!(params && params.solo)) {   // 単体モード(運営の試し)は、町の「遊んだ記録」に数えない
      bumpUse(id === 'fishing' && params && params.tab === 'en' ? 'fishing-en' : id);
      if (['fishing', 'chunkcards', 'omikuji', 'punichunk', 'gamebox', 'amuse', 'merge'].includes(id)) markPlay(id);
    }
    // 組み込み先(チャンクタウン)が開くアプリ(ゲームなど)は、そちらに任せる
    if (opt.openExternal?.(id, params)) { input.clear(); return; }
    if (!appHost.has(id)) { hud.toast('まだ準備中みたい'); return; }
    audio.play('open'); input.clear(); input.enabled = false;
    appHost.open(id, params);
  }
  offs.push(bus.on('ui:action', doAction));
  // 会話の窓が閉じても、すぐには相手を放さない。選択肢から次の窓が開く(窓の入れかえ)あいだも、その場にいてもらう。
  // (以前は窓が閉じるたびに放していたので、話の続きを足すたびに「話の途中で歩いていく」がくり返し起きていた。ここ1か所で止める)
  offs.push(bus.on('ui:dialogClosed', () => {
    const r = talkingTo; if (!r) return;
    const chk = () => { if (talkingTo !== r) { if (!r.talking || talkingTo) { if (talkingTo !== r) r.talking = false; } return; } if (hud.busy || appHost.current) { setTimeout(chk, 500); return; } r.talking = false; talkingTo = null; };
    setTimeout(chk, 700);
  }));
  offs.push(bus.on('ui:panelClosed', () => { if (talkingTo) talkingTo.talking = false; talkingTo = null; }));
  // 勉強を続けたメダル:もらったら持ち物に入れて知らせる(家の壁にかざれる)
  const medalCheck = () => { try { const nw = furn.grantMedals(opt.medals?.()); if (nw.length) opt.onEvent?.('app:event', { name: 'bonus', data: { kind: 'medal', n: nw.length } }); if (nw.length && started) hud.toast(`🏅 ${nw.map(i => i.name).join('・')}をもらった! 家の壁にかざれるよ`); } catch (e) { } };
  { const mi = setInterval(medalCheck, 15000); offs.push(() => clearInterval(mi)); setTimeout(medalCheck, 3000); }
  offs.push(bus.on('app:open', () => soundSync()));
  offs.push(bus.on('app:close', ({ id }) => {
    if (id === 'pianoLive' && seat?.piano) me.ch.pose = 'sit';
  }));
  offs.push(bus.on('app:close', () => { setTimeout(soundSync, 0); input.enabled = true; audio.play('close'); hud.setCoins(wallet.get(), gemsNow()); }));
  if (opt.wallet?.onChange) offs.push(opt.wallet.onChange(w => bus.emit('wallet', w)));
  const PAYN = [['fortune', '占いの館'], ['tarot', 'タロット'], ['cafe', 'カフェ'], ['gamebox', 'ゲーム'], ['furniture', '家具'], ['voucher', '商品券'], ['fishing', '釣りのお店'], ['photo', '写真'], ['luna', '占い']];
  offs.push(bus.on('wallet', w => {
    hud.setCoins(w.coins, gemsNow());
    if (w.delta > 0) { audio.play('coin'); hud.toast(`🪙 +${w.delta}`); }
    else if (w.delta < 0) { audio.play('pay'); try { receipt({ label: (PAYN.find(([k]) => String(w.reason || '').includes(k)) || [0, 'おかいもの'])[1], before: w.coins - w.delta, spent: -w.delta, after: w.coins }); } catch (e) { console.error(e); } }   // 買ったら、音と一緒に「元いくら − いくら = のこり」を出す
  }));
  offs.push(bus.on('toast', t => hud.toast(t)));
  offs.push(bus.on('sfx', n => audio.play(n)));
  const SAY = ['こんにちは!', 'いい天気だね', 'いっしょに遊ぼう!', 'またね〜'];
  let backHome = false;   // 家のゲーム機から始めたら、終わったら家にもどる
  const goHome = () => { if (!backHome) return false; backHome = false; setTimeout(() => openApp('home', {}), 400); return true; };
  // ゲーム機から「町の中で遊ぶ」もの
  // 町の中の外遊びを始める(ゲーム機・タイトルの「アミューズメント」から)
  const launchOutdoor = what => {
      if (what === 'snow3d') {   // 町のランダムな場所で
        const ids = Object.keys(city.graph.nodes).filter(id => !/^pd|^p\d/.test(id)), n = city.graph.nodes[ids[Math.floor(Math.random() * ids.length)]];
        me.x = n.x; me.z = n.z; me.ry = Math.random() * Math.PI * 2; cam.x = me.x; cam.z = me.z;
        const cand = residents.list.filter(r => r.ch.rig); const opp = cand[Math.floor(Math.random() * cand.length)];
        opp.ch.root.position.set(me.x + Math.sin(me.ry) * 8, 0, me.z + Math.cos(me.ry) * 8);
        battle.start(opp, 2, backHome);
      } else if (what === 'golf' || what === 'frisbee') sport?.start(what, { any: true, home: backHome });
      else if (what === 'golfcourse') goPlaceNow('golf');   // アミューズメントセンターからは、バスの場面なしで
  };
  offs.push(bus.on('app:event', e => {
    if (e?.name !== 'launch') return;
    const what = e.data?.what; backHome = e.data?.from === 'home';
    setTimeout(() => launchOutdoor(what), 350);
  }));
  offs.push(bus.on('ui:snow', ph => {
    if (!started || seasons.season !== 'winter') return; audio.unlock();
    if (ph === 'down') { if (!snow.holding) snow.start(); }
    else if (snow.making) { snow.finish(); hud.toast('画面をタップした所へ投げよう'); }
  }));
  // ⛄ 雪合戦と同じボタン:持っていれば置く / 近くに雪だるまがあれば持つ / なければつくる
  offs.push(bus.on('ui:man', () => {
    if (!started || hud.busy || appHost.current || battle.active || SPA() || seasons.season !== 'winter') return; audio.unlock();
    const fx = me.x + Math.sin(me.ry) * 1.7, fz = me.z + Math.cos(me.ry) * 1.7;
    if (seasons.carrying()) { if (seasons.put(fx, fz)) { audio.play('close'); hud.toast('雪だるまを置いた'); } return; }
    if (snow.making || snow.holding) return;
    const sn = seasons.nearest(me.x, me.z, 2.4);
    if (sn) { if (seasons.lift(sn.i)) { audio.play('open'); hud.toast('雪だるまを持った(画面をタップで投げる)'); } }
    else if (seasons.build(fx, fz)) { audio.play('open'); hud.toast('ころころ…雪だるまができた!'); }
  }));
  // 💨 よける(雪合戦と同じ:向いている方・動いている方へすばやく転がる)
  // 投げた雪だるまの当たり判定:壁・地面(あとが残る)と、住人への直接ヒット
  const mcRay = new THREE.Raycaster();
  function manCheck(a, b) {
    const d = b.clone().sub(a), L = d.length(); if (L < 1e-5) return null; d.divideScalar(L);
    for (const r of residents.list) { if (!r.ch.root.visible || r.hidden) continue; const q = r.ch.root.position; if (b.y > -0.1 && b.y < 1.8 && Math.hypot(q.x - b.x, q.z - b.z) < 0.7) return { p: b.clone(), n: d.clone().negate(), npc: r }; }
    mcRay.set(a, d); mcRay.far = L + 0.3; const h = mcRay.intersectObjects(city.meshes, false)[0];
    if (h && h.distance <= L + 0.3 && h.point.y > 0.05) return { p: h.point, n: h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : new THREE.Vector3(0, 1, 0) };
    return null;
  }
  let dodgeT = 0, dodgeCd = 0, ddx = 0, ddz = 0, dodgeRot = false, dodgeSp = 8.5, dodgeClip = false;
  offs.push(bus.on('ui:down', () => { if (ride && !ride.dive && !ride.bn && !hud.busy && (ride.altT || 0) > 0) { ride.altT = Math.max(0, ride.altT - 3); audio.play('wave'); } }));   // さがる(3mずつ)
  offs.push(bus.on('ui:dodge', () => {
    if (ride) { if (!ride.dive && !ride.bn && !hud.busy) { ride.altT = Math.min(40, (ride.altT || 0) + 3); audio.play('wave'); } return; }   // 乗っている間は「うく」
    if (!started || hud.busy || appHost.current || battle.active || SPA() || seat || seasons.carrying() || snow.making || dodgeT > 0 || dodgeCd > 0) return;
    const m = lastMoveDir || { x: Math.sin(me.ry), z: Math.cos(me.ry) }; ddx = m.x; ddz = m.z; dodgeT = 0.55; dodgeSp = 8.5; dodgeCd = 1.4; audio.play('wave');
    dodgeClip = !!(me.ch.roll && me.ch.roll(0.9)); if (dodgeClip || (me.ch.glb && me.ch.roll)) { dodgeT = 0.9; dodgeSp = 8.5 * 0.55 / 0.9; }   // 3Dの体は、Mixamoの前転で(進む長さは同じ)
  }));
  { let d0 = null; const cv = renderer.domElement;   // 雪玉を持っているとき:画面をタップした所へ投げる
    cv.addEventListener('pointerdown', e => { d0 = { x: e.clientX, y: e.clientY, t: performance.now() }; });
    const onUp = e => {   // 町の操作が指をつかまえる(capture)ので、はなしたのは window で受ける
      if (!d0 || hud.busy || appHost.current || !(snow.holding || battle.active || seasons.carrying())) { d0 = null; return; }
      const ok = Math.hypot(e.clientX - d0.x, e.clientY - d0.y) < 12 && performance.now() - d0.t < 400; d0 = null; if (!ok) return;
      if (battle.active) { battle.tap(e.clientX, e.clientY, cv.getBoundingClientRect()); return; }
      if (seasons.carrying()) {   // 雪だるまを持っているとき:タップした地面へ投げる(着いたらそこに立つ)
        const rc = cv.getBoundingClientRect(); ndc2.set(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1); ray.setFromCamera(ndc2, camera);
        const pt = new THREE.Vector3(); if (!ray.ray.intersectPlane(groundPl, pt)) return;
        if (Math.hypot(pt.x - me.x, pt.z - me.z) > 12) { hud.toast('そこは遠すぎるよ'); return; }
        const [lx, lz] = collide(pt.x, pt.z, 0.5); if (seasons.launch(new THREE.Vector3(me.x, 1.9, me.z), new THREE.Vector3(lx, 0, lz), (x, z, h) => { if (h) { snow.fx(h.p, h.n, 3, h.npc ? h.npc.ch.root : null); if (h.npc) snow.hitNpc(h.npc, 3); } else snow.fx(new THREE.Vector3(x, 0.2, z), new THREE.Vector3(0, 1, 0), 3); }, manCheck)) { audio.play('wave'); me.ch.wave?.(); }
        if (!seasons.carrying()) { me.ch.pose = null; me.ch.throwGo && me.ch.throwGo(); }   // 投げる動き
        return;
      }
      const r = snow.throwAt(e.clientX, e.clientY, cv.getBoundingClientRect());
      if (r === 'far') hud.toast('そこは遠すぎるよ'); else if (r) { audio.play('wave'); me.ch.wave?.(); }
    };
    window.addEventListener('pointerup', onUp); offs.push(() => window.removeEventListener('pointerup', onUp)); }
  { let t0 = null; const cv = renderer.domElement;   // 住人をタップ=そっちを向く(自分視点)、ダブルタップ=駆けよって話しかける
    root.addEventListener('pointerdown', e => { t0 = e.target === cv || e.target === root || e.target.classList?.contains('tw-canvas') ? { x: e.clientX, y: e.clientY, t: e.timeStamp } : null; }, true);
    const pick = (cx, cy) => {
      const rc = cv.getBoundingClientRect(); let best = null, bd = Infinity; const v = new THREE.Vector3();
      for (const r of [...residents.list, ...places.npcs(), ...(boy && boy.ch.root.visible ? [boy] : [])]) {   // ビーチなど、ほかの場所の住人も同じ(どの場所でも、タップ=向く・ダブルタップ=駆けよって話す)
        if (!r.ch.root.visible || r.def.mascot) continue;
        const H = r.ch.glb ? r.ch.height : 1.6, p = r.ch.root.position;
        v.set(p.x, H * 0.55, p.z).project(camera); if (v.z > 1) continue;
        const sx = rc.left + (v.x + 1) / 2 * rc.width, sy = rc.top + (1 - v.y) / 2 * rc.height;
        v.set(p.x, H, p.z).project(camera); const top = rc.top + (1 - v.y) / 2 * rc.height, half = Math.max(28, Math.abs(sy - top) * 1.1);
        const d = Math.hypot(cx - sx, (cy - sy) * 0.6); if (d < half && d < bd) { bd = d; best = r; }
      }
      return best;
    };
    const up = e => {
      const s0 = t0; t0 = null;
      if (!s0 || !started || hud.busy || appHost.current || battle.active || SPA() || seat || camMode !== 'follow' || snow.holding || seasons.carrying()) return;
      if (Math.hypot(e.clientX - s0.x, e.clientY - s0.y) > 12 || e.timeStamp - s0.t > (window.__tapMs || 450)) return;   // 指を置いた時刻・はなした時刻で比べる(重いときも正しく)
      const r = pick(e.clientX, e.clientY), now = e.timeStamp;
      if (!r && ambient.catPos && ambient.catShown) {   // ねこ: 住人と同じ操作(1回タップ=そっちを見る、2回タップ=駆けよって、しゃがんでなでる)
        const c = ambient.catPos, rc = cv.getBoundingClientRect(), v = new THREE.Vector3(c.x, 0.3, c.z).project(camera), sx = rc.left + (v.x + 1) / 2 * rc.width, sy = rc.top + (1 - v.y) / 2 * rc.height;
        if (v.z < 1 && Math.hypot(e.clientX - sx, e.clientY - sy) < 46) {
          if (lastCatTap && now - lastCatTap < (window.__tapMs || 380)) { lastCatTap = 0; const dx = me.x - c.x, dz = me.z - c.z, d = Math.hypot(dx, dz) || 1; approach = null; lookAtR = null; lastGround = null; goTo = { x: c.x + dx / d * 0.75, z: c.z + dz / d * 0.75, stuck: 0, cat: true }; if (d < 1.2) { goTo = null; startPet(); } }
          else { lastCatTap = now; me.ry = Math.atan2(c.x - me.x, c.z - me.z); }
          return;
        }
      }
      // 2回目のタップ:1回目で向きが変わり始めて相手が画面上で少し動くので、外れても1回目の相手へ
      if (lastTap && (!r || lastTap.r === r) && now - lastTap.t < (window.__tapMs || 380)) { const R = lastTap.r; lastTap = null; approach = { r: R, stuck: 0 }; lookAtR = R; lookManual = null; return; }
      if (!r) {   // 自分をタップ:引き → 寄り → 一人称
        const H = me.ch.glb ? me.ch.height : 1.6, rc = cv.getBoundingClientRect(), v = new THREE.Vector3(me.x, H * 0.55, me.z).project(camera);
        const sx = rc.left + (v.x + 1) / 2 * rc.width, sy = rc.top + (1 - v.y) / 2 * rc.height; v.set(me.x, H, me.z).project(camera);
        const top = rc.top + (1 - v.y) / 2 * rc.height, half = Math.max(34, Math.abs(sy - top) * 1.2);
        if (v.z < 1 && Math.hypot(e.clientX - sx, (e.clientY - sy) * 0.6) < half) {
          lastAct = performance.now();
          if (view === 'far') { view = 'near'; camGoal = { dist: 7, pitch: 0.5 }; }
          else if (view === 'near') { view = 'fp'; fpPitch = 0; camGoal = null; me.ch.root.visible = false; }
          return;
        }
        // 地面を2回タップ=そこへ走っていく(途中でスティックを動かす・住人をタップする、などをしたら中止)
        { const ndc = new THREE.Vector2(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1); ray.setFromCamera(ndc, camera);
          const hit = ray.ray.intersectPlane(groundPl, new THREE.Vector3());
          if (!hit || Math.hypot(hit.x - camera.position.x, hit.z - camera.position.z) > 90) { lastGround = null; return; }
          if (lastGround && now - lastGround.t < (window.__tapMs || 380) && Math.hypot(e.clientX - lastGround.sx, e.clientY - lastGround.sy) < 48) {
            lastGround = null; approach = null; lookAtR = null; lastAct = performance.now(); { const lim = Math.max(240, Math.abs(me.x) + 120, Math.abs(me.z) + 120); goTo = { x: clamp(hit.x, -lim, lim), z: clamp(hit.z, -lim, lim), stuck: 0 }; }   // ビーチなど町の外の場所(x=1400付近)でも、タップした所へ走る return;
          }
          lastGround = { t: now, sx: e.clientX, sy: e.clientY }; }
        return;
      }
      goTo = null; lastGround = null;
      lastTap = { r, t: now }; lookAtR = r; approach = null; lookManual = null;   // 新しくタップしたら、また自動で向く
    };
    window.addEventListener('pointerup', up); offs.push(() => window.removeEventListener('pointerup', up)); }
  offs.push(bus.on('ui:emote', k => {
    if (!started) return;
    audio.unlock();
    if (k === 'petCat') { startPet(); return; }
    if (k === 'feed') { if (ambient.feed(me.ch.root.position, me.ch.root.rotation.y)) { hud.toast('🌾 ぱらぱら…'); audio.play('wave'); } else hud.toast('まだ、えさが残ってるよ'); }
    else if (k === 'wave') {
      me.ch.wave(); audio.play('wave'); net?.emote('wave');
      // 目の前の1人だけが、手をふりかえす
      const fx = Math.sin(me.ry), fz = Math.cos(me.ry);
      const cand = residents.list.filter(r => r.ch.root.visible && !r.ride).map(r => { const dx = r.ch.root.position.x - me.x, dz = r.ch.root.position.z - me.z, d = Math.hypot(dx, dz); return { r, d, front: d > 0 ? (dx * fx + dz * fz) / d : 1 }; }).filter(o => o.d < 4.2 && o.front > 0.3).sort((a, b) => a.d - b.d)[0];
      if (cand) {
        const R = cand.r, L = { baron: 'ふはは、わが輩に手をふるとは!', gon: 'おっ、よう!', koharu: 'こんにちは。', maru: 'まいど!', yuzu: 'こんにちは、です', shiori: '……こんにちは', mii: 'あ、こんにちは〜', chunkkun: 'ふわふわ〜' }[R.def.id] || 'やあ!';
        setTimeout(() => { R.ch.wave(); hud.say('npc:' + R.def.id, L, 3); }, 450 + Math.random() * 250);
      }
    }
    else if (k === 'say') { const t = SAY[Math.floor(Math.random() * SAY.length)]; hud.say(me.id, t); net?.say(t); }
  }));
  // ---- 占いの館(ルナは館の中。タロットにはAI・英語モード・ふりかえりを渡す) ----
  function fortuneParams() {
    const luna = () => residents.list.find(x => x.def.id === 'luna');
    return {
      ai, hour: () => env.hour, getEn: () => ({ on: !!settings.en, level: settings.enLevel }),
      lunaOut: () => { const r = luna(); return !!(r && r.ch.root.visible); },
      talkLuna: () => { const r = luna(); if (!r) return; appHost.close(); setTimeout(() => { if (!hud.busy) talkTo(r); }, 200); },
      logWord: (en, ja, kind) => logWord(en, ja, kind, 'tarot'),
      rec: (cat, text, key) => social.putInfo(cat, text, key),   // 占いの結果を「町のひみつ」へ
      saveWord: (en, ja) => hud.toast(addNote({ kind: 'word', text: en, meaning: ja, npc: 'タロット占い' })),   // 単語ノートへ(タップで選んだときだけ)
      tarotArt: opt.tarotArt || '',   // タロットの絵の差し替え先(<ここ><カードid>.webp)
    };
  }
  // ---- さがす(マップ・一覧・ワープ) ----
  const entities = () => {
    const out = residents.list.map(r => r.def.id === 'luna' && !r.ch.root.visible ? { id: 'npc:luna', kind: 'npc', name: r.def.name, yomi: r.def.yomi, role: r.def.role, x: -40.5, z: -20, inside: '占いの館の中' }   // ルナは館の中(入口へ飛べる)
      : ({ id: 'npc:' + r.def.id, kind: 'npc', name: r.def.name, yomi: r.def.yomi, role: r.def.role, x: r.ch.root.position.x, z: r.ch.root.position.z, away: !r.ch.root.visible }));
    for (const [id, q] of peers) out.push({ id, kind: 'player', name: q.name || 'だれか', role: 'プレイヤー', x: q.ch.root.position.x, z: q.ch.root.position.z });
    return out;
  };
  // 立った場所から、いちばん先まで開けている向きをえらぶ(好みの向きがひらけていれば、それを優先)
  function openHeading(x, z, pref) {
    const clear = a => { let d = 0; for (; d < 14; d += 0.7) { const [cx, cz] = collide(x + Math.sin(a) * (d + 0.7), z + Math.cos(a) * (d + 0.7)); if (Math.hypot(cx - (x + Math.sin(a) * (d + 0.7)), cz - (z + Math.cos(a) * (d + 0.7))) > 0.05) break; } return d; };
    if (clear(pref) >= 6) return pref;
    let best = pref, bs = -1e9;
    for (let k = 0; k < 24; k++) {
      const a = pref + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (Math.PI / 12);
      const sc = clear(a) - Math.abs(Math.atan2(Math.sin(a - pref), Math.cos(a - pref))) * 1.2;
      if (sc > bs) { bs = sc; best = a; }
    }
    return best;
  }
  function jumpTo(e) {
    if (places.cur) { if (SPA()) return; places.leave(); placeBack = null; }   // ゴルフ場・ビーチから町の場所へ飛ぶときは、町にもどる
    if (e.kind === 'npc' && e.inside) return jumpTo({ id: 'pl:fortune', kind: 'place', name: '占いの館', x: -40.5, z: -20, fx: -1, fz: 0 });   // ルナは館の中:館の入口へ
    // 相手の手前(南側)に立つ。建物の中なら押し出す。向きは、壁でなく開けた方へ
    // 入口のある場所は、入口の正面(そのまま入れる距離 1.6。入口の範囲は 2.4)に立って、入口のほうを向く
    const front = e.kind === 'place' && e.fx !== undefined;
    let [x, z] = e.id?.startsWith('pl:visit-') ? [e.x,e.z] : front ? [e.x + e.fx * 1.6, e.z + e.fz * 1.6] : e.kind === 'place' || e.kind === 'point' ? [e.x, e.z] : [e.x, e.z + 1.7];
    [x, z] = collide(x, z);
    const ry = front ? Math.atan2(-e.fx, -e.fz) : openHeading(x, z, e.kind === 'place' || e.kind === 'point' ? Math.PI : Math.atan2(e.x - x, e.z - z));
    me.x = x; me.z = z; me.ry = ry; me.speed = 0; cam.yaw = ry + Math.PI; cam.x = x; cam.z = z;
    audio.play('wave');
    if (e.kind === 'npc') {   // 飛んだ先の住人とは、すぐ話せる
      const r = residents.list.find(x => 'npc:' + x.def.id === e.id);
      if (r) setTimeout(() => { if (started && !hud.busy && !appHost.current && r.ch.root.visible) talkTo(r); }, 120);
    } else hud.toast(`${e.name}のところへ`);
  }
  // 住人を、外遊び(対戦・協力)に誘う。有料会員はいつでも、無料会員はその季節のものだけ。ビーチバレーは有料会員だけ
  const INVITE = [
    { k: 'golf', n: '⛳ ミニゴルフ', season: 'spring' }, { k: 'frisbee', n: '🥏 フリスビー', season: 'autumn' },
    { k: 'snow', n: '⛄ 雪合戦', season: 'winter' }, { k: 'fish', n: '🎣 釣り勝負', season: 'summer', skip: 'fishing' },
    { k: 'volley', n: '🏐 ビーチバレー', paid: true },
  ];
  const SWIM_IDS = ['hana', 'luna', 'choco', 'shiori', 'mii', 'koharu', 'yuzu', 'hikari'];
  // 人どうしの通信ができたとき用: 無料会員が有料会員に誘われたら、季節に関係なく1日1回だけ遊べる
  function inviteOk(g, { byPaid = false } = {}) {
    if (paidOk()) return true;
    if (g.paid) return false;
    if (seasons.season === g.season) return true;
    if (byPaid) { const d = new Date().toDateString(); if (storage.get('invPaidDay') !== d) { storage.set('invPaidDay', d); return true; } }
    return false;
  }
  function inviteMenu(r, items, back) {
    const L = INVITE.filter(g => inviteOk(g) && !(g.skip && items.some(it => it.key === g.skip)) && !(g.k === 'volley' && !SWIM_IDS.includes(r.def.id)));
    if (!L.length) { hud.dialog({ name: r.def.name, text: 'いまの季節は、いっしょにできる遊びがないみたい…', choices: [{ label: '← もどる', fn: back }] }); return; }
    hud.dialog({ name: r.def.name, text: 'なにして遊ぶ?', choices: [...L.map(g => ({ label: g.n, fn: () => setTimeout(() => side(g), 0) })), { label: '← もどる', fn: back }] });
    function side(g) {
      hud.dialog({ name: r.def.name, text: `${g.n.replace(/^\S+ /, '')}、どうする?`, choices: [
        { label: '🤝 協力(なかまになる)', fn: () => setTimeout(() => go(g, true), 0) }, { label: '⚔️ 対戦(相手になる)', fn: () => setTimeout(() => go(g, false), 0) }, { label: '← もどる', fn: () => setTimeout(() => inviteMenu(r, items, back), 0) }] });
    }
    function go(g, coop) {
      const preset = [{ kind: 'me', team: 1 }, { kind: 'cpu', who: r.def.id, team: coop ? 1 : 0, level: 'normal' }];
      try { hud.closeDialog?.(); } catch (e) { } r.talking = false; talkingTo = null;
      if (g.k === 'golf' || g.k === 'frisbee') sport.start(g.k, { preset });
      else if (g.k === 'snow') battle.start(r, 2, false, null, preset);
      else if (g.k === 'fish') openApp('fishing', { vs: 'multi', preset });
      else if (g.k === 'volley') { if (places.cur === 'beach') volleyMenu(preset); else Promise.resolve(goPlaceNow('beach')).then(() => setTimeout(() => { if (places.cur === 'beach') volleyMenu(preset); }, 600)); }
    }
  }
  function openFind() {
    if (!started || appHost.current || hud.busy) return;
    input.clear(); audio.unlock(); audio.play('tap');
    if (places.cur) {   // ビーチ・ゴルフ場: 町の地図は使わない。ビーチでは水着の住人だけ呼べる
      const home = { label: '🏠 町にもどる', fn: () => leavePlaceNow() };
      if (places.cur !== 'beach') { hud.dialog({ name: '⛳ ゴルフ場', text: '町にもどりますか?\n(ここでは住人を呼べないよ)', choices: [home, { label: 'やめる', fn: () => { } }] }); return; }
      const L = places.callable();
      if (!L.length) { hud.dialog({ name: '🏖 ビーチ', text: 'いま呼べる人がいないよ。町にもどりますか?', choices: [home, { label: 'やめる', fn: () => { } }] }); return; }
      let picked = false;   // だれも選ばずに閉じたら「町にもどりますか?」
      hud.dialog({ name: '🏖 だれを呼ぶ?', text: 'ビーチにいる人を呼べるよ。\n(ほかの住人は、町にいます)', choices: [...L.map(c => ({ label: c.name, fn: () => { picked = true;
        const [x, z] = collide(me.x + Math.sin(me.ry) * 1.9, me.z + Math.cos(me.ry) * 1.9);
        if (places.callTo(c.id, x, z)) { audio.play('wave'); hud.toast(`${c.name}を呼んだよ`); } } }))] });
      const off = bus.on('ui:dialogClosed', () => { off(); setTimeout(() => { if (!picked && places.cur === 'beach' && !hud.busy) hud.dialog({ name: '🏖 ビーチ', text: '町にもどりますか?', choices: [home, { label: 'もどらない', fn: () => { } }], bare: true }); }, 0); });
      return;
    }
    openFinder({ hud, city, residence: homes.state, areaName: city.areaName, getMe: () => me, getEntities: entities, onJump: jumpTo,
      onCall: e => {   // 休み中の人: 「呼び出しますか?」→ すぐ目の前にあらわれる
        const r = residents.list.find(x => 'npc:' + x.def.id === e.id); if (!r) return;
        hud.dialog({ name: r.def.name, role: '休み中', text: `${r.def.name}を、ここに呼び出しますか?`, choices: [{ label: '呼び出す', fn: () => {
          const [x, z] = collide(me.x + Math.sin(me.ry) * 1.9, me.z + Math.cos(me.ry) * 1.9);
          residents.summon(r.def.id, x, z); audio.play('wave'); lookAtR = null; setTimeout(() => { try { r.ch.wave?.(); } catch (e2) { } }, 400);
        } }, { label: 'やめる', fn: () => { } }] });
      }, getHints: () => finds.hinted() });
  }
  offs.push(bus.on('ui:find', () => { if (sport.active) sport.courseMap(); else openFind(); }));   // ゴルフ・フリスビーの間は、コース全体マップ
  on(window, 'keydown', e => { if (e.code === 'KeyM' && !e.repeat && !e.target.closest?.('input,textarea')) { if (hud.busy) { hud.closePanel(); return; } openFind(); } });
  offs.push(bus.on('ui:notes', () => openNoteBook()));
  offs.push(bus.on('ui:lang', () => { settings.en = settings.en ? 0 : 1; save(); bus.emit('lang', { on: !!settings.en }); hud.toast(settings.en ? 'English モード' : '日本語モード'); }));
  bus.emit('lang', { on: !!settings.en });
  // 写真:いま見えている画面のまま撮る(HUDは写らない)。のこすのは はじめ1枚、ダイヤで5枚まで。切り取りはアルバムで
  offs.push(bus.on('app:open', () => root.querySelector('.tw-shot')?.remove()));   // アプリを開いたら写真のカードは消す
  offs.push(bus.on('ui:photo', () => {
    if (!started || appHost.current || hud.busy) return;
    renderer.render(scene, camera);
    const src = snapCanvas(renderer.domElement);
    flash(root); audio.unlock(); audio.play('tap');
    shotCard(root, src, { gems: opt.gems, cfg: opt.photo, openAlbum: () => openApp('album') });
  }));
  offs.push(bus.on('ui:daily', () => { if (started) opt.onEvent?.('app:event', { name: 'daily' }); }));   // 今日はここまで(どこからでも)
  // assets 配下の独立モジュール。町のバンドルに編集画面やIKを取り込まない。
  let studio=null;
  async function motionStudio(){
    if(studio || !(opt.openAdmin || social.admin()))return;
    const base=new URL(urlModels('studio/'),document.baseURI);
    const session=new AbortController();
    studio=session;
    hud.closePanel();input.clear();input.enabled=false;audio.suspend();
    hud.toast('モーション編集を開きます');
    try{
      const entry=new URL('index.js',base);entry.searchParams.set('v',__BUILD__);
      const { open }=await import(entry.href);
      if(session.signal.aborted)return;
      await open({base,signal:session.signal,score,stand,ghToken,setTake,bindFace,microphone,GLTFLoader,
        admin:()=>!!opt.openAdmin||social.admin(),
        player:()=>({actor:settings.look==='ren'?'self:ren':'self:mio',ch:me.ch,renderTown:cam=>renderer.render(scene,cam||camera)}),
        studioStage,T:studioThree});
    }catch(e){if(!session.signal.aborted){console.warn('モーション編集',e);hud.toast('編集画面を読み込めませんでした');}}
    finally{studio=null;if(!session.signal.aborted){input.clear();input.enabled=true;timer.update();if(!held&&!paused)audio.resume();}}
  }
  offs.push(bus.on('ui:menu', () => {
    if (!started) return;
    const seg = (key, opts) => `<div class="tw-seg">${opts.map(([v, l]) => `<button class="tw-btn${settings[key] == v ? ' on' : ''}" data-k="${key}" data-v="${v}">${l}</button>`).join('')}</div>`;
    const pn = hud.panel(`<h2>せってい</h2>
      <div class="tw-row"><button class="tw-btn main" data-mystat style="width:100%">📋 わたしのステータス</button></div>
      <div class="tw-row">住人との会話${seg('en', [[1, '英語'], [0, '日本語']])}</div>
      <div class="tw-row">画質${seg('quality', [['low', '軽い'], ['mid', 'ふつう'], ['high', 'きれい']])}</div>
      <div class="tw-row">建物(試し)${seg('bldg', [['old', 'いまの'], ['new', '新しい']])}<div class="tw-seg"><button class="tw-btn" data-showroom>見本</button></div></div>
      ${opt.openAdmin || social.admin() ? '<div class="tw-row">モーション編集<button class="tw-btn main" data-act="studio" style="padding:6px 14px">ひらく</button></div>' : ''}
      <div class="tw-row">配置モード<button class="tw-btn" data-act="placer" style="padding:6px 14px">${settings.bldg === 'new' ? 'ひらく' : '新しい見た目で使えます'}</button></div>
      <div class="tw-row">テスト: 句動詞の誘い<button class="tw-btn" data-act="studyinv" style="padding:6px 14px">今すぐ出す</button></div>
      <div class="tw-row">テスト: なかよしウィーク(この端末だけ)<button class="tw-btn" data-act="bondweek" style="padding:6px 14px">${bondWeek() ? 'やめる' : '1時間ためす'}</button></div>
      <div class="tw-row">建物の絵${seg('bldgTex', [['2k', '2K'], ['1k', '1K']])}</div>
      <div class="tw-row">キャラの絵${seg('charTex', [['auto', '自動'], ['hi', '高画質'], ['lite', '軽量']])}</div>
      <div class="tw-note">自動: スマホは軽量、パソコンは高画質。切りかえは、次に町を開いたときから(軽量は読みこみが半分ほど)。</div>
      ${opt.openAdmin ? `<div class="tw-row">住人の大きさ<span style="display:flex;gap:8px;align-items:center;width:62%"><input class="tw-sz" data-k="npc" type="range" min="1" max="3" step="0.05" value="${SIZE_NOW.npc}" style="flex:1"><b class="tw-szv" style="width:2.8em;text-align:right">${SIZE_NOW.npc.toFixed(2)}</b></span></div>` : ''}
      ${opt.openAdmin ? `<div class="tw-row">自分の大きさ<span style="display:flex;gap:8px;align-items:center;width:62%"><input class="tw-sz" data-k="player" type="range" min="1" max="3" step="0.05" value="${SIZE_NOW.player}" style="flex:1"><b class="tw-szv" style="width:2.8em;text-align:right">${SIZE_NOW.player.toFixed(2)}</b></span></div>` : ''}
      <div class="tw-row">低負荷モード${seg('lite', [[0, 'オフ'], [1, 'オン']])}</div>
      <div class="tw-note">オンにすると、解像度・影・光のにじみ・ふちどり・噴水・月をかるくして、30fpsにします(流れ星は残ります)。</div>
      <div class="tw-row">町の猫${seg('catCoat', [['black', '黒猫'], ['white', '白猫'], ['tabby', '茶トラ']])}</div>
      <div class="tw-row">時間の進み${seg('timeSpeed', [[0, '止める'], [1, 'ふつう'], [4, 'はやい']])}</div>
      <div class="tw-row">効果音${seg('sfx', [[0, 'なし'], [0.4, '小'], [0.7, '中'], [1, '大']])}</div>
      <div class="tw-row">時刻<div class="tw-seg"><button class="tw-btn" data-hour="8">朝</button><button class="tw-btn" data-hour="13">昼</button><button class="tw-btn" data-hour="18">夕</button><button class="tw-btn" data-hour="21">夜</button></div></div>
      <div class="tw-row">テスト:時刻<span style="display:flex;gap:8px;align-items:center;width:62%"><input class="tw-t-hour" type="range" min="0" max="24" step="0.25" value="${env.hour.toFixed(2)}" style="flex:1"><b class="tw-t-hv" style="min-width:3.2em;text-align:right"></b></span></div>
      <div class="tw-row">テスト:日付<span style="display:flex;gap:6px;align-items:center"><input class="tw-t-date" type="date" value="${testDate.getFullYear()}-${String(testDate.getMonth() + 1).padStart(2, '0')}-${String(testDate.getDate()).padStart(2, '0')}" style="font:inherit;padding:4px 6px;border-radius:10px;border:2px solid #eadff3"><button class="tw-btn" data-act="today" style="padding:6px 10px">きょう</button></span></div>
      ${opt.openAdmin ? `<div class="tw-row">桜${'<div class="tw-seg"><button class="tw-btn' + (blossomOn ? ' on' : '') + '" data-bl="1">あり</button><button class="tw-btn' + (!blossomOn ? ' on' : '') + '" data-bl="0">なし</button></div>'}</div>` : ''}
      <div class="tw-row">宝さがし大会<button class="tw-btn" data-act="hunt" style="padding:6px 14px">🛠🔍 宝を隠す</button></div>
      <div class="tw-row">流れ星<button class="tw-btn" data-act="meteor" style="padding:6px 14px">いま流す</button></div>
      <div class="tw-row">英語のヒント(すれ違い)${seg('tips', [[0, 'なし'], [1, 'あり']])}</div>
      <div class="tw-row">エンカウント(英語クイズの勝負)${seg('enc', [['off', 'なし'], ['low', 'すくなめ'], ['mid', 'ふつう'], ['high', 'おおめ']])}</div>
      ${opt.openAdmin ? `<div class="tw-row">きせつ(桜・紅葉・雪)<button class="tw-btn" data-act="season" style="padding:6px 14px">${SEASONS[settings.season || 'auto']}</button></div>` : ''}
      ${opt.playOpening ? '<div class="tw-row">オープニング<button class="tw-btn" data-act="opening" style="padding:6px 14px">▶ 見る</button></div>' : ''}
      ${opt.openAloud ? '<div class="tw-row">単語の読み上げ<button class="tw-btn" data-act="aloud" style="padding:6px 14px">ひらく</button></div>' : ''}
      <div class="tw-row">誕生日(花火でお祝い)<button class="tw-btn" data-act="birth" style="padding:6px 14px">${settings.birth ? settings.birth.replace(/-/g, '/') : 'とうろく'}</button></div>
      ${opt.openAdmin ? '<div class="tw-row">運営(花火・日食・月食の予約)<button class="tw-btn" data-act="admin" style="padding:6px 14px">ひらく</button></div>' : ''}
      <div class="tw-row">おとなトーク(18歳以上)<button class="tw-btn" data-act="adult" style="padding:6px 14px">${settings.adult && ageOk() ? 'オン' : 'オフ'}・せってい</button></div>
      <div class="tw-row">ふだんの短いおしゃべりも英語${seg('enShort', [[0, '日本語'], [1, '英語']])}</div>
      <div class="tw-row">おしゃべりの文字の大きさ${seg('dlgFont', [[17, '小'], [19, '中'], [22, '大'], [25, '特大']])}</div>
      <div class="tw-row">おしゃべりの返事の長さ${seg('replyLen', [['short', '短め'], ['normal', 'ふつう'], ['long', '長め']])}</div>
      <div class="tw-row">AIとおしゃべり<button class="tw-btn" data-act="ai" style="padding:6px 14px">${ai.ready ? 'せってい(つながっています)' : 'つなぐ'}</button></div>
      ${opt.onSwitchMode ? `<div class="tw-row">${opt.switchLabel || 'ほかのモード'}<button class="tw-btn" data-act="mode" style="padding:6px 14px">きりかえる</button></div>` : ''}
      <div class="tw-row">キャラクター<button class="tw-btn" data-act="title" style="padding:6px 14px">えらびなおす</button></div>
      <div class="tw-row" style="border:0;justify-content:center"><button class="tw-btn" data-act="close" style="padding:10px 28px">とじる</button></div>`,
      (e, p) => {
        const b = e.target.closest('button'); if (!b) return;
        audio.play('tap'); if (b.dataset.mystat !== undefined) { myStatus(); return; }
        if (b.dataset.showroom !== undefined) { const u = showroomUrl(); if (!window.open(u, '_blank')) location.href = u; return; }   // 建物の見本(運営の確認用)
        if (b.dataset.k) {
          const v = isNaN(+b.dataset.v) ? b.dataset.v : +b.dataset.v;
          settings[b.dataset.k] = v; save();
          if (b.dataset.k === 'en') bus.emit('lang', { on: !!settings.en });
          p.querySelectorAll(`[data-k="${b.dataset.k}"]`).forEach(x => x.classList.toggle('on', x === b));
          if (b.dataset.k === 'quality' || b.dataset.k === 'lite') applyQuality();
          if (b.dataset.k === 'bldg' || b.dataset.k === 'bldgTex') setTimeout(() => location.reload(), 200);   // 建物の見た目は、町を作り直して切りかえる
          if (b.dataset.k === 'charTex') { try { localStorage.setItem('hoshimiya:chartex', String(v)); } catch (e) { } }
          if (b.dataset.k === 'catCoat') ambient.setCatCoat(v);
          if (b.dataset.k === 'timeSpeed') env.speed = v / 60;
          if (b.dataset.k === 'dlgFont') document.documentElement.style.setProperty('--tw-dfs', v + 'px');
          if (b.dataset.k === 'sfx') audio.set({ sfx: v });
          bus.emit('audio', audio.get());
        }
        if (b.dataset.hour) { env.hour = +b.dataset.hour; const r = p.querySelector('.tw-t-hour'); if (r) r.value = env.hour; }
        if (b.dataset.bl) { setBlossom(b.dataset.bl === '1'); p.querySelectorAll('[data-bl]').forEach(x => x.classList.toggle('on', x === b)); }
        if (b.dataset.act === 'meteor') env.meteorNow();
        if (b.dataset.act === 'bondweek') { const on = bondWeek(); try { localStorage.setItem('town:bondWeek', JSON.stringify(on ? 0 : Date.now() + 36e5)); } catch (e) { } b.textContent = on ? '1時間ためす' : 'やめる'; try { social.refreshBoost(); } catch (e) { } hud.toast(on ? 'なかよしウィークのテストを やめた' : '💗 なかよしウィーク(テスト)開始! 1時間 ハート×2'); return; }
        if (b.dataset.act === 'studyinv') { hud.closePanel(); setTimeout(testStudyInvite, 300); return; }
        if (b.dataset.act === 'studio') { motionStudio(); return; }
        if (b.dataset.act === 'placer') { if (settings.bldg === 'new') { hud.closePanel(); placer.open(); } return; }
        if (b.dataset.act === 'adult') { hud.closePanel(); setTimeout(openAdultSetup, 30); }
        if (b.dataset.act === 'notes') { hud.closePanel(); setTimeout(openNoteBook, 30); }
        if (b.dataset.act === 'today') { applyDate(new Date()); const di = p.querySelector('.tw-t-date'); const d = testDate; di.value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; p.querySelectorAll('[data-bl]').forEach(x => x.classList.toggle('on', (x.dataset.bl === '1') === blossomOn)); }
        if (b.dataset.act === 'close') hud.closePanel();
        if (b.dataset.act === 'mode') { hud.closePanel(); setTimeout(() => opt.onSwitchMode(), 30); }
        if (b.dataset.act === 'title') { hud.closePanel(); showTitle(); }
        if (b.dataset.act === 'ai') openAiSetup({ hud, ai });
        if (b.dataset.act === 'season') { const ks = Object.keys(SEASONS), n = ks[(ks.indexOf(settings.season || 'auto') + 1) % ks.length]; settings.season = n; save(); b.textContent = SEASONS[n] + (n === 'auto' ? '(' + SEASONS[seasonOf()] + ')' : ''); applySeason(); }
        if (b.dataset.act === 'birth') { hud.closePanel(); setTimeout(openBirthSetup, 30); }
        if (b.dataset.act === 'opening') { hud.closePanel(); opt.playOpening(); return; }
        if (b.dataset.act === 'aloud') { hud.closePanel(); setTimeout(() => opt.openAloud(), 30); }
        if (b.dataset.act === 'hunt') { hud.closePanel(); setTimeout(() => soc.adminHunt(), 30); return; }
        if (b.dataset.act === 'admin') { hud.closePanel(); setTimeout(() => opt.openAdmin(), 30); }
      }, { outside: true });
    {   // 一般 / 運営 のタブ。運営の項目は、運営のときだけ「運営」タブに出る(一般の人には、タブも項目も出ない)
      const ADM = ['モーション編集', '建物(試し)', '配置モード', '建物の絵', '住人の大きさ', '自分の大きさ', '時間の進み', '時刻', 'テスト:', '桜', '流れ星', 'きせつ', '運営(', '宝さがし大会'], isAdm = !!opt.openAdmin || social.admin();
      const rows = [...pn.querySelectorAll('.tw-row')]; rows.forEach(r => { const t = (r.firstChild && r.firstChild.nodeType === 3 ? r.firstChild.textContent : '').trim(); if (ADM.some(a => t.startsWith(a))) r.dataset.tab = 'adm'; });
      const show = tab => rows.forEach(r => { if (r.querySelector('[data-act="close"]')) return; r.style.display = (r.dataset.tab === 'adm') === (tab === 'adm') ? '' : 'none'; }), notes = pn.querySelectorAll('.tw-note');
      show('gen');
      if (isAdm) {
        const bar = document.createElement('div'); bar.className = 'tw-seg'; bar.style.cssText = 'display:flex;gap:6px;margin:0 0 8px';
        bar.innerHTML = '<button class="tw-btn on" data-tab="gen" style="flex:1">一般</button><button class="tw-btn" data-tab="adm" style="flex:1">🛠 運営</button>';
        pn.querySelector('h2').after(bar);
        bar.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); bar.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); show(b.dataset.tab); notes.forEach(n => { n.style.display = b.dataset.tab === 'gen' ? '' : 'none'; }); });
      }
    }
    pn.querySelectorAll('.tw-sz').forEach(el => el.addEventListener('input', () => { const v = +el.value; setGlbSize(el.dataset.k, v); el.parentNode.querySelector('.tw-szv').textContent = v.toFixed(2); }));
    const hr = pn.querySelector('.tw-t-hour'), hv = pn.querySelector('.tw-t-hv'), dt = pn.querySelector('.tw-t-date');
    const fmt = v => `${String(Math.floor(v)).padStart(2, '0')}:${String(Math.round((v % 1) * 60)).padStart(2, '0')}`;
    hv.textContent = fmt(env.hour);
    hr.addEventListener('input', () => { env.hour = +hr.value; hv.textContent = fmt(+hr.value); });
    dt.addEventListener('change', () => { if (!dt.value) return; const [y, m, d] = dt.value.split('-').map(Number); applyDate(new Date(y, m - 1, d, 12)); pn.querySelectorAll('[data-bl]').forEach(x => x.classList.toggle('on', (x.dataset.bl === '1') === blossomOn)); });
  }));

  function showTitle(intro = false) {
    root.querySelectorAll('.tw-title').forEach(el => el.remove());
    started = false;
    hud.title({ look: settings.look, name: settings.name || (opt.playerName && opt.playerName()) || '', intro }, startAs);
  }
  // 外の音(水音・ざわめき・曲)は、街を歩いているときだけ。アプリ(家・ショップなど)を開いたら止める
  let wasWalk = null;
  function soundSync() {
    const w = !!started && !appHost.current;
    if (w === wasWalk) return; wasWalk = w;
    audio.ambience(w); audio.bgm(w); if (!w) audio.rain(0);
  }
  // 町へ出かける(最初の画面のボタン・組み込み先からの quickStart の両方)
  function startAs({ look, name }) {
      settings.look = look; settings.name = name; save();
      setLook(look); me.ch.root.position.set(me.x, 0, me.z);
      hud.untag(me.id); hud.tag(me.id, name, true);
      audio.unlock(); audio.play('open'); started = true; soundSync();
      if (!netStarted && net) { net.connect({ id: me.id, name, look }); netStarted = true; }
      started = true;
      if (settings.birth && !settings.birthLock) { settings.birthLock = 1; save(); }
      setTimeout(() => { if (soc.gonDaily()) hud.toast('🎒 ゴンが、きょうの拾いものをしてくれたよ'); }, 5000);   // ゴン: 何もしなくても1日1つ
      if (!settings.birth) { const tryBirth = () => { if (settings.birth) return; if (hud.busy || appHost.current || cut.on || introRun) { setTimeout(tryBirth, 5000); return; } openBirthSetup(true); }; setTimeout(tryBirth, 1800); }   // はじめに誕生日をとうろく(物語やアプリの最中は、終わるまで待つ)   // はじめに誕生日をとうろく
      else setTimeout(() => birthdayAfter(), 2500);
      bus.emit('start', { name, look });
      opt.onEvent?.('start', { name, look });
  }
  let netStarted = false;
  bus.on('*', (n, d) => { if (n.startsWith('app:') || n === 'talk' || n === 'wallet') opt.onEvent?.(n, d); });

  // ---- カメラ ----
  const CAM_DEF = { pitch: 0.85, dist: 36 };   // ふだんの見え方(斜め上から、かなり引いて町を見わたす)。🎥のダブルタップで距離を変えられる
  if (settings.camVer !== 2) { delete settings.camView; settings.camVer = 2; save(); }   // 新しい標準の見え方にそろえる(前に保存した距離はリセット)
  const camOk = settings.camView && settings.camView.pitch >= 0.1 && settings.camView.dist >= 3;   // 近すぎ・低すぎの保存値は使わない
  const cam = { yaw: Math.PI, pitch: camOk ? settings.camView.pitch : CAM_DEF.pitch, dist: camOk ? settings.camView.dist : CAM_DEF.dist, x: me.x, z: me.z };
  // ---- カメラ:ふだん=自分についていく(follow) / 動かす(free:カメラだけ自由に) / 固定(fixed:そこに置いて、自分は歩ける) ----
  let camMode = 'follow';
  // 視点: 'far'=引いて見る(ふだん) / 'fp'=自分視点。🎥を押すと切りかえ。
  // 住人をタップ=そっちを向いて自分視点(動きだしたら引いた視点にもどる)、話している間=自分視点で相手を正面に(終わったら もどる)
  // ねこをなでる: しゃがんで(前もって作った姿勢 'pet')、ねこの方を向く。動いたらやめる
  let petT = 0, lastCatTap = 0;
  const startPet = () => { const c = ambient.catPos; if (!c || !ambient.petCat()) return false; me.ry = Math.atan2(c.x - me.x, c.z - me.z); me.speed = 0; me.ch.pose = 'pet'; petT = 2.6; hud.toast('なでなで…　ゴロゴロ ♡'); return true; };
  let talkF_on = false, view = 'far', camGoal = null, lastAct = performance.now(), lookAtR = null, fpPitch = 0, approach = null, lastTap = null, goTo = null, lastGround = null;
  const fpOn = () => !ride && camMode === 'follow' && !battle.active && !SPA() && !seat && (view === 'fp' || !!lookAtR || (!!talkingTo && hud.busy));
  const eyeH = () => (me.ch.glb ? me.ch.height * 0.86 : 1.5);
  on(root, 'pointerdown', () => { lastAct = performance.now(); });
  const panOff = { x: 0, z: 0 };   // 2本指でずらしたカメラ位置
  {   // 2本指ドラッグ:真上から見た地図をずらす感覚で、見ている向き基準の前後左右にカメラ位置をずらす(ゴルフ中に使っていたものと同じ)
    let t1 = null, t2 = null;
    const tg = e => !appHost.current && camMode === 'follow' && !battle.active;
    root.addEventListener('touchstart', e => { if (e.touches.length === 2) { t1 = { x: e.touches[0].clientX, y: e.touches[0].clientY }; t2 = { x: e.touches[1].clientX, y: e.touches[1].clientY }; } }, { passive: true });
    root.addEventListener('touchmove', e => {
      if (e.touches.length !== 2 || !t1 || !t2) return;
      const dx = (e.touches[0].clientX - t1.x + e.touches[1].clientX - t2.x) / 2, dy = (e.touches[0].clientY - t1.y + e.touches[1].clientY - t2.y) / 2;
      t1 = { x: e.touches[0].clientX, y: e.touches[0].clientY }; t2 = { x: e.touches[1].clientX, y: e.touches[1].clientY };
      if (!tg(e)) return;
      lastAct = performance.now(); const y = cam.yaw, fx = -Math.sin(y), fz = -Math.cos(y), rx = Math.cos(y), rz = -Math.sin(y), k = 0.015 + cam.dist * 0.004;   // 見ている向き(前)と右。指についてくる=カメラは逆へ
      panOff.x += rx * -dx * k + fx * dy * k; panOff.z += rz * -dx * k + fz * dy * k;
      const m = Math.hypot(panOff.x, panOff.z); if (m > 140) { panOff.x *= 140 / m; panOff.z *= 140 / m; }
    }, { passive: true });
    root.addEventListener('touchend', e => { if (e.touches.length < 2) { t1 = null; t2 = null; } }, { passive: true });
  }
  const fcam = { x: 0, y: 1.6, z: 0, yaw: 0, pitch: 0 };
  let scW = 0; const scP = new THREE.Vector3(), scL = new THREE.Vector3(), scN = new THREE.Vector3(), scNL = new THREE.Vector3();   // ゴルフ・フリスビー用の特別なカメラ(切りかえの途中経過)
  const heightToV = y => Math.sqrt(Math.max(0, (y - 0.15) / 80)), vToHeight = v => 0.15 + v * v * 80;
  function camFromView() {   // いまの見え方から、動かすカメラの出発点を作る
    const d = new THREE.Vector3(); camera.getWorldDirection(d);
    fcam.x = camera.position.x; fcam.y = camera.position.y; fcam.z = camera.position.z;
    fcam.yaw = Math.atan2(-d.x, -d.z); fcam.pitch = clamp(-Math.asin(clamp(d.y, -1, 1)), -1.5, 1.5);
  }
  function camPreset(name) {
    const sy = cam.yaw, behind = (k) => [me.x + Math.sin(sy) * k, me.z + Math.cos(sy) * k];
    fcam.yaw = sy;
    if (name === 'foot') { [fcam.x, fcam.z] = behind(2.4); fcam.y = 0.22; fcam.pitch = -0.38; }
    else if (name === 'eye') { [fcam.x, fcam.z] = behind(3.4); fcam.y = 1.6; fcam.pitch = 0; }
    else if (name === 'top') { fcam.x = me.x; fcam.z = me.z + 0.001; fcam.y = 40; fcam.pitch = 1.5; }
    else if (name === 'sky') { [fcam.x, fcam.z] = behind(16); fcam.y = 16; fcam.pitch = 0.6; }
    else if (name === 'reset') { delete settings.camView; save(); cam.pitch = CAM_DEF.pitch; cam.dist = CAM_DEF.dist; cam.yaw = me.ry + Math.PI; camMode = 'follow'; me.ch.root.visible = true; hud.toast('カメラをリセットした'); }
    else if (name === 'front') { fcam.x = me.x + Math.sin(me.ry) * 3.4; fcam.z = me.z + Math.cos(me.ry) * 3.4; fcam.y = 1.5; fcam.yaw = me.ry; fcam.pitch = 0.05; }
    camBarDraw();
  }
  const camBar = hud.camBar;
  let camSetOpen = false;   // 🎥の長押しで出す設定(カメラだけ動かす・引く距離)
  offs.push(bus.on('ui:camlong', () => { if (!started || appHost.current || hud.busy || camMode !== 'follow') return; camSetOpen = !camSetOpen; camBarDraw(); audio.play('tap'); }));
  function camBarDraw() {
    if (camMode === 'follow' && camSetOpen) {
      camBar.hidden = false;
      camBar.innerHTML = `<div>🎥 カメラの設定(🎥を押すと、引いて見る ⇔ 自分視点)</div>
        <div class="r" style="align-items:center"><span>引く距離</span><input type="range" class="fd" min="4" max="50" step="0.5" value="${cam.dist.toFixed(1)}"><b class="fdv">${cam.dist.toFixed(1)}</b></div>
        <div class="r"><button class="tw-btn" data-c="free">🎥 カメラだけ動かす</button><button class="tw-btn on" data-c="close">とじる</button></div>`;
      const fd = camBar.querySelector('.fd');
      fd.oninput = () => { cam.dist = +fd.value; camBar.querySelector('.fdv').textContent = cam.dist.toFixed(1); if (view === 'fp') { view = 'far'; settings.view = view; } settings.camView = { pitch: +cam.pitch.toFixed(3), dist: +cam.dist.toFixed(2) }; save(); };
      ['pointerdown', 'touchstart'].forEach(t => fd.addEventListener(t, e => e.stopPropagation(), { passive: true }));
      return;
    }
    if (camMode === 'follow') { camBar.hidden = true; camBar.innerHTML = ''; return; }
    camBar.hidden = false;
    const free = camMode === 'free';
    camBar.innerHTML = `<div>${free ? '🎥 カメラだけ動かしているよ(左下で移動・ドラッグで向き・ピンチで前後)' : '📌 カメラを固定中。自分は歩けるよ'}</div>
      ${free ? `<div class="r"><button class="tw-btn" data-p="foot">👣 足元から</button><button class="tw-btn" data-p="eye">👀 目の高さ</button><button class="tw-btn" data-p="front">🙂 正面から</button><button class="tw-btn" data-p="sky">🚁 空から</button><button class="tw-btn" data-p="top">🦅 真上から</button><button class="tw-btn" data-p="reset">↺ リセット</button></div>
      <div class="r" style="align-items:center"><span>高さ</span><input type="range" class="hs" min="0" max="1" step="0.005" value="${heightToV(fcam.y).toFixed(3)}"></div>` : ''}
      <div class="r">${free ? '<button class="tw-btn on" data-c="fix">📌 ここで固定</button>' : '<button class="tw-btn on" data-c="free">🎥 また動かす</button>'}<button class="tw-btn" data-c="back">↩ もどす</button></div>`;
  }
  camBar.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; audio.play('tap');
    if (b.dataset.p) camPreset(b.dataset.p);
    else if (b.dataset.c === 'fix') { camMode = 'fixed'; cam.yaw = fcam.yaw; me.ch.root.visible = true; camBarDraw(); hud.toast('カメラをここに固定したよ。📷で撮れるよ'); }
    else if (b.dataset.c === 'free') { camSetOpen = false; camFromView(); camMode = 'free'; camBarDraw(); }
    else if (b.dataset.c === 'close') { camSetOpen = false; camBarDraw(); }
    else if (b.dataset.c === 'back') {   // 合わせたカメラの位置のまま もどる(次からもその見え方。カメラ設定の「リセット」で戻せる)
      const dx = fcam.x - me.x, dz = fcam.z - me.z, dy = fcam.y - 1.3, L = Math.hypot(dx, dy, dz) || 1;
      cam.yaw = Math.atan2(dx, dz); cam.pitch = clamp(Math.asin(clamp(dy / L, -1, 1)), 0.1, 1.5); cam.dist = clamp(L, 3, 40);   // 合わせた見え方をそのまま(丸めない) cam.x = me.x; cam.z = me.z;
      settings.camView = { pitch: +cam.pitch.toFixed(3), dist: +cam.dist.toFixed(2) }; save();
      camMode = 'follow'; camBarDraw(); me.ch.root.visible = true; input.clear();
    }
  };
  camBar.oninput = e => { if (e.target.classList.contains('hs')) fcam.y = vToHeight(+e.target.value); };
  // ---- イベント(花火・日食・月食) ----
  let evt = null, banEl = null, eventPending = false;
  const clearBanner = () => { banEl?.remove(); banEl = null; };
  function banner(text, label, fn, ms = 16000) {
    clearBanner(); banEl = document.createElement('div'); banEl.className = 'tw-evt';
    banEl.innerHTML = `<span style="flex:1">${text}</span><button class="tw-btn">${label}</button><button class="tw-btn" data-x style="background:#fff3;color:#fff">×</button>`;
    banEl.querySelector('.tw-btn').onclick = () => { audio.play('tap'); fn && fn(); };
    banEl.querySelector('[data-x]').onclick = clearBanner;
    root.appendChild(banEl); const el = banEl; setTimeout(() => { if (banEl === el) clearBanner(); }, ms);
  }
  function aimAt(x, y, z) {   // 見たい方向へカメラをむける(固定中は動かさない)
    if (camMode === 'fixed') return;
    const bx = camMode === 'free' ? fcam.x : me.x, bz = camMode === 'free' ? fcam.z : me.z, by = camMode === 'free' ? fcam.y : 1.3;
    const dx = x - bx, dz = z - bz, dy = y - by, hl = Math.hypot(dx, dz) || 1;
    if (camMode === 'free') { fcam.yaw = Math.atan2(-dx, -dz); fcam.pitch = clamp(-Math.atan2(dy, hl), -1.5, 1.5); }
    else { cam.yaw = Math.atan2(-dx, -dz); cam.pitch = clamp(-Math.atan2(dy, hl) * 0.9, -1.4, 0.5); }
  }
  const aimFw = () => aimAt(FW_CENTER.x, FW_CENTER.y, FW_CENTER.z);
  const aimSky = kind => { const p = env.skyPos(kind); if (p) aimAt(p.x, p.y, p.z); };
  // 運営が決めた長さ(分)。town:evdur = {fw,solar,lunar,rain} 秒。なければ標準
  const evSec = (k, def) => { const v = +(storage.get('evdur') || {})[k]; return v > 5 ? v : def; };
  function stopEvent() { eventVersion++; eventPending = false; fw?.stop(); env.stopEclipse(); env.stopWeather(); audio.rain(0); if (evt && evt.fw) env.release(); evt = null; clearBanner(); }
  // 通り雨と虹: 3日に1回くらい、昼(9〜17時)のどこかで1回だけ。日にちから決まるので、だれの町でも同じ時間
  // 借りているモデルルーム: 期限がきたら返す/3日前からお知らせ(1日1回)
  function autoShower() {
    if (!started || appHost.current || hud.busy || evt || eventPending || cut.on) return;
    const now = new Date(), day = Math.floor((now.getTime() + 9 * 36e5) / 864e5), hh = (n => { let x = (n * 2654435761) >>> 0; x ^= x >>> 15; x = Math.imul(x, 0x2c1b3c6d) >>> 0; x ^= x >>> 13; return (x >>> 0) / 4294967296; })(day * 31 + 7);
    if (hh > 0.34) return;   // 約3日に1回
    const startMin = 9 * 60 + Math.floor((hh / 0.34) * 8 * 60), m = now.getHours() * 60 + now.getMinutes();
    if (m < startMin || m > startMin + 20 || storage.get('autoShower') === day) return;   // 始まりから20分以内に町にいれば降る
    storage.set('autoShower', day); runEvent('rain');
  }
  async function runEvent(kind, meta = {}) {
    stopEvent(); audio.unlock();
    const version = eventVersion; eventPending = true;
    try {
      if (['solar','lunar','rain'].includes(kind)) await env.prepareSky();
      else await fireworks();
    } catch(e) { console.warn(e); return; }
    finally { if (version === eventVersion) eventPending = false; }
    if (disposed || version !== eventVersion) return;
    if (kind === 'rain') {
      env.startWeather(evSec('rain', 120)); evt = { kind, wx: true };
      banner('☔ 雨がふってきたよ。あがったら虹が出るかも', '空を見る', () => aimSky('rain'), 12000);
    } else if (kind === 'solar' || kind === 'lunar') {
      env.startEclipse(kind, evSec(kind, kind === 'solar' ? 100 : 130)); evt = { kind };
      banner(kind === 'solar' ? '🌑 日食がはじまるよ！太陽がかけていくよ' : '🌕 月食がはじまるよ！月が赤くなっていくよ', '空を見る', () => aimSky(kind));
      setTimeout(() => aimSky(kind), 500);
    } else {
      const name = String(kind).replace(/^fw:/, '');
      env.hold(21); fw.show(name, evSec('fw', 0) || 0); evt = { kind, fw: true };
      banner(meta.birthday ? '🎂 お誕生日おめでとう！ 🎆 花火をどうぞ' : '🎆 花火がはじまるよ！北の空を見てね', '花火を見る', aimFw);
      setTimeout(aimFw, 500);
    }
  }
  function endEvent() { if (evt && evt.fw) env.release(); evt = null; clearBanner(); hud.toast('おしまい。また見られるといいね'); }
  const sched = createSchedule({ storage, getBirth: () => settings.birth, canFire: () => started && !appHost.current && !hud.busy && !evt && !eventPending, fire: (ev, meta) => runEvent(ev.kind, meta) });
  let schedT = 2;
  // 誕生日:はじめに1回だけ登録。あとから変えられない(誕生月の無料などのため)
  function openBirthSetup(first) {
    if (settings.birthLock && settings.birth) {
      const [y, m, d] = settings.birth.split('-').map(Number);
      hud.panel(`<h2>誕生日</h2><p class="tw-note">${y}年${m}月${d}日 で登録してあります。誕生日は、あとから変えられません。</p><p class="tw-note">誕生日には、町のみんながお祝いしてくれて、夜にはとくべつな花火が上がるよ。その月は、家のゲーム機のゲームが全部無料!</p><div class="tw-actions"><button class="tw-btn" data-b="close">とじる</button></div>`, e => { if (e.target.closest('[data-b]')) hud.closePanel(); });
      return;
    }
    let sure = '';
    const pn = hud.panel(`<h2>🎂 誕生日をとうろく</h2><p class="tw-note">誕生日には、町のみんながお祝いしてくれます。夜にはあなただけのとくべつな花火と記念写真。その月は、家のゲーム機のゲームが全部無料!</p><p class="tw-note"><b>一度とうろくすると、あとから変えられません。</b>この端末の中だけに保存して、どこにも送りません。</p>
      <div class="tw-row">誕生日<span style="display:flex;gap:6px;align-items:center"><input class="tw-by" inputmode="numeric" maxlength="4" placeholder="2000" style="width:4.2em;font-size:16px;text-align:center"> 年 <input class="tw-bm" inputmode="numeric" maxlength="2" placeholder="5" style="width:2.6em;font-size:16px;text-align:center"> 月 <input class="tw-bdd" inputmode="numeric" maxlength="2" placeholder="20" style="width:2.6em;font-size:16px;text-align:center"> 日</span></div>
      <p class="tw-note tw-bmsg"></p>
      <div class="tw-actions"><button class="tw-btn main" data-b="save">とうろく</button><button class="tw-btn" data-b="close">${first ? 'あとで' : 'とじる'}</button></div>`, (e, p) => {
      const b = e.target.closest('[data-b]')?.dataset.b; if (!b) return;
      const msg = p.querySelector('.tw-bmsg');
      if (b === 'close') { hud.closePanel(); return; }
      const y = +p.querySelector('.tw-by').value, m = +p.querySelector('.tw-bm').value, d = +p.querySelector('.tw-bdd').value, dt = new Date(y, m - 1, d);
      if (!(y > 1900 && y <= new Date().getFullYear()) || dt.getMonth() !== m - 1 || dt.getDate() !== d) { msg.textContent = '日付をたしかめてね'; return; }
      const v = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      if (sure !== v) { sure = v; msg.innerHTML = `<b>${y}年${m}月${d}日</b> でいい? あとから変えられないよ。もう一度「とうろく」を押すと決まります。`; return; }
      settings.birth = v; settings.birthLock = 1; save(); hud.closePanel(); hud.toast('🎂 誕生日をとうろくしたよ。楽しみにしててね');
    }, { sticky: true });
    pn.querySelectorAll('input').forEach(el => { el.addEventListener('keydown', e => e.stopPropagation()); el.addEventListener('input', () => { el.value = el.value.replace(/\D/g, ''); }); });
  }
  offs.push(bus.on('ui:apps', () => {   // 🎮 ぜんぶの入口(組み込み先が一覧を持っているときだけ)
    if (!started || appHost.current || hud.busy || battle.active || SPA()) return; opt.openLauncher?.();
  }));
  offs.push(bus.on('ui:home', () => {   // 🏠 自宅にもどる(カメラは、カメラボタンを2回押せばもとにもどる)
    if (!started || appHost.current || hud.busy || battle.active || SPA()) return; openApp('home', {});
  }));
  offs.push(bus.on('ui:cam', () => {   // 🎥を押す:引いて見る ⇔ 自分視点(自由カメラ・固定中なら、ふつうの視点にもどす)
    if (!started || appHost.current || hud.busy) return;
    if (camMode === 'follow' && !battle.active && !SPA()) {
      if (lookAtR) { lookAtR = null; view = 'far'; } else view = view === 'fp' ? 'far' : 'fp';
      settings.view = view; save(); if (view === 'fp') fpPitch = 0; me.ch.root.visible = view !== 'fp'; camSetOpen = false; camBarDraw(); input.clear(); return;
    }
    if (camMode === 'follow') { camFromView(); camMode = 'free'; } else { cam.pitch = CAM_DEF.pitch; cam.dist = CAM_DEF.dist; cam.yaw = me.ry + Math.PI; cam.x = me.x; cam.z = me.z; camMode = 'follow'; me.ch.root.visible = true; }   // 2回押し=ふだんの見え方(引いた位置のうしろから)にもどる
    camBarDraw(); input.clear();
  }));
  const ray = new THREE.Raycaster();
  const ndc2 = new THREE.Vector2(), groundPl = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0); let lastMoveDir = null;

  // ---- 当たり判定 ----
  // 寝ている人の体の向きと真ん中(頭の骨と腰の位置から)。カメラを体の横から全身が入るように置くのに使う
  const lfV = new THREE.Vector3(); let talkSeq = 0, talkPrev = null, lookManual = null;   // lookManual: 手で向きを変えた相手(自動で向き直さない)
  function lieFrame(r) {
    const ch = r.ch, P = ch.root.position, h = ch.root.getObjectByName('mixamorigHead') || ch.root.getObjectByName('mixamorig:Head'), H = ch.glb ? ch.height : 1.6;
    if (!h) return null; h.getWorldPosition(lfV); let ax = lfV.x - P.x, az = lfV.z - P.z; const al = Math.hypot(ax, az) || 1; ax /= al; az /= al;
    const hx = lfV.x + ax * 0.2 * H, hz = lfV.z + az * 0.2 * H, hy = lfV.y;   // 頭のてっぺん
    let fx = hx - ax * H * 0.85, fz = hz - az * H * 0.85; const fb = ['LeftToeBase', 'RightToeBase', 'LeftFoot', 'RightFoot'].map(n => ch.root.getObjectByName('mixamorig' + n) || ch.root.getObjectByName('mixamorig:' + n)).filter(Boolean);
    if (fb.length) { let sx = 0, sz = 0; for (const b of fb) { b.getWorldPosition(lfV); sx += lfV.x; sz += lfV.z; } fx = sx / fb.length - ax * 0.05 * H; fz = sz / fb.length - az * 0.05 * H; }   // 足先(足の骨の位置)
    const L = Math.hypot(hx - fx, hz - fz);
    return { ax, az, L, hx, hz, fx, fz, cx: (hx + fx) / 2, cz: (hz + fz) / 2, cy: Math.max(0.15, hy - 0.1) };
  }
  function collide(x, z, rad = 0.32) { return places.cur ? places.clamp(x, z, rad) : townCollide(x, z, rad); }   // ゴルフ場・ビーチにいる間は、その場所の中だけ
  function townCollide(x, z, rad = 0.32) {
    for (let k = 0; k < 2; k++) for (const c of city.colliders) {
      if (c.r !== undefined) {
        const dx = x - c.cx, dz = z - c.cz, d = Math.hypot(dx, dz), m = c.r + rad;
        if (d < m && d > 1e-4) { x = c.cx + dx / d * m; z = c.cz + dz / d * m; }
      } else if (x > c.x0 - rad && x < c.x1 + rad && z > c.z0 - rad && z < c.z1 + rad) {
        const l = x - (c.x0 - rad), r = c.x1 + rad - x, t = z - (c.z0 - rad), b = c.z1 + rad - z;
        const m = Math.min(l, r, t, b);
        if (m === l) x = c.x0 - rad; else if (m === r) x = c.x1 + rad; else if (m === t) z = c.z0 - rad; else z = c.z1 + rad;
      }
    }
    return [clamp(x, -70, 70), clamp(z, -78, 70)];
  }

  // ---- ループ ----
  const v3 = new THREE.Vector3(), timer = new THREE.Timer(); const lookEye = new THREE.Vector3();
  const tagPos = new Map();
  let storyCamP = null;
  let storyLite = false, storyPR = 1, storyShF = 0;
  let raf = 0, sendT = 0, saveT = 0, paused = false, held = false, frames = 0, fpsT = 0, fps = 60;
  let viewW, viewH;
  function resize(force = true) {
    const w = root.clientWidth, h = root.clientHeight;
    if (!w || !h || (!force && viewW === w && viewH === h)) return;   // タイトルで非表示の間も描画領域を保持
    viewW = w; viewH = h;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    if (fx) { fx.composer.setPixelRatio(renderer.getPixelRatio()); fx.composer.setSize(w, h); fx.bloom.resolution.set(w, h); }
    camera.fov = w / h < 0.75 ? 62 : 55; camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(() => resize(false)); ro.observe(root); applyQuality();
  // キーボードが出ている間は、おしゃべりの枠をコンパクトにして、直前のセリフが見えるようにする(画面そのものは動かさない。ページ側で interactive-widget=resizes-content を指定)
  {
    const typing = t => !!t && /^(INPUT|TEXTAREA)$/.test(t.tagName) && !/^(range|checkbox|radio|button)$/.test(t.type || '');
    const f = () => { setTimeout(() => { root.classList.toggle('tw-kb', typing(document.activeElement)); root.querySelectorAll('.tw-log').forEach(l => { l.scrollTop = l.scrollHeight; }); }, 50); };
    root.addEventListener('focusin', f); root.addEventListener('focusout', f);
  }

  let fpsAcc = 0;
  function frame() {
    raf = requestAnimationFrame(frame);
    timer.update(); let dt = Math.min(0.05, timer.getDelta());
    if (settings.lite) { fpsAcc += dt; if (fpsAcc < 0.031) return; dt = Math.min(0.1, fpsAcc); fpsAcc = 0; }   // 低負荷モードは30fps
    if (studio || homes.active) return;
    if (enc.active) { encStage.frame(dt); return; }   // エンカウント戦闘中は、町を止めて、相手1人だけ描く
    if (paused || held || appHost.current) return; // アプリ中は町を止めて電池を節約
    const t = timer.getElapsed();
    const inp = input.read();

    // 自分の移動(カメラの向き基準)
    let mx = inp.mx, my = inp.my;
    if (camMode === 'follow') {
      if (battle.active) { cam.yaw -= inp.camDX * 0.006; cam.pitch = battle.view === 'fp' ? 0.0 : 0.3; cam.dist = battle.view === 'fp' ? 0.2 : 7; me.ch.root.visible = battle.view !== 'fp'; }   // 雪合戦:高さ・距離は固定(ほぼ真うしろ・ほんの少し上)。左右は自由。「👁」で一人称にもできる
      else {
      if (inp.camDX || inp.camDY || inp.zoom) { lastAct = performance.now(); camGoal = null; }
      if (hud.busy || talkingTo || lookAtR) lastAct = performance.now();
      if (view !== 'far' && !lookAtR && performance.now() - lastAct > 10000) { view = 'far'; camGoal = { dist: CAM_DEF.dist, pitch: CAM_DEF.pitch }; panOff.x = panOff.z = 0; me.ch.root.visible = true; }   // 10秒なにもしなければ、引きにもどる
      if (camGoal && !fpOn()) { const k = Math.min(1, dt * 3.5); cam.dist += (camGoal.dist - cam.dist) * k; cam.pitch += (camGoal.pitch - cam.pitch) * k; if (Math.abs(camGoal.dist - cam.dist) < 0.1) camGoal = null; }
      if (view === 'fp' && inp.zoom > 0.3) { view = 'near'; cam.dist = 3; cam.pitch = 0.4; me.ch.root.visible = true; }   // 一人称でひろげる=寄りにもどる
      cam.yaw -= inp.camDX * 0.01;
      if (lookAtR && (Math.abs(inp.camDX) > 0.5 || Math.abs(inp.camDY) > 0.5)) lookManual = lookAtR;   // 相手を見ている間に手で向きを変えたら、その相手には自動で向き直さない
      if (fpOn()) { fpPitch = clamp(fpPitch - inp.camDY * 0.007, -1.1, 1.1); me.ch.root.visible = false; }   // 自分視点:自分は消す(上下ドラッグで見上げる・見下ろす)
      else { cam.pitch = clamp(cam.pitch + inp.camDY * 0.007, -1.5, 1.5);
      cam.dist = clamp(cam.dist + inp.zoom * (1.2 + cam.dist * 0.12), 1.6, placerFar ? 260 : 60);   // ピンチで寄る・引く(寄りすぎたら自分は消える。配置モードの町の外は遠くまで)
      me.ch.root.visible = true; } }   // 寄っても自分は消さない(低い位置から接写で見上げる写真を撮れるように)
    } else if (camMode === 'free') {   // カメラだけ動かす(自分はその場)
      fcam.yaw -= inp.camDX * 0.006; fcam.pitch = clamp(fcam.pitch + inp.camDY * 0.004, -1.5, 1.5);
      const sp = (inp.run ? 24 : 8) * dt, c = Math.cos(fcam.yaw), s = Math.sin(fcam.yaw), cp = Math.cos(fcam.pitch);
      fcam.x += (mx * c + my * s) * sp; fcam.z += (-mx * s + my * c) * sp;
      const z = -inp.zoom * 0.9; fcam.x += -s * cp * z; fcam.y += -Math.sin(fcam.pitch) * z; fcam.z += -c * cp * z;
      fcam.x = clamp(fcam.x, -240, 240); fcam.z = clamp(fcam.z, -240, 240); fcam.y = clamp(fcam.y, 0.15, 90);
      mx = my = 0; me.ch.root.visible = true;
      const hs = camBar.querySelector('.hs'); if (hs && document.activeElement !== hs) hs.value = heightToV(fcam.y).toFixed(3);
    } else me.ch.root.visible = true;
    if (!started || hud.busy) mx = my = 0;
    if (cut.on) { mx = my = 0; goTo = null; approach = null; lookAtR = null; }   // 物語の芝居中は、台本が動かす
    const bld = seasons.building();
    if (sport.active && camMode === 'follow' && started && !hud.busy) sport.pan(mx, my, dt);   // ゴルフ中は、左下スティック=カメラを前後左右にずらす
    if (snow.making || bld || battle.making || battle.rolling || SPA() || dodgeT > 0) mx = my = 0;   // 雪玉をつくっている間は動けない(転がり中も)
    if (seat) { if (Math.hypot(mx, my) > 0.35) standFromSeat(); mx = my = 0; }
    const mag = Math.min(1, Math.hypot(mx, my)); let lastMove = null;
    if (lookAtR && (lookAtR.follow || lookAtR.hold)) lookAtR = null;   // 手をつないで(いっしょに)歩いている相手は、自動で追いかけて見ない(相手が自分についてくるので、カメラが回りつづけてしまう)
    if (lookAtR && mag > 0.05) lookAtR = null;   // タップで向いたあと、自分で動きだしたら引いた視点にもどる
    if (goTo && (ride || mag > 0.3 || appHost.current || talkingTo || seat || battle.active || SPA() || camMode !== 'follow' || approach || dodgeT > 0 || snow.making || seasons.building())) goTo = null;   // スティックを動かすなど、ほかの操作をしたら、そちらを優先
    if (petT > 0) { petT -= dt; if (petT <= 0 || mag > 0.3 || seat || talkingTo || goTo) { petT = 0; if (me.ch.pose === 'pet') me.ch.pose = null; } }
    if (goTo) {   // 地面を2回タップした場所へ走っていく。着いたら止まる(カメラやメニューを動かしても、その間に着く)
      const dx = goTo.x - me.x, dz = goTo.z - me.z, d = Math.hypot(dx, dz);
      if (d < 0.5) { const gc = goTo.cat; goTo = null; me.speed = 0; if (gc) startPet(); }   // ねこの所に着いたら、しゃがんでなでる
      else {
        me.ry = angleLerp(me.ry, Math.atan2(dx, dz), Math.min(1, dt * 10)); me.speed += (Math.min(9, 3 + d * 3) - me.speed) * Math.min(1, dt * 6);
        const px = me.x, pz = me.z, st = Math.min(me.speed * dt, d); [me.x, me.z] = collide(me.x + Math.sin(me.ry) * st, me.z + Math.cos(me.ry) * st);
        goTo.stuck = Math.hypot(me.x - px, me.z - pz) < st * 0.3 ? goTo.stuck + dt : 0;
        if (goTo.stuck > 0.8) { goTo = null; me.speed = 0; }   // 壁などでこれ以上すすめない
      }
    }
    if (approach && (mag > 0.3 || hud.busy || !approach.r.ch.root.visible)) approach = null;
    if (approach) {   // ダブルタップした住人のところへ駆けよって、着いたら話しかける
      const r = approach.r, dx = r.ch.root.position.x - me.x, dz = r.ch.root.position.z - me.z, d = Math.hypot(dx, dz);
      if (d < 1.9) { approach = null; lookAtR = null; me.speed = 0; talkTo(r); }
      else {
        me.ry = angleLerp(me.ry, Math.atan2(dx, dz), Math.min(1, dt * 10)); me.speed += (9 - me.speed) * Math.min(1, dt * 6);
        const px = me.x, pz = me.z; [me.x, me.z] = collide(me.x + Math.sin(me.ry) * me.speed * dt, me.z + Math.cos(me.ry) * me.speed * dt);
        approach.stuck = Math.hypot(me.x - px, me.z - pz) < me.speed * dt * 0.3 ? approach.stuck + dt : 0;
        if (approach.stuck > 1.2) { approach = null; lookAtR = null; if (d < 4) talkTo(r); else hud.toast('うまく近づけなかったよ'); }
      }
    }
    if (ride && ride.tour) {   // 周遊コース: 道すじをたどって自動で進む
      const n = ride.tour[0];
      if (!n) { ride.tour = null; me.speed = 0; say1(ride.r, 'ふわ〜、ひとまわりしたよ。このまま自由に動けるよ', 4); }
      else { const dx = n.x - me.x, dz = n.z - me.z, d = Math.hypot(dx, dz);
        if (d < 0.8) ride.tour.shift();
        else { me.ry = angleLerp(me.ry, Math.atan2(dx, dz), Math.min(1, dt * 3.5)); me.speed += (6 - me.speed) * Math.min(1, dt * 3); const st = Math.min(me.speed * dt, d), k = Math.max(0.35, Math.cos(Math.atan2(dx, dz) - me.ry)); me.x += Math.sin(me.ry) * st * k + dx / d * st * (1 - k); me.z += Math.cos(me.ry) * st * k + dz / d * st * (1 - k); } }
    }
    if (cut.on) cut.meStep(dt);
    if (cut.on && cut.riding) {   // 物語: チャンクくんの背中に乗って飛ぶ(台本が自分を動かし、チャンクくんを下に付ける)
      const r = chunkOf(); if (r) { const A = r.act || (r.act = {}), P = r.ch.root.position; A.y = cut.alt; A.ry = me.ry; P.x = me.x; P.z = me.z; P.y += (cut.alt - P.y) * Math.min(1, dt * 3); r.ch.root.rotation.y = me.ry; r.ch.root.updateMatrixWorld(true);
        const sk = r.ch.scaleNow || 1; me.ch.pose = 'ride'; me.ch.rideKind = 'front'; me.ch.rideSnap = true; me.ch.rideY = cloudTop(r.ch.root, me.x, me.z, 0.7 * sk + P.y, P.y) - 0.02 * sk; cutRode = true;
        const q = cut.pax && residents.list.find(o => o.def.id === cut.pax);   // うしろに乗る人(物語の相手)
        if (q) { const A2 = q.act || (q.act = {}), fx = Math.sin(me.ry), fz = Math.cos(me.ry), bx = me.x - fx * 0.37 * sk, bz = me.z - fz * 0.37 * sk;
          q.ch.root.position.set(bx, 0, bz); A2.y = 0; A2.ry = me.ry + Math.PI; q.ch.root.rotation.y = me.ry + Math.PI; A2.pose = 'ride'; q.ch.rideKind = 'back'; q.ch.rideSnap = true; q.ch.rideY = cloudTop(r.ch.root, bx, bz, 0.7 * sk + P.y, P.y) - 0.05 * sk; cutPax = q; } }
    } else if (cutRode) { cutRode = false; me.ch.pose = null; me.ch.rideY = 0; me.ch.rideSnap = false; if (cutPax) { if (cutPax.act) cutPax.act.pose = null; cutPax.ch.rideY = 0; cutPax.ch.rideSnap = false; cutPax = null; } }
    const guided = cut.on || guideStep(dt, mag) || !!approach || !!goTo || !!(ride && ride.tour);   // 住人に連れて行ってもらっている間は、自動で歩く
    const rideT = Math.max(0, Math.min(1, (mag - 0.55) / 0.45));   // 乗っている間: 軽くたおす=歩く速さ、思いきりたおす=走りの2倍
    const target = mag > 0.05 ? (ride ? 6.8 * Math.max(mag, 0.4) + (24 - 6.8) * rideT * rideT : (inp.run ? 12 : 6.8) * Math.max(mag, 0.4) * pullBoost) : 0;
    if (!guided) me.speed += (target - me.speed) * Math.min(1, dt * 10);
    if (mag > 0.05 && !guided) {
      const s = Math.sin(cam.yaw), c = Math.cos(cam.yaw);
      const wx = (mx * c + my * s) / mag, wz = (-mx * s + my * c) / mag; lastMove = { x: wx, z: wz };
      me.ry = angleLerp(me.ry, Math.atan2(wx, wz), Math.min(1, dt * 12));
      if (ride && (ride.alt || 0) > 8 && !ride.dive) { me.x = clamp(me.x + wx * me.speed * dt, -70, 70); me.z = clamp(me.z + wz * me.speed * dt, -78, 70); }   // 高く浮いている間は、建物の上をこえて飛べる
      else if (ride) { const n = Math.max(1, Math.ceil(me.speed * dt / 0.25)), rad = 0.3 * (ride.r.ch.scaleNow || 1); for (let i = 0; i < n; i++) [me.x, me.z] = collide(me.x + wx * me.speed * dt / n, me.z + wz * me.speed * dt / n, rad); }   // 速いので、こまかく進めて壁をすりぬけないように
      else [me.x, me.z] = collide(me.x + wx * me.speed * dt * (seasons.carrying() ? 0.6 : 1), me.z + wz * me.speed * dt * (seasons.carrying() ? 0.6 : 1));   // 雪だるまを持っていると、ゆっくり
    }
    lastMoveDir = lastMove;
    if (dodgeCd > 0) dodgeCd -= dt;
    // While the first clip is in flight, keep the same dodge duration and movement.
    if (!dodgeClip && dodgeT > 0.55 && me.ch.roll) dodgeClip = me.ch.roll(0.9, 0.9 - dodgeT);
    if (dodgeT > 0) { dodgeT -= dt; me.ry = Math.atan2(ddx, ddz); me.speed = 8; [me.x, me.z] = collide(me.x + ddx * dodgeSp * dt, me.z + ddz * dodgeSp * dt); }
    busCar.update(dt); if (busState.tick) busState.tick(dt);
    if (volley.active) volley.update(dt);   // ビーチバレー: 自分の位置・向きも試合が決める
    places.resetFans();
    me.ch.root.position.set(me.x, seat ? -0.04 : 0, me.z); me.ch.root.rotation.y = me.ry;
    if (volley.active) me.ch.root.position.y = volley.meY();
    rideStep(dt);
    if (!seat && !battle.active) { if (snow.making || bld) me.ch.pose = 'kneel'; else if (seasons.carrying()) me.ch.pose = 'carry'; else if (me.ch.pose === 'kneel' || me.ch.pose === 'carry') me.ch.pose = null; }
    me.ch.update(dt, me.speed);
    { const rg = me.ch.rig;   // よけている間はくるっと回る / 雪だるまを持っている間は両手を上げる
      if (rg) { if (dodgeT > 0 && !dodgeClip) { rollPose(rg, 1 - dodgeT / (me.ch.glb && me.ch.roll ? 0.9 : 0.55)); dodgeRot = true; } else if (dodgeRot) { rollReset(rg); dodgeRot = false; }
        if ((snow.making || bld) && !battle.active) { rg.body.rotation.x = 0.35; rg.arms[0].rotation.x = rg.arms[1].rotation.x = -1.25; rg.arms[0].rotation.z = -0.1; rg.arms[1].rotation.z = 0.1; } else if (!seasons.carrying() && !dodgeRot && rg.body.rotation.x === 0.35) rg.body.rotation.x = 0;
        if (seasons.carrying()) { rg.arms[0].rotation.x = rg.arms[1].rotation.x = -2.95; rg.arms[0].rotation.z = 0.35; rg.arms[1].rotation.z = -0.35; } } }

    // カメラ:後ろから少し見下ろす。建物にめり込むときは手前に寄せる
    if (mag > 0.05 || battle.active) { const dk = Math.max(0, 1 - dt * 4); panOff.x *= dk; panOff.z *= dk; }   // 歩きだしたら、もとの位置へもどる
    const ft0 = placerFar || (date && date.focus) || sport.focus() || me, ft = { x: ft0.x + panOff.x, z: ft0.z + panOff.z };   // ゴルフ・フリスビーで飛んでいる間は、ボールを追う
    const ck = ride ? 1 : Math.min(1, dt * 8);   // 乗っている間は、カメラを自分にぴったり付ける(おくれて追うと、速いのでコマの長さのばらつきがそのまま前後のぶれになる)
    cam.x += (ft.x - cam.x) * ck; cam.z += (ft.z - cam.z) * ck;
    if (camMode === 'free') { camera.position.set(fcam.x, fcam.y, fcam.z); const cp = Math.cos(fcam.pitch); camera.lookAt(fcam.x - Math.sin(fcam.yaw) * cp, fcam.y - Math.sin(fcam.pitch), fcam.z - Math.cos(fcam.yaw) * cp); }
    if (camMode === 'follow') {
    const look = v3.set(cam.x, 1.3 + rideLift, cam.z);
    const op = cam.pitch;   // 低い位置まで下げられる(地面だけ下で止める)
    const off = new THREE.Vector3(Math.sin(cam.yaw) * Math.cos(op), Math.sin(op), Math.cos(cam.yaw) * Math.cos(op));
    let dist = cam.dist;
    ray.set(look, off); ray.far = dist;
    const hit = ray.intersectObjects(city.meshes, false)[0];
    if (hit && !placerFar) dist = Math.max(1.4, hit.distance - 1.0);   // 配置モードの町の外(上空)は、建物で手前に寄せない
    // 建物(ひさし含む)の中にカメラが入らないよう、手前に引き寄せる
    for (let k = 0; k < (placerFar ? 0 : 14); k++) {
      const px = look.x + off.x * dist, pz = look.z + off.z * dist;
      if (!city.colliders.some(c => c.x0 !== undefined && px > c.x0 - 1.4 && px < c.x1 + 1.4 && pz > c.z0 - 1.4 && pz < c.z1 + 1.4 && !(look.x > c.x0 - 1.4 && look.x < c.x1 + 1.4 && look.z > c.z0 - 1.4 && look.z < c.z1 + 1.4))) break;
      dist = Math.max(1.4, dist - 0.5);
    }
    const tgt = lookAtR || (talkingTo && hud.busy ? talkingTo : null);
    if (talkingTo !== talkPrev) { talkPrev = talkingTo; talkSeq++; }   // 話す相手が変わったら、寝ている相手のカメラの置き場所を決め直す
    const talkF = !ride && talkingTo && hud.busy && camMode === 'follow' && !battle.active && !SPA() && !seat && talkingTo.ch.root.visible;
    if (talkF) {   // 会話中: 画面の「会話パネルより上」に、相手の顔と全身が必ず収まるように、カメラを置く(視点の設定に関わらず)
      const r = talkingTo, tp = r.ch.root.position, H = r.ch.glb ? r.ch.height : 1.6;
      const W = root.clientWidth || 1, Hh = root.clientHeight || 1, rr = root.getBoundingClientRect();
      const pe = root.querySelector('.tw-dialog, .tw-card'); let top = 0.97;
      if (pe) { const pr = pe.getBoundingClientRect(); if (pr.height > 0) top = Math.min(0.97, Math.max(0.3, (pr.top - rr.top) / Hh)); }
      const hudTop = 0.2, regionH = Math.max(0.2, top - hudTop - 0.03), yc = hudTop + 0.015 + regionH / 2;   // 相手を置く帯(画面の割合)
      const tanH = Math.tan(camera.fov * Math.PI / 360);
      const D = Math.max(2.4, (H * 1.12) / (regionH * 2 * tanH));   // 帯の高さに、背がちょうど収まる距離
      let dx = me.x - tp.x, dz = me.z - tp.z; const dl = Math.hypot(dx, dz) || 1; dx /= dl; dz /= dl;
      const LF = r.ch.pose === 'lie' ? lieFrame(r) : null;
      if (LF) {   // 寝ている相手: 体の横(自分のいる側)のななめ上から、頭から足先まで入る距離で見下ろす
        // 置き場所は話しはじめに1回だけ決める: 自分のいる側→反対側、ななめ上→低め、の順に、パラソルなどにさえぎられない所
        if (!r._camSol || r._camSol.to !== talkSeq) {
          let nx = -LF.az, nz = LF.ax; if (nx * dx + nz * dz < 0) { nx = -nx; nz = -nz; }
          const asp = W / Hh, Dl = Math.max(2.0, (LF.L * 0.72) / (tanH * Math.min(asp, 1))), occ = places.occluders(), o = new THREE.Vector3(LF.cx, LF.cy, LF.cz), v = new THREE.Vector3();
          let best = null;
          const pts = [o, new THREE.Vector3(LF.hx, LF.cy, LF.hz), new THREE.Vector3(LF.fx, LF.cy, LF.fz)];   // 体の真ん中・頭・足先のどれからも、カメラまでさえぎる物がないこと
          outer: for (const sg of [1, -1]) for (const p of [0.9, 0.55, 1.25]) { v.set(nx * sg * Math.cos(p), Math.sin(p), nz * sg * Math.cos(p)); const cp = o.clone().addScaledVector(v, Dl); let dmin = Dl;
            for (const q of pts) { const w = cp.clone().sub(q), wl = w.length(); ray.set(q, w.normalize()); ray.far = wl; const hit = occ.length ? ray.intersectObjects(occ, true)[0] : null; if (hit) dmin = Math.min(dmin, hit.distance / wl * Dl - 0.3); }
            if (!best || dmin > best.d + 0.01) best = { d: dmin, x: v.x, y: v.y, z: v.z }; if (best.d >= Dl) break outer; }
          r._camSol = { to: talkSeq, ...best, d: Math.max(1.2, best.d) };
        }
        const S0 = r._camSol; camera.position.set(LF.cx + S0.x * S0.d, LF.cy + S0.y * S0.d, LF.cz + S0.z * S0.d); camera.lookAt(LF.cx, LF.cy, LF.cz); dx = S0.x; dz = S0.z;
      } else {
      const cx = tp.x + dx * D, cz = tp.z + dz * D, cy = H * 0.55;
      camera.position.set(cx, cy, cz); camera.lookAt(tp.x, cy, tp.z); }
      const shift = (0.5 - yc) * Hh;   // 相手が帯の真ん中に来るよう、絵ごと上にずらす
      camera.setViewOffset(W, Hh, 0, shift, W, Hh);
      me.ch.root.visible = false; talkF_on = true;
      cam.yaw = angleLerp(cam.yaw, Math.atan2(dx, dz), Math.min(1, dt * 6));
    } else if (talkF_on) { camera.clearViewOffset(); talkF_on = false; }
    if (talkF) { /* 上で決めた */ } else if (fpOn() && !battle.active) {   // 自分視点:目の高さから。相手がいれば、相手の顔の方へゆっくり向く
      if (tgt) {
        const dx = tgt.ch.root.position.x - me.x, dz = tgt.ch.root.position.z - me.z, d = Math.max(0.5, Math.hypot(dx, dz));
        // 顔(頭の骨の位置)を見る。顔は画面の真ん中より少し上(下のボタンや「今日なにする?」にかからない所)に来るように、少しだけ下向きにねらう
        const hb = tgt.ch.root.getObjectByName('mixamorigHead') || tgt.ch.root.getObjectByName('mixamorig:Head'); if (hb) hb.getWorldPosition(lfV); else lfV.set(tgt.ch.root.position.x, (tgt.ch.glb ? tgt.ch.height : 1.6) * 0.8, tgt.ch.root.position.z);
        const fx = lfV.x - me.x, fz = lfV.z - me.z, fd = Math.max(0.5, Math.hypot(fx, fz)), up = Math.atan(Math.tan(camera.fov * Math.PI / 360) * 0.25);
        if (lookManual !== tgt) { cam.yaw = angleLerp(cam.yaw, Math.atan2(-fx, -fz), Math.min(1, dt * 5)); fpPitch += (Math.atan2(lfV.y - eyeH(), fd) - up - fpPitch) * Math.min(1, dt * 5); }
        if (mag < 0.05) me.ry = angleLerp(me.ry, Math.atan2(dx, dz), Math.min(1, dt * 8));
      } else if (mag < 0.05) me.ry = angleLerp(me.ry, cam.yaw + Math.PI, Math.min(1, dt * 6));
      const e = eyeH(), cp = Math.cos(fpPitch);
      camera.position.set(me.x, e, me.z); camera.lookAt(me.x - Math.sin(cam.yaw) * cp, e + Math.sin(fpPitch), me.z - Math.cos(cam.yaw) * cp);
      me.ch.root.visible = false;
    } else if (battle.active && battle.view === 'fp') {   // 一人称:自分の目の高さから、向いている方を見る(yaw はカメラ=見ている向き)
      camera.position.set(me.x, 1.55, me.z); camera.lookAt(me.x - Math.sin(cam.yaw), 1.45, me.z - Math.cos(cam.yaw));
    } else {
    // 乗っている間は速いので、建物に当たる/はずれるたびにカメラの距離が一瞬で変わり、キャラが前後に飛んで見える。近づくのは早く・遠ざかるのはゆっくり、なめらかにつなぐ
    if (ride) { if (camDistS == null) camDistS = dist; camDistS += (dist - camDistS) * Math.min(1, dt * (dist < camDistS ? 10 : 2)); dist = camDistS; } else camDistS = null;
    camera.position.copy(look).addScaledVector(off, dist);
    if (camera.position.y < 0.2) camera.position.y = 0.2;   // 地面より下には行かない
    camera.lookAt(look);
    // 地面で止まった分は、カメラを上に向けて補う(真上=空まで見上げられる)
    if (cam.pitch < 0) { const hd = Math.hypot(camera.position.x - look.x, camera.position.z - look.z), up = Math.atan2(look.y - camera.position.y, hd), extra = -cam.pitch - up; if (extra > 0) camera.rotateX(extra); }
    }
    }

    if (cut.on) cut.camStep(dt, camera);   // 物語の芝居のカメラ(ほかのカメラより優先)
    // ゴルフ・フリスビーの飛んでいる間の特別なカメラ(グリーンのアップ / ボールとゴールが見える視点)。切りかわりはなめらかに
    { const hint = camMode === 'follow' && sport.active ? sport.camHint() : null, w0 = scW;
      scW += ((hint ? 1 : 0) - scW) * Math.min(1, dt * (hint ? 3.2 : 4)); if (scW < 0.004 && !hint) scW = 0;
      if (hint) {
        const dx = hint.gx - hint.x, dz = hint.gz - hint.z, d = Math.max(0.01, Math.hypot(dx, dz)); let px, py, pz, lx, ly, lz;
        if (hint.mode === 'green') {   // ボールのうしろ・低めから、グリーンとカップの方を見る
          let ux = dx / d, uz = dz / d; if (d < 0.6) { const vs = Math.hypot(hint.vx, hint.vz); if (vs > 0.2) { ux = hint.vx / vs; uz = hint.vz / vs; } }
          px = hint.x - ux * 3.6; py = 1.9; pz = hint.z - uz * 3.6; const ahead = Math.min(d * 0.5, 3.5); lx = hint.x + ux * ahead; ly = 0.15; lz = hint.z + uz * ahead;
        } else {   // ボールとゴールの真ん中を、よこから(2つとも入る距離で)見る
          const mx = (hint.x + hint.gx) / 2, mz = (hint.z + hint.gz) / 2, sx = dz / d, sz = -dx / d, dd = Math.max(4, d), back = dd * 0.9 + 4.5;
          px = mx + sx * back; py = 2.4 + dd * 0.2; pz = mz + sz * back; lx = mx; ly = 1.3; lz = mz;
        }
        if (w0 === 0) { scP.copy(camera.position); scL.set(cam.x, 1.3, cam.z); }   // 切りかえはじめは、いまの見え方から
        const k = Math.min(1, dt * 4.5); scP.x += (px - scP.x) * k; scP.y += (py - scP.y) * k; scP.z += (pz - scP.z) * k; scL.x += (lx - scL.x) * k; scL.y += (ly - scL.y) * k; scL.z += (lz - scL.z) * k;
      }
      if (scW > 0) { const e = scW * scW * (3 - 2 * scW); scN.copy(camera.position); scNL.set(cam.x, 1.3, cam.z); camera.position.lerpVectors(scN, scP, e); scNL.lerp(scL, e); camera.lookAt(scNL); }
    }
    if (talkingTo && !hud.busy) { talkingTo.talking = false; talkingTo = null; }   // 会話が終わっているのに止まったままの住人を放す
    for (const r of residents.list) if (r.talking && r !== talkingTo) r.talking = false;
    const editing = placer.isOpen;   // 配置モードの間は、住人を止め、話しかけに来るできごとも起こさない
    if (!cut.on && !editing) { tipUpdate(dt); hanaUpdate(dt); birthdayUpdate(dt); visitUpdate(dt); }
    env.camera = camera; env.update(dt, me.ch.root.position); places.fog(scene.fog); places.update(dt, env.hour);
    seasons.update(dt, camera.position, env.night || 0, me, !!places.cur); seasons.holdAt(me.x, me.z, me.ry);
    if (fw?.busy) fw?.update(dt, camera, renderer.domElement.clientHeight || 600);
    if (env.weather || evt?.wx || (env.rainLevel || 0) > 0.01) audio.rain(evt?.wx && !appHost.current ? env.rainLevel || 0 : 0);   // 雨の音は、にわか雨(虹の出るイベント)のときだけ
    if (evt?.wx && !evt.bowSaid && env.weather && env.weather.bow > 0.25) { evt.bowSaid = true; banner('🌈 虹が出たよ！', '虹を見る', () => aimSky('rain'), 15000); }
    if (evt) { if (evt.wx ? !env.weather : evt.fw ? !fw?.busy : !env.eclipse) endEvent(); }
    // 物語の芝居の間は、町の裏の動き(きらきら・噴水・人通り・鳩・雪合戦・スポーツ・ほかの人)を止める。終わったら元どおり動く
    if (!cut.on) sparkles.update(dt, me);
    if ((schedT -= dt) <= 0) { schedT = 3; sched.check(); curWx = weather.now(); env.setAmbient(placer.isOpen ? 'clear' : cut.on && cut.wx ? cut.wx : curWx); if (!placer.isOpen) autoShower(); }   // 配置モードの間は晴れのまま(とじると元の天気にもどる)
    if (!cut.on) { city.update(t, env.hour); ambient.update(dt, t, me.ch.root.position, env.night, me.speed, started && !places.cur && !ride && !SPA() && !hud.busy); }
    hud.setCat(!cut.on && ambient.canPet);
    hud.setFeed(started && !hud.busy && ambient.pigeonsNear(me.ch.root.position, 10));
    { const sn = seasons.carrying() ? null : seasons.nearest(me.x, me.z, 2.4);
      hud.setSnow(started && seasons.season === 'winter' && !battle.active && !SPA(), snow.making ? '❄️\nころころ' : snow.holding ? '❄️\n投げてね' : seasons.carrying() ? '❄️\n雪玉' : '❄️\n雪玉', seasons.carrying() ? '🙌\n雪だるま' : sn ? '🙌\n雪だるま' : '⛄\n雪だるま', snow.making || snow.holding);
      hud.setDown(started && !!ride && !ride.dive && !ride.bn && (ride.altT || 0) > 0); hud.setDodge(started && !battle.active && !SPA() && !(ride && (ride.dive || ride.bn)), ride ? '☁️\nうく' : '💨\nよける'); }
    if (!cut.on) { snow.update(dt); battle.update(dt, lastMove); sport.update(dt); }
    if (SPA()) {   // ゴルフ・フリスビーなどの間は、ほかの人を止めて見えなくする(軽くなる・じゃまにならない)
      if (!sportHid) { sportHid = new Map(); for (const r of residents.list) { sportHid.set(r.ch.root, r.ch.root.visible); r.ch.root.visible = false; } for (const [, q] of peers) { sportHid.set(q.ch.root, q.ch.root.visible); q.ch.root.visible = false; } }
    } else {
      if (sportHid) { for (const [o, v] of sportHid) o.visible = v; sportHid = null; }
      if (!editing) {
        if (cut.on) storyFx.restore();
        residents.update(dt, env.hour, me, settings.timeSpeed); stepBoy(dt);
        if (cut.on) storyFx.render();
      }
    }
    // 池の岸の上では、足を岸の高さに乗せる(なめらかに上がり下がり)。岸の外は何もしない
    if (city.groundH) { const k = Math.min(1, dt * 10), lift = (root, base) => { const p = root.position, h = city.groundH(p.x, p.z); if (h <= 0 && !root.userData.gh) return; root.userData.gh = (root.userData.gh || 0) + (h - (root.userData.gh || 0)) * k; if (Math.abs(root.userData.gh) < 1e-3 && h <= 0) root.userData.gh = 0; p.y = base + root.userData.gh; };
      for (const r of residents.list) if (r.ch && !r.hidden) lift(r.ch.root, r.pin ? (r.pin.y || 0) : 0);
      if (me.ch) lift(me.ch.root, me.ch.root.position.y); }   // 自分は毎回 0(座るときは少し下)に戻してあるので、その上に足す
    { const ap = !!appHost.current; if (_wasApp && !ap) { try { residents.prepare(env.hour, 4); } catch (e) { } } _wasApp = ap; }   // 画面からもどったとき、もう一度先読み

    // ほかのプレイヤー(なめらかに追いかける)
    if (!cut.on) for (const [, q] of peers) {
      const p = q.ch.root.position, k = Math.min(1, dt * 8);
      const dx = q.tx - p.x, dz = q.tz - p.z;
      p.x += dx * k; p.z += dz * k;
      q.ch.root.rotation.y = angleLerp(q.ch.root.rotation.y, q.ry, k);
      q.ch.update(dt, q.mv ? Math.min(4, Math.hypot(dx, dz) / dt) || 2.6 : 0);
    }
    sendT += dt;
    if (net && started && sendT > 0.12) { sendT = 0; net.sendState({ x: me.x, z: me.z, ry: me.ry, mv: me.speed > 0.2 ? 1 : 0 }); }

    // 近くの話し相手・入口を探す(前方を優先)
    focus = null;
    if (started && !hud.busy) {
      let best = 1e9;
      const fx = Math.sin(me.ry), fz = Math.cos(me.ry);
      const consider = (o, x, z, r) => {
        const dx = x - me.x, dz = z - me.z, d = Math.hypot(dx, dz);
        if (d > r) return;
        const score = d - ((dx * fx + dz * fz) / (d || 1)) * 0.6;
        if (score < best) { best = score; focus = o; }
      };
      for (const r of residents.list) if (r.ch.root.visible && !r.ride) consider({ kind: 'npc', ref: r, label: `${r.def.name}と話す` }, r.ch.root.position.x, r.ch.root.position.z, 2.3);
      if (places.cur) for (const it of places.interact(me.x, me.z)) consider(it, it.x, it.z, it.r);
      else for (const it of city.interact) if (!it.season || it.season === seasons.season) consider(it, it.x, it.z, it.r);
      { const fs = soc.nearFind(me.x, me.z); if (fs) consider({ kind: 'find', ref: fs, label: '🔍 調べる' }, fs.x, fs.z, 1.6); }
    }
    if (battle.active || SPA()) focus = null;
    { // 顔をこちらへ: 近く(6m)を通ったとき・タップした相手・話している相手は、首と頭だけこちらを向く(どの場所の住人も同じ)
      const eye = lookEye.set(me.x, (me.ch.glb ? me.ch.height * (me.ch.eyeN || 0.75) : 1.4), me.z);   // 自分の顔(目)の高さ(体ごとに前もって測った値)
      for (const r of [...residents.list, ...places.npcs(), ...(boy ? [boy] : [])]) { const ch = r.ch; if (!ch.glb || !ch.root.visible || cut.on || (r === boy && hbScene)) { ch.lookAt = null; continue; }   // バス停の男の子(ヒカリ)も、顔だけこちらへ
        const d = Math.hypot(ch.root.position.x - me.x, ch.root.position.z - me.z);
        if (r.follow && !r.talking) { ch.lookAt = null; continue; }   // 一緒に行動しているとき(歩く・ついてくる・並んで座る)は、顔を見ない。話しかけたときだけ見る
        ch.lookAt = d < 6 || ((r === lookAtR || r === talkingTo || (approach && approach.r === r)) && d < 30) ? eye : null; } }
    if (focus && focus.kind === 'spot' && focus.id === 'board' && (seasons.season === 'spring' || seasons.season === 'autumn')) focus = { ...focus, label: seasons.season === 'spring' ? '📋⛳ 掲示板(きょうのゴルフ)' : '📋🥏 掲示板(きょうのフリスビー)' };
    const doorLabel = homes.label(focus?.resident);
    if (focus && focus.kind === 'npc') { const n = nearNpcs().length; if (n >= 2) focus.label = `ちかくの人と話す(${n}人)`; }
    if (seat && seat.piano) focus = { kind: 'piano', label: '🎹 曲をえらぶ' };
    else if (seat) focus = seat.hana && seat.hana.pin ? { kind: 'benchtalk', label: `💬 ${seat.hana.def.name}と話す` } : { kind: 'stand', label: '🧍 立つ' };
    hud.setAction(doorLabel || (focus ? focus.label : null));

    // 名前と吹き出しの位置
    tagPos.clear();
    const W = root.clientWidth, H = root.clientHeight;
    const put = (id, obj, hgt, showName) => {
      v3.set(obj.position.x, hgt, obj.position.z);
      const d = v3.distanceTo(camera.position);
      v3.project(camera);
      tagPos.set(id, { x: (v3.x * 0.5 + 0.5) * W, y: (-v3.y * 0.5 + 0.5) * H, visible: obj.visible && v3.z < 1 && d < 30, showName: showName && d < 18 });
    };
    put(me.id, me.ch.root, 1.95, false);
    for (const [id, q] of peers) put(id, q.ch.root, 1.95, true);
    for (const r of residents.list) put('npc:' + r.def.id, r.ch.root, r.def.mascot ? 1.25 * (r.ch.scaleNow || 1) + (r.ride ? 0.9 : 0) : (r.ch.glb ? r.ch.height + 0.35 : 1.95), !(r.ride || r.follow || r.pin) && (focus?.ref === r || Math.hypot(r.ch.root.position.x - me.x, r.ch.root.position.z - me.z) < 6));   // 乗っている・手をつないでいる・カフェ/家で一緒のときは、絵が見えるように名前を出さない
    hud.placeTags(tagPos);

    hud.setArea(city.areaName(me.x, me.z));
    hud.setClock(env.hour, curWx);
    saveT += dt;
    if (saveT > 5) { saveT = 0; residents.outing = outingNow(); if (!places.cur) storage.set('pos', [+me.x.toFixed(1), +me.z.toFixed(1)]); storage.set('hour', +env.hour.toFixed(2)); }

    // 物語の芝居の間は軽くする: 画面の細かさを少し下げる・影の計算は3コマに1回・光のにじみ(仕上げ)はなし。終わったら元にもどす
    if (cut.on !== storyLite) {
      storyLite = cut.on;
      if (storyLite) { storyPR = renderer.getPixelRatio(); renderer.setPixelRatio(Math.min(storyPR, 1.25)); renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true; }
      else { renderer.setPixelRatio(storyPR); renderer.shadowMap.autoUpdate = true; }
      resize();
    }
    if (storyLite && ((storyShF = (storyShF + 1) % 3) === 0 || cut.riding)) renderer.shadowMap.needsUpdate = true;   // 乗って飛ぶ間は、影も毎コマ(3コマに1回だと、速く動く乗り手の影が前後にとんでカクつく)
    if (places.cur==='beach') places.showCamera(camera, inp.camDX || inp.camDY || inp.zoom || inp.mx || inp.my || me.speed>.12 || camMode!=='follow' || cut.on || SPA() || seat || ride || appHost.current || talkingTo || lookAtR);
    if (busState.cam) { const c = busState.cam; camera.position.set(...c.pos); camera.lookAt(...c.look); camera.updateMatrixWorld(); }   // バスの旅のカメラ
    if (busState.hideMe) me.ch.root.visible = false;
    if (volley.active) { const c = volley.cam(dt); if (c) { camera.position.set(...c.pos); camera.lookAt(...c.look); camera.updateMatrixWorld(); } }
    if (window.__camOverride) { const o = window.__camOverride; camera.position.set(...o.pos); camera.lookAt(...o.look); camera.updateMatrixWorld(); }   // 確認用: カメラの位置と向きを直接決める
    places.screen(renderer, camera, settings.lite);
    if (fx && !storyLite) fx.composer.render(dt); else renderer.render(scene, camera);
    frames++; fpsT += dt;
    if (fpsT > 1) { fps = frames / fpsT; frames = 0; fpsT = 0; }
  }

  // バックグラウンドでは止める
  // 地面・壁が真っ黒になるとき(長く裏にいたあと・GPUが絵を手放したとき)の直し:絵(テクスチャ)をGPUへ送り直す
  const reviveTex = () => {
    try {
      const seen = new Set(), up = t => { if (t && t.isTexture && !seen.has(t)) { seen.add(t); t.needsUpdate = true; } };
      scene.traverse(o => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; ms.forEach(m => { for (const k in m) { const v = m[k]; if (v && v.isTexture) up(v); } m.needsUpdate = true; }); });
      up(scene.background);
    } catch (e) { }
  };
  const cv = renderer.domElement;
  on(cv, 'webglcontextlost', e => { e.preventDefault(); });
  on(cv, 'webglcontextrestored', () => { reviveTex(); });
  bus.on('app:close', reviveTex);
  const vis = () => { if (document.hidden) { paused = true; audio.suspend(); } else { paused = false; setTimeout(studyAskCheck, 600); setTimeout(boostCheck, 900); timer.update(); reviveTex(); if (!held && !studio) audio.resume(); } };
  on(document, 'visibilitychange', vis);
  on(root, 'pointerdown', () => audio.unlock(), { once: true });

  // 初期の住人と景色を並行して準備。描画ループは準備が済んでから開始。
  let _wasApp = false;
  let disposed = false, bootStage = '', loadFin, loadPct = 0; const loadP = new Promise(r => { loadFin = r; });
  {
    const lo = document.createElement('div'); lo.className = 'tw-loading';
    lo.innerHTML = '<div class="lt">町のじゅんびをしています…</div><div class="lb"><i></i></div><div class="lp">0%</div><button class="tw-btn" hidden>このまま入る</button>';
    root.appendChild(lo);
    const bar = lo.querySelector('i'), pct = lo.querySelector('.lp'), skip = lo.querySelector('button'), t0 = performance.now();
    let fin = false, warming = false, shown = 0;
    stamp('町の組み立て');
    const finish = () => {
      if (fin || disposed) return;
      fin = true; setGlbConc(2);
      // この1コマでカメラと光も通常の状態にする。統合版は ready 直後に一時停止。
      timer.update(); fpsAcc = 0.031;
      try { frame(); } finally {
        stamp('初回描画');
        loadPct = 1; lo.remove(); loadFin();
        // タイトル中も実行する。町の再開・操作はこの処理を待たない。
        startPlan.resume(() => disposed);
        beginBackground();
      }
    };
    skip.onclick = finish;
    let scenery = false, actors = false;
    const sceneryTask = sceneryReady().then(() => { scenery = true; stamp("周辺の景色"); });
    const actorTask = Promise.allSettled([me.ch.glbReady, ...residents.list.filter(r => !r.afterStart).map(r => r.ch.glbReady)])
      .then(() => { actors = true; stamp("周辺の人物"); });
    const tick = () => {
      if (fin || disposed || warming) return;
      const s = glbStat(), p = s.total ? s.done / s.total : 0;
      shown = Math.max(shown, p * 0.65 + (actors ? 0.1 : 0) + (scenery ? 0.15 : 0));
      bar.style.width = (shown * 100).toFixed(0) + '%'; pct.textContent = Math.round(shown * 100) + '%'; loadPct = shown;
      if (s.total && s.done >= s.total) {
        warming = true;
        bootStage = '住人と景色を準備';
        Promise.all([actorTask, sceneryTask, glbWarm(renderer, camera).then(() => stamp("描画準備"))]).then(() => {
          if (fin || disposed) return;
          bootStage = '街を表示'; loadPct = 0.97;
          finish();
        }).catch(e => { console.warn('町の準備', e); finish(); });
        return;
      }
      if (!s.total && performance.now() - t0 > 2500) { finish(); return; }
      setTimeout(tick, 80);
    };
    const offer = setTimeout(() => { if (!fin) skip.hidden = false; }, 20000);
    const limit = setTimeout(finish, 45000);
    const cleanup = () => { clearTimeout(offer); clearTimeout(limit); };
    offs.push(cleanup); loadP.then(cleanup);
    tick();
  }

  // ヒカリの広場での練習と、ライブ後の楽屋での衣装切り替え。
  const storyFx = (() => {
    let dance = null, since = 0, rehearsal = false, duration = 0;
    let base = null; const built = {};
    const R = () => residents.list.find(r => r.def.id === 'hikari');
    const fx = {
      prepare: keys => Promise.all(keys.map(k => { if (!built[k]) { const ch = useGlb(makeCharacter(LOOKS.mio), k, { first: true }); ch.root.visible = false; built[k] = ch; } return Promise.resolve(built[k].glbReady).catch(() => { }); })),
      outfit: k => { const r = R(); if (!r) return; setPortraitAlias('hikari', k === 'paid:boy_hikari' ? 'hikari_boy' : k === 'paid:idol_hikari' ? 'hikari_idol' : null); if (!base) base = r.ch; const nx = k ? built[k] : base; if (!nx || nx === r.ch) return; const od = r.ch;
        nx.root.position.copy(od.root.position); nx.root.rotation.copy(od.root.rotation); nx.rideScale = od.rideScale; nx.snapScale = true; nx.dancing = false;
        nx.root.visible = od.root.visible; scene.remove(od.root); od.root.visible = false; scene.add(nx.root); r.ch = nx; },
      bow: () => R()?.ch.bow?.(),
      wave: () => R()?.ch.wave?.(),
      settle: () => R()?.ch.free?.(.32),
      restore: () => dance?.restore(),
      render: () => {
        if (!dance) return;
        const t = fx.elapsed();
        const w = rehearsal ? Math.min(1, Math.max(0, (5.48 - t) / .55)) : 1;
        if (w > 0) dance.pose(rehearsal ? 2.816 + t : Math.min(t, duration), w);
      },
      elapsed: () => (!rehearsal ? audio.songPosition() : null) ?? (performance.now() - since) / 1000,
      practice: () => {
        if (window.__storyRec) return;
        rehearsal = true; since = performance.now(); dance = plazaDance(R()?.ch);
        if (!dance) fx.wave();
      },
      perform: async (end, fade) => {
        if (window.__storyRec) return;
        rehearsal = false; duration = end;
        // 曲が読み込めない端末でも映像と会話は進める。遅着した曲は鳴らさない。
        const started = await Promise.race([audio.song('short', null, {end, fade}),
          new Promise(resolve => setTimeout(() => resolve(0), 1500))]);
        if (!started) audio.songStop();
        since = performance.now(); dance = plazaDance(R()?.ch);
        if (!dance) fx.wave();
      },
      stopDance: () => {
        dance?.restore(); dance = null;
        if (!rehearsal) audio.songStop();
      },
      reset: () => {
        dance?.restore(); dance = null;
        setPortraitAlias('hikari', null);
        const r = R();
        if (r && base && r.ch !== base) fx.outfit(null);
        if (r) { r.ch.rideScale = 1; r.ch.snapScale = true; }
        base = null;
        audio.songStop();
      },
    };
    return fx;
  })();
  // 物語の芝居(3D)を演じる。終わったら、時刻と自分の位置をもとにもどす(keep: もどさない=導入の続きで使う)。最後まで見たら true
  let storyLoading = false;
  async function playStory(id, keep = false) {
    if (!STORIES[id] || cut.on || storyLoading || disposed) return false;
    let fn;
    storyLoading = true;
    try {
      [fn] = await Promise.all([STORIES[id](), id === 'yuzu' && env.prepareSky(), STORY_ROOMS[id] && prepareFurniture()]);
      if (disposed || cut.on) return false;
    } catch(e) { console.warn(e); if(!disposed) hud.toast('物語を読み込めなかったよ'); return false; }
    finally { storyLoading = false; }
    try { hud.closeDialog && hud.closeDialog(); } catch (e) { }
    if (seat) try { standFromSeat(); } catch (e) { }
    const h0 = env.hour, x0 = me.x, z0 = me.z, r0 = me.ry, cm = camMode; camMode = 'follow';
    const hid = []; for (const [, q] of peers) { hid.push([q, q.ch.root.visible]); q.ch.root.visible = false; }   // ほかのプレイヤーは芝居の間かくす
    if (!storyCamP) storyCamP = fetch(urlModels('models/storycams.json'), { cache: 'no-cache' }).then(r => (r.ok ? r.json() : {})).catch(() => ({}));   // 物語のカメラの表(場面ごとの決まった位置)
    const cams = window.__storyRec ? null : await storyCamP;
    if (id === 'hikari' && !window.__storyRec) audio.songPreload('short');   // 本編の再生時だけ先読み。タイトル起動は待たせない
    const pending = (STORY_USES[id] || []).map(([g, o]) => opt.preloadGame ? opt.preloadGame(g, o) : null);
    if (id === 'hikari' && !window.__storyRec) pending.push(loadEncore());
    const preApps = Promise.all(pending);   // その話で開くゲームのデータを、はじめに読む(途中で読まない)
    const ok = await cut.play(d => fn(d, { name: () => settings.name || 'あなた', fx: storyFx }), cams, preApps, STORY_ROOMS[id]);
    storyFx.reset();
    for (const [q, v] of hid) q.ch.root.visible = v;
    if (!keep) { env.hour = h0; me.x = x0; me.z = z0; me.ry = r0; }
    me.speed = 0; camMode = cm;
    return ok;
  }
  // ---- はじめての導入 ----
  const INTRO_KEY = 'hoshimiya:introDone';
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const PRAC_CSS = `.tw-prac{position:absolute;left:10px;right:10px;top:calc(10px + env(safe-area-inset-top,0px));z-index:58;background:#141a36ee;color:#fff;border:3px solid #fff;border-radius:14px;box-shadow:0 0 0 3px #141a36;padding:10px 14px 10px;font-weight:800;pointer-events:auto;animation:twpin .35s ease-out}
.tw-prac b{display:inline-block;background:#ffd166;color:#141a36;border-radius:8px;padding:1px 10px;font-size:13px;margin-bottom:4px}
.tw-prac p{margin:2px 0 8px;font-size:17px;line-height:1.6;white-space:pre-line}
.tw-prac .pr-row{display:flex;align-items:center;justify-content:space-between;gap:8px}
.tw-prac .pr-dots{font-size:13px;color:#c9d1ff;letter-spacing:.2em}
.tw-prac button{border:2px solid #fff;border-radius:999px;background:transparent;color:#fff;font:800 13px inherit;padding:6px 14px}
.tw-prac.ok{background:#2a8f5aee}
@keyframes twpin{from{transform:translateY(-30px);opacity:0}}`;
  function practice(who, text, n, total, done) {   // 実際にやってもらう。done() が true になるか「とばす」でおわる
    if (!document.getElementById('tw-prac-css')) { const st = document.createElement('style'); st.id = 'tw-prac-css'; st.textContent = PRAC_CSS; document.head.appendChild(st); }
    const el = document.createElement('div'); el.className = 'tw-prac';
    el.innerHTML = `<b>${esc(who)}</b><p>${esc(text)}</p><div class="pr-row"><span class="pr-dots">${'●'.repeat(n)}${'○'.repeat(total - n)}</span><button type="button">とばす</button></div>`;
    root.appendChild(el); input.clear(); input.enabled = true;
    return new Promise(res => {
      let fin = false;
      const end = ok => { if (fin) return; fin = true; clearInterval(t); if (ok) { el.classList.add('ok'); el.querySelector('p').textContent = 'できた！'; audio.play('open'); setTimeout(() => { el.remove(); res(true); }, 900); } else { el.remove(); res(false); } };
      el.querySelector('button').onclick = e => { e.stopPropagation(); end(false); };
      el.addEventListener('pointerdown', e => e.stopPropagation());
      const t = setInterval(() => { try { if (done()) end(true); } catch (e) { } }, 120);
    });
  }
  // 町の歩き方の練習(導入と、はなの「教えて」から)。実際にやってもらう。どれも「とばす」で進める
  async function movePractice(total) {
    let px = me.x, pz = me.z, walked = 0;
    await practice('そら', '画面の下半分を、指でおしたまま ずらしてみて。\nスティックで歩けるよ。少し歩いてみよう！', 1, total, () => { const d = Math.hypot(me.x - px, me.z - pz); px = me.x; pz = me.z; if (!goTo && !approach) walked += d; return walked > 3; });
    let y0 = cam.yaw, turned = 0;
    await practice('はな', '画面の上半分を、左右にドラッグしてみて。\nぐるっと、まわりを見わたせるよ！', 2, total, () => { turned += Math.abs(cam.yaw - y0); y0 = cam.yaw; return turned > 1.6; });
    let d0 = cam.dist, zin = 0, zout = 0;
    await practice('はな', '2本の指で、画面をつまんだり ひろげたりしてみて。\n寄ったり、引いたりできるよ！', 3, total, () => { const d = cam.dist - d0; d0 = cam.dist; if (d < 0) zin -= d; else zout += d; return zin > 1.5 && zout > 1.5; });
    let went = false, from = [me.x, me.z];
    await practice('そら', '行きたい地面を、すばやく2回タップしてみて。\nそこまで走っていくよ！', 4, total, () => { if (goTo) went = true; return went && !goTo && Math.hypot(me.x - from[0], me.z - from[1]) > 2; });
  }
  async function runIntro() {
    await loadP;
    // 1) 名前とすがた
    introRun = true;
    const nm = await new Promise(res => hud.title({ look: settings.look, name: '', intro: true, first: true }, res));
    startAs(nm); try { opt.setPlayerName && opt.setPlayerName(nm.name); } catch (e) { }
    const h0 = env.hour;
    const pinAt = (id, x, z) => { const r = residents.list.find(q => q.def.id === id); if (!r) return null; r.pin = { x, z, ry: Math.atan2(me.x - x, me.z - z) }; return r; };
    const unpin = ids => ids.forEach(id => { const r = residents.list.find(q => q.def.id === id); if (r) r.pin = null; });
    const A = INTRO_AT, TOTAL = 5;
    let ok = await playStory('intro1', true);
    if (ok) {
      // 2) 操作の練習(その場で、実際にやってもらう)
      pinAt('hana', ...A.hana); pinAt('sora', ...A.sora);
      cam.dist = Math.min(cam.dist, 16);   // 練習の間は、自分が見えるくらいに寄る
      await movePractice(TOTAL);
      ok = await playStory('intro2', true);
      if (ok) {
        const K = pinAt('koharu', ...A.koharu); pinAt('hana', ...A.hana); pinAt('sora', ...A.sora);
        let talked = false, closed = false;
        introTalk = r => {
          if (r.def.id !== 'koharu') return false;
          input.clear(); r.talking = true; talkingTo = r; audio.play('talk'); soc.onTalk(r); talked = true;
          const role = PREFS[r.def.id] ? `${r.def.role} ・ ${soc.heart(r.def.id)}` : r.def.role;
          const bye = () => { hud.closeDialog(); r.talking = false; talkingTo = null; closed = true; };
          hud.dialog({ name: r.def.name, role, text: `はじめまして、${settings.name}さん。わたしは、まちの学校で英語を教えている こはるです。\n"How are you?"(元気？)って聞かれたら、"I'm good, thanks."(元気です)って答えてみてくださいね。`, choices: [{ label: "I'm good, thanks!", fn: bye }] });
          return true;
        };
        await practice('そら', 'こはる先生を、すばやく2回タップしてみて。\nそばまで行って、話しかけるよ！', 5, TOTAL, () => talked && (closed || !hud.busy));
        introTalk = null; if (K && !talked) soc.onTalk(K);
        ok = await playStory('intro3', true);
        unpin(['koharu']);
      }
      unpin(['hana', 'sora']);
    }
    env.hour = h0; introRun = false;
    try { localStorage.setItem(INTRO_KEY, '1'); } catch (e) { }
    return ok;
  }
  if (opt.skipTitle) { settings.name ||= LOOKS[settings.look].name; started = true; hud.tag(me.id, settings.name, true); net?.connect({ id: me.id, name: settings.name, look: settings.look }); netStarted = true; }
  else loadP.then(() => { if (!started && !(opt.noTitle && opt.noTitle())) showTitle(); });   // はじめての人(導入を見る)は、タイトルを出さない   // 読み込みがおわってから、タイトルを出す
  opt.onEvent?.('ready', { version: VERSION });

  return {
    version: VERSION,
    bus, ai: { get ready() { return ai.ready; }, configure: o => ai.configure(o), get state() { return ai.state; } },
    openApp: (id, p) => openApp(id, p),
    closeApp: () => appHost.close(),
    registerApp: def => appHost.register(def),
    setHour: h => { env.hour = h; },
    npcWhere: id => { const r = residents.list.find(x => x.def.id === id); return r ? [+r.ch.root.position.x.toFixed(2), +r.ch.root.position.z.toFixed(2), !!r.talking, hud.busy] : null; },   // 点検用
    placer: () => placer,   // 点検用
    encAsk: id => { enc.testNoHurt(); enc.ask(residents.list.find(r => r.def.id === id) || residents.list[1]); },   // 点検用
    footY: id => { const r = id ? residents.list.find(x => x.def.id === id) : null, o = r ? r.ch.root : me.ch.root; return [+o.position.y.toFixed(3), +city.groundH(o.position.x, o.position.z).toFixed(3), o.visible]; },   // 点検用
    pianoSit: () => { sitAtPiano(); return [me.x, me.z, me.ry]; },   // 点検用
    dlgTest: n => hud.dialog({ name: 'テスト', text: '選択肢がたくさんのとき', choices: Array.from({ length: n }, (_, i) => ({ label: '選択肢 ' + (i + 1), fn() { } })) }),   // 点検用
    // 物語の芝居(3D)を演じる。終わったら、時刻と自分の位置をもとにもどす。最後まで見たら true
    playStory: (id, keep) => playStory(id, keep),
    // はじめての導入(タイトルの前)。名前 → 芝居と操作の練習 → ナレーション。おわったら resolve(このあと、組み込み先がタイトルを出す)
    intro: () => runIntro(),
    weather: () => ({ kind: curWx, rain: env.rainLevel || 0, amb: env.amb ? { ...env.amb } : null }),
    meteor: () => env.meteorNow(),
    setMoon: ph => env.setMoon(ph),
    notes: () => notes.map(n => ({ ...n })),
    getState: () => ({ speed: +me.speed.toFixed(1), npcs: Object.fromEntries(residents.list.map(r => [r.def.id, [+r.ch.root.position.x.toFixed(1), +r.ch.root.position.z.toFixed(1), r.ch.root.visible]])), cam: [+camera.position.x.toFixed(2), +camera.position.y.toFixed(2), +camera.position.z.toFixed(2)], started, app: appHost.current, area: city.areaName(me.x, me.z), x: me.x, z: me.z, hour: env.hour, coins: wallet.get(), fps: Math.round(fps), peers: peers.size, focus: focus?.label || null }),
    camSet: (d, pt, yaw) => { view = 'near'; camGoal = null; cam.dist = d; cam.pitch = pt; if (yaw != null) cam.yaw = yaw; lastAct = performance.now(); },   // 確認用
    lookInfo: id => { const r = [...places.npcs(), ...residents.list].find(q => q.def.id === id); if (!r || !r.ch._hf) return null; const ch = r.ch, h = ch.root.getObjectByName('mixamorigHead') || ch.root.getObjectByName('mixamorig:Head'); if (!h) return 'nohead';
      const q = new THREE.Quaternion(), p = new THREE.Vector3(); h.getWorldQuaternion(q); h.getWorldPosition(p); const f = ch._hf.clone().applyQuaternion(q), d = new THREE.Vector3(me.x, (me.ch.height || 1.6) * 0.92, me.z).sub(p).normalize();
      return { look: !!ch.lookAt, ang: +(Math.acos(Math.max(-1, Math.min(1, f.dot(d)))) * 57.3).toFixed(1), ay: +((ch._ay || 0) * 57.3).toFixed(1), ap: +((ch._ap || 0) * 57.3).toFixed(1), fwd: f.toArray().map(v => +v.toFixed(2)), headY: +p.y.toFixed(2) }; },   // 確認用
    camFp: () => { view = 'fp'; fpPitch = 0; camGoal = null; lastAct = performance.now(); },   // 確認用
    // 確認用: そのキャラの頭の位置・体の向きから、決まった所にカメラを置く(front=正面 side=横 top=真上 off=やめる)
    shotAt: (id, how, dist = 2.4) => { if (how === 'off') { window.__camOverride = null; return null; } const r = [...places.npcs(), ...residents.list].find(q => q.def.id === id); if (!r) return null;
      const h = r.ch.root.getObjectByName('mixamorigHead') || r.ch.root.getObjectByName('mixamorig:Head'), hp = new THREE.Vector3(); if (h) h.getWorldPosition(hp); else hp.copy(r.ch.root.position).setY(1.2);
      const ry = r.ch.root.rotation.y, fx = Math.sin(ry), fz = Math.cos(ry), P = r.ch.root.position;
      const pos = how === 'top' ? [P.x + 0.01, hp.y + dist * 1.6, P.z] : how === 'side' ? [hp.x + fz * dist, hp.y + 0.4, hp.z - fx * dist] : [hp.x + fx * dist, hp.y + 0.3, hp.z + fz * dist];
      window.__camOverride = { pos, look: how === 'top' ? [P.x, P.y, P.z] : [hp.x, hp.y, hp.z] }; return { head: hp.toArray().map(v => +v.toFixed(2)), root: [P.x, P.y, P.z].map(v => +v.toFixed(2)), ry: +ry.toFixed(2) }; },
    npcRot: (id, ry) => { const r = places.npcs().find(q => q.def.id === id); if (r) r.ch.root.rotation.y = ry; },   // 確認用
    npcBox: id => { const r = places.npcs().find(q => q.def.id === id); if (!r) return null; r.ch.root.updateMatrixWorld(true); const box = new THREE.Box3(), b = new THREE.Box3(); r.ch.root.traverse(o => { if (!o.isSkinnedMesh || !o.visible) return; o.skeleton.update(); o.computeBoundingBox(); b.copy(o.boundingBox).applyMatrix4(o.matrixWorld); box.union(b); }); return { min: box.min.toArray().map(v => +v.toFixed(2)), max: box.max.toArray().map(v => +v.toFixed(2)) }; },   // 確認用
    lookAtNpc: id => { const r = [...places.npcs(), ...residents.list].find(q => q.def.id === id); if (r) { lookAtR = r; lookManual = null; lastAct = performance.now(); } return !!r; },   // 確認用(タップと同じ)
    hbTest: (o) => { if (o) hb = Object.assign({}, o); hbSave(); residents.outing = outingNow(); return { hb, mode: hbMode(), boy: !!boy, ready: boy && boy.ready }; },   // 確認用(バス停のヒカリ)
    busTest: async (x, z, ry) => { await busCar.load(); busCar.root.visible = true; busCar.root.position.set(x, 0, z); busCar.root.rotation.y = ry || 0; busCar.swayOn(true); busCar.open(); return true; }, busUpd: dt => busCar.update(dt), busLeave: () => leavePlace(), busInfo: () => ({ on: busState.on, cur: places.cur }), busCam: (pos, look) => { busState.cam = pos ? { pos, look } : null; busState.hold = !!pos; },  busSeat: (lx, lz, y) => { BUS.seat = [lx, lz]; BUS.seatY = y; }, suInfo: () => { const su = residents.list.find(r => r.def.id === 'suna'); const bb = su && new THREE.Box3().setFromObject(su.ch.root); let vm = 0, tm = 0; su && su.ch.root.traverse(o => { if (o.isMesh) { tm++; if (o.visible) vm++; } }); return su && { bb: [bb.min.x, bb.min.y, bb.min.z, bb.max.x, bb.max.y, bb.max.z].map(v => +v.toFixed(2)), vm, tm, sc: su.ch.root.scale.x, glb: su.ch.glb, par: !!su.ch.root.parent, x: su.ch.root.position.x, y: su.ch.root.position.y, z: su.ch.root.position.z, vis: su.ch.root.visible, hid: su.hidden, pin: su.pin, pose: su.ch.pose, bus: [busCar.root.position.x, busCar.root.position.z, busCar.root.rotation.y] }; }, hbAdmin: (k) => { hbAdmin(k); }, busBlock: (x0, z0, x1, z1, r) => { const out = []; for (const c of city.colliders) { if (c.h !== undefined && c.h < 0.5) continue; let hit = false; const n = 120; for (let i = 0; i <= n && !hit; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; if (c.x0 !== undefined) hit = x > c.x0 - r && x < c.x1 + r && z > c.z0 - r && z < c.z1 + r; else if (c.cx !== undefined) hit = Math.hypot(x - c.cx, z - c.cz) < r + (c.r || 0); } if (hit) out.push(c.x0 !== undefined ? ['r', c.x0, c.x1, c.z0, c.z1, c.h] : ['c', c.cx, c.cz, c.r, c.h]); } return out; }, busRay: (x, z, dx, dz, len = 160) => { const rc = new THREE.Raycaster(); const o = []; for (const y of [1, 3, 5]) for (const w of [-2, 0, 2]) { rc.set(new THREE.Vector3(x - dz * w, y, z + dx * w), new THREE.Vector3(dx, 0, dz)); rc.far = len; const h = []; scene.traverse(m => { if (!m.isMesh || !m.visible || !m.geometry) return; try { for (const i of rc.intersectObject(m, false)) h.push(i); } catch (e) { } }); h.sort((a, b) => a.distance - b.distance); if (h[0]) o.push([y, w, +h[0].distance.toFixed(1), h[0].object.name || h[0].object.parent && h[0].object.parent.name || '']); } return o.sort((a, b) => a[2] - b[2]).slice(0, 4); }, busHitObj: (x, z, dx, dz) => { const rc = new THREE.Raycaster(); rc.set(new THREE.Vector3(x, 3, z), new THREE.Vector3(dx, 0, dz)); rc.far = 150; const out = []; scene.traverse(m => { if (!m.isMesh || !m.visible || !m.geometry || m.isSkinnedMesh) return; let h; try { h = rc.intersectObject(m, false); } catch (e) { return; } if (h[0] && h[0].distance > 4.6) { m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox; out.push([+h[0].distance.toFixed(1), m.name, m.type, m.geometry.attributes.position.count, m.parent && m.parent.name, [b.min.x, b.max.x, b.min.y, b.max.y, b.min.z, b.max.z].map(v => Math.round(v)), m.matrixWorld.elements.slice(12, 15).map(v => Math.round(v))]); } }); return out.sort((a, b) => a[0] - b[0]).slice(0, 5); }, placeNow: id => { goPlaceNow(id); }, placeDbg: () => places.debug(), skipSong: () => places.skipSong(), busHide: (names, v) => { busCar.root.traverse(o => { if (o.isMesh && names.includes(o.name)) o.visible = v; }); }, busMeshes: () => { const r = []; busCar.root.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(busCar.root.matrixWorld).invert(); busCar.root.traverse(o => { if (!o.isMesh) return; const b = new THREE.Box3().setFromObject(o).applyMatrix4(inv); r.push([o.name, +b.min.x.toFixed(1), +b.max.x.toFixed(1), +b.min.y.toFixed(1), +b.max.y.toFixed(1), +b.min.z.toFixed(1), +b.max.z.toFixed(1), !!o.material.transparent, o.material.map ? 1 : 0]); }); return r; }, busDoor: () => { const o = busCar.root.getObjectByName('Passenger_Door_Slide'); if (!o) return null; busCar.root.updateMatrixWorld(true); const v = new THREE.Vector3(); o.getWorldPosition(v); return [+(v.x - busCar.root.position.x).toFixed(2), +v.y.toFixed(2), +(v.z - busCar.root.position.z).toFixed(2)]; },
    meAnim: () => me.ch._dbg ? me.ch._dbg() : null,   // テスト用
    meBone: n => { let b = null; me.ch.root.traverse(o => { if (!b && o.isBone && o.name.replace(':', '') === 'mixamorig' + n) b = o; }); if (!b) return null; const q = new THREE.Quaternion(), v = new THREE.Vector3(); b.getWorldQuaternion(q); b.getWorldPosition(v); return { w: v.toArray().map(x => +x.toFixed(3)), lp: b.position.toArray().map(x => +x.toFixed(4)), hy: +(b.parent ? 0 : 0), y: +v.y.toFixed(3), ang: Math.round(2 * Math.acos(Math.min(1, Math.abs(q.w))) * 57.3), loc: Math.round(2 * Math.acos(Math.min(1, Math.abs(b.quaternion.w))) * 57.3) }; },   // テスト用
    mePos: () => ({ x: +me.x.toFixed(2), z: +me.z.toFixed(2), ry: +me.ry.toFixed(2), goTo: goTo && { x: +goTo.x.toFixed(1), z: +goTo.z.toFixed(1) } }), groundAt: (sx, sy) => { const rc = cv.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2(((sx - rc.left) / rc.width) * 2 - 1, -((sy - rc.top) / rc.height) * 2 + 1), camera); const h = ray.ray.intersectPlane(groundPl, new THREE.Vector3()); return h && { x: +h.x.toFixed(1), z: +h.z.toFixed(1) }; },   // 確認用
    golfStart: (set, no) => { if (no != null) places.setGolfCourse(no); sport.start('golf', { course: places.golfCourse(set || 'all') }); }, golfHole: i => sport.debugHole(i), golfPick: () => golfPick(), ovl: o => { me.ch.ovl = o; }, volleyGo: (mode, level) => { const all = places.swimmers(), pool = all.slice(); volley.start({ mode, level, mates: mode === 2 ? pool.splice(0, 1) : [], opps: pool.splice(0, mode), court: places.court() }); }, volleyInfo: () => volley.debug(), volleyTap: (x, z, l) => volley.tapCourt(x, z, l), volleyDown: () => volley.ballDown(), volleyUp: (dx, dy) => volley.ballUp(dx, dy), volleyScore: (a, b) => volley.setScore(a, b), swimPos: () => places.swimmers().map(p => [p.def.id, +p.ch.root.position.x.toFixed(1), +p.ch.root.position.z.toFixed(1), p.ch.pose || '', !!p.volley]),   // 確認用
    goPlace: id => goPlace(id), placeNpcs: () => places.npcs().map(p => ({ id: p.def.id, x: p.ch.root.position.x, z: p.ch.root.position.z, ry: p.ch.root.rotation.y })),   // 確認用
    moveNpc: (id, x, z) => { const r = residents.list.find(q => q.def.id === id); if (r) r.ch.root.position.set(x, 0, z); },
    // 最初の画面を飛ばして町へ(前に選んだキャラ。はじめてなら最初のキャラ)
    // イベント(運営画面から。テスト用)
    event: { birthday: k => birthdayTestRun(k), lengths: () => ({starmine:12, finale:28, digest:77, full:246, solar:100, lunar:130, rain:120}), seek: f => { if (env.eclipse) env.eclipse.t = f * env.eclipse.dur; if (env.weather) env.weather.t = f * env.weather.dur; }, sec: evSec, run: runEvent, stop: stopEvent, kinds: EVENT_KINDS, fwTypes: FW_TYPES, fwShows: FW_SHOWS, check: () => sched.check(), list: () => sched.list(), get now() { return evt ? evt.kind : null; } },
    cameraMode: () => camMode,
    season: s => { if (s) { settings.season = s; save(); applySeason(); } return curSeason(); },
    showArrival: () => showTitle(true),
    launchOutdoor: what => { backHome = false; setTimeout(() => launchOutdoor(what), 350); },   // タイトルのアミューズメントから
    quickStart: () => { if (started) return; document.querySelectorAll('.tw-title').forEach(e => e.remove()); startAs({ look: settings.look, name: settings.name || LOOKS[settings.look].name }); },
    // 町の中のもの(app の id。例 'omikuji')の前へ飛んで、そちらを向く
    goToApp: id => { const i = city.interact.find(x => x.app === id); if (!i) return false; const x = i.x, z = i.z + 2; me.x = x; me.z = z; me.ry = Math.atan2(i.x - x, i.z - z); me.speed = 0; cam.yaw = me.ry + Math.PI; cam.x = x; cam.z = z; return true; },
    snowState: () => { const B = battle.state; return B && { phase: B.phase, men: B.men.map(m => { const v = new THREE.Vector3(m.x, 0.6, m.z).project(camera); return [m.x, m.z, m.hp, m.g.scale.x, !!m.g.parent, m.g.visible, +v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(3), m.g.children.length, m.g.children[0].visible]; }), me: [me.x, me.z, me.ry], F: B.F.map(f => [f.name, f.x, f.z, f.hp]) }; },
    rideTest: () => { rideStart('free', false); return !!ride; }, camLag: () => Math.hypot(cam.x - me.x, cam.z - me.z), ridePts: () => { const r = chunkOf(); if (!r) return null; camera.updateMatrixWorld(true); const v = new THREE.Vector3(), P = p => { v.copy(p).project(camera); return [v.x, v.y]; }; let hp = null; me.ch.root.traverse(o => { if (o.name === 'mixamorigHips') hp = o; }); const hw = hp ? hp.getWorldPosition(new THREE.Vector3()) : me.ch.root.position; const cp = r.ch.root.position.clone(); cp.y += 0.6; return { me: P(hw), ch: P(cp), mw: [hw.x, hw.y, hw.z], cw: [cp.x, cp.y, cp.z], cam: camera.position.toArray(), rl: rideLift }; }, rideFloat: () => bus.emit('ui:dodge'), rideOff: () => rideOff(), rideDown: () => bus.emit('ui:down'), rideSt: () => ride ? { alt: +(ride.alt||0).toFixed(1), t: ride.altT, dive: !!ride.dive, bn: !!ride.bn, y: +me.ch.rideY.toFixed(1) } : null, openApp: (id, p) => openApp(id, p || {}), volleyMenu: () => volleyMenu(), volleyDbg: () => volley.debug(), sportStart: k => sport.start(k), sportDbg: () => sport.dbg(), sportCheat: () => sport.cheatHole(), sportShot: (pw, f) => sport.debugShot(pw, f), debugSc: () => +scW.toFixed(2),   // テスト用
    npc: id => residents.list.find(x => x.def.id === id),   // テスト用
    finds: () => finds.spots().map(s => ({ key: s.key, x: s.x, z: s.z, kind: s.kind })),   // テスト用
    benchGhost: () => { const B3 = new THREE.Box3(), c = new THREE.Vector3(); let n = 0; scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh) return; let p = o; while (p) { if (p === me.ch.root) return; p = p.parent; } B3.setFromObject(o); B3.getCenter(c); if (Math.hypot(c.x - me.x, c.z - me.z) < 1.4 && B3.max.y < 1.2 && B3.max.y > 0.2) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.35; o.material.depthWrite = false; n++; } }); return n; },   // テスト用: 座っているベンチを半透明に
    benchAt: i => { const L = city.interact.filter(q => q.kind === 'bench'), b = L[i]; if (!b) return L.length; if (seat) standFromSeat(); me.x = b.x + Math.sin(b.ry) * 1.2; me.z = b.z + Math.cos(b.ry) * 1.2; sitOnBench(b); return [b.x, b.z, b.ry]; },   // テスト用
    benchNear: () => { const b = city.interact.filter(i => i.kind === 'bench').sort((a, c) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(c.x - me.x, c.z - me.z))[0]; me.x = b.x + Math.sin(b.ry) * 1.2; me.z = b.z + Math.cos(b.ry) * 1.2; sitOnBench(b); },   // テスト用
    npcAct: (id, act) => { const r = residents.list.find(x => x.def.id === id); if (!r) return false; const p = r.ch.root.position; me.x = p.x + 1.2; me.z = p.z; if (act) doAct(r, { act }); else talkTo(r); return true; },   // テスト用
    snowBattle: id => battle.start(residents.list.find(r => r.def.id === id) || residents.list[0], 2),   // テスト用
    premeasBus: () => premeasBus(),   // 表を作るとき用
    placerOpen: () => placer.open(),   // 確認用
    talk: id => { const r = residents.list.find(x => x.def.id === id); if (r) talkTo(r); },   // 点検用
    hideNpc: id => { const r = residents.list.find(x => x.def.id === id); if (r) { r.hidden = true; r.ch.root.visible = false; } },   // 点検用: 休み中の状態を作る
    debugPose: (pose, d) => { me.ch.pose = pose; if (d) { cam.dist = d; cam.pitch = 0.15; cam.yaw = me.ry + Math.PI / 2; } },   // 点検用
    debugEncG: () => +encG.toFixed(3), debugEncBoost: () => encBoost(),   // 点検用
    debugEnc: id => { const r = residents.list.find(x => x.def.id === id); if (!r) return 'no'; r.ch.root.position.set(me.x + 9, 0, me.z + 3); r.ch.root.visible = true; r.hidden = false; r.visit = { t: 0 }; r.visitSg = { enc: true, say: '' }; visiting = r; return enc.ready() ? 'ready' : 'notready'; },   // 点検用
    debugVisit: id => { const r = residents.list.find(x => x.def.id === id); if (!r) return; r.ch.root.position.set(me.x + 9, 0, me.z + 3); r.ch.root.visible = true; r.hidden = false; r.visit = { t: 0 }; r.visitSg = { say: 'テスト: やってみない?', fn: () => hud.toast('やってみる!を押した') }; visiting = r; },   // 点検用
    debugVisitInfo: id => { const r = residents.list.find(x => x.def.id === id); return JSON.stringify({ visit: r.visit, visiting: !!visiting, busy: hud.busy, app: !!appHost.current, cm: camMode, started, d: Math.hypot(r.ch.root.position.x - me.x, r.ch.root.position.z - me.z), talking: r.talking, pin: !!r.pin }); },
    progress: () => loadPct,
    _res: () => residents, _opt: () => opt, _hud: () => hud, _gl: () => renderer, _cam: () => camera,  _chat: (id, low) => { const r = residents.list.find(x => x.def.id === id); if (r) freeChat(r, 'ねえ、きょうはどこに行く? この町には、図書館やカフェや神社があって、ほかにも釣りやカードや占いなど、いろいろ楽しめるよ。ゆっくり選んでね。', '', !!low); },   // 点検用
    progressText: () => (loadPct >= 1 ? '' : bootStage || glbStat().now),   // いま何をしているか
    ready: loadP,   // 初期位置を描画したら解決
    bootTimings: () => ({ ...timings }),
    teleport: (x, z, ry) => { me.x = x; me.z = z; if (ry !== undefined) { me.ry = ry; cam.yaw = ry + Math.PI; } cam.x = x; cam.z = z; },
    action: doAction, catAt: () => { const c = ambient.catPos; return c && { x: +c.x.toFixed(2), y: +c.y.toFixed(3), z: +c.z.toFixed(2), shown: ambient.catShown }; }, catSet: (x, z) => { const c = ambient.catPos; c && c.set(x, 0, z); }, petCatNow: () => bus.emit("ui:emote", "petCat"),   // 確認用
    // 組み込み先がゲームを開いている間は止める(描画も音も)
    audioState: () => audio.state(),
    pause() { dialogueVoice.stop(); held = true; input.clear(); audio.suspend(); },
    // 「今日なにする?」ボタンを出してよいか(外の画面が見る): 何もしていない・止まっている
    idleWhy: () => JSON.stringify({ started, held, paused, visiting:homes.active, busy: hud.busy, app: !!appHost.current, seat: !!seat, bat: battle.active, spa: SPA(), place: places.cur, plc: placer.isOpen, cut: cut.on, enc: enc.active, ride: !!ride, guide: !!guide, goTo: !!goTo, snow: snow.holding, cam: camMode, sp: me.speed }),   // テスト用
    sinceAct: () => performance.now() - lastAct,   // 最後にさわってからの時間(ms)
    idle() { try { return started && !held && !paused && !homes.active && !hud.busy && !appHost.current && !seat && !battle.active && !SPA() && !places.cur && !placer.isOpen && !cut.on && !enc.active && !ride && !guide && !goTo && !snow.holding && camMode === 'follow' && Math.abs(me.speed || 0) < 0.05 && !document.body.classList.contains('tw-talking') && !document.body.classList.contains('eb-on'); } catch (e) { return false; } },
    resume() { held = false; setTimeout(studyAskCheck, 600); setTimeout(boostCheck, 900); timer.update(); input.clear(); if(!studio)audio.resume(); hud.setCoins(wallet.get(), gemsNow()); },
    unmount() {
      disposed = true;
      homes.close(); studio?.abort();
      dialogueVoice.dispose();
      // どれかの後始末でエラーが出ても、ほかの後始末(特に音を止める)が必ず動くように、1つずつ守る
      const t = f => { try { f(); } catch (e) { console.error(e); } };
      t(() => audio.dispose());   // 音は、まっさきに止める
      t(() => fw?.dispose()); t(() => seasons.dispose()); t(() => clearBanner());
      t(() => cancelAnimationFrame(raf)); t(() => ro.disconnect()); t(() => offs.forEach(f => f())); t(() => appHost.close()); t(() => input.dispose()); t(() => hud.dispose()); t(() => net?.disconnect()); t(() => bus.clear());
      chaseCast.forEach(ch => { ch.glbReady?.then(() => ch.glbOff?.()); });
      chaseCast.clear();
      scene.traverse(o => { o.geometry?.dispose(); });
      places.disposeScreen();
      renderer.dispose(); renderer.forceContextLoss?.(); root.remove();
      if (--styleRefs === 0) document.querySelector('style[data-town]')?.remove();
    },
  };
}
