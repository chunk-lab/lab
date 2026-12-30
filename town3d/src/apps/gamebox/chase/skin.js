export const skin = `
.cb-chase{position:absolute;inset:0;overflow:hidden;background:#101830;color:white;touch-action:none;user-select:none;isolation:isolate;font:800 14px/1.34 system-ui,sans-serif;--a:#66fff4;--b:#ff4966;--ink:#0a1327;--low:max(16px,env(safe-area-inset-bottom));--high:max(12px,env(safe-area-inset-top))}
.cb-chase *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
.cb-chase button{appearance:none;cursor:pointer;touch-action:none;font:inherit;color:inherit;border:0;background:#0b152dda;min-height:44px;border-radius:24px;padding:0 15px}
.cb-chase button:active{filter:brightness(1.26)}
.cb-chase [hidden]{display:none!important}
.cb-chase .ch-screen,.cb-chase .ch-hud,.cb-chase .ch-shade{position:absolute;inset:0}
.cb-chase .ch-screen{background:linear-gradient(#091936b8,transparent 42%,#060f24d9 72%,#080e22);text-align:center;padding:var(--high) 18px var(--low);display:flex;flex-direction:column;align-items:center;justify-content:space-between}
.cb-chase .ch-top{display:flex;align-items:center;justify-content:space-between;width:100%;max-width:470px}
.cb-chase .ch-top button{font-size:13px}
.cb-chase .ch-title{margin-top:3vh;transform:rotate(-5deg) skew(-7deg);text-shadow:0 4px #0a122c,0 7px #0a122c;line-height:.98;font:italic 1000 clamp(41px,13vw,72px)/1 Arial,sans-serif;letter-spacing:-3px;-webkit-text-stroke:1px}
.cb-chase .ch-title strong{display:block;font:1000 clamp(41px,12vw,70px)/1.1 system-ui;color:var(--a);letter-spacing:2px}
.cb-chase .ch-title small{font:900 12px/2.4 system-ui;letter-spacing:4px;-webkit-text-stroke:0}
.cb-chase .ch-base{margin-top:auto;width:min(100%,430px);text-shadow:0 1px 5px #000}
.cb-chase .ch-base p{margin:6px 0 12px;font-size:13px}
.cb-chase .ch-pick{display:flex;gap:10px;margin-bottom:12px}
.cb-chase .ch-pick button,.cb-chase .ch-main{color:#08162a;background:var(--a);border-radius:19px;box-shadow:inset 0 -5px #0003;padding:13px 5px 17px;font-weight:1000;font-size:20px;flex:1}
.cb-chase .ch-pick button:last-child{background:var(--b);color:white}
.cb-chase .ch-pick small{display:block;font-size:11px;margin:3px 0;letter-spacing:.3px}
.cb-chase .ch-pick b{display:block;font:italic 1000 14px Arial;letter-spacing:1px}
.cb-chase .ch-shade{pointer-events:none;background:linear-gradient(#060d26aa,transparent 23%,transparent 68%,#040b205e);transition:box-shadow .25s}
.cb-chase .ch-hud{touch-action:none}
.cb-chase .ch-dash,.cb-chase .ch-radio,.cb-chase .ch-rear,.cb-chase .ch-joy,.cb-chase .ch-map,.cb-chase .ch-score,.cb-chase .ch-msg,.cb-chase .ch-center,.cb-chase .ch-call,.cb-chase .ch-pause{position:absolute}
.cb-chase .ch-score{top:var(--high);left:50%;transform:translateX(-50%);text-align:center;background:#091329dc;padding:5px 13px 8px;border-radius:15px;white-space:nowrap;font-size:12px}
.cb-chase .ch-score b{font:italic 1000 27px/1.1 Arial;font-variant-numeric:tabular-nums;display:block}
.cb-chase .ch-pause{right:12px;top:var(--high);font-size:17px}
.cb-chase .ch-map{left:9px;top:var(--high);width:clamp(80px,24vw,108px);height:auto;border-radius:50%;border:2px solid #fff9;background:#081426cd}
.cb-chase .ch-msg{top:calc(var(--high) + 74px);right:10px;width:calc(100% - clamp(80px,24vw,108px) - 25px);max-width:390px;border-radius:17px;background:#091329eb;text-align:left;padding:9px 12px;line-height:1.23;border-left:4px solid var(--a);font-size:clamp(14px,4vw,19px)}
.cb-chase .ch-msg small{font-size:11px;color:var(--a);display:block;letter-spacing:.8px;margin-bottom:3px}
.cb-chase .ch-msg span{display:block;font-size:12px;color:#ffdc69;margin-top:4px}
.cb-chase .ch-center,.cb-chase .ch-call{top:39%;left:50%;transform:translate(-50%,-50%);font:italic 1000 64px Arial;text-shadow:0 4px 0 #101733,0 0 10px #08162a;text-align:center;pointer-events:none;width:100%}
.cb-chase .ch-call{top:32%;font:900 17px/1.3 system-ui;text-shadow:0 2px 3px #000,0 1px 6px #000}
.cb-chase .ch-joy,.cb-chase .ch-dash,.cb-chase .ch-radio,.cb-chase .ch-rear{border:2px solid #fff9;display:grid;place-items:center;border-radius:50%;background:#0b173d88;box-shadow:0 4px 15px #09132936;text-shadow:0 1px 3px #091329}
.cb-chase .ch-joy{width:108px;height:108px;bottom:calc(var(--low) + 31px);left:19px;pointer-events:none}
.cb-chase .ch-joy i{width:48px;height:48px;border-radius:50%;background:#ffffffd9;box-shadow:0 3px 6px #0004}
.cb-chase .ch-dash{right:16px;bottom:calc(var(--low) + 50px);width:82px;height:82px;font:italic 1000 17px Arial;background:#0d1d37cc;border:4px solid var(--a);color:var(--a)}
.cb-chase .ch-radio{right:106px;bottom:var(--low);width:62px;height:62px;font-size:13px;padding:0}
.cb-chase .ch-rear{right:28px;bottom:calc(var(--low) + 143px);width:58px;height:58px;padding:0;font-size:13px}
.cb-chase .ch-ring{position:absolute;pointer-events:none;bottom:calc(var(--low) + 100px);right:11px;width:min(290px,95%);height:170px;background:radial-gradient(ellipse,#0c163c99,transparent 72%)}
.cb-chase .ch-ring span{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);padding:10px 9px;text-align:center;border-radius:16px;white-space:nowrap;background:#091329ec;font-size:13px}
.cb-chase .ch-ring span:nth-child(1){top:15%}.cb-chase .ch-ring span:nth-child(2){left:76%}.cb-chase .ch-ring span:nth-child(3){top:85%}.cb-chase .ch-ring span:nth-child(4){left:24%}
.cb-chase .ch-ring span.on{background:var(--a);color:var(--ink)}
.cb-chase .ch-modal{position:absolute;inset:0;background:#061128cb;backdrop-filter:blur(5px);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:14px}
.cb-chase .ch-modal h2{font:italic 1000 32px Arial;color:var(--a);margin:6px}
.cb-chase .ch-modal p{font-size:14px;margin:8px auto}
.cb-chase .ch-main{flex:none;width:min(90%,280px);margin:10px 0;font-size:17px}
.cb-chase .ch-log{width:min(100%,380px);max-height:40%;overflow:auto;touch-action:pan-y;display:grid;gap:5px}
.cb-chase .ch-log button{text-align:left;font-size:14px;padding:8px 14px;border-radius:13px}
.cb-chase .ch-log small{display:block;color:#87e9ef}
@media(max-height:560px){.cb-chase .ch-title{font-size:32px;margin:0}.cb-chase .ch-title strong{font-size:34px}.cb-chase .ch-title small{display:none}.cb-chase .ch-pick button{padding:6px 4px 9px;font-size:16px}.cb-chase .ch-base p{margin:4px auto;font-size:11px}.cb-chase .ch-call{top:48%}.cb-chase .ch-msg{top:var(--high);right:68px;width:calc(50% - 135px);font-size:13px}.cb-chase .ch-map{width:72px}.cb-chase .ch-log{max-height:25%}}
`;
