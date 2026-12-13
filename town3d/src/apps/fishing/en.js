import { workshop, forgeStyle, blueprints } from './forge.js';
import { orbitStyle } from './orbit.js';
// 英語の釣り堀:英語に答えて釣る・水槽で育てる・標本を集める・抜き打ちテスト。
//   釣り堀 = 単語ストリームの単語練習と同じセット(問題はそのセットの単語だけ)
//   出るところ:投げる(熟語・正解でよく寄る) / アタリ(英→日・まちがえると逃げる) / あばれる(熟語・まちがえると外れる) / 取りこむ(日→英・まちがえると逃げる)
//   「完璧」= 続けて PERFECT_C 回正解(ストリームで正解した分も数える=予習になる)。ここでまちがえると完璧が消える
//   セットの単語がぜんぶ完璧 → そのセットの標本(1回だけ)。抜き打ちテストで悪いと、標本にひびが入る(もう一度ぜんぶ完璧で直る)
import { confirmPay } from '../../ui/pay.js';
import { SW } from '../gamebox/stream_words.js';
import { IDIOMS } from './idioms.js';
import { openReef, reefIcon, reefBase } from './reef.js';
import { FOOD_TYPES, FOOD_INFO, foodTypeOf, favOf, eatsType, growNeed, minTier, FOOD_VAL, FOOD_NAME, rankNeed, rarOf, SETS, SET, LV_NAME, LV_SUB, TANK_MAX, GROW_NEED, FEED_PER_DAY, FISH_SPEC, spec, condOf, MIX_N, RAR, RAR_PT, TANK_RANKS, decorOf, shapeName, FISH_MAX_RANK, RANK_PRE, RANK_MUL } from '../../game/specimen.js';
import { furn } from '../../game/furniture.js';
import { vch, VCH } from '../../game/voucher.js';
import { wxStrip } from '../../game/weather.js';
import { localLearn } from './learnrec.js';
import { sortReel } from './sortreel.js';

export const PERFECT_C = 2;          // 続けて何回正解で「完璧」
export const GAPS = { 1: 1, 2: 4, 3: 10 };   // 問題が出る間隔(秒):はやい/ふつう/ゆっくり(ポンド画面で選ぶ)
export const T_BITE = 7, T_Q = 10;   // 答える時間(秒)。アタリは短め
const TEST_EVERY = 3, TEST_MIN_OWN = 3, TEST_SETS = 3, TEST_PER = 4, TEST_BAD = 2;   // 抜き打ち:何日ごと・標本いくつから・何セット・1セット何問・何問まちがいでひび
const FOOD_Q = 5;                    // えさを作る問題の数(1問正解=えさ1つ)

const POS = { n: '名詞', v: '動詞', a: '形容詞', r: '副詞', pp: '前置詞', cj: '接続詞', pn: '代名詞', ij: '間投詞', ph: '熟語' };
const ICON = { shell: '🐚', conch: '🐚', stone: '🪨', glass: '💠', urchin: '🌰', star: '⭐', coral: '🪸', disc: '⚪', crystal: '🔮', ammonite: '🌀', trilobite: '🪲', tooth: '🦷', amber: '🟠', cube: '🟨', leaf: '🍂', gem: '💎', opal: '🫧', pearl: '🦪', meteor: '☄️' };
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const isAdmin = () => { try { const q = new URLSearchParams(location.search).get('admin'); if (q === '1') localStorage.setItem('cs:core:admin', 'true'); if (q === '0') localStorage.removeItem('cs:core:admin'); } catch (e) { } try { return JSON.parse(localStorage.getItem('cs:core:admin')) === true; } catch (e) { return false; } };   // 運営テスト(アミューズメントと同じ印)
const dayKey = () => { const d = new Date(Date.now() - 4 * 36e5); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const hexCol = c => '#' + (c >>> 0).toString(16).padStart(6, '0');


const MIXCSS = forgeStyle+orbitStyle+`.fz .ens.aq{background:linear-gradient(#ecfcff,#acddea)}
.fz .ens.aq .aqt{background:#0e568c;box-shadow:0 0 0 3px #fff,0 5px 14px #07345648}
.fz .ens.aq .aqt:after{content:'';position:absolute;inset:0;pointer-events:none;border-radius:inherit;box-shadow:inset 0 3px 5px #caffffc9,inset 0 -8px 24px #06346652}
.fz .ens.aq .aqtt{color:white;background:#12698e;border:0;border-radius:20px;padding:8px 14px;font:bold 13px sans-serif}
.fz .ens.aq .reef-return{display:none}
.fz .ens.aq.reef-wide .reef-return{display:block;position:absolute;right:14px;top:14px;z-index:2;border:1px solid #fffc;border-radius:25px;color:#fff;background:#063f6399;padding:10px 14px;font:700 13px sans-serif}
.fz .ens.aq.reef-wide :is(.aqh,.aqtabs,.aqrk,.aqhint,.aqb){display:none}
.fz .ens.aq.reef-wide .aqt{display:block;margin:0;border-radius:0;flex:1}
.fz .ens.aq .aqt:before{content:'';pointer-events:none;position:absolute;inset:0;z-index:1;background:linear-gradient(113deg,transparent 23%,#fff2 31%,transparent 39%,#fffd 42%,transparent 43%,transparent 54%,#fff6 59%,transparent 70%) 0 0/145% 100%;opacity:.14;animation:reefSun 11s alternate infinite ease-in-out}
@keyframes reefSun{to{background-position:65% 0;opacity:.06}}
@media(prefers-reduced-motion:reduce){.fz .ens.aq .aqt:before{animation:none}}
.fz .ens.aq .aqpop{z-index:4}
.fz .ens.aq .aqtt:active{background:#178aac}
.fz .ens.aq .aqrk,.fz .ens.aq .aqhint{position:absolute;border-radius:14px;color:white;background:#042e5799;padding:5px 9px;text-shadow:0 1px 2px #13456a}
.fz .ens.aq .aqhint{left:50%;transform:translateX(-50%);right:auto;white-space:nowrap;bottom:9px}
.fz .ens.aq .aqrk{top:10px}
.fz .ens.aq .aqtabs button{background:#fff;color:#11577c;box-shadow:0 2px 3px #14498517}
.fz .ens.aq .aqtabs button.on{background:#096894;color:white}
.reef-lens,.reef-wait{position:absolute;inset:0;z-index:45;display:flex;align-items:center;justify-content:center;flex-direction:column;color:white;background:radial-gradient(ellipse at 50% 20%,#2ab8d8,#155b9d 55%,#102955);gap:8px}
.reef-lens button{color:white;position:absolute;right:14px;top:14px;border:1px solid #fff9;background:#073e7488;border-radius:50%;width:44px;height:44px;font-size:22px;z-index:1}
.reef-lens b{font-size:22px}
.reef-lens small{color:#b5fcff;letter-spacing:1px}
.reef-orbit{position:relative;width:min(100%,68vh,550px);aspect-ratio:1;touch-action:none;cursor:grab}
.fz .reef-orbit canvas{position:static;display:block;width:100%;height:100%;pointer-events:none}

.fz .ens.aq{overflow:hidden;padding:0;display:flex;flex-direction:column;touch-action:auto}
.aq .aqh{display:flex;align-items:center;gap:8px;padding:8px 10px 6px;flex:none}.aq .aqtt{font-size:16px;white-space:nowrap}
.aq .aqw{margin-left:auto;display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end}.aq .aqc{background:#fff;border-radius:999px;padding:4px 8px;font-size:12px;font-weight:900;box-shadow:0 1px 4px #0001}
.aq .aqt{position:relative;flex:1;min-height:200px;margin:0 10px 10px;border-radius:18px;overflow:hidden;box-shadow:0 4px 14px #0002;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.aq .aqt canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.aq .aqrk{position:absolute;left:10px;top:6px;font-size:11px;font-weight:900;color:#fff;text-shadow:0 1px 3px #0009;pointer-events:none}
.aq .aqhint{position:absolute;left:0;right:0;bottom:4px;text-align:center;font-size:10px;color:#fff;text-shadow:0 1px 3px #000a;pointer-events:none}
.aq .aqpop{position:absolute;z-index:3;background:#fffdf7;border-radius:14px;padding:8px 10px;box-shadow:0 6px 18px #0004;font-size:13px;min-width:170px;max-width:250px}
.aq .aqpop .aqpb{display:flex;gap:6px;margin-top:6px;flex-wrap:wrap}.aq .aqpop .sbtn{padding:7px 10px;font-size:12px}
.aq .aqpop .gb{height:6px;border-radius:3px;background:#eee4f2;overflow:hidden;margin:4px 0}.aq .aqpop .gb i{display:block;height:100%;background:linear-gradient(90deg,#7fd3ff,#7fcf9f)}
.aq .aqtabs{position:relative;display:flex;gap:4px;margin:8px 10px 0;flex:none}
.aq .aqtabs button{border-radius:12px 12px 0 0}.aq:not(.aqop) .aqtabs{margin-bottom:8px}.aq:not(.aqop) .aqtabs button{border-radius:12px}
.aq.aqop .aqb{display:block}.aq.aqop .aqt{display:none}.aq.aqop.aqdk .aqt{display:block;flex:none;height:clamp(150px,28vh,230px);margin:0 10px}
.aq .aqcl{display:flex;justify-content:flex-end;margin:-2px 0 6px}.aq .aqcl .sbtn{padding:6px 12px;font-size:12px}
.aq .aqmixbar{position:sticky;top:-10px;z-index:2;background:#fff;padding:4px 0 6px;margin:0 -2px;box-shadow:0 6px 8px -6px #0003}
.aq .cell.cand{outline:3px solid #ffb020;outline-offset:-3px;animation:aqcand 0.9s ease-in-out infinite}.aq .cell.dim{opacity:.4}
@keyframes aqcand{50%{outline-color:#ffe48a}}
.aq .aqtabs button{flex:1;border:0;border-radius:12px 12px 0 0;padding:10px 2px;font:inherit;font-weight:900;font-size:13px;background:#efe8f7;color:#5a4a6b}.aq .aqtabs button.on{background:#fff}
.aq .aqdrop{position:absolute;inset:0;border-radius:12px 12px 0 0;display:none;align-items:center;justify-content:center;font-weight:900;font-size:14px;color:#fff;background:rgba(90,74,107,.8);pointer-events:none}.aq .aqdrop.on{display:flex}.aq .aqdrop.hot{background:#e0556b}
.aq .aqb{display:none;flex:1;overflow:auto;background:#fff;margin:0 10px;padding:10px 10px calc(20px + env(safe-area-inset-bottom,0px));touch-action:pan-y;-webkit-overflow-scrolling:touch}
.aq .aqb .row{background:#fbf8ff}
.aq .aqrow{display:flex;gap:8px;margin-bottom:8px;align-items:center}
.aq .aqs{margin:12px 0 6px;font-size:14px}.aq .aqs small{font-weight:700;color:#8d7f9e;font-size:11px}
.aq .aqth{width:64px;flex:none}.aq .aqok{font-size:20px}
.aq .aqcb{display:flex;gap:4px;justify-content:center;margin-top:6px}.aq .aqcb .sbtn{padding:6px 10px;font-size:12px}
.aq .aqmix{display:flex;align-items:center;justify-content:center;gap:4px;margin:8px 0}
.aq .aqslot{width:70px;height:80px;border:2px dashed #cdbfe0;border-radius:14px;background:#fff;font:inherit;color:#5a4a6b;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2px;overflow:hidden;flex:none}
.aq .aqslot.on{border-style:solid;border-color:#f58aa8;background:#ffe9f0}.aq .aqslot.res{border-color:#ffc400;border-style:solid;background:#fffbe6;font-size:28px}
.aq .aqslot small{font-size:10px;line-height:1.1;font-weight:800}.aq .aqslot .ic{font-size:28px}.aq .aqslot img{max-width:58px}
.aq .aqplus{font-weight:900;color:#b9aecb}.aq .aqgo{width:100%;margin:4px 0 10px}
.aq .aqchips{display:flex;gap:6px;overflow-x:auto;margin-bottom:8px;padding-bottom:2px}.aq .aqchips button{flex:none;border:0;border-radius:999px;padding:7px 12px;font:inherit;font-weight:900;font-size:12px;background:#f1ebf7;color:#5a4a6b}.aq .aqchips button.on{background:#5a4a6b;color:#fff}
.aq .aqrc{margin-top:10px;font-size:12px}
.ens .cell.sel{outline:3px solid #f58aa8;background:#ffe9f0}.ens .cell.used{opacity:.55}.ens .cell .ub{position:absolute;right:4px;top:3px;font-size:10px;background:#efe8f7;border-radius:8px;padding:0 5px;color:#6b4a9a}
.ens .rr{display:inline-block;font-weight:900;font-size:10px;padding:0 6px;border-radius:6px;color:#fff;margin-left:3px}.rr0{background:#8a96a3}.rr1{background:#3b8fe0}.rr2{background:#a456f0}.rr3{background:linear-gradient(90deg,#ff9a00,#ff4d8d,#8a5cff);}
.mixfx{position:absolute;inset:0;z-index:60;background:radial-gradient(circle at 50% 45%,#3a1d6e,#0b0618 70%);display:flex;align-items:center;justify-content:center;flex-direction:column;color:#fff;overflow:hidden;animation:mxIn .3s}
.mixfx .mxc{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.mixfx .mxi{position:absolute;inset:0;pointer-events:none}.mixfx .mxe{position:absolute;left:0;top:0;width:96px;text-align:center;font-size:56px;will-change:transform}.mixfx .mxe img{width:96px!important;max-width:96px!important;height:auto!important}
.mixfx .mxt{position:absolute;left:0;right:0;top:calc(44% + 150px);text-align:center;font-weight:900;letter-spacing:3px;font-size:20px;text-shadow:0 0 12px var(--g);pointer-events:none}
.mixfx .cd{position:relative}.mixfx .cd .rays{position:absolute;left:50%;top:44%;width:520px;height:520px;margin:-260px 0 0 -260px;z-index:-1;background:repeating-conic-gradient(from 0deg,var(--g) 0 7deg,transparent 7deg 20deg);opacity:.32;-webkit-mask-image:radial-gradient(circle,#000 8%,transparent 66%);mask-image:radial-gradient(circle,#000 8%,transparent 66%);animation:mxSpin 14s linear infinite}@keyframes mxSpin{to{transform:rotate(360deg)}}
.mixfx .ring{position:absolute;left:50%;top:50%;width:60px;height:60px;margin:-30px;border-radius:50%;box-shadow:0 0 40px 16px #b890ff,inset 0 0 20px #fff8;animation:mxRing 1.7s ease-in forwards}
@keyframes mxIn{from{opacity:0}to{opacity:1}}
@keyframes mxOrb{0%{transform:rotate(var(--a)) translateX(95px) rotate(calc(var(--a)*-1)) scale(1)}100%{transform:rotate(calc(var(--a) + 900deg)) translateX(0) rotate(calc(var(--a)*-1 - 900deg)) scale(.15)}}
@keyframes mxRing{0%{transform:scale(.3);opacity:.3}85%{transform:scale(2.4);opacity:1}100%{transform:scale(4.5);opacity:0}}
.mixfx .fl{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;animation:mxFl .7s ease-out forwards}@keyframes mxFl{0%{opacity:1}100%{opacity:0}}
.mixfx .cd{text-align:center;animation:mxPop .6s cubic-bezier(.2,1.7,.4,1)}@keyframes mxPop{from{transform:scale(.2) rotate(-12deg);opacity:0}to{transform:none;opacity:1}}
.mixfx .cd .ic{font-size:96px;line-height:1.1;filter:drop-shadow(0 0 18px var(--g))}.mixfx .cd .rn{font-size:44px;font-weight:900;letter-spacing:3px;color:var(--g);text-shadow:0 0 16px var(--g),0 3px 0 #0006}
.mixfx .cd b{display:block;font-size:20px;margin-top:6px}.mixfx .cd small{display:block;font-style:italic;color:#d8cdf0}
.mixfx .pt{position:absolute;left:50%;top:44%;font-size:22px;animation:mxPt 1.4s ease-out forwards;pointer-events:none}@keyframes mxPt{0%{transform:translate(0,0) scale(.4);opacity:1}100%{transform:translate(var(--dx),var(--dy)) scale(1.3);opacity:0}}
.mixfx button{margin-top:18px}
.ens .admf{position:absolute;left:2px;right:2px;top:2px;display:flex;justify-content:space-between;align-items:center;z-index:2}.ens .admf button{width:30px;height:30px;border-radius:50%;border:0;background:#e0556b;color:#fff;font-size:18px;font-weight:bold}.ens .admf i{font-style:normal;font-weight:bold;font-size:12px;background:#fff;border-radius:8px;padding:2px 5px}
.ens .fdx{position:fixed;inset:0;background:rgba(20,15,40,.62);z-index:20;display:flex;align-items:center;justify-content:center;padding:16px}.ens .fdc{position:relative;width:min(92vw,380px);max-height:92vh;overflow:auto;background:linear-gradient(#fff,#f3eefb);border-radius:22px;padding:16px 16px 18px;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.35)}.ens .fdc .x{position:absolute;right:10px;top:10px;width:34px;height:34px;border-radius:50%;border:0;background:#eee;font-size:16px}.ens .fdc .fpic{background:radial-gradient(#e9f6ff,#cfe6f5);border-radius:16px;padding:14px 8px;margin-top:22px}.ens .fdc .rt{display:inline-block;margin-top:10px;font-weight:900;color:#fff;background:#8d7f9e;border-radius:8px;padding:1px 10px;font-size:12px}.ens .fdc h3{margin:6px 0 0;font-size:20px}.ens .fdc .en{color:#8d7f9e;font-size:12px;margin-top:2px}.ens .fdc .tb{display:flex;gap:6px;justify-content:center;margin:10px 0}.ens .fdc .tb button{border:0;border-radius:14px;padding:6px 12px;background:#eee;font-weight:bold;font-size:12px}.ens .fdc .tb button.on{background:#5a4a78;color:#fff}.ens .fdc .tb button:disabled{opacity:.35}.ens .fdc .ds{font-size:14px;margin:6px 0}.ens .fdc table{margin:8px auto;font-size:13px;text-align:left}.ens .fdc th{color:#8d7f9e;padding-right:12px;font-weight:bold}.ens .fdc .sy{font-style:italic;color:#6b5d86;font-size:13px;margin:8px 0 0}
.ens .adm{position:absolute;left:4px;top:3px;width:24px;height:24px;z-index:2;accent-color:#e0556b}
.rcp{margin:6px 0 10px;font-size:12px;line-height:1.9}.rcp .rr{margin:0 4px 0 0}
`;
const CSS = `
.fz .enq.lk .qc{opacity:.45}.fz .enq{position:absolute;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;background:rgba(10,20,40,.35);padding:12px;box-sizing:border-box}
.fz .enq .qb{width:100%;max-width:440px;background:#fffdf7;border-radius:22px;padding:14px 14px 16px;box-shadow:0 10px 30px #0006;margin-bottom:calc(8px + env(safe-area-inset-bottom,0px));animation:enUp .18s ease-out}
@keyframes enUp{from{transform:translateY(30px);opacity:0}}
.fz .enq .ql{font-size:13px;font-weight:900;color:#e0556b;display:flex;justify-content:space-between;align-items:center}
.fz .enq .qt{height:6px;border-radius:3px;background:#eee4f2;margin:8px 0 10px;overflow:hidden}.fz .enq .qt i{display:block;height:100%;background:linear-gradient(90deg,#ffb35c,#ff6b8b);width:100%}
.fz .enq .qp{text-align:center;font-size:30px;font-weight:900;line-height:1.2;margin:2px 0 4px;word-break:break-word}
.fz .enq .qp.ja{font-size:22px}.fz .enq .qs{text-align:center;font-size:12px;color:#8d7f9e;margin-bottom:10px}
.fz .enq .qc{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.fz .enq .qc button{border:0;border-radius:14px;padding:12px 8px;min-height:54px;font:inherit;font-weight:800;font-size:15px;background:#f1ebf7;color:#5a4a6b;box-shadow:0 3px 0 #d8cde6}
.fz .enq .qc button.en{font-size:16px}
.fz .enq .qc button.ok{background:#8fdcab;color:#fff;box-shadow:0 3px 0 #5fb57f}.fz .enq .qc button.ng{background:#ff9aa6;color:#fff;box-shadow:0 3px 0 #d96b79}
.fz .enq .sp{border:0;background:#f1ebf7;border-radius:999px;padding:4px 10px;font:inherit;font-weight:900;color:#5a4a6b}
.fz .enq .res{text-align:center;font-weight:900;font-size:15px;margin-top:8px;min-height:20px}
.fz .ens{position:absolute;inset:0;z-index:4;overflow:auto;background:linear-gradient(#e8f6ff,#fff7ee);padding:12px 14px 30px;box-sizing:border-box;touch-action:pan-y}
.fz .ens h2{margin:4px 0 2px;font-size:20px}.fz .ens .nt{font-size:12px;color:#8d7f9e;margin:0 0 10px;line-height:1.5}
.fz .ens .top{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;align-items:center}
.fz .ens .tabs{display:flex;gap:6px;margin:8px 0}.fz .ens .tabs button{flex:1;border:0;border-radius:999px;padding:9px 6px;font:inherit;font-weight:900;font-size:13px;background:#fff;color:#5a4a6b;box-shadow:0 2px 6px #0001}
.fz .ens .tabs button.on{background:#5a4a6b;color:#fff}
.fz .ens .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(98px,1fr));gap:8px}
.fz .ens .cell{border:0;border-radius:14px;background:#fff;padding:8px 6px;font:inherit;color:#5a4a6b;box-shadow:0 2px 8px #0001;text-align:center;position:relative;min-height:92px}
.fz .ens .cell b{display:block;font-size:13px}.fz .ens .cell .ic.fa{height:auto;margin-bottom:2px}.fz .ens .cell .ic{font-size:26px;line-height:1.2;display:block}.fz .ens .cell small{display:block;font-size:10px;color:#8d7f9e;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fz .ens .cell .pg{height:5px;border-radius:3px;background:#eee4f2;margin-top:5px;overflow:hidden}.fz .ens .cell .pg i{display:block;height:100%;background:#7fcf9f}
.fz .ens .cell.got{background:linear-gradient(160deg,#fffbe6,#fff)}.fz .ens .cell.crk{background:linear-gradient(160deg,#ffe8e8,#fff)}
.fz .ens .cell .dot{position:absolute;right:6px;top:6px;width:10px;height:10px;border-radius:50%;box-shadow:0 0 0 2px #fff}
.fz .ens .row{background:#fff;border-radius:16px;padding:10px 12px;margin-bottom:8px;box-shadow:0 2px 8px #0001;display:flex;gap:10px;align-items:center}
.fz .ens .row{flex-wrap:wrap}.fz .ens .row .fx{flex:1 1 140px;min-width:140px}.fz .ens .row .gb{height:7px;border-radius:4px;background:#eee4f2;overflow:hidden;margin:4px 0}.fz .ens .row .gb i{display:block;height:100%;background:linear-gradient(90deg,#7fd3ff,#7fcf9f)}
.fz .ens .tankv{position:relative;height:200px;border-radius:18px;overflow:hidden;box-shadow:0 4px 14px #0002;margin-bottom:10px;touch-action:pan-y;user-select:none}.fz .ens .tankv::after{content:'';position:absolute;inset:0;border-radius:18px;box-shadow:inset 0 0 0 6px #2b2b30;pointer-events:none;z-index:2}.fz .ens .tankv .tz{position:absolute;inset:0;transform-origin:0 0;background:linear-gradient(#bfe9ff,#5fb3e0 70%,#e8d9b0 70%,#e8d9b0)}.fz .ens .tankv .zh{position:absolute;right:12px;bottom:10px;z-index:3;font-size:11px;color:#fff;background:rgba(0,0,0,.4);border-radius:9px;padding:2px 7px;pointer-events:none}
.fz .ens .tankv canvas{position:absolute;inset:0;width:100%;height:100%}
.fz .ens .sbtn{white-space:nowrap;flex:none;border:0;border-radius:999px;padding:9px 14px;font:inherit;font-weight:900;font-size:13px;background:#fff;color:#5a4a6b;box-shadow:0 2px 6px #0002}
.fz .ens .sbtn.pri{background:linear-gradient(160deg,#ffd36b,#ffb35c)}.fz .ens .sbtn:disabled{opacity:.45}
.fz .enprog{position:absolute;right:10px;top:46px;z-index:3;background:rgba(255,255,255,.9);border-radius:999px;padding:5px 12px;font-weight:900;font-size:12px;box-shadow:0 2px 8px #0002;pointer-events:none;white-space:nowrap}
`;

export function createEnglish({ root, ctx, sfx, sheet, artCanvas, FISHBY, toast, dex = null, openDex = null }) {
  // 一覧は3Dモデルから書き出したサムネイル。未発見は影だけ。
  const fishImg = (id,w=112,sil=false,rk=0) => reefIcon(id,Math.min(162,w),sil,rk);
  if (!document.getElementById('fz-en-css')) { const s = document.createElement('style'); s.id = 'fz-en-css'; s.textContent = CSS + MIXCSS; document.head.appendChild(s); }
  const learn = ctx.learn || localLearn();
  const seen = new Set();
  const emitLearn = (en, ja) => { const k = en.toLowerCase(); if (seen.has(k)) return; seen.add(k); try { ctx.emit('learn', { en, ja, src: 'fishing' }); } catch (e) { } };
  const say = en => { try { const u = new SpeechSynthesisUtterance(en); u.lang = 'en-US'; u.rate = 0.95; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { } };

  // ---- 問題を作る ----
  function choicesFor(ans, pool, field, n = 4) {
    const parts = t => String(t).split(/[、,，・/／]/).map(x => x.trim()).filter(Boolean), used = new Set(parts(ans)), out = [ans];   // 正解の意味(「〜の上に、〜に」の「〜の上に」など)と重なる選択肢は出さない
    for (const w of shuffle(pool.slice())) { const v = w[field]; if (!v) continue; const pv = parts(v); if (pv.some(x => used.has(x))) continue; pv.forEach(x => used.add(x)); out.push(v); if (out.length >= n) break; }
    return shuffle(out);
  }
  // セットの単語(w=[en,pos,ja])。dir 'ej'=英→日 / 'je'=日→英
  function wordQ(lv, w, dir) {
    const pool = SW[lv].filter(x => x[1] === w[1] && x[0] !== w[0] && x[2] !== w[2]);
    const base = pool.length >= 6 ? pool : SW[lv].filter(x => x[0] !== w[0] && x[2] !== w[2]);
    return dir === 'ej' ? { prompt: w[0], en: w[0], sub: POS[w[1]] || '', choices: choicesFor(w[2], base, 2), ans: w[2], cEn: false, w }
      : { prompt: w[2], en: w[0], sub: (POS[w[1]] || '') + ' ・ 英語は?', choices: choicesFor(w[0], base, 0), ans: w[0], cEn: true, ja: true, w };
  }
  function idiomQ(lv) {
    const L = IDIOMS[lv] || IDIOMS[1], weak = L.filter(x => { const r = learn.get(x[0]); return !r || r.c < PERFECT_C; });
    const w = pick(weak.length ? weak : L), dir = Math.random() < 0.6 ? 'ej' : 'je', base = L.filter(x => x[0] !== w[0] && x[2] !== w[2]);
    return dir === 'ej' ? { prompt: w[0], en: w[0], sub: '熟語', choices: choicesFor(w[2], base, 2), ans: w[2], w, idiom: 1 }
      : { prompt: w[2], en: w[0], sub: '熟語 ・ 英語は?', choices: choicesFor(w[0], base, 0), ans: w[0], cEn: true, ja: true, w, idiom: 1 };
  }
  function freeQ(en, ja) {   // 単語集・記録の言葉(品詞なし)
    const all = SW[1].concat(SW[2]), base = all.filter(x => x[2] !== ja && x[0] !== en);
    return Math.random() < 0.6 ? { prompt: en, en, sub: '', choices: choicesFor(ja, base, 2), ans: ja, w: [en, 'x', ja] }
      : { prompt: ja, en, sub: '英語は?', choices: choicesFor(en, base, 0), ans: en, cEn: true, ja: true, w: [en, 'x', ja] };
  }

  // ---- 問題を出す(答えるまで釣りは止まる) → Promise<boolean> ----
  let busy = false;
  function ask(q, { label = '', time = T_Q, host = root } = {}) {
    return new Promise(res => {
      busy = true; if (ctx.params && ctx.params.debug) window.__enQ = q;   // 確認用
      const ov = document.createElement('div'); ov.className = 'enq';
      ov.innerHTML = `<div class="qb"><div class="ql"><span>${label}</span>${!q.ja ? '<button class="sp" data-sp>🔊</button>' : ''}</div><div class="qt"><i></i></div>
        <div class="qp ${q.ja ? 'ja' : ''}">${esc(q.prompt)}</div><div class="qs">${esc(q.sub || '')}</div>
        <div class="qc">${q.choices.map((c, i) => `<button data-i="${i}" class="${q.cEn ? 'en' : ''}">${esc(c)}</button>`).join('')}</div><div class="res"></div></div>`;
      ov.addEventListener('pointerdown', e => e.stopPropagation()); ov.addEventListener('pointerup', e => e.stopPropagation());
      host.appendChild(ov);
      const bar = ov.querySelector('.qt i');
      requestAnimationFrame(() => { bar.style.transition = `width ${time}s linear`; bar.style.width = '0%'; });
      if (!q.ja) say(q.en);
      let done = false; const t0 = Date.now();   // 出た直後0.7秒は押せない(合わせボタンを押した指が、答えに入ってしまわないように)
      ov.classList.add('lk'); setTimeout(() => ov.classList.remove('lk'), 700);
      const fin = (i) => {
        if (done) return; done = true; clearTimeout(tm);
        const ok = i != null && q.choices[i] === q.ans, bs = ov.querySelectorAll('.qc button');
        bs.forEach((b, k) => { if (q.choices[k] === q.ans) b.classList.add('ok'); else if (k === i) b.classList.add('ng'); b.disabled = true; });
        bar.style.transition = 'none';
        ov.querySelector('.res').innerHTML = ok ? '<span style="color:#3aa067">⭕ せいかい!</span>' : `<span style="color:#e0556b">${i == null ? '⏰ 時間切れ' : '❌ ざんねん'}</span> ・ ${esc(q.w[0])} = ${esc(q.w[2])}`;
        sfx.play(ok ? 'coin' : 'early');
        if (q.ja && ok) say(q.en);
        emitLearn(q.w[0], q.w[2]);
        setTimeout(() => { ov.remove(); busy = false; res(ok); }, ok ? 450 : 1400);
      };
      const tm = setTimeout(() => fin(null), time * 1000);
      ov.onclick = e => { if (Date.now() - t0 < 700) return; if (e.target.closest('[data-sp]')) { say(q.en); return; } const b = e.target.closest('[data-i]'); if (b) fin(+b.dataset.i); };
    });
  }

  // ---- セットの単語の「完璧」 ----
  // 答えを記録して、完璧になった・セットをぜんぶ完璧にした、を返す
  function markSet(setId, idx, ok) {
    const s = SET[setId], w = s.words[idx], r = learn.hit(w[0], ok, { ja: w[2], src: 'fishing' }) || { c: ok ? 1 : 0 };
    const was = !!spec.perf(setId)[idx];
    if (ok && r.c >= PERFECT_C) spec.setPerf(setId, idx, 1); else if (!ok) spec.setPerf(setId, idx, 0);
    const n = spec.perfCount(setId), full = n >= s.words.length;
    let got = null;
    if (full) {
      if (spec.give(setId)) { furn.give('sp_' + setId); got = 'new'; }
      else if (spec.cracked(setId)) { spec.setCrack(setId, 0); got = 'fix'; }
    }
    return { perfNow: !was && !!spec.perf(setId)[idx], lostPerf: was && !ok, n, total: s.words.length, got };
  }
  function nextIdx(setId, recent) {
    const s = SET[setId], p = spec.perf(setId);
    let cand = s.words.map((_, i) => i).filter(i => !p[i] && !recent.includes(i));
    if (!cand.length) cand = s.words.map((_, i) => i).filter(i => !p[i]);
    if (!cand.length) cand = s.words.map((_, i) => i).filter(i => !recent.includes(i));   // ぜんぶ完璧:ふつうの復習
    return pick(cand.length ? cand : [0]);
  }

  const idiom = async (lv, label, host) => { const q = idiomQ(lv), ok = await ask(q, { label, time: T_Q, host }); learn.hit(q.w[0], ok, { ja: q.w[2], src: 'fishing' }); return ok; };
  // ---- 釣りの中の出題(app.js の play から使う) ----
  function playGates(setId, ui, aboveP = () => 0) {
    const s = SET[setId], recent = [];
    spec.markPlayed(setId);
    const prog = document.createElement('div'); prog.className = 'enprog'; ui.appendChild(prog);
    const showProg = () => { const n = spec.perfCount(setId); prog.innerHTML = `📚 ${esc(s.title)} ・ 完璧 ${n} / ${s.words.length}${spec.has(setId) ? (spec.cracked(setId) ? ' 💥' : ' 🏺') : ''}`; };
    showProg();
    const pend = [];
    const word = async (dir, label, time) => {
      const i = nextIdx(setId, recent); recent.push(i); if (recent.length > 4) recent.shift();
      const ok = await ask(wordQ(s.lv, s.words[i], dir), { label, time, host: ui.parentNode });
      const m = markSet(setId, i, ok); showProg();
      if (m.got) pend.push(m.got);   // 標本のお祝いは釣りの途中では出さない(結果画面のあとで flush)
      else if (m.perfNow) toast(`✨ 「${s.words[i][0]}」完璧! (${m.n}/${m.total})`);
      return { ok, m };
    };
    return {
      get busy() { return busy; },
      flush() { while (pend.length) celebrate(setId, pend.shift()); },
      cast: () => idiom(s.lv, '🎯 投げた! 熟語に答えると魚がよく寄る', ui.parentNode),
      bite: () => word('ej', '🎣 合わせそこねた! 正解でもういちどチャンス(まちがえると逃げる)', T_BITE),
      gap: () => GAPS[+(ctx.storage.get('enGap') || 1)] || 2,
      thrash: () => idiom(s.lv, '🌊 最後のあがき! 熟語で落ち着かせろ', ui.parentNode),
      // 取りこむ直前:ふつうの魚は熟語、レアは難しい熟語。まちがえてももう1回、それもだめなら少し小さくなって釣れる
      net: async sp => { const rare = sp.r >= 4, lq = rare ? 3 : s.lv; let ok = await idiom(lq, rare ? '🎣 取りこむ直前! レアは むずかしい熟語' : '🎣 取りこむ直前! 熟語に答えよう', ui.parentNode); if (ok) return { ok: true }; ok = await idiom(lq, '🎣 もう1回チャンス!', ui.parentNode); return ok ? { ok: true } : { ok: true, shrink: true }; },
      // 巻き取り:文の並べ替え(アミューズメントの並べ替えと同じデータ)。大物ほど長い文
      reelN: (sp, size) => sp.r >= 4 ? 5 : (sp.r >= 3 || size >= 60) ? 4 : 3,
      reel: (sp, size, cb) => { const n = sp.r >= 4 ? 5 : (sp.r >= 3 || size >= 60) ? 4 : 3;
        return sortReel(ui, { n, fishName: sp.name, icon: '🐟', volume: ctx.audio && ctx.audio.sfx, pre: +(ctx.storage.get('enPre') ?? 1), mode: ctx.storage.get('enSm') || 'ja', ...cb, onLearn: d => { try { ctx.emit('learn', { ...d, src: '釣りの巻き取り' }); } catch (e) { } } }); },
      // 待っているあいだの問題(どんどん出る)。単語が多め、ときどき熟語
      wait: async () => {
        if (s.lv < 3 && Math.random() < aboveP()) {   // 今より1つ上のレベルの問題(竿が良いほど出にくい)。正解するとメーターが多く上がる
          { const w = pick(SW[s.lv + 1]), ok = await ask(wordQ(s.lv + 1, w, Math.random() < 0.5 ? 'ej' : 'je'), { label: '⏳ ちょっと上のレベル! 単語', time: T_Q + 3, host: ui.parentNode }); return { ok, above: true }; }
        }
        return word(Math.random() < 0.5 ? 'ej' : 'je', '⏳ 気になってる! 単語に答えよう', T_Q);   // 合わせまでは単語だけ
      },
      refresh: showProg,
    };
  }

  // ---- 標本をもらった ----
  function celebrate(setId, kind) {
    const s = SET[setId], L = s.look;
    sfx.play('legend', true);
    const sh = sheet(`<div class="ph" style="justify-content:center;flex-direction:column;gap:2px"><div style="font-size:13px;font-weight:900;color:#e0a000">${kind === 'fix' ? '🔧 標本が直った!' : '🏺 セット完璧!'}</div>
      <h2 style="font-size:22px">${esc(L.name)}の標本</h2><div style="font-family:Georgia,serif;font-style:italic;color:#8d7f9e">${esc(L.en)}</div></div>
      <div class="sc" style="text-align:center"><div style="font-size:64px;line-height:1.2">${ICON[L.shape] || '🏺'}</div>
      <div style="font-size:14px;line-height:1.6">${esc(s.title)}(${esc(s.range)})の${s.words.length}語を、ぜんぶ完璧にした!</div>
      <div style="font-size:12px;color:#8d7f9e;margin-top:6px">${kind === 'fix' ? 'ひびが消えて、元どおり。' : '家の「持ち物」に入ったよ。かざってみよう。'}<br>抜き打ちテストで まちがえすぎると、ひびが入るよ。</div></div>
      <div style="padding:8px 16px 16px;text-align:center"><button class="btn" data-x>やったー</button></div>`, true);
    sh.querySelector('[data-x]').onclick = () => sh.remove();
  }

  // ---- 釣った魚を水槽へ ----
  const tankRoom = () => spec.tank().length < spec.growSlots();   // 育てる枠(最初1・買って最大4)
  const boxRoom = () => true;   // つりたての魚の待ち場所は、いくつでも(釣りまくれるように)
  const keepRoom = () => tankRoom() || boxRoom();
  const BOX_COIN = [300, 1000], BOX_GEM = 30, FULL_COIN = 1;   // 仮:図鑑の枠のねだん(2枠目・3枠目はコイン、4枠目はダイヤ)/満腹コイン
  function keepFish(sp, size) {
    const fish = { uid: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), id: sp.id, size, g: 0, day: '', n: 0, at: Date.now() };
    if (!tankRoom()) { if (!boxRoom()) return false; const b = spec.box(); b.push(fish); spec.saveBox(b); return 'box'; }   // 水槽がいっぱいなら図鑑の枠へ
    const t = spec.tank(); t.push(fish); spec.saveTank(t);
    if (!spec.hasTank()) { spec.gotTank(); if (!furn.owned('tank')) { furn.give('tank'); return 'first'; } }
    return true;
  }

  // ---- 画面:釣り堀えらび ----
  function pondScreen({ onPick, onBack }) {
    if (needTest()) { testIntro(onBack, () => pondScreen({ onPick, onBack })); return; }
    const sc = document.createElement('div'); sc.className = 'ens'; root.appendChild(sc);
    let lv = +(ctx.storage.get('enLv') || 1);
    const draw = () => {
      const sets = SETS.filter(s => s.lv === lv), own = spec.own(), got = sets.filter(s => own[s.id]).length;
      sc.innerHTML = `<div class="top"><button class="sbtn" data-a="back">← もどる</button><span style="flex:1"></span></div>
        <h2>📚 英語の釣り堀</h2><p class="nt">えらんだセットの単語だけが出るよ。魚が近づいたら単語に答えて「気になり度」をためよう。合わせ損ねた時は単語、あばれた時は熟語、巻き取りは文の並べ替え。<b>セットの単語をぜんぶ完璧</b>(続けて${PERFECT_C}回正解。ストミンで正解した分も入る)にすると、そのセットの標本がもらえる。魚はどのセットでもふつうに釣れるよ。</p>
        ${wxStrip(Object.values(FISHBY).filter(f => f.rain).map(f => f.name).join('・'))}
        <div class="tabs">${[1, 2, 3].map(l => `<button data-lv="${l}" class="${l === lv ? 'on' : ''}">${LV_NAME[l]}<br><small style="font-weight:700;font-size:10px">${LV_SUB[l]}</small></button>`).join('')}</div>
        <p class="nt" style="margin:0 0 8px">標本 ${got} / ${sets.length}</p>
        <p class="nt" style="margin:0 0 8px">巻き取りの並べ替え: ${[[1, '🔊 最初に聞く'], [0, '聞かない']].map(([k, t]) => `<button class="sbtn" data-pre="${k}" style="${(+(ctx.storage.get('enPre') ?? 1)) === k ? 'background:#f58aa8;color:#fff' : ''}">${t}</button>`).join(' ')} ${[['ja', '日本語を並べる'], ['en', '英文を並べる']].map(([k, t]) => `<button class="sbtn" data-sm="${k}" style="${(ctx.storage.get('enSm') || 'ja') === k ? 'background:#f58aa8;color:#fff' : ''}">${t}</button>`).join(' ')}</p>
        <p class="nt" style="margin:0 0 8px">問題の間隔: ${[[1, 'はやい(1秒)'], [2, 'ふつう(4秒)'], [3, 'ゆっくり(10秒)']].map(([k, t]) => `<button class="sbtn" data-gap="${k}" style="${(+(ctx.storage.get('enGap') || 1)) === k ? 'background:#f58aa8;color:#fff' : ''}">${t}</button>`).join(' ')}</p>
        <div class="grid">${sets.map(s => { const n = spec.perfCount(s.id), o = own[s.id]; return `<button class="cell ${o ? (o.crack ? 'crk' : 'got') : ''}" data-s="${s.id}"><b>セット${s.no}</b><span class="ic">${o ? (o.crack ? '💥' : ICON[s.look.shape] || '🏺') : '🎣'}</span><small>${esc(s.words[0][0])}…</small><div class="pg"><i style="width:${n / s.words.length * 100}%"></i></div><small>完璧 ${n}/${s.words.length}</small></button>`; }).join('')}</div>`;
    };
    draw();
    sc.onclick = e => {
      const a = e.target.closest('[data-a]')?.dataset.a, l = e.target.closest('[data-lv]'), c = e.target.closest('[data-s]');
      if (a) sfx.play('tap');
      if (a === 'back') { sc.remove(); onBack(); }
      else if (a === 'tank') { sc.remove(); tankScreen({ onBack: () => pondScreen({ onPick, onBack }) }); }
      else if (a === 'col') { sc.remove(); collection({ onBack: () => pondScreen({ onPick, onBack }) }); }
      else if (e.target.closest('[data-pre]')) { sfx.play('tap'); ctx.storage.set('enPre', +e.target.closest('[data-pre]').dataset.pre); draw(); }
      else if (e.target.closest('[data-sm]')) { sfx.play('tap'); ctx.storage.set('enSm', e.target.closest('[data-sm]').dataset.sm); draw(); }
      else if (e.target.closest('[data-gap]')) { sfx.play('tap'); ctx.storage.set('enGap', +e.target.closest('[data-gap]').dataset.gap); draw(); sc.scrollTop = sc.scrollTop; }
      else if (l) { sfx.play('tap'); lv = +l.dataset.lv; ctx.storage.set('enLv', lv); draw(); sc.scrollTop = 0; }
      else if (c) { sfx.play('tap'); setInfo(SET[c.dataset.s], () => { sc.remove(); onPick(c.dataset.s, SET[c.dataset.s].lv); }); }
    };
  }
  function setInfo(s, go) {
    const o = spec.own()[s.id], n = spec.perfCount(s.id), p = spec.perf(s.id);
    const sh = sheet(`<div class="ph"><h2>${esc(s.title)}</h2></div><div class="sc" style="font-size:13px;line-height:1.6">
      <div style="display:flex;gap:10px;align-items:center;background:#fff8e6;border-radius:14px;padding:8px 10px;margin-bottom:8px"><span style="font-size:36px">${o ? (o.crack ? '💥' : ICON[s.look.shape]) : '❔'}</span>
      <div><b>${o ? esc(s.look.name) + 'の標本' + (o.crack ? '(ひび)' : '') : 'ごほうび:？？？の標本'}</b><br><small>${esc(condOf(s))}</small></div></div>
      <b>完璧 ${n} / ${s.words.length}</b>
      <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:6px">${s.words.map((w, i) => `<span style="background:${p[i] ? '#d8f3e2' : '#f1ebf7'};border-radius:8px;padding:2px 7px;font-size:12px">${p[i] ? '✓ ' : ''}${esc(w[0])}</span>`).join('')}</div>
      <p style="font-size:12px;color:#8d7f9e">先にストミンの「単語練習」で同じセット(${esc(s.id)})をやっておくと、完璧が早くなるよ。</p></div>
      <div style="padding:8px 16px 16px;display:flex;gap:8px;justify-content:center"><button class="btn sub" data-n>やめる</button><button class="btn" data-g>🎣 この釣り堀で釣る</button></div>`, true);
    sh.querySelector('[data-n]').onclick = () => sh.remove();
    sh.querySelector('[data-g]').onclick = () => { sh.remove(); go(); };
  }

  // 混ぜた演出(運ではなく、できるものが決まっている)。c = {rar:0〜3, icon, name, en, line}
  //  素材が渦をまいて寄ってきて重なる → 稲妻がはしる → 閃光・衝撃波・火花 → カードがせり出す。ランクが上ほど長く・派手に
  function gacha(icons, c) {
    return new Promise(res => {
      const special=!!c.keys, dream=c.section===6;
      let stage, charged=false;
      const rar = Math.min(3, c.rar | 0);
      const G = dream?'#6affef':special?['#8cfff1','#69cdff','#dea1ff','#ffcf58'][rar]:['#aab4c0', '#4aa8ff', '#c07bff', '#ffc400'][rar], G2 = ['#e8eef5', '#bfe0ff', '#ecd4ff', '#fff2b0'][rar];
      const tG = [1.4, 1.5, 1.7, 1.9][rar], tC = [0.55, 0.8, 1.1, 1.6][rar], tB = tG + tC;   // 寄る時間 / ため時間 / 爆発の時刻
      const ov = document.createElement('div'); ov.className = 'mixfx'; ov.style.setProperty('--g', G);
      ov.innerHTML = `<canvas class="mxc"></canvas><div class="mxi">${icons.map(ic => `<span class="mxe">${ic}</span>`).join('')}</div><div class="mxt">まざる…!</div>`;
      if(special){
        ov.classList.add('transmute');
        ov.style.setProperty('--wash',dream?'#006c84':['#116067','#124779','#552681','#733856'][rar]);
        ov.insertAdjacentHTML('afterbegin','<div class="aureole"><i></i><b></b></div><span class="seal">✦　'+(dream?'幻 生':'錬 成')+'　✦</span><span class="skip">タップで早送り</span>');
        ov.querySelector('.mxt').textContent='素材を呼び寄せています';
      }
      (c.host||root).appendChild(ov);
      if(!special)sfx.play('whoosh');
      const cv = ov.querySelector('canvas'), els = [...ov.querySelectorAll('.mxe')], tx = ov.querySelector('.mxt');
      const W = ov.clientWidth || 390, H = ov.clientHeight || 700, dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = W * dpr; cv.height = H * dpr; const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cx = W / 2, cy = H * 0.44, R0 = Math.min(W, H) * 0.42, n = els.length, off = Math.random() * 6.28;
      const ease = x => x * x * (3 - 2 * x), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
      const bolts = [], parts = [], rings = [], trail = els.map(() => []);
      let t0 = performance.now(), raf = 0, burst = false, shown = false, flash = 0, shake = 0, nextBolt = 0, closed = false, lastSp = 0;
      const bolt = (x1, y1, x2, y2, life, w, col) => {   // ぎざぎざの稲妻
        const pts = [[x1, y1]], segs = 9, dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
        for (let i = 1; i < segs; i++) { const k = i / segs, j = (Math.random() - 0.5) * len * 0.16 * Math.sin(k * Math.PI); pts.push([x1 + dx * k + nx * j, y1 + dy * k + ny * j]); }
        pts.push([x2, y2]); bolts.push({ pts, life, max: life, w, col });
        if (Math.random() < 0.5) { const m = pts[3 + Math.floor(Math.random() * 3)], a = Math.atan2(dy, dx) + (Math.random() - 0.5) * 1.6, L2 = len * 0.3; bolts.push({ pts: [m, [m[0] + Math.cos(a) * L2 * 0.5 + (Math.random() - 0.5) * 12, m[1] + Math.sin(a) * L2 * 0.5], [m[0] + Math.cos(a) * L2, m[1] + Math.sin(a) * L2]], life: life * 0.8, max: life, w: w * 0.55, col }); }
      };
      const spark = (x, y, v, col, life, size = 3) => { const a = Math.random() * 6.28, s = v * (0.3 + Math.random()); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life, max: life, col, size, g: 260 }); };
      const doBurst = () => {
        if(special){ov.classList.add('fired');sfx.play('splash');}
        burst = true; flash = 1; shake = [5, 9, 15, 24][rar];
        sfx.play(rar >= 2 ? 'legend' : 'coin', rar >= 2);
        for (let i = 0; i < 1 + rar; i++) rings.push({ r: 6, v: 380 + i * 140, life: 0.9 + i * 0.12, max: 0.9 + i * 0.12, col: i % 2 ? G2 : G, delay: i * 0.1 });
        const N = 50 + rar * 60; for (let i = 0; i < N; i++) spark(cx, cy, 300 + rar * 130, Math.random() < 0.4 ? '#fff' : (Math.random() < 0.5 ? G : G2), 0.9 + Math.random() * 1.0, 2 + Math.random() * 3);
        for (let i = 0; i < 6 + rar * 6; i++) { const a = Math.random() * 6.28; bolt(cx, cy, cx + Math.cos(a) * W * (0.5 + Math.random() * 0.3), cy + Math.sin(a) * W * (0.5 + Math.random() * 0.3), 0.35, 3 + rar, G2); }
        if (rar >= 3) setTimeout(() => { if (closed) return; flash = 0.8; shake = 16; sfx.play('coin'); for (let i = 0; i < 80; i++) spark(cx, cy, 460, ['#ffd84a', '#fff', '#ff9a3a', '#ff6fb0', '#7fd7ff'][i % 5], 1.3, 3 + Math.random() * 3); rings.push({ r: 6, v: 760, life: 1.1, max: 1.1, col: '#fff', delay: 0 }); }, 380);
        els.forEach(e => { e.style.visibility = 'hidden'; }); tx.style.display = 'none';
        setTimeout(show, special?660:280);
      };
      const show = () => {
        if (shown || closed) return; shown = true;
        if(special){
          const card=document.createElement('div');card.className='reveal';
          card.innerHTML=`<div class="grade">${dream?'✦ 幻想誕生 ✦':RAR[rar]}</div>${stage?'':'<div class="fallback">'+reefIcon(c.shape,210)+'</div>'}<div class="reward"><b>${esc(c.name)}</b><small>${esc(c.en||'幻想生物')}</small><div><button data-x>戻る</button><button data-look>3Dで観察</button></div></div>`;
          ov.appendChild(card);
          card.onclick=e=>{
            if(!e.target.closest('button'))return;
            closed=true;cancelAnimationFrame(raf);stage?.release();ov.remove();res();
            if(e.target.closest('[data-look]'))c.look();
          };
          return;
        }
        const card = document.createElement('div'); card.className = 'cd';
        card.innerHTML = `<div class="rays"></div><div class="rn">${RAR[rar]}${rar >= 3 ? '!!' : rar === 2 ? '!' : ''}</div><div class="ic">${c.icon}</div><b>${esc(c.name)}</b><small>${esc(c.en)}</small><div style="margin-top:8px;font-size:12px">${esc(c.line)}</div><button class="btn" data-x>やったー</button>`;
        ov.appendChild(card);
        card.querySelector('[data-x]').onclick = e => { e.stopPropagation(); closed = true; cancelAnimationFrame(raf); ov.remove(); res(); };
      };
      ov.onclick = () => { if (!burst) t0 -= Math.max(0, (tB - (performance.now() - t0) / 1000) * 1000); };   // タップで早送り
      const seal=ov.querySelector('.aureole');
      const step = now => {
        if(closed)return;
        if(!ov.isConnected){closed=true;stage?.release();res();return;}
        raf = requestAnimationFrame(step);
        const t = (now - t0) / 1000, dt = Math.min(0.05, (now - lastSp) / 1000 || 0.016); lastSp = now;
        g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
        // 画面のゆれ
        shake = Math.max(0, shake - dt * (rar >= 3 ? 14 : 22)); const sx = (Math.random() - 0.5) * shake * 2, sy = (Math.random() - 0.5) * shake * 2; g.translate(sx, sy); ov.style.setProperty('--sx', sx + 'px'); ov.style.setProperty('--sy', sy + 'px');
        // ためている間の背景の光
        const charge = clamp((t - tG) / tC), pull = clamp(t / tG);
        if(special && !burst){
          if(rar===3 && charge>.7) {
            g.fillStyle='rgba(0,2,16,'+(.97*clamp((charge-.7)*6))+')';
            g.fillRect(-20,-20,W+40,H+40);
          }
          if(!charged&&t>=tG*.78){charged=true;sfx.play('hook');}
          seal.style.transform='translate(-50%,-50%) scale('+(1-.63*charge*charge)+')';
          const ring=R0*(.94-.8*charge);
          g.save();g.translate(cx,cy);g.globalCompositeOperation='lighter';
          for(let j=0;j<(dream?5:rar+2);j++){
            g.rotate(1.91+t*.16);g.lineWidth=1.5+charge*2;g.strokeStyle=j%2?G:G2;
            g.globalAlpha=.5;g.beginPath();g.ellipse(0,0,ring,ring*(.22+.086*j),0,0,6.29);g.stroke();
          }
          g.restore();
        }
        if (!burst) { const rg = g.createRadialGradient(cx, cy, 0, cx, cy, 40 + 260 * (pull * 0.4 + charge)); rg.addColorStop(0, G + 'cc'); rg.addColorStop(1, G + '00'); g.fillStyle = rg; g.fillRect(-20, -20, W + 40, H + 40); }
        // 素材:渦をまいて寄る → 重なる → ふるえる
        els.forEach((e, i) => {
          if (burst) return;
          const ph = off + i * 6.28 / n, k = special?ease(clamp((pull-.18)/.82)):ease(pull), rad = R0 * (special ? .83 : 1) * (1 - k), ang = ph + (special?t*.9+k*(5+rar):k*(9+rar*2)) + Math.sin(t * 3 + i) * 0.1;
          let x = cx + Math.cos(ang) * rad, y = cy + Math.sin(ang) * rad * 0.8;
          if (t > tG) { const j = 2 + charge * (5 + rar * 3); x += (Math.random() - 0.5) * j; y += (Math.random() - 0.5) * j; }
          const sc = (1 - 0.25 * k) * (1 + (t > tG ? charge * 0.35 : 0)), rot = (1 - k) * (i % 2 ? 1 : -1) * 0.8;
          if(stage)stage.move(i,x,y,sc*(1+.18*Math.sin(ang)),Math.sin(ang),rot);
          else e.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${rot}rad) scale(${sc})`; e.style.filter = `drop-shadow(0 0 ${6 + charge * 20}px ${G})`;
          const tr = trail[i]; tr.push([x, y]); if (tr.length > 14) tr.shift();
          g.lineCap = 'round'; for (let q = 1; q < tr.length; q++) { g.strokeStyle = G; g.globalAlpha = q / tr.length * 0.55; g.lineWidth = 2 + q * 0.5 + rar; g.beginPath(); g.moveTo(tr[q - 1][0], tr[q - 1][1]); g.lineTo(tr[q][0], tr[q][1]); g.stroke(); } g.globalAlpha = 1;
          if (Math.random() < 0.3 + rar * 0.1) spark(x, y, 40, G2, 0.5, 2);
        });
        // 渦の軌跡の先端どうしを結び、外側から泡の膜を閉じる
        if(special && !burst && pull>.16){
          g.save();
          g.globalAlpha=clamp((pull-.16)*5)*clamp((.86-pull)*4);
          g.beginPath();
          for(const tr of trail){
            const tip=tr[tr.length-1];
            g.lineTo(tip[0],tip[1]);
          }
          if(n>2)g.closePath();
          g.strokeStyle=G+'66';g.lineWidth=6;g.stroke();
          g.strokeStyle='#fff';g.lineWidth=1.4;g.stroke();
          if(pull>.5){
            const r=R0*(.76-.32*ease(clamp((pull-.5)*2))+.19*charge);
            g.globalAlpha=clamp((pull-.5)*4);
            const film=g.createRadialGradient(cx,cy,0,cx,cy,r);
            film.addColorStop(0,G+'00');film.addColorStop(.72,G+'0a');
            film.addColorStop(.95,G+'66');film.addColorStop(1,'#ecffffda');
            g.beginPath();g.arc(cx,cy,r,0,6.29);g.fillStyle=film;g.fill();
            g.lineWidth=3;g.beginPath();g.arc(cx,cy,r*.9,3.64,4.25);g.stroke();
            g.lineWidth=1;g.beginPath();g.arc(cx,cy,r*.94,.45,1.6);g.stroke();
          }
          g.restore();
        }
        // ため:稲妻が走る
        if (!burst && t > tG * 0.75 && !(special && rar===3 && charge>.7)) {
          const rate = [0.14, 0.09, 0.055, 0.035][rar] * (1.1 - charge * 0.6);
          if (t > nextBolt) {
            nextBolt = t + rate * (0.6 + Math.random() * 0.8);
            const a = Math.random() * 6.28, d = Math.min(W, H) * (0.4 + Math.random() * 0.25);
            bolt(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.9, cx + (Math.random() - 0.5) * 20, cy + (Math.random() - 0.5) * 20, 0.16 + Math.random() * 0.1, 2 + rar + charge * 2, G2);
            if (rar >= 3 && Math.random() < 0.35) bolt(cx + (Math.random() - 0.5) * W * 0.5, -10, cx, cy, 0.22, 7, '#fff7c0');   // 天からの雷(SSR)
            if (rar >= 1 && Math.random() < 0.5 && n > 1) { const i = Math.floor(Math.random() * n), j = (i + 1) % n, a1 = trail[i][trail[i].length - 1], b1 = trail[j][trail[j].length - 1]; if (a1 && b1) bolt(a1[0], a1[1], b1[0], b1[1], 0.14, 2 + rar, G2); }
          }
          if (t > tG && Math.random() < 0.7) spark(cx + (Math.random() - 0.5) * 200, cy + (Math.random() - 0.5) * 200, -80, G2, 0.5, 2);   // 中心へ吸い込まれる火花
          const ch2 = clamp((t - tG) / tC); if (ch2 > 0.02) { const orb = 12 + ch2 * (28 + rar * 18) + Math.sin(t * 40) * 3; const og = g.createRadialGradient(cx, cy, 0, cx, cy, orb); og.addColorStop(0, '#fff'); og.addColorStop(0.5, G2); og.addColorStop(1, G + '00'); g.fillStyle = og; g.beginPath(); g.arc(cx, cy, orb * 1.6, 0, 7); g.fill(); }
          tx.textContent = special?(t<tG?(dream?'二つの命が共鳴する':'素材が共鳴する'):dream?'目覚めの瞬間':'光がひとつに') : t < tG ? 'まざる…!' : ['', 'ビリビリ…!', 'バリバリ…!!', 'ゴゴゴゴ…!!!'][rar] || 'ビリビリ…!';
        }
        if (!burst && t >= tB) doBurst();
        if(special){
          stage?.render(t,t-tB);
          if(burst)seal.style.transform='translate(-50%,-50%)';
          if(rar===3 && t>tB-.18 && t<tB+.78){
            const u=clamp((t-tB+.18)/.96);
            g.save();g.globalCompositeOperation='lighter';g.globalAlpha=Math.sin(u*Math.PI);
            const beam=g.createLinearGradient(cx-64,0,cx+64,0);
            beam.addColorStop(0,G+'00');beam.addColorStop(.5,'#fff');beam.addColorStop(1,G+'00');
            g.fillStyle=beam;g.fillRect(cx-64,0,128,H);g.restore();
          }
        }
        // 描画:稲妻・衝撃波・火花(加算合成)
        g.globalCompositeOperation = 'lighter';
        for (let i = bolts.length - 1; i >= 0; i--) { const b = bolts[i]; b.life -= dt; if (b.life <= 0) { bolts.splice(i, 1); continue; } const a = clamp(b.life / b.max * 1.6);
          g.lineJoin = 'round'; g.lineCap = 'round'; g.shadowColor = b.col; g.shadowBlur = special ? 9 : 14 + b.w * 3; g.strokeStyle = b.col; g.globalAlpha = a * 0.9; g.lineWidth = b.w * (special ? .94:1.8); g.beginPath(); b.pts.forEach((p, q) => q ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
          g.shadowBlur = 0; g.strokeStyle = '#fff'; g.globalAlpha = a; g.lineWidth = Math.max(1, b.w * 0.6); g.stroke(); }
        g.globalAlpha = 1; g.shadowBlur = 0;
        for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; if (r.delay > 0) { r.delay -= dt; continue; } r.life -= dt; if (r.life <= 0) { rings.splice(i, 1); continue; } r.r += r.v * dt; const a = clamp(r.life / r.max); g.strokeStyle = r.col; g.globalAlpha = a; g.lineWidth = 3 + 14 * a; g.beginPath(); g.arc(cx, cy, r.r, 0, 6.3); g.stroke(); }
        g.globalAlpha = 1;
        for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt * (p.vx < 0 && !burst ? 0 : 1); p.vx *= 0.985; g.globalAlpha = clamp(p.life / p.max); g.fillStyle = p.col; g.beginPath(); g.arc(p.x, p.y, p.size * (0.5 + p.life / p.max * 0.5), 0, 6.3); g.fill(); }
        g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
        if(special && burst && t-tB<1.15){
          const k=(t-tB)/1.15;
          g.save();g.translate(cx,cy);g.strokeStyle='#c9ffff';g.globalAlpha=1-k;
          for(let i=0;i<19;i++){
            g.rotate(2.4);
            const d=R0*(.48+(1-(1-k)**3)*(.45+i%5*.19)),r=2+i%6;
            g.lineWidth=1;g.beginPath();g.arc(d,0,r,0,6.29);g.stroke();
            g.lineWidth=2;g.beginPath();g.arc(d,0,r*.66,3.5,4.5);g.stroke();
          }
          g.restore();
        }
        if (flash > 0) { g.fillStyle = `rgba(255,255,255,${clamp(flash)*(special ? .65 : 1)})`; g.fillRect(-30, -30, W + 60, H + 60); flash = Math.max(0, flash - dt * 2.6); }
      };
      if(!special)raf=requestAnimationFrame(step);
      else {
        const begin=layer=>{
          if(!ov.isConnected){layer?.release();return;}
          stage=layer;
          if(stage)ov.querySelector('.mxi').style.visibility='hidden';
          t0=performance.now();lastSp=t0;sfx.play('whoosh');raf=requestAnimationFrame(step);
        };
        if(c.stage)c.stage.fusion(ov,c.keys,c.shape,W,H).then(begin,()=>begin());
        else begin();
      }
    });
  }

  // ================= 🐠 アクアリウム(水槽・魚・飾り・合成・図鑑を1つの画面に) =================
  //   釣り堀・家・アミューズメントセンター、どこから開いてもこの画面。
  //   上=水槽(いつでも指で飾りを動かせる。下へ引っぱって離すと、しまう。魚をタップ=えさ・ひかえへ)
  //   下=タブ:🐟魚 / 🪸飾り / 🧪合成 / 📖図鑑
  function aquarium({ tab: tab0, onBack, coach }) {
    vch.bindGems && vch.bindGems(ctx.gems);
    const sc = document.createElement('div'); sc.className = 'ens aq'; root.appendChild(sc);
    // ---- 物語の案内(coach): えさを作る → えさをあげる → 合成、をやりながら教える。おわったら話にもどる ----
    let cStep = 0, cLast = -1, cFed = false, cMixed = false, cEl = null, cBye = false;
    const stockN = () => { const st = spec.foodStock(); let n = 0; for (const k in st) for (const v of [].concat(st[k])) n += +v || 0; return n; };
    function coachUpd() {
      if (!coach) return;
      if (cStep === 0 && stockN() > 0) cStep = 1;
      if (cStep <= 1 && cFed) cStep = 2;
      if (cStep <= 2 && cMixed) cStep = 3;
      if (cStep !== cLast) { const was = cLast; cLast = cStep; if (cStep === 1) { open = false; closePop(); drawHead(); } else if (cStep === 0 && was < 0) { open = true; tab = 'fish'; drawHead(); drawBody(); } }
      const T = ['① まずは「🍤 えさを作る」。英語に答えると、えさができるよ。', '② 魚をタップして「えさ」をあげよう。毎日少しずつで、育っていくよ。', '③ 上の「🧪 合成」→「🐟 魚を強くする」で、潮見さんがくれた 育ちきったフナを3匹えらんで、合成してみよう。(育ちきっていない魚は、合成できないよ)', 'できた！ もうすぐ、物語にもどるよ。'][cStep];
      if (!cEl) { cEl = document.createElement('div'); cEl.style.cssText = 'position:sticky;top:0;z-index:30;margin:0 0 8px;background:#141a36;color:#fff;border:3px solid #ffd166;border-radius:12px;padding:8px 12px;font:700 14px/1.55 inherit'; sc.prepend(cEl); }
      cEl.textContent = T;
      if (cStep === 3 && !cBye) { cBye = true; setTimeout(() => { try { ctx.close(); } catch (e) { } }, 3500); }
    }
    if (coach) setTimeout(coachUpd, 60);
    let tab = tab0 || ctx.storage.get('aqTab') || 'fish';
    let open = !!coach;   // タブの中身を広げているか(閉じている間は、水槽を大きく見せる)
    const layout = () => { sc.classList.toggle('aqop', open); sc.classList.toggle('aqdk', open && tab === 'deco'); };
    let dexT = ctx.storage.get('aqDex') || 'f';
    let lockMode = false, mixMode = coach ? 'f' : 'd', pick3 = [];
    let raf = 0, swim = [], PL = [], DM = {}, selUid = null, pop = null;
    const Z = { z: 1, x: 0, y: 0 };
    const fx = { pel: [], coin: [], bub: [] };
    const today = dayKey();
    sc.innerHTML = `<div class="aqh"><button class="sbtn" data-a="back">← もどる</button><button class="aqtt" data-wide>鑑賞</button><span class="aqw"></span></div>
      <div class="aqtabs">${[['fish', '🐟 魚'], ['deco', '🪸 飾り'], ['mix', '🧪 合成'], ['dex', '📖 図鑑']].map(([k, n]) => `<button data-tab="${k}">${n}</button>`).join('')}<div class="aqdrop">↩ ここで離すと しまう</div></div>
      <button class="reef-return" data-wide>メニュー</button><div class="aqt"><canvas></canvas><div class="aqrk"></div><div class="aqhint">タップで観察　・　2本指でズーム</div></div>
      <div class="aqb"></div>`;
    const tankEl = sc.querySelector('.aqt'), cv = tankEl.querySelector('canvas'), body = sc.querySelector('.aqb'), dropEl = sc.querySelector('.aqdrop');
    let reef;
    const observe = (key,name,rank=0) => reef?.inspect(sc,key,name,rank);
    const fname = f => { const sp = FISHBY[f.id] || blueprints.find(b=>b.shape===f.id); return RANK_PRE[f.rk || 0] + (sp ? sp.name : f.id); };
    const fsize = f => Math.round(f.size * (1 + 0.5 * Math.min(1, f.g / growNeed(f))) * RANK_MUL[f.rk || 0]);
    const newUid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    const kindsOf = () => { const kinds = {}; spec.decor().forEach(d => { const k = d.lv + ':' + d.rar; (kinds[k] = kinds[k] || []).push(d); }); return kinds; };
    const sortK = ks => ks.sort((a, b) => { const [l1, r1] = a.split(':'), [l2, r2] = b.split(':'); return (+r2 - +r1) || (+l2 - +l1); });

    // ---------- 上のバー(えさ・金券・ダイヤ)と水槽ランク ----------
    function drawHead() {
      sc.querySelector('.aqw').innerHTML = `<span class="aqc">🍤 ${spec.food()}</span><span class="aqc">🎫 ${vch.total()}</span><span class="aqc">💎 ${vch.dia()}</span>`;
      const pts = spec.pts(), rk = spec.rank(), nx = TANK_RANKS[rk + 1];
      sc.querySelector('.aqhint').textContent=open && tab==='deco' ? 'ドラッグで移動　・　2本指で拡縮　・　上に戻して収納' : 'タップで観察　・　2本指でズーム';
      sc.querySelector('.aqrk').innerHTML = `🏆 ${esc(TANK_RANKS[rk][1])}<small> ${pts}pt${nx ? ` ・あと${nx[0] - pts}` : ''}</small> ・ 🐟 ${spec.tank().length}/${spec.growSlots()}`;
      sc.querySelectorAll('.aqtabs [data-tab]').forEach(b => b.classList.toggle('on', open && b.dataset.tab === tab)); layout();
    }

    // ---------- 水槽(canvas) ----------
    let W = 0, H = 0, dpr = 1;
    function sizeTank() { W = cv.clientWidth || 320; H = cv.clientHeight || 220; dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); reef?.size(W,H); }
    // 魚の大きさは水槽の広さに比例させる(幅390×高さ280の水槽を基準)。機種で水槽の広さが違っても、水槽に対する魚の割合を同じにする
    const fishScale = () => Math.max(0.6, Math.min(1.8, Math.min(W / 390, H / 280)));
    function rebuildSwim() {
      const t = spec.tank(), old = swim, FS = fishScale();
      swim = t.map((f, i) => { const sp = FISHBY[f.id], k = 0.72 + 0.28 * Math.min(1, f.g / growNeed(f)), w = Math.round(Math.min(150, (40 + Math.sqrt(f.size) * 9) * (1 + 0.25 * (f.rk || 0))) * k * (f.id === 'ryugu' ? 1.24 : .83) * FS); return { uid: f.uid, id:f.id, rk:f.rk||0, w, h: Math.round(w * 0.6), x: Math.random() * Math.max(10, W - w), y: (H-w*.64) * [.36,.148,.582,.241][i%4], vx: (Math.random() < 0.5 ? -1 : 1) * (14 + Math.random() * 18), ph: Math.random() * 6 }; });
      // とうろくして「てんじ」にした魚も、水槽で泳ぐ(えさは食べない)
      spec.show().forEach((k, j) => {
        const [id, r] = k.split(':'), rk = +r, dream = spec.dreams().includes(id);
        const sp = dream ? {size:[40,66]} : FISHBY[id]; if (!sp || (!dream && !spec.coll()[k])) return;
        const size = sp.size ? (sp.size[0] + sp.size[1]) / 2 : 10, w = Math.round(Math.min(150, (40 + Math.sqrt(size) * 9) * (1 + 0.25 * rk)) * (id === 'ryugu' ? 1.24 : .77) * FS);
        swim.push({ uid: 'show:' + k, id, rk, w, h: Math.round(w * 0.6), x: Math.random() * Math.max(10, W - w), y: (H-w*.64) * [.48,.66,.074,.313,.53,.195][j%6], vx: (Math.random() < 0.5 ? -1 : 1) * (12 + Math.random() * 14), ph: Math.random() * 6 });
      });
      swim.forEach(s => { const o = old.find(q => q.uid === s.uid); if (o) { s.x = Math.max(4, Math.min(W - s.w - 4, o.x)); s.y = o.y; s.vx = o.vx > 0 ? Math.abs(s.vx) : -Math.abs(s.vx); s.ph = o.ph; s.munch = o.munch || 0; } });
    }
    function refreshDecor() { PL = spec.placed(); DM = Object.fromEntries(spec.decor().map(d => [d.uid, d])); }
    // 画面の点 → 水槽の中の点(拡大・ずらしを戻す)
    const toTank = e => { const r = cv.getBoundingClientRect(), sx = e.clientX - r.left, sy = e.clientY - r.top; return { sx, sy, x: (sx - Z.x) / Z.z, y: (sy - Z.y) / Z.z, below: e.clientY > r.bottom + 2 }; };
    // 飾りの大きさ(sc)と前後(lz)。大きさは0.5〜4倍。前後は lz が大きいほど手前(なければ、下にあるものを手前に)
    const scOf = q => q.sc || 1, SC_MIN = 0.5, SC_MAX = 4;
    const keyOf = q => (q.lz != null ? q.lz : q.y);
    const scCap = () => Math.max(SC_MIN, Math.min(SC_MAX, W * 0.92 / 48, H * 0.8 / 46));
    const boxOf = q => { const s = scOf(q), x = q.x * W, y = q.y * H; return { l: x - 24 * s, r: x + 24 * s, t: y - 38 * s, b: y + 8 * s }; };
    const overlapD = (a, b) => { const A = boxOf(a), B = boxOf(b); return A.l < B.r && B.l < A.r && A.t < B.b && B.t < A.b; };
    const ordDecor = () => PL.slice().sort((a, b) => keyOf(a) - keyOf(b) || a.y - b.y);
    function layerInfoD(q) { const ord = ordDecor(), i0 = ord.indexOf(q), L = ord.filter(o => o !== q && overlapD(q, o)); return { ord, i0, L, up: L.some(o => ord.indexOf(o) > i0), down: L.some(o => ord.indexOf(o) < i0) }; }
    function moveLayerD(q, how) {
      const { ord, i0, L } = layerInfoD(q), idx = o => ord.indexOf(o);
      const above = L.filter(o => idx(o) > i0), below = L.filter(o => idx(o) < i0);
      let ref = null, after = true;
      if (how === 'up') ref = above[0]; else if (how === 'top') ref = above[above.length - 1]; else if (how === 'down') { ref = below[below.length - 1]; after = false; } else if (how === 'bot') { ref = below[0]; after = false; }
      if (!ref) return false;
      const n = ord.filter(o => o !== q); const j = n.indexOf(ref); n.splice(after ? j + 1 : j, 0, q);
      spec.placeLayers(n.map((o, i) => [o.uid, i])); refreshDecor(); return true;
    }
    const hitDecor = (x, y) => { let hit = null, best = 1e9; PL.forEach(q => { const s = scOf(q), dx = x - q.x * W, dy = y - (q.y * H - 14 * s), d = Math.hypot(dx, dy); if (d < 30 * s && d < best) { best = d; hit = q; } }); return hit; };
    const hitFish = (x,y) => swim.slice().reverse().find(s => x>s.x-6 && x<s.x+s.w+6 && Math.abs(y-((s.renderY??s.y)+s.h*.5)) < Math.max(19,s.w*.46));
    const clampZ = () => { Z.z = Math.max(1, Math.min(3, Z.z)); Z.x = Math.max(W * (1 - Z.z), Math.min(0, Z.x)); Z.y = Math.max(H * (1 - Z.z), Math.min(0, Z.y)); };
    { // 指の操作。水槽の中はスクロールしない(touch-action:none)。下のリストだけスクロールする
      const P = new Map(); let drag = null, pinch = null, lastTap = 0;
      cv.addEventListener('pointerdown', e => {
        e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) { }
        const p = toTank(e); P.set(e.pointerId, p);
        if (P.size === 2) { drag = null; dropEl.classList.remove('on', 'hot'); const [a, b] = [...P.values()], sq = selUid && PL.find(r => r.uid === selUid);
          if (sq) { pinch = { item: sq, sc0: scOf(sq), d: Math.hypot(a.sx - b.sx, a.sy - b.sy) || 1, changed: false }; closePop(); return; } /* かざりをえらび中:2本指はその飾りの大きさ */ pinch = { d: Math.hypot(a.sx - b.sx, a.sy - b.sy) || 1, z: Z.z, cx: ((a.sx + b.sx) / 2 - Z.x) / Z.z, cy: ((a.sy + b.sy) / 2 - Z.y) / Z.z }; return; }
        closePop();
        const q = ((open && tab==='deco') || !hitFish(p.x,p.y)) ? hitDecor(p.x,p.y) : null;
        if (q) { drag = { kind: 'd', q, ox: q.x - p.x / W, oy: q.y - p.y / H, sx: p.sx, sy: p.sy, moved: false, id: e.pointerId }; selUid = q.uid; return; }
        const s = hitFish(p.x, p.y);
        drag = { kind: s ? 'f' : 'pan', s, sx: p.sx, sy: p.sy, lx: p.sx, ly: p.sy, moved: false, id: e.pointerId };
      });
      cv.addEventListener('pointermove', e => {
        if (!P.has(e.pointerId)) return; const p = toTank(e); P.set(e.pointerId, p);
        if (pinch && pinch.item && P.size === 2) {
          const [a, b] = [...P.values()], q = pinch.item, d = Math.hypot(a.sx - b.sx, a.sy - b.sy) || 1, cap = scCap(), want = Math.max(SC_MIN, Math.min(SC_MAX, pinch.sc0 * d / pinch.d)), sc = Math.min(want, cap);
          q.sc = Math.round(sc * 100) / 100; pinch.changed = true;
          q.x = Math.max(24 * sc / W + 0.01, Math.min(1 - 24 * sc / W - 0.01, q.x)); q.y = Math.max(38 * sc / H + 0.01, Math.min(1 - 8 * sc / H - 0.01, q.y));
          if (want > cap + 0.01) { if (!pinch.warned) { pinch.warned = true; toast('⚠ これ以上大きくすると、水槽に入らないよ'); } } else pinch.warned = false;
          return;
        }
        if (pinch && P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a.sx - b.sx, a.sy - b.sy) || 1, mx = (a.sx + b.sx) / 2, my = (a.sy + b.sy) / 2; Z.z = pinch.z * d / pinch.d; Z.x = mx - pinch.cx * Z.z; Z.y = my - pinch.cy * Z.z; clampZ(); return; }
        if (!drag || drag.id !== e.pointerId) return;
        if (drag.kind === 'd' && drag.q.lk) return;   // ロック中の飾りは動かない
        if (!drag.moved && Math.hypot(p.sx - drag.sx, p.sy - drag.sy) > 6) { drag.moved = true; if (drag.kind === 'd') dropEl.classList.add('on'); }
        if (!drag.moved) return;
        if (drag.kind === 'd') { drag.q.x = Math.max(0.04, Math.min(0.96, p.x / W + drag.ox)); drag.q.y = Math.max(0.18, Math.min(0.98, p.y / H + drag.oy)); drag.out = p.below; dropEl.classList.toggle('hot', !!p.below); }
        else if (drag.kind === 'pan' && Z.z > 1.01) { Z.x += p.sx - drag.lx; Z.y += p.sy - drag.ly; clampZ(); }
        drag.lx = p.sx; drag.ly = p.sy;
      });
      const up = e => {
        if (!P.has(e.pointerId)) return; P.delete(e.pointerId);
        if (pinch) { if (P.size < 2) { const pc = pinch; pinch = null; if (pc.item && pc.changed) { spec.placeSet(pc.item.uid, { sc: pc.item.sc, x: pc.item.x, y: pc.item.y }); refreshDecor(); } } return; }
        const d = drag; if (!d || d.id !== e.pointerId) return; drag = null; dropEl.classList.remove('on', 'hot');
        if (d.kind === 'd') {
          if (d.moved && d.out) { spec.placeRemove(d.q.uid); selUid = null; sfx.play('tap'); toast('↩ しまった'); refreshDecor(); drawHead(); if (tab === 'deco') drawBody(); return; }
          if (d.moved) { spec.placeMove(d.q.uid, d.q.x, d.q.y); refreshDecor(); return; }
          openDecorPop(d.q); return;
        }
        if (!d.moved && d.kind === 'f' && d.s) { openFishPop(d.s.uid); return; }
        if (!d.moved) { const n = Date.now(); if (n - lastTap < 320 && Z.z > 1) { Z.z = 1; Z.x = Z.y = 0; } lastTap = n; selUid = null; }
      };
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      cv.addEventListener('wheel', e => { e.preventDefault(); const p = toTank(e), z0 = Z.z; Z.z = z0 * (e.deltaY < 0 ? 1.15 : 1 / 1.15); Z.x = p.sx - p.x * Z.z; Z.y = p.sy - p.y * Z.z; clampZ(); }, { passive: false });
    }
    // 小さなメニュー(水槽の上に出る)
    function closePop() { if (pop) { pop.remove(); pop = null; } }
    function popAt(x, y, html) {
      closePop(); pop = document.createElement('div'); pop.className = 'aqpop'; pop.innerHTML = html; tankEl.appendChild(pop);
      const sx = x * Z.z + Z.x, sy = y * Z.z + Z.y, pw = pop.offsetWidth || 180, ph = pop.offsetHeight || 80;
      pop.style.left = Math.max(6, Math.min(W - pw - 6, sx - pw / 2)) + 'px'; pop.style.top = Math.max(6, Math.min(H - ph - 6, sy - ph - 16)) + 'px';
      pop.onclick = e => { e.stopPropagation(); const b = e.target.closest('[data-pa]'); if (!b) return; act(b.dataset.pa, b.dataset.v); };
    }
    function openDecorPop(q) {
      const d = DM[q.uid]; if (!d) return; const k = decorOf(d); sfx.play('tap');
      const lay = layerInfoD(q), lb = (op, t, on) => `<button class="sbtn" data-pa="dlay" data-v="${q.uid}:${op}" ${on ? '' : 'disabled'}>${t}</button>`;
      const lk = `<button class="sbtn ${q.lk ? 'pri' : ''}" data-pa="dlock" data-v="${q.uid}">${q.lk ? '🔓 位置ロックをはずす' : '🔒 位置をロック'}</button>`;
      popAt(q.x * W, q.y * H - 30, `<b>${esc(k.name)}</b> <span class="rr rr${d.rar}">${RAR[d.rar]}</span><div class="aqpb"><button class="sbtn" data-observe="${k.shape}" data-label="${esc(k.name)}">観察</button><button class="sbtn" data-pa="dtake" data-v="${q.uid}">↩ しまう</button><button class="sbtn" data-pa="dup" data-v="${d.lv}:${d.rar}">➕ ふやす</button>${lk}${scOf(q) !== 1 ? `<button class="sbtn" data-pa="dsc1" data-v="${q.uid}">もとの大きさ</button>` : ''}</div>${lay.L.length ? `<div class="aqpb">${lb('top', 'いちばん前', lay.up)}${lb('up', '▲1つ前へ', lay.up)}${lb('down', '▼1つ後ろへ', lay.down)}${lb('bot', 'いちばん後ろ', lay.down)}</div>` : ''}<small>2本指で大きさ(${Math.round(scOf(q) * 100)}%)</small>`);
    }
    function openFishPop(uid) {
      if (String(uid).startsWith('show:')) { const [, id, rk] = uid.split(':'); sfx.play('tap'); observe(id,fname({id,rk:+rk}),+rk); return; }
      const f = spec.tank().find(x => x.uid === uid), s = swim.find(x => x.uid === uid); if (!f || !s) return; sfx.play('tap');
      const n = f.day === today ? f.n : 0, full = f.g >= growNeed(f), food = !!pickFood(f, spec.foodStock(), feedT);
      popAt(s.x + s.w / 2, s.y, `<button class="sbtn" data-observe="${s.id}" data-rank="${s.rk}" data-label="${esc(fname(f))}">観察</button> <b>${esc(fname(f))}</b> <small>${fsize(f)}cm</small><div class="gb"><i style="width:${Math.min(1, f.g / growNeed(f)) * 100}%"></i></div><small>${full ? '🎉 育ちきった' : `そだち ${f.g}/${growNeed(f)} ・ きょう ${n}/${FEED_PER_DAY}`}</small>
        <div class="aqpb">${full ? `<button class="sbtn pri" data-pa="reg" data-v="${uid}" ${f.lock ? 'disabled' : ''}>📖 とうろく</button>` : `<button class="sbtn pri" data-pa="feed" data-v="${uid}" ${food && n < FEED_PER_DAY ? '' : 'disabled'}>🍤 あげる${food ? '' : '(えさ0)'}</button>`}<button class="sbtn" data-pa="tobox" data-v="${uid}" ${f.lock ? 'disabled' : ''}>📦 まちへ</button><button class="sbtn" data-pa="flk" data-v="${uid}">${f.lock ? '🔓' : '🔒'}</button><button class="sbtn" data-pa="info" data-v="${f.id}:${f.rk || 0}">ℹ︎</button></div>`);
    }
    function startLoop() {
      if(!sc.isConnected)return;
      try { reef = openReef(tankEl,cv); }
      catch(error){console.warn('水槽3D',error);tankEl.style.background='url('+reefBase+'water.webp) center / 100% 100%';}
      cancelAnimationFrame(raf); sizeTank(); rebuildSwim(); refreshDecor();
      if (reef && !coach && !sc.classList.contains('reef-wide')) { sc.classList.add('reef-wide'); drawHead(); reef.orbit(true, PL, DM, refreshDecor); }   // 開いたら、まず360度の鑑賞から(物語の案内中はメニューのまま)
      const g = cv.getContext('2d'), bub = Array.from({ length: 10 }, () => ({ x: Math.random() * W, y: Math.random() * H, s: 1 + Math.random() * 3 }));
      let last = performance.now();
      const step = ts => {
        if (!sc.isConnected) { reef?.dispose(); return; }
        raf = requestAnimationFrame(step);
        if (document.hidden) return;   // 毎コマ進める(32ミリ秒おきに間引くと、魚が1秒30コマの段々になる)
        const dt = Math.min(0.05, (ts - last) / 1000); last = ts;
        if (reef?.mixing) return;
        if (reef?.inspecting) { reef.paint(ts); return; }
        if (open && tab !== 'deco') return;
        if (cv.clientWidth && (Math.abs(cv.clientWidth - W) > 2 || Math.abs(cv.clientHeight - H) > 2)) { sizeTank(); Z.z=1; Z.x=Z.y=0; swim=[]; rebuildSwim(); }
        g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
        g.setTransform(dpr * Z.z, 0, 0, dpr * Z.z, dpr * Z.x, dpr * Z.y);
        const ordered=ordDecor();
        ordered.forEach(q=>{
          const x=q.x*W,y=q.y*H,s=scOf(q);
          if(!reef) { g.font=34*s+'px serif';g.textAlign='center';g.fillText(decorOf(DM[q.uid]).icon,x,y); }
          if (q.uid === selUid) { g.save(); g.strokeStyle = '#f58aa8'; g.lineWidth = 2.5; g.setLineDash([5, 4]); g.strokeRect(x - 24 * s, y - 38 * s, 48 * s, 46 * s); g.restore(); }
          if (q.lk) { g.save(); g.font = '14px serif'; g.fillText('🔒', x + 18 * s, y - 30 * s); g.restore(); } });
        g.font = '34px serif';
        g.textAlign = 'start';
        swim.forEach(s => {
          const mine = fx.pel.filter(p => p.uid === s.uid && p.y > -4); let eating = false;
          if (mine.length) { const dir = s.vx < 0 ? -1 : 1, mx = s.x + (dir > 0 ? s.w * 0.9 : s.w * 0.1), my = s.y + s.h * 0.5; const p = mine.reduce((a, b) => Math.hypot(a.x - mx, a.y - my) < Math.hypot(b.x - mx, b.y - my) ? a : b); const tw = Math.sign(p.x - mx) || dir; s.vx = tw * Math.max(Math.abs(s.vx), 40); s.y += Math.max(-60, Math.min(60, p.y - my)) * dt * 1.6; s.y = Math.max(10, Math.min(H - s.h - 10, s.y)); eating = true; }
          if (!eating && Math.abs(s.vx) > 34) s.vx *= 0.97;
          s.x += s.vx * dt * (eating ? 1.4 : 1); s.ph += dt * 2; if (s.x < 4 || s.x > W - s.w - 4) { s.vx *= -1; s.x = Math.max(4, Math.min(W - s.w - 4, s.x)); }
          if (s.munch > 0) s.munch -= dt;
          const y = s.y + Math.sin(s.ph) * (eating ? 2 : 8);
          const mk = s.munch > 0 ? Math.sin(s.munch * 30) : 0;
          s.renderY=y; s.sx=1+.09*mk; s.sy=1-.14*mk;
          if(!reef) {
            if(!FISHBY[s.id])return;
            s.img ||= artCanvas(FISHBY[s.id],s.w*3,Math.round(s.w*1.8),{rk:s.rk});
            g.drawImage(s.img,s.x,y,s.w,s.h);
          }
          s.mouth = [s.vx < 0 ? s.x + s.w * 0.08 : s.x + s.w * 0.92, y + s.h * 0.5];
        });
        reef?.paint(ts,Z,swim,ordered,q=>decorOf(DM[q.uid]).shape,PL);
        bub.forEach(b=>{
          b.y-=(12+b.s*6)*dt;
          if(b.y < -5) { b.y=H*.95; b.x=Math.random()*W; }
          g.beginPath(); g.arc(b.x,b.y,b.s,0,6.3); g.lineWidth=.8; g.strokeStyle='#bcffffa8';g.stroke();
          g.beginPath();g.arc(b.x-b.s*.32,b.y-b.s*.45,b.s*.29,0,6.3);g.fillStyle='#efffff';g.fill();
        });
        if(reef?.orbiting) return;
        fx.pel.forEach(p => {
          p.t += dt; p.y += p.vy * dt; p.x += Math.sin(p.t * 5 + p.ph) * 10 * dt;
          const s = swim.find(q => q.uid === p.uid);
          if (s && s.mouth && p.y > 0 && Math.abs(p.x - s.mouth[0]) < s.w * 0.28 && Math.abs(p.y - s.mouth[1]) < s.h * 0.4) { p.dead = true; s.munch = 0.7; for (let i = 0; i < 2; i++) fx.bub.push({ x: s.mouth[0], y: s.mouth[1], vx: (Math.random() - 0.5) * 20, vy: -24 - Math.random() * 20, r: 1.5 + Math.random() * 2, life: 0.8 }); }
          else if (p.y > H + 6 || p.t > 6) p.dead = true;
          if (!p.dead) { g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.3); g.fill(); }
        });
        fx.pel = fx.pel.filter(p => !p.dead);
        fx.bub.forEach(b => { b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt; g.strokeStyle = `rgba(255,255,255,${Math.max(0, b.life)})`; g.lineWidth = 1.2; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 6.3); g.stroke(); });
        fx.bub = fx.bub.filter(b => b.life > 0);
        fx.coin.forEach(c => {
          c.delay -= dt; if (c.delay > 0) return; c.t += dt; const s = swim.find(q => q.uid === c.uid), bx = s ? s.x + s.w / 2 : c.x, by = (s ? s.y : c.y) - 4;
          const k = c.t / 1.1, yy = by - 14 - 46 * (1 - (1 - k) * (1 - k)), a = k < 0.75 ? 1 : Math.max(0, (1 - k) / 0.25);
          if (!c.sound) { c.sound = 1; sfx.play('coin'); }
          g.save(); g.globalAlpha = a; g.translate(bx, yy); g.font = '900 12px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.strokeStyle = '#a06a00'; g.lineWidth = 3; const lb = c.n ? '満腹! 🪙+' + c.n : '満腹!'; g.strokeText(lb, 0, 2); g.fillText(lb, 0, 2); g.restore();
        });
        fx.coin = fx.coin.filter(c => c.t < 1.1);
      };
      raf = requestAnimationFrame(step);
    }
    let fullGain = 0;   // 満腹コインで、実際に増えた量(会員の倍率のあと)。ふき出しも、お知らせも、これを使う
    const feedFx = (uids, fulls = {}) => {
      const nCoin = Object.values(fulls).filter(v => v === 'coin').length; fullGain = nCoin ? ctx.wallet.give(nCoin * FULL_COIN, 'full') : 0; const fullEach = nCoin ? Math.round(fullGain / nCoin) : 0;
      uids.forEach((uid, k) => {
        const s = swim.find(q => q.uid === uid), cx = s ? s.x + s.w * (s.vx < 0 ? 0.2 : 0.8) : W / 2;
        for (let i = 0; i < 12; i++) fx.pel.push({ uid, x: Math.max(6, Math.min(W - 6, cx + (Math.random() - 0.5) * 70)), y: -6 - Math.random() * 40, vy: 55 + Math.random() * 35, r: 2 + Math.random() * 1.6, c: ['#e0883a', '#c9692a', '#f2b45a', '#a8521f'][i % 4], t: 0, ph: Math.random() * 6 });
        if (fulls[uid]) fx.coin.push({ uid, n: fulls[uid] === 'coin' ? fullEach : 0, t: 0, delay: 1.0 + k * 0.12, x: cx, y: 60 });
      });
    };
    let feedT = 'auto';   // えさのえらび:おまかせ(すきな種類を、安い品質から)/ いいえさから
    // その魚があげられるえさ(種類・品質)。すきな種類を先に。品質は最低(おまかせ)か最高(いいえさから)
    const pickFood = (f, st, mode) => {
      const min = minTier(f.id), fav = favOf(f.id), c = [];
      FOOD_TYPES.forEach(t => [0, 1, 2].forEach(q => { if (q >= min && st[t][q] > 0 && eatsType(f.id, t)) c.push({ t, q, fav: fav.includes(t) }); }));
      c.sort((a, b) => (b.fav - a.fav) || (mode === 'best' ? b.q - a.q : a.q - b.q));
      return c[0] || null;
    };
    const feed = uid => {
      const t = spec.tank(), f = t.find(x => x.uid === uid); if (!f) return false;
      if (f.day !== today) { f.day = today; f.n = 0; }
      const need = growNeed(f), st = spec.foodStock();
      if (f.n >= FEED_PER_DAY || f.g >= need) return false;
      const c = pickFood(f, st, feedT); if (!c) return false;
      f.n++; f.g = Math.min(need, f.g + FOOD_VAL[c.q] * (c.fav ? 2 : 1)); st[c.t][c.q]--; spec.saveFoodStock(st);
      let r = true;
      if (f.n >= FEED_PER_DAY) { r = 'full'; const fl = spec.full(); if (!fl[f.id]) { fl[f.id] = 1; spec.saveFull(fl); r = 'coin'; } }
      if (f.g >= need) spec.markGrown(f.id, f.rk || 0);
      spec.saveTank(t); return r;
    };

    // ---------- 下のタブ ----------
    function fishRow(f, where, cnt) {
      const n = f.day === today ? f.n : 0, need = growNeed(f), full = f.g >= need, min = minTier(f.id), can = !!pickFood(f, spec.foodStock(), feedT);
      const btns = where === 'tank'
        ? `${full ? `<button class="sbtn pri" data-reg="${f.uid}" ${f.lock ? 'disabled' : ''}>📖 とうろく</button>` : `<button class="sbtn" data-feed="${f.uid}" ${can && n < FEED_PER_DAY ? '' : 'disabled'}>🍤 あげる</button>`}<button class="sbtn" data-tobox="${f.uid}" ${f.lock ? 'disabled' : ''}>📦 まちへ</button>`
        : `<button class="sbtn pri" data-totank="${f.uid}" ${spec.tank().length < spec.growSlots() ? '' : 'disabled'}>🐠 育てる</button>`;
      const need2 = `<small style="margin-left:4px;color:#8d7f9e">すき:${favOf(f.id).map(t => FOOD_INFO[t][0]).join('')}${rarOf(f.id) >= 3 ? ' (すきなえさだけ)' : ''}${min ? ` ・ ${FOOD_NAME[min]}〜` : ''}</small>`;
      return `<div class="row"><span class="aqth" data-fi="${f.id}:${f.rk || 0}">${fishImg(f.id, 64, false, f.rk || 0)}</span><div class="fx"><b>${f.lock ? '🔒 ' : ''}${esc(fname(f))}</b>${cnt > 1 ? ` <b>×${cnt}</b>` : ''} <small style="color:#8d7f9e">${fsize(f)}cm</small>${need2}<div class="gb"><i style="width:${Math.min(1, f.g / need) * 100}%"></i></div><small style="color:#8d7f9e">${full ? '育ちきった!' : `そだち ${f.g}/${need} ・ きょう ${n}/${FEED_PER_DAY}`}</small></div>${cnt > 1 ? '' : `<button class="sbtn" data-lk="${f.uid}" style="padding:4px 8px">${f.lock ? '🔒' : '🔓'}</button>`}${btns}</div>`;
    }
    const unlRow = (ty, label) => {   // 枠をふやす(1つ目・2つ目はコイン、3つ目はダイヤ)
      const bought = ty === 'grow' ? spec.growX() : spec.showX(); if (bought >= 3) return '';
      return `<div class="row"><div class="fx">🔒 ${label}をふやす</div>${bought < 2 ? `<button class="sbtn pri" data-unl="coin" data-ut="${ty}">🪙 ${BOX_COIN[bought]}</button>` : `<button class="sbtn pri" data-unl="gem" data-ut="${ty}">💎 ${BOX_GEM}</button>`}</div>`;
    };
    function tabFish() {
      const t = spec.tank(), bx = spec.box(), fs = spec.foodStock(), co = spec.coll(), sh = spec.show();
      const canAll = t.some(f => (f.day !== today ? 0 : f.n) < FEED_PER_DAY && f.g < growNeed(f) && pickFood(f, fs, feedT));
      const chip = (k, lab) => `<button class="chipb ${feedT === k ? 'on' : ''}" data-ft="${k}">${lab}</button>`;
      const frow = FOOD_TYPES.map(tp => { const a = fs[tp], inf = FOOD_INFO[tp]; return `<div class="row" style="padding:6px 8px"><span style="font-size:22px">${inf[0]}</span><div class="fx"><b>${inf[1]}</b> <small style="color:#8d7f9e">(${inf[2]}の問題)</small><br><small>普通 <b>${a[0]}</b> ・ 上等 <b>${a[1]}</b> ・ 特上 <b>${a[2]}</b></small></div><div style="display:flex;flex-direction:column;gap:3px"><button class="sbtn" data-fm="${tp}:0" ${a[0] >= 3 ? '' : 'disabled'}>普通3→上等</button><button class="sbtn" data-fm="${tp}:1" ${a[1] >= 3 ? '' : 'disabled'}>上等3→特上</button></div></div>`; }).join('');
      let h = `<div class="aqrow"><button class="sbtn pri" data-a="make" style="flex:1">🍤 えさを作る(英語${FOOD_Q}問・何度でも)</button></div>
        <p class="nt">問題の<b>品詞</b>で、えさの種類が決まる(名詞=🪱 動詞=🦐 形容詞=🌿 副詞=🫧 熟語・その他=🍞)。<b>難しい単語</b>ほど、いいえさ(やさしい=普通1・ふつう=普通2・難しい=上等1)。魚ごとに<b>すきなえさ</b>がある(すき=育つ量2倍。レアな魚は、すきなえさだけ食べる)。</p>
        ${frow}
        <div class="aqchips">${chip('auto', 'おまかせ(安いえさから)')}${chip('best', 'いいえさから')}<button class="sbtn" data-a="all" ${canAll ? '' : 'disabled'}>みんなにあげる</button></div>
        <p class="nt">1匹に1日${FEED_PER_DAY}回まで。育ちきったら「とうろく」。水槽の魚をタップしても、あげられるよ。</p>
        <h3 class="aqs">🐠 育てる枠 ${t.length}/${spec.growSlots()}</h3>${t.length ? t.map(f => fishRow(f, 'tank')).join('') : '<p class="nt">育てている魚がいないよ。下の「つりたて」から「育てる」で、枠に入れよう。</p>'}${t.length < spec.growSlots() ? '' : ''}${unlRow('grow', '育てる枠')}`;
      // つりたて(待ち):そだち0の魚は、種類・強さごとにまとめて数える
      const fresh = {}, other = [];
      bx.forEach(f => { if (!f.g && !f.lock) { const k = f.id + ':' + (f.rk || 0); (fresh[k] = fresh[k] || []).push(f); } else other.push(f); });
      const fk = Object.keys(fresh);
      h += `<h3 class="aqs">📦 つりたて(まち) ${bx.length}匹 <small>(いくつでも置ける。育てたい魚を「育てる」で枠に入れる)</small></h3>`;
      h += fk.length || other.length ? fk.map(k => fishRow(fresh[k][0], 'box', fresh[k].length)).join('') + other.map(f => fishRow(f, 'box')).join('') : '<p class="nt">まだいないよ。英語の釣り堀で釣ると、ここに入る。</p>';
      // とうろく済み:数・てんじ・ランクアップ
      const keys = Object.keys(co).sort((a, b) => a.localeCompare(b));
      h += `<h3 class="aqs">📖 とうろく済み <small>(同じ魚・同じ強さを ${rankNeed(0)}匹→${rankNeed(1)}匹…と集めると、ひとつ上の強さ)</small></h3>`;
      h += keys.length ? keys.map(k => {
        const [id, r] = k.split(':'), rk = +r, n = co[k], need = rankNeed(rk), up = rk < FISH_MAX_RANK, on = sh.includes(k);
        return `<div class="row"><span class="aqth" data-fi="${id}:${rk}">${fishImg(id, 64, false, rk)}</span><div class="fx"><b>${esc(fname({ id, rk }))}</b> <b>×${n}</b>${up ? `<br><small style="color:#8d7f9e">次の強さまで あと ${Math.max(0, need - n)}匹(${need}匹で1匹)</small>` : '<br><small style="color:#8d7f9e">いちばん強い</small>'}</div><div style="display:flex;flex-direction:column;gap:4px"><button class="sbtn ${on ? 'pri' : ''}" data-sh="${k}">${on ? '🖼 てんじ中' : '🖼 てんじ'}</button>${up ? `<button class="sbtn pri" data-ru="${k}" ${n >= need ? '' : 'disabled'}>⬆ 強くする</button>` : ''}</div></div>`;
      }).join('') : '<p class="nt">まだ登録した魚がいないよ。育ちきった魚を「とうろく」すると、ここに数が増えていく。</p>';
      h += `<p class="nt">🖼 てんじ: ${sh.length}/${spec.showSlots()}(登録した魚が水槽で泳ぐ)</p>${unlRow('show', 'てんじ枠')}`;
      return h;
    }
    function tabDeco() {
      const kinds = kindsOf(), ks = sortK(Object.keys(kinds)), placedUid = new Set(spec.placed().map(q => q.uid));
      if (!ks.length) return `<p class="nt">まだ飾りがないよ。標本を3つ<b>🧪 合成</b>で混ぜると、飾りができる。</p><button class="sbtn pri" data-tab="mix">🧪 合成へ</button>`;
      return `<p class="nt">タップで水槽に出る → 水槽の中で指で動かす。しまうときは、水槽の上まで引っぱって離す(または飾りをタップ →「しまう」)。いくつでも置けるよ(同じ種類の2こ目からは水槽ランクのポイントに入らない)。</p>
        <div class="aqrow"><button class="sbtn" data-a="takeall" ${placedUid.size ? '' : 'disabled'}>ぜんぶしまう</button><span style="flex:1"></span><button class="sbtn" data-a="wallet">🎫 金券・💎</button></div>
        <div class="grid">${ks.map(k => { const ds = kinds[k], d0 = ds[0], it = decorOf(d0), n = ds.filter(d => placedUid.has(d.uid)).length; return `<div class="cell got"><span class="ic" data-observe="${it.shape}" data-label="${esc(it.name)}">${reefIcon(it.shape,52)}</span><b>${esc(it.name)}<span class="rr rr${d0.rar}">${RAR[d0.rar]}</span></b><small>置いた ${n} / ${ds.length}</small><div class="aqcb"><button class="sbtn pri" data-dadd="${k}" ${n >= ds.length ? 'disabled' : ''}>置く</button><button class="sbtn" data-dupk="${k}">➕</button></div></div>`; }).join('')}</div>`;
    }
    const atelier=workshop(sc,{uid:newUid,inspect:observe,toast,
      animate(b,keys,icons){
        gacha(icons,{...b,host:sc,keys,stage:reef,look:()=>observe(b.shape,b.name)});
      },
      redraw(){drawBody();body.scrollTop=0;drawHead();},
      place(b){
        if(b){
          const placed=new Set(spec.placed().map(q=>q.uid));
          const d=spec.decor().find(d=>decorOf(d).shape===b.shape&&!placed.has(d.uid));
          if(d){
            const positions=[[.5,.822],[.49,.748],[.266,.914],[.724,.914],[.398,.764],[.655,.752],[.132,.812],[.867,.815]];
            const [x,y]=positions.find(([x,y])=>!PL.some(q=>Math.abs(x-q.x)<.079*(q.sc||1)&&Math.abs(y-q.y)<.069*(q.sc||1)))||positions[0];
            spec.placeAdd(d.uid,x,y);
          }
          else toast('この飾りはすでに水槽にあります');
        }
        open=false;redraw(true);
      }
    });
    function tabMix() {
      const tabs = `<div class="tabs">${[['d', '✦ 合成工房'], ['f', '🐟 魚を強くする']].map(([k, n]) => `<button data-mm="${k}" class="${k === mixMode ? 'on' : ''}">${n}</button>`).join('')}</div>`;
      if(mixMode==='d')return tabs+atelier.page();
      const slotIc = id => { const f = spec.tank().find(x => x.uid === id); return f ? `${fishImg(f.id, 56, false, f.rk || 0)}<small>${esc(fname(f))}</small>` : ''; };
      let result = '？', list = '', note = '';
      {
        const items = spec.tank().filter(f => f.g >= GROW_NEED && (f.rk || 0) < FISH_MAX_RANK);
        if (pick3.length === MIX_N) { const sel = pick3.map(id => spec.tank().find(f => f.uid === id)).filter(Boolean); if (sel.length === MIX_N && sel.every(f => f.id === sel[0].id && (f.rk || 0) === (sel[0].rk || 0))) result = `${fishImg(sel[0].id, 56, false, (sel[0].rk || 0) + 1)}<small>${esc(RANK_PRE[(sel[0].rk || 0) + 1] + (FISHBY[sel[0].id] || {}).name)}</small>`; else result = '✖<small>同じ種類・同じ強さを3匹</small>'; }
        note = `<p class="nt">水槽で<b>育てきった、同じ種類・同じ強さ</b>の魚を${MIX_N}匹 → 1匹の強い魚(大きく・称号つき。最大2段階)。元の魚は図鑑に残るよ。</p>`;
        // 今まぜられる候補を光らせる: まだ選んでいない時は「同じ種類・同じ強さが3匹以上」の魚、選んだ後はそれと合う魚だけ
        const key = f => f.id + ':' + (f.rk || 0), cnt = {}; items.forEach(f => { if (!f.lock) cnt[key(f)] = (cnt[key(f)] || 0) + 1; });
        const p0 = pick3.length ? spec.tank().find(f => f.uid === pick3[0]) : null;
        const cand = f => !f.lock && !pick3.includes(f.uid) && pick3.length < MIX_N && (p0 ? key(f) === key(p0) : cnt[key(f)] >= MIX_N);
        const dim = f => !pick3.includes(f.uid) && !cand(f);
        list = items.length ? `<div class="grid">${items.map(f => `<button class="cell got ${pick3.includes(f.uid) ? 'sel' : ''} ${cand(f) ? 'cand' : ''} ${dim(f) ? 'dim' : ''}" data-p="${f.uid}"><span class="ic fa">${fishImg(f.id, 80, false, f.rk || 0)}</span><b>${f.lock ? '🔒 ' : ''}${esc(fname(f))}</b><small>${fsize(f)}cm</small></button>`).join('')}</div>` : `<p class="nt">育ちきった魚がまだいないよ。🐟 魚タブで、えさをあげて育てよう。</p>`;
      }
      note += `<div class="aqrow"><button class="sbtn" data-lm="1" style="${lockMode ? 'background:#ffe9a8' : ''}">🔒 ${lockMode ? 'ロックを切りかえ中(タップで ロック/はずす)' : 'ロックする・はずす'}</button></div>`;
      const slots = Array.from({ length: MIX_N }, (_, i) => `<button class="aqslot ${pick3[i] ? 'on' : ''}" data-slot="${i}">${pick3[i] ? slotIc(pick3[i]) : '<span class="ic" style="opacity:.35">＋</span>'}</button>`).join('<span class="aqplus">+</span>');
      return `${tabs}${note}<div class="aqmixbar"><div class="aqmix">${slots}<span class="aqplus">→</span><div class="aqslot res">${result}</div></div>
        <button class="btn aqgo" data-a="go" ${pick3.length === MIX_N ? '' : 'disabled'}>🧪 魚をまとめる (${pick3.length}/${MIX_N})</button></div>${list}`;
    }
    function tabDex() {
      const own = spec.own(), adm = isAdmin(), D = dex || {};
      const chips = [['f', '🐟 魚'], [1, '🐚 初級'], [2, '🪨 中級'], [3, '💎 上級'], ['d', '🪸 飾り']].concat(openDex ? [['i', '🎁 宝物・手紙']] : []);
      let h = `<div class="aqchips">${chips.map(([k, n]) => `<button data-dx="${k}" class="${String(k) === String(dexT) ? 'on' : ''}">${n}</button>`).join('')}</div>`;
      if (dexT === 'f') {
        const gr = spec.grown(), best = spec.fishBest(), caught = FISH_SPEC.filter(f => D[f.id]).length, grown = FISH_SPEC.filter(f => gr.includes(f.id) || furn.owned('fs_' + f.id)).length;
        h += `<p class="nt">🎣 釣った ${caught} / ${FISH_SPEC.length} ・ 🐠 育てた ${grown} / ${FISH_SPEC.length}(英語ありでも、なしでも、釣ればここに載る)</p>${adm ? '<p class="nt" style="background:#fff0d0;border-radius:10px;padding:6px 10px">🛠 運営テスト:＋－で水槽に入れる</p>' : ''}
          <div class="grid">${FISH_SPEC.map(f => { const c = D[f.id], g = gr.includes(f.id) || furn.owned('fs_' + f.id), bk = best[f.id] || 0, seen = c || g; return `<div class="cell ${seen ? 'got' : ''}" data-fd="${f.id}">${adm ? `<div class="admf"><button data-admf="${f.id}" data-d="-1">－</button><i>${spec.tank().filter(x => x.id === f.id).length}</i><button data-admf="${f.id}" data-d="1">＋</button></div>` : ''}<span class="ic fa">${fishImg(f.id, 100, !seen, bk)}</span><b>${seen ? esc(f.name) : '？？？'}</b><small>${c ? `🎣${c.best}cm` : ''}${g ? ` 🐠${bk ? esc(RANK_PRE[bk]) : '育てた'}` : ''}${!seen ? '★'.repeat(f.r) + (f.rain ? ' ☔' : '') : ''}</small></div>`; }).join('')}</div>`;
      } else if (dexT === 'd') {
        const dl = spec.decor();
        const ownedShapes=new Set(dl.map(d=>decorOf(d).shape)),dreams=spec.dreams();
        h += '<p class="nt">飾り '+ownedShapes.size+' / 72 ・ 幻想生物 '+spec.dreams().length+' / 20</p><div class="grid">'+blueprints.map(b=>{
          const got=b.section===6?dreams.includes(b.shape):ownedShapes.has(b.shape);
          return `<button class="cell ${got?'got':''}" data-observe="${b.shape}" data-label="${b.name}">${reefIcon(b.shape,64)}<b>${b.name}</b><small>${got?'✓ 入手済み':'未入手'}</small></button>`;
        }).join('')+'</div>';
      } else if (dexT === 'i') {
        h += `<p class="nt">釣りでひろった宝物と、ビンの手紙。</p><button class="sbtn pri" data-a="idex">🎁 宝物・手紙を見る</button>`;
      } else {
        const lv = +dexT, sets = SETS.filter(s => s.lv === lv), cnt = sets.filter(s => own[s.id]).length;
        h += `<p class="nt">標本 ${cnt} / ${sets.length}。そのセットの単語をぜんぶ完璧にするともらえる。💥=ひび(抜き打ちテスト)・🔀=合成に使った。</p>${adm ? `<p class="nt" style="background:#fff0d0;border-radius:10px;padding:6px 10px">🛠 運営テスト <button class="sbtn" data-a="admall">全部ON</button> <button class="sbtn" data-a="admnone">全部OFF</button></p>` : ''}
          <div class="grid">${sets.map(s => { const o = own[s.id], n = spec.perfCount(s.id); return `<button class="cell ${o ? (o.crack ? 'crk' : 'got') : ''} ${o && o.used ? 'used' : ''}" data-s="${s.id}">${adm ? `<input type="checkbox" class="adm" data-adm="${s.id}" ${o ? 'checked' : ''}>` : ''}${o && o.used ? '<span class="ub">🔀</span>' : ''}${o ? `<i class="dot" style="background:${hexCol(s.look.col)}"></i>` : ''}<span class="ic">${o ? (o.crack ? '💥' : ICON[s.look.shape]) : '❔'}</span><b>${o ? esc(s.look.name) : 'セット' + s.no}</b><small>${o ? esc(s.look.en) : esc(s.words[0][0]) + '…'}</small>${o ? '' : `<div class="pg"><i style="width:${n / s.words.length * 100}%"></i></div>`}</button>`; }).join('')}</div>`;
      }
      return h;
    }
    function drawBody() {
      const y = body.scrollTop;
      body.innerHTML = `<div class="aqcl"><button class="sbtn" data-a="aqclose">🐠 水槽を見る</button></div>` + (tab === 'fish' ? tabFish() : tab === 'deco' ? tabDeco() : tab === 'mix' ? tabMix() : tabDex());
      body.scrollTop = y;
    }
    function redraw(all) { drawHead(); drawBody(); if (all) { rebuildSwim(); } refreshDecor(); coachUpd(); }

    // ---------- 金券・ふやす ----------
    function walletSheet(k) {
      const draw = () => {
        const nx = vch.nextExpire(), exp = nx ? `いちばん近い期限 ${new Date(nx).getMonth() + 1}/${new Date(nx).getDate()}` : '期限のある金券はないよ';
        let dupH = '';
        if (k) { const [lv, rar] = k.split(':').map(Number), it = decorOf({ lv, rar }), have = spec.decor().filter(d => d.lv === lv && d.rar === rar).length;
          const opt = (pay, ic, price, cur) => price == null ? '' : `<button class="sbtn ${cur >= price ? 'pri' : ''}" data-pay="${pay}" ${cur >= price ? '' : 'disabled'}>${ic} ${price}</button>`;
          dupH = `<div class="row" style="flex-wrap:wrap"><div class="fx"><b>${reefIcon(it.shape,26)} ${esc(it.name)}</b> <span class="rr rr${rar}">${RAR[rar]}</span><br><small>もっている ${have}こ ・ 同じものを1つ ふやす</small></div><div style="display:flex;gap:6px;flex-wrap:wrap">${opt('v', '🎫', VCH.PRICE_V[rar], vch.total())}${opt('f', '🧩', VCH.PRICE_F[rar], vch.frag())}${opt('d', '💎', VCH.PRICE_D[rar], vch.dia())}</div></div>`; }
        sh.querySelector('.sc').innerHTML = `${dupH}
          <div class="row" style="flex-wrap:wrap"><div class="fx"><b>🎫 金券 ${vch.total()}</b><br><small>コインを換金してためておける(3か月で消える・${exp})。きょうは あと ${vch.todayLeft()} まで</small></div><button class="sbtn pri" data-vx ${vch.todayLeft() > 0 && ctx.wallet.get() > 0 ? '' : 'disabled'}>🪙→🎫 ${Math.min(vch.todayLeft(), ctx.wallet.get())}</button></div>
          <div class="row"><div class="fx"><b>🧩 かけら ${vch.frag()}</b><br><small>単語をはじめて完璧にするともらえる(1日${VCH.FRAG_DAY}まで)</small></div></div>
          <div class="row"><div class="fx"><b>💎 ダイヤ ${vch.dia()}</b><br><small>期限なし。いちばんレアな飾りは、ダイヤでだけ ふやせる</small></div></div>
          <p style="font-size:11px;color:#8d7f9e;margin:4px 2px">値段はレア度で決まる(仮): 🎫 N${VCH.PRICE_V[0]}・R${VCH.PRICE_V[1]}・SR${VCH.PRICE_V[2]} / 🧩 N${VCH.PRICE_F[0]}・R${VCH.PRICE_F[1]}・SR${VCH.PRICE_F[2]} / 💎 N${VCH.PRICE_D[0]}・R${VCH.PRICE_D[1]}・SR${VCH.PRICE_D[2]}・SSR${VCH.PRICE_D[3]}</p>`;
      };
      const sh = sheet(`<div class="ph"><h2>${k ? '➕ 飾りをふやす' : '🎫 金券・かけら・ダイヤ'}</h2></div><div class="sc"></div><div style="padding:8px 16px 16px;text-align:center"><button class="btn sub" data-x>とじる</button></div>`, true);
      draw();
      sh.onclick = async e => {
        if (e.target.closest('[data-x]')) { sh.remove(); redraw(); return; }
        if (e.target.closest('[data-vx]')) { const amt = Math.min(vch.todayLeft(), ctx.wallet.get()); if (amt > 0 && !(await confirmPay({ label: '金券にこうかん', price: amt, have: ctx.wallet.get(), note: `金券 ${Math.round(amt * VCH.RATE)}まい になるよ` }))) return; const c0 = ctx.wallet.get(), n = vch.exchange(ctx.wallet, Math.min(vch.todayLeft(), c0)); if (n) { sfx.play('coin'); toast(`🪙 ${c0 - ctx.wallet.get()} → 🎫 金券 ${n} まい ためた(3か月まで)`); } draw(); drawHead(); return; }
        const p = e.target.closest('[data-pay]'); if (!p || !k) return;
        const [lv, rar] = k.split(':').map(Number), pay = p.dataset.pay;
        if (pay === 'v' && !(await confirmPay({ label: '飾りをふやす', price: VCH.PRICE_V[rar], have: vch.total(), icon: '🎫', unit: '金券' }))) return;
        if (pay === 'd' && !(await confirmPay({ label: '飾りをふやす', price: VCH.PRICE_D[rar], have: vch.dia(), icon: '💎', unit: 'ダイヤ' }))) return;
        const ok = pay === 'v' ? vch.spend(VCH.PRICE_V[rar]) : pay === 'f' ? vch.spendFrag(VCH.PRICE_F[rar]) : vch.spendDia(VCH.PRICE_D[rar]);
        if (!ok) { toast('たりないよ'); sfx.play('early'); return; }
        spec.addDecor({ uid: newUid(), lv, rar, at: Date.now() }); sfx.play('coin'); toast('✨ 同じ飾りが ふえた!'); draw(); drawHead(); if (tab === 'deco') drawBody();
      };
    }

    // ---------- 魚の説明(釣った記録と育てた記録をいっしょに) ----------
    function fishDetail(id, rk0) {
      const f = FISHBY[id]; if (!f) return;
      const c = (dex || {})[id], gr = spec.grown().includes(id) || furn.owned('fs_' + id), best = spec.fishBest()[id] || 0, rk = Math.min(rk0 === undefined ? best : rk0, FISH_MAX_RANK), seen = gr || c || spec.tank().some(item=>item.id===id);
      let ov = sc.querySelector('.fdx'); if (!ov) { ov = document.createElement('div'); ov.className = 'fdx'; sc.appendChild(ov); }
      const AN = { open: 'ひらけた所', weed: '水草', log: 'しずんだ木', lily: 'ハスの葉', rock: '岩場', deep: 'ふかみ' }, TM = { day: '明るいうち', night: '夜', morning: '朝', evening: '夕方', any: 'いつでも' };
      const [lo, hi] = f.size || [10, 20], mul = RANK_MUL[rk];
      const tabs = [0, 1, 2].map(k => `<button class="${k === rk ? 'on' : ''}" data-fr="${k}" ${gr && k <= best ? '' : 'disabled'}>${['ふつう', 'りっぱな', '伝説の'][k]}</button>`).join('');
      ov.innerHTML = `<div class="fdc"><button class="x" data-fx>✕</button><div class="fpic">${fishImg(id,320,!seen,rk)}</div>${seen?`<button class="sbtn" data-observe="${id}" data-label="${esc(f.name)}" data-rank="${rk}">3Dで観察</button>`:''}
        ${seen ? `<div class="rt">${['N', 'SR', 'SSR'][rk]}</div><h3>${esc(RANK_PRE[rk] + f.name)}</h3><div class="en">${esc(f.en)}　${'★'.repeat(f.r)}</div>
        <div class="tb">${tabs}</div>
        <p class="ds">${esc(f.hint || '')}</p>
        <table><tr><th>🎣 釣った</th><td>${c ? `${c.n}匹・最大 ${c.best}cm` : 'まだ'}</td></tr><tr><th>🐠 育てた</th><td>${gr ? (best ? RANK_PRE[best] + 'まで' : '育てきった') : 'まだ'}</td></tr><tr><th>大きさ</th><td>${Math.round(lo * 1.5 * mul)}〜${Math.round(hi * 1.5 * mul)}cm</td></tr><tr><th>いる所</th><td>${(f.area || ['open']).map(a => AN[a] || a).join('・')}</td></tr><tr><th>時間</th><td>${TM[f.time] || 'いつでも'}${f.rain ? '・☔ 雨が好き' : ''}</td></tr></table>
        <p class="sy">“${esc(f.say || '')}”</p>` : `<h3>？？？</h3><div class="en">${'★'.repeat(f.r)}${f.rain ? ' ☔' : ''}</div><p class="ds">まだ出会っていない魚。${f.rain ? '雨の日に出やすいみたい。' : ''}</p>`}</div>`;
      ov.onclick = e => { if (e.target === ov || e.target.closest('[data-fx]')) { sfx.play('tap'); ov.remove(); } else { const r = e.target.closest('[data-fr]'); if (r && !r.disabled) { sfx.play('tap'); fishDetail(id, +r.dataset.fr); } } };
    }
    const admSet = (id, on) => {
      const s = SET[id]; if (!s) return;
      if (on) { if (!spec.own()[id]) { spec.give(id); furn.give('sp_' + id); } else if (spec.isUsed(id)) { const o = spec.own(); o[id].used = 0; spec.setCrack(id, 0); try { localStorage.setItem('town:spec:own', JSON.stringify(o)); } catch (e) { } furn.give('sp_' + id); } s.words.forEach((_, i) => spec.setPerf(id, i, 1)); }
      else { if (spec.own()[id] && !spec.isUsed(id)) furn.take('sp_' + id); spec.drop(id); }
    };

    // ---------- 操作 ----------
    async function act(a, v, e) {
      if (a === 'back') { sfx.play('tap'); cancelAnimationFrame(raf); reef?.dispose(); sc.remove(); onBack(); return; }
      if (a === 'dlock') { const q = PL.find(r => r.uid === v); if (q) { spec.placeSet(q.uid, { lk: q.lk ? 0 : 1 }); refreshDecor(); sfx.play('tap'); toast(q.lk ? '🔓 位置ロックをはずした' : '🔒 位置をロックした(動かない)'); openDecorPop(PL.find(r => r.uid === v) || q); } return; }
      if (a === 'dlay') { const [u, op] = String(v).split(':'), q = PL.find(r => r.uid === u); if (q && moveLayerD(q, op)) { sfx.play('tap'); openDecorPop(PL.find(r => r.uid === u) || q); } return; }
      if (a === 'dsc1') { const q = PL.find(r => r.uid === v); if (q) { q.sc = 1; spec.placeSet(q.uid, { sc: 1 }); refreshDecor(); sfx.play('tap'); closePop(); } return; }
      if (a === 'dtake') { spec.placeRemove(v); selUid = null; closePop(); sfx.play('tap'); refreshDecor(); drawHead(); if (tab === 'deco') drawBody(); return; }
      if (a === 'dup') { closePop(); walletSheet(v); return; }
      if (a === 'feed') { const r = feed(v); closePop(); if (r) { cFed = true; coachUpd(); sfx.play('nibble'); feedFx([v], r === true ? {} : { [v]: r }); if (r === 'coin') toast(`😋 満腹! 🪙 +${fullGain}`); } else toast(spec.food() ? 'きょうは もうおなかいっぱい' : 'えさがないよ。🐟タブの「えさを作る」で作ろう'); redraw(); return; }
      if (a === 'reg') { closePop(); const t = spec.tank(), i = t.findIndex(x => x.uid === v); if (i < 0) return; const f = t[i]; if (f.g < growNeed(f)) return; if (f.lock) { toast('🔒 ロック中(水槽にいる)。ロックをはずすととうろくできるよ'); return; } t.splice(i, 1); spec.saveTank(t); spec.collAdd(f.id, f.rk || 0, 1); spec.markGrown(f.id, f.rk || 0); sfx.play('coin'); toast(`📖 とうろく! ${fname(f)} ×${spec.coll()[f.id + ':' + (f.rk || 0)]}`); redraw(true); return; }
      if (a === 'flk') { const t = spec.tank(), b = spec.box(), f = t.find(z => z.uid === v) || b.find(z => z.uid === v); if (f) { f.lock = f.lock ? 0 : 1; spec.saveTank(t); spec.saveBox(b); sfx.play('tap'); toast(f.lock ? '🔒 この魚は水槽にいるよ(まち・とうろくには動かない)' : '🔓 ロックをはずした'); redraw(); } return; }
      if (a === 'tobox') { { const f0 = spec.tank().find(z => z.uid === v); if (f0 && f0.lock) { closePop(); toast('🔒 ロック中だよ'); return; } } closePop(); const t = spec.tank(), i = t.findIndex(x => x.uid === v); if (i < 0) return; if (!boxRoom()) { toast('ひかえがいっぱい(🐟タブで ふやせるよ)'); return; } const b = spec.box(); b.push(t.splice(i, 1)[0]); spec.saveBox(b); spec.saveTank(t); sfx.play('tap'); toast('📦 ひかえに入れた'); redraw(true); return; }
      if (a === 'info') { closePop(); const [id, rk] = v.split(':'); fishDetail(id, +rk); return; }
      if (a === 'make') {
        sfx.play('tap'); let got = 0; const gain = {};
        for (const q of reviewQs(FOOD_Q)) { const ok = await ask(q, { label: `🍤 えさを作る(${got}問せいかい)`, time: T_Q }); learn.hit(q.w[0], ok, { ja: q.w[2], src: 'fishing' }); if (ok) { got++; const lv = q.lv || 1, tp = foodTypeOf(q.w[1]), tier = lv >= 3 ? 1 : 0, n = lv >= 3 ? 1 : lv >= 2 ? 2 : 1; spec.addFood(tp, tier, n); const k = tp + tier; gain[k] = (gain[k] || 0) + n; } }   // 品詞=種類。やさしい=普通1・ふつう=普通2・難しい=上等1
        toast(got ? `🍤 えさができた! ${Object.entries(gain).map(([k, n]) => `${FOOD_INFO[k[0]][0]}${k[1] === '1' ? '上等' : ''}+${n}`).join(' ')}` : '🍤 まちがえた…また やってみよう'); redraw(); return;
      }
      if (a === 'all') { let n = 0; const fed = [], fulls = {}; for (const f of spec.tank()) { let r; while ((r = feed(f.uid))) { n++; fed.push(f.uid); if (r !== true) fulls[f.uid] = r; } } if (n) { cFed = true; sfx.play('nibble'); feedFx(fed, fulls); toast(`🍤 ${n}回 あげた${fullGain ? ' ・ 🪙 +' + fullGain : ''}`); } redraw(); return; }
      if (a === 'takeall') { spec.placed().forEach(q => spec.placeRemove(q.uid)); selUid = null; sfx.play('tap'); refreshDecor(); redraw(); return; }
      if (a === 'wallet') { walletSheet(null); return; }
      if (a === 'idex') { openDex && openDex(); return; }
      if (a === 'admall' || a === 'admnone') { SETS.filter(s => s.lv === +dexT).forEach(s => admSet(s.id, a === 'admall')); redraw(); return; }
      if (a === 'go' && mixMode==='f' && pick3.length === MIX_N) {
        if (pick3.some(id => (spec.tank().find(f => f.uid === id) || {}).lock)) { toast('🔒 ロック中のものが入っているよ'); sfx.play('early'); return; }
        {
          const t = spec.tank(), sel = pick3.map(id => t.find(f => f.uid === id)).filter(Boolean);
          if (sel.length !== MIX_N || sel.some(f => f.id !== sel[0].id || (f.rk || 0) !== (sel[0].rk || 0))) { toast('同じ種類・同じ強さの魚を選んでね'); sfx.play('early'); return; }
          pick3 = []; const rk = (sel[0].rk || 0) + 1, size = Math.round(Math.max(...sel.map(f => f.size)) * RANK_MUL[rk] / RANK_MUL[rk - 1]);
          const nf = { uid: newUid(), id: sel[0].id, size, g: GROW_NEED, day: '', n: 0, at: Date.now(), rk };
          spec.saveTank(t.filter(f => !sel.includes(f)).concat([nf])); spec.markGrown(nf.id, rk); cMixed = true;
          await gacha(sel.map(x => fishImg(x.id, 70, false, x.rk || 0)), { rar: rk + 1, icon: fishImg(nf.id, 200, false, rk), name: fname(nf), en: (FISHBY[nf.id] || {}).en || '', line: `${size}cm の強い魚になった! 水槽で泳いでるよ` });
        }
        redraw(true); return;
      }
    }
    sc.addEventListener('click', async e => {
      const q = (s) => e.target.closest(s);
      if(atelier.click(e))return;
      if(q('[data-wide]')){
        closePop();open=false;selUid=null;
        const wide=sc.classList.toggle('reef-wide');
        drawHead();
        reef?.orbit(wide,PL,DM,refreshDecor);
        return;
      }
      const see=q('[data-observe]');
      if(see){ closePop(); observe(see.dataset.observe,see.dataset.label,+see.dataset.rank||0); return; }
      const tb = q('[data-tab]'); if (tb) { sfx.play('tap'); if (open && tab === tb.dataset.tab && tb.closest('.aqtabs')) { open = false; closePop(); drawHead(); return; } open = true; tab = tb.dataset.tab; ctx.storage.set('aqTab', tab); closePop(); body.scrollTop = 0; drawHead(); drawBody(); return; }
      const a = q('[data-a]'); if (a && a.dataset.a === 'aqclose') { sfx.play('tap'); open = false; closePop(); drawHead(); return; }
      if (a) { act(a.dataset.a); return; }
      const fd = q('[data-feed]'); if (fd) { act('feed', fd.dataset.feed); return; }
      const tob = q('[data-tobox]'); if (tob) { act('tobox', tob.dataset.tobox); return; }
      const tt = q('[data-totank]'); if (tt) { const b = spec.box(), i = b.findIndex(x => x.uid === tt.dataset.totank); if (i < 0) return; if (spec.tank().length >= spec.growSlots()) { toast(`育てる枠がいっぱい(${spec.growSlots()}匹まで。育ちきったら「とうろく」。枠はふやせるよ)`); return; } const t = spec.tank(); t.push(b.splice(i, 1)[0]); spec.saveBox(b); spec.saveTank(t); if (!spec.hasTank()) spec.gotTank(); sfx.play('tap'); toast('🐠 育てる枠に入れた'); redraw(true); return; }
      const ul = q('[data-unl]'); if (ul) {
        const ty = ul.dataset.ut || 'grow', lab = ty === 'show' ? 'てんじ枠を ふやす' : '育てる枠を ふやす', bought = ty === 'show' ? spec.showX() : spec.growX();
        if (ul.dataset.unl === 'coin') { const p = BOX_COIN[bought] ?? BOX_COIN[1]; if (!(await confirmPay({ label: lab, price: p, have: ctx.wallet.get() }))) return; if (ctx.wallet.get() < p) { toast(`コインがあと ${p - ctx.wallet.get()} たりないよ`); sfx.play('early'); return; } if (!ctx.wallet.spend(p, ty + 'slot')) { toast('コインがたりないよ'); sfx.play('early'); return; } }
        else { if (!ctx.gems) { toast('ダイヤは準備中だよ'); return; } if (!(await confirmPay({ label: lab, price: BOX_GEM, have: ctx.gems.get(), icon: '💎', unit: 'ダイヤ' }))) return; if (!ctx.gems.spend(BOX_GEM)) { toast('ダイヤがたりないよ'); sfx.play('early'); return; } }
        if (ty === 'show') spec.addShowSlot(); else spec.addGrowSlot(); sfx.play('coin'); toast('🔓 枠が ふえた!'); redraw(true); return;
      }
      const ft = q('[data-ft]'); if (ft) { feedT = ft.dataset.ft; sfx.play('tap'); drawBody(); return; }
      const fm = q('[data-fm]'); if (fm) { const [tp, ti] = fm.dataset.fm.split(':'); if (spec.mergeFood(tp, +ti)) { sfx.play('coin'); toast(`✨ ${FOOD_INFO[tp][1]}の${FOOD_NAME[+ti + 1]}ができた`); } drawHead(); drawBody(); return; }
      const lkb = q('[data-lk]'); if (lkb) { act('flk', lkb.dataset.lk); return; }
      const rg = q('[data-reg]'); if (rg) { act('reg', rg.dataset.reg); return; }
      const sw = q('[data-sh]'); if (sw) { const k = sw.dataset.sh, s = spec.show(), i = s.indexOf(k); if (i >= 0) s.splice(i, 1); else { if (s.length >= spec.showSlots()) { toast(`てんじ枠がいっぱい(${spec.showSlots()}匹まで)`); return; } s.push(k); } spec.saveShow(s); sfx.play('tap'); redraw(true); return; }
      const ru = q('[data-ru]'); if (ru) { const k = ru.dataset.ru, [id, r] = k.split(':'), rk = +r, need = rankNeed(rk), co = spec.coll(); if ((co[k] || 0) < need || rk >= FISH_MAX_RANK) return; spec.collAdd(id, rk, -need); spec.collAdd(id, rk + 1, 1); spec.markGrown(id, rk + 1); const sh = spec.show().filter(z => spec.coll()[z]); spec.saveShow(sh); sfx.play('coin'); toast(`⬆ ${fname({ id, rk: rk + 1 })} になった!`); redraw(true); return; }
      const fi = q('[data-fi]'); if (fi) { const [id, rk] = fi.dataset.fi.split(':'); sfx.play('tap'); fishDetail(id, +rk); return; }
      const da = q('[data-dadd]'); if (da) { const k = da.dataset.dadd, placed = new Set(spec.placed().map(x => x.uid)), d = spec.decor().find(x => x.lv + ':' + x.rar === k && !placed.has(x.uid)); if (d) { spec.placeAdd(d.uid, 0.3 + Math.random() * 0.4, 0.78 + Math.random() * 0.14); selUid = d.uid; sfx.play('tap'); refreshDecor(); drawHead(); drawBody(); } return; }
      const du = q('[data-dupk]'); if (du) { walletSheet(du.dataset.dupk); return; }
      const mm = q('[data-mm]'); if (mm) { sfx.play('tap'); mixMode = mm.dataset.mm; ctx.storage.set('mixMode', mixMode); pick3 = []; drawBody(); return; }

      const sl = q('[data-slot]'); if (sl) { const i = +sl.dataset.slot; if (pick3[i]) { pick3.splice(i, 1); sfx.play('tap'); drawBody(); } return; }
      const lm = q('[data-lm]'); if (lm) { sfx.play('tap'); lockMode = !lockMode; drawBody(); return; }
      const p = q('[data-p]'); if (p && lockMode) { sfx.play('tap'); const on = mixMode === 'd' ? spec.toggleLock(p.dataset.p) : spec.toggleFishLock(p.dataset.p); const j = pick3.indexOf(p.dataset.p); if (on && j >= 0) pick3.splice(j, 1); toast(on ? '🔒 ロックしたよ(混ぜる材料に使われないよ)' : '🔓 ロックをはずしたよ'); drawBody(); return; }
      if (p && (mixMode === 'd' ? spec.isLocked(p.dataset.p) : (spec.tank().find(f => f.uid === p.dataset.p) || {}).lock) && !pick3.includes(p.dataset.p)) { sfx.play('early'); toast('🔒 ロック中だよ(「ロックする・はずす」ではずせるよ)'); return; }
      if (p) { sfx.play('tap'); const id = p.dataset.p, i = pick3.indexOf(id); if (i >= 0) pick3.splice(i, 1); else if (pick3.length < MIX_N) pick3.push(id); else toast(`${MIX_N}つまで。枠をタップすると外せるよ`); drawBody(); return; }
      const dx = q('[data-dx]'); if (dx) { sfx.play('tap'); dexT = isNaN(+dx.dataset.dx) ? dx.dataset.dx : +dx.dataset.dx; ctx.storage.set('aqDex', dexT); drawBody(); return; }
      const ad = q('[data-adm]'); if (ad) { admSet(ad.dataset.adm, e.target.checked); drawBody(); return; }
      const af = q('[data-admf]'); if (af) { const id = af.dataset.admf, d = +af.dataset.d, f = FISH_SPEC.find(x => x.id === id); let tk = spec.tank(); if (d > 0) { if (tk.length >= TANK_MAX) { toast(`水槽がいっぱい(${TANK_MAX}匹まで)`); return; } tk.push({ uid: newUid(), id, size: f && f.size ? f.size[1] : 30, g: GROW_NEED, day: '', n: 0, at: Date.now() }); spec.saveTank(tk); spec.markGrown(id); if (!spec.hasTank()) { spec.gotTank(); furn.give('tank'); } } else { const i = tk.map(x => x.id).lastIndexOf(id); if (i >= 0) { tk.splice(i, 1); spec.saveTank(tk); } } redraw(true); return; }
      const fdd = q('[data-fd]'); if (fdd) { sfx.play('tap'); fishDetail(fdd.dataset.fd); return; }
      const ss = q('[data-s]'); if (ss) { const s = SET[ss.dataset.s], o = spec.own()[s.id]; toast(o ? `${s.look.name}(${s.look.en})・${s.title}${o.used ? '・合成に使った' : ''}` : condOf(s)); return; }
    });
    spec.tank().forEach(f => { if (f.g >= growNeed(f)) spec.markGrown(f.id, f.rk || 0); });
    drawHead(); drawBody();
    requestAnimationFrame(() => startLoop());
  }
  const tankScreen = o => aquarium({ ...o, tab: 'fish' }), collection = o => aquarium({ ...o, tab: 'dex' }), mixScreen = o => aquarium({ ...o, tab: 'mix' });
  // えさを作る問題:まちがえたことのある言葉(ストリームなども)→ 釣り堀の完璧な単語(忘れないように)→ 初級
  const recentFood = [];   // 直前に出した単語(同じ問題ばかりにならないように)
  function reviewQs(n) {   // えさ用:いまのレベル(最後にあそんだ釣り堀)を中心に、1つ下・1つ上も少し。そのレベルの単語からランダムに幅広く
    const out = [], used = new Set(), weak = shuffle(learn.weak(40));
    const own = (spec.played().map(id => SET[id]).filter(Boolean)[0] || { lv: 1 }).lv;
    for (let k = 0; out.length < n && k < 200; k++) {
      let q = null;
      if (Math.random() < 0.1) { while (weak.length && !q) { const w = weak.pop(); if (!used.has(w.en)) { used.add(w.en); q = freeQ(w.en, w.ja); } } }
      if (!q) {
        const r = Math.random(); let lv = r < 0.7 ? own : r < 0.85 ? own - 1 : own + 1; if (lv < 1 || lv > 3) lv = own;
        const w = pick(SW[lv]); if (used.has(w[0]) || recentFood.includes(w[0])) continue; used.add(w[0]); q = Object.assign(wordQ(lv, w, Math.random() < 0.5 ? 'ej' : 'je'), { lv });
      }
      out.push(q);
    }
    out.forEach(q => { recentFood.push(q.w[0]); }); while (recentFood.length > 40) recentFood.shift();
    return out;
  }

  // ---- 抜き打ちテスト ----
  function needTest() {
    const own = spec.own(), ok = Object.keys(own).filter(id => !own[id].crack && !own[id].used && SET[id]);
    if (ok.length < TEST_MIN_OWN) return false;
    const T = spec.test(), first = T.last || Math.max(...ok.map(id => own[id].at));
    return Date.now() - first >= TEST_EVERY * 864e5;
  }
  function testIntro(onBack, after) {
    const sh = sheet(`<div class="ph"><h2>📝 抜き打ちテスト!</h2></div><div class="sc" style="font-size:14px;line-height:1.7">
      <div class="say">潮見さん「Pop quiz! 前に完璧にした単語、まだ覚えてるかな?」</div>
      <p>もらった標本のセットから、いくつかまとめて出すよ。1セットで${TEST_PER}問中${TEST_BAD}問以上まちがえると、その標本に<b>ひび</b>が入る。まちがえた単語は完璧が消えるので、釣り堀でもう一度完璧にすれば直る。</p>
      <p style="font-size:12px;color:#8d7f9e">自分の単語集の言葉も少し出るよ(標本には関係なし)。テストが終わるまで、英語の釣り堀は始められない。</p></div>
      <div style="padding:8px 16px 16px;display:flex;gap:8px;justify-content:center"><button class="btn sub" data-n>あとで</button><button class="btn" data-g>はじめる</button></div>`, true);
    sh.querySelector('[data-n]').onclick = () => { sh.remove(); onBack(); };
    sh.querySelector('[data-g]').onclick = async () => { sh.remove(); await runTest(); after(); };
  }
  async function runTest() {
    const own = spec.own(), ids = shuffle(Object.keys(own).filter(id => !own[id].crack && !own[id].used && SET[id])).slice(0, TEST_SETS), qs = [];
    ids.forEach(id => { const s = SET[id]; shuffle(s.words.map((_, i) => i)).slice(0, TEST_PER).forEach(i => qs.push({ id, i, q: wordQ(s.lv, s.words[i], Math.random() < 0.5 ? 'ej' : 'je') })); });
    myListWords(3).forEach(w => qs.push({ q: freeQ(w[0], w[1]) }));
    shuffle(qs);
    const bad = {};
    let k = 0;
    for (const x of qs) {
      k++; const ok = await ask(x.q, { label: `📝 抜き打ちテスト ${k} / ${qs.length}`, time: T_Q });
      if (x.id) { learn.hit(x.q.w[0], ok, { ja: x.q.w[2] }); if (!ok) { bad[x.id] = (bad[x.id] || 0) + 1; spec.setPerf(x.id, x.i, 0); } }
      else learn.hit(x.q.w[0], ok, { ja: x.q.w[2] });
    }
    const lines = ids.map(id => { const s = SET[id], b = bad[id] || 0, crack = b >= TEST_BAD; if (crack) spec.setCrack(id, 1); return `<div class="row" style="background:${crack ? '#ffe8e8' : '#effaf2'};border-radius:12px;padding:8px 10px;margin-bottom:6px">${crack ? '💥' : '✨'} <b>${esc(s.look.name)}</b>(${esc(s.title)})<br><small>${TEST_PER - b} / ${TEST_PER} 正解 ・ ${crack ? 'ひびが入った…' : b ? '無事。まちがえた単語は完璧が消えた' : 'ばっちり!'}</small></div>`; });
    spec.setTest({ last: Date.now() });
    await new Promise(res => {
      const sh = sheet(`<div class="ph"><h2>📝 テストの結果</h2></div><div class="sc">${lines.join('')}</div><div style="padding:8px 16px 16px;text-align:center"><button class="btn" data-x>OK</button></div>`, true);
      sh.querySelector('[data-x]').onclick = () => { sh.remove(); res(); };
    });
  }
  function myListWords(n) {   // ストミンで作った自分の単語集(同じ端末)。標本には関係しない
    try { const L = JSON.parse(localStorage.getItem('cs-wordlists') || '[]'), all = []; L.forEach(l => (l.lines || []).forEach(x => { const c = String(x).split('\t'); if (c[0] && c[1]) all.push([c[0], c[1]]); })); return shuffle(all).slice(0, n); } catch (e) { return []; }
  }

  const storySet = () => (SETS.find(x => x.lv === 1) || SETS[0]).id;   // 物語から: 選ばずにすぐ始めるセット(初級の最初)
  return { storySet, ask, playGates, pondScreen, aquarium, tankScreen, collection, mixScreen, keepFish, tankRoom, keepRoom, get busy() { return busy; } };
}
