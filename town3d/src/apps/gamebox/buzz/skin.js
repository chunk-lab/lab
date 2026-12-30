export const skin = `
.wbz{position:absolute;inset:0;background:#0e092b;color:white;user-select:none;-webkit-user-select:none;touch-action:manipulation;isolation:isolate;font:800 16px/1.35 system-ui,"Hiragino Kaku Gothic ProN",sans-serif}
.wbz *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
.wbz [hidden]{display:none!important}
.wbz button{border:0;color:inherit;cursor:pointer;font:inherit;touch-action:manipulation;padding:0;background:none}
.wbz button:active{filter:brightness(1.18);translate:0 2px}
.wbz button:disabled{cursor:default}
.wbz .showtime{position:absolute;inset:max(env(safe-area-inset-top),0px) 0 max(env(safe-area-inset-bottom),0px);margin:auto;max-width:min(61vh,540px);container-type:size;overflow:hidden;background:radial-gradient(ellipse at 50% 36%,#a745ed 0%,#5629bd 36%,#231063 65%,#0b123e 100%)}
.wbz .showtime:before,.wbz .showtime:after,.wbz .beams,.wbz .beams:before,.wbz .beams:after{content:"";position:absolute;pointer-events:none}
.wbz .showtime:before{inset:0;background:radial-gradient(#ffffff3b 1px,transparent 1.8px) 0 0/9px 9px;mask-image:linear-gradient(transparent,#000 38%,transparent 80%)}
.wbz .showtime:after{inset:0;box-shadow:inset 0 0 10cqw #0d065880;z-index:-1}
.wbz .beams{inset:0;background:repeating-conic-gradient(from 3deg at 50% 41%,#c8acff13 0 9deg,transparent 9deg 21deg);mask-image:linear-gradient(black,black 50%,transparent 85%)}
.wbz .beams:before,.wbz .beams:after{inset:0;background:linear-gradient(#e6faff88,#8fffff0a 66%);clip-path:polygon(4% 0,10% 0,90% 62%,43% 62%);animation:wbSpot 4s ease-in-out alternate infinite}
.wbz .beams:after{scale:-1 1;animation-delay:-2s}
@keyframes wbSpot{to{transform:skewX(-12deg) translateX(10%)}}
.wbz .arena,.wbz .fx{position:absolute;inset:0}
.wbz .fx{pointer-events:none;z-index:10;overflow:hidden}
.wbz .stage3{position:absolute;width:100%;height:28%;top:8%;pointer-events:none}
.wbz .select .stage3{top:21%;height:39%}
.wbz .arch{position:absolute;left:-9%;width:118%;height:43%;top:19%;border-radius:50% 50% 0 0;border:4px solid #ffbe47;box-shadow:0 0 0 5px #8319ad,0 0 0 8px #f561df,0 0 25px 15px #ba4aff,inset 0 0 40px #ff7ec4;background:linear-gradient(#20075e99,#3b069888)}
.wbz .arch:before{content:"";position:absolute;inset:4px;border:5px dotted #fff4b7;border-radius:inherit;filter:drop-shadow(0 0 4px #ffbd14)}
.wbz .showtime:not(.select) .arch{top:5%;height:36%}
.wbz .round{position:absolute;top:1.2%;left:50%;transform:translateX(-50%);text-align:center;font:bold 2.7cqw Arial;color:#d8d3ff;letter-spacing:1px}
.wbz .round b{display:block;color:#ffdf54;font:1000 italic 5.6cqw Arial;letter-spacing:0}
.wbz .bulbs{position:absolute;inset:auto 0 0;height:9px;background:radial-gradient(circle,#fff4ac 2px,#ffbc48 3px,transparent 4px) center/15px 9px;filter:drop-shadow(0 0 3px orange)}
.wbz .corner{position:absolute;z-index:3;top:1.2%;left:3%;background:#160b55c9;border:1px solid #c698ff80;border-radius:50%;width:10cqw;height:10cqw;font-size:6cqw}
.wbz .help{left:auto;right:3%;font-size:5cqw}
.wbz .title{position:absolute;text-align:center;top:5%;width:100%;transform:rotate(-5deg) skewX(-6deg);font:1000 14cqw/1.05 system-ui;letter-spacing:-1.1cqw;color:#fff;text-shadow:0 1cqw #ff7043,0 1.8cqw #3e087c,0 2.5cqw 2cqw #120631;-webkit-text-stroke:.35cqw white}
.wbz .title b{color:#ffeb45;-webkit-text-stroke-color:#ffeb45}
.wbz .title small{display:block;font:1000 italic 4cqw Arial;letter-spacing:1.4cqw;color:#fff;-webkit-text-stroke:0;text-shadow:0 2px #58147a;margin-bottom:.6cqh}
.wbz .title i{font-style:normal;position:relative;display:inline-block}
.wbz .nav{position:absolute;top:36%;font:1000 12cqw Arial;width:18%;height:13%;text-shadow:0 4px #391480;filter:drop-shadow(0 0 6px #ffaaff)}
.wbz .right{right:0}
.wbz .pick{position:absolute;top:24%;height:29%;left:18%;width:64%}
.wbz .pod{position:absolute;left:7%;right:7%;top:53%;height:14%;text-align:center;padding:1.1cqh 0;border-radius:4cqw;background:linear-gradient(165deg,#344cb9,#14124e 67%);border:3px solid #ffce4a;box-shadow:0 5px #8b3872,0 11px 14px #1307417a}
.wbz .pod b{font-size:5.8cqw;letter-spacing:.04em}
.wbz .stars{color:#ffe14b;font-size:4.4cqw;letter-spacing:2px}
.wbz .tagline{font-size:3.8cqw;color:#f6f8ff;margin-top:.4cqh}
.wbz .dots{position:absolute;top:68%;width:100%;text-align:center;letter-spacing:5px;color:#8773cd;font-size:3.1cqw}
.wbz .dots b{color:#ffdb49}
.wbz .levels{position:absolute;top:73%;left:5%;right:5%;display:flex;align-items:center;justify-content:center;gap:1.5cqw;font-size:3.7cqw}
.wbz .levels button{width:21%;height:5.8cqh;border-radius:4cqw;background:#201551;border:2px solid #8477e1}
.wbz button.on{background:#fff4c2;color:#261354;border-color:#ffc329;box-shadow:0 0 12px #efae1744}
.wbz .gold{display:block;background:linear-gradient(#fff68f,#ffca23 72%,#ffae1f);border:3px solid #fff6bc;border-radius:10cqw;color:#32145b;font-size:6cqw;font-weight:1000;box-shadow:0 5px #d76a13,0 8px #5d2260,0 10px 23px #ff853452;min-height:7.5cqh;padding:0 6cqw;margin:2cqh auto}
.wbz .start{position:absolute;top:81%;left:10%;width:80%;height:9%;margin:0}
.wbz .gold:disabled{filter:grayscale(.6);font-size:4.4cqw}
.wbz .caption{position:absolute;bottom:2.3%;text-align:center;width:100%;font-size:3.6cqw;color:#dfddff}
.wbz .score{position:absolute;top:1.3%;width:34%;height:7.7%;text-align:center;background:#120e46;border:2px solid var(--side);box-shadow:0 3px 0 #1a0b47;border-radius:3.5cqw;font-size:min(3.4cqw,2.05cqh);padding:.25cqh}
.wbz .score b{display:block;color:#fff;font:1000 min(7.5cqw,4.4cqh)/1 Arial;font-variant-numeric:tabular-nums}
.wbz .score i{font-size:3cqw;font-style:normal;color:var(--side)}
.wbz .blue{--side:#28e4ff;left:3%}.wbz .pink{--side:#ff799c;right:3%}
.wbz .tapped:after{content:"";position:absolute;inset:-4px;border-radius:inherit;border:4px solid #ffe22d;pointer-events:none;animation:wbRing .52s forwards}
@keyframes wbRing{to{transform:scale(1.6);opacity:0}}
.wbz .tapped{box-shadow:0 0 16px 6px #fff46b;border-color:#ffed3f;background:#59317c}
.wbz .pause{position:absolute;top:6%;left:44%;width:12%;height:5%;font:1000 4cqw Arial;background:#18094799;border-radius:25px}
.wbz .speech{position:absolute;top:26%;text-align:center;width:100%;z-index:1;pointer-events:none}
.wbz .speech b{display:inline-block;padding:.5cqh 4cqw;background:#fff;border-radius:5cqw;color:#321559;font-size:4cqw;box-shadow:0 3px #2c0b65}
.wbz .board{position:absolute;top:32%;height:30%;left:3.5%;right:3.5%;border:1cqw solid #ffcc39;background:#fffdf1;color:#171836;border-radius:4cqw;box-shadow:0 0 0 1cqw #652575,0 1.6cqw #270656,0 3cqw 6cqw #09072799;display:grid;grid-template-rows:21% 44% 23% 12%;overflow:hidden}
.wbz .meta{background:#22134d;color:white;display:flex;align-items:center;justify-content:space-between;padding:0 4cqw;font-size:3.9cqw}
.wbz .meta b{color:#ffdf44;font:1000 5.7cqw Arial}
.wbz .meaning{white-space:pre-line;align-self:center;text-align:center;font-size:min(7.5cqw,4.9cqh);line-height:1.25;font-weight:1000;padding:0 3cqw;overflow-wrap:anywhere;line-break:strict}
.wbz .letters{display:flex;align-items:center;justify-content:center;gap:.45cqw;font-size:4cqw;color:#443080}
.wbz .letters b{color:#221852;border-bottom:.65cqw solid #726ca1;min-width:var(--cell);height:1.2em;font:1000 min(5cqw,var(--cell))/1 Arial;text-align:center}
.wbz .letters b.new{color:#d82454;animation:wbPop .28s ease-out}
.wbz .track{align-self:center;margin:0 4%;height:1cqh;border-radius:9px;background:#ded8e8;overflow:hidden}
.wbz .track i{display:block;height:100%;transform-origin:left;background:#127bc5;border-radius:9px}
.wbz .actions{position:absolute;top:64%;bottom:0;width:100%;text-align:center}
.wbz .next{font-size:4.2cqw;padding-top:1.2cqh}
.wbz .push{width:min(62cqw,33cqh);height:19cqh;position:absolute;left:50%;transform:translateX(-50%);top:6.6cqh;border-radius:50%;border:.85cqw solid #fff1af;background:radial-gradient(ellipse at 50% 5%,#ffad82,#ff2c54 48%,#dd003c 88%);box-shadow:inset 0 -1cqh #df083d,0 1.35cqh #9e0035,0 2cqh #ffe364,0 2.6cqh #b86b1e,0 3.4cqh #170633,0 0 8cqw #f43b86;text-shadow:0 .6cqw #a51036;font:1000 italic min(12cqw,6.8cqh) Arial;letter-spacing:-.03em}
.wbz .push:active{translate:0 1cqh}.wbz .push:disabled{filter:grayscale(.8);font-size:5cqw}
.wbz .typing{display:flex;flex-direction:column;gap:.65cqh;padding:0 1.4cqw;height:100%}
.wbz .entry{height:6cqh;display:flex;align-items:center;justify-content:center;position:relative;background:#140d44;border-radius:12px;font:900 6cqw monospace;letter-spacing:.3cqw;color:#ffec65}
.wbz .entry span{position:absolute;right:3cqw;color:#fff;font:800 4cqw Arial}
.wbz .keys{display:flex;justify-content:center;gap:.8cqw;height:6.25cqh}
.wbz .keys button{width:9cqw;background:#fff;border-radius:1.6cqw;color:#21124b;font:900 5cqw Arial;box-shadow:0 .4cqh #b6b2d8}
.wbz .keys .erase{width:13cqw;background:#b6dbff}
.wbz .keys .send,.wbz .keys .skip{width:54%;font-size:4.4cqw;background:#ffda37;box-shadow:0 .4cqh #b67826}
.wbz .keys .skip{width:30%;color:white;background:#513c90;box-shadow:0 .4cqh #251651}
.wbz .reveal{font-size:4.3cqw;padding-top:2cqh}
.wbz .reveal b{display:block;color:#ffeb61;font:1000 7cqw Arial;margin:1cqh 0;overflow-wrap:anywhere}
.wbz .shout{position:absolute;top:25%;width:100%;transform:rotate(-5deg);text-shadow:0 4px #461754,0 7px #1f103d;color:#ffe744;text-align:center;font-size:12cqw;font-weight:1000;animation:wbPop .28s}
@keyframes wbPop{from{scale:.5;opacity:.3}70%{scale:1.08}to{scale:1;opacity:1}}
.wbz .chip{position:absolute;top:-4%;width:2.3cqw;height:3.5cqw;animation:wbFall 2s ease-in forwards}
@keyframes wbFall{to{translate:var(--dx) 110cqh;rotate:760deg}}
.wbz .veil{position:absolute;inset:0;background:#0b0539de;display:grid;place-items:center;padding:4cqw;z-index:12}
.wbz .paper{border:3px solid #ffdc45;border-radius:5cqw;background:#201451;width:100%;max-height:100%;overflow:auto;padding:4cqw;font-size:4cqw;line-height:1.6;touch-action:pan-y}
.wbz .paper strong{color:#ffeb65}.wbz .paper button{display:block;margin:1.6cqh auto;width:85%;min-height:6cqh}
.wbz .paper h2{margin:0;text-align:center;color:white;font-size:6cqw}
.wbz .results{position:absolute;inset:31% 3% 1%;text-align:center;border-radius:5cqw;background:linear-gradient(#312177,#171340);border:3px solid #ffcb35;padding:1.6cqh 3cqw;display:flex;flex-direction:column}
.wbz .results h2{color:#ffde49;font-size:7.2cqw;line-height:1.12;margin:0 0 1cqh}
.wbz .review{overflow:auto;touch-action:pan-y;min-height:0;margin:1.4cqh 0;flex:1}
.wbz .review button{display:flex;align-items:center;gap:2cqw;width:100%;text-align:left;border-top:1px solid #8472ba;padding:1.1cqh 0;font-size:3.7cqw}
.wbz .review b{overflow-wrap:anywhere;max-width:48%;color:#ffdf5b;font:900 4.3cqw Arial}.wbz .review span{flex:1}.wbz .results .gold{margin:.6cqh auto 1.4cqh;font-size:5cqw}
.wbz .round{top:.6%;font-size:3.1cqw;line-height:4.7cqh}
.wbz .round b{display:inline;margin-left:2cqw;font-size:4.7cqw}
.wbz .pause{top:.45%;right:2%;left:auto;height:4.8cqh}
.wbz .score{top:6%;width:23.6%;height:8.5%;font-size:min(3.4cqw,2cqh);padding:.45cqh 0}
.wbz .score b{font-size:min(6.2cqw,4.6cqh)}
.wbz .score span{display:block;white-space:nowrap;line-height:2.45cqh;letter-spacing:-.06em}
.wbz .seat0{left:.7%;--side:#32d5ff}.wbz .seat1{left:25.7%;--side:#ff5883}.wbz .seat2{left:50.7%;--side:#36fcb5}.wbz .seat3{left:75.7%;--side:#ffa92c}
.wbz .stage3{height:19%;top:14%}
.wbz .board{grid-template-rows:18% 54% 18% 10%}
.wbz .meaning{font:750 min(6.6cqw,3.95cqh)/1.14 Arial,sans-serif;text-wrap:balance;overflow-wrap:anywhere;padding:0 2.2cqw}
.wbz .tagline{font-size:min(3.6cqw,2.06cqh);margin-top:.1cqh;line-height:1.23}
.wbz .pod{height:15%;padding-top:.5cqh}
.wbz .dots{top:68.5%}
.wbz .credit{font-size:3.5cqw}.wbz .credit a{color:#65efff}
.wbz .review span{font:600 3.65cqw/1.22 Arial;overflow-wrap:anywhere}
.wbz .speech b{font-size:3.6cqw}

.wbz .meta{display:grid;grid-template-columns:1fr auto 1fr;padding:0 2.4cqw;font-size:3.55cqw;white-space:nowrap}
.wbz .meta b{grid-column:3;text-align:right;font-size:5cqw}
.wbz .lang{border-radius:99px;background:#ffeb72;color:#25135d;font-size:min(3.85cqw,2.1cqh);font-weight:900;padding:0 3.1cqw;min-height:4.25cqh;line-height:1.05;box-shadow:0 .28cqh #da8725}
.wbz .lang[aria-pressed=true]{background:#8bf7fc;box-shadow:0 .28cqh #288cc9}
.wbz .meaning:lang(ja){font-family:system-ui,sans-serif;font-size:min(5.8cqw,3.4cqh);line-height:1.26;line-break:strict;text-wrap:pretty}
.wbz .credit pre{white-space:pre-wrap;overflow-wrap:anywhere;font:normal 13px/1.4 system-ui}
.wbz details.credit{margin:1em 0}
.wbz .results>div:has(.reviewLang){font-size:3.2cqw}
.wbz .reviewLang{font-size:3.3cqw;padding:0 2.4cqw}
`;
