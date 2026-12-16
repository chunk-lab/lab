// node --test town3d/tests/bldglb-retry.test.mjs
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';

// ブラウザと描画の依存だけを差し替え、各テストでキャッシュを分離する。
const source = readFileSync(new URL('../src/world/bldglb.js', import.meta.url), 'utf8')
  .replace(/^import .*$/gm, '').replace(/^export \{.*$/gm, '').replace(/\bexport /g, '');

class Group {
  children = [];
  position = { set() {} };
  rotation = {};
  scale = { setScalar() {} };
  add(child) { this.children.push(child); }
  traverse(fn) { fn(this); }
  clone() { return new Group(); }
}
function setup() {
  const requests = [], timers = [], warnings = [];
  const api = runInNewContext(source + '\n({ loadOnce, placeProp, placeModel, planTownStart, sceneryReady })', {
    URL, document: { baseURI: 'https://town.test/' },
    console: { warn: (...args) => warnings.push(args) },
    setTimeout: fn => timers.push(fn),
    fetch: async url => {
      if (url.endsWith('versions.json')) return { ok: true, json: () => ({}) };
      requests.push(new URL(url).pathname);
      if (requests.length === 1) throw Error('offline');
      return { ok: true, arrayBuffer: () => new ArrayBuffer(1) };
    },
    THREE: { Group, TextureLoader: class {}, Vector3: class {} },
    GLTFLoader: class {
      setMeshoptDecoder() {}
      async parseAsync() { return { scene: new Group() }; }
    },
    MeshoptDecoder: {}, regObj() {}, keyOf() {},
    pmBox: () => ({ min: { y: 0 }, getSize: () => ({ x: 1, z: 1 }), getCenter: () => ({ x: 0, z: 0 }) }),
  });
  return { ...api, requests, timers, warnings, scene: new Group() };
}

test('同時要求は失敗を共有し、次の要求は新しく読み込み、成功後は再利用する', async () => {
  const h = setup();
  const first = h.loadOnce('bench');
  assert.equal(h.loadOnce('bench'), first);
  const failure = assert.rejects(first, /offline/);
  await h.sceneryReady();
  assert.equal(h.requests.length, 1);
  const retry = h.loadOnce('bench');
  assert.notEqual(retry, first);
  assert.equal(h.loadOnce('bench'), retry);
  await failure;
  assert.ok(await retry instanceof Group);
  assert.equal(h.loadOnce('bench'), retry);
  assert.equal(h.requests.length, 2);
});

test('配置失敗時は追加せず、再要求した2か所に別の複製を置く', async () => {
  const h = setup();
  let placed = 0;
  function place() {
    h.placeProp(h.scene, 'bench', 0, 0, 0, 2);
    h.placeModel(h.scene, 'bench', 3, 0, 0, { len: 2 }, () => placed++);
  }
  place();
  await h.sceneryReady();
  assert.equal(h.warnings.length, 1);
  assert.equal(h.scene.children.length, 0);
  assert.equal(placed, 0);
  place();
  await h.sceneryReady();
  assert.equal(h.requests.length, 2);
  assert.equal(placed, 1);
  const models = h.scene.children.map(root => root.children[0].children[0]);
  assert.equal(models.length, 2);
  assert.notEqual(models[0], models[1]);
});

test('近くで失敗しても遠方は再開まで待ち、距離順に3件ずつ処理する', async () => {
  const h = setup();
  const plan = h.planTownStart(h.scene, 0, 0, 10);
  for (const [name, x] of [['clock', 50], ['piano', 40], ['tent', 30], ['bench', 20], ['bench', 0]]) {
    h.placeProp(h.scene, name, x, 0, 0, 2);
  }
  await h.sceneryReady();
  plan.resume(() => false);
  assert.deepEqual(h.requests, ['/buildings/bench.glb']);
  await h.timers.shift()();
  assert.deepEqual(h.requests.slice(1), ['/buildings/bench.glb', '/buildings/tent.glb', '/buildings/piano.glb']);
  assert.equal(h.scene.children.length, 3);
  await h.timers.shift()();
  assert.equal(h.requests[4], '/buildings/clock.glb');
  assert.equal(h.scene.children.length, 4);
});
