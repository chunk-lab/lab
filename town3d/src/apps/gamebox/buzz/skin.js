// ワードバズの見た目。色: 濃紺・熱い赤・金・水色。文字盤はLED風
export const skin = `
.wbz{position:absolute;inset:0;background:#03041a;color:#fff;user-select:none;-webkit-user-select:none;touch-action:manipulation;isolation:isolate;font:800 16px/1.35 system-ui,"Hiragino Kaku Gothic ProN",sans-serif}
.wbz *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
.wbz button{border:0;color:inherit;cursor:pointer;font:inherit;touch-action:manipulation;padding:0;background:none}
.wbz button:active{filter:brightness(1.18);translate:0 2px}
.wbz button:disabled{cursor:default}
.wbz .showtime{position:absolute;inset:max(env(safe-area-inset-top),0px) 0 max(env(safe-area-inset-bottom),0px);margin:auto;max-width:min(61vh,540px);container-type:size;overflow:hidden;background:#05061a}
.wbz .stage3{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.wbz .arena,.wbz .fx{position:absolute;inset:0}
.wbz .fx{pointer-events:none;z-index:10;overflow:hidden}
.wbz .shade{position:absolute;left:0;right:0;pointer-events:none}
.wbz .shade.top{top:0;height:22%;background:linear-gradient(#03041ae0,#03041a00)}
.wbz .shade.low{bottom:0;height:40%;background:linear-gradient(#03041a00,#03041a99)}
.wbz .corner{position:absolute;z-index:3;top:1.4%;left:3%;background:#03041ab0;border:2px solid #19e3ff;border-radius:50%;width:10.5cqw;height:10.5cqw;font-size:6cqw}
.wbz .help{left:auto;right:3%;font-size:5cqw}
.wbz .title{position:absolute;top:2.6%;width:100%;text-align:center;transform:rotate(-5deg);font:italic 1000 17cqw/.86 "Arial Black",Arial,system-ui;letter-spacing:-.8cqw;pointer-events:none}
.wbz .title b{display:block;color:#fff;-webkit-text-stroke:1.7cqw #0b1b8f;paint-order:stroke fill;filter:drop-shadow(0 1cqw 0 #19e3ff)}
.wbz .title .z{font-size:24cqw;color:#ffd400;-webkit-text-stroke-color:#c2002f;filter:drop-shadow(0 1.2cqw 0 #ff5a00) drop-shadow(0 0 4cqw #ff2d55);animation:wbBeat .91s infinite}
.wbz .title small{display:block;font:italic 900 3.4cqw/1.6 Arial;letter-spacing:.5cqw;color:#ffe98a;text-shadow:0 1px 4px #000}
.wbz .title i{display:inline-block;margin-top:1.6cqw;padding:.2cqw 4cqw;background:#ff2d55;font:1000 4.4cqw/1.5 system-ui;letter-spacing:.8cqw;transform:skewX(-10deg)}
@keyframes wbBeat{0%,60%{scale:1}10%{scale:1.05}}
.wbz .lobby{position:absolute;left:3%;right:3%;bottom:1.6%;display:flex;flex-direction:column;gap:1.25cqh}
.wbz .road{display:flex;justify-content:center;align-items:center;gap:1.6cqw;font-size:4.3cqw}
.wbz .road span{padding:.5cqh 2.6cqw;background:#101a5c;border:2px solid #19e3ff;border-radius:2cqw;font-weight:1000}
.wbz .road .crown{background:linear-gradient(#fff27a,#ffb300);border-color:#fff;color:#4a1500}
.wbz .road u{text-decoration:none;color:#ff2d55;font-size:3.4cqw}
.wbz .chips{display:grid;grid-template-columns:repeat(8,1fr);gap:.8cqw}
.wbz .chip2{position:relative;text-align:center;min-width:0;background:linear-gradient(#1b2574e6,#0a0f3ae6);border:.55cqw solid var(--c);border-radius:2cqw;padding:.3cqh 0;transition:opacity .4s,filter .4s}
.wbz .chip2 img{display:block;width:8cqw;height:8cqw;margin:0 auto;border-radius:50%;object-fit:cover;background:#fff}
.wbz .chip2 span{display:block;white-space:nowrap;overflow:hidden;font-size:2.75cqw;line-height:1.5}
.wbz .chip2 em{display:block;font:1000 2.7cqw/1.25 Arial;color:#ffd400;min-height:1.25em}
.wbz .lobby .chip2 em{display:none}
.wbz .chip2 s{text-decoration:none;color:#54609f}
.wbz .chip2.me{background:linear-gradient(#0b7fb8,#0a2b6b);box-shadow:0 0 2cqw #19e3ff}
.wbz .chip2.safe{background:linear-gradient(#ffd400,#ff8a00);color:#3b1400;border-color:#fff;box-shadow:0 0 3cqw #ffb300}
.wbz .chip2.safe em{color:#b3002d}
.wbz .chip2.dead{filter:grayscale(1);opacity:.28}
.wbz .chip2.tapped{border-color:#fff;box-shadow:0 0 0 .8cqw #ff2d55,0 0 5cqw #ff2d55;z-index:2;scale:1.13}
.wbz .n4{grid-template-columns:repeat(4,1fr);padding:0 6cqw}.wbz .n2{grid-template-columns:repeat(2,1fr);gap:26cqw;padding:0 9cqw}
.wbz .n4 img{width:9.4cqw;height:9.4cqw}.wbz .n2 img{width:10cqw;height:10cqw}.wbz .n4 span,.wbz .n2 span{font-size:3.3cqw}.wbz .n4 em,.wbz .n2 em{font-size:4cqw}
.wbz .c0{--c:#19c8ff}.wbz .c1{--c:#ff3d6e}.wbz .c2{--c:#2fe08a}.wbz .c3{--c:#ffa21f}.wbz .c4{--c:#b36bff}.wbz .c5{--c:#ffe03d}.wbz .c6{--c:#ff7ad9}.wbz .c7{--c:#6fa8ff}
.wbz .modes{display:grid;grid-template-columns:1.1fr 1fr;gap:1.6cqw}
.wbz .modes button{display:flex;align-items:center;justify-content:center;gap:1.2cqw;height:5.8cqh;border-radius:2cqw;background:#101a5c;border:2px solid #4c62d8;font-size:4.1cqw}
.wbz .modes small{font-size:2.8cqw;background:#2fe0ae;color:#031e36;border-radius:1cqw;padding:.4cqw 1cqw}
.wbz .modes [aria-pressed=true]{color:#0b1450;background:#fff;border-color:#19e3ff;box-shadow:0 0 3cqw #19e3ff}
.wbz .levels{display:grid;grid-template-columns:repeat(4,1fr);gap:1.6cqw;font-size:4cqw}
.wbz .levels button{height:5.6cqh;border-radius:2cqw;background:#101a5c;border:2px solid #4c62d8}
.wbz .levels .on{background:#fff;color:#0b1450;border-color:#19e3ff;box-shadow:0 0 3cqw #19e3ff}
.wbz .gold{display:block;position:relative;overflow:hidden;background:linear-gradient(#fff27a,#ffc400 55%,#ff9500);border:.8cqw solid #fff;border-radius:3cqw;color:#4a1200;font-size:7cqw;font-weight:1000;box-shadow:0 .8cqh 0 #b3260c,0 0 6cqw #ff7a00;min-height:8cqh;padding:0 5cqw}
.wbz .gold:not(:disabled):after{content:"";position:absolute;inset:0 auto 0 -40%;width:26%;background:#fff9;transform:skewX(-20deg);animation:wbShine 2.2s infinite}
@keyframes wbShine{55%,to{left:130%}}
.wbz .gold:disabled{filter:grayscale(.7);font-size:4.6cqw}
.wbz .caption{text-align:center;font-size:3.9cqw;color:#cfe6ff;padding-top:.4cqh}
.wbz .hud{position:absolute;top:.8%;left:2%;right:2%}
.wbz .hud .chips{margin-top:.9cqh}
.wbz .stagename{font:italic 1000 6.4cqw/5cqh "Arial Black",Arial;color:#ffd400;-webkit-text-stroke:1cqw #a80030;paint-order:stroke fill}
.wbz .seats{position:absolute;top:0;right:14cqw;height:5cqh;display:flex;align-items:center;gap:1cqw;font-size:3.7cqw}
.wbz .seats b{color:#ffd400;font:1000 6.4cqw Arial;margin:0 .4cqw}
.wbz .seats i{width:3.4cqw;height:3.4cqw;border-radius:50%;border:.5cqw solid #ffd400;background:#03041a}
.wbz .seats .full{background:#ffd400;box-shadow:0 0 2cqw #ffd400}
.wbz .pause{position:absolute;top:0;right:0;width:11cqw;height:5cqh;font:1000 4cqw Arial;background:#03041ab0;border:2px solid #19e3ff;border-radius:2cqw}
.wbz .actions:has(.reveal),.wbz .actions:has(.next){background:linear-gradient(#03041a00,#03041acc 6% 40%,#03041a55)}
.wbz .battle{position:absolute;bottom:6cqh;width:84%;left:8%;padding:.8cqh 0;border-radius:9cqw;background:#03041ab0;font-size:4.8cqw;text-shadow:0 2px 6px #000}
.wbz .speech{position:absolute;top:18.5%;text-align:center;width:100%;z-index:3;pointer-events:none}
.wbz .speech b{display:inline-block;padding:.5cqh 4cqw;background:#fff;border-radius:5cqw;color:#0b1450;font-size:4.2cqw;box-shadow:0 .5cqh #ff2d55}
.wbz .board{position:absolute;top:36%;height:28%;left:3%;right:3%;border:1cqw solid #fff;border-radius:3cqw;background:radial-gradient(#ffffff0d 1px,transparent 1.6px) 0 0/6px 6px,linear-gradient(#0b1450f5,#060a30f5);box-shadow:0 0 0 1cqw #ff2d55,0 0 7cqw #ff2d5599;display:grid;grid-template-rows:18% 54% 18% 10%;overflow:hidden;animation:wbIn .35s}
@keyframes wbIn{from{transform:scaleY(.05)}}
.wbz .meta{background:linear-gradient(90deg,#ff2d55,#c9004a);display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:0 2.6cqw;font-size:3.8cqw;white-space:nowrap}
.wbz .meta b{grid-column:3;text-align:right;color:#ffe95c;font:1000 6.4cqw Arial}.wbz .meta small{font-size:3.4cqw}
.wbz .lang{border-radius:99px;background:#fff;color:#0b1450;font-size:min(3.85cqw,2.1cqh);font-weight:900;padding:0 3.1cqw!important;min-height:4.1cqh}
.wbz .lang[aria-pressed=true]{background:#19e3ff}
.wbz .meaning{white-space:pre-line;align-self:center;text-align:center;font:750 min(6.8cqw,3.95cqh)/1.14 Arial,sans-serif;text-wrap:balance;overflow-wrap:anywhere;padding:0 2.4cqw}
.wbz .meaning:lang(ja){font-family:system-ui,sans-serif;font-size:min(5.8cqw,3.4cqh);line-height:1.26;line-break:strict;text-wrap:pretty}
.wbz .letters{display:flex;align-items:center;justify-content:center;gap:.6cqw;font-size:4cqw;color:#9fe8ff}
.wbz .letters b{color:#ffd400;background:#03041a;border-bottom:.65cqw solid #19e3ff;min-width:var(--cell);height:1.35em;font:1000 min(5.4cqw,var(--cell))/1.35 Arial;text-align:center;border-radius:.6cqw}
.wbz .letters b.new{background:#ffd400;color:#a80030;animation:wbPop .28s ease-out}
.wbz .track{align-self:center;margin:0 4%;height:1.1cqh;border-radius:9px;background:#1d2a78;overflow:hidden}
.wbz .track i{display:block;height:100%;transform-origin:left;background:#19e3ff;border-radius:9px}
.wbz .actions{position:absolute;top:65.5%;bottom:0;width:100%;text-align:center}
.wbz .next{font-size:4.1cqw;padding-top:.8cqh;color:#cfe6ff}
.wbz .push{width:min(66cqw,36cqh);height:20cqh;position:absolute;left:50%;transform:translateX(-50%);top:5.6cqh;border-radius:50%;border:1.6cqw dotted #ffe95c!important;background:radial-gradient(ellipse at 50% 8%,#ff9a9a,#ff1f3d 46%,#b80022 90%)!important;background-clip:padding-box!important;box-shadow:inset 0 -1.2cqh #9a0020,0 0 0 1cqw #7a1200,0 1.6cqh 0 1cqw #4a0a00,0 0 12cqw #ff2d55;font:italic 1000 min(14cqw,7.6cqh) "Arial Black",Arial!important;letter-spacing:-.03em;animation:wbGlow .46s steps(2) infinite}
.wbz .push b{-webkit-text-stroke:1.2cqw #8a0018;paint-order:stroke fill}
@keyframes wbGlow{50%{border-color:#ff8a00!important}}
.wbz .push:active{translate:0 1.2cqh}.wbz .push:disabled{filter:grayscale(.85);font-size:6cqw!important;animation:none}
.wbz .typing{display:flex;flex-direction:column;gap:.7cqh;padding:0 1.4cqw;height:100%}
.wbz .entry{height:6cqh;display:flex;align-items:center;justify-content:center;position:relative;background:#03041a;border:2px solid #ffd400;border-radius:2cqw;font:900 6cqw monospace;letter-spacing:.3cqw;color:#ffd400}
.wbz .entry span{position:absolute;right:3cqw;color:#fff;font:1000 5.4cqw Arial}
.wbz .typing:has(.choices){padding-bottom:1cqh}
.wbz .choices{flex:1;display:grid;grid-template:repeat(2,1fr)/repeat(2,minmax(0,1fr));gap:1.3cqh 2cqw;padding:.4cqh .8cqw .8cqh}
.wbz .choices button{position:relative;color:#0b1450;background:linear-gradient(#fff,#e3edff);border:2px solid #19e3ff;border-radius:2.5cqw;box-shadow:0 .5cqh #1977bb;padding-top:1.4cqh}
.wbz .choices small{position:absolute;top:0;left:0;background:#233993;color:white;border-radius:1.9cqw 0 1.9cqw 0;font:900 3.2cqw/1.35 Arial;width:5.6cqw}
.wbz .choices b{display:block;font:900 5.6cqw Arial,sans-serif}
.wbz .choices b.long{font-size:5cqw}
.wbz .choices b.wide{font-size:4.25cqw}
.wbz .keys{display:flex;justify-content:center;gap:.8cqw;height:6.1cqh}
.wbz .keys button{width:9cqw;background:#fff;border-radius:1.6cqw;color:#0b1450;font:900 5cqw Arial;box-shadow:0 .4cqh #8fa0e0}
.wbz .keys .erase{width:13cqw;background:#9fe8ff}
.wbz .keys .send,.wbz .keys .skip{width:54%;font-size:4.6cqw;background:#ffd400;box-shadow:0 .4cqh #b34a00}
.wbz .keys .send:disabled{filter:grayscale(.7)}
.wbz .keys .skip{width:30%;color:#fff;background:#2a3796;box-shadow:0 .4cqh #101a5c}
.wbz .reveal{font-size:4.8cqw;padding-top:2.4cqh;text-shadow:0 2px 6px #000}
.wbz .reveal b{display:block;color:#ffd400;font:italic 1000 9cqw/1.2 "Arial Black",Arial;margin:1cqh 0;overflow-wrap:anywhere}
.wbz .listen{border:2px solid #19e3ff!important;border-radius:9cqw;padding:.9cqh 6cqw!important;background:#101a5c!important;font-size:4.2cqw!important}
.wbz .shout{position:absolute;top:22%;width:100%;transform:rotate(-5deg);text-align:center;font-size:13cqw;line-height:1.1;font-weight:1000;color:#ffd400;-webkit-text-stroke:2cqw #7a0020;paint-order:stroke fill;filter:drop-shadow(0 1cqw 0 #03041a);animation:wbPop .28s;z-index:2}
.wbz .shout b,.wbz .shout span,.wbz .shout u{display:block;text-decoration:none}
.wbz .shout.cy{color:#fff;-webkit-text-stroke-color:#0060b0}
.wbz .shout.red{color:#fff;-webkit-text-stroke-color:#e0002e}
.wbz .shout.q{font:italic 1000 26cqw/1 "Arial Black",Arial}
.wbz .shout.ok,.wbz .shout.bad{font-size:20cqw}.wbz .shout.ok{color:#ff2d55;-webkit-text-stroke-color:#fff;font-size:40cqw;top:13%}.wbz .shout.bad{color:#9fc4ff;-webkit-text-stroke-color:#0a1a60}
.wbz .shout.intro{top:57%;transform:none;background:linear-gradient(90deg,#ff2d5500,#ff2d55 12% 88%,#ff2d5500);padding:2cqh 0;animation:wbBand .4s}
.wbz .shout.intro b{font:italic 1000 21cqw/1 "Arial Black",Arial;color:#ffd400}.wbz .shout.intro span{font-size:12cqw;color:#fff}.wbz .shout.intro u{font-size:6.2cqw;color:#fff;-webkit-text-stroke-width:1.2cqw;margin-top:.8cqh}
.wbz .shout.s0{background:linear-gradient(90deg,#1450ff00,#1450ff 12% 88%,#1450ff00);-webkit-text-stroke-color:#071a7a}
.wbz .shout.s2{background:linear-gradient(90deg,#ff960000,#ff9600 12% 88%,#ff960000)}
@keyframes wbBand{from{transform:scaleY(0)}}
.wbz .shout.safe{top:59%;color:#fff;-webkit-text-stroke-color:#d85a00}.wbz .shout.safe span{font-size:10cqw;color:#ffe95c}.wbz .shout.up,.wbz .shout.mine{top:15%}.wbz .shout.mine b{font:italic 1000 30cqw/1 "Arial Black",Arial;color:#ffd400}
.wbz .shout.out{top:60%;color:#fff;-webkit-text-stroke-color:#b0001f}.wbz .shout.out b{font:italic 1000 30cqw/1 "Arial Black",Arial;color:#ff2d55;-webkit-text-stroke-color:#fff}.wbz .shout.out span i{display:inline-block;font-style:normal;margin:0 1.4cqw}.wbz .shout.out span{font-size:7.4cqw;padding:0 3cqw}
.wbz .shout.champ{top:6%;color:#fff;-webkit-text-stroke-color:#c23a00}.wbz .shout.champ b{font:italic 1000 15.5cqw/1.1 "Arial Black",Arial;color:#ffd400}.wbz .shout.champ span{font-size:12cqw}
@keyframes wbPop{from{scale:2.2;opacity:0}70%{scale:.94}to{scale:1;opacity:1}}
.wbz .flash{position:absolute;inset:0;animation:wbFlash .5s forwards}
@keyframes wbFlash{from{opacity:.8}to{opacity:0}}
.wbz .chip{position:absolute;top:-4%;width:2.6cqw;height:4cqw;animation:wbFall 2.2s ease-in both}
@keyframes wbFall{to{translate:var(--dx) 110cqh;rotate:760deg}}
.wbz .rankbig{position:absolute;top:5%;left:1%;width:50%;text-align:center;-webkit-text-stroke:1.6cqw #a80030;paint-order:stroke fill;animation:wbPop .4s}
.wbz .rankbig b{display:block;font:italic 1000 29cqw/.95 "Arial Black",Arial;color:#ffd400}.wbz .rankbig sup{font-size:9cqw;vertical-align:8cqw}
.wbz .rankbig span{font-size:7.4cqw;font-weight:1000}.wbz .rankbig i{display:block;font-style:normal;font-size:4cqw;color:#ffe95c;-webkit-text-stroke-width:1cqw;min-height:1.4em}
.wbz .table{position:absolute;left:3%;right:3%;bottom:1.4%;display:flex;flex-direction:column;gap:.55cqh}
.wbz .line{height:4.5cqh;display:flex;align-items:center;gap:2cqw;padding:0 2.6cqw;border-radius:1.6cqw;background:linear-gradient(90deg,#1b2574,#0a0f3a);border-left:1.6cqw solid #4c62d8;opacity:0;translate:110% 0}
.wbz .line.shown{opacity:1;translate:0 0;transition:translate .22s cubic-bezier(.2,1.5,.5,1),opacity .1s}
.wbz .line em{width:7cqw;font:italic 1000 5.4cqw Arial;text-align:center}
.wbz .line img{width:4cqh;height:4cqh;border-radius:50%;background:#fff;object-fit:cover}
.wbz .line b{flex:1;font-size:4.6cqw;white-space:nowrap;overflow:hidden;text-align:left}
.wbz .line strong{font:1000 5.6cqw Arial;color:#ffd400;font-variant-numeric:tabular-nums}.wbz .line strong:after{content:"点";font-size:3.4cqw;margin-left:.6cqw}
.wbz .line.r1{height:6.6cqh;background:linear-gradient(90deg,#ffd400,#ff8a00);border-color:#fff;color:#4a1200;box-shadow:0 0 5cqw #ff9500}.wbz .line.r1 b{font-size:6cqw}.wbz .line.r1 em{font-size:8cqw}.wbz .line.r1 strong{color:#a80030;font-size:7.4cqw}.wbz .line.r1 img{width:5.8cqh;height:5.8cqh}
.wbz .line.r2{border-color:#dfe7ff;background:linear-gradient(90deg,#8b9ad6,#2a3796)}.wbz .line.r3{border-color:#ffb07a;background:linear-gradient(90deg,#b8622c,#4a2030)}
.wbz .line.mine{outline:.7cqw solid #19e3ff;box-shadow:0 0 4cqw #19e3ff}
.wbz .foot{display:grid;grid-template-columns:1fr 1fr;gap:1.1cqh 2cqw;margin-top:.8cqh;opacity:0;pointer-events:none;transition:opacity .3s}
.wbz .over .foot{opacity:1;pointer-events:auto}
.wbz .foot .gold{grid-column:1/3}.wbz .foot button:not(.gold){height:5.4cqh;border-radius:2cqw;background:#101a5c;border:2px solid #4c62d8;font-size:4.2cqw}
.wbz .veil{position:absolute;inset:0;background:#03041ae0;display:grid;place-items:center;padding:4cqw;z-index:12}
.wbz .paper{border:1cqw solid #ffd400;border-radius:4cqw;background:#0b1450;width:100%;max-height:100%;overflow:auto;padding:4cqw;font-size:4cqw;line-height:1.6;touch-action:pan-y}
.wbz .paper strong{color:#ffd400}.wbz .paper .gold,.wbz .paper .leaveMatch{display:block;margin:1.8cqh auto;width:88%;min-height:7cqh;font-size:5.4cqw}
.wbz .paper h2{margin:0;text-align:center;font-size:6.4cqw;color:#ffd400}
.wbz .review{overflow:auto;touch-action:pan-y;max-height:58cqh;margin:1.4cqh 0}
.wbz .review button{display:flex;align-items:center;gap:2cqw;width:100%;text-align:left;border-top:1px solid #4c62d8;padding:1.1cqh 0;font-size:3.9cqw;color:#ffd400}
.wbz .review b{overflow-wrap:anywhere;max-width:48%;font:900 4.6cqw Arial}.wbz .review span{flex:1;color:#fff;font:600 3.8cqw/1.25 system-ui;overflow-wrap:anywhere}
.wbz .credit{font-size:3.5cqw}.wbz .credit a{color:#65efff}.wbz .credit pre{white-space:pre-wrap;overflow-wrap:anywhere;font:normal 13px/1.4 system-ui}
.wbz details.credit{margin:1em 0}
`;
