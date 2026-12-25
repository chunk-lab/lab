// ぷにホッケー。メニュー、対戦相手、お試し、リザルトはゲームボックス共通。
import { surface, pointers } from '../kit.js';
import { Match } from './hockey/match.js';
import { arena } from './hockey/arena.js';
import { effects } from './hockey/fx.js';

const icon = `<svg aria-hidden="true" viewBox="0 0 72 48" style="width:1.65em;height:1.14em;vertical-align:-.2em">
  <ellipse cx="28" cy="32" rx="25" ry="12" fill="#212951"/><ellipse cx="28" cy="28" rx="25" ry="12" fill="#ff2c6d"/>
  <ellipse cx="28" cy="26" rx="21" ry="9" fill="#ff87b6"/><ellipse cx="28" cy="27" rx="15" ry="6" fill="#bb0c53"/>
  <path d="M16 27 Q21 23 16 11 Q14 3 28 3 Q42 3 40 11 Q35 23 40 27 Q29 34 16 27" fill="#f52365"/>
  <ellipse cx="28" cy="9" rx="12" ry="6" fill="#ff6993"/><path d="M21 9q3-4 10-3" stroke="#fff" stroke-width="3" fill="none"/>
  <ellipse cx="56" cy="35" rx="13" ry="7" fill="#994421"/><ellipse cx="56" cy="32" rx="13" ry="7" fill="#ffb308"/>
  <ellipse cx="56" cy="30" rx="12" ry="6" fill="#ffe65e"/><path fill="#9a4604" d="M55 26h6l-5 4h4l-8 5 2-4h-3z"/>
</svg>`;
const speeds = Array.from({length:10},(_,i)=>[i+1,String(i+1)]);

export default {
  id: 'hockey', title: 'ぷにホッケー 3D', icon,
  desc: '光る壁で加速！ 3個同時のラッシュも登場',
  rule: '指で動かして相手のゴールへ。ネオンは動くバンパー、ワープは左右をつなぐ穴。金の壁で加速し、2回返すと次はスマッシュ！ ラッシュは3個のうち先に入った1点で決着。クラシックは仕掛けなし。',
  options: [
    { key: 'table', label: '台をえらぶ', choices: [['neon','ネオン'],['warp','ワープ'],['classic','クラシック']], def: 'neon' },
    { key: 'pts', label: '何点先取', choices: [[5,'5点'],[7,'7点'],[10,'10点']], def: 7 },
    { key: 'spd', label: 'あなたの希望スピード（1 おそい〜10 はやい）', choices: speeds, def: 4 },
    { key: 'spd2', label: 'プレイヤー2の希望スピード（2人の平均で対戦）', choices: speeds, def: 4, only: (o,opp) => opp === '2p' }
  ],
  start(host) {
    const box = host.box, S = surface(box);
    const stage=box.closest('.stage');
    if(stage) stage.style.background='#04081a';
    const m = new Match(host, (type, p, s) => {
      if (type === 'end') {
        host.end({ winner:s, score:[...m.score], text:'最長ラリー '+m.best+'回'+(m.arcade?'　スマッシュ '+m.shots+'回':'') });
      } else fx.event(type,p,s);
    });
    const view = arena(box,m,S), fx = effects(m,S,host,view.reduced);
    const root = box.closest('.gb'), fingers = [null,null];
    S.cv.setAttribute('aria-label','ぷにホッケー 3D。自分の側をスライドして打ち返そう');
    let stopped=false, paused=false, dialog=false, last=0, frame=0;
    function move(p) {
      const side=m.two?p.side:0;
      if (fingers[side]!==p.id || m.phase==='goal') return;
      const q=view.cam.pick(p.x,p.y);
      // Lead the finger by about one mallet radius. Touching the apron still guards the goal.
      m.aim(side,q.x,q.y+(side?1:-1)*1.06);
    }
    function release(p) {
      const i=fingers.indexOf(p.id);
      if(i!==-1) fingers[i]=null;
    }
    const pt = pointers(S.cv,{
      onDown(p){
        const side=m.two?p.side:0;
        if(fingers[side]!==null || paused || dialog) return;
        fingers[side]=p.id;
        move(p);
      },
      onMove:move, onUp:release
    });
    S.cv.addEventListener('lostpointercapture',releaseCapture);
    function releaseCapture(e) { release({id:e.pointerId}); pt.live.delete(e.pointerId); }
    function render() { fx.draw(view.draw()); }
    function tick(now) {
      if(stopped) return;
      const dt=last ? Math.max(0,(now-last)/1000) : 0;
      last=now;
      for(const p of pt.live.values()) move(p);
      m.advance(dt);
      render();
      if(m.phase!=='done') frame=requestAnimationFrame(tick);
    }
    function schedule() {
      cancelAnimationFrame(frame); last=0;
      if(paused || dialog || document.hidden) {
        fingers.fill(null); pt.live.clear();
      } else if(!stopped && m.phase!=='done') frame=requestAnimationFrame(tick);
    }
    // The existing exit confirmation is a sheet above the stage. Freeze play behind it.
    const observer = new MutationObserver(()=>{
      const open=!!root?.querySelector(':scope > .sheet');
      if(open!==dialog) { dialog=open; schedule(); }
    });
    if(root)observer.observe(root,{childList:true});
    document.addEventListener('visibilitychange',schedule);
    const resize=new ResizeObserver(()=>{ if(!stopped){view.resize();render();} });
    resize.observe(box);
    schedule();
    return {
      pause(value){ paused=!!value; schedule(); },
      stop(){
        if(stopped) return;
        stopped=true; cancelAnimationFrame(frame);
        observer.disconnect();resize.disconnect();pt.off();
        S.cv.removeEventListener('lostpointercapture',releaseCapture);
        document.removeEventListener('visibilitychange',schedule);
        view.dispose(); S.cv.remove();
      }
    };
  }
};
