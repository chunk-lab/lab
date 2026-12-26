// This module contains only the entrance. The room, furnishings and choreography
// do not enter the town bundle (including its inline and split-Three builds).
import { visitState } from './addresses.js';
import * as view from '../world/studio-three.js';
import { Color, BoxGeometry, InstancedMesh, MeshLambertMaterial, TorusGeometry, ConeGeometry,
  PlaneGeometry, CanvasTexture, SRGBColorSpace } from 'three';

export function visits({root, residents, env, me, renderer, input, audio, hud, social, known, away,
  visitChat, dialogueVoice, urlModels, storage, settings, weather, busy, resume, suspended=()=>false}) {
  let active, lastDoor, lastLabel;
  const resident = id => residents.list.find(r => r.def.id === id);
  const state = id => visitState(resident(id), env.hour, id === 'hikari' && away(),
    id !== 'hikari' || known(), social.level(id) >= 1);
  function label(id) {
    // Don't read the friendship save in the frame loop. Re-evaluate on focus or knock.
    if (lastDoor !== id) {
      lastDoor = id;
      lastLabel = id ? state(id).name + 'をたずねる' : '';
    }
    return lastLabel;
  }
  function knock(id) {
    if (active || busy()) return;
    const s = state(id);
    hud.dialog({name:s.name, text:s.note, choices:s.canEnter ? [
      {label:'おじゃまする',fn:()=>enter(id)}
    ] : []});
  }
  async function enter(id) {
    if (active || busy()) return;
    const s = state(id);
    if (!s.canEnter) return hud.toast(s.note);
    const controller = new AbortController(), {signal} = controller;
    active = controller;
    const layer = document.createElement('div');
    layer.className = 'tw-visit';
    layer.style.cssText = 'position:absolute;inset:0;z-index:1500;display:grid;place-items:center;background:#18314bd9;color:white;touch-action:none';
    layer.innerHTML = '<div style="text-align:center"><p></p><button class="tw-btn">街に戻る</button></div>';
    layer.querySelector('p').textContent = s.name + 'を開いています…';
    layer.querySelector('button').onclick = () => controller.abort();
    const key = e => {
      if(root.querySelector('.tw-panel')){
        if(e.key==='Escape'){e.stopImmediatePropagation();hud.closePanel()}
        return;
      }
      if (layer.classList.contains('walking') && /^(Arrow(Up|Down|Left|Right)|Key[WASD]|Shift(Left|Right))$/.test(e.code)) return;
      if (e.key === 'Escape') controller.abort();
      if (!e.target.closest?.('button') || !['Enter',' '].includes(e.key)) e.stopImmediatePropagation();
    };
    window.addEventListener('keydown',key,true);
    const enabled = input.enabled;
    root.appendChild(layer); input.clear(); input.enabled=false;
    dialogueVoice.stop(); audio.play('open');
    let finish;
    signal.addEventListener('abort',()=>{
      try { if(root.querySelector('.tw-panel'))hud.closePanel(); finish?.(); } finally {
        window.removeEventListener('keydown',key,true);
        dialogueVoice.stop(); layer.remove(); root.classList.remove('in-residence');
        input.clear(); input.enabled=enabled; active=null; resume();
      }
    },{once:true});
    try {
      const file = name => {
        const url = new URL(urlModels('visits/'+name),document.baseURI);
        url.searchParams.set('v',__BUILD__); return url.href;
      };
      const [mod,room] = await Promise.all([
        import(file('visit.js')),
        fetch(file(id+'.json'),{signal}).then(r=>{if(!r.ok)throw Error('部屋 '+r.status);return r.json();}),
        residents.ready(id)
      ]);
      if (signal.aborted) return;
      if (room.id!==id || room.version!==1) throw Error('部屋の版が合いません');
      const T = {...view,Color,BoxGeometry,InstancedMesh,MeshLambertMaterial,TorusGeometry,ConeGeometry,
        PlaneGeometry,CanvasTexture,SRGBColorSpace};
      const storeKey='visit:'+id;
      root.classList.add('in-residence');
      finish = mod.openRoom({T,layer,room,host:resident(id).ch,player:me.ch,renderer,
        hour:env.hour,weather:weather(),lite:settings.lite,signal,suspended,
        memory:storage.get(storeKey)||{}, save:data=>storage.set(storeKey,data),
        chat:(first,context)=>visitChat(resident(id),first,context,signal),
        speak:line=>dialogueVoice.typewriter(id,Array.from(line),19),
        stop:()=>dialogueVoice.stop(),sound:key=>audio.play(key),exit:()=>controller.abort()});
    } catch (e) {
      if (signal.aborted) return;
      console.warn('訪問',e); controller.abort();
      hud.toast('部屋を開けませんでした。玄関からもう一度どうぞ。');
    }
  }
  return {knock,state,label,get active(){return !!active},close:()=>active?.abort()};
}
