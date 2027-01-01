import { chunkBoxIcon } from './chunkBoxIcon.js';
// 画面の上に重ねる UI(DOM)。クラスはすべて tw- 接頭辞
import { LOOKS, LOOK_IDS } from '../world/character.js';
import { fmtN } from '../core/core.js';
import { portrait, charColor } from './portraits.js';
import { LOGO } from './logos.js';

export const CSS = `
.tw-root{position:absolute;inset:0;overflow:hidden;font-family:"M PLUS Rounded 1c","Hiragino Maru Gothic ProN","Hiragino Sans","Noto Sans JP",system-ui,sans-serif;color:#5a4a6b;user-select:none;-webkit-user-select:none;touch-action:none;-webkit-tap-highlight-color:transparent;
 --tw-pink:#ffb3c1;--tw-mint:#a8e6cf;--tw-lav:#c9b8ea;--tw-cream:#fffaf2;--tw-ink:#5a4a6b;--tw-sub:#8d7f9e;--tw-shadow:0 6px 18px rgba(90,74,107,.18);--tw-top:env(safe-area-inset-top,0px);--tw-bot:env(safe-area-inset-bottom,0px)}
.tw-root *{box-sizing:border-box}
.tw-canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.tw-root .tw-top{position:absolute;left:12px;right:12px;top:calc(10px + var(--tw-top));display:flex;gap:6px;align-items:center;pointer-events:none}
.tw-chip{background:rgba(255,250,242,.9);border-radius:999px;padding:7px 10px;font-weight:700;font-size:14px;box-shadow:var(--tw-shadow);white-space:nowrap;flex:none}
.tw-area[hidden]{display:none}
.tw-cam{position:absolute;left:10px;right:10px;top:calc(60px + var(--tw-top));margin:0 auto;max-width:520px;background:rgba(255,250,242,.94);border-radius:16px;padding:8px 10px;box-shadow:var(--tw-shadow);z-index:12;font-size:13px;font-weight:700}
.tw-cam[hidden]{display:none}
.tw-cam .r{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
.tw-cam .tw-btn{padding:7px 11px;font-size:13px;box-shadow:none;border:2px solid #eadff3}
.tw-cam .on{background:var(--tw-lav);color:#fff}
.tw-cam input[type=range]{flex:1;min-width:0}
.tw-evt{position:absolute;left:10px;right:10px;top:calc(60px + var(--tw-top));margin:0 auto;max-width:480px;background:linear-gradient(160deg,#3b2f6b,#6a3f8f);color:#fff;border-radius:16px;padding:10px 12px;box-shadow:var(--tw-shadow);z-index:13;display:flex;gap:10px;align-items:center;font-weight:800;font-size:14px}
.tw-evt .tw-btn{padding:7px 12px;font-size:13px;flex:none;background:#ffe08a;color:#5a4a6b}
.tw-corner{position:absolute;right:8px;bottom:calc(8px + var(--tw-bot));display:flex;flex-direction:column;gap:8px;align-items:center}
.tw-corner .tw-icon{width:38px;height:38px;font-size:18px;opacity:.88}
.tw-area{flex:0 1 auto;min-width:0;max-width:46%;overflow:hidden;text-overflow:ellipsis}
.tw-sp{flex:1;min-width:0}
.tw-btn{pointer-events:auto;border:0;background:var(--tw-cream);color:var(--tw-ink);border-radius:999px;font:inherit;font-weight:700;box-shadow:var(--tw-shadow);cursor:pointer;transition:transform .12s}
.tw-btn:active{transform:scale(.92)}
.tw-lang{height:40px;min-width:40px;padding:0 10px;flex:none;white-space:nowrap;font-size:15px;font-weight:800}.tw-lang.on{background:var(--tw-mint)}
.tw-find{height:40px;padding:0 12px;flex:none;white-space:nowrap;font-size:14px;font-weight:700;letter-spacing:.03em}
.tw-icon{width:40px;height:40px;flex:none;font-size:20px;display:grid;place-items:center;padding:0}
.tw-action{position:absolute;right:176px;bottom:calc(140px + var(--tw-bot));min-width:96px;height:96px;border-radius:48px;padding:0 18px;font-size:17px;background:linear-gradient(160deg,#ffd0dc,#ffb3c1);color:#fff;text-shadow:0 1px 2px rgba(150,80,110,.4);animation:tw-pop .25s}
.tw-action[hidden]{display:none}
.tw-emotes{position:absolute;left:12px;bottom:calc(16px + var(--tw-bot));display:flex;gap:6px}
.tw-stick.fixed{left:22px;top:auto;bottom:calc(68px + var(--tw-bot));width:132px;height:132px;pointer-events:auto;touch-action:none;background:rgba(255,255,255,.32);border:2px solid rgba(255,255,255,.75);box-shadow:var(--tw-shadow)}
.tw-stick.fixed i{left:44px;top:44px}
.tw-ctl{position:absolute;right:16px;bottom:calc(132px + var(--tw-bot));display:grid;grid-template-columns:repeat(2,48px);gap:8px;touch-action:none}
.tw-ctl button{height:44px;border:0;border-radius:22px;background:rgba(255,255,255,.88);color:var(--tw-ink);font:inherit;font-size:17px;font-weight:700;box-shadow:var(--tw-shadow);touch-action:none;-webkit-user-select:none}
.tw-ctl button:active,.tw-ctl button.on{background:var(--tw-mint)}
.tw-ctl .wide{grid-column:1/3;font-size:14px}
.tw-emotes .tw-btn{height:38px;padding:0 12px;font-size:13px}
.tw-emotes .tw-btn[hidden]{display:none}
.tw-snowb{position:absolute;right:66px;bottom:calc(60px + var(--tw-bot));width:92px;height:92px;border-radius:50%;padding:0;font-size:13px;line-height:1.25;font-weight:900;white-space:pre-line;background:radial-gradient(circle at 35% 30%,#fff,#d6ecff);box-shadow:0 5px 0 #8fb6dc,0 8px 16px #0004;touch-action:none;user-select:none;-webkit-user-select:none}
.tw-manb,.tw-dodge{position:absolute;width:66px;height:66px;border-radius:50%;padding:0;font-size:12px;line-height:1.2;font-weight:900;white-space:pre-line;background:#fff;box-shadow:0 4px 0 #c9bfd8,0 6px 12px #0003;touch-action:none;user-select:none;-webkit-user-select:none}
.tw-manb{right:170px;bottom:calc(60px + var(--tw-bot))}.tw-dodge{right:0;width:54px;height:54px;font-size:11px;bottom:calc(240px + var(--tw-bot))}.tw-manb[hidden],.tw-dodge[hidden]{display:none}.tw-dodge.tw-up{bottom:calc(302px + var(--tw-bot))}.tw-down[hidden]{display:none}.tw-manb[disabled]{opacity:.5}
.tw-snowb[hidden]{display:none}
.tw-grade{position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(176,168,255,.20),rgba(255,214,190,.12) 70%,rgba(255,190,200,.16));mix-blend-mode:soft-light}
.tw-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,rgba(0,0,0,0) 55%,rgba(70,40,110,.22) 100%)}
.tw-stick{position:absolute;left:0;top:0;width:120px;height:120px;border-radius:50%;background:rgba(255,255,255,.35);border:2px solid rgba(255,255,255,.7);pointer-events:none}
.tw-stick i{position:absolute;left:38px;top:38px;width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.9);box-shadow:var(--tw-shadow)}
.tw-labels{position:absolute;inset:0;pointer-events:none}
.tw-label{position:absolute;left:0;top:0;transform:translate(-50%,-100%);font-size:12px;font-weight:700;background:rgba(255,255,255,.85);padding:2px 8px;border-radius:999px;white-space:nowrap}
.tw-label.me{background:rgba(255,179,193,.9);color:#fff}
.tw-bubble{position:absolute;left:0;top:0;transform:translate(-50%,-100%);max-width:180px;font-size:13px;font-weight:700;background:#fff;padding:6px 11px;border-radius:14px;box-shadow:var(--tw-shadow);animation:tw-pop .2s}
.tw-bubble:after{content:"";position:absolute;left:50%;bottom:-6px;margin-left:-6px;border:6px solid transparent;border-bottom:0;border-top-color:#fff}
.tw-dialog{position:absolute;left:12px;right:12px;bottom:calc(16px + var(--tw-bot));max-width:620px;margin:0 auto;background:rgba(255,250,242,.97);border-radius:22px;padding:16px 18px 14px;box-shadow:0 10px 30px rgba(90,74,107,.25);animation:tw-up .22s;pointer-events:auto}
.tw-dname{position:absolute;top:-14px;left:18px;background:var(--tw-pink);color:#fff;padding:4px 14px;border-radius:999px;font-weight:800;font-size:14px}
.tw-dpic{position:absolute;right:12px;bottom:calc(100% - 22px);height:112px;width:auto;max-width:120px;object-fit:contain;pointer-events:none;filter:drop-shadow(0 3px 4px rgba(90,74,107,.25));animation:tw-up .22s}
.tw-dname small{font-weight:600;opacity:.85;margin-left:6px}
.tw-dtext{max-height:min(48vh,380px);overflow-y:auto;overscroll-behavior:contain;min-height:48px;font-size:var(--tw-dfs,19px);line-height:1.65;margin-top:6px;white-space:pre-line}
.tw-choices .tw-dexp{margin-right:auto;font-size:13px;padding:7px 12px}
.tw-dfull{position:absolute;inset:0;z-index:60;background:#fffaf2;display:flex;flex-direction:column;padding:calc(18px + var(--tw-top)) 20px calc(16px + var(--tw-bot));animation:tw-up .18s;pointer-events:auto}
.tw-dfn{font-weight:800;font-size:15px;color:#fff;background:var(--tw-pink);align-self:flex-start;padding:4px 14px;border-radius:999px;margin-bottom:12px}
.tw-dfn small{font-weight:600;opacity:.85;margin-left:6px}
.tw-dft{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;font-size:calc(var(--tw-dfs,19px) + 3px);line-height:1.85;white-space:pre-line;color:#4a3d63}
.tw-dfx{align-self:center;margin-top:14px;padding:11px 34px;font-size:16px}
.tw-choices{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;justify-content:flex-end}
.tw-choices .tw-btn{padding:9px 16px;font-size:14px;background:#fff;border:2px solid var(--tw-lav);box-shadow:none}
.tw-choices .tw-btn.main{background:var(--tw-mint);border-color:var(--tw-mint)}
.tw-toast{position:absolute;left:50%;top:calc(64px + var(--tw-top));transform:translateX(-50%);background:rgba(90,74,107,.88);color:#fff;padding:8px 16px;border-radius:999px;font-size:14px;font-weight:700;animation:tw-pop .2s;white-space:nowrap;pointer-events:none}
.tw-panel{position:absolute;inset:0;z-index:25;background:rgba(90,74,107,.25);display:grid;place-items:center;pointer-events:auto;animation:tw-fade .2s}
.tw-panel.tw-low{place-items:end center;background:transparent;padding-bottom:12px}.tw-panel.tw-low .tw-card{max-height:64%;display:flex;flex-direction:column}
.tw-panel.tw-low h2{font-size:14px;margin:0 0 4px}.tw-panel.tw-low .tw-enrow{margin-bottom:4px}
.tw-panel.tw-chatp.tw-big{padding-top:calc(var(--tw-top) + 10px);padding-bottom:10px}
.tw-panel.tw-chatp.tw-big .tw-card,.tw-panel.tw-low.tw-big .tw-card{max-height:100%;width:min(96%,620px)}
.tw-chatp .tw-actions{display:flex;gap:8px;justify-content:flex-end}.tw-panel.tw-low .tw-log{height:auto;flex:1;min-height:60px}
.tw-card{width:min(92%,420px);max-height:86%;overflow:auto;background:var(--tw-cream);border-radius:24px;padding:20px;box-shadow:0 14px 40px rgba(90,74,107,.3)}
.tw-card h2{margin:0 0 12px;font-size:19px}
.tw-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px dashed #e6dcef;font-size:14px}
.tw-seg{display:flex;gap:4px}.tw-seg .tw-btn{padding:6px 11px;font-size:13px;box-shadow:none;border:2px solid #eadff3}.tw-seg .tw-btn.on{background:var(--tw-pink);border-color:var(--tw-pink);color:#fff}
.tw-title{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:linear-gradient(180deg,rgba(255,236,242,.55),rgba(232,224,255,.75));pointer-events:auto;padding:20px}
.tw-logo img{display:block;width:min(80vw,360px);height:auto;filter:drop-shadow(0 4px 10px rgba(160,100,150,.3))}
.tw-logo{font-size:clamp(22px,6.2vw,40px);font-weight:900;color:#fff;letter-spacing:.06em;text-shadow:0 3px 0 #f5a3b8,0 6px 16px rgba(160,100,150,.35)}
.tw-sub{font-size:14px;color:var(--tw-sub);font-weight:700;margin-top:-8px}
.tw-looks{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;width:min(100%,420px)}
.tw-look{pointer-events:auto;border:3px solid transparent;border-radius:18px;background:#fff;padding:8px 4px;font:inherit;font-weight:700;font-size:13px;color:var(--tw-ink);cursor:pointer}
.tw-look.on{border-color:var(--tw-pink)}
.tw-look i{display:block;width:44px;height:44px;margin:0 auto 4px;border-radius:50%;position:relative}
.tw-look i:after{content:"";position:absolute;left:8px;right:8px;top:12px;bottom:4px;border-radius:50%;background:var(--sk)}
.tw-name{pointer-events:auto;width:min(100%,260px);font:inherit;font-size:16px;font-weight:700;text-align:center;padding:10px;border-radius:999px;border:2px solid #eadff3;background:#fff;color:var(--tw-ink)}
.tw-start{padding:14px 40px;font-size:18px;background:linear-gradient(160deg,#ffd0dc,#ffb3c1);color:#fff}
.tw-hint{font-size:12px;color:var(--tw-sub);text-align:center;line-height:1.6}
.tw-app-layer{position:absolute;inset:0;z-index:20;background:#fff8f3;display:flex}
.tw-app-layer[hidden]{display:none}
.tw-app{position:relative;flex:1;display:flex;flex-direction:column}
.tw-app-head{display:flex;align-items:center;justify-content:space-between;padding:calc(8px + var(--tw-top)) 12px 8px;background:var(--tw-cream);box-shadow:0 2px 8px rgba(90,74,107,.08);z-index:1}
.tw-app-title{font-weight:800}
.tw-app-title{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tw-app-hb{display:flex;gap:6px;margin-right:6px;flex:none}.tw-app-hbtn{border:0;background:#fff;color:var(--tw-lav);box-shadow:inset 0 0 0 2px var(--tw-lav);border-radius:999px;padding:6px 10px;font:inherit;font-size:13px;font-weight:800;cursor:pointer;white-space:nowrap}
.tw-app-close{border:0;background:var(--tw-lav);color:#fff;border-radius:999px;padding:8px 14px;font:inherit;font-weight:700;cursor:pointer}
.tw-app-body{position:relative;flex:1;overflow:auto}
.tw-app-frame{position:absolute;inset:0;width:100%;height:100%;border:0}
.tw-app-missing{padding:40px 24px;text-align:center;line-height:1.8}
.tw-app-missing small{color:var(--tw-sub)}
.tw-fade{position:absolute;inset:0;background:#fff8f3;pointer-events:none;opacity:0;transition:opacity .25s;z-index:19}
.tw-card{touch-action:pan-y}
.tw-root .tw-map{display:block;width:100%;border-radius:16px;margin:0 0 10px;background:#cfe9c3;cursor:pointer;touch-action:manipulation}
.tw-ftabs{display:flex;gap:6px;margin-bottom:8px}.tw-ftabs .tw-btn{flex:1;padding:8px;font-size:14px;box-shadow:none;border:2px solid #eadff3}.tw-ftabs .tw-btn.on{background:var(--tw-pink);border-color:var(--tw-pink);color:#fff}
.tw-fq{width:100%;font:inherit;font-size:16px;padding:9px 12px;border-radius:14px;border:2px solid #eadff3;background:#fff;color:var(--tw-ink);user-select:text;-webkit-user-select:text}
.tw-flist{max-height:34vh;overflow:auto;margin:8px 0;touch-action:pan-y}
.tw-frow{display:flex;align-items:center;gap:10px;padding:8px 8px;border-radius:14px;cursor:pointer}.tw-frow.sel{background:#fff0f3}
.tw-fdot{width:12px;height:12px;border-radius:50%;flex:none;background:#43bf94;border:2px solid #fff;box-shadow:0 0 0 1px #d8cfe6}.tw-fdot.player{background:#9a7fd6}.tw-fdot.place{background:#ffb347;border-radius:3px}
.tw-fname{flex:1;min-width:0;display:flex;flex-direction:column}.tw-fname b{font-size:15px}.tw-fname small{color:var(--tw-sub);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tw-frow .tw-btn{padding:7px 16px;font-size:14px;background:var(--tw-mint);box-shadow:none}.tw-frow .tw-btn:disabled{background:#eee;color:#aaa}
.tw-enrow{display:flex;gap:8px;margin:2px 0 8px}.tw-enrow .tw-btn{padding:5px 12px;font-size:13px}
.tw-w{cursor:pointer;border-bottom:1px dotted var(--tw-sub);border-radius:3px}.tw-w.sel{background:#ffe08a;border-bottom-color:transparent}
.tw-trbtn{margin-left:8px;border:1px solid var(--tw-sub);background:#fff;color:var(--tw-sub);border-radius:10px;font-size:11px;padding:0 8px;cursor:pointer;vertical-align:middle}
.tw-tr{margin-top:5px;padding-top:5px;border-top:1px dashed #e4d8dc;font-size:13px;color:var(--tw-sub)}
.tw-tools{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:6px 0;padding:6px 8px;background:#fff7e0;border-radius:12px}.tw-tools .tw-btn{padding:5px 10px;font-size:12px}.tw-seltxt{font-weight:700;font-size:13px;margin-right:auto;word-break:break-word}
.tw-nrow{padding:10px 0;border-bottom:1px solid #f0e6ea}.tw-nrow b{font-size:16px}.tw-nrow small{display:block;color:var(--tw-sub);font-size:12px;margin-top:2px}.tw-nm{color:#5a4a6b;font-size:14px;margin-top:2px}
.tw-kind{display:inline-block;font-size:11px;padding:0 7px;border-radius:9px;background:#e9e0f7;color:#6b5a91;margin-right:6px;vertical-align:middle}
.tw-note{font-size:13px;line-height:1.6;color:var(--tw-sub);margin:6px 0}.tw-note.small{font-size:11px}
.tw-prov{display:grid;gap:6px;margin:10px 0}.tw-prov .tw-btn{border-radius:16px;padding:9px 12px;text-align:left;display:flex;justify-content:space-between;align-items:center;gap:8px;box-shadow:none;border:2px solid #eadff3;font-size:14px}
.tw-prov .tw-btn small{font-size:11px;color:var(--tw-sub);font-weight:700}.tw-prov .tw-btn.on{border-color:var(--tw-pink);background:#fff0f3}
.tw-steps{margin:8px 0;padding-left:20px;font-size:14px;line-height:1.7}
.tw-steps li{margin-bottom:4px}.tw-h3{margin:12px 0 2px;font-size:15px}
.tw-link{display:block;text-align:center;text-decoration:none;color:var(--tw-ink);padding:11px;margin:8px 0;background:var(--tw-mint)}
.tw-key,.tw-say,.tw-adv input{width:100%;font:inherit;font-size:16px;padding:10px 12px;border-radius:14px;border:2px solid #eadff3;background:#fff;color:var(--tw-ink);pointer-events:auto;user-select:text;-webkit-user-select:text}
.tw-adv{margin:10px 0;font-size:13px}.tw-adv label{display:block;margin:8px 0 0;font-weight:700}
.tw-status{min-height:22px;font-size:14px;font-weight:700;margin:8px 0}
.tw-actions{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:8px}.tw-actions .tw-btn{padding:9px 16px;font-size:14px;box-shadow:none;border:2px solid #eadff3}.tw-actions .main{background:var(--tw-mint);border-color:var(--tw-mint)}
.tw-card h2 small{font-size:12px;color:var(--tw-sub);margin-left:8px;font-weight:700}
.og-body{max-height:min(62vh,440px);overflow-y:auto;overscroll-behavior:contain}.og-t{font-weight:800;font-size:17px;margin:8px 0}.og-sub{font-size:13px;color:var(--tw-sub);font-weight:700;margin:4px 0}.og-row{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.og-ans{background:#fff;border-radius:14px;padding:8px 12px;margin:6px 0;font-size:15px;line-height:1.5}.og-ans b{display:block;font-size:12px;color:var(--tw-sub);font-weight:700}.og-sc{font-weight:800;color:var(--tw-pink)}
.tw-loading{position:absolute;inset:0;z-index:90;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:linear-gradient(#d9e6ff,#ffe9f2);color:var(--tw-ink);pointer-events:auto}.tw-loading .lt{font-weight:800;font-size:18px}.tw-loading .lb{width:min(72%,300px);height:14px;border-radius:9px;background:rgba(255,255,255,.8);overflow:hidden;box-shadow:inset 0 1px 3px rgba(90,74,107,.25)}.tw-loading .lb i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffb3c1,#a8e6cf);border-radius:9px;transition:width .25s}.tw-loading .lp{font-size:14px;opacity:.75;min-height:1.2em}.tw-loading .tw-btn{padding:10px 18px}
.tw-panel.tw-chatp{padding-top:128px}.tw-chatp .tw-card{display:flex;flex-direction:column;overflow:hidden;max-height:min(100%,560px)}.tw-chatp .tw-log{height:auto;flex:1 1 auto;min-height:96px;overscroll-behavior:contain}.tw-chatp .tw-chatrow,.tw-chatp .tw-actions,.tw-chatp .tw-tools,.tw-chatp .tw-enrow,.tw-chatp h2{flex:none}.tw-kb .tw-chatp h2,.tw-kb .tw-chatp .tw-enrow{display:none}.tw-kb .tw-chatp .tw-card{padding:12px 14px}
.tw-log{height:min(46vh,340px);overflow:auto;display:flex;flex-direction:column;gap:8px;padding:4px 2px 10px}
.tw-msg{max-width:92%;padding:9px 13px;border-radius:16px;font-size:calc(var(--tw-dfs,19px) - 1px);line-height:1.6;white-space:pre-line;background:#fff;align-self:flex-start;user-select:text;-webkit-user-select:text}
.tw-msg.me{align-self:flex-end;background:var(--tw-pink);color:#fff}.tw-msg.wait{opacity:.6}.tw-msg.err{background:#fff3e0;color:#9a6a3a}
.tw-chatrow{display:flex;gap:8px}.tw-chatrow .tw-btn{white-space:nowrap;min-width:64px;padding:0 16px;box-shadow:none;border:2px solid var(--tw-mint);background:var(--tw-mint)}
.tw-dialog{right:60px!important}   /* 右下のボタン(🎮🏠📷…)を、会話の窓でふさがない */
.tw-dialog.tw-bare{bottom:calc(66px + var(--tw-bot))}   /* ボタンの説明のとき: 下の列(手をふる・ひとこと)も押せるよう、窓を上げる */
/* おしゃべり: ストーリー風の窓(1セリフ1窓・フリックでめくる) */
.tw-panel:has(.tc){background:transparent;display:block;padding:0}
.tw-panel:has(.tc) .tw-card{background:transparent;box-shadow:none;padding:0;width:auto;max-height:none;overflow:visible;position:static}
body:has(.tc) #twToday{display:none!important}
.tc{position:absolute;left:0;right:0;top:0;height:var(--fh,100%);pointer-events:none}
.tc>*{pointer-events:auto}
.tc-top{position:absolute;left:10px;right:10px;top:calc(62px + var(--tw-top));display:flex;gap:6px;align-items:center;justify-content:flex-start;pointer-events:none!important}
.tc-top .tw-btn{pointer-events:auto;font-size:13px;padding:7px 13px;background:#1d2340dd;color:#fff;border:2px solid #fff;box-shadow:none}
.tc-top .tw-btn.on{background:#2c3a8a;border-color:#ffd166}
.tc-top .tc-sp{flex:1}
.tc-tools{position:absolute;left:10px;right:10px;top:calc(108px + var(--tw-top));background:#fff7e0;color:#4a3d63}
.tc-win{position:absolute;left:10px;right:10px;bottom:calc(76px + env(safe-area-inset-bottom,0px));min-height:150px;box-sizing:border-box;background:#141a36f2;border:3px solid #fff;border-radius:12px;box-shadow:0 0 0 3px #141a36,0 8px 24px #0006;color:#fff;padding:20px 18px 34px;touch-action:pan-y;user-select:none;-webkit-user-select:none}
.tc-name{position:absolute;left:14px;top:-17px;background:#141a36;border:3px solid #fff;border-radius:8px;padding:3px 14px;font-weight:900;font-size:15px;letter-spacing:.04em}
.tc-pic{position:absolute;right:8px;bottom:calc(100% + 2px);width:min(30vw,120px);pointer-events:none;filter:drop-shadow(0 4px 10px #0006)}
.tc-text{font-size:var(--tw-dfs,19px);line-height:1.7;font-weight:700;white-space:pre-wrap;max-height:min(40vh,320px);overflow-y:auto;overscroll-behavior:contain;min-height:3.4em;-webkit-user-select:text;user-select:text}
.tc-win.wait .tc-text{opacity:.6}.tc-win.err .tc-text{color:#ffb38a!important}
.tc-text .tw-w{border-bottom:1px dotted #ffffff99}.tc-text .tw-w.sel{background:#ffe08a;color:#141a36;border-bottom-color:transparent}
.tc-tr{position:absolute;right:12px;top:-15px;border:2px solid #fff;background:#2c3a8a;color:#fff;border-radius:10px;font:800 13px inherit;padding:2px 14px}
.tc-win.npc .tc-tr{right:auto;left:auto}
.tc-foot{position:absolute;left:14px;right:14px;bottom:6px;display:flex;align-items:center;justify-content:space-between;font-size:13px;color:#c9d2ff;font-weight:800}
.tc-nav{background:none;border:0;color:#c9d2ff;font:800 15px inherit;padding:2px 8px}
.tc-nav:disabled{opacity:.25}
.tc-latest{background:#ffd166;color:#141a36;border:0;border-radius:999px;font:900 15px inherit;padding:1px 18px;animation:gdb .8s infinite alternate}
@keyframes gdb{to{transform:translateY(3px)}}
.tc-row{position:absolute;left:10px;right:10px;top:calc(var(--fh,700px)*.3);display:flex;gap:8px}
.tc-row .tw-say{flex:1;min-width:0;background:#fffaf2;border:3px solid #fff;border-radius:12px;box-shadow:0 0 0 3px #141a36}
.tc-row .tw-btn{white-space:nowrap;padding:0 18px;background:#ffd166;color:#141a36;border:3px solid #fff;border-radius:12px;box-shadow:0 0 0 3px #141a36;font-weight:900}
/* 会話の窓: ストーリーモードと同じ形(紺の窓・白いふち・名前札・選択肢は窓の上に大きいボタン) */
.tw-dialog{left:10px;right:10px;bottom:calc(12px + var(--tw-bot));background:#141a36fa;border:3px solid #fff;border-radius:12px;box-shadow:0 0 0 3px #141a36,0 8px 24px #0006;color:#fff;padding:18px 18px 14px;min-height:clamp(120px,22vh,180px);box-sizing:border-box}
.tw-dname{top:-17px;left:14px;background:#141a36;border:3px solid #fff;border-radius:8px;padding:3px 14px;font-weight:900;font-size:15px;letter-spacing:.04em}
.tw-voice{pointer-events:auto;touch-action:manipulation;font-weight:700;font-family:inherit;font-size:13px;line-height:1;color:white;background:#3d507d;border:1px solid #879cc9;border-radius:9px;min-height:34px;padding:0 9px;margin:-6px -9px -6px 9px;vertical-align:middle;cursor:pointer;white-space:nowrap}
.tw-voice[aria-pressed=true]{background:#993a59;border-color:#ffb8c8}
.tw-dname small{display:none}.tw-dname{white-space:nowrap}
.tw-dtext{color:#fff;font-weight:700;max-height:min(38vh,300px)}
.tw-dpic{right:8px;bottom:calc(100% + 2px);height:auto;width:min(26vw,108px);max-width:none;filter:drop-shadow(0 4px 10px #0006)}
.tw-choices{position:absolute;left:4px;right:calc(min(26vw,108px) + 8px);bottom:calc(100% + 24px);margin:0;display:flex;flex-direction:column;flex-wrap:nowrap;align-items:stretch;justify-content:flex-start;gap:8px;max-height:40vh;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding:3px}
.tw-choices.tw-more-dn{-webkit-mask-image:linear-gradient(#000 82%,transparent);mask-image:linear-gradient(#000 82%,transparent)}
.tw-choices.tw-more-up{-webkit-mask-image:linear-gradient(transparent,#000 18%);mask-image:linear-gradient(transparent,#000 18%)}
.tw-choices.tw-more-up.tw-more-dn{-webkit-mask-image:linear-gradient(transparent,#000 18%,#000 82%,transparent);mask-image:linear-gradient(transparent,#000 18%,#000 82%,transparent)}
.tw-choices .tw-btn{background:#141a36f6;color:#fff;border:3px solid #fff;border-radius:12px;padding:7px 14px;font-size:14px;font-weight:800;text-align:left;box-shadow:0 0 0 3px #141a36;flex:none}
.tw-choices .tw-btn::before{content:'▶ ';color:#ffd166;font-size:13px}
.tw-choices .tw-btn.main{background:linear-gradient(#2c3a8a,#1d2766);border-color:#ffd166;color:#fff}
.tw-choices .tw-dexp{align-self:flex-start;margin:0;font-size:13px;padding:6px 12px}
.tw-choices .tw-dexp::before{content:''}
.tw-hl{outline:4px solid #ffd166!important;outline-offset:3px;border-radius:14px;animation:twhl .7s infinite alternate;position:relative;z-index:5}
@keyframes twhl{to{outline-color:#ff7eb3}}
@keyframes tw-pop{from{transform:scale(.6);opacity:0}}
.tw-bubble,.tw-toast{animation-name:tw-pop2}
@keyframes tw-pop2{from{opacity:0;margin-top:6px}}
@keyframes tw-up{from{transform:translateY(20px);opacity:0}}
@keyframes tw-fade{from{opacity:0}}
@media (prefers-reduced-motion:reduce){.tw-root *{animation:none!important;transition:none!important}}
`;

export function createHud(root, bus, dialogueVoice) {
  const h = s => { const t = document.createElement('template'); t.innerHTML = s.trim(); return t.content.firstChild; };
  const top = h(`<div class="tw-top"><span class="tw-chip tw-area" hidden>ほし広場</span><span class="tw-chip tw-clock">10:00</span><span class="tw-sp"></span><span class="tw-chip tw-coins">🪙 0</span><button class="tw-btn tw-find" aria-label="町をさがす">探す</button><button class="tw-btn tw-lang" aria-label="ノートをひらく">📒</button></div>`);
  const corner = h(`<div class="tw-corner"><button class="tw-btn tw-icon tw-appsbtn" aria-label="ぜんぶの入口"></button><button class="tw-btn tw-icon tw-homebtn" aria-label="自宅にもどる">🏠</button><button class="tw-btn tw-icon tw-cambtn" aria-label="カメラ" hidden style="display:none">🎥</button><button class="tw-btn tw-icon tw-photo" aria-label="写真をとる">📷</button><button class="tw-btn tw-icon tw-daily" aria-label="今日はここまで">🌙</button><button class="tw-btn tw-icon tw-menu" aria-label="せってい">⚙</button></div>`);
  const labels = h('<div class="tw-labels"></div>');
  const action = h('<button class="tw-btn tw-action" hidden></button>');
  const emotes = h('<div class="tw-emotes"><button class="tw-btn" data-e="wave">👋 手をふる</button><button class="tw-btn" data-e="say">💬 ひとこと</button><button class="tw-btn" data-e="petCat" style="position:absolute;left:0;bottom:44px;white-space:nowrap" hidden>🐾 なでる</button><button class="tw-btn" data-e="feed" hidden>🌾 えさをまく</button></div>');
  const petCat = emotes.querySelector('[data-e=petCat]');
  const snowB = h('<button class="tw-btn tw-snowb" hidden>❄️\n雪玉</button>');
  const manB = h('<button class="tw-btn tw-manb" hidden>⛄</button>'), dodgeB = h('<button class="tw-btn tw-dodge" hidden>💨\nよける</button>'), downB = h('<button class="tw-btn tw-dodge tw-down" hidden>☁️\nさがる</button>');
  const grade = h('<div class="tw-grade"></div>'), vig = h('<div class="tw-vig"></div>');
  root.prepend(grade, vig);
  root.append(labels, top, emotes, action, corner, snowB, manB, dodgeB, downB);
  manB.addEventListener('pointerdown', e => { e.preventDefault(); bus.emit('ui:man'); }); dodgeB.addEventListener('pointerdown', e => { e.preventDefault(); bus.emit('ui:dodge'); });
  manB.addEventListener('contextmenu', e => e.preventDefault()); dodgeB.addEventListener('contextmenu', e => e.preventDefault()); downB.addEventListener('pointerdown', e => { e.preventDefault(); bus.emit('ui:down'); }); downB.addEventListener('contextmenu', e => e.preventDefault());
  const camBar = h('<div class="tw-cam" hidden></div>'); root.append(camBar);
  const area = top.querySelector('.tw-area'), clock = top.querySelector('.tw-clock'), coins = top.querySelector('.tw-coins');
  let dialog = null, toastEl = null, toastT = 0, panel = null, ptLast = 0;

  { const sb = snowB; let on = false;   // 長おしで雪玉をつくる
    sb.addEventListener('pointerdown', e => { e.preventDefault(); on = true; try { sb.setPointerCapture(e.pointerId); } catch (_) { } bus.emit('ui:snow', 'down'); });
    const up = () => { if (!on) return; on = false; bus.emit('ui:snow', 'up'); };
    sb.addEventListener('pointerup', up); sb.addEventListener('pointercancel', up); sb.addEventListener('contextmenu', e => e.preventDefault()); }
  emotes.onclick = e => { const b = e.target.closest('[data-e]'); if (b) bus.emit('ui:emote', b.dataset.e); };
  corner.querySelector('.tw-menu').onclick = () => bus.emit('ui:menu');
  {   // 🎥: 押す=視点の切りかえ(引いて見る ⇔ 自分視点)、ダブルタップまたは長押し=カメラの設定
    const cb = corner.querySelector('.tw-cambtn'); let last = 0, lt = null, long = false;
    cb.addEventListener('contextmenu', e => e.preventDefault());
    let dbl = false;
    cb.addEventListener('pointerdown', e => { long = false; dbl = !!last && e.timeStamp - last < 700; last = e.timeStamp; clearTimeout(lt); lt = setTimeout(() => { long = true; last = 0; bus.emit('ui:camlong'); }, 600); });   // 押した時刻で判定(画面が重くて、クリックが遅れても大丈夫)
    const stop = () => clearTimeout(lt); cb.addEventListener('pointerup', stop); cb.addEventListener('pointercancel', stop); cb.addEventListener('pointerleave', stop);
    cb.onclick = () => {
      if (long) { long = false; return; }
      if (dbl) { dbl = false; last = 0; bus.emit('ui:cam'); bus.emit('ui:camlong'); return; }   // 2回目: 1回目の切りかえをもどして、設定を開く
      bus.emit('ui:cam');
    };
  }
  corner.querySelector('.tw-homebtn').onclick = () => bus.emit('ui:home');
  corner.querySelector('.tw-appsbtn').append(chunkBoxIcon(28));
  corner.querySelector('.tw-appsbtn').onclick = () => bus.emit('ui:apps');
  corner.querySelector('.tw-photo').onclick = () => bus.emit('ui:photo');
  corner.querySelector('.tw-daily').onclick = () => bus.emit('ui:daily');
  top.querySelector('.tw-find').onclick = () => bus.emit('ui:find');
  const langB = top.querySelector('.tw-lang');
  langB.onclick = () => bus.emit('ui:notes');   // 右上のノート(勉強ノートへ)
  action.onclick = () => bus.emit('ui:action');

  const tags = new Map(); // id → {el, bubble, until}
  return {
    camBar, dialogueVoice,
    setArea(t) { if (area.textContent !== t) area.textContent = t; },
    setLite(on) { grade.style.display = vig.style.display = on ? 'none' : ''; },
    setSnow(on, label, man, manOff) { const b = snowB; if (b.hidden === on) b.hidden = !on; if (label && b.textContent !== label) b.textContent = label; if (manB.hidden === on) manB.hidden = !on; if (man && manB.textContent !== man) manB.textContent = man; manB.disabled = !!manOff; },
    setDodge(on, label) { if (dodgeB.hidden === on) dodgeB.hidden = !on; if (label && dodgeB.textContent !== label) dodgeB.textContent = label; dodgeB.classList.toggle('tw-up', !!label && label.includes('うく')); },
    setDown(on) { if (downB.hidden === on) downB.hidden = !on; },
    setCat(on) { if (petCat.hidden === on) petCat.hidden = !on; },
    setFeed(on) { const b = emotes.querySelector('[data-e="feed"]'); if (b && b.hidden === on) b.hidden = !on; },
    setClock(hh, wx) { const H = Math.floor(hh), m = Math.floor((hh % 1) * 60); const ic = wx === 'rain' ? '☔' : wx === 'cloud' ? '☁️' : hh < 5 || hh >= 19 ? '🌙' : hh < 7 ? '🌅' : hh < 17 ? '☀️' : '🌇'; clock.textContent = `${ic} ${String(H).padStart(2, '0')}:${String(m).padStart(2, '0')}`; },
    setCoins(n, g) { coins.textContent = '🪙 ' + fmtN(n) + (g == null ? '' : ' 💎 ' + fmtN(g)); },
    setAction(label) { if (!label) { action.hidden = true; return; } action.hidden = false; if (action.textContent !== label) action.textContent = label; },
    get busy() { return !!dialog || !!panel; },
    toast(text) {
      toastEl?.remove(); clearTimeout(toastT);
      toastEl = h(`<div class="tw-toast"></div>`); toastEl.textContent = text; root.appendChild(toastEl);
      toastT = setTimeout(() => { toastEl?.remove(); toastEl = null; }, 2200);
    },
    // 会話:文字送り。choices を押すか、最後まで出たあとに押すと閉じる
    dialog({ name, role, text, choices = [], face, bare = false }) {
      this.closeDialog();
      dialog = h(`<div class="tw-dialog${bare ? ' tw-bare' : ''}"><div class="tw-dname"></div><div class="tw-dtext"></div><div class="tw-choices"></div></div>`);
      dialog.querySelector('.tw-dname').innerHTML = `${esc(name)}${role ? `<small>${esc(role)}</small>` : ''}`;
      const stopVoice = dialogueVoice?.button(dialog.querySelector('.tw-dname'), name, text);
      const tx = dialog.querySelector('.tw-dtext'), ch = dialog.querySelector('.tw-choices');
      const all = bare ? choices : [...choices, { label: 'とじる', fn: null }];
      all.forEach((c, i) => { const b = h(`<button class="tw-btn${i === 0 && choices.length ? ' main' : ''}"></button>`); b.textContent = c.label; b.onclick = ev => { ev.stopPropagation(); this.closeDialog(); c.fn?.(); }; ch.appendChild(b); });
      ch.style.visibility = 'hidden';
      // 選択肢が多いときは、窓の上から画面の上までの実際の高さに収めてスクロールさせる(vh だとスマホで画面の外へ突き抜ける)
      const fitCh = () => { if (!dialog || !ch.isConnected) return; const top = dialog.getBoundingClientRect().top, safe = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat')) || 0;
        ch.style.maxHeight = Math.max(90, top - 24 - 64 - safe) + 'px'; moreCh(); };
      const moreCh = () => { const o = ch.scrollHeight > ch.clientHeight + 2; ch.classList.toggle('tw-more-up', o && ch.scrollTop > 2); ch.classList.toggle('tw-more-dn', o && ch.scrollTop + ch.clientHeight < ch.scrollHeight - 2); };   // 選択肢が多いときは、上下をうすくして「スライドできる」と分かるように
      ch.addEventListener('scroll', moreCh, { passive: true });
      const onRs = () => fitCh(); addEventListener('resize', onRs); dialog._rs = onRs;
      tx.style.color = charColor(face || name);   // キャラごとの文字色
      const pic = portrait(face || name); if (pic) { const im = document.createElement('img'); im.className = 'tw-dpic'; im.src = pic; im.alt = ''; dialog.appendChild(im); }   // 顔絵
      root.appendChild(dialog); document.body.classList.add('tw-talking');   // 会話中は画面の下の「今日なにする?」を隠す
      let i = 0; const chars = [...text];
      const tickMs = 32;
      const typing = dialogueVoice?.typewriter?.(name, chars, tickMs);
      const tick = setInterval(() => {
        i++; tx.textContent = chars.slice(0, i).join('');
        if (i % 2 && !dialogueVoice?.playing) bus.emit('sfx', 'blip');
        if (i >= chars.length) {
          clearInterval(tick); ch.style.visibility = ''; fitCh();
          if (!ch.querySelector('.tw-dexp') && (chars.length > 45 || tx.scrollHeight > tx.clientHeight + 2)) {   // 長いときは、全画面で大きく読めるボタン
            const eb = h('<button class="tw-btn tw-dexp">⤢ ひろげる</button>');
            eb.onclick = ev => {
              ev.stopPropagation(); if (dialog && dialog._full) return;
              const big = h('<div class="tw-dfull"><div class="tw-dfn"></div><div class="tw-dft"></div><button class="tw-btn tw-dfx">とじる</button></div>');
              big.querySelector('.tw-dfn').innerHTML = `${esc(name)}${role ? `<small>${esc(role)}</small>` : ''}`;
              big.querySelector('.tw-dft').textContent = text;
              big.querySelector('.tw-dfx').onclick = e2 => { e2.stopPropagation(); big.remove(); if (dialog) dialog._full = null; };
              big.onclick = e2 => e2.stopPropagation();
              root.appendChild(big); dialog._full = big;
            };
            ch.prepend(eb);
          }
        }
      }, tickMs);
      dialog.onclick = () => { if (i < chars.length) { typing?.stop(); i = chars.length - 1; } };
      dialog._stop = () => { clearInterval(tick); typing?.stop(); stopVoice?.(); };
    },
    // 会話は閉じないまま、「ひろいもの」を受け取った直後だけ、枠の外をタップして閉じられるようにする
    closeOnOutside(after) {
      const d = dialog; if (!d) return;
      const fn = e => { if (dialog !== d) { document.removeEventListener('pointerdown', fn, true); return; } if (d.contains(e.target)) return; document.removeEventListener('pointerdown', fn, true); e.stopPropagation(); e.preventDefault(); this.closeDialog(); try { after && after(); } catch (x) { } };
      setTimeout(() => { if (dialog === d) document.addEventListener('pointerdown', fn, true); }, 300);
    },
    closeDialog() { if (dialog) { dialog._stop(); if (dialog._rs) removeEventListener('resize', dialog._rs); dialog._full?.remove(); dialog.remove(); dialog = null; document.body.classList.remove('tw-talking'); bus.emit('ui:dialogClosed'); } },
    // 頭の上の名前と吹き出し
    tag(id, name, me = false) {
      if (tags.has(id)) return;
      const el = h(`<div class="tw-label${me ? ' me' : ''}"></div>`); el.textContent = name; labels.appendChild(el);
      tags.set(id, { el, bubble: null, until: 0 });
    },
    untag(id) { const t = tags.get(id); if (t) { t.el.remove(); t.bubble?.remove(); tags.delete(id); } },
    say(id, text, sec = 3.5) {
      const t = tags.get(id); if (!t) return;
      t.bubble?.remove(); t.bubble = h('<div class="tw-bubble"></div>'); t.bubble.textContent = text; labels.appendChild(t.bubble); t.until = performance.now() + sec * 1000;
    },
    // pos: id → {x,y,visible}(画面座標)
    placeTags(pos) {
      const now = performance.now(), dt = Math.min(0.1, (now - (ptLast || now)) / 1000); ptLast = now;
      for (const [id, t] of tags) {
        const p = pos.get(id);
        const vis = p && p.visible;
        // 住人が押し出されて細かく動いても、名前とふきだしがゆれないよう、画面上の位置をなめらかにする(大きく動くときは、すばやく追いかける)
        if (vis) {
          if (t.sx === undefined) { t.sx = p.x; t.sy = p.y; }
          else { const dx = p.x - t.sx, dy = p.y - t.sy, k = 1 - Math.exp(-dt * (9 + Math.hypot(dx, dy) * 0.5)); t.sx += dx * k; t.sy += dy * k; }
        } else t.sx = undefined;
        t.el.style.display = vis && p.showName ? '' : 'none';
        if (vis) t.el.style.transform = `translate(${t.sx}px,${t.sy}px) translate(-50%,-100%)`;
        if (t.bubble) {
          if (now > t.until) { t.bubble.remove(); t.bubble = null; continue; }
          t.bubble.style.display = vis ? '' : 'none';
          if (vis) t.bubble.style.transform = `translate(${t.sx}px,${t.sy - 24}px) translate(-50%,-100%)`;
        }
      }
    },
    panel(html, onClick, opt = {}) {
      this.closePanel();
      panel = h(`<div class="tw-panel"><div class="tw-card">${html}</div></div>`);
      panel.onclick = e => {
        if (e.target === panel) {   // 外をタップ=とじる。ただし会話(sticky)と、入力の途中のときは閉じない
          if (opt.sticky) return;
          if (!opt.outside && [...panel.querySelectorAll('textarea,input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button])')].some(i => String(i.value || '').trim())) { try { this.toast('入力があるので「とじる」ボタンで閉じてね'); } catch (e2) { } return; }
          return this.closePanel();
        }
        onClick?.(e, panel);
      };
      root.appendChild(panel);
      return panel;
    },
    closePanel() { if (panel) { panel.remove(); panel = null; bus.emit('ui:panelClosed'); } },
    // 最初の画面:キャラを選んで名前を決める
    title({ look, name, intro = false, first = false }, onStart) {
      const el = h(`<div class="tw-title"><div class="tw-logo"><img src="${LOGO.town}" alt="かまってチャンクTOWN"></div><div class="tw-sub">パステルの町で、くらしてみよう</div><div class="tw-looks"></div><input class="tw-name" maxlength="8" placeholder="なまえ"><button class="tw-btn tw-start">町へ出かける</button><div class="tw-ver" style="position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 62px);font:bold 12px/1 monospace;color:#fff;background:rgba(220,40,80,.85);padding:4px 9px;border-radius:8px;pointer-events:none;white-space:nowrap">ver ${typeof __BUILD__ === 'string' ? __BUILD__ : 'dev'}</div><div class="tw-hint">PC:WASD で移動・ドラッグで見まわす・E で話す<br>スマホ:左側をなぞって移動・右側で見まわす</div></div>`);
      if (first) {   // はじめての導入: ロゴは最後に出すので、ここでは名前とすがただけ
        el.querySelector('.tw-logo').remove(); el.querySelector('.tw-sub').remove(); el.querySelector('.tw-ver')?.remove(); el.querySelector('.tw-hint')?.remove();
        el.querySelector('.tw-start').textContent = 'これで決定！';
        const hd = document.createElement('h2'); hd.textContent = 'あなたのことを教えてね'; hd.style.cssText = 'margin:0 0 4px;font-size:22px;color:inherit';
        el.prepend(hd);
      }
      if (intro) {
        el.style.overflowY = 'auto'; el.style.justifyContent = 'safe center';
        const greeting = document.createElement('p'); greeting.className = 'tw-arrival'; greeting.textContent = first ? 'すがたを えらんで、名前を入れてね。' : 'ここはかまってチャンクTOWN。今から君は、街の住人の一人として過ごせるよ。まずは名前を入れてね。';
        greeting.style.cssText = 'max-width:340px;margin:12px 20px;font-size:18px;line-height:1.7;text-align:left;color:inherit';
        el.querySelector('.tw-looks').before(greeting);
        el.querySelector('.tw-name').setAttribute('aria-label', '町で使う名前');
      }
      const box = el.querySelector('.tw-looks');
      let sel = look;
      LOOK_IDS.forEach(id => {
        const L = LOOKS[id];
        const b = h(`<button class="tw-look${id === sel ? ' on' : ''}"><i style="background:#${hex(L.hair)};--sk:#${hex(L.skin)}"></i>${L.name}</button>`);
        b.onclick = () => { sel = id; box.querySelectorAll('.tw-look').forEach(x => x.classList.remove('on')); b.classList.add('on'); if (!inp.value || LOOK_IDS.some(k => LOOKS[k].name === inp.value)) inp.value = L.name; bus.emit('sfx', 'tap'); };
        box.appendChild(b);
      });
      const inp = el.querySelector('.tw-name'); inp.value = name || (intro ? '' : LOOKS[sel].name);
      inp.addEventListener('keydown', e => e.stopPropagation());
      el.querySelector('.tw-start').onclick = () => { if (intro && !inp.value.trim()) { inp.focus(); return; } el.remove(); onStart({ look: sel, name: (inp.value.trim() || LOOKS[sel].name).slice(0, 8) }); };
      root.appendChild(el);
    },
    dispose() { this.closeDialog(); this.closePanel(); toastEl?.remove(); [top, labels, action, emotes].forEach(e => e.remove()); },
  };
}
const hex = n => n.toString(16).padStart(6, '0');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
