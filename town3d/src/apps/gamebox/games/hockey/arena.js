import * as T from 'three';
import { X, Y, clamp } from './match.js';
import { paint, glow, ice, stadium, TEAM, GOLD, VIOLET } from './art.js';
import { chassis, mallet, puck, spinner } from './models.js';

// A single calibrated perspective camera. Touch, meshes and sparks all use this transform.
export function cameraFor(m, w, h, reduced) {
  const duel = m.two, d = duel ? 32 : 41;
  const fly = reduced || duel ? 0 : Math.max(0, 1 - m.time/1.06) ** 2;
  const goal = !reduced && !duel && m.phase === 'goal' ? Math.sin(Math.PI * m.wait / 1.18) ** 2 : 0;
  const angle = duel ? Math.PI / 2 : (65 - 36*fly - 9*goal)*Math.PI/180;
  const s = Math.sin(angle), c = Math.cos(angle);
  const margin = clamp(h*.073,42,80);
  const t = 11.54*s/(d+11.54*c), b = 11.54*s/(d-11.54*c);
  const f = Math.min(w*.493*(d-10.4*c)/5.6, (h-2*margin)/(t+b))*(1+.49*fly+.12*goal);
  const cx = w/2, cy = (h+f*(t-b))/2 - h*.09*fly + (m.winner ? -1 : 1)*h*.067*goal;
  function project(x,y,z=0) {
    const k = f/(d-c*y-s*z);
    return { x: cx+x*k, y: cy+(y*s-z*c)*k, k };
  }
  function pick(px,py) {
    const q = py-cy, y = q*d/(f*s+q*c);
    return { x: (px-cx)*(d-c*y)/f, y };
  }
  return { project, pick, w, h, cy, d, f, s, c, margin, top:cy-t*f, bottom:cy+b*f };
}

function modelGeometry(faces) {
  const xyz = [], colors = [], indices = [], tint = new T.Color();
  for (const [col, vertices, shades] of faces) {
    const offset = xyz.length/3;
    vertices.forEach(([x,y,z],i) => {
      xyz.push(x,z,y);
      tint.set(shades ? shades[i] : col); colors.push(tint.r,tint.g,tint.b);
      if (i>=2) indices.push(offset, offset+i-1, offset+i);
    });
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);
  return geo;
}

function gpu(cv, gl, parts) {
  const renderer = new T.WebGLRenderer({canvas:cv, context:gl, antialias:true, alpha:false});
  renderer.setClearColor(0x04081a);
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(35,1,1,120);
  const solid = new T.MeshBasicMaterial({vertexColors:true, side:T.DoubleSide});
  const cache = new Map(), shared = new Set([solid]);
  for (const item of parts) {
    const id = item.image || item.faces;
    if (!cache.has(id)) {
      let geometry, material;
      if (item.image) {
        const tex = new T.CanvasTexture(item.image);
        tex.colorSpace = T.SRGBColorSpace;
        tex.anisotropy = Math.min(4,renderer.capabilities.getMaxAnisotropy());
        geometry = new T.PlaneGeometry(item.w,item.h);
        geometry.rotateX(-Math.PI/2);
        material = new T.MeshBasicMaterial({map:tex,transparent:!!item.transparent,depthWrite:!item.transparent});
        shared.add(tex); shared.add(material);
      } else {
        geometry = modelGeometry(item.faces);
        material = solid;
      }
      shared.add(geometry);
      cache.set(id,[geometry,material]);
    }
    item.mesh = new T.Mesh(...cache.get(id)); scene.add(item.mesh);
  }
  const v = new T.Vector3();
  let last = 0;
  return {
    resize(w,h,r) { renderer.setSize(Math.round(w*r),Math.round(h*r),false); last=0; },
    draw(cam) {
      if (last !== cam.f) {
        const {w,h,d,s,c,f,cy}=cam;
        camera.fov=2*Math.atan(h/(2*f))*180/Math.PI;
        camera.aspect=w/h;
        camera.position.set(0,d*s,d*c); camera.up.set(0,c,-s);
        camera.lookAt(v); camera.updateProjectionMatrix();
        camera.projectionMatrix.elements[9]=2*cy/h-1;
        camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
        last=f;
      }
      for (const p of parts) {
        p.mesh.visible = !p.hide;
        if(p.hide) continue;
        p.mesh.position.set(p.x,p.z,p.y);
        p.mesh.rotation.y = -p.angle;
        p.mesh.scale.set(p.size,p.height,p.size);
      }
      renderer.render(scene,camera);
    },
    dispose() {
      shared.forEach(a=>a.dispose());
      renderer.dispose();
      renderer.forceContextLoss?.();
    }
  };
}

// WebViews without WebGL2 use the same profiles, caching the fixed scenery.
// Subdivide a textured plane into short scan bands for perspective-correct foreshortening.
function software(cv, parts) {
  const g = cv.getContext('2d',{alpha:false,willReadFrequently:true}), base = document.createElement('canvas');
  const bg = base.getContext('2d',{alpha:false,willReadFrequently:true});
  let last=0, ratio=1;
  function lathe(ctx,p,project) {
    // Paint whole rings instead of issuing a separate Canvas command for every facet.
    const section=p.faces.profile.section;
    const centre=project(p.x,p.y,0);
    const paint=ctx.createLinearGradient(centre.x-centre.k,0,centre.x+centre.k,0);
    for(const [t,c] of [[0,'#06113556'],[.18,'#ffffff54'],[.33,'#ffffff00'],[.65,'#030a2438'],[.85,'#affaff4a'],[1,'#05103148']])paint.addColorStop(t,c);
    let prev;
    for(let i=0;i<section.length;i++){
      const [r,z,c]=section[i];
      const h=z*p.height,a=project(p.x,p.y,h);
      const ry=Math.max(.045,Math.abs(project(p.x,p.y+r*p.size,h).y-a.y));
      const cur={x:a.x,y:a.y,w:Math.max(.045,a.k*r*p.size),h:ry};
      if(prev){
        ctx.beginPath();
        const outer=prev.w>cur.w?prev:cur;
        if(Math.abs(cur.w-prev.w)>=Math.hypot(cur.y-prev.y,cur.x-prev.x)){
          ctx.ellipse(outer.x,outer.y,outer.w,outer.h,0,0,2*Math.PI);
        } else {
          const top=prev.y<cur.y?prev:cur, bot=top===cur?prev:cur;
          ctx.ellipse(top.x,top.y,top.w,top.h,0,Math.PI,Math.PI*2);
          ctx.ellipse(bot.x,bot.y,bot.w,bot.h,0,0,Math.PI);
        }
        ctx.closePath();ctx.fillStyle=c;ctx.fill();
        ctx.fillStyle=paint;ctx.fill();
      }
      prev=cur;
    }
  }
  function drawItem(ctx, p, project) {
    if (p.image) {
      const count = p.fixed ? Math.round(p.h*10) : 5;
      const { image, x, y, z, w, h } = p;
      const width = w*p.size, length = h*p.size;
      for(let i=0;i<count;i++){
        const y0=y + length*(i/count-.5);
        const l=project(x-width/2,y0,z), r=project(x+width/2,y0+length/count,z);
        ctx.drawImage(image, 0,image.height*i/count,image.width,image.height/count,l.x,l.y,r.x-l.x,r.y-l.y+.62/ratio);
      }
      return;
    }
    const s = Math.sin(p.angle)*p.size, c = Math.cos(p.angle)*p.size;
    if(p.faces.profile) lathe(ctx,p,project);
    for(let i=p.faces.profile?.start||0;i<p.faces.length;i++){
      const [col, vertices, shades]=p.faces[i];
      ctx.beginPath();
      for (const [x,y,z] of vertices) {
        const q=project(p.x+x*c-y*s,p.y+y*c+x*s,p.z+z*p.height);
        ctx.lineTo(q.x,q.y);
      }
      ctx.closePath(); ctx.fillStyle = shades ? shades[1] : col;
      ctx.fill(); ctx.lineWidth=.66/ratio; ctx.strokeStyle=ctx.fillStyle; ctx.stroke();
    }
  }
  return {
    resize(w,h,r) {
      ratio=r; last=0;
      base.width=cv.width=Math.round(w*r); base.height=cv.height=Math.round(h*r);
      bg.setTransform(r,0,0,r,0,0); g.setTransform(r,0,0,r,0,0);
    },
    draw(cam){
      if (last!==cam.f) {
        bg.fillStyle='#04081a'; bg.fillRect(0,0,cam.w,cam.h);
        for(const p of parts) if(p.fixed) drawItem(bg,p,cam.project);
        last=cam.f;
      }
      g.drawImage(base,0,0,cam.w,cam.h);
      const live = parts.filter(p=>!p.fixed && !p.hide);
      live.sort((a,b)=> (a.image ? -1 : 0)-(b.image ? -1 : 0) || a.y-b.y);
      for(const p of live) drawItem(g,p,cam.project);
    },
    dispose(){ base.width=base.height=0; }
  };
}

export function arena(box, match, surface) {
  const items=[];
  function add(def) {
    const p={x:0,y:0,z:0,angle:0,size:1,height:1,...def}; items.push(p);
    return p;
  }
  add({fixed:true,image:stadium(),w:38.4,h:38.4,z:-.9});
  add({fixed:true,image:ice(match),w:2*X,h:2*Y});
  add({fixed:true,faces:chassis(match)});
  function piece(faces,c,r) {
    const shadow = paint(128,128, g=>{
      glow(g,0,0,64,64,c,.64);
      glow(g,2,5,38,35,'#03071a',.95);
      glow(g,2,5,32,32,'#03071a',.95);
    });
    return { model:add({faces}), light:add({image:shadow,w:r*4.3,h:r*4.3,z:.012,transparent:true}) };
  }
  const players = TEAM.map((color,i)=>piece(mallet(i),color,.86));
  const devices = match.gates.map((b,i)=>piece(spinner(match.warp,i),match.warp&&i?'#4bffdc':VIOLET,.78));
  const disk = puck(), disks = Array.from({length:3},()=>piece(disk,GOLD,.48));
  const reduced = !!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  let fixedCamera = reduced;
  let cv, engine, cam, pixel, disposed=false;
  function canvas(){
    const el=document.createElement('canvas');
    el.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block';
    box.insertBefore(el,surface.cv);
    return el;
  }
  function fallback(){
    if(disposed) return;
    if(engine){
      cv.removeEventListener('webglcontextlost',fallback);
      engine.dispose(); cv.remove(); cv=canvas();
    }
    fixedCamera=true;
    engine = software(cv,items);
    if (cam) engine.resize(cam.w,cam.h,pixel);
  }
  cv=canvas();
  const gl=cv.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'low-power'});
  if (gl) {
    try {
      engine=gpu(cv,gl,items);
      cv.addEventListener('webglcontextlost',fallback);
    } catch {
      cv.remove(); cv=canvas(); fallback();
    }
  } else fallback();
  function resize(){
    if(cam && box.clientWidth===cam.w && box.clientHeight===cam.h
       && surface.dpr===Math.min(2,window.devicePixelRatio||1))return;
    surface.resize();
    const { W,H,dpr }=surface;
    pixel=Math.min(dpr,Math.sqrt(1100000/(W*H)));
    engine.resize(W,H,pixel);
    cam=cameraFor(match,W,H,fixedCamera);
  }
  function place({model,light}, p, angle, height, size=1) {
    model.hide=light.hide=!p;
    if(!p) return;
    model.x=light.x=p.x; model.y=light.y=p.y;
    model.angle=angle; model.height=height; model.size=size; light.size=size;
  }
  resize();
  return {
    resize, reduced, get cam(){return cam;},
    draw(){
      cam=cameraFor(match,surface.W,surface.H,fixedCamera);
      match.mallets.forEach((m,i)=>place(players[i],m,match.two&&i ? Math.PI : 0,1-m.pulse*.16));
      match.gates.forEach((b,i)=>place(devices[i],b,b.dir*(match.time*(match.warp?2.8:1.45)+b.pulse*.6),1+b.pulse*.5));
      const hide=match.phase==='goal'||match.phase==='done';
      disks.forEach((o,i)=>{
        const p=match.pucks[i];
        place(o,!hide && p,p?.spin||0,1);
        if(p) o.model.z=match.phase==='serve' ? .18*clamp((match.wait-.31)*2,0,1) : 0;
      });
      engine.draw(cam);
      return cam;
    },
    dispose(){
      disposed=true;
      cv.removeEventListener('webglcontextlost',fallback);
      engine.dispose(); cv.remove();
      items.forEach(p=>{ if(p.image) p.image.width=p.image.height=0; });
    }
  };
}
