import {propSizes} from './propsCatalog.js';
import {tracks} from './poseBank.js';
import {gestureKey,gestures} from './motionCatalog.js';
import {jumpPose} from './jump.js';
const rig = (() => {
  let t = Math.PI, e = 2 * t, { sin: n, cos: a, min: i, max: o, sqrt: r, abs: s, hypot: l, atan2: d, acos: p } = Math, u = (C, E = 0, W = 1) => o(E, i(W, C)), f = (C, E, W) => C + (E - C) * W;
  function A(C, E, W) {
    let M = u((W - C) / (E - C));
    return M * M * (3 - 2 * M);
  }
  function b(C, E) {
    if (C <= E[0][0]) return E[0].slice(1);
    for (let W = 1; W < E.length; W++) {
      let M = E[W - 1], rt = E[W];
      if (C > rt[0]) continue;
      let pt = E[W - 2] || M, bt = E[W + 1] || rt, St = rt[0] - M[0], dt = (C - M[0]) / St;
      return M.slice(1).map((ht, qt) => {
        let Lt = qt + 1, re = rt[Lt] - ht, Se = (ht - pt[Lt]) * re <= 0 ? 0 : (rt[Lt] - pt[Lt]) * St / (rt[0] - pt[0]), ve = re * (bt[Lt] - rt[Lt]) <= 0 ? 0 : (bt[Lt] - ht) * St / (bt[0] - M[0]);
        return f(ht, rt[Lt], dt * dt * (3 - 2 * dt)) + dt * (1 - dt) * ((1 - dt) * Se - dt * ve);
      });
    }
    return E.at(-1).slice(1);
  }
  let m = ([C, E], [W, M]) => [C + W, E + M], g = ([C, E], [W, M]) => [C - W, E - M], w = (C, E) => [E * n(C), E * a(C)];
  function k([C, E], W) {
    return [a(W) * C - n(W) * E, n(W) * C + a(W) * E];
  }
  function H(C, E, W, M, rt) {
    let [pt, bt] = g(E, C), St = u(l(pt, bt), s(W - M) + 1e-3, W + M - 1e-3), dt = d(bt, pt), ht = dt + rt * p(u((St * St + W * W - M * M) / (2 * W * St), -1, 1));
    return [C, m(C, [W * a(ht), W * n(ht)]), m(C, [St * a(dt), St * n(dt)])];
  }
  let v = propSizes, P = { idle: 3.7, walk: 2.36, run: 1.48, kick: 2.5, hold: 3, give: 3.55 }, L = { thigh: 56, shin: 55, upper: 41, fore: 37, spine: 68, neck: 14 }, _ = (C) => o(18 * a(C) + 28 * n(C), 18 * a(C) - 11 * n(C), 16);
  function lt(C, E) {
    let W = E ? 0.32 : 0.6, M = E ? 236 : 148, rt = E ? 38 : 40, pt = E ? 0.73 : 0.61, bt = E ? -0.1 : -0.2;
    if (C < W) {
      let Lt = C / W, re = bt * (1 - A(0, 0.23, Lt)) + pt * A(0.68, 1, Lt);
      return [rt - M * C, -_(re), re];
    }
    let St = (C - W) / (1 - W), [dt, ht, qt] = b(St, E ? [[0, rt - M * W, -_(pt), pt], [0.16, -59, -58, 1.1], [0.32, -56, -84, 1.3], [0.5, -16, -66, 0.98], [0.68, 34, -67, 0.5], [0.86, 51, -39, 0.08], [1, rt, -_(bt), bt]] : [[0, rt - M * W, -_(pt), pt], [0.19, -52, -49, 0.65], [0.35, -30, -51, 0.48], [0.61, 17, -36, -0.01], [0.81, 40, -30, -0.19], [0.92, 44, -25, -0.24], [1, rt, -_(bt), bt]]);
    return [dt, i(-_(qt), ht), qt];
  }
  function I(C, E, W = 'flower', M = false) {
    if(tracks)return frame(C,E,W,M);
    return solve(C,E,W,M);
  }
  function solve(C, E, W = "flower", M = false) {
    let rt = C === "walk", pt = C === "run", bt = rt || pt, St = C === "kick", dt = C === "give", ht = C === "hold", qt = 2 * E % 1, Lt = n(E * e), re = 0.025, Se = 0.02, ve = [0, -124 + 1.3 * Lt], Ct = [[-20, -18, 0], [18, -18, 0]], hn = [], fa = 0, qo = 0, Gi = null, Tn = 0, Kt = (Rt, Wt, _t = "loose", De = 0.96) => ({ a: Rt, b: Wt, kind: _t, rot: De });
    if (hn = [Kt(0.15, 0.17), Kt(-0.37, 0.35)], bt) {
      let Rt = pt ? 0.15 : 0.3, Wt = a(2 * e * (qt - Rt));
      ve = [0, pt ? -115 + 10 * Wt : -121 - 4.1 * Wt], re = (pt ? 0.249 : 0.056) + (pt ? 0.031 : 0.02) * n(2 * e * (qt - Rt)), Se = pt ? 0.064 + 0.033 * Wt : 0.022 * Wt, qo = n(e * (qt - 0.05)), fa = pt ? 0.13 : 0;
      for (let _t = 0; _t < 2; _t++) {
        let De = (qt + 0.5 * _t) % 1;
        Ct[_t] = lt(De, pt);
        let be = -a(e * (De + (pt ? 0.055 : 0.025)));
        hn[_t] = pt ? Kt(-0.44 + 0.88 * be, 1.23 + 0.25 * be, "fist", 0.92 - 0.96 * be) : Kt(-0.21 + 0.52 * be, 0.4 + 0.18 * be, "loose", 1.38 - 0.54 * be);
      }
    } else if (St) {
      let [Rt, Wt, _t, De, be, Aa, Lr, xa] = b(E, [[0, -17, -18, 0, -1, -123, 0.03, -0.32, 0.23], [0.14, -20, -18, 0, 4, -120, 0.1, -0.13, 0.28], [0.26, -61, -59, 0.79, 12, -116, 0.26, 0.47, -0.6], [0.342, -75, -81, 1.06, 15, -117, 0.28, 0.7, -0.78], [0.41, -36, -43, 0.7, 18, -116, 0.16, 0.36, -0.39], [0.457, 6, -23, 0.122, 17, -119, 0.037, -0.06, 0.08], [0.5, 51, -24, -0.091, 11, -120, -0.074, -0.62, 0.73], [0.56, 88, -57, -0.3, 7, -121, -0.17, -1.12, 0.81], [0.62, 99, -80, -0.515, 6, -122, -0.205, -1.16, 0.68], [0.69, 88, -62, -0.33, 8, -119, -0.105, -0.76, 0.29], [0.8, 48, -18, 0, 12, -115, 0.044, -0.41, 0.18], [0.91, 48, -18, 0, 16, -122, 0.037, -0.19, 0.34], [1, 48, -18, 0, 16, -122, 0.02, -0.19, 0.34]]);
      ve = [De, be], re = Aa, fa = 0.72 - 0.44 * A(0.48, 0.7, E), Se = 0.16 - 0.225 * A(0.49, 0.73, E), Ct = [[19, -18, 0], [Rt, i(-_(_t), Wt), _t]], hn = [Kt(xa, 0.58, "loose", 1.18 - xa), Kt(Lr, 0.42, "fist", 1.18 - Lr)];
      let [Ho, Io] = v[W], ri = u((E - 0.5) * P.kick, 0, 1.2), Er = 81 + Ho, Go = -Io, Oi = 0;
      if (W === "ball") {
        let tn = ri * 1.02;
        Oi = 169 * (1 - Math.exp(-1.88 * tn));
        let Zr = tn < 0.57 ? tn / 0.57 : tn < 0.88 ? (tn - 0.57) / 0.31 : u((tn - 0.88) / 0.14);
        Go -= 4 * (tn < 0.57 ? 52 : tn < 0.88 ? 15 : 3.3) * Zr * (1 - Zr);
      } else {
        let si = u(ri / 0.91);
        if (Oi = (W === "box" ? 98 : 138) * (1 - (1 - si) ** 2), W === "apple") {
          let tn = u(ri / 0.37);
          Go -= 76 * tn * (1 - tn);
        }
      }
      Gi = { x: Er + Oi, y: Go, rot: W === "box" ? 0 : Oi / Ho, item: W, owner: -1 };
    } else if (ht || dt) {
      let [Rt, Wt] = v[W], _t = W === "flower", De = W === "apple", be = dt ? M ? A(0.2, 0.45, E) * (1 - A(0.57, 0.87, E)) : A(0.12, 0.44, E) * (1 - A(0.58, 0.83, E)) : 0, Aa = dt ? M ? A(0.19, 0.454, E) : 1 - A(0.555, 0.79, E) : 1, Lr = dt ? A(0.1, 0.47, E) + A(0.54, 0.86, E) : 0, xa = ht ? A(0.05, 0.41, E) * (1 - A(0.65, 0.98, E)) : 0, Ho = _t ? 62 : De ? 50 : 57, Io = dt ? 92 + (Lr - 1) * (92 - Ho) * (M ? -1 : 1) : Ho + 3 * xa, ri = dt ? -150 - 11 * A(0.1, 0.44, E) - 6 * A(0.58, 0.84, E) - 5 * Math.sin(t * A(0.12, 0.44, E)) - 5 * Math.sin(t * A(0.57, 0.85, E)) : -151 - 26 * xa + Lt * 2;
      _t && (ri += dt ? 1 : 11 - 3 * xa);
      let Er = M ? A(0.375, 0.466, E) : 1 - A(0.554, 0.644, E), Go = M ? -1 : 1;
      Gi = { x: dt ? (Io - 92) * Go : Io, y: ri, rot: _t ? -0.125 - 0.055 * Lt + (dt ? 0.27 * A(0.52, 0.87, E) : 0) : 0, item: W, owner: dt && E >= 0.51 ? 1 : 0 }, ve = [(M ? 1 : -1) + be * 12, -124 + 3 * be + 0.85 * Lt], re = 0.045 + 0.165 * be - 0.045 * xa, Ct = [[-18, -18, 0], [20, -18, 0]], Se = 0.113 + 0.088 * xa - 0.092 * be, fa = 0.6 - 0.5 * be;
      let Oi = _t ? "grip" : De ? "cradle" : "support", si = Io - (_t ? 5 : De ? 9 : Rt - 5), tn = ri + (_t ? M ? 8 : -7 : De ? 8 : Wt - 7);
      if (dt && (M && E < 0.43 || !M && E > 0.57)) {
        let X0 = 1 - Er;
        si = f(si, 92 - (_t ? 9 : De ? 13 : Rt + 5), X0), tn = f(tn, -149 + (_t ? M ? 15 : -9 : Wt + 1), X0);
      }
      let Zr = -0.08 - 0.14 * xa;
      hn[1] = { ...Kt(-0.31, 0.38, "loose"), aim: [si - 10, tn + 2], take: Aa, kind: Aa < 0.22 ? "loose" : Er < 0.36 ? "open" : Oi, rot: f(1.23, Zr, Aa) }, _t || De ? hn[0] = Kt(-0.21 - 0.42 * be, 0.36 + 0.24 * be, "loose", 1.32 + 0.15 * be) : hn[0] = { ...Kt(0.11, 0.15, "loose"), aim: [i(85, si + 18), tn + 5], take: Aa, kind: Aa < 0.2 ? "loose" : "support", rot: f(1.05, -0.16, Aa) }, Tn = Aa;
    }
    let In = (Rt, Wt) => m(ve, k([Rt, Wt], re)), oi = In(0, -L.spine - L.neck), Ro = Ct.map(([Rt, Wt, _t], De) => ({ p: H(m(ve, [De ? -5 : 5, 0]), [Rt, Wt], L.thigh, L.shin, -1), a: _t })), Mt = hn.map((Rt, Wt) => {
      let _t = In((Wt ? -1 : 1) * (16 + 4 * qo), -L.spine), De = m(_t, w(Rt.a, L.upper)), be = m(De, w(Rt.a + Rt.b, L.fore));
      return { p: Rt.aim ? H(_t, [f(be[0], Rt.aim[0], Rt.take), f(be[1], Rt.aim[1], Rt.take)], L.upper, L.fore, 1) : [_t, De, be], kind: Rt.kind, rot: Rt.rot, aim: Rt.aim, take: Rt.take };
    });
    return { verb: C, partner: M, hip: ve, lean: re, head: Se, neck: oi, legs: Ro, arms: Mt, prop: Gi, t: E, gaze: fa, brace: Tn, swing: qo };
  }
  let O = { i: ["#1756b1", "#133e8a", "#d5a465", "#b47d39", "#f2cb8f", "#154fa0"], you: ["#ffe8b2", "#ebc98f", "#668e36", "#4d722a", "#a5be63", "#527934"], he: ["#f6720a", "#cd4a0b", "#504844", "#3b3436", "#948475", "#de4b21"], she: ["#dc365f", "#b62850", "#202c59", "#16234b", "#21315d", "#1f2b54"] }, K = "#ffbd7f", N = "#ffc78a", at = "#ed924d", it = "#1d1c1b", B = "#182647", X = /* @__PURE__ */ new Map(), h;
  function j(C, E, W, M = 1) {
    let rt = X.get(C);
    rt || (rt = new Path2D(C), X.set(C, rt)), E && (h.fillStyle = E, h.fill(rt)), W && (h.strokeStyle = W, h.lineWidth = M, h.stroke(rt));
  }
  function z(C, E, W, M, rt, pt = 0) {
    h.beginPath(), h.fillStyle = rt, h.ellipse(C, E, W, M, pt, 0, e), h.fill();
  }
  function G(C, E, W, M = 2) {
    h.lineWidth = M, h.strokeStyle = W, h.beginPath(), h.moveTo(...C), h.lineTo(...E), h.stroke();
  }
  function Z(C, E, W, M) {
    h.save(), h.translate(C, E), W && h.rotate(W), M(), h.restore();
  }
  function mt(C, E, W, M, rt, pt) {
    h.fillStyle = pt, h.beginPath(), h.roundRect ? h.roundRect(C, E, W, M, rt) : h.rect(C, E, W, M), h.fill();
  }
  // Shared whole-body expressions. Angles are in radians from the downward
  // vertical, just as in the walk cycle. The resting frame is usable as an icon.
  // [lean, head, knee bend, [upper, forearm, hand] x 2]
  const expressions={
    happy:   [-.03,-.07, 0, [2.17,2.44,'open'],[-2.14,-2.40,'open']],
    excited: [.08,-.10, 2, [1.34,2.95,'fist'],[-1.38,-2.94,'fist']],
    ready:   [.18, .00, 7, [ .93,1.56,'fist'],[-1.14, .36,'fist']],
    afraid:  [-.18,.06,10, [1.09,2.68,'open'],[-.74,1.95,'open']],
    shy:     [.05, .21, 2, [ .08,-.59,'loose'],[-.54,1.10,'loose']],
    kind:    [.10,-.07, 1, [1.05,1.85,'support'],[-.24,1.99,'loose']],
    tired:   [.21, .33,10, [ .05,.13,'loose'],[-.22,.14,'loose']],
    sad:     [.09, .34, 4, [ .15,-.16,'loose'],[-.12,.42,'loose']],
    upset:   [.03, .13, 4, [ .40,-.24,'fist'],[-.61,.32,'fist']],
    sleepy:  [.23,.4,8,[ .12,-.32,'loose'],[-1,2.57,'fist']],
    angry:   [.12,.08,5,[ .59,.14,'fist'],[-.78,-.62,'fist']],
    worried: [.11, .23, 3, [ .54,2.96,'fist'],[-.21,1.48,'loose']],
    surprised:[-.16,-.14,12,[ 1.48,2.64,'open'],[-1.36,-2.5,'open']],
    proud:   [-.12,-.21,2,[ 1.01,-.74,'fist'],[-1.1,.86,'fist']],
    strong:  [-.08,-.15,5,[1.6,-2.83,'fist'],[-1.48,2.96,'fist']],
    hungry:  [.14,.16,9,[.34,-.87,'open'],[-.17,1.08,'open']],
    cold:    [.2,.23,12,[.06,-1.78,'fist'],[-.11,1.97,'fist']],
    hot:     [.06,-.08,3,[1.3,-2.63,'open'],[-.4,.22,'loose']],
    sick:    [.22,.31,12,[.84,-2.69,'open'],[-.17,1.15,'loose']],
    curious: [.27,-.15,6,[.53,2.86,'loose'],[-.48,.15,'loose']],
    relaxed: [-.08,-.12,1, [ .50,.59,'loose'],[-.57,-.48,'loose']]
  };
  const similar={
    asleep:'sleepy',glad:'happy',cheerful:'happy',pleased:'happy',joyful:'happy',
    amazed:'surprised',shocked:'surprised',mad:'angry',ill:'sick',unhappy:'sad',
    scared:'afraid',frightened:'afraid',anxious:'worried',nervous:'worried',
    embarrassed:'shy',exhausted:'tired',confident:'proud',calm:'relaxed',
    powerful:'strong',friendly:'kind',grateful:'kind','in love':'kind'
  };
  const moods=Object.freeze([...Object.keys(expressions),...Object.keys(similar)]);
  function mood(word, phase=1){
    if(!tracks)return solveMood(word,phase);
    const key=similar[word]||word;
    return moods.includes(word)?sample('face:'+key,u(phase)):I('idle',u(phase));
  }
  function solveMood(word, phase=1){
    const time=u(phase), pose=I('idle',time);
    if(!moods.includes(word)||!time)return pose;
    word=similar[word]||word;
    const [lean,head,bend,...arms]=expressions[word], joy=word==='happy'||word==='excited';
    const amount=A(0,joy?.39:.58,time);
    // Bend, lift, then absorb the landing. Foot targets stay planted outside
    // the ballistic phase. The last pose keeps the expression and gesture.
    const air=joy?u((time-.29)/.38):0;
    const jump=4*air*(1-air), lift=jump*(word==='happy'?27:18);
    const dip=joy?b(time,[[0,0],[.17,14],[.29,-1],[.67,-1],[.75,10],[.92,0]])[0]:0;
    const hip=[-12*lean*amount,f(pose.hip[1],(joy?-126:-124)+bend,amount)+dip-lift];
    const tremor=word==='cold'||word==='afraid'||word==='angry';
    if(tremor)hip[0]+=Math.sin(time*47)*2.4*Math.sin(time*Math.PI);
    const nod=word==='sleepy'||word==='sick'?Math.sin(time*Math.PI)*.1:0;
    pose.lean=f(pose.lean,lean,amount)+dip*.005+nod;
    pose.head=f(pose.head,head,A(0,.48,time));pose.hip=hip;
    const local=(x,y)=>m(hip,k([x,y],pose.lean));
    pose.neck=local(0,-L.spine-L.neck);
    pose.legs=pose.legs.map((leg,index)=>{
      const side=index?1:-1;
      const ankle=[leg.p[2][0]+side*(joy?7*amount:0)+side*jump*10,-18-lift-6*jump];
      const root=m(hip,[side*f(-5,10,amount),0]);
      return {p:H(root,ankle,L.thigh,L.shin,-1),a:jump*side*.18};
    });
    pose.arms=arms.map(([upper,fore,kind],index)=>{
      const side=index?-1:1, swing=joy?A(.14,.52,time):amount;
      const shoulder=local(side*(16+4*amount),-L.spine);
      const elbow=m(shoulder,w(f(index?-.37:.15,upper,swing),L.upper));
      const angle=f(index?-.02:.32,fore,swing);
      return {p:[shoulder,elbow,m(elbow,w(angle,L.fore))],
        kind:swing>.33?kind:'loose',rot:f(.96,t/2-fore,swing),mirror:index&&fore<0};
    });
    if(time>.08)pose.mood=word;
    return pose;
  }
  // Work in the original skeleton's local coordinates. One gesture drives
  // every character, including a mirrored actor in a passive clause.
  function motion(type, time, expression) {
    const key=gestureKey(type);
    if(key==='walk'||key==='run')return I(key,time);
    if(key.startsWith('face:'))return mood(key.slice(5),time);
    const q=tracks?sample(key,time):solveGesture(key,time);
    if(key==='heart')q.mood=type.path==='away'?'upset':'kind';
    if(key!=='smile'&&!q.mood&&moods.includes(expression))q.mood=expression;
    return q;
  }
  function solveGesture(v,time){
    if(v==='smile'||v==='grin'){
      const q=I('idle',time);
      if(time>.12)q.mood='happy';
      q.head-=.085*n(t*time);q.gaze=.28;
      return q;
    }
    const q=I('idle',time),reach=A(.02,.52,time),swing=n(e*time*2),beat=swing*reach,
      peak=n(t*time),clap=(1-a(e*time*3))*.5,up=A(.15,.78,time);
    let lean=0,head=0,lift=0,dip=0,foot=0,hand=null,other=null,grip='open';
    if(['sit','stand','squat','kneel'].includes(v)){
      const amount=v==='stand'?1-up:up;
      dip=amount*(v==='kneel'?49:42);foot=amount*(v==='kneel'?-32:46);
      lean=.2*peak;hand=[35,63];other=[48,60];
      if(v==='sit'||v==='stand')q.chair=true;
    }else if(['jump','leap','skip','hop','dance'].includes(v)){
      return jumpPose(q,v,time,{L,H,m,k,w,sole:_});
    }else if(v==='sleep'){
      lean=.34*up;head=.52*up;dip=29*up;hand=[44,-12];other=[44,-8];q.mood='tired';
    }else if(v==='stretch'){
      lean=-.12*peak;head=-.22*peak;hand=[-38,-64];other=[42,-60];q.mood='happy';
    }else if(v==='wave'){
      hand=[58+beat*18,-24];q.mood='kind';
    }else if(v==='clap'){
      hand=[45+22*clap,-8];other=[86-19*clap,-8];
    }else if(v==='bend'){
      lean=.58*peak;dip=34*peak;hand=[28,65];other=[40,60];head=.39*peak;
    }else if(v==='nod'){head=.22*beat}
    else if(v==='swim'){
      lean=.36;hand=[69*a(e*time),-54*swing];other=[-68*a(e*time),54*swing];
    }else if(v==='listen'){
      hand=[-29,-24];head=-.1*reach;
    }else if(v==='sip'||v==='eat'){
      const sip=A(0,.48,time)*(1-A(.71,1,time));
      hand=[63-28*sip,22-46*sip];grip='grip';head=v==='sip'?-.12*sip:.14*sip;
    }else if(v==='look'||v==='photo'){
      hand=[56,-39];head=.14*beat;lean=.17*reach;
      if(v==='photo')other=[65,-37];
    }else if(v==='think'){
      hand=[24,-16];head=.16*peak;other=[4,35];
    }else if(v==='heart'){
      hand=[22,9];other=[-8,20];
    }else if(v==='read'){
      hand=[47+10*beat,17+7*beat];other=[56,24];grip='grip';head=.29*reach;
      lean=.13*reach;
    }else if(v==='talk'){
      hand=[67,-8+17*beat];other=[48,36];head=-.09*beat;
    }else if(v==='throw'){
      const thrust=A(.32,.58,time);hand=[-45+127*thrust,-43+29*thrust];
      lean=.26*peak*(2*thrust-1);grip='fist';
    }else if(v==='work'){
      hand=[54+14*beat,28+19*beat];other=[51,31];lean=.18*reach;grip='grip';
    }else if(v==='stop'){
      hand=[70,-24];other=[86,-8];lean=-.1*reach;
    }else if(v==='in'||v==='out'||v==='down'){
      const am=v==='in'?1-up:up;
      hand=[32+30*am,v==='down'?57*up:9];other=[42+36*am,16];grip='support';lean=.15*peak;
    }else if(v==='pulse'){
      hand=[58,22+23*beat];lean=.09*beat;head=.16*beat;
    }else if(v==='gesture'){hand=[57,26-30*peak];head=.12*peak}
    else throw Error('Missing motion: '+v);
    q.gaze=.55*reach;q.head+=head;q.lean+=lean;
    q.hip=[-18*lean,q.hip[1]+dip-lift];
    const local=(x,y)=>m(q.hip,k([x,y],q.lean));
    q.neck=local(0,-L.spine-L.neck);
    q.legs=q.legs.map((leg,index)=>{
      const side=index?-1:1,ankle=[leg.p[2][0]+foot,-18-lift];
      return {p:H(m(q.hip,[side*5,0]),ankle,L.thigh,L.shin,-1),a:0};
    });
    q.arms=q.arms.map((arm,i)=>{
      const target=i?hand:other,root=local(i?-16:16,-L.spine);
      if(!target)return {...arm,p:arm.p.map(pt=>m(g(pt,arm.p[0]),root))};
      const at=v==='stand'?1-up:reach;
      const end=m(root,g(arm.p[2],arm.p[0]));
      const goal=m(local(0,-L.spine),target);
      const [a0,b0,c0]=H(root,[f(end[0],goal[0],at),f(end[1],goal[1],at)],L.upper,L.fore,1);
      return {p:[a0,b0,c0],kind:i?grip:'support',rot:d(c0[1]-b0[1],c0[0]-b0[0])};
    });
    return q;
  }
  function expression(word,x,y,spacing){
    word=similar[word]||word;
    const joy=word==='happy', sad=word==='sad', upset=word==='upset'||word==='angry';
    const droop=/^(worried|cold|hungry|sick)$/.test(word);
    const surprise=word==='surprised'||word==='curious';
    if(word==='hot'||word==='sick'||word==='angry'){
      for(const dx of [-5,36])z(dx,-23,10,6,'#f98662');
    }
    if(word==='cold')for(const dx of [-63,62])j('M'+dx+' -55l-5 10 7 7-6 12',null,'#4587b5',3.8);
    if(word==='sleepy')j('M48 -63h12l-12 12h13M63 -85h17l-17 17h18',null,'#466998',3.7);
    if(word==='angry')j('M-53 -68q9 1 10 -9M-39 -76q0 8 9 9M-51 -63q8 0 8 9M-38 -54q0 -9 9 -9',null,'#cf442e',3.3);
    if(word==='surprised')j('M52 -69l6 -19M61 -61l17 -13M65 -51l17 -4',null,'#e99825',5);
    if(word==='hungry')j('M-62 28q-13 10 0 22M-71 19q-21 18 0 39',null,'#d67723',4);
    if(word==='sick')j('M-5 -70h34v15H-5Z','#e7fbff','#65adc4',2);
    if(word==='curious')j('M51 -79c2 -14 23 -13 19 0Q68 -74 61 -71L61 -65M61 -61v4',null,'#278684',5);

    const warm=word==='shy'||word==='kind', wide=word==='afraid'||surprise;
    if(warm){z(-4,-21,10,5,'#ff9870');z(36,-23,6,4,'#ff9870')}
    for(let i=0;i<2;i++)Z(x+i*spacing,y-i*2,0,()=>{
      if(i)h.scale(-1,1);
      if(joy)j('M-6 1Q0 -10 6 1',null,it,3.5);
      else if(/^(relaxed|tired|sick|sleepy|hot)$/.test(word))j('M-5 0Q0 6 5 0',null,it,3);
      else{
        z(0,word==='shy'?4:sad?2:0,wide?4.8:3.6,sad?5:7,it);
        if(word==='excited')z(-1,-3,1.7,1.8,'white');
      }
      if(sad||wide||droop||word==='tired')j('M-6 -7Q1 -6 5 -11',null,'#70321c',2.3);
      if(upset)j('M-6 -11L5 -6',null,'#70321c',2.5);
    });
    if(joy||word==='excited'||word==='ready'){
      j('M6 -23Q18 -20 29 -24Q29 -7 18 -7Q9 -7 6 -23Z','#ba3d22');
      j('M11 -11Q16 -19 26 -16Q25 -7 18 -7Q14 -7 11 -11Z','#fa7042');
    }else if(wide||word==='tired'||word==='sleepy'||word==='hot')z(18,-15,5,6,'#ab4329');
    else if(sad||upset||droop)j('M10 -13Q17 -21 25 -14',null,'#963c27',2.8);
    else j('M9 -18Q17 -8 27 -19',null,'#963c27',2.6);
    if(sad)j('M-2 -27Q-12 -13 -2 -13Q7 -13 -2 -27Z','#47a9e3');
    if(word==='afraid'||word==='worried'||word==='hot')j('M-35 -53Q-49 -36 -37 -36Q-28 -36 -35 -53Z','#5ec2ef');
    if(word==='kind')j('M59 -53C40 -65 56 -74 59 -65C67 -76 78 -61 59 -53Z','#e44646');
    if(joy||word==='excited'){
      for(const side of [-1,1])for(const angle of [-.9,-.44,.05]){
        const dx=side*a(angle),dy=n(angle);
        G([side*57+dx*10,-61+dy*31],[side*57+dx*22,-61+dy*47],'#f8ae09',5.5);
      }
    }
    if(!sad)for(let i=0;i<3;i++)G([-13+4*i,-19],[-11+4*i,-24],'#e56435',1.8);
    for(let i=0;i<2;i++)G([33+i*4,-21],[35+i*4,-25],'#e56435',1.8);
  }
  function ie(C, E, W = 0, M = true, rt = 0, feeling, elder) {
    let pt = C === "she", bt = C === "you", St = C === "he", dt = C === "i", ht = pt ? "#663321" : bt ? "#2b211d" : St ? "#b13b15" : "#152d63", qt = "#713a27", Lt = St ? "#c14313" : ht;
    if(elder)ht=Lt="#aba79c";
    pt && (Z(-26, -80, -0.08 + 0.11 * n(E * e * 2 + 0.4) + 0.56 * rt, () => {
      j("M4 9C-6 -23 -45 -30 -62 -11C-85 16 -70 59 -109 44C-99 73 -64 78 -45 55C-29 33 -40 6 -12 14Z", ht), j("M-44 0C-61 11 -51 41 -74 52C-60 51 -51 36 -49 25Z", "#743d28");
    }), j("M-24 -68C-70 -50 -35 -7 -5 -6C-6 -12 -9 -18 0 -21L10 -47Z", ht)), St && (j("M-20 -7L-44 -12L-40 -23L-66 -30L-54 -40L-71 -53L-54 -57L-62 -70L-40 -71L-45 -87L-27 -82L-18 -100L-7 -88L16 -101L12 -89L38 -93L33 -79L49 -73L41 -62L49 -52L34 -45L9 -19Z", ht), j("M-55 -53L-42 -55L-46 -66L-20 -59L-30 -74L-1 -70L3 -83L29 -82L25 -64L-27 -36Z", "#c54613")), bt && (j("M-63 -3Q-51 -49 -37 -69Q-21 -90 4 -88Q30 -86 42 -60Q51 -33 61 -5Q32 5 3 4Q-30 4 -63 -3Z", ht), j("M-49 -8L-29 -48L-32 -5Z", "#392a22")), dt && j("M-21 -6Q-46 -21 -44 -51Q-43 -84 -7 -88Q24 -93 39 -71Q52 -44 37 -33L3 -41L-13 -12Z", ht), j("M-30 -46C-28 -80 9 -84 31 -65Q48 -51 43 -28Q39 -3 12 -1Q-19 1 -28 -18Q-34 -30 -30 -46Z", N), bt || (z(-24, -24, 11, 10, N, 0.15), j("M-29 -25Q-25 -29 -21 -23", null, at, 1.6)), dt && (j("M-68 -54C-47 -55 -16 -101 19 -85Q36 -81 38 -63L31 -72Q24 -48 -10 -42L-3 -55Q-9 -47 -20 -43L-22 -29Q-30 -40 -36 -30L-43 -44Q-58 -43 -68 -54Z", ht), j("M11 -82C28 -92 26 -99 16 -105C34 -104 39 -88 22 -82Z", ht), j("M-52 -54Q-29 -59 -9 -77Q-32 -53 -52 -54Z", "#213b77")), bt && j("M-31 -37L-28 -64Q-16 -87 14 -80Q40 -77 43 -45L39 -43L35 -57L35 -45L16 -47L13 -63L11 -47L-3 -46L-4 -58L-9 -46L-16 -45L-16 -7L-25 -3Z", ht), St && (j("M-36 -34Q-30 -41 -21 -31L-20 -51L-9 -41L-8 -69Q6 -64 17 -49Q20 -63 14 -69Q31 -66 41 -48L43 -64Q28 -84 5 -81L-43 -68Z", Lt), j("M-41 -66L-31 -58L-33 -69L-17 -62L-25 -78L1 -71L-11 -85Z", "#ac3513")), pt && (j("M-30 -32L-37 -52C-30 -92 30 -99 49 -59Q58 -45 42 -32Q48 -47 30 -64Q17 -42 -1 -43Q15 -55 17 -67Q-2 -46 -20 -42L-21 -29Q-25 -34 -30 -32Z", ht), j("M-31 -71C-55 -93 -38 -113 -27 -99L-16 -85C-4 -99 7 -95 2 -84L-8 -71Z", "#ed3441"), z(-18, -80, 7, 7, "#c72336"), j("M-31 -48Q-28 -60 -19 -65Q-26 -55 -25 -46Z", "#7c3c26"));
    let re = St ? 7 : 3, Se = bt ? -32 : -34, ve = M ? Math.min(1, s(E - 0.29) * 42, s(E - 0.86) * 48) : 1;
    if(feeling)return expression(feeling,re,Se,St?25:27);
    (St || pt) && j("M-2 -44Q4 -50 11 -44", null, qt, 1.7);
    for (let Ct = 0; Ct < 2; Ct++) {
      let hn = re + Ct * (St ? 25 : 27) + W, fa = Se - Ct * 2 + 2.4 * W;
      ve < 0.56 ? Z(hn, fa, 0, () => j("M-4 -1Q0 3 4 -1", null, it, 2.2)) : z(hn, fa, 3.9 - Ct * 0.65, 7.65 * ve, it, -0.09);
    }
    j("M9 -21Q18 -20 27 -23Q27 -7 19 -8Q12 -8 9 -21Z", "#c4421f"), j("M13 -13Q18 -19 25 -17Q24 -9 19 -8Q15 -8 13 -13Z", "#f87440");
    for (let Ct = 0; Ct < 3; Ct++) G([-12 + Ct * 3.8, -19 - Ct * 0.55], [-10 + Ct * 3.8, -23 - Ct * 0.55], "#ed673a", 1.4);
    for (let Ct = 0; Ct < 2; Ct++) G([35 + Ct * 3, -21], [36.4 + Ct * 3, -24], "#f27c44", 1.3);
  }
  function Et(C, E, W) {
    let M = O[C][5], rt = "#fff2cf";
    Z(...E.p[2], E.a, () => {
      C === "she" ? (j("M-11 -8L9 -8L10 2Q23 0 28 7Q32 14 29 18H-13Q-18 9 -11 -8Z", M), z(8, 2, 9, 4.6, rt, 0.06), j("M-2 1Q-1 -6 9 -5L12 -1Z", M), j("M-13 14H30L29 18H-13Z", "#162442")) : (j("M-12 -7L8 -8L16 0Q34 -1 33 13L-14 14Q-15 3 -12 -7Z", M), j("M-14 11L14 10Q22 3 30 5Q35 8 34 15Q25 19 -14 18Z", rt), j("M-13 17L22 16Q31 16 33 14", null, "#c3936a", 1.45), G([6, -5], [12, -3], rt, 2.7), G([2, 0], [9, 2], rt, 2.7)), W && j("M-13 -6Q7 -13 18 1L26 2Q34 6 31 17L-13 18Z", "rgba(58,30,27,.13)");
    });
  }
  function Pt(C, E, W, M, rt) {
    let pt = g(E, C), bt = l(...pt);
    bt < 0.2 || Z(...C, d(pt[1], pt[0]), () => {
      h.fillStyle = rt, h.beginPath(), h.moveTo(0, -W), h.lineTo(bt, -M), h.arc(bt, 0, M, -t / 2, t / 2), h.lineTo(0, W), h.arc(0, 0, W, t / 2, 1.5 * t), h.fill();
    });
  }
  function Zt(C, E, W) {
    let [M, rt, pt] = E.p, bt = O[C], St = C === "she", dt = C === "you", ht = bt[W ? 3 : 2], qt = St ? 18 : 16, Lt = St ? 17 : dt ? 15 : 14.8, re = g(pt, rt), Se = d(-re[0], re[1]);
    Pt(rt, pt, 10, 8.6, St ? W ? "#e19b60" : "#ffbf7d" : "#2d2c37"), Pt(M, rt, qt, Lt, ht), Z(...rt, Se, () => {
      let ve = St ? 29 : 45, Ct = St ? 21 : dt ? 17 : 16;
      h.fillStyle = ht, h.beginPath(), h.moveTo(-Lt, -1), h.lineTo(-Ct, ve), h.lineTo(Ct, ve), h.lineTo(Lt, -1), h.fill(), St ? (mt(-9, 40, 18, 11, 1.1, W ? "#eddebc" : "#fffbea"), mt(-9.8, 38, 19.6, 3.5, 1.4, W ? "#e0bd8d" : "#ffebbd")) : (mt(-Ct - 1, ve - 6, 2 * Ct + 2, 10, 1.7, bt[4]), W && mt(-Ct - 1, ve - 6, 2 * Ct + 2, 10, 1.7, "#3f210b30"));
    }), Et(C, E, W);
  }
  function Yt(C, E) {
    if(E.outfit&&!E.shirt)return Z(...E.hip,E.lean,()=>E.coatArt(h,E.outfit));
    let [W, M, rt, pt] = O[C];
    if(E.shirt){
      Z(...E.hip,E.lean,()=>{
        j("M-28 -59Q-29 -79 -8 -78L10 -78Q27 -77 26 -57L27 1Q0 6 -27 1Z",W,M,2);
        j("M-11 -77Q0 -57 11 -77L15 -71L11 -59L0 -65L-12 -59L-16 -71Z",M);
        if(E.skirt)j("M-27 -26L28 -26L48 58Q0 74 -50 58Z",W,M,2);
        G([0,-64],[0,-3],M,1.4);
        for(const y of [-48,-33,-18])z(4,y,1.9,1.9,"#776b64");
      });
      return;
    }
    Z(...E.hip, E.lean, () => {
      if (z(0, -1, 22, 15, rt), C === "he" && (j("M-9 -76Q-33 -92 -41 -75L-26 -45L6 -54Z", "#c94a0b"), j("M-7 -74Q-27 -82 -35 -72L-30 -62L-4 -52Z", "#ed5e06")), j("M-27 -58Q-29 -74 -9 -77L10 -76Q24 -74 25 -61L27 -9Q28 0 22 1L-20 3Q-30 0 -29 -9Z", W), C === "i") {
        j("M-28 -45L26 -46L26 -33L-28 -31Z", "#fff4d6"), j("M-26 -6L25 -8L25 3L-25 5Z", "#14469d");
        for (let bt = -20; bt < 26; bt += 5) G([bt, 0], [bt, -6], "#2957ab", 1.3);
        j("M-23 -33L-22 -10L-14 -24Z", "#16479d");
      } else if (C === "you") {
        j("M-25 -49L23 -50L27 3L-24 5Z", rt), j("M-20 -74L-10 -77L-5 -42H-17ZM15 -75L23 -72L22 -45H13Z", rt);
        for (let bt of [-10, 18]) z(bt, -46, 3.7, 3.7, "#f9df92");
        j("M-10 -35L19 -36L18 -20Q14 -11 4 -11Q-6 -11 -9 -18Z", "#61862e", "#a7bd58", 2.1);
      } else if (C === "he") {
        j("M-21 -28L-10 -39L17 -39L26 -24L22 -11L-18 -10Z", "#f06c09"), j("M-20 -24L-9 -38M24 -27L17 -38", null, "#da5106", 2.25), j("M-24 -7L24 -8L24 1L-24 4Z", "#d85804"), j("M-28 -67Q-18 -82 7 -68Q26 -84 25 -63L8 -60Z", "#f97908"), j("M-21 -72L8 -61L23 -70", null, "#cc510b", 2);
        for (let bt of [3, 16]) G([bt, -64], [bt + 1, -46], "#ffedce", 2.8), z(bt + 1, -46, 2.7, 2.7, "#fff2db");
      } else {
        j("M-25 -8Q-4 -4 25 -10L25 2Q-4 6 -25 3Z", "#c72c56");
        for (let bt = -20; bt < 24; bt += 5) G([bt, -5], [bt + 1, 1], "#e45670", 1.2);
      }
      Pt([0, -72], [0, -90], 9.4, 9.6, at), j("M-12 -78Q-1 -71 11 -78L13 -72Q5 -63 -12 -71Z", C === "he" ? "#e76504" : C === "you" ? "#fff1cf" : M);
    });
  }
  function ye(C, E) {
    let W = E ? "#f7ac6e" : N;
    Z(...C.p[2], C.rot, () => {
      if(C.mirror)h.scale(1,-1);
      switch (C.kind) {
        case "fist":
          j("M-6 -6L2 -7Q13 -18 21 -10Q28 -4 21 6Q17 13 8 12L-5 7Z", W), j("M7 -7Q18 -9 13 -3L10 0Q17 -3 22 1M12 5Q16 3 20 6", null, at, 1.3);
          break;
        case "grip":
          j("M-5 -6L5 -9C10 -15 20 -14 17 -8Q23 -6 19 -2Q23 3 18 6Q20 10 15 11L9 11L-5 7Z", W), j("M6 -6Q11 -9 17 -8M11 -2L18 -2M11 3L18 4M11 7L16 8", null, "#df8045", 1.35);
          break;
        case "cradle":
        case "support":
          j("M-5 -5C2 -6 7 -15 10 -13Q13 -11 8 -6Q21 -8 26 -10Q30 -7 26 -5Q32 -6 29 -1Q29 4 23 5Q20 13 4 8L-5 6Z", W), j("M16 -3L26 -5M17 2L28 0M19 6L25 4", null, "#e38f4e", 1.25);
          break;
        case "open":
          j("M-6 -7Q0 -8 11 -16Q17 -16 10 -8L8 -6L28 -9Q33 -8 28 -5L20 -3L31 -4Q35 -1 30 1L20 3L28 3Q31 6 26 7L17 8Q23 11 17 12L6 10L-5 6Z", W), j("M14 -2L22 -3M15 3L23 2M13 7L19 7", null, at, 1.1);
          break;
        default:
          j("M-5 -7Q6 -9 14 -13Q18 -12 15 -9L10 -5L23 -7Q29 -6 24 -3L15 -1L27 0Q30 3 25 4L15 4L22 6Q24 9 18 10L12 8Q17 13 10 12Q4 11 -4 6Z", W);
      }
    });
  }
  function Ie(C, E, W) {
    let [M, rt] = O[C], pt = W ? rt : M, [bt, St, dt] = E.p, ht = g(dt, St), qt = d(-ht[0], ht[1]), Lt = C === "you" ? 11.3 : 10.7;
    W || Pt([bt[0] + 1, bt[1] + 2], [St[0] + 2, St[1] + 1], 11, 12, rt), Pt(bt, St, 11.5, 11.6, pt), Pt(St, m(dt, k([0, -10], qt)), 11.6, Lt + 1, pt), Z(...dt, qt, () => {
      if (mt(-Lt, -13, Lt * 2, 11, 2, C === "you" ? W ? "#e9d5ae" : "#f8e4ba" : rt), !W) for (let re = -7; re <= 8; re += 5) G([re, -11], [re, -4], M, 1.45);
      mt(-7, -2, 14, 6, 2, W ? at : K);
    }), ye(E, W);
  }
  function oe(C, E, W, M = 0, tint) {
    Z(E, W, M, () => {
      C === "flower" ? (j("M0 23 Q0 -10 6 -41", null, "#548129", 3.2), j("M2 -10Q-24 -13 -21 -29Q-2 -29 2 -10Z M3 -19Q14 -38 26 -35Q23 -19 3 -19Z", "#6c9b2b"), Z(6, -47, 0.1, () => {
        for (let rt = 0; rt < 6; rt++) h.rotate(t / 3), z(0, -14, 8.6, 11.9, tint || "#ffb200");
        z(0, 0, 8.5, 8.5, "#bb5716"), z(-1, -2, 6.8, 6.8, "#cb6016");
      })) : C === "apple" ? (j("M0 -13C-11 -22 -24 -9 -16 8Q-11 20 -2 16Q10 22 16 6C24 -13 12 -20 0 -13Z", tint || "#e83b34"), G([0, -12], [4, -25], "#713c22", 3), j("M1 -17Q-13 -17 -15 -28Q-2 -29 1 -17Z", "#478d31"), z(-10, -6, 3, 5, "#ffa074", 0.48)) : C === "box" ? (j("M-27 -21L10 -25L27 -20V19L-10 24L-27 19Z", tint || "#d58c47"), j("M-9 -15L27 -20V19L-9 24Z", tint || "#f4b25e"), j("M-27 -21L10 -25L27 -20L-9 -15Z", tint || "#ffda87"), tint && (j("M-27 -21L-9 -15V24L-27 19Z","#26203b45"), j("M-27 -21L10 -25L27 -20L-9 -15Z","#ffffff58")), j("M-14 -22L-4 -23L14 -18L14 -3L10 -5L5 -2L5 -17Z", "#fff0b4"), G([-21, -9], [-16, -7], "#985b34", 2)) : C === "book" ? (j("M-26 -17L-11 -21L27 -14V18L15 22L-26 15Z", "#036a69"), j("M-21 -16L-11 -19L24 -13L14 -10Z", "#fcf3d6"), j("M-26 -16L14 -10V22L-26 16Z", tint || "#16a39b"), G([-21, -12], [-21, 14], "#0b7c74", 2), j("M-3 -5L0 1L7 2L1 6L3 13L-3 9L-9 12L-8 5L-13 0L-6 1Z", "#ffe07a"), j("M8 -15L12 -16L17 -13L17 -3L14 -6L12 -4L12 -12Z", "#e43d44")) : (z(0, 0, 26.5, 26.5, "#28334a"), z(0, 0, 25, 25, tint || "#fffcf4"), j("M-10 -6L0 -12 12 -4 4 10 -9 6Z M-24 9L-18 11 -14 19 -15 22Q-22 18 -24 9M1 25L3 20 11 18 16 21Q8 27 1 25M24 -11L19 -6 22 4 26 5Q27 -6 24 -11M-22 -14L-16 -15 -10 -22 -12 -23Q-19 -21 -22 -14M-4 -25L0 -21 9 -20 13 -23Q5 -27 -4 -25", "#20314c"), j("M-21 14L-9 6L-10 -6L-16 -20M-9 6L4 10L7 21M4 10L12 -4L24 -7M12 -4L0 -12L1 -24M0 -12L-10 -6", null, "#20314c", 1.7));
    });
  }
  function Ve(C) {
    let E = (M, rt) => {
      G(M, rt, "#12283e", 5.9), G(M, rt, "#77f5fc", 2.9);
    }, W = [C.hip, C.neck];
    E(C.neck, C.hip);
    for (let M of [...C.arms, ...C.legs]) E(M.p[0], M.p[1]), E(M.p[1], M.p[2]), W.push(...M.p);
    E(C.arms[0].p[0], C.arms[1].p[0]), E(C.legs[0].p[0], C.legs[1].p[0]), E(C.neck, m(C.neck, k([0, -35], C.head)));
    for (let [M, rt] of W) z(M, rt, 5.3, 5.3, "#0e3150"), z(M, rt, 3.2, 3.2, "#fff7a6");
  }
  function mn(C, E) {
    Zt(C, E.legs[0], true), Zt(C, E.legs[1], false), Ie(C, E.arms[0], true), Yt(C, E), Z(...E.neck, E.head, () => E.outfit&&!E.outfit.ownFace?E.headArt(h,E.outfit,E.t||0,E.gaze||0,E.mood,expression):ie(C, E.t, E.gaze, true, E.lean, E.mood,E.elder));
  }
  function Je(C, E, W) {
    h.fillStyle = "#e0f2f4", h.fillRect(-C / 2, -E, C, E + E * 0.28);
    let M = E * 0.29;
    h.fillStyle = "#fff2cf", h.fillRect(-C / 2, -E * 0.49, C, E * 0.49), h.beginPath(), h.ellipse(0, -E * 0.49, C * 0.75, 30, 0, 0, t), h.fillStyle = "#e0f2f4", h.fill(), z(C * 0.34, -E * 0.79, 23, 23, "#ffcd5a");
    function rt(dt, ht, qt = 1) {
      Z(dt, ht, 0, () => {
        h.scale(qt, qt), j("M-57 4Q-56 -6 -34 -8C-32 -31 4 -36 12 -12Q31 -21 39 -6Q58 -6 61 5Z", "#fffefa");
      });
    }
    rt(-C * 0.33, -E * 0.77, 0.66), rt(C * 0.29, -E * 0.727, 0.49), j("M-14 -3Q-8 -4 -4 2Q-1 -4 6 -4M11 7Q14 4 17 10Q21 4 25 5", null, null), Z(-C * 0.21, -E * 0.9, 0.08, () => j("M-14 -3Q-8 -4 -4 2Q-1 -4 6 -4M11 7Q14 4 17 10Q21 4 25 5", null, "#87b6c0", 2));
    let pt = (dt, ht) => (dt % ht + ht) % ht;
    for (let dt = -1; dt <= Math.ceil(C / 240) + 1; dt++) {
      let ht = -C / 2 + dt * 240 - pt(W * 0.14, 240);
      z(ht, -M * 0.95, 171, 50, "#bedfc5"), z(ht + 103, -M * 0.75, 138, 55, "#a8d5bd");
    }
    h.fillStyle = "#cce399", h.fillRect(-C / 2, -M, C, M * 1.8);
    function bt(dt, ht, qt, Lt) {
      Z(dt, ht, 0, () => {
        h.scale(qt, qt), j("M-4 -35C-48 -41 -43 -71 -30 -107Q-17 -151 2 -151Q31 -150 39 -87Q51 -31 -4 -35Z", Lt ? "#68b388" : "#96bf61"), j("M-3 0L-2 -61L-23 -83L-2 -71L1 -123L4 -86L20 -101L4 -77L5 1Z", Lt ? "#4a8563" : "#608747");
      });
    }
    let St = 504;
    for (let dt = -1; dt <= Math.ceil(C / St) + 1; dt++) {
      let ht = -C / 2 + dt * St - pt(W * 0.5, St);
      bt(ht + 15, -M * 0.75, 1.09, 1), bt(ht + 73, -M * 0.78, 0.63, 0), bt(ht + 445, -M * 0.82, 0.89, 0), bt(ht + 310, -M * 0.9, 0.53, 1);
      for (let qt = 0; qt < 8; qt++) z(ht + 70 * qt, -M * 0.63, 43, 14 + 9 * (qt % 3), "#a4cc78");
    }
    h.fillStyle = "#e1eba8", h.fillRect(-C / 2, -M * 0.62, C, M * 1.6), h.fillStyle = "#f9e6af", h.fillRect(-C / 2, -M * 0.3, C, M * 0.62), h.fillStyle = "#fff0c9", h.fillRect(-C / 2, -M * 0.245, C, M * 0.53);
    for (let dt = -1; dt <= Math.ceil(C / 148) + 1; dt++) {
      let ht = -C / 2 + dt * 148 - pt(W, 148);
      z(ht, -14, 10, 1.6, "#efd699"), z(ht + 40, 18, 7, 1.7, "#f0d99f");
      for (let [qt, Lt] of [[47, -M * 0.48], [10, M * 0.4], [79, M * 0.53], [135, M * 0.72]]) Z(ht + qt, Lt, 0, () => j("M-6 0L-10 -8L-3 -3L0 -12L1 -3L9 -7L6 0Z", "#94bd57"));
      z(ht + 101, -M * 0.45, 3.8, 3.8, "#fffdf4"), z(ht + 102, -M * 0.45, 1.5, 1.5, "#f6b302");
    }
  }
  function bn(C, E) {
    h.fillStyle = "#fff7e2", h.fillRect(-C / 2, -E, C, E * 1.5), z(0, -123, 201, 151, "#ffedc5"), h.fillStyle = "#f5dfb6", h.fillRect(-C / 2, -17, C, E), h.fillStyle = "#fbe9c8", h.fillRect(-C / 2, -11, C, E);
  }
  function le(C, E, W, M = 0, rt = "#d9492b") {
    Z(C, E, M, () => {
      G([-W / 2, 0], [W / 2 - 3, 0], "#fffcf3", 9), G([-W / 2, 0], [W / 2 - 3, 0], rt, 5.5), Z(W / 2, 0, 0, () => j("M-15 -11L3 -1Q5 0 3 2L-15 12L-12 0Z", rt));
    });
  }
  function cn(C, E, W, M, rt) {
    h = C;
    let { verb: pt, who: bt, other: St, item: dt, bones: ht, focus: qt } = M, Lt = pt === "walk" || pt === "run", re = pt === "give", Se = pt === "kick", ve = i(E / (M.card ? 178 : re ? 478 : Se ? 462 : 316), W / (M.card ? 375 : 404)), Ct = E / ve, hn = W / ve, fa = W * 0.5 + 134 * ve, qo = Lt ? (pt === "walk" ? 296 : 472) * (rt + (M.laps || 0)) : 0, Gi = re ? -92 : Se ? -76 : pt === "hold" ? -18 : 0, Tn = [{ k: bt, x: Gi, dir: 1, p: I(pt, rt, dt) }];
    re && St && Tn.push({ k: St, x: 92, dir: -1, p: I(pt, rt, dt, true) });
    let Kt = Tn[0].p.prop, In = Kt ? (re ? 0 : Gi) + Kt.x : 0;
    h.save(), h.beginPath(), h.rect(0, 0, E, W), h.clip(), h.lineCap = "round", h.lineJoin = "round", h.translate(E * 0.5, fa), h.scale(ve, ve);
    let oi = fa / ve;
    h.fillStyle = Lt || Se ? "#e0f2f4" : "#fff7e2", h.fillRect(-Ct / 2, -oi, Ct, hn), M.scenery === "native" ? h.clearRect(-Ct / 2 - 2, -oi - 2, Ct + 4, hn + 4) : Lt || Se || M.scenery === "park" ? Je(Ct, oi, qo) : bn(Ct, oi), M.dark && (h.fillStyle = M.dark, h.fillRect(-Ct / 2, -oi, Ct, hn));
    function Ro(Mt, Rt) {
      Z(Mt.x, 0, 0, () => {
        h.scale(Mt.dir, 1), Rt(Mt.k, Mt.p);
      });
    }
    for (let Mt of Tn) z(Mt.x, 2, 68, 7, Lt || Se ? "#71551823" : "#a4652c31"), qt === (Mt.dir > 0 ? "subj" : "iobj") && (z(Mt.x, -146, 94, 162, "#fffefa9a"), h.beginPath(), h.ellipse(Mt.x, 2, 72, 10, 0, 0, e), h.strokeStyle = "#2663c4", h.lineWidth = 4, h.stroke());
    qt === "obj" && Kt && z(In, Kt.y - (dt === "flower" ? 23 : 0), 47, 52, "#fffef1");
    for (let Mt of Tn) Ro(Mt, mn);
    if (Kt) if (Se && z(In, 2, 22, 4, "#73633137"), M.symbol && M.symbol.complete && M.symbol.naturalWidth) Z(In, Kt.y, Kt.rot, () => {
      h.drawImage(M.symbol, -26, -26, 52, 52);
    });
    else if (M.mark) Z(In, Kt.y, Kt.rot, () => {
      h.textAlign = "center", h.font = "46px sans-serif", h.fillText(M.mark, 0, 17);
    });
    else if (M.bouquet) for (let Mt = -1; Mt < 2; Mt++) Z(In, Kt.y + 5, Kt.rot + Mt * 0.31, () => {
      h.scale(0.77, 0.77), oe("flower", 0, 0, 0);
    });
    else oe(dt, In, Kt.y, Kt.rot);
    for (let Mt of Tn) Ro(Mt, (Rt, Wt) => Ie(Rt, Wt.arms[1], false));
    if (re) {
      let Mt = u((rt - 0.13) * 1.6);
      le(-5 + Mt * 10, -86, 52, 0, qt === "verb" ? "#ce2825" : "#e45c38");
    }
    if (Se && rt >= 0.5 && rt <= 0.82) {
      let Mt = In - v[dt][0] - 9, Rt = 1 - A(0.64, 0.82, rt);
      h.globalAlpha = Rt;
      for (let Wt = 0; Wt < 3; Wt++) G([Mt - 20 + (Wt % 2 ? 0 : 7), Kt.y - 7 + Wt * 7], [Mt - 3, Kt.y - 7 + Wt * 7], "#df7926", 2.5);
      h.globalAlpha = 1;
    }
    if (qt === "obj" && Kt) {
      let Mt = dt === "flower" ? Kt.y - 22 : Kt.y;
      h.beginPath(), h.ellipse(In, Mt, dt === "flower" ? 36 : 38, dt === "flower" ? 54 : 38, 0, 0, e), h.strokeStyle = "#2465c3", h.setLineDash([6, 6]), h.lineWidth = 3, h.stroke(), h.setLineDash([]);
    }
    if (qt === "subj" || qt === "iobj") {
      let Mt = Tn[qt === "subj" ? 0 : 1];
      if (Mt) {
        let Rt = M.focusWord || (qt === "subj" ? { i: "I", you: "You", he: "He", she: "She" }[Mt.k] : { i: "me", you: "you", he: "him", she: "her" }[Mt.k]), Wt = M.all ? 29 : 24, _t = Rt.length <= 1 ? 21 : Rt.length === 2 ? 30 : 39, De = Mt.x;
        Z(De, 28, 0, () => {
          let be = "#1955ac";
          mt(-_t, -15, _t * 2, 32, 12, be), j("M-8 -13L0 -22L8 -13Z", be), h.fillStyle = "#fffefa", h.textAlign = "center", h.font = "bold " + Wt + "px Arial,sans-serif", h.fillText(Rt, 0, 9);
        });
      }
    }
    if (qt === "place" && M.scenery === "park" && (mt(-76, 14, 152, 31, 11, "#18734e"), h.fillStyle = "#fff", h.textAlign = "center", h.font = "bold 23px Arial,sans-serif", h.fillText("in the park", 0, 37)), qt === "verb" && !re && (Se && le(49, -95, 65, -0.3), Lt && le(94, -180, 47, 0), pt === "hold" && le(In + 59, Kt.y + 26, 38, t + 0.34)), M.neg && Z(pt === "give" ? 0 : Se ? 25 : pt === "hold" ? 33 : 0, -109, 0, () => {
      z(0, 0, 36, 36, "#fffdf6e0");
      for (let [Rt, Wt] of [["#fffdf9", 16], ["#dd3826", 9]]) G([-18, -18], [18, 18], Rt, Wt), G([-18, 18], [18, -18], Rt, Wt);
    }), ht) for (let Mt of Tn) Ro(Mt, (Rt, Wt) => Ve(Wt));
    return h.restore(), Tn;
  }
  function Ii(C, E, W, M, rt = false) {
    h = C, h.save(), h.lineJoin = "round", h.lineCap = "round", h.translate(E / 2, W / 2);
    let pt = rt ? i(E, W) / (M === "flower" ? 96 : 63) : i(E, W) / 126;
    h.scale(pt, pt), rt ? oe(M, 0, M === "flower" ? 20 : 0) : (h.translate(M === "she" ? -22 : M === "i" || M === "he" ? 6 : 0, 50), M === "she" && h.scale(-0.684, 0.87), ie(M, 0)), h.restore();
  }
  function labPerson(ctx, who, pose, layer, peer) {
    h = ctx;
    if (peer && who === "he") who = "i";
    const color = O[who];
    if (peer) O[who] = ["#448f96", "#246b72", "#263956", "#233c60", "#68aebe", "#384b69"];
    if(pose?.outfit)O[who]=pose.outfit.palette;
    if(pose?.shirt)O[who]=[...pose.shirt,...O[who].slice(2)];
    h.save();
    h.lineJoin = "round";
    h.lineCap = "round";
    try {
      if (layer==="head"&&pose?.outfit&&!pose.outfit.ownFace)pose.headArt(h,pose.outfit,pose.t||0,pose.gaze||0,pose.mood,expression);
      else if (layer === "head") ie(who, 0, 0, true, 0, pose?.mood);
      else if (layer === "front") Ie(who, pose.arms[1], false);
      else mn(who, pose);
      if(pose?.elder&&layer==='back')Z(...pose.neck,pose.head,()=>{
        j("M-51 -41Q-61 -96 -4 -98Q37 -98 45 -60Q23 -78 -5 -60L-22 -51L-18 -65Q-33 -48 -33 -28Z","#b0ac9d");
        j("M-43 -60Q-36 -88 -8 -89Q-20 -79 -23 -69Z","#f8f4e6");
        for(let x of [4,32]){h.beginPath();h.ellipse(x,-33,11,10,0,0,2*Math.PI);h.lineWidth=2;h.strokeStyle="#745b44";h.stroke()}
        G([13,-34],[21,-34],"#745b44",2);
      });
      if (peer && layer !== "front") {
        const hat = () => {
          j("M-52 -52Q-51 -97 -7 -99Q33 -100 41 -64L63 -58Q66 -54 57 -52L19 -53Q-23 -49 -52 -52Z", "#147575");
          j("M-47 -59Q-6 -66 40 -62L63 -58Q66 -54 57 -52L19 -53Q-23 -49 -52 -52Z", "#44b6a5");
          z(-14, -79, 8, 8, "#ffdc65");
        };
        if (layer === "head") hat();
        else Z(...pose.neck, pose.head, hat);
      }
    } finally {
      h.restore();
      if (peer||pose?.shirt||pose?.outfit) O[who] = color;
    }
  }
  function labSymbol(ctx, kind, size, tint) {
    h = ctx;
    h.save();
    const scale = size / (kind === "apple" ? 38 : 54);
    h.scale(scale, scale);
    oe(kind, 0, 0, 0, tint);
    h.restore();
  }
  // Developer previews without a bundle and the offline sampler use I.
  function sample(key,time){
    const clip=tracks.actions[key];
    const fixed=clip.stops?.[time];
    const frame=fixed||clip.frames[Math.min(clip.frames.length-1,Math.round(Math.max(0,time)*clip.steps))];
    return {...frame,t:time};
  }
  const author=tracks?null:{gestures,faces:Object.keys(expressions),solveGesture,solveMood};
  function frame(verb,time,item='flower',partner=false){
    const basic=verb==='idle'||verb==='walk'||verb==='run';
    const name=basic?verb:verb+item+(partner?'2':'');
    const frames=tracks[name];
    if(!frames)return {...frame('idle',time),verb,partner};
    const phase=time>1?time%1:time<0?0:time;
    // Callers set gaze, mood, clothing etc. Keep the shared frame immutable.
    const fixed=tracks.stops[name]?.[phase];
    const index=Math.round(phase*100);
    if(verb==='kick'&&!fixed&&tracks.kicker)return {...tracks.kicker[index],prop:frames[index],t:time};
    const pose=fixed||frames[index];
    return {...pose,t:time};
  }
  return { sample:tracks?sample:null, author, person: labPerson, symbol: labSymbol, display: cn, icon: Ii, pose: I, flight:tracks?.flight, motion, mood, moods, seconds: P, shape: L, sizes: v, select: O };
})();
export {
  rig
};
