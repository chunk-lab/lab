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
.cb-chase .kind{font-size:13px;margin-bottom:2px}.cb-chase .note{font-size:12px;color:#c8d8e9;line-height:1.6}
.cb-chase .shade{display:flex;align-items:center;justify-content:center;background:#07172bc9;padding:12px;z-index:4}
.cb-chase .sheetx{width:100%;max-height:100%;overflow:auto;touch-action:pan-y;background:#10243e;border:1px solid #8cc4ff42;border-radius:23px;padding:18px;text-align:center;box-shadow:0 12px 45px #0004}
.cb-chase .sheetx h2{margin:6px 0 10px;color:white;font:1000 22px/1.25 system-ui}.cb-chase .sheetx p{margin:8px 0 14px}
.cb-chase .sheetx .row button{flex:1}.cb-chase .sheetx .row .resume{flex:0 0 auto}
.cb-chase .map{display:block;width:min(100%,52cqh);aspect-ratio:140/148;border-radius:14px;margin:10px auto;touch-action:none}
.cb-chase .wide{width:100%;margin-top:9px}
.cb-chase .hud{background:linear-gradient(#07172980,transparent 20%,transparent 80%,#06142a6b)}
.cb-chase .edge{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .5s;box-shadow:inset 0 0 26cqw 9cqw #d0072f}
.cb-chase .dusk{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity 5s;background:linear-gradient(#ff2a0a8c,#ff7a1e3d 48%,transparent 70%)}.cb-chase .last .dusk{opacity:1}
.cb-chase .mini{position:absolute;top:var(--hi);left:3%;width:33cqw;height:33cqw;max-width:170px;max-height:170px;padding:0;border-radius:18px;overflow:hidden;border:2px solid #8fd2ffb0;background:#12304b;min-height:0}.cb-chase .mini canvas{display:block;width:100%;height:100%}
.cb-chase .pause{position:absolute;top:var(--hi);right:3%;width:42px;padding:0}
.cb-chase .info{position:absolute;top:var(--hi);left:calc(3% + min(33cqw,170px));right:calc(3% + 42px);text-align:center;pointer-events:none}
.cb-chase .clock{font:1000 34px/1.1 Arial;letter-spacing:1px;text-shadow:0 2px 5px #000a;font-variant-numeric:tabular-nums}.cb-chase .last .clock{color:#ffda54}
.cb-chase .stats{display:inline-flex;gap:9px;margin-top:4px;padding:5px 12px;border-radius:18px;background:#07172be3;font-size:13px;white-space:nowrap}
.cb-chase .radio{padding:9px 13px;border-radius:16px;background:#0a2b33ee;border-left:6px solid var(--mint);text-align:left;pointer-events:none;animation:ch-in .22s}
.cb-chase .radio.h{background:#3a0c1cee;border-color:var(--red)}.cb-chase .radio.p{background:#3d3208ee;border-color:var(--gold)}
.cb-chase .radio small{display:block;font:900 11px system-ui;letter-spacing:.08em;color:var(--mint)}.cb-chase .radio.h small{color:#ff93a8}.cb-chase .radio.p small{color:var(--gold)}
.cb-chase .radio b{display:block;font:900 19px/1.25 Arial,sans-serif}
.cb-chase .feed{position:absolute;top:calc(var(--hi) + min(33cqw,170px) + 8px);left:3%;right:3%;display:grid;gap:7px;pointer-events:none}.cb-chase .goal{display:block;width:100%;padding:7px 13px 9px;border-radius:16px;background:var(--gold);color:var(--ink);text-align:left;pointer-events:auto}.cb-chase .goal small{margin:0;font:900 11px system-ui;letter-spacing:.04em}.cb-chase .goal b{display:block;font:900 19px/1.25 Arial,sans-serif}.cb-chase .rev .clock{color:var(--mint);font-size:44px}.cb-chase .rev .radar,.cb-chase .rev .mini~.stam{opacity:.25}
.cb-chase .big{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;text-align:center;padding:0 5% 12%;animation:ch-pop .32s}
.cb-chase .big b{font:1000 italic 15cqw/1 Arial;letter-spacing:-.04em;color:white;text-shadow:0 4px #15203a,0 0 22px #000a;transform:skew(-8deg)}.cb-chase .big.red b{color:#ff3d5c;-webkit-text-stroke:2px white}.cb-chase .big.gold b{color:var(--gold)}.cb-chase .big.mint b{color:var(--mint)}
.cb-chase .big span{margin-top:12px;font:900 23px/1.3 Arial,system-ui;background:#07172be8;padding:10px 16px;border-radius:14px}
.cb-chase .big.band{background:linear-gradient(transparent 27%,#07172bd9 32%,#07172bd9 66%,transparent 71%)}
.cb-chase .flash{position:absolute;inset:0;pointer-events:none;animation:ch-flash .55s forwards}
.cb-chase .state{position:absolute;bottom:calc(var(--low) + 192px);left:50%;transform:translateX(-50%);padding:6px 15px;border-radius:16px;font-size:14px;white-space:nowrap;background:#07172be3;pointer-events:none}.cb-chase .state.bad{background:#d81c43}.cb-chase .state.look{background:#e07c10}
.cb-chase .arrow{position:absolute;top:40%;left:50%;margin-left:-23px;font:900 44px Arial;color:var(--gold);text-shadow:0 1px 6px #000;pointer-events:none}
.cb-chase .stick,.cb-chase .dash,.cb-chase .hand{position:absolute;border-radius:50%;display:grid;place-items:center;border:2px solid #fffc;background:#0714265e;color:white;box-shadow:inset 0 0 12px #fff3}
.cb-chase .stick,.cb-chase .dash{bottom:calc(var(--low) + 34px)}
.cb-chase .stick{width:98px;height:98px;left:7%}.cb-chase .stick i{display:block;width:46px;height:46px;background:#fff9;border:2px solid white;border-radius:50%}
.cb-chase .dash{right:6%;width:86px;height:86px;padding:0;background:#0b273cd4;color:var(--mint);font:1000 italic 19px Arial}
.cb-chase .dash.on{background:var(--mint);color:var(--ink)}.cb-chase .dash.off{color:#ff93a8;font-size:14px;font-style:normal}
.cb-chase .hand{right:calc(6% + 78px);bottom:calc(var(--low) + 96px);width:88px;height:88px;padding:0;background:var(--gold);color:var(--ink);font:1000 14px/1.2 system-ui;white-space:pre-line;animation:ch-pop .2s}.cb-chase .hand.red{background:var(--red);color:white}
.cb-chase .radar{position:absolute;bottom:calc(var(--low) + 130px);right:4%;padding:0 11px;background:#112644ed;font-size:12px}
.cb-chase .stam{position:absolute;bottom:var(--low);left:12%;width:76%;height:12px;border-radius:6px;background:#142038;overflow:hidden;pointer-events:none}.cb-chase .stam i{display:block;height:100%;background:var(--mint);transform-origin:left}.cb-chase .stam.low i{background:var(--red)}
.cb-chase .cell{position:absolute;left:4%;right:4%;bottom:calc(var(--low) + 6px);background:#10243ef5;border:1px solid #8cc4ff42;border-radius:22px;padding:14px;text-align:center}.cb-chase .cell h2{margin:0 0 4px;font:1000 19px/1.3 system-ui}.cb-chase .cell .en{font:900 19px/1.3 Arial;min-height:1.3em;margin:6px 0;color:#ffb3c2}
.cb-chase .options{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}.cb-chase .options button{font-size:14px;padding:0 6px}.cb-chase .options .ok{background:var(--mint);color:var(--ink)}.cb-chase .options .ng{background:var(--red)}
.cb-chase .rules{text-align:left;color:#d9ebff;font-size:14px;line-height:1.65}.cb-chase .rules p{margin:7px 0}.cb-chase strong{color:var(--gold)}
.cb-chase .result{font:1000 italic 12cqw/1 Arial;color:var(--mint);margin:14px 0}.cb-chase .result.bad{color:#ff5d77}
.cb-chase .heard{text-align:left;max-height:30cqh;overflow:auto;touch-action:pan-y}.cb-chase .heard button{display:block;width:100%;text-align:left;margin:6px 0;padding:8px 13px;border-radius:13px;font:800 15px/1.35 Arial,system-ui;touch-action:pan-y}.cb-chase .heard small{display:inline;font:700 12px system-ui;letter-spacing:0;color:#bcd2e6}
.cb-chase .rotate{display:none}
@keyframes ch-in{from{transform:translateY(-10px);opacity:0}}@keyframes ch-pop{from{transform:scale(.7);opacity:0}}@keyframes ch-flash{from{opacity:.75}to{opacity:0}}
@container (aspect-ratio > 4/5){.cb-chase .rotate{display:grid;place-items:center;background:var(--ink);position:absolute;inset:0;z-index:20}}
@media(orientation:landscape) and (pointer:coarse){.cb-chase .rotate{display:grid;place-items:center;background:var(--ink);position:absolute;inset:0;z-index:20}}
.cb-chase .cere{position:absolute;inset:0;overflow:hidden;--row:min(46px,5.2cqh)}.cb-chase .many{--row:min(40px,4.5cqh)}.cb-chase .many .call{top:33%}
.cb-chase .cere:before{content:"";position:absolute;inset:0;background:linear-gradient(#0a0f2ccc,#0a0f2c00 22%,#0a0f2c00 36%,#070a22f0 50%)}
.cb-chase .rays{position:absolute;left:50%;top:27%;width:220cqw;height:220cqw;margin:-110cqw;background:repeating-conic-gradient(#ffd84d26 0 7deg,#0000 7deg 20deg);mask:radial-gradient(#000 8%,#0000 58%);-webkit-mask:radial-gradient(#000 8%,#0000 58%);animation:ch-spin 26s linear infinite}
.cb-chase .flashin{position:absolute;inset:0;background:#fff;animation:ch-flash .7s forwards;pointer-events:none}
.cb-chase .ctitle{position:absolute;top:calc(var(--hi) - 2px);left:0;right:0;text-align:center}.cb-chase .ctitle b{display:block;font:1000 italic 12.5cqw/1 Arial;letter-spacing:-.03em;color:#fff;-webkit-text-stroke:8px #ff2f5e;text-shadow:0 4px #ff2f5e,0 9px 18px #000a;transform:skew(-8deg);animation:ch-pop .4s}
.cb-chase .ctitle span{display:flex;flex-wrap:wrap;justify-content:center;gap:5px;margin-top:9px}.cb-chase .ctitle i{font:900 13px system-ui;background:#0a0f2ce0;border:1px solid #ffda5488;color:#ffe68a;border-radius:20px;padding:4px 11px}
.cb-chase .call{position:absolute;top:39.6%;left:0;right:0;text-align:center;pointer-events:none;animation:ch-stamp .38s cubic-bezier(.2,1.6,.4,1)}.cb-chase .call b,.cb-chase .call span,.cb-chase .ctitle b{paint-order:stroke fill}.cb-chase .call b{display:inline-block;font:1000 italic 15cqw/.9 Arial;color:#dfe9ff;-webkit-text-stroke:7px #101a3c;text-shadow:0 4px #101a3c,0 0 22px #000}.cb-chase .call sup{font-size:.45em}.cb-chase .call span{display:inline-block;margin-left:3cqw;font:1000 8.5cqw/1 system-ui;color:#fff;-webkit-text-stroke:6px #101a3c;text-shadow:0 3px #101a3c,0 0 16px #000}
.cb-chase .call.gold b{color:#ffd21f;font-size:20cqw;-webkit-text-stroke:8px #7a2b00;text-shadow:0 5px #c44a00,0 0 30px #ffb300}.cb-chase .call.gold span{color:#fff3b0;font-size:10cqw}.cb-chase .call.wait b{font-size:12cqw;color:#ff5d83}
.cb-chase .call:empty{animation:none}
.cb-chase .table{position:absolute;left:3%;right:3%;bottom:calc(var(--low) + 2px)}
.cb-chase .rows{display:grid;gap:4px}
.cb-chase .line{display:grid;grid-template-columns:9cqw var(--row) 1fr auto 24cqw;align-items:center;gap:2cqw;height:var(--row);padding:0 3.2cqw 0 1cqw;border-radius:11px;background:linear-gradient(90deg,#24346fee,#111b41ee);border-left:5px solid #6f86d6;visibility:hidden;overflow:hidden}
.cb-chase .line.shown{visibility:visible;animation:ch-slam .3s cubic-bezier(.2,1.4,.4,1)}
.cb-chase .line em{font:1000 italic 6.4cqw Arial;text-align:center;color:#c3d0ff}.cb-chase .line img{height:calc(var(--row) - 3px);width:var(--row);object-fit:cover;object-position:50% 12%;border-radius:9px}.cb-chase .line u{text-decoration:none;font-size:22px;text-align:center}
.cb-chase .line b{font:900 4.5cqw system-ui;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cb-chase .line small{display:block;font:800 11px system-ui;letter-spacing:0;color:#a9badf;white-space:nowrap}.cb-chase .line strong{font:1000 italic 5.4cqw Arial;text-align:right;color:#fff;font-variant-numeric:tabular-nums}
.cb-chase .r1{background:linear-gradient(90deg,#d98a00ee,#6b3400ee);border-color:#ffe066}.cb-chase .r1 em,.cb-chase .r1 strong{color:#fff3a6}.cb-chase .r1 small{color:#ffe0a0}.cb-chase .r2{background:linear-gradient(90deg,#7488adee,#35415fee);border-color:#eef4ff}.cb-chase .r3{background:linear-gradient(90deg,#a85a26ee,#4c2616ee);border-color:#ffb27a}
.cb-chase .mine{outline:3px solid var(--mint);outline-offset:-3px}.cb-chase .mine b{color:var(--mint)}.cb-chase .glow{animation:ch-glow 1s ease-in-out infinite alternate!important}
.cb-chase .foot{display:grid;grid-template-columns:1fr .7fr 1.2fr;gap:7px;margin-top:9px;visibility:hidden}.cb-chase .over .foot{visibility:visible;animation:ch-in .3s}.cb-chase .foot button{min-height:48px;padding:0 4px;font-size:15px}
.cb-chase .paperfall{position:absolute;inset:0;pointer-events:none;overflow:hidden}.cb-chase .paperfall i{position:absolute;top:-4%;width:9px;height:15px;animation:ch-fall 2.6s linear infinite}
@keyframes ch-spin{to{transform:rotate(360deg)}}@keyframes ch-stamp{from{transform:scale(2.4);opacity:0}}@keyframes ch-slam{from{transform:translateX(105%) skewX(-18deg)}}@keyframes ch-glow{to{box-shadow:0 0 20px 3px var(--mint)}}@keyframes ch-fall{to{transform:translateY(108cqh) rotate(900deg)}}
`;
