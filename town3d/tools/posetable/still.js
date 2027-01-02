// キャラ選びの「つなぎの写真」。ゲームの会場(stage.js)をそのまま使って撮る
import {stage,STILL} from '../../src/apps/gamebox/burst/stage.js';
window.still=i=>new Promise((res,rej)=>{
 const el=document.createElement('div');document.body.append(el);
 const v=stage(el,location.href,()=>{v.show(i,0,STILL.y,STILL.zoom);const d=el.querySelector('canvas').toDataURL('image/webp',.86);v.dispose();el.remove();res(d)});
 v.resize(STILL.w,STILL.h,1.5);v.load(i).catch(rej);
});
