import * as T from 'three';

// 会場全体を再描画しない。現在の衣装・マイクと骨の姿勢をそのまま共有。
export function screenFeed(sign, actor) {
  const original=sign.material.map;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(29,8/3,.01,16);
  const sun=new T.DirectionalLight(0xfff1df,1.9),rim=new T.DirectionalLight(0xc3baff,1.7);
  sun.position.set(3,5,4);rim.position.set(-3,2,-4);
  scene.add(sun,rim,new T.HemisphereLight(0xfffaff,0xe5d5ff,2));
  const head=actor.getObjectByName('mixamorigHead'),chest=actor.getObjectByName('mixamorigSpine2');
  const aim=new T.Vector3(),base=new T.Vector3(),neck=new T.Vector3();
  let target,prev=-1,disabled=false;
  function release(){
    sign.material.map=original;target?.dispose();target=null;prev=-1;
    scene.background?.dispose();scene.background=null;
  }
  function init(lite){
    const canvas=document.createElement('canvas');canvas.width=768;canvas.height=288;
    const c=canvas.getContext('2d'),g=c.createLinearGradient(0,0,768,288);
    ['#442184','#be63c6','#5343ba'].forEach((v,i)=>g.addColorStop(i/2,v));
    c.fillStyle=g;c.fillRect(0,0,768,288);
    for(let i=1;i<78;i++){
      const x=(i*119)%768,y=(i*53)%288,r=2+i%8;
      c.fillStyle=i%4?'#ffefef3a':'#ffffffb0';
      c.beginPath();c.moveTo(x-r,y);c.quadraticCurveTo(x,y,x,y-r*1.6);
      c.quadraticCurveTo(x,y,x+r,y);c.quadraticCurveTo(x,y,x,y+r*1.6);c.quadraticCurveTo(x,y,x-r,y);c.fill();
    }
    c.textAlign='center';c.fillStyle='#fff';c.shadowBlur=12;c.shadowColor='#542598';
    c.font='italic 900 48px sans-serif';c.fillText('HIKARI',157,140);
    c.fillStyle='#ffef9e';c.font='bold 23px sans-serif';c.fillText('✦  L I V E  ✦',157,179);
    scene.background=new T.CanvasTexture(canvas);scene.background.colorSpace=T.SRGBColorSpace;
    target=new T.WebGLRenderTarget(lite?512:768,lite?192:288);
  }
  function render(renderer,view,t,hook,lite){
    if(disabled||!head||!chest||!actor.visible||Math.abs(t-prev)<1/(lite?12:24))return;
    if(view.position.distanceToSquared(actor.position)>55*55)return;
    const old=renderer.getRenderTarget();
    try{
      if(!target)init(lite);
      prev=t;
      actor.updateWorldMatrix(true,true);
      head.getWorldPosition(aim);chest.getWorldPosition(neck);actor.getWorldPosition(base);
      const h=Math.max(.65,neck.distanceTo(base)*1.95);
      const cut=Math.floor(t/5)%6,wide=!hook&&cut===4;
      const angle=wide?-.46:cut===1?.37:cut===3?-.29:.08*Math.sin(t*.65);
      if(wide)aim.lerp(base,.23);else aim.y+=h*(hook?.098:.057);
      const d=h*(wide?2.45:hook?.82:1.12);
      camera.position.set(aim.x+d*Math.sin(angle),aim.y+.035*h,aim.z+d*Math.cos(angle));
      camera.lookAt(aim);
      // タイトルと顔を左右に分け、ステージを横切っても構図を保つ。
      camera.setViewOffset(768,288,-125,0,768,288);
      renderer.setRenderTarget(target);
      scene.children.push(actor);
      try{renderer.render(scene,camera);}finally{scene.children.pop();}
      sign.material.map=target.texture;
    }catch(e){disabled=true;release();console.warn('ライブモニター',e);}
    finally{renderer.setRenderTarget(old);}
  }
  return {render,release};
}
