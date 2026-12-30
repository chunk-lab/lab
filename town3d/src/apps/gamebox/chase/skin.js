export const skin = `
.cb-chase{position:absolute;inset:0;isolation:isolate;overflow:hidden;background:#081426;user-select:none;touch-action:none;color:white;font:800 14px/1.4 system-ui,sans-serif;--mint:#5bf9d4;--gold:#ffda54;--red:#ff4868;--ink:#071627;--low:max(15px,env(safe-area-inset-bottom));--hi:max(14px,env(safe-area-inset-top))}
.cb-chase *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
.cb-chase .stage{position:absolute;height:100%;width:min(100%,69vh);max-width:560px;left:50%;transform:translateX(-50%);overflow:hidden;container-type:size}
.cb-chase button{font:inherit;border:0;cursor:pointer;color:inherit;min-height:42px;padding:0 14px;border-radius:22px;background:#0b172bea;touch-action:none;box-shadow:0 2px 0 #0003}
.cb-chase button:active{transform:scale(.96)}.cb-chase button:disabled{opacity:.56}
.cb-chase .go{background:var(--mint);color:var(--ink)}
.cb-chase .danger{background:var(--red);color:white}
.cb-chase [hidden]{display:none!important}
.cb-chase .ui,.cb-chase .cover,.cb-chase .hud,.cb-chase .shade{position:absolute;inset:0}
.cb-chase .cover{background:linear-gradient(0deg,#081426 3%,#081426e8 23%,transparent 55%),linear-gradient(115deg,#051427b3,transparent 55%);display:flex;flex-direction:column;padding:var(--hi) 6% var(--low)}
.cb-chase .row{flex-wrap:nowrap;display:flex;align-items:center;justify-content:space-between;gap:7px}
.cb-chase .stamp{font:900 11px Arial;letter-spacing:2px;color:var(--mint);background:var(--ink);padding:8px 12px;transform:skew(-9deg)}
.cb-chase .ch-logo{margin-top:4cqh;transform:rotate(-6deg) skew(-9deg);font:1000 clamp(42px,15cqw,82px)/.84 Arial,sans-serif;color:white;text-shadow:0 4px #15203a,0 7px #061123;letter-spacing:-.06em;-webkit-text-stroke:1px currentColor}
.cb-chase .ch-logo b{color:var(--gold);display:block}.cb-chase .ch-logo small{font:1000 4.7cqw system-ui;letter-spacing:.11em;display:inline-block;padding:5px 11px;background:var(--ink);text-shadow:none;-webkit-text-stroke:0}
.cb-chase .bottom{margin-top:auto;text-align:center}
.cb-chase .choice{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0}
.cb-chase .choice button{height:clamp(65px,11cqh,97px);border-radius:18px;font-size:5.2cqw;font-weight:1000;box-shadow:0 5px #0006}
.cb-chase button small{display:block;font:900 11px Arial;letter-spacing:2px;margin-top:4px}
.cb-chase .timepick{display:flex;justify-content:center;gap:5px;margin:9px auto}
.cb-chase .timepick button{background:#ffffff20;min-height:36px}.cb-chase button.sel{background:white;color:var(--ink)}
.cb-chase .note{font-size:12px;color:#c8d8e9;line-height:1.6}
.cb-chase .shade{display:flex;align-items:center;justify-content:center;background:#07172bc9;padding:12px;z-index:4}
.cb-chase .sheetx{width:100%;max-height:100%;overflow:auto;touch-action:pan-y;background:#10243e;border:1px solid #8cc4ff42;border-radius:23px;padding:18px;text-align:center;box-shadow:0 12px 45px #0004}
.cb-chase .sheetx h2{margin:6px 0 10px;color:white;font:1000 22px/1.25 system-ui}.cb-chase .sheetx p{margin:8px 0 14px}
.cb-chase .sheetx .row button{flex:1}.cb-chase .sheetx .row .resume{flex:0 0 auto}
.cb-chase .map{display:block;width:min(100%,52cqh);aspect-ratio:140/148;border-radius:14px;margin:10px auto;touch-action:none}
.cb-chase .wide{width:100%;margin-top:9px}
.cb-chase .hud{background:linear-gradient(#07172990,transparent 22%,transparent 78%,#06142a6b)}
.cb-chase .top{position:absolute;top:var(--hi);left:4%;right:4%;text-align:center}
.cb-chase .clock{font:1000 32px/1 Arial;letter-spacing:1px;text-shadow:0 2px 5px #000a;font-variant-numeric:tabular-nums}
.cb-chase .stats,.cb-chase .notice,.cb-chase .alarm{display:table;margin:6px auto 0;padding:5px 12px;border-radius:18px;background:#07172be3;font-size:12px}
.cb-chase .alarm{background:#d81c43;color:white;font-size:15px;border:2px solid white}
.cb-chase .notice{background:#ffdc55;color:#0b1c30}
.cb-chase .arrow{position:absolute;top:37%;left:50%;margin-left:-23px;font:900 44px Arial;color:var(--gold);text-shadow:0 1px 6px #000}
.cb-chase .stick,.cb-chase .dash{position:absolute;bottom:calc(var(--low) + 45px);border-radius:50%;display:grid;place-items:center;border:2px solid #fffc;background:#0714265e;color:white;box-shadow:inset 0 0 12px #fff3}
.cb-chase .stick{width:98px;height:98px;left:7%}.cb-chase .stick i{display:block;width:46px;height:46px;background:#fff9;border:2px solid white;border-radius:50%}
.cb-chase .dash{right:7%;width:86px;height:86px;background:#0b273cd4;color:var(--mint);font:1000 italic 19px Arial}
.cb-chase .dash:active{background:var(--mint);color:var(--ink)}
.cb-chase .radar{position:absolute;bottom:calc(var(--low) + 147px);right:5%;background:#112644ed;font-size:12px}
.cb-chase .stam{position:absolute;bottom:var(--low);left:12%;width:76%;height:10px;border-radius:5px;background:#142038;overflow:hidden}
.cb-chase .stam i{display:block;height:100%;background:var(--mint);transform-origin:left}
.cb-chase .task{position:absolute;bottom:calc(var(--low) + 150px);left:5%;color:var(--gold)}
.cb-chase .word{position:absolute;bottom:calc(var(--low) + 18px);left:50%;transform:translateX(-50%);text-align:center;color:var(--gold);text-shadow:0 1px 4px #000;font:1000 21px Arial}
.cb-chase .phrase{font-size:21px;line-height:1.6;margin:14px 0}.cb-chase .phrase em{color:var(--gold)}
.cb-chase .options{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0}.cb-chase .options button{font-size:18px}
.cb-chase .rules{text-align:left;color:#d9ebff;font-size:14px;line-height:1.7}.cb-chase strong{color:var(--gold)}
.cb-chase .result{font:1000 italic 10cqw/1 Arial;color:var(--mint);margin:16px 0}
.cb-chase .rotate{display:none}
@container (aspect-ratio > 4/5){.cb-chase .rotate{display:grid;place-items:center;background:var(--ink);position:absolute;inset:0;z-index:20}}
@media(orientation:landscape) and (pointer:coarse){.cb-chase .rotate{display:grid;place-items:center;background:var(--ink);position:absolute;inset:0;z-index:20}}
`;
