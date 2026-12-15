// Timeline gestures stay outside the document until release. All edits use the editor's undo stack.
export function bindTimeline(el,api){
  let drag;
  // The compatibility click can land on the new sheet and dismiss it on touchscreens.
  el.addEventListener("touchend",e=>e.preventDefault(),{passive:false});
  const time=e=>{
    const r=el.getBoundingClientRect();
    return +el.dataset.a+Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*Number(el.dataset.span);
  };
  el.onpointerdown=e=>{
    if(e.button||drag||!api.ready())return;
    e.preventDefault();
    api.stop();el.setPointerCapture(e.pointerId);
    const handle=e.target.closest('[data-point]'),r=el.getBoundingClientRect();
    const y=e.clientY-r.top;
    const lane=el.classList.contains('paired')&&y>=17?(y<54?'pose':'step'):'';
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,handle,lane,at:time(e),span:+el.dataset.span,width:r.width};
    if(handle){drag.point={...handle.dataset};drag.at=+handle.dataset.at;}
    if(!lane&&!handle)api.scrub(time(e));
  };
  el.onpointermove=e=>{
    const a=drag;if(!a||a.id!==e.pointerId)return;
    if(!a.moved&&Math.hypot(e.clientX-a.x,e.clientY-a.y)<6)return;
    a.moved=true;
    if(a.handle&&a.point.point!=='clip'){
      const dx=(e.clientX-a.x)*a.span/a.width;
      a.to=api.target(a.point,a.at+dx,a.span/a.width);
      a.handle.style.left='clamp(16px,'+(a.to-Number(el.dataset.a))*100/a.span+'%,calc(100% - 16px))';
      a.handle.classList.add('moving');
      api.preview(a.to,a.point);
    }else api.scrub(time(e));
  };
  function end(e){
    const a=drag;if(!a||e.pointerId!==a.id)return;
    drag=null;
    if(e.type!=='pointerup')return api.cancel();
    if(a.moved){
      if(a.to!=null&&a.to!==a.at)return api.move(a.point,a.to);
      if(a.handle)return api.cancel();
      return;
    }
    if(a.handle)return api.open(a.point);
    if(a.lane)return api.insert(a.lane,a.at);
  }
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=end;
}
