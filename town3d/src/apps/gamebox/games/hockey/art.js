import { X, Y, BANK, BAND, GOAL } from './match.js';

export const TEAM = ['#ff326f', '#15e5ff'], LIGHT = ['#ffb1ce', '#a0faff'];
export const GOLD = '#ffbc24', VIOLET = '#af69ff';
export const TAU = Math.PI * 2;

export function paint(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently:true });
  g.translate(w / 2, h / 2);
  draw(g);
  return c;
}
export function path(g, xy, color, weight = 0) {
  g.beginPath(); g.moveTo(xy[0], xy[1]);
  for (let i = 2; i < xy.length; i += 2) g.lineTo(xy[i], xy[i+1]);
  if (!weight) { g.fillStyle = color; g.fill(); }
  else { g.lineWidth = weight; g.strokeStyle = color; g.stroke(); }
}
export function ring(g, x, y, r, color, weight = 0, start = 0, end = TAU) {
  g.beginPath(); g.arc(x, y, r, start, end);
  if (weight) { g.strokeStyle = color; g.lineWidth = weight; g.stroke(); }
  else { g.fillStyle = color; g.fill(); }
}
export function glow(g, x, y, w, h, color, opacity = 1) {
  g.save(); g.translate(x, y); g.scale(w, h);
  g.globalAlpha *= opacity;
  const f = g.createRadialGradient(0, 0, 0, 0, 0, 1);
  f.addColorStop(0, color); f.addColorStop(.44, color + '62'); f.addColorStop(1, color + '00');
  g.fillStyle = f; g.fillRect(-1, -1, 2, 2); g.restore();
}
function grad(g, x0, y0, x1, y1, colors) {
  const f = g.createLinearGradient(x0, y0, x1, y1);
  colors.forEach((c, i) => f.addColorStop(i / (colors.length - 1), c));
  return f;
}

// Centre-ice club crest, with the town's cloud and little racing wings.
function crest(g) {
  g.save(); g.scale(.98, .98);
  const ink = '#7091c6';
  for (const d of [-1, 1]) {
    g.save(); g.scale(d, 1);
    for (let i = 0; i < 3; i++) {
      const x = .96 - i * .074, y = -.24 + .235*i;
      path(g, [x, y, 1.93 - i * .26, y, 1.74 - i * .26, y+.15, x-.04, y+.15], ink);
    }
    g.restore();
  }
  g.beginPath(); g.moveTo(-.53,.42);
  g.bezierCurveTo(-1,.42,-1.04,-.23,-.59,-.29);
  g.bezierCurveTo(-.5,-.9,.41,-.95,.54,-.32);
  g.bezierCurveTo(1.04,-.32,1.02,.42,.52,.42);
  g.closePath(); g.fillStyle = ink; g.fill();
  for (const d of [-1,1]) {
    g.beginPath(); g.ellipse(d*.247,-.092,.055,.096,0,0,TAU); g.fillStyle = '#172449'; g.fill();
  }
  ring(g,0,.044,.12,'#172449',.048,.18,Math.PI-.18);
  g.font = 'italic 1000 34px sans-serif';
  g.scale(.01, .01); g.fillStyle = ink; g.textAlign = 'center'; g.fillText('PUNI', 0, 87);
  g.restore();
}

// Artwork is made once per game, in the same coordinates as the rails and the goal posts.
export function ice(match) {
  const s = 90;
  return paint(2*X*s, Math.round(2*Y*s), g => {
    g.scale(s, s);
    g.fillStyle = grad(g, 0, -Y, 0, Y, ['#084065','#0c2a51','#0a1738','#0d1b3f','#111733','#381735','#62163a']);
    g.fillRect(-X, -Y, 2*X, 2*Y);
    for (const side of [0, 1]) {
      g.save();
      if (side) g.rotate(Math.PI);
      const c = TEAM[side];
      // Brushed glass, reflected strip lights and the short goal crease.
      glow(g, 0, Y, 6, 4.9, c, .19);
      for (const d of [-1, 1]) {
        g.save(); g.scale(d, 1);
        glow(g, 5.15, 6.4, 1.98, 7, c, .36);
        glow(g, 4.92, 2.05, .82, 3.4, c, .3);
        path(g, [4.56,.21,4.56,8.45,3.03,10,2.57,10], c+'64',.022);
        path(g, [4.64,6.36,4.64,8.51,3.28,9.88], c+'b0',.048);
        for(let k=0;k<8;k++) {
          const x = 4.76 - k*.187, y = 8.93 + k*.188;
          path(g,[x,y,x-.13,y+.13,x-.05,y+.36,x+.08,y+.23],c+'7a');
        }
        path(g,[2.07,.045,4.99,.045],c+'cd',.046);
        path(g,[2.07,.14,2.49,.14,2.78,.3,4.64,.3],c+'7a',.023);
        for(let k=0;k<6;k++) {
          const x = 4.57 - k*.18;
          path(g,[x,.41,x-.1,.41,x-.17,.54,x-.07,.54],c+'87');
        }
        // Reflected studio bars along the long edge.
        g.fillStyle = grad(g, 3.35,0,4.66,0,['#ffffff00','#79caff0c','#cbecff00']);
        g.fillRect(3.35,.32,1.31,8.66);
        if (match.arcade) {
          glow(g, X+.21, BANK, 1.06, 2.36, GOLD, .58);
          path(g,[X, BANK-BAND, 4.36,BANK-BAND+.58, 4.36,BANK+BAND-.58, X, BANK+BAND], '#ffcf431c');
          path(g,[X,BANK-BAND,4.36,BANK-BAND+.58,4.36,BANK+BAND-.58,X,BANK+BAND],GOLD+'b6',.037);
          for(const y of [-.52, 0, .52]) {
            const a = BANK+y;
            path(g,[4.34,a-.16,4.18,a,4.34,a+.16,4.22,a+.16,4.06,a,4.22,a-.16], '#ffe092bf');
          }
        }
        g.restore();
      }
      const a = Y+.04;
      ring(g, 0,a,3.09,c+'52',.033,Math.PI,TAU);
      ring(g, 0,a,2.9,c+'b3',.086,Math.PI,TAU);
      ring(g, 0,a,2.76,c+'50',.024,Math.PI,TAU);
      for(let k=0;k<23;k++) {
        const a1=Math.PI+Math.PI*k/23;
        ring(g,0,a,3.24,c+'70',.082,a1,a1+.046);
      }
      path(g,[-GOAL,Y-.07,GOAL,Y-.07], LIGHT[side], .058);
      for (const d of [-1,1]) {
        g.save(); g.translate(d*2.55,6.38);
        ring(g,0,0,.77,c+'65',.026); ring(g,0,0,.69,c+'37',.023);
        ring(g,0,0,.125,c+'86');
        for(let i=0;i<4;i++){g.rotate(Math.PI/2);path(g,[.44,0,.88,0],c+'6e',.025);}
        g.restore();
      }
      for(let i=0;i<2;i++){
        const y=7.02+i*.25;
        path(g,[-.49,y,.0,y-.19,.49,y,.49,y+.125,0,y-.06,-.49,y+.125],c+'82');
      }
      g.restore();
    }
    // Recessed air holes. Static texture avoids thousands of per-frame draw calls.
    for (let i=-20; i<=20; i++) for(let j=-45;j<=45;j++) {
      const x = i*.241, y=j*.234;
      ring(g,x,y+.013,.033,'#97cafa33'); ring(g,x,y,.031,'#030c23ac');
    }
    const tint = match.warp ? '#63f6d6' : '#849bff';
    glow(g,0,0,3.9,3.9,tint,.15);
    ring(g,0,0,2.075,'#111c44b5'); ring(g,0,0,2.055,tint+'9a',.045);
    ring(g,0,0,1.8,tint+'47',.025);
    for (let i=0;i<48;i++){
      const a = i*TAU/48;
      ring(g,0,0,1.934,tint+(i%4 ? '63':'da'),i%4 ? .065 : .125,a,a+.034);
    }
    for(let i=0;i<4;i++)ring(g,0,0,2.14,TEAM[i>>1]+'c8',.062,i*Math.PI/2+.46,i*Math.PI/2+1.12);
    g.save(); g.globalAlpha = .65; crest(g); g.restore();
    if (match.arcade) for (const x of [-3.12,3.12]) {
      path(g,[x,-1.3,x,1.3],'#020b22a0',.16);
      for(let i=-5;i<=5;i++) path(g,[x,i*.25,x,i*.25+.13],match.warp ? '#95fffcab':'#a791ffac',.048);
    }
    g.fillStyle = grad(g,-4,-7,6,2,['#fbffff00','#eeffff0a','#eeffff00','#eeffff09','#eeffff00']);
    g.fillRect(-X,-Y,2*X,2*Y);
  });
}

export function stadium() {
  return paint(1536,1536,g => {
    g.scale(40,40);
    g.fillStyle = '#04081a'; g.fillRect(-20,-20,40,40);
    for (let i = -20; i <= 20; i++) {
      path(g,[-20,i*1.55-12,20,i*1.55+12],'#21395e4a',.03);
      path(g,[-20,i*1.55+12,20,i*1.55-12],'#21395e4a',.03);
    }
    for(const side of [0,1]){
      const c = TEAM[side];
      g.save(); if (side) g.rotate(Math.PI);
      glow(g,0,10,12,9,c,.25); glow(g,0,10.6,8,2.7,c,.31);
      for(const d of [-1,1]) {
        g.save(); g.scale(d,1);
        glow(g,5.45,6.1,2,9,c,.34);
        path(g,[5.66,.08,5.66,10.67,4.5,11.94,0,11.94],c+'8b',.047);
        path(g,[6.03,.08,6.03,10.86,4.78,12.26,0,12.26],c+'40',.08);
        for(let k=0;k<3;k++) {
          const x=5.88+k*1.03;
          path(g,[x,.2,x,7.7,x+1.6,9.9,x+1.6,14], '#172846',.11);
          for(let j=0;j<9;j++){
            const y=j*.84+.38;
            path(g,[x,y,x,y+.52],c+(k ? '34':'b0'),.06);
          }
        }
        // Luminous banks set back from the cabinet.
        for(let i=0;i<4;i++){
          const x=2.92+.72*i, y=12.54+.06*i;
          glow(g,x,y,.7,.66,c,.78);
          path(g,[x-.15,y,x+.25,y],c,.155); path(g,[x-.13,y,x+.22,y],'#ffffff',.077);
        }
        for(let k=0;k<18;k++){
          const y=k*.5;
          path(g,[6.32,y+.42,6.51,y+.59,6.51,y+.81,6.32,y+.64],c+'44');
        }
        g.restore();
      }
      g.restore();
    }
    glow(g,0,0,9,14,'#00000e',1);
  });
}
