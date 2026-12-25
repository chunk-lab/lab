import { X, Y, BANK, BAND, M, R, GOAL, GATE, CORNER } from './match.js';
import { GOLD, TEAM, LIGHT, TAU, VIOLET } from './art.js';

// Solids are swept profiles in (x, y, height). Bake the cabinet lights into vertex colours
// once so the entire chassis, including screws and light strips, fits in one draw call.
const black = '#050b20', steel = '#576584', alloy = '#9aabcd', lip = '#dbe5ff';
const rim = ['#b50b50','#0164b2'], pad = ['#ff1f53','#00cefa'];
function shade(hex, k) {
  const rgb = parseInt(hex.slice(1),16);
  const ch = n => Math.min(255, Math.round((rgb >> n & 255)*k + Math.max(0,k-1)*68));
  return '#' + (0x1000000 + (ch(16)<<16) + (ch(8)<<8) + ch(0)).toString(16).slice(1);
}
function sweep(model, points, profile, shiny = 0) {
  // points = centreline x, y and outward normal. Profile = offset, height, surface colour.
  let last;
  for (const [r, h, color] of profile) {
    const ring = points.map(([x,y,nx,ny]) => [x+nx*r, y+ny*r, h]);
    if (last) {
      const colors = shiny ? points.map(([, ,nx,ny]) => {
        const l = -.74*nx - .67*ny, s = .83*nx - .55*ny;
        return shade(color, 1 + shiny*(l*.28 + Math.max(0,l)**24*.68 + Math.max(0,s)**46*.84
          + Math.max(0,-s)**26*.21 - .16));
      }) : null;
      for(let i=1;i<points.length;i++) model.push([color, [last[i-1], last[i], ring[i], ring[i-1]],
        colors && [colors[i-1],colors[i],colors[i],colors[i-1]]]);
    }
    last = ring;
  }
}
function flat(model, color, h, xy) {
  model.push([color, xy.map(([x,y]) => [x,y,h])]);
}
function rect(model, color, h, x, y, w, l) {
  flat(model, color, h, [[x-w/2,y-l/2],[x+w/2,y-l/2],[x+w/2,y+l/2],[x-w/2,y+l/2]]);
}
function turn(m, section, x = 0,y = 0, n = 48, shine = 1) {
  const movingBody = !m.length && !x && !y;
  const points = Array.from({length:n+1}, (_, i) => [x,y,Math.cos(i*TAU/n),Math.sin(i*TAU/n)]);
  sweep(m, points, section, shine);
  if (movingBody) m.profile = { section, start: m.length };
}
function arc(m, c, r, w, h, from, to, n=12) {
  for (let i=0;i<n;i++) {
    const pt = (j,k) => [k*Math.cos(from+(to-from)*j/n),k*Math.sin(from+(to-from)*j/n)];
    flat(m,c,h,[pt(i,r),pt(i+1,r),pt(i+1,r+w),pt(i,r+w)]);
  }
}
function bolt(m, h, scale, c) {
  const a=[[-.14,-.32],[.2,-.32],[.03,-.04],[.24,-.04],[-.17,.36],[-.06,.05],[-.26,.05]]
    .map(([x,y]) => [x*scale,y*scale]);
  for(const [i,j,k] of [[0,1,2],[0,2,6],[2,5,6],[2,3,5],[3,4,5]]) flat(m,c,h,[a[i],a[j],a[k]]);
}

export function chassis(match) {
  const m = [];
  for(const side of [0,1]) {
    const dy = side ? -1 : 1, c = TEAM[side];
    // Black ball return, inset goal line and light bar behind the opening.
    rect(m,black,-.09,0,dy*(Y+.32),4.6,.87);
    rect(m,c,.012,0,dy*(Y+.029),GOAL*2,.06);
    sweep(m,[[-GOAL-.05,dy*Y,0,dy],[GOAL+.05,dy*Y,0,dy]],[
      [.78,-.64],[.78,.05,black],[.74,.13,steel],[.59,.13,black],[.56,.13,c],
      [.50,.13,LIGHT[side]],[.47,.10,c],[.47,-.12,rim[side]]
    ]);
    for (let i=-10;i<=10;i++) rect(m,rim[side],-.08,i*.188,dy*(Y+.28),.042,.28);
    for(const dx of [-1,1]){
      const edge = [[dx*X,0,dx,0]];
      for(let i=0;i<=12;i++){
        const a = i*Math.PI/24, nx=dx*Math.cos(a), ny=dy*Math.sin(a);
        edge.push([dx*(X-CORNER)+nx*CORNER,dy*(Y-CORNER)+ny*CORNER,nx,ny]);
      }
      edge.push([dx*GOAL,dy*Y,0,dy]);
      sweep(m,edge,[
        [.42,-.83],[.54,-.74,steel],[.55,-.64,black],[.555,-.565,c],[.555,-.53,LIGHT[side]],
        [.555,-.47,rim[side]],[.57,-.15,'#152346'],[.59,-.08,steel],[.59,.16,black],
        [.56,.25,steel],[.53,.3,alloy],[.47,.32,'#293d60'],[.40,.32,black],[.36,.32,c],
        [.255,.32,'#20345c'],[.213,.32,alloy],[.18,.32,black],[.072,.32,c],
        [.032,.31,LIGHT[side]],[0,.265,lip],[0,.17,rim[side]],[0,.07,'#09132c'],[0,-.06,c]
      ],.65);
      // End caps. The cutaway keeps the scoring aperture visible at low camera angles.
      flat(m,steel,.323,[[dx*GOAL,dy*Y],[dx*(GOAL+.39),dy*Y],[dx*(GOAL+.55),dy*(Y+.55)],[dx*GOAL,dy*(Y+.55)]]);
      m.push([black,[[dx*GOAL,dy*Y,.32],[dx*GOAL,dy*(Y+.54),.32],[dx*GOAL,dy*(Y+.54),-.62],[dx*GOAL,dy*Y,-.62]]]);
      turn(m,[[.16,.32],[.16,.38,black],[.13,.405,alloy],[.09,.41,c],[0,.41,LIGHT[side]]],dx*(GOAL+.19),dy*(Y+.23),14);
      // Cooling slits, inset panel seams, exposed fasteners.
      for(let i=0;i<16;i++) rect(m,i%4===0?lip:black,.326,dx*(X+.32),dy*(.4+i*.596),.17,.056);
      for(const q of [.18,2.01,5.9,7.19,9.52]) {
        rect(m,'#0d1935',.328,dx*(X+.31),dy*q,.45,.21);
        turn(m,[[.091,.33],[.067,.353,alloy],[.037,.353,steel],[0,.355,black]],dx*(X+.32),dy*q,8);
      }
      for(let i=0;i<6;i++) {
        const x=dx*(GOAL+.63+i*.18), y=dy*(Y+.31);
        flat(m,black,.327,[[x,y-.13],[x+.084,y-.13],[x+.17,y+.13],[x+.086,y+.13]]);
      }
      for(let i=0;i<7;i++) {
        const y=dy*(7.55+i*.24);
        rect(m, LIGHT[side],.329,dx*(X+.125),y,.075,.134);
      }
      if (match.arcade) {
        const ends = [-1,1].map(k => [dx*X,dy*BANK+k*BAND,dx,0]);
        sweep(m, ends, [[.48,.323],[.41,.395,steel],[.25,.396,black],[.18,.396,GOLD],
          [.11,.397,'#ffffbc'],[.04,.397,GOLD],[0,.35,'#ffe589'],[0,.33,black]]);
        for(let i=-4;i<=4;i++){
          const y=dy*BANK+i*.31;
          flat(m,GOLD,.4,[[dx*5.27,y],[dx*5.41,y+.07],[dx*5.41,y+.23],[dx*5.27,y+.16]]);
        }
      }
    }
  }
  return m;
}

export function mallet(side) {
  const m=[], c=pad[side], dark=rim[side], mid=TEAM[side], shine=LIGHT[side];
  // Skirt, luminous shock absorber, dished shoulder, stem and domed grip.
  turn(m,[
    [.74,.035],[M,.10,black],[M,.19,'#1c2741'],[.825,.215,alloy],
    [.82,.265,c],[.82,.3,shine],[.80,.33,lip],[.795,.385,dark],
    [.765,.43,c],[.73,.458,mid],[.69,.472,shine],[.61,.46,c],
    [.55,.43,dark],[.49,.42,dark],[.44,.43,black],[.395,.47,alloy],
    [.362,.51,dark],[.323,.64,dark],[.326,.77,c],[.36,.855,dark],[.401,.9,c],
    [.421,1.016,c],[.405,1.084,mid],[.355,1.135,shine],[.31,1.148,c],
    [.276,1.15,dark],[.244,1.15,c],[0,1.15,mid]
  ],0,0,52);
  arc(m,'#fffafa',.63,.036,.479,3.43,4.62);
  arc(m,'#fffafa',.276,.024,1.156,3.22,4.59);
  for (let i=0;i<3;i++) {
    const x=(i-1)*.12;
    flat(m,'#ffffff',1.163,[[x-.072,.101],[x+.013,-.10],[x+.073,-.10],[x-.012,.101]]);
  }
  return m;
}
export function puck() {
  const m=[];
  turn(m,[[.39,.018],[R,.069,'#bd4305'],[R,.14,'#ff8200'],[R,.182,'#ffffc7'],
    [.42,.219,GOLD],[.385,.245,'#ffffff'],[.34,.251,'#ffe452'],[.31,.253,'#ffb606'],[0,.253,'#ffde3d']],0,0,40,.66);
  bolt(m,.257,.76,'#572516');
  return m;
}
export function spinner(warp, i) {
  const m=[], c = warp ? (i ? '#4bffdc' : '#dd79ff') : VIOLET;
  if(warp) {
    turn(m,[[GATE+.135,.018],[GATE+.11,.07,steel],[GATE+.055,.09,black],[GATE,.09,c],[GATE-.032,.09,lip],
      [GATE-.10,.07,c],[.46,.066,'#231753'],[.25,.06,'#110a37'],[0,.06,black]],0,0,40);
    for(let k=0;k<3;k++){
      const a=TAU*k/3;
      arc(m,c,.48,.051,.082,a,a+1.54); arc(m,c,.32,.03,.082,a+.5,a+2);
      arc(m,lip,.24,.02,.082,a+1,a+2.3);
    }
  } else {
    turn(m,[[.6,.02],[GATE,.093,black],[GATE,.196,'#5a26be'],[GATE,.253,c],
      [.718,.31,'#f5c9ff'],[.71,.38,'#7241c7'],[.66,.45,alloy],[.57,.46,black],[.49,.46,'#1f1944'],
      [.44,.469,c],[.36,.483,'#fff6ff'],[.31,.505,'#5322af'],[0,.505,'#3b187a']],0,0,40,.85);
    bolt(m,.51,.79,'#ffecff');
    for(let k=0;k<8;k++)arc(m,c,.513,.13,.463,k*TAU/8,k*TAU/8+.42,3);
  }
  return m;
}
