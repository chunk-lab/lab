import './pack.js';
import * as T from './stage.js'; import * as THREE from 'three';
window.T3 = T; window.THREE3 = THREE; const all = () => ({ room: T.room, town: T.town, sea: T.sea, ...T.SET2 });
window.boot = async () => { const c = document.querySelector('#c'); T.init(c); T.view.h = 720; T.resize({ clientWidth: 390, clientHeight: 780 }); await T.loadCommon(); await Promise.all([T.loadRoom(), T.loadTown(), T.loadSea(), T.loadProps2(), T.loadProps3(), T.loadProps5(), T.loadRoad(), ...Object.keys(T.SET2).filter(k => k !== 'road').map(T.loadSet)]); await T.loadCat(); };
window.snap = (set, p, l, hf, fn) => { const A = all(); for (const n in A) A[n].visible = n === set; T.setLens(hf || 40); T.cam.position.set(...p); T.cam.lookAt(...l); T.sky.position.copy(T.cam.position); fn && fn(T); for (const c of Object.values(T.S.cast)) c.update && c.update(.016, c.spd || 0); T.gl.render(T.scene, T.cam); };
