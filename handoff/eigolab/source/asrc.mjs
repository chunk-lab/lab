// ../lab21/EibunLab21/series/games/eigonou/src/picture/world17.js
var ink = "#243453";
var coal = "#433735";
var rust = "#a74227";
var brown = "#89502f";
var wood = "#c4814e";
var sand = "#efbd79";
var cream = "#fff0cb";
var snow = "#fffdf2";
var red = "#dc4538";
var rose = "#d44464";
var pink = "#ff9796";
var orange = "#ef7d26";
var sun = "#ffbf27";
var lemon = "#ffe58c";
var mint = "#b8d666";
var leaf = "#78a849";
var fir = "#457646";
var aqua = "#a8deda";
var lake = "#459eaa";
var sea = "#3579a9";
var navy = "#24497e";
var plum = "#85548b";
var tau = Math.PI * 2;
function world(k, p, t = 1) {
  const { g, oval: o, rect: r, poly: f, line: l, path: a, stroke: s } = p;
  const has = (keys) => keys.includes(k), wave = Math.sin(t * tau), beat = Math.sin(t * Math.PI);
  let context;
  const sceneHas = (re) => {
    const q = p.scene;
    return !!q && re.test(context ??= (q.signature || [q.subj, q.obj, q.place, q.word].join(" ")).toLowerCase());
  };
  const dot = (x, y, d, c) => o(x, y, d, d, c);
  const at = (x, y, scale, ang, paint) => {
    g.save();
    g.translate(x, y);
    g.scale(scale, scale);
    if (ang) g.rotate(ang);
    paint();
    g.restore();
  };
  const around = (x, y, n, fn) => {
    for (let i = 0; i < n; i++) at(x, y, 1, tau * i / n, fn);
  };
  const shade = (y = 91, w = 39) => !(has("\u{1F408}\u{1F426}\u{1F438}") && p.scene?.type?.icon === "jump") && o(50, y, w, 4, "#87563325");
  const pane = (x, y, w, h, c = lake) => {
    r(x, y, w, h, c, 2);
    f("#fff8", x + 1, y + h * 0.66, x + w * 0.55, y + 1, x + w * 0.91, y + 1, x + w * 0.28, y + h - 1, x + 1, y + h - 1);
  };
  const flag = (x, y, c = red) => {
    l(brown, 2.6, x, y, x, y + 19);
    f(c, x, y, x + 17, y + 5 + 2 * wave, x, y + 11);
  };
  function wheel(x, y, d) {
    dot(x, y, d, ink);
    dot(x, y, d * 0.57, snow);
    dot(x, y, d * 0.31, lake);
    dot(x + d * 0.42 * Math.cos(t * tau), y + d * 0.42 * wave, d * 0.102, ink);
  }
  if (k === "\u{1F3EB}" && sceneHas(/\bclass(room)?s?\b/) && !sceneHas(/\bschools?\b/)) {
    r(8, 9, 84, 53, wood, 4);
    r(12, 13, 76, 44, fir, 3);
    for (let i = 0; i < 3; i++) at(25 + 20 * i, 30, 0.74, 0, () => {
      l(cream, 4, -6, 10, 0, -7, 6, 10);
      l(cream, 3, -4, 5, 4, 5);
    });
    r(60, 55, 16, 4, snow, 2);
    for (let x of [10, 55]) {
      for (let j of [5, 29]) r(x + j, 74, 5, 18, brown);
      r(x, 67, 37, 10, sand, 2);
    }
    return true;
  }
  if (k === "\u{1F3DB}" && sceneHas(/museum|exhibit|painting|gallery/)) {
    r(5, 14, 90, 58, wood, 4);
    r(11, 20, 78, 46, lemon);
    r(14, 23, 72, 40, aqua);
    dot(65, 34, 8, sun);
    f(lake, 14, 58, 29, 39, 58, 63, 14, 63);
    f(leaf, 30, 63, 75, 42, 86, 50, 86, 63);
    for (let x of [15, 85]) {
      r(x - 3, 68, 6, 24, navy);
      dot(x, 69, 6, orange);
    }
    s(rose, 5, "M21 71Q48 93 79 71");
    return true;
  }
  if (k === "\u{1F3DB}" && sceneHas(/library/)) {
    r(5, 9, 90, 80, wood, 4);
    for (let y of [15, 52]) {
      r(9, y, 82, 31, brown);
      for (let i = 0; i < 7; i++) {
        let h = 21 + (i * 13 + y) % 10, x = 13 + i * 11;
        r(x, y + 31 - h, 10, h, [sea, red, leaf, sand][(i + y) % 4], 2);
        r(x + 1, y + 23, 8, 3, cream);
      }
    }
    return true;
  }
  if (k === "\u{1F3EC}" && sceneHas(/\b(fruit|bread|vegetable|tea|flower)s?\b/)) {
    const shape = sceneHas(/bread/) ? "\u{1F35E}" : sceneHas(/vegetable/) ? "\u{1F955}" : sceneHas(/fruit/) ? "\u{1F34E}" : sceneHas(/\btea\b/) ? "\u{1F375}" : "\u{1F337}";
    if (shape) {
      r(9, 27, 82, 62, sand, 3);
      r(14, 30, 72, 39, cream);
      for (let x of [17, 50]) at(x, 32, 0.34, 0, () => world(shape, p, t));
      for (let j = 0; j < 7; j++) {
        let c = j % 2 ? cream : red;
        r(8 + j * 12, 13, 12, 15, c);
        dot(14 + j * 12, 28, 6, c);
      }
      r(15, 72, 70, 4, wood);
      return true;
    }
  }
  if (k === "\u{1F3E1}" && sceneHas(/\bnest\b/)) return world("\u{1FABA}", p, t);
  if (k === "\u{1F3E8}" && sceneHas(/\bhotel rooms?\b/)) {
    r(4, 11, 92, 71, sand, 5);
    r(9, 59, 82, 25, navy);
    pane(19, 17, 58, 34, aqua);
    l(snow, 3, 48, 17, 48, 50);
    l(snow, 3, 20, 34, 76, 34);
    r(8, 52, 8, 38, brown);
    r(84, 61, 8, 29, brown);
    r(17, 56, 22, 10, cream, 4);
    r(14, 65, 71, 15, cream);
    r(38, 62, 47, 19, rose, 4);
    return true;
  }
  if (k === "\u{1F3E2}" && sceneHas(/\boffices?\b/)) {
    r(10, 61, 82, 9, wood, 2);
    for (let x of [15, 78]) r(x, 68, 7, 22, brown);
    r(19, 13, 59, 38, ink, 4);
    pane(23, 17, 51, 29, aqua);
    l(navy, 8, 48, 49, 48, 59);
    r(34, 58, 28, 4, ink);
    r(75, 47, 14, 13, red, 3);
    return true;
  }
  if (k === "\u{1F333}" && sceneHas(/\bpark\b/)) {
    o(50, 86, 47, 9, mint);
    tree(25, 80, 0.69);
    tree(70, 83, 0.58);
    for (let x of [36, 69]) l(brown, 5, x, 62, x, 89);
    for (let y of [63, 75]) r(28, y, 50, 8, wood, 3);
    return true;
  }
  if (k === "\u{1F30A}" && sceneHas(/\b(pond|lake|river|stream)s?\b/)) {
    const still = sceneHas(/\b(pond|lake)/);
    r(4, 10, 92, 80, "#c4e7ed", 12);
    o(50, 67, 47, 25, mint);
    if (still) o(50, 69, 37, 13, lake);
    else a(lake, "M36 40C110 46 7 62 78 88Q48 96 28 85C-8 63 84 51 36 43Z");
    tree(20, 59, 0.47);
    tree(79, 53, 0.3);
    waves(still ? 50 : 41, 68, 0.26, aqua);
    return true;
  }
  if (k === "\u{1F3DE}" && sceneHas(/\bfield|farm|meadow|grass/)) {
    r(4, 9, 92, 80, "#b9e3ed", 12);
    dot(74, 26, 11, sun);
    a(leaf, "M4 48Q31 24 96 48V76Q66 90 4 74Z");
    a(mint, "M3 48Q43 64 97 49L94 85Q46 96 7 85Z");
    if (sceneHas(/farm|wheat|rice/)) for (let x of [18, 35, 52, 69, 86]) l(wood, 4, x, 81, 50 + (x - 50) * 0.4, 59);
    else {
      for (let x of [22, 40, 62, 74]) blossom(x, 68 + x % 7, 0.18, cream);
      tree(25, 52, 0.38);
    }
    return true;
  }
  if (has("\u{1F33F}\u{1F331}") && sceneHas(/garden|grass|weeds/)) {
    let garden = sceneHas(/garden|flower/);
    o(50, 78, 46, 13, leaf);
    for (let i = 0; i < 5; i++) {
      let x = 16 + 17 * i, y = 27 + 13 * (i % 2);
      l(fir, 4, x, 82, x + wave * 2, garden ? y : 63);
      sprig(x, 75, garden ? 0.37 : 0.79, i % 2 ? -0.45 : 0.46, i % 2 ? leaf : mint);
      if (garden) blossom(x + wave * 2, y, 0.41, [pink, lemon, red][i % 3]);
    }
    return true;
  }
  if (k === "\u{1F6A7}" && sceneHas(/\bfence/)) {
    for (let y of [40, 67]) r(2, y, 96, 11, brown);
    for (let x of [9, 30, 51, 72]) {
      f(wood, x, 89, x, 30, x + 9, 15, x + 18, 30, x + 18, 89);
      dot(x + 9, 45, 2, cream);
      dot(x + 9, 72, 2, cream);
    }
    return true;
  }
  if (k === "\u{1F37D}" && sceneHas(/restaurant/)) {
    r(8, 26, 84, 63, wood, 5);
    r(13, 32, 74, 51, cream);
    at(22, 31, 0.56, 0, () => world(k, { ...p, scene: null }, t));
    for (let i = 0; i < 7; i++) {
      let c = i % 2 ? sand : red;
      r(8 + 12 * i, 10, 12, 15, c);
      dot(14 + 12 * i, 26, 6, c);
    }
    return true;
  }
  if (k === "\u{1F37D}" && sceneHas(/breakfast|lunch|dinner|supper|meal|food/)) {
    plate();
    at(16, 20, 0.48, -0.12, () => world(sceneHas(/breakfast/) ? "\u{1F35E}" : sceneHas(/fish/) ? "\u{1F41F}" : "\u{1F969}", p, t));
    for (let i of [0, 1, 2]) dot(62 + i * 6, 54 - i * 6, 8, i ? leaf : orange);
    return true;
  }
  if (k === "\u{1F34E}" && sceneHas(/\bapple trees?\b/)) {
    tree(50, 90, 1);
    for (let [x, y] of [[25, 48], [40, 27], [68, 39], [55, 62]]) {
      dot(x, y, 7, red);
      dot(x - 2, y - 2, 2, pink);
    }
    return true;
  }
  if (k === "\u{1F337}" && sceneHas(/vase/)) {
    for (let i of [-1, 0, 1]) {
      l(leaf, 3, 50, 60, 50 + 23 * i, 24);
      blossom(50 + 23 * i, 22 + 9 * Math.abs(i), 0.47, i ? pink : sun);
    }
    a(lake, "M33 47H67Q58 64 69 75Q72 92 50 92Q28 92 31 75Q42 64 33 47");
    r(35, 56, 30, 5, aqua);
    return true;
  }
  if (k === "\u{1F3D6}" && sceneHas(/shell/) && !sceneHas(/beach|sand/)) return world("\u{1F41A}", p, t);
  if (k === "\u2600" && sceneHas(/lamp/)) {
    r(45, 41, 10, 45, wood);
    r(26, 81, 48, 8, brown, 4);
    dot(50, 53, 14, sun);
    f(orange, 15, 52, 29, 12, 71, 12, 85, 52);
    l(lemon, 4, 30, 40, 35, 22);
    return true;
  }
  if (k === "\u2601" && sceneHas(/\bsky\b/)) {
    const night = sceneHas(/night|dark|stars/);
    r(5, 10, 90, 77, night ? navy : "#8ed5e7", 14);
    if (night) {
      star(28, 27, 1.3);
      star(51, 35, 1);
      star(79, 22, 0.8);
      star(74, 64, 1.1);
    } else sunshine(73, 30, 0.46);
    cloud(40, 58, 0.67, night ? sea : snow);
    return true;
  }
  if (has("\u{1F68C}\u{1F68D}\u{1F68E}\u{1F690}\u{1F69A}\u{1F69B}\u{1F697}\u{1F698}\u{1F699}\u{1F695}\u{1F694}\u{1F691}\u{1F692}\u{1F3CE}")) {
    const bus = has("\u{1F68C}\u{1F68D}\u{1F68E}"), van = has("\u{1F690}\u{1F691}"), truck = has("\u{1F69A}\u{1F69B}\u{1F692}"), cab = k === "\u{1F695}", cop = k === "\u{1F694}", fire = k === "\u{1F692}", aid = k === "\u{1F691}";
    const c = bus || cab ? sun : aid || cop ? snow : has("\u{1F699}\u{1F690}\u{1F69A}") ? lake : red;
    shade(84, 45);
    if (bus) {
      r(7, 18, 85, 44, c, 10);
      r(3, 48, 94, 25, c, 6);
      r(18, 14, 25, 7, navy, 3);
      for (let i = 0; i < 5; i++) pane(11 + i * 16, 27, 13, 23, navy);
      r(6, 54, 87, 5, orange);
      r(6, 61, 87, 4, cream);
      r(72, 25, 17, 42, navy, 3);
      pane(75, 29, 11, 20);
      r(73, 60, 5, 2, snow);
    } else if (truck || van) {
      r(3, 22, 58, 49, fire ? red : van ? c : sea, 5);
      r(58, 31, 31, 38, c, 7);
      r(55, 50, 42, 23, c, 4);
      pane(63, 34, 20, 17, navy);
      if (fire) {
        for (let j = 0; j < 7; j++) r(12 + j * 7, 15, 3, 12, navy);
        for (const y of [13, 22]) l(lake, 4, 7, y, 63, y);
        r(12, 37, 38, 24, cream, 2);
        for (let y of [43, 50, 57]) l(wood, 2, 14, y, 47, y);
      } else if (aid) {
        l(red, 7, 20, 43, 44, 43);
        l(red, 7, 32, 31, 32, 55);
        r(4, 60, 84, 5, red);
      } else if (van) {
        for (let i = 0; i < 3; i++) pane(8 + 16 * i, 29, 13, 21, navy);
      } else {
        r(14, 33, 36, 23, cream, 3);
        f(sun, 14, 33, 50, 33, 32, 48);
      }
    } else {
      a(c, "M12 57L23 33Q26 27 36 27H59Q67 27 72 36L81 51Q99 50 97 68L94 73H5Q-1 56 12 57");
      f(navy, 19, 51, 30, 33, 45, 33, 45, 51);
      f(navy, 50, 33, 61, 33, 73, 51, 50, 51);
      f(aqua, 51, 34, 59, 34, 53, 50, 51, 50);
      r(37, 55, 9, 3, ink, 1);
      r(4, 64, 92, 9, cop ? navy : c === red ? rust : c === sun ? orange : sea, 4);
      if (cab) {
        r(37, 18, 20, 9, ink, 2);
        for (let j = 0; j < 7; j++) r(6 + 13 * j, 60, 7, 5, ink);
      }
    }
    if (aid || fire || cop) {
      let x = cop ? 50 : 73;
      r(x - 10, 18, 20, 10, red, 4);
      r(x - 8, 20, 7, 3, cream);
      for (let i of [-1, 0, 1]) l(orange, 3, x + i * 8, 13, x + i * 14, 6 - 2 * beat);
    }
    r(2, 67, 96, 6, ink, 3);
    r(3, 53, 6, 10, rust, 2);
    r(88, 54, 9, 9, lemon, 2);
    for (let x of [23, 75]) wheel(x, 71, 12);
    return true;
  }
  if (has("\u{1F689}\u{1F68A}\u{1F68B}\u{1F686}\u{1F687}\u{1F683}\u{1F685}\u{1F682}")) {
    const station = k === "\u{1F689}", tube = k === "\u{1F687}";
    if (station || tube) {
      if (tube) {
        o(50, 51, 47, 46, lake);
        dot(50, 51, 39, ink);
      } else {
        for (let x of [7, 85]) r(x, 13, 8, 78, wood);
        r(2, 10, 96, 12, red, 4);
        clock2(50, 16, 13);
      }
      g.translate(14, 23);
      g.scale(0.72, 0.72);
    }
    for (let x of [25, 75]) l(coal, 6, x, 71, x * 1.34 - 17, 94);
    r(12, 7, 76, 76, sea, 16);
    r(12, 7, 76, 57, sand, 13);
    r(30, 11, 40, 8, ink, 4);
    for (let j of [17, 52]) {
      pane(j, 22, 31, 30, navy);
      dot(j + 15, 68, 7, lemon);
      dot(j + 14, 66, 3, snow);
    }
    r(12, 55, 76, 7, red);
    r(35, 75, 30, 10, ink, 3);
    return true;
  }
  if (has("\u{1F6B2}\u{1F6B4}\u{1F6F4}\u{1F3CD}")) {
    for (let x of [22, 78]) {
      dot(x, 65, 20, ink);
      dot(x, 65, 16, snow);
      at(x, 65, 1, tau * t, () => around(0, 0, 8, () => r(-1, 0, 2, 16, aqua)));
      dot(x, 65, 4, navy);
    }
    if (k === "\u{1F6F4}") {
      l(orange, 6, 25, 78, 54, 78, 72, 44);
    } else {
      const frame = sceneHas(/paint(?:ed|ing)? .*\b(?:bike|bicycle)/) ? "#87949e" : red;
      l(frame, 6, 22, 65, 38, 39, 66, 39, 48, 66, 22, 65);
      l(frame, 5, 48, 65, 32, 28);
      l(coal, 7, 22, 27, 39, 27);
      dot(47, 66, 7, lake);
    }
    l(leaf, 5, 78, 65, 62, 19, 73, 19);
    l(ink, 5, 65, 19, 77, 19);
    return true;
  }
  if (has("\u2708\u{1F6EB}\u{1F6E9}\u{1F6EC}\u{1F680}")) {
    if (k === "\u{1F680}") {
      at(48, 50, 0.94, 0.58, () => {
        a(orange, "M-9 22L0 " + (48 - wave * 6) + "L9 22");
        f(lemon, -5, 23, 0, 38, 5, 23);
        a(red, "M-7 1Q-29 11 -23 33L0 19L23 33Q27 10 8 0Z");
        a(aqua, "M-12 25Q-22 -23 0 -50Q22 -23 12 25Z");
        a(red, "M-12 -26Q-8 -43 0 -50Q8 -43 12 -26Z");
        dot(0, -6, 10, snow);
        dot(0, -6, 7, sea);
        dot(-2, -8, 2, cream);
      });
    } else {
      at(50, 50, 1, k === "\u{1F6EB}" ? -0.62 : k === "\u{1F6EC}" ? 0.55 : -0.28, () => {
        f(sea, 10, -4, -18, -40, -29, -40, -15, -3, -41, -22, -47, -22, -44, 0);
        a(cream, "M-42 -8H29Q48 -6 49 4Q43 11 20 11H-35L-46 2Z");
        a(orange, "M-46 0Q15 9 48 3Q47 11 12 11H-35Z");
        f(sea, 15, 5, -18, 40, -30, 40, -9, 4);
        f(navy, 26, -8, 33, -8, 44, -1, 26, -2);
        for (let x = -26; x < 20; x += 10) dot(x, -2, 2.7, navy);
      });
    }
    return true;
  }
  if (has("\u26F5\u{1F6A2}\u{1F6F3}\u26F4\u{1F6F6}\u{1F6A3}")) {
    g.translate(0, 2 * wave);
    if (k === "\u26F5") {
      r(48, 8, 4, 60, wood);
      f(orange, 44, 14, 44, 60, 8, 60);
      f(lemon, 55, 28, 55, 60, 90, 60);
      flag(50, 7);
    } else if (has("\u{1F6A2}\u{1F6F3}\u26F4")) {
      r(27, 14, 15, 33, red);
      r(26, 12, 17, 7, ink);
      r(19, 32, 63, 30, sand, 6);
      for (let x = 24; x < 78; x += 12) pane(x, 37, 8, 12, navy);
    } else l(wood, 6, 65, 18, 34, 70);
    a(has("\u{1F6F6}\u{1F6A3}") ? wood : navy, "M3 55Q60 66 98 52Q83 85 38 84Q16 82 3 55");
    l(cream, 3, 15, 65, 78, 65);
    s(lake, 7, "M6 84Q15 92 28 84T50 84T72 84T94 84");
    return true;
  }
  function clock2(x, y, d) {
    dot(x, y, d + 1, navy);
    dot(x, y, d, cream);
    l(ink, d * 0.16, x, y - d * 0.65, x, y, x + d * 0.56, y);
  }
  function windows(x, y, n, m, w, h, color = navy) {
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) pane(x + i * (w + 4), y + j * (h + 5), w, h, color);
  }
  function tower(x, y, w, c) {
    r(x, y, w, 90 - y, c, 2);
    r(x - 1, y - 2, w + 2, 4, ink, 2);
    windows(x + 4, y + 5, 2, Math.floor((86 - y) / 12), (w - 12) / 2, 7, has("\u{1F307}\u{1F303}\u{1F306}") ? lemon : aqua);
  }
  function tree(x, y, d) {
    at(x, y, d, 0, () => {
      o(-13, -41, 24, 23, leaf);
      o(7, -58, 24, 27, mint);
      o(18, -37, 24, 23, leaf);
      o(12, -29, 22, 15, "#38794255");
      o(-8, -54, 21, 21, mint);
      a(brown, "M-7 0L-3 -37L4 -37L7 0Z");
      l(brown, 4, 0, -27, 17, -44);
      l(brown, 5, -1, -36, -15, -50);
      l(brown, 4, -1, -37, 1, -60);
      o(-20, -43, 5, 2.5, leaf);
      o(25, -30, 6, 3, fir);
      o(8, -71, 6, 3, cream);
      o(-16, -62, 7, 3, "#f8f9b080");
    });
  }
  function home(x, y, d, c) {
    at(x, y, d, 0, () => {
      r(19, -74, 11, 36, brown);
      r(16, -76, 17, 6, wood, 2);
      r(-34, -51, 68, 51, sand, 2);
      r(-34, -43, 68, 42, cream, 2);
      f(c, -43, -45, 0, -83, 43, -45);
      o(0, -60, 7, 7, snow);
      l(colorRoof(c), 6, -40, -45, 0, -80, 40, -45);
      r(-24, -33, 19, 33, wood, 3);
      dot(-10, -16, 2, lemon);
      pane(6, -32, 21, 19);
      l(snow, 2, 16, -32, 16, -13);
      l(snow, 2, 6, -23, 27, -23);
      r(3, -13, 28, 4, c);
    });
  }
  function colorRoof(c) {
    return c === red ? rust : c === orange ? brown : navy;
  }
  if (has("\u{1F3EB}\u{1F3E8}\u{1F3E5}\u{1F3E3}\u{1F3EC}\u{1F3EA}")) {
    const school = k === "\u{1F3EB}", hotel = k === "\u{1F3E8}", shop = has("\u{1F3EC}\u{1F3EA}");
    shade();
    if (shop) {
      if (k === "\u{1F3EC}") {
        r(21, 13, 60, 48, sand, 4);
        r(17, 10, 68, 7, sea, 3);
        windows(26, 21, 4, 1, 10, 11);
      } else r(23, 16, 54, 19, leaf, 3);
      r(10, 42, 80, 48, cream);
      pane(19, 55, 33, 26);
      r(58, 54, 23, 36, brown, 2);
      pane(62, 58, 15, 20, navy);
      dot(65, 81, 2, sun);
      for (let i = 0; i < 7; i++) {
        let c = i % 2 ? lemon : red;
        f(c, 16 + i * 10, 35, 26 + i * 10, 35, 8 + 12 * i + 12, 49, 8 + 12 * i, 49);
        o(14 + 12 * i, 49, 6, 7, c);
      }
      return true;
    }
    r(7, 36, 86, 53, sand, 3);
    r(3, 31, 94, 8, red, 3);
    for (let x of [11, 69]) windows(x, 45, 2, 2, 8, 13, sea);
    r(34, 23, 32, 66, cream);
    r(38, 66, 24, 23, wood);
    r(41, 69, 18, 20, navy);
    l(sand, 2, 50, 70, 50, 88);
    if (school) {
      f(red, 24, 25, 50, 5, 77, 25);
      l(rust, 4, 24, 26, 76, 26);
      clock2(50, 43, 13);
    } else {
      r(32, 12, 36, 47, snow, 4);
      r(31, 10, 38, 6, lake, 2);
      if (hotel) {
        for (let x of [42, 58]) l(navy, 6, x, 26, x, 49);
        l(navy, 6, 42, 38, 58, 38);
      } else if (k === "\u{1F3E3}") {
        for (let y of [27, 36]) l(red, 5, 40, y, 60, y);
        l(red, 5, 50, 36, 50, 49);
      } else {
        l(red, 8, 40, 37, 60, 37);
        l(red, 8, 50, 27, 50, 47);
      }
    }
    for (let x of [8, 91]) tree(x, 90, 0.204);
    r(25, 89, 50, 5, brown, 2);
    return true;
  }
  if (has("\u{1F3D8}\u{1F3E1}\u{1F3E0}\u{1F3DA}\u{1F6D6}")) {
    shade();
    o(50, 89, 46, 5, mint);
    if (k === "\u{1F3D8}") {
      home(27, 73, 0.55, sea);
      home(74, 73, 0.55, orange);
      home(51, 90, 0.69, red);
    } else if (k === "\u{1F6D6}") {
      r(18, 42, 64, 47, wood, 8);
      r(38, 57, 23, 33, brown, 6);
      f(sun, 3, 47, 50, 8, 97, 47);
      for (let x = 18; x < 95; x += 15) l(orange, 3, x, 47, (x + 50) / 2, 31);
    } else if (k === "\u{1F3DA}") {
      home(49, 89, 0.92, brown);
      l(ink, 3, 50, 77, 54, 66, 44, 62, 51, 50);
      l(wood, 6, 53, 78, 78, 56);
      l(wood, 6, 71, 78, 57, 61);
    } else if (k === "\u{1F3E1}") {
      tree(70, 84, 0.76);
      home(39, 89, 0.81, red);
      for (let i of [67, 76, 86]) {
        r(i, 74, 5, 16, brown);
        r(65, 79, 30, 4, wood);
      }
    } else home(50, 90, 1, red);
    return true;
  }
  if (has("\u{1F3DB}\u{1F3E6}")) {
    r(11, 35, 78, 49, wood);
    for (let x of [14, 34, 54, 74]) {
      r(x, 34, 12, 49, cream);
      r(x, 36, 12, 5, sand);
      r(x + 8, 42, 3, 38, "#d8985c77");
      r(x - 2, 79, 16, 5, sand);
    }
    f(sand, 2, 33, 50, 5, 98, 33);
    f(k === "\u{1F3E6}" ? fir : rust, 13, 30, 50, 10, 87, 30);
    dot(50, 23, 7, lemon);
    for (let y of [32, 84, 90]) r(y === 84 ? 10 : 4, y, y === 84 ? 80 : 92, 6, y === 84 ? sand : brown, 2);
    return true;
  }
  if (has("\u{1F3D9}\u{1F3E2}\u{1F3ED}\u{1F3D7}\u{1F307}\u{1F306}\u{1F303}\u{1F309}\u{1F301}")) {
    let dark2 = has("\u{1F303}\u{1F309}");
    r(3, 7, 94, 84, dark2 ? navy : has("\u{1F307}\u{1F306}") ? pink : "#d5ebed", 12);
    dot(72, 26 + beat * 7, 13, dark2 ? cream : sun);
    if (has("\u{1F309}\u{1F301}")) {
      r(4, 75, 92, 16, lake, 3);
      for (let x of [23, 77]) {
        r(x - 4, 19, 8, 66, red);
        r(x - 6, 18, 12, 6, orange);
      }
      s(rust, 3, "M3 62L23 26Q50 83 77 26L97 62");
      r(2, 61, 96, 9, brown);
      for (let x of [33, 50, 67]) l(red, 2, x, 63, x === 50 ? 50 : x, x === 50 ? 55 : 44);
    } else if (k === "\u{1F3ED}") {
      r(64, 11, 13, 57, red);
      r(63, 15, 15, 7, cream);
      r(49, 20, 10, 40, wood);
      f(rust, 6, 88, 6, 48, 33, 29, 33, 48, 60, 30, 60, 48, 93, 31, 93, 88);
      windows(12, 53, 5, 1, 12, 16);
      r(35, 75, 30, 14, sand);
    } else if (k === "\u{1F3D7}") {
      r(54, 55, 40, 36, sand);
      r(73, 42, 21, 31, wood);
      r(17, 14, 11, 76, sun);
      for (let i = 0; i < 5; i++) l(orange, 3, 17, 16 + i * 15, 29, 30 + i * 15);
      l(orange, 4, 5, 25, 23, 6, 74, 25);
      r(3, 23, 90, 8, sun);
      l(ink, 3, 53, 31, 53, 41 + wave * 4);
      r(41, 41 + wave * 4, 24, 8, navy);
    } else if (k === "\u{1F3E2}") {
      tower(26, 10, 48, sea);
      r(40, 69, 20, 21, ink);
      r(48, 69, 4, 21, sand);
      tree(13, 91, 0.25);
    } else {
      tower(8, 41, 29, sea);
      tower(37, 16, 26, navy);
      tower(63, 50, 29, lake);
      l(ink, 3, 55, 15, 55, 7);
    }
    return true;
  }
  if (has("\u{1F3F0}\u26EA\u{1F492}\u{1F6D5}\u26E9\u{1F5FC}")) {
    shade();
    if (k === "\u{1F5FC}") {
      f(red, 6, 90, 45, 28, 48, 3, 52, 3, 55, 28, 94, 90, 74, 90, 50, 55, 26, 90);
      for (let y of [30, 52, 74]) r(50 - y * 0.45, y, y * 0.9, 7, y === 52 ? cream : rust, 2);
    } else if (k === "\u26E9") {
      for (let x of [24, 66]) {
        r(x, 17, 10, 74, red);
        r(x, 78, 10, 12, ink);
      }
      r(9, 36, 82, 8, red);
      r(3, 15, 94, 13, red, 6);
      s(ink, 7, "M4 12Q50 22 96 12");
      r(45, 23, 10, 14, sand);
    } else if (k === "\u{1F6D5}") {
      for (let j = 0; j < 4; j++) {
        let w = 36 + 16 * j;
        r(50 - w / 2, 19 + j * 17, w, 20, red);
        f(sun, 43 - w / 2, 23 + j * 17, 50, 6 + j * 17, 57 + w / 2, 23 + j * 17);
      }
      r(42, 75, 16, 13, rust);
    } else {
      const castle = k === "\u{1F3F0}", c = castle ? sea : rose;
      r(13, 54, 74, 36, sand, 3);
      for (let x of [20, 80]) {
        let y = castle ? 44 : 60;
        r(x - 11, y, 22, 90 - y, wood);
        f(c, x - 16, y, x, y - 23, x + 16, y);
        pane(x - 6, y + 5, 12, 13, ink);
      }
      r(32, 38, 36, 52, cream);
      f(c, 27, 40, 50, 14, 73, 40);
      dot(50, 52, 8, lake);
      r(41, 68, 18, 22, brown, 5);
      if (castle) flag(50, 1);
      else {
        l(brown, 4, 50, 3, 50, 22);
        l(brown, 4, 43, 10, 57, 10);
      }
    }
    return true;
  }
  if (has("\u{1F6A7}\u{1F6A6}\u{1F68F}\u{1F6B0}\u26FD\u{1F6D7}\u2693")) {
    shade();
    if (k === "\u{1F6A7}") {
      for (let x of [19, 74]) {
        r(x, 14, 8, 78, brown, 3);
        dot(x + 4, 15, 8, red);
        dot(x + 4, 14, 4, lemon);
      }
      for (let y of [29, 55]) {
        r(6, y, 88, 19, sun);
        for (let i = 0; i < 4; i++) f(ink, 7 + i * 21, y, 19 + i * 21, y, 26 + i * 21, y + 19, 14 + i * 21, y + 19);
      }
    } else if (k === "\u{1F6B0}") {
      a(lake, "M17 63Q4 78 8 85Q17 99 27 85Q30 78 17 63");
      s(sea, 16, "M17 55Q16 40 29 40H88V81");
      l(aqua, 4, 20, 38, 82, 38);
      r(44, 13, 10, 27, navy);
      l(red, 9, 34, 15, 64, 15);
      r(4, 51, 26, 9, navy, 3);
    } else if (k === "\u{1F6D7}") {
      r(14, 17, 72, 74, ink, 3);
      r(19, 24, 29, 67, lake);
      r(52, 24, 29, 67, aqua);
      f(leaf, 27, 14, 35, 4, 43, 14);
      f(red, 57, 4, 73, 4, 65, 14);
      r(87, 44, 9, 20, ink, 2);
      dot(91, 50, 2, sun);
    } else if (k === "\u2693") {
      dot(50, 19, 14, navy);
      dot(50, 19, 6, cream);
      l(navy, 10, 50, 30, 50, 90);
      l(navy, 7, 29, 38, 71, 38);
      s(navy, 9, "M14 64Q21 100 50 86Q78 100 86 64");
      f(navy, 4, 77, 14, 51, 31, 69);
      f(navy, 96, 77, 86, 51, 69, 69);
    } else if (k === "\u26FD") {
      s(ink, 7, "M57 53Q75 43 75 69C75 87 90 87 90 70V38L79 25");
      r(10, 9, 53, 82, red, 6);
      pane(17, 16, 39, 28, aqua);
      r(6, 85, 62, 9, ink, 2);
    } else {
      r(46, 29, 8, 62, brown);
      r(34, 85, 32, 7, ink);
      if (k === "\u{1F68F}") {
        dot(50, 29, 26, red);
        dot(50, 29, 20, cream);
        r(35, 24, 30, 10, navy, 3);
        r(34, 57, 32, 17, sand);
        l(brown, 3, 39, 64, 60, 64);
      } else {
        r(30, 6, 40, 76, ink, 9);
        for (let i = 0; i < 3; i++) dot(50, 20 + 24 * i, 10, [red, sun, leaf][i]);
      }
    }
    return true;
  }
  if (k === "\u{1F69C}") {
    r(26, 21, 33, 41, leaf);
    pane(31, 25, 22, 22, navy);
    r(18, 16, 45, 7, fir, 4);
    r(75, 28, 5, 35, ink);
    r(24, 49, 68, 29, leaf, 5);
    r(66, 56, 25, 5, lemon);
    wheel(27, 67, 24);
    wheel(76, 75, 16);
    return true;
  }
  if (has("\u{1F3A1}\u{1F3A2}\u{1F3AA}\u{1F3D5}\u26FA\u{1F3DF}")) {
    o(50, 90, 46, 6, mint);
    if (k === "\u{1F3A1}") {
      l(navy, 6, 28, 90, 50, 44, 72, 90);
      dot(50, 44, 36, lake);
      dot(50, 44, 33, cream);
      at(50, 44, 1, t * 0.46, () => around(0, 0, 8, () => {
        l(lake, 3, 0, 0, 0, 36);
        dot(0, -35, 8, red);
        dot(0, -36, 4, lemon);
      }));
      dot(50, 44, 10, sun);
    } else if (k === "\u{1F3A2}") {
      for (let [x, y] of [[11, 51], [23, 30], [40, 33], [59, 49], [75, 60], [90, 45]]) l(lake, 4, x, y, x, 87);
      s(red, 7, "M4 73C38 -53 53 124 96 35");
      at(32 + 28 * t, 17 + 24 * t, 0.8, 0.5, () => {
        r(-17, -8, 34, 16, sun, 3);
        dot(-10, 9, 4, ink);
        dot(10, 9, 4, ink);
      });
    } else if (k === "\u{1F3DF}") {
      for (let x of [12, 83]) {
        l(brown, 5, x, 69, x, 24);
        r(x - 9, 12, 18, 12, sun, 3);
      }
      r(5, 48, 90, 22, wood);
      o(50, 69, 45, 22, wood);
      o(50, 50, 46, 24, orange);
      o(50, 50, 37, 15, cream);
      o(50, 51, 33, 10, leaf);
      l(snow, 3, 50, 42, 50, 61);
    } else if (k === "\u{1F3AA}") {
      flag(50, 2);
      r(13, 53, 74, 35, red);
      f(red, 2, 54, 50, 19, 98, 54);
      f(cream, 14, 54, 50, 19, 28, 54, 28, 88, 14, 88);
      f(cream, 86, 54, 50, 19, 72, 54, 72, 88, 86, 88);
      f(ink, 30, 88, 50, 55, 70, 88);
      l(sun, 5, 7, 54, 93, 54);
    } else {
      if (k === "\u{1F3D5}") {
        tree(24, 67, 0.57);
        tree(80, 72, 0.72);
      }
      f(orange, 4, 88, 37, 24, 68, 29, 96, 88);
      f(sun, 4, 88, 37, 24, 69, 88);
      f(brown, 17, 88, 37, 50, 57, 88);
      for (let x of [24, 50]) l(brown, 4, 37, 25, x, 9);
    }
    return true;
  }
  function sunshine(x, y, d) {
    at(x, y, d, 0.18 * t, () => {
      around(0, 0, 10, () => l(orange, 5, 0, -33, 0, -42 - beat * 3));
      dot(0, 0, 28, sun);
      s(lemon, 5, "M-19 -4Q-17 -14 -6 -18");
    });
  }
  function cloud(x, y, d, c) {
    at(x + wave * 2, y, d, 0, () => {
      a(c, "M-31 19C-54 19 -54 -16 -30 -12C-27 -43 16 -44 20 -14Q36 -19 38 -3C54 4 45 19 36 19Z");
      s(snow, 5, "M-20 -15Q-16 -26 -5 -26");
    });
  }
  function snowflake(x, y, d) {
    at(x, y, d, 0.18 * t, () => around(0, 0, 6, () => {
      l(sea, 6, 0, 0, 0, 42);
      l(lake, 5, -10, 32, 0, 25, 10, 32);
    }));
  }
  function bolt(x, y, d) {
    at(x, y, d, 0, () => f(sun, -2, -43, -32, 6, -7, 6, -21, 45, 28, -9, 4, -9, 21, -43));
  }
  function star(x, y, d, c = lemon) {
    at(x, y, d, 0, () => a(c, "M0 -10Q1 -1 9 0Q1 1 0 10Q-1 1 -9 0Q-1 -1 0 -10"));
  }
  if (has("\u2600\u{1F31E}")) {
    sunshine(50, 50, 1);
    if (k === "\u{1F31E}") {
      for (let x of [41, 59]) dot(x, 48, 3, brown);
      s(brown, 3, "M41 58Q50 68 59 58");
    }
    return true;
  }
  if (has("\u2601\u26C8\u{1F327}\u{1F329}\u26C5\u{1F324}\u{1F326}\u{1F328}\u2744\u{1F32B}\u{1F32C}\u26A1\u{1F32A}")) {
    if (k === "\u2744") snowflake(50, 50, 1);
    else if (k === "\u26A1") bolt(50, 50, 1);
    else if (k === "\u{1F32C}") {
      s(sea, 7, "M6 39H61C88 39 73 6 59 19Q54 24 58 28M21 53H78Q96 51 91 39M8 66H54C72 67 64 92 49 82");
    } else if (k === "\u{1F32B}" || k === "\u{1F32A}") {
      for (let j = 0; j < 5; j++) {
        let x = wave * 7 * (j % 2 ? 1 : -1), z = k === "\u{1F32A}" ? j * 8 : j % 2 * 8;
        l(j % 2 ? lake : aqua, 11, 15 + z + x, 21 + j * 14, 85 - z + x, 21 + j * 14);
      }
    } else {
      const wet = has("\u26C8\u{1F327}\u{1F329}\u{1F326}\u{1F328}"), bright = has("\u26C5\u{1F324}\u{1F326}");
      if (bright) sunshine(64, 34, 0.7);
      cloud(bright ? 40 : 50, wet ? 42 : bright ? 62 : 58, bright ? 0.8 : 0.97, has("\u26C8\u{1F329}") ? sea : wet ? lake : aqua);
      if (wet) for (let i = 0; i < 4; i++) {
        const x = 22 + 19 * i, y = 65 + (t * 56 + i * 13) % 19;
        if (k === "\u{1F328}") snowflake(x, y + 3, 0.16);
        else if (k !== "\u{1F329}") l(sea, 5, x, y, x - 5, y + 10);
      }
      if (has("\u26C8\u{1F329}")) bolt(54, 68, 0.65);
    }
    return true;
  }
  if (has("\u{1F319}\u{1F315}\u{1F311}\u{1F30C}\u{1F320}\u{1FA90}")) {
    if (k === "\u{1F319}") {
      a(sun, "M53 5C-20 16 9 120 75 85Q92 76 94 53C47 89 16 34 53 5Z");
      star(66, 27, 1.5 + 0.28 * beat, orange);
      star(89, 12, 0.66, sun);
    } else if (k === "\u{1FA90}") {
      dot(50, 50, 33, orange);
      s(sun, 8, "M23 38Q41 51 71 26M33 72Q69 66 80 46");
      s(plum, 6, "M15 51C-35 108 133 19 82 30");
    } else if (has("\u{1F320}\u{1F30C}")) {
      r(4, 7, 92, 86, navy, 18);
      for (let i = 0; i < 24; i++) dot(12 + i * 27 % 76, 13 + i * 16 % 77, 1 + i % 2, aqua);
      s("#a89bd5aa", 13, "M9 71Q53 57 88 22");
      star(64, 32, 1.5 + beat);
      star(26, 62, 1.4);
    } else {
      dot(50, 50, 43, k === "\u{1F311}" ? ink : sun);
      for (let [x, y, z] of [[35, 32, 8], [25, 52, 5], [68, 67, 11], [73, 34, 6]]) dot(x, y, z, k === "\u{1F311}" ? navy : lemon);
    }
    return true;
  }
  if (k === "\u{1F308}") {
    for (let i = 0; i < 6; i++) {
      let z = 44 - i * 6;
      g.beginPath();
      g.arc(50, 72, z, Math.PI, tau);
      g.strokeStyle = [red, orange, sun, leaf, sea, plum][i];
      g.lineWidth = 7;
      g.stroke();
    }
    cloud(23, 73, 0.4, aqua);
    cloud(78, 71, 0.41, aqua);
    return true;
  }
  if (has("\u{1F30E}\u{1F30F}\u{1F30D}\u{1F310}")) {
    dot(50, 50, 45, sea);
    dot(47, 46, 40, lake);
    if (k === "\u{1F310}") {
      for (let d of [14, 31]) {
        g.beginPath();
        g.ellipse(50, 50, d, 43, 0, 0, tau);
        g.strokeStyle = aqua;
        g.lineWidth = 4;
        g.stroke();
      }
      for (let y of [30, 50, 70]) l(aqua, 4, 13, y, 87, y);
    } else if (k === "\u{1F30E}") a(mint, "M9 40L27 18L46 10L66 16L49 28L56 33L38 37L40 46L53 52L64 51L82 62L63 71L53 89L50 69L45 60L50 54L30 46L22 35Z");
    else a(mint, "M10 39L26 17L53 9L72 17L88 39L75 45L66 34L54 43L47 31L32 36L45 44L63 58L46 83L37 79L34 62L20 59L19 48L25 42Z");
    return true;
  }
  if (k === "\u{1F525}") {
    g.translate(0, 5 * beat);
    a(red, "M49 92Q0 84 22 32L33 50Q51 32 43 2Q68 19 69 44L78 32C95 58 91 89 49 92");
    a(sun, "M48 92Q20 78 43 50L49 63L60 34Q87 83 48 92");
    return true;
  }
  if (k === "\u2603") {
    dot(50, 69, 24, lake);
    dot(50, 67, 22, aqua);
    dot(50, 34, 19, aqua);
    for (let i of [-1, 1]) {
      l(brown, 4, 50 + 18 * i, 65, 50 + 37 * i, 45);
      dot(50 + 7 * i, 31, 3, ink);
    }
    f(orange, 45, 36, 65, 39, 45, 42);
    r(27, 13, 46, 8, ink, 4);
    r(36, 3, 28, 16, navy);
    r(27, 46, 46, 8, red, 4);
    r(54, 51, 10, 23, red, 3);
    return true;
  }
  function waves(x, y, d, c = sea) {
    at(x, y, d, 0, () => s(c, 7, "M-43 0Q-32 11 -22 0T0 0T22 0T43 0"));
  }
  if (k === "\u{1F30A}") {
    g.translate(wave * 2, 0);
    a(sea, "M5 78C37 77 19 20 65 13Q90 10 96 43C71 21 58 55 86 68L94 76L73 84L45 77L32 88Z");
    a(lake, "M10 70Q24 64 34 39Q62 -6 91 29C56 6 34 44 42 68Z");
    s(aqua, 6, "M8 61C29 51 33 7 68 12");
    dot(74, 48, 5, lake);
    waves(50, 82, 1);
    waves(50, 68, 0.9, aqua);
    return true;
  }
  function palm(x, y, d) {
    at(x, y, d, wave * 0.03, () => {
      s(wood, 8, "M-12 41Q7 0 -1 -21");
      for (let i of [-1, 1]) at(0, -21, 1, 0, () => {
        g.scale(i, 1);
        a(fir, "M0 0Q31 -21 44 9Q24 -1 0 3");
        a(leaf, "M0 0Q25 2 30 26Q18 9 0 5");
        a(mint, "M0 0Q10 -27 30 -17Q19 -13 0 3");
      });
      dot(-3, -17, 5, brown);
      dot(5, -15, 6, brown);
    });
  }
  if (has("\u{1F3DE}\u{1F6E3}\u{1F3D6}\u{1F3DD}\u{1F3DC}\u{1F30B}\u{1F304}\u{1F305}\u{1F3D4}\u26F0")) {
    let mountain = has("\u{1F3D4}\u26F0\u{1F304}\u{1F3DE}\u{1F30B}"), beach = has("\u{1F3D6}\u{1F3DD}\u{1F305}"), dusk = has("\u{1F304}\u{1F305}");
    r(3, 9, 94, 80, dusk ? sand : "#c5e7e6", 14);
    dot(dusk ? 51 : 74, dusk ? 45 - beat * 4 : 26, dusk ? 21 : 12, dusk ? red : sun);
    if (mountain) {
      f(lake, 22, 69, 64, 29, 98, 69);
      f(k === "\u{1F30B}" ? brown : sea, 4, 71, 36, 18, 48, 18, 83, 71);
      if (has("\u{1F3D4}\u{1F3DE}\u{1F304}")) f(snow, 24, 38, 36, 18, 48, 18, 63, 40, 49, 32, 44, 42, 37, 31);
      if (k === "\u{1F30B}") {
        f(red, 28, 30, 36, 16, 49, 16, 70, 52, 46, 30, 40, 47, 37, 24);
        for (let i of [-1, 0, 1]) l(orange, 4, 42 + i * 7, 10, 42 + i * 15, 5);
      }
      o(51, 76, 46, 13, leaf);
      o(49, 82, 42, 8, aqua);
      tree(81, 76, 0.39);
      tree(16, 77, 0.29);
    } else if (beach) {
      r(3, 46, 94, 42, sea, 9);
      waves(50, 63, 0.95, aqua);
      if (dusk) for (let j = 0; j < 4; j++) o(50, 49 + j * 10, 18 - 4 * j, 2, lemon);
      else {
        o(50, 79, 46, 13, sand);
        if (k === "\u{1F3D6}") {
          l(wood, 4, 30, 79, 42, 41);
          a(red, "M9 38Q56 -3 78 57Z");
          a(cream, "M30 44Q49 8 55 50Z");
        } else palm(53, 49, 0.76);
      }
    } else if (k === "\u{1F3DC}") {
      o(50, 71, 47, 21, sand);
      o(47, 80, 43, 14, wood);
      l(fir, 10, 40, 30, 40, 80);
      l(leaf, 8, 21, 39, 21, 55, 40, 55, 40, 63, 58, 63, 58, 48);
    } else {
      o(50, 64, 47, 18, leaf);
      tree(19, 59, 0.38);
      tree(82, 65, 0.43);
      f(ink, 45, 49, 55, 49, 92, 92, 8, 92);
      l(cream, 3, 50, 57, 50, 63);
      l(cream, 5, 50, 73, 50, 86);
    }
    return true;
  }
  if (has("\u{1F333}\u{1F332}\u{1F334}\u{1FAB5}\u{1FAA8}\u{1F5FF}\u{1FAB8}")) {
    shade();
    if (k === "\u{1F333}") tree(50, 91, 1);
    else if (k === "\u{1F334}") palm(53, 50, 1);
    else if (k === "\u{1F332}") {
      r(45, 62, 10, 29, brown);
      for (let j = 2; j >= 0; j--) f([mint, leaf, fir][j], 50, 5 + j * 16, 24 - j * 8, 42 + j * 17, 76 + j * 8, 42 + j * 17);
    } else if (k === "\u{1FAB5}") {
      at(50, 50, 0.94, -0.5, () => {
        o(-34, 0, 13, 28, wood);
        r(-34, -28, 68, 56, wood);
        for (let y of [-19, -12, 14, 21]) l(brown, 3, -26, y, 28 - Math.abs(y % 8) * 3, y);
        o(33, 0, 15, 28, brown);
        o(33, 0, 12, 24, sand);
        o(33, 0, 8, 18, wood);
        o(33, 0, 5, 12, sand);
      });
    } else if (k === "\u{1F5FF}") {
      f("#7d7d76", 24, 5, 76, 13, 70, 93, 26, 90, 12, 68);
      f("#b0aa97", 24, 5, 76, 13, 74, 37, 19, 31);
      l(ink, 6, 30, 39, 67, 42);
      f("#b0aa97", 43, 31, 55, 32, 63, 63, 42, 60);
      l(ink, 4, 38, 72, 61, 72);
    } else if (k === "\u{1FAA8}") {
      f("#7d8483", 6, 67, 24, 26, 62, 14, 86, 35, 96, 78, 34, 87);
      f("#b8b9a9", 24, 26, 62, 14, 86, 35, 49, 46, 6, 67);
      f("#9b9892", 49, 46, 6, 67, 34, 87);
      l(cream, 3, 25, 36, 43, 28);
    } else {
      for (let i of [-1, 0, 1]) at(50, 88, 0.9, i * 0.56, () => {
        l(red, 9, 0, 0, -5, -47, 2, -72);
        l(orange, 6, -4, -39, 14, -56, 13, -69);
        l(rose, 7, -2, -28, -19, -47, -18, -60);
      });
    }
    return true;
  }
  function sprig(x, y, d, ang, c) {
    at(x, y, d, ang, () => {
      a(c, "M0 0Q-25 -18 0 -44Q24 -14 0 0");
      s("#fbf4ab88", 2, "M0 -2L-2 -19");
    });
  }
  function blossom(x, y, d, c, h = sun) {
    at(x, y, d, 0, () => {
      around(0, 0, 8, () => o(0, -20, 9, 14, c));
      dot(0, 0, 13, h);
      dot(-3, -3, 4, "#fff9");
    });
  }
  function straw(x, y, d, c) {
    at(x, y, d, 0.24, () => {
      l(c, 5, 0, 0, 0, 52);
      l(c, 6, 0, 0, 18, -5);
    });
  }
  if (has("\u{1F331}\u{1F33F}\u{1FAB4}\u{1F33E}\u{1F340}\u{1F337}\u{1F33C}\u{1F33B}\u{1F338}\u{1F33A}\u{1F940}\u{1F490}\u{1F339}\u{1F342}\u{1F343}\u{1F341}\u{1FAB6}")) {
    if (has("\u{1F342}\u{1F343}")) {
      for (let i = 0; i < 2; i++) sprig(42 + 10 * i, 69 + 18 * i, 1.31, (i ? 1 : -1) * (0.5 + 0.12 * wave), k === "\u{1F342}" ? i ? orange : rust : i ? leaf : mint);
    } else if (k === "\u{1F341}") {
      f(red, 49, 7, 62, 30, 73, 17, 69, 42, 94, 33, 88, 51, 96, 60, 66, 72, 74, 83, 51, 76, 27, 84, 34, 72, 4, 60, 14, 49, 7, 30, 32, 42, 26, 17, 39, 28);
      l(brown, 4, 46, 94, 51, 69, 49, 35);
    } else if (k === "\u{1FAB6}") {
      a(lake, "M19 76Q28 17 89 5L83 24L68 34L78 31L63 53L42 61L55 62Q43 81 19 76");
      s(navy, 4, "M9 93Q29 59 73 23");
    } else if (k === "\u{1F33E}") {
      for (let i of [-1, 0, 1]) at(50, 89, 0.9, i * 0.44 + wave * 0.04, () => {
        l(leaf, 4, 0, 0, 0, -73);
        for (let y of [-74, -62, -50, -38]) for (let w of [-1, 1]) at(7 * w, y, 1, w * 0.6, () => o(0, 0, 5, 10, w === 1 ? orange : sun));
        o(0, -84, 5, 9, sun);
        sprig(0, -5, 0.66, i * 0.93, leaf);
      });
    } else if (k === "\u{1F340}") {
      s(fir, 6, "M49 33Q48 68 33 94");
      around(51, 43, 4, () => a(leaf, "M0 -1Q-33 -22 -17 -35Q-6 -40 0 -31Q9 -42 17 -35Q33 -22 0 -1"));
      dot(51, 43, 5, lemon);
    } else if (k === "\u{1F338}") {
      around(50, 50, 5, () => a(pink, "M0 0Q-34 -32 -8 -42L0 -33L8 -42Q35 -33 0 0"));
      around(50, 50, 5, () => {
        l(rose, 3, 0, 0, 0, -16);
        dot(0, -16, 4, cream);
      });
      dot(50, 50, 8, sun);
    } else if (has("\u{1F331}\u{1F33F}\u{1FAB4}")) {
      let seed = k === "\u{1F331}", pot = k === "\u{1FAB4}", y = seed ? 54 : pot ? 49 : 69;
      if (seed) o(50, 88, 37, 7, brown);
      l(fir, 6, 49, 87, 51, y, 50, y - 16);
      for (let i of [-1, 1]) {
        sprig(50, y, seed ? 1.15 : 0.83, i * 0.94, i === -1 ? mint : leaf);
        if (!seed) sprig(50, y + 20, 0.91, i * 1.15, i === 1 ? mint : fir);
      }
      if (!seed) sprig(50, y - 10, pot ? 0.8 : 1.14, 0.12 * wave, leaf);
      if (pot) {
        f(wood, 21, 60, 79, 60, 70, 93, 30, 93);
        r(16, 57, 68, 12, orange, 4);
        o(50, 79, 5, 5, cream);
      }
    } else if (k === "\u{1F490}") {
      for (let i of [-1, 0, 1]) {
        l(fir, 4, 50 - i * 10, 90, 50 + i * 26, 30);
        blossom(50 + i * 26, i ? 42 : 24, 0.62, [sun, rose, pink][i + 1], cream);
      }
      f(red, 49, 73, 27, 62, 28, 84, 71, 62, 72, 84);
    } else {
      const sad = k === "\u{1F940}";
      s(fir, 6, sad ? "M36 91Q25 2 63 24" : "M43 92Q44 55 53 22");
      sprig(44, 86, 0.83, 1.07, leaf);
      sprig(44, 79, 0.84, -1, mint);
      if (k === "\u{1F337}") a(rose, "M26 11Q31 10 41 21Q47 6 54 6Q58 8 65 22Q76 10 81 12C87 73 20 73 26 11");
      else if (has("\u{1F339}\u{1F940}")) {
        blossom(sad ? 68 : 51, 36, 0.69, rose, rust);
        s(pink, 4, sad ? "M55 43Q73 53 80 44" : "M38 28Q50 19 64 28");
      } else blossom(51, 34, 0.92, k === "\u{1F33B}" ? sun : k === "\u{1F33A}" ? rose : lemon, k === "\u{1F33B}" ? brown : orange);
    }
    return true;
  }
  function berry2(x, y, d) {
    at(x, y, d, 0, () => {
      a(red, "M0 32C-13 32 -45 -24 -1 -22C42 -26 14 32 0 32");
      f(fir, -20, -24, -3, -21, 3, -32, 9, -24, 22, -19, 8, -15, -1, -10, -9, -16);
      for (let [x2, y2] of [[-10, -6], [11, -6], [0, 2], [-6, 9], [6, 10]]) o(x2, y2, 2, 3, lemon);
    });
  }
  function steam(x, y) {
    for (let j of [-1, 1]) at(x + j * 10 + wave * 2, y - 3 * beat, 0.8, 0, () => s("#6798a799", 5, "M1 0C-10 -12 7 -11 0 -25"));
  }
  function plate() {
    o(50, 59, 48, 26, aqua);
    o(50, 56, 47, 24, snow);
    o(50, 58, 37, 17, cream);
  }
  function bowl(c, food) {
    a(c, "M8 45H92Q90 88 50 88Q13 88 8 45");
    o(50, 46, 42, 16, snow);
    o(50, 46, 38, 12, food);
    r(28, 84, 44, 7, c, 3);
    s("#fff7", 4, "M18 63Q22 72 31 74");
  }
  if (has("\u{1F37D}\u{1F372}\u{1F963}\u{1F957}\u{1F35A}\u{1F371}\u{1F35D}\u{1F359}\u{1F35B}\u{1F35C}")) {
    if (k === "\u{1F37D}") {
      dot(50, 50, 33, lake);
      dot(50, 50, 29, snow);
      dot(50, 50, 22, cream);
      l(ink, 6, 10, 16, 10, 86);
      for (let x of [4, 16]) l(ink, 3, x, 16, x, 38, 10, 45);
      a(ink, "M89 84V57H83Q83 13 95 13V84Z");
    } else if (k === "\u{1F359}") {
      a(ink, "M7 66Q32 9 49 8Q65 5 93 64Q104 89 73 89H29Q1 88 7 66");
      a(snow, "M11 66Q34 12 49 12Q68 14 89 65Q97 84 72 84H29Q4 83 11 66");
      r(33, 49, 34, 38, ink, 3);
      for (let x of [25, 53, 44, 66]) o(x, x % 3 * 5 + 32, 2, 3, sand);
    } else if (k === "\u{1F371}") {
      r(4, 16, 92, 72, rust, 10);
      r(7, 19, 86, 65, coal, 9);
      r(10, 23, 38, 56, snow, 7);
      dot(28, 50, 8, red);
      r(52, 23, 37, 7, orange, 3);
      for (let i = 0; i < 3; i++) {
        r(52 + 13 * i, 35, 10, 16, sun, 3);
        dot(61 + 9 * i, 67, 10, leaf);
      }
      o(65, 65, 10, 9, red);
      dot(80, 62, 8, brown);
    } else if (k === "\u{1F35D}" || k === "\u{1F35B}") {
      plate();
      o(50, 49, 36, 20, sand);
      if (k === "\u{1F35B}") {
        o(36, 47, 20, 22, snow);
        o(63, 46, 22, 18, brown);
        r(54, 35, 10, 9, orange, 3);
      } else {
        for (let j = 0; j < 5; j++) at(51, 44 + j * 4, 1, 0.03 * j, () => s(j % 2 ? orange : sun, 4, "M-31 0Q-10 -12 6 1Q20 11 31 -3"));
        o(50, 38, 24, 12, red);
        sprig(51, 35, 0.5, 0.91, leaf);
      }
    } else if (k === "\u{1F957}") {
      bowl(aqua, leaf);
      for (let j = -2; j <= 2; j++) sprig(50, 49, 0.72, j * 0.67, j % 2 ? leaf : mint);
      for (let x of [25, 42, 69]) dot(x, 42 + x % 7, 8, red);
    } else if (k === "\u{1F35A}") {
      bowl(sea, cream);
      for (let i = -2; i < 3; i++) dot(50 + 11 * i, 33 + Math.abs(i) * 5, 15, snow);
      for (let i = 0; i < 14; i++) o(24 + i * 4, 37 + i * 7 % 13, 1.5, 3, sand);
    } else {
      if (k === "\u{1F372}") for (let x of [12, 88]) {
        dot(x, 54, 12, brown);
        dot(x, 54, 6, cream);
      }
      bowl(k === "\u{1F372}" ? red : lake, k === "\u{1F372}" ? orange : sand);
      steam(46, 29);
      for (let x of [24, 40, 54, 75]) o(x, 45 + x % 4, 6, 5, x === 24 ? leaf : x === 40 ? mint : x === 75 ? red : cream);
      if (k === "\u{1F963}") {
        l(ink, 5, 58, 51, 89, 15);
        o(58, 50, 8, 6, navy);
      }
      if (k === "\u{1F35C}") {
        for (let y of [1, 7]) l(wood, 3, 42, y + 37, 90, y + 7);
        dot(30, 43, 9, snow);
        dot(30, 43, 5, sun);
      }
    }
    return true;
  }
  if (has("\u{1F375}\u2615\u{1F95B}\u{1F964}\u{1F9C3}\u{1F943}\u{1F377}\u{1FAD7}\u{1F37A}\u{1F37E}\u{1F379}")) {
    shade();
    if (has("\u{1F375}\u2615")) {
      if (k === "\u2615") {
        o(78, 61, 18, 16, brown);
        o(78, 61, 11, 9, cream);
      }
      at(45, 5, 0.92, 0, () => {
        g.translate(-50, 0);
        bowl(k === "\u2615" ? wood : lake, k === "\u2615" ? brown : leaf);
        steam(48, 28);
      });
    } else if (k === "\u{1F377}") {
      o(50, 90, 20, 5, lake);
      l(lake, 6, 50, 60, 50, 89);
      a(aqua, "M25 9H75C99 89 5 89 25 9");
      a(rose, "M25 31H75C80 72 18 72 25 31");
      s("#fff9", 4, "M32 18Q28 32 31 41");
    } else if (k === "\u{1F9C3}") {
      r(22, 24, 56, 67, orange, 5);
      r(22, 24, 56, 14, sun, 4);
      straw(57, 10, 0.52, ink);
      dot(48, 64, 17, lemon);
      sprig(50, 55, 0.32, 0.78, leaf);
    } else if (k === "\u{1F37E}") {
      r(42, 8, 16, 36, fir);
      r(29, 33, 42, 60, fir, 13);
      r(29, 49, 42, 28, lemon, 3);
      r(40, 5, 20, 9, sun, 3);
    } else if (k === "\u{1FAD7}") {
      a(lake, "M41 42Q20 43 19 84Q10 45 25 31Z");
      dot(15, 90, 5, sea);
      f(aqua, 31, 23, 64, 8, 91, 55, 64, 78, 22, 42);
      f(lake, 23, 35, 59, 19, 82, 54, 62, 69);
    } else {
      let short = k === "\u{1F943}", juice = has("\u{1F964}\u{1F379}"), y = short ? 30 : juice ? 23 : 11;
      if (k === "\u{1F37A}") {
        o(79, 57, 17, 22, sun);
        o(79, 57, 10, 13, cream);
      }
      f(lake, 16, y, 83, y, 73, 89, 26, 89);
      f(juice ? rose : k === "\u{1F37A}" ? sun : short ? wood : snow, 22, y + 10, 77, y + 10, 69, 85, 31, 85);
      if (juice) {
        straw(54, 8, 0.66, navy);
        r(12, 27, 76, 9, lemon, 4);
        dot(50, 57, 10, cream);
      } else if (short) r(33, 40, 20, 21, "#fff6", 4);
      else if (k === "\u{1F37A}") for (let j = 0; j < 4; j++) dot(26 + j * 15, 20, 11, cream);
      l("#fff9", 5, 28, y + 14, 34, 74);
    }
    return true;
  }
  if (has("\u{1F370}\u{1F382}\u{1F9C1}\u{1F95E}\u{1F36E}\u{1F967}\u{1F368}\u{1F366}\u{1F369}\u{1F36A}\u{1F36D}\u{1F36C}\u{1F36B}\u{1F37F}\u{1F36F}")) {
    shade();
    if (k === "\u{1F370}" || k === "\u{1F382}") {
      let cake = k === "\u{1F382}";
      r(10, 45, 80, 42, wood, 6);
      r(10, 51, 80, 26, sand);
      r(10, 64, 80, 7, cream);
      if (cake) {
        o(50, 84, 40, 6, wood);
        o(50, 45, 40, 13, snow);
        for (let x of [29, 50, 71]) {
          r(x - 3, 23, 6, 22, rose);
          o(x + wave, 16, 4, 8 + beat, sun);
        }
      } else {
        f(cream, 10, 45, 61, 18, 90, 45);
        if (!sceneHas(/(?:cherry|cream|strawberry) on (?:top of )?(?:my|the|her|his|a) cake/)) berry2(48, 28, 0.59);
      }
      for (let i = 0; i < 6; i++) o(17 + i * 13, 48, 7, i % 2 ? 5 : 11, snow);
    } else if (k === "\u{1F9C1}") {
      f(rose, 18, 50, 82, 50, 72, 90, 29, 90);
      for (let i = -2; i <= 2; i++) l(pink, 3, 50 + i * 12, 55, 50 + i * 8, 83);
      for (let i = 0; i < 3; i++) o(50, 49 - i * 12, 37 - i * 8, 13, [pink, snow, pink][i]);
      dot(50, 12, 9, red);
    } else if (k === "\u{1F95E}") {
      for (let y of [75, 61, 47]) {
        o(50, y, 41, 15, brown);
        o(50, y - 6, 41, 14, sand);
      }
      o(50, 38, 33, 10, orange);
      r(33, 32, 10, 32, orange, 5);
      r(58, 38, 7, 20, orange, 4);
      r(37, 26, 26, 13, lemon, 4);
    } else if (k === "\u{1F36E}") {
      plate();
      f(sun, 27, 24, 73, 24, 84, 59, 16, 59);
      o(50, 59, 34, 11, sun);
      o(50, 25, 24, 9, brown);
      r(27, 25, 8, 14, brown, 4);
    } else if (k === "\u{1F366}" || k === "\u{1F368}") {
      if (k === "\u{1F366}") {
        f(wood, 23, 44, 77, 44, 50, 94);
        for (let i = 0; i < 3; i++) l(sand, 3, 33 + i * 5, 55 + i * 9, 64 - i * 5, 61 + i * 8);
        dot(49, 33, 25, pink);
        dot(34, 44, 10, pink);
        dot(64, 44, 10, pink);
        s(snow, 5, "M32 32Q35 18 47 18");
      } else {
        bowl(lake, cream);
        for (let i = 0; i < 3; i++) dot(29 + i * 21, i === 1 ? 25 : 37, 17, [pink, brown, mint][i]);
      }
    } else if (k === "\u{1F36A}" || k === "\u{1F369}") {
      dot(50, 53, 41, brown);
      dot(50, 47, 40, k === "\u{1F369}" ? pink : sand);
      for (let i = 0; i < 12; i++) at(50, 47, 1, i * 2.4, () => dot(0, 17 + i % 4 * 4, 4, k === "\u{1F369}" ? cream : brown));
      if (k === "\u{1F369}") dot(50, 48, 15, cream);
      else dot(46, 45, 5, brown);
    } else if (k === "\u{1F36D}") {
      l(brown, 7, 19, 91, 51, 46);
      dot(58, 37, 32, rose);
      s(cream, 6, "M53 37C56 24 73 32 67 45S36 51 39 34S77 3 83 35");
    } else if (k === "\u{1F36C}") {
      f(pink, 4, 23, 50, 52, 96, 20, 96, 76, 50, 52, 4, 79);
      dot(50, 51, 26, rose);
      s(cream, 8, "M26 56Q51 51 52 26M49 76Q60 55 75 50");
    } else if (k === "\u{1F36B}") {
      at(50, 50, 1, 0.37, () => {
        r(-25, -43, 50, 86, brown, 3);
        for (let i of [-22, 2]) for (let j of [-40, -18]) r(i, j, 20, 18, wood, 3);
        r(-26, 4, 52, 41, red);
        r(-27, -6, 54, 12, cream);
        dot(0, 23, 11, sun);
      });
    } else if (k === "\u{1F37F}") {
      for (let i = 0; i < 12; i++) dot(18 + i * 6, 20 + i % 3 * 6, 10, i % 2 ? lemon : sun);
      f(red, 13, 34, 87, 34, 75, 91, 25, 91);
      for (let i of [-1, 0, 1]) l(cream, 8, 50 + i * 19, 38, 50 + i * 13, 87);
    } else if (k === "\u{1F36F}") {
      r(17, 24, 66, 66, orange, 16);
      o(50, 53, 24, 19, lemon);
      r(23, 12, 54, 15, brown, 5);
      r(38, 26, 14, 22, sun, 6);
    } else {
      o(50, 59, 45, 21, wood);
      o(50, 47, 45, 21, sand);
      o(50, 47, 36, 15, rose);
      for (let i = -1; i <= 1; i++) {
        l(sand, 6, 28 + i * 11, 36, 64 + i * 11, 58);
        l(sand, 6, 36 + i * 11, 58, 72 + i * 11, 36);
      }
    }
    return true;
  }
  if (has("\u{1F34E}\u{1F34F}\u{1F350}\u{1F345}\u{1F351}\u{1F34A}\u{1F353}\u{1F34B}\u{1F34C}\u{1F352}\u{1F348}\u{1F349}\u{1F347}\u{1F34D}")) {
    shade();
    if (k === "\u{1F353}") berry2(50, 47, 1.41);
    else if (k === "\u{1F34B}") {
      a(sun, "M6 80Q10 71 11 59C11 30 34 14 69 17L86 10L87 25C98 56 62 89 31 82L11 88Z");
      s(lemon, 6, "M24 54Q29 37 45 31");
    } else if (k === "\u{1F34C}") {
      a(orange, "M12 23Q20 85 81 25L88 25Q80 87 30 82Q2 76 12 23");
      a(sun, "M13 55Q32 93 68 15L77 20Q79 88 31 88Q9 87 9 62");
      l(brown, 7, 72, 18, 72, 10);
      s(lemon, 5, "M29 79Q53 75 63 51");
    } else if (k === "\u{1F352}") {
      s(fir, 5, "M26 65Q55 46 58 13L72 64");
      sprig(58, 15, 0.75, 2.2, leaf);
      for (let x of [28, 70]) {
        dot(x, 67, 20, red);
        dot(x - 7, 61, 6, pink);
      }
    } else if (k === "\u{1F347}") {
      sprig(45, 22, 0.89, 1.51, leaf);
      l(fir, 5, 45, 30, 52, 9);
      for (let j of [3, 2, 1, 0]) for (let i = 0; i <= j; i++) {
        let x = 50 + (i - j / 2) * 18, y = 82 - j * 16;
        dot(x, y, 12, i % 2 ? plum : "#76418c");
        dot(x - 3, y - 3, 3, pink);
      }
    } else if (k === "\u{1F34D}") {
      for (let i of [-1, 0, 1]) sprig(50, 37, 0.76, i * 0.72, leaf);
      o(50, 59, 30, 34, sun);
      for (let j of [-1, 1]) {
        l(orange, 4, 26, 60 + 7 * j, 65, 50 - 12 * j);
        l(orange, 4, 33, 74 + 9 * j, 73, 64 - 9 * j);
      }
    } else if (k === "\u{1F349}") {
      a(fir, "M6 31H94Q92 86 50 86Q8 86 6 31");
      a(red, "M11 31H89Q84 77 50 77Q13 77 11 31");
      for (let i of [-1, 0, 1]) o(50 + i * 18, i ? 46 : 59, 3, 5, ink);
    } else {
      if (k === "\u{1F351}") {
        a(pink, "M49 92C-24 54 23 8 51 30C78 5 130 55 49 92");
        s(rose, 4, "M52 31Q63 55 49 81");
      } else if (k === "\u{1F350}") a(mint, "M41 29Q50 5 62 28C67 48 85 49 82 70Q76 94 47 89Q17 89 18 63Q21 50 31 46Z");
      else if (k === "\u{1F345}") {
        o(50, 56, 40, 34, red);
        f(fir, 18, 19, 42, 25, 52, 11, 55, 25, 80, 17, 61, 32, 71, 44, 49, 36, 29, 45, 39, 31);
      } else if (k === "\u{1F348}" || k === "\u{1F34A}") {
        dot(50, 54, 37, k === "\u{1F348}" ? mint : orange);
        if (k === "\u{1F348}") {
          for (let i of [-1, 1]) {
            l(leaf, 3, 24, 54 + i * 19, 60, 54 - i * 27);
            l(leaf, 3, 40, 54 + i * 29, 76, 54 - i * 16);
          }
        }
      } else a(k === "\u{1F34E}" ? red : leaf, "M49 29C7 1 -8 76 36 88L51 86Q69 95 80 78C106 39 78 10 49 29");
      if (k !== "\u{1F345}") {
        l(brown, 5, 51, 29, 48, 9);
        sprig(50, 21, 0.66, 1.25, fir);
      }
      s("#fff7", 5, "M24 55Q25 47 31 43");
    }
    return true;
  }
  if (has("\u{1F955}\u{1F33D}\u{1F336}\u{1F954}\u{1F966}\u{1F96C}\u{1F9C5}\u{1FADB}\u{1FADA}\u{1F344}\u{1F330}\u{1FAD8}\u{1F95C}\u{1F9C4}")) {
    shade();
    if (k === "\u{1F955}") {
      at(50, 50, 1, 0.78, () => {
        for (let i of [-1, 0, 1]) sprig(0, -22, 0.74, i * 0.66, leaf);
        a(orange, "M-22 -20Q-23 -36 0 -33Q22 -33 21 -20Q17 9 2 53Q-4 60 -22 -20");
        for (let y of [-12, 4, 18]) l("#cb5123", 3, -14 + y * 0.22, y, -6 + y * 0.22, y);
      });
    } else if (k === "\u{1F33D}") {
      at(50, 50, 1, 0.4, () => {
        o(0, -5, 24, 41, orange);
        for (let j = -2; j <= 2; j++) for (let i = -1; i <= 1; i++) dot(i * 14, j * 14 - 7, 6.5, sun);
        a(leaf, "M-29 -15Q-12 3 0 28Q4 -2 33 -15Q30 31 0 46Q-36 34 -29 -15");
      });
    } else if (k === "\u{1F336}") {
      a(red, "M60 27C101 5 99 80 8 88Q54 59 60 27");
      s(fir, 7, "M64 27Q59 8 82 10");
      s(pink, 5, "M68 37Q62 52 52 58");
    } else if (k === "\u{1F96C}") {
      for (let i of [-1, 1, -0.48, 0.48, 0]) at(50, 82, 1, i * 0.51, () => {
        o(0, -39, 21, 34, i === 0 ? mint : Math.abs(i) === 1 ? leaf : fir);
        s(cream, 4, "M0 4V-54M-11 -41L0 -31L11 -41");
      });
    } else if (k === "\u{1F966}") {
      l(leaf, 16, 50, 42, 50, 86);
      l(leaf, 11, 21, 42, 50, 68, 80, 42);
      for (let [x, y, z] of [[25, 42, 18], [72, 42, 20], [49, 29, 23]]) {
        dot(x, y, z, fir);
        dot(x - 3, y - 5, z * 0.7, leaf);
      }
    } else if (k === "\u{1F954}") {
      a(sand, "M10 58C16 27 59 -3 84 30Q114 66 47 85Q8 92 10 58");
      for (let [x, y] of [[41, 37], [67, 47], [55, 65], [25, 63]]) dot(x, y, 3, wood);
    } else if (k === "\u{1F344}") {
      r(34, 41, 32, 52, sand, 14);
      a(red, "M7 53C-7 14 67 -20 94 41Q107 62 68 55Q54 50 27 59Q9 62 7 53");
      for (let [x, y] of [[23, 39], [49, 23], [70, 37]]) dot(x, y, 9, snow);
    } else if (k === "\u{1FADB}") {
      a(leaf, "M8 82Q30 19 93 11Q80 56 64 67Q43 81 8 82");
      for (let x of [31, 50, 69]) dot(x, 97 - x, 11, mint);
    } else if (k === "\u{1FADA}") {
      s(sand, 24, "M18 68L45 60L53 41L78 45M43 60L66 76M23 66L22 37M52 56L44 21");
      for (let [x, y] of [[22, 35], [44, 21], [78, 44], [66, 76]]) dot(x, y, 9, lemon);
    } else if (k === "\u{1F95C}") {
      at(50, 50, 1, 0.69, () => {
        a(sand, "M-17 4C-39 -59 33 -66 19 -10Q15 1 22 20C31 57 -34 57 -17 4");
        for (let i = 0; i < 4; i++) {
          let y = i * 16 - 30;
          l(wood, 3, -13, y, 12, y + 7);
        }
      });
    } else if (k === "\u{1FAD8}") {
      for (let i of [-1, 1]) at(50 + 16 * i, 50 + 16 * i, 0.82, i * 0.85, () => {
        a(rust, "M-17 -13Q-20 -37 0 -36C29 -35 37 42 0 38Q-28 35 -16 14Q-4 3 -17 -13");
        s(sand, 5, "M-3 -12Q7 -1 -2 10");
      });
    } else {
      a(k === "\u{1F330}" ? brown : k === "\u{1F9C4}" ? cream : sand, "M49 7C60 32 98 34 84 74Q77 94 45 90C9 91 0 51 31 33Z");
      s(k === "\u{1F330}" ? wood : brown, 4, "M48 17Q15 62 40 86M55 18Q76 60 59 86");
      if (k === "\u{1F330}") o(49, 81, 29, 11, sand);
    }
    return true;
  }
  if (has("\u{1F9C8}\u{1F96B}\u{1F9C2}\u{1F9C0}\u{1F355}\u{1F35E}\u{1F96A}\u{1F950}\u{1F354}\u{1F953}\u{1F32D}\u{1F35F}\u{1F9CA}\u{1F95A}\u{1F373}\u{1F357}\u{1F356}\u{1F969}\u{1F363}\u{1F364}\u{1F9B4}")) {
    shade();
    if (k === "\u{1F96B}" || k === "\u{1F9C2}") {
      let salt = k === "\u{1F9C2}", x = salt ? 26 : 18, w = 100 - 2 * x;
      r(x, 16, w, 72, salt ? aqua : red, 8);
      r(x + 2, 37, w - 4, 32, salt ? snow : lemon, 3);
      if (!salt) {
        dot(50, 52, 12, red);
        l(leaf, 4, 46, 43, 57, 42);
      }
      o(50, 17, w / 2, 8, navy);
      o(50, 15, w / 2, 7, lake);
      for (let i of [-1, 0, 1]) dot(50 + 10 * i, 14, 2, ink);
    } else if (k === "\u{1F9C8}" || k === "\u{1F9CA}" || k === "\u{1F9C0}") {
      let ice = k === "\u{1F9CA}", h = ice ? 86 : k === "\u{1F9C0}" ? 79 : 69;
      f(ice ? lake : sun, 10, 33, 63, 8, 90, 28, 90, h - 18, 34, h, 10, h - 18);
      f(ice ? aqua : lemon, 10, 33, 63, 8, 90, 28, 34, 51);
      f(ice ? sea : orange, 10, 33, 34, 51, 34, h, 10, h - 18);
      if (k === "\u{1F9C0}") {
        for (let x of [47, 62, 80]) dot(x, 76 - x * 0.34, 6, wood);
        o(50, 26, 8, 5, sun);
      }
      if (ice) star(68, 53, 1.4, snow);
    } else if (k === "\u{1F355}") {
      f(sun, 15, 21, 86, 21, 45, 92);
      s(wood, 14, "M12 23Q48 4 87 23");
      for (let [x, y] of [[35, 35], [62, 37], [47, 58]]) dot(x, y, 9, red);
    } else if (k === "\u{1F35E}" || k === "\u{1F96A}" || k === "\u{1F354}" || k === "\u{1F32D}") {
      if (k === "\u{1F35E}") {
        a(wood, "M17 46C-12 -2 112 -3 83 46V86H17Z");
        a(lemon, "M23 44C-4 6 103 6 77 44V80H23Z");
        o(42, 46, 5, 6, sand);
        dot(57, 60, 4, sand);
      } else if (k === "\u{1F32D}") {
        at(50, 50, 1, -0.5, () => {
          r(-43, -23, 86, 50, sand, 18);
          r(-48, -10, 96, 20, rust, 10);
          s(sun, 5, "M-33 5Q-24 -9 -16 3T1 3T18 3T31 3");
        });
      } else {
        r(9, 63, 82, 23, sand, 10);
        r(8, 53, 84, 14, brown, 6);
        f(sun, 15, 50, 84, 50, 62, 66, 26, 55);
        r(7, 44, 86, 10, red, 4);
        s(leaf, 9, "M10 40Q19 35 27 40T44 40T62 40T88 40");
        if (k === "\u{1F354}") {
          a(sand, "M7 36C10 1 85 0 93 36Z");
          for (let x of [33, 48, 67]) o(x, 24 - x % 8, 4, 2, cream);
        } else r(9, 18, 82, 21, sand, 5);
      }
    } else if (k === "\u{1F950}") {
      s(wood, 26, "M18 75C-7 13 106 4 82 75");
      for (let i = -2; i <= 2; i++) at(50, 65, 1, i * 0.5, () => r(-8, -44, 16, 26, sand, 6));
    } else if (k === "\u{1F35F}") {
      for (let i = 0; i < 6; i++) r(18 + i * 11, 8 + i % 3 * 6, 9, 60, sun, 3);
      f(red, 12, 43, 88, 43, 78, 91, 22, 91);
      dot(50, 65, 13, lemon);
    } else if (k === "\u{1F95A}") a(sand, "M50 8C21 7 -6 89 50 91C104 92 81 7 50 8");
    else if (k === "\u{1F373}") {
      l(ink, 11, 54, 46, 91, 12);
      dot(40, 59, 36, ink);
      dot(40, 59, 29, snow);
      dot(44, 56, 15, sun);
      dot(48, 51, 5, lemon);
    } else if (k === "\u{1F969}") {
      a(rose, "M9 65C13 29 61 0 85 27C111 69 51 85 30 83Q8 81 9 65");
      dot(66, 40, 12, cream);
      dot(66, 40, 6, rust);
      s(pink, 4, "M21 68L52 36M35 74L55 55");
    } else if (k === "\u{1F953}") {
      for (let y of [23, 49]) at(5, y, 1, 0, () => {
        s(rust, 20, "M8 0Q36 25 59 11L81 18");
        s(cream, 5, "M8 2Q36 29 59 13L81 20");
      });
    } else if (k === "\u{1F363}" || k === "\u{1F364}") {
      r(17, 37, 66, 38, cream, 15);
      o(50, 42, 43, 15, orange);
      for (let i of [25, 42, 59, 76]) l(cream, 3, i, 31, i + 7, 49);
      if (k === "\u{1F364}") f(red, 20, 46, 4, 67, 2, 36);
    } else {
      const bone = k === "\u{1F9B4}", c = bone ? wood : sand;
      l(c, 15, 20, 76, 79, 21);
      for (let i of [-1, 1]) {
        dot(18 + i * 7, 76 + i * 7, 11, c);
        if (bone || k === "\u{1F356}") dot(77 + i * 7, 21 + i * 7, 11, c);
      }
      if (!bone) at(k === "\u{1F356}" ? 50 : 62, k === "\u{1F356}" ? 49 : 38, 1, 0.81, () => {
        o(0, 0, 25, 34, wood);
        o(-5, -4, 20, 27, orange);
        o(-14, -9, 4, 10, sand);
      });
    }
    return true;
  }
  const gray = "#7c8995", silver = "#bbc7cd", ivory = "#ffeac1";
  function eye(x, y, d = 3.6) {
    o(x, y, d, d * 1.16, coal);
    dot(x - d * 0.28, y - d * 0.42, d * 0.29, snow);
  }
  if (k === "\u{1F43E}") {
    for (let i of [-1, 1]) at(50 + 20 * i, 50 - 21 * i, 0.82, 0.4 * i, () => {
      o(0, 8, 17, 12, brown);
      for (let i2 = 0; i2 < 4; i2++) o(i2 * 13 - 19.5, i2 % 3 === 0 ? -8 : -18, 5, 8, brown);
    });
    return true;
  }
  if (has("\u{1F426}\u{1F424}\u{1F54A}\u{1F414}\u{1F423}\u{1F985}\u{1F986}\u{1FABF}\u{1F9A2}\u{1F413}\u{1F99C}\u{1F989}\u{1F427}\u{1F9A9}\u{1F99A}\u{1F983}\u{1FABD}")) {
    const bluebird = k === "\u{1F426}", hen = has("\u{1F414}\u{1F413}"), chick = has("\u{1F423}\u{1F424}"), duck = k === "\u{1F986}", eagle = k === "\u{1F985}", owl = k === "\u{1F989}";
    const long = has("\u{1FABF}\u{1F9A2}\u{1F9A9}"), fly = has("\u{1F54A}\u{1F426}\u{1F985}\u{1F99C}\u{1FABD}"), parrot = k === "\u{1F99C}";
    const raven = bluebird && (p.raw?.includes("\u2B1B") || sceneHas(/\b(crow|raven|blackbird)s?\b/));
    let c = raven ? ink : bluebird ? lake : chick ? sun : eagle || duck || owl ? brown : parrot ? leaf : k === "\u{1F9A9}" ? pink : k === "\u{1F427}" ? navy : ivory;
    if (has("\u{1F989}\u{1F427}")) {
      shade();
      for (let i of [-1, 1]) {
        o(50 + 14 * i, 88, 11, 5, orange);
        o(50 + 28 * i, 58, 11, 23, c);
      }
      o(50, 52, 30, 40, c);
      o(50, 62, 22, 26, cream);
      if (owl) f(brown, 16, 9, 48, 19, 84, 9, 73, 39, 27, 39);
      for (let x of [37, 63]) {
        dot(x, 39, 13, cream);
        eye(x, 39, owl ? 8 : 4);
      }
      f(orange, 43, 49, 57, 49, 50, 59);
      return true;
    }
    if (fly) g.translate(0, wave * 2);
    else if (!long && !duck) {
      for (let x of [40, 56]) l(orange, 4, x, 72, x, 86, x + 9, 86);
      shade();
    }
    if (has("\u{1F99A}\u{1F983}")) {
      for (let i = -3; i < 3; i++) at(34, 54, 1, i * 0.45, () => {
        o(0, -24, 13, 23, k === "\u{1F983}" ? brown : lake);
        dot(0, -34, 6, sun);
        dot(0, -34, 4, navy);
      });
    }
    if (long) {
      o(40, 65, 31, 19, c);
      s(c, 13, "M59 67C89 69 41 18 71 20");
      dot(72, 21, 12, c);
      f(orange, 80, 19, 96, 26, 79, 29);
      eye(75, 20, 2.8);
      o(34, 61, 20, 10, snow);
      waves(50, 81, 0.94, lake);
      return true;
    }
    if (hen) {
      for (let j = 0; j < 3; j++) o(55 + 9 * j, j === 1 ? 15 : 19, 6, 10, red);
      o(73, 53, 7, 10, red);
    }
    if (!chick) f(c, 24, 49, 6, 36, 10, 51, 4, 58, 32, 72);
    o(46, 57, 31, 23, c);
    o(53, 64, 21, 14, chick ? lemon : cream);
    dot(65, 39, 21, eagle ? snow : duck ? fir : c);
    if (eagle) a(sun, "M77 39Q98 33 97 55Q90 47 75 49");
    else f(orange, 80, 37, 98, 45, 79, 50);
    eye(70, 34, 4.2);
    if (chick || bluebird && !raven) o(66, 47, 5, 3, pink);
    if (k === "\u{1F423}") {
      a(sand, "M15 55L27 62L38 56L49 67L61 56L72 64L83 55Q84 93 49 93Q14 93 15 55");
    } else {
      at(47, 56, 1, fly ? 0.45 + 0.54 * Math.sin(tau * t * 2) : -0.03, () => {
        a(
          raven ? coal : bluebird ? sea : chick ? orange : duck ? leaf : eagle ? coal : parrot ? red : k === "\u{1F54A}" ? aqua : sand,
          "M0 -4Q-11 -19 -42 -19L-35 -9L-44 -11Q-31 15 -8 10Q4 7 0 -4"
        );
        s("#fff7", 3, "M-29 -5Q-19 1 -9 3");
      });
    }
    return true;
  }
  if (has("\u{1F41F}\u{1F420}\u{1F40B}\u{1F988}\u{1F42C}\u{1F421}\u{1F9AD}")) {
    const whale = k === "\u{1F40B}", shark = k === "\u{1F988}", dolphin = k === "\u{1F42C}", puffer = k === "\u{1F421}", tropical = k === "\u{1F420}";
    const c = tropical ? orange : shark || dolphin ? gray : puffer ? sun : sea;
    g.translate(0, wave * 3);
    if (k === "\u{1F9AD}") {
      a(silver, "M4 54L23 63Q43 70 51 43Q88 22 91 53Q86 86 47 81L14 80L3 91Z");
      dot(72, 37, 21, silver);
      eye(80, 32);
      o(82, 46, 11, 8, snow);
      dot(90, 42, 4, ink);
      s(gray, 7, "M69 61L57 77");
      return true;
    }
    if (whale) {
      s(aqua, 5, "M61 30Q60 6 45 13M62 29Q63 5 79 14");
      dot(50, 24, 2, lake);
      a(c, "M17 42Q19 69 42 43C67 17 111 43 89 76Q78 88 47 84Q12 82 17 42");
      f(c, 3, 28, 17, 35, 32, 25, 29, 46, 17, 55);
      s(cream, 4, "M71 68Q77 76 87 68");
      eye(71, 52, 4.5);
    } else {
      at(31, 50, 1, wave * 0.26, () => f(c, 4, -1, -26, -19, -20, 0, -26, 19));
      if (shark || dolphin) {
        a(c, "M16 50Q27 48 43 39L40 19Q52 19 62 36Q77 34 94 49L87 60Q70 68 51 63L31 57Z");
        if (dolphin) r(83, 46, 16, 6, c, 3);
        a(snow, "M44 56Q73 57 90 50Q85 67 44 60");
        if (shark) f(ink, 68, 55, 90, 50, 80, 58, 76, 54, 72, 57);
      } else {
        f(tropical ? red : lake, 38, 25, 45, 12, 68, 30, 63, 69, 43, 86, 36, 63);
        o(58, 50, 34, puffer ? 33 : 24, c);
        if (tropical) {
          s(cream, 9, "M46 29Q57 51 44 70");
          s(cream, 6, "M60 29Q72 46 61 72");
        } else o(63, 60, 25, 8, aqua);
      }
      f(tropical ? red : navy, 56, 50, 33, 54 - wave * 3, 43, 67);
      eye(75, 44);
      o(91, 52, 5, 2, orange);
    }
    return true;
  }
  if (has("\u{1F41A}\u{1F9AA}\u{1F419}\u{1F991}\u{1F980}\u{1FABC}\u{1F990}")) {
    if (has("\u{1F41A}\u{1F9AA}")) {
      for (let i = -2; i <= 2; i++) at(50, 78, 1, i * 0.36, () => {
        o(0, -29, 17, 36, i % 2 ? sand : pink);
        l(cream, 3, 0, -12, 0, -46);
      });
      r(28, 77, 44, 11, wood, 5);
      if (k === "\u{1F9AA}") dot(50, 44, 14, snow);
    } else if (k === "\u{1F980}") {
      for (let i of [1, -1]) at(50, 51, 1, 0, () => {
        g.scale(i, 1);
        for (let y of [0, 9, 18]) l(red, 4, 16, y, 32, 2 + y, 39, 9 + y);
        l(red, 7, 16, -1, 36, -11, 34, -21 + wave * 4);
        a(orange, "M33 -15Q11 -18 20 -39L31 -30L40 -41Q54 -22 33 -15");
      });
      o(50, 51, 27, 20, red);
      for (let x of [39, 61]) {
        dot(x, 34, 6, cream);
        eye(x, 34);
      }
    } else if (k === "\u{1F990}") {
      s(orange, 20, "M34 81C82 86 92 32 62 21Q33 8 20 33");
      eye(26, 23);
      f(red, 6, 86, 32, 71, 50, 83, 26, 94);
    } else {
      let c = k === "\u{1F419}" ? red : k === "\u{1FABC}" ? aqua : pink;
      for (let i = 0; i < 6; i++) at(24 + i * 10, 59, 0.75, 0.34 * wave, () => s(c, 9, "M0 0C24 18 -15 21 0 39"));
      o(50, 41, 33, 30, c);
      for (let x of [40, 60]) eye(x, 37);
      o(50, 53, 7, 5, cream);
    }
    return true;
  }
  if (has("\u{1F98B}\u{1FAB2}\u{1F41D}\u{1F41C}\u{1F577}\u{1F578}\u{1FAB1}\u{1F40C}\u{1F9A0}\u{1FABA}\u{1F41B}\u{1FAB0}\u{1FAB3}\u{1F99F}\u{1F41E}\u{1F982}\u{1F997}")) {
    if (k === "\u{1F578}") {
      around(50, 50, 8, () => {
        l(navy, 2, 0, 0, 0, 46);
        for (let y of [14, 28, 40]) s(sea, 2, "M0 " + y + "Q" + [y * 0.3, y * 0.72, y * 0.707, y * 0.707].join(" "));
      });
    } else if (k === "\u{1FABA}") {
      for (let i of [1, -1, 0]) o(50 + 21 * i, i ? 44 : 38, 13, 21, aqua);
      a(wood, "M5 50Q49 66 95 50Q91 89 49 89Q10 89 5 50");
      for (let j = 0; j < 3; j++) at(50, 55 + j * 6, 1, 0.045 * j, () => s(brown, 3, "M-37 0Q3 26 37 1"));
    } else if (k === "\u{1F9A0}") {
      at(50, 50, 1, 0.45 * t, () => around(0, 0, 10, () => {
        l(fir, 6, 0, 20, 0, 41);
        dot(0, 41, 5, leaf);
      }));
      dot(50, 50, 33, leaf);
      for (let i = 0; i < 7; i++) dot(35 + i * 17 % 29, 32 + i * 13 % 37, 6, i % 2 ? mint : fir);
    } else if (k === "\u{1F40C}") {
      s(leaf, 14, "M12 79H71Q83 79 79 60L78 47");
      for (let x of [70, 89]) {
        l(leaf, 4, 78, 57, x, 33);
        eye(x, 32, 4);
      }
      dot(38, 51, 27, wood);
      s(sand, 6, "M33 51C43 40 53 60 37 64S14 36 37 33Q57 30 60 49");
    } else if (k === "\u{1FAB1}" || k === "\u{1F41B}") {
      for (let i = 0; i < 8; i++) dot(12 + i * 10, 55 + 15 * Math.sin(i + wave), 10, k === "\u{1FAB1}" ? pink : i % 2 ? leaf : mint);
      eye(84, 53 + 15 * Math.sin(7 + wave));
    } else if (k === "\u{1F98B}") {
      for (let i of [1, -1]) {
        g.save();
        g.translate(50, 51);
        g.scale(i * (0.93 + 0.07 * wave), 1);
        a(sea, "M2 0C30 -65 63 -34 36 -1C57 28 18 53 1 8Z");
        o(28, -18, 11, 13, aqua);
        o(20, 16, 8, 11, sun);
        l(ink, 3, 0, -10, 6, -27, 15, -31);
        g.restore();
      }
      o(50, 53, 6, 24, ink);
    } else if (k === "\u{1F41D}" || k === "\u{1FAB0}" || k === "\u{1F99F}") {
      g.translate(0, wave * 6);
      for (let i of [1, -1]) at(51, 41, 1, i * 0.5, () => o(0, -13, 13, 17 + wave * 4, aqua));
      o(44, 57, 30, 19, k === "\u{1F41D}" ? sun : gray);
      for (let x of [31, 47]) l(coal, 9, x, 43, x, 72);
      f(ink, 5, 56, 16, 51, 16, 62);
      dot(71, 51, 18, coal);
      eye(79, 45);
      dot(78, 45, 2, snow);
      if (k === "\u{1F99F}") l(ink, 3, 82, 55, 97, 68);
    } else if (k === "\u{1F41C}" || k === "\u{1F997}") {
      for (let x of [35, 48, 60]) l(brown, 4, x - 13, 76 + wave * 3, x, 51, x + 7, 76 - wave * 3);
      o(23, 52, 18, 16, brown);
      dot(50, 48, 12, brown);
      dot(74, 39, 15, brown);
      l(brown, 3, 74, 37, 61, 15, 54, 17);
      l(brown, 3, 74, 37, 83, 14, 93, 14);
      dot(79, 35, 4, ink);
    } else {
      around(50, 50, 8, () => l(ink, 5, 0, 7, 4, 31, -2, 41 + wave * 3));
      o(50, 31, 19, 17, ink);
      o(50, 58, 26, 28, k === "\u{1F577}" ? coal : k === "\u{1F41E}" ? red : fir);
      if (k !== "\u{1F577}") {
        l(ink, 4, 50, 33, 50, 82);
        for (let x of [38, 62]) for (let y of [47, 66]) dot(x, y, 5, ink);
      }
      for (let x of [42, 58]) dot(x, 24, 4, snow);
    }
    return true;
  }
  if (has("\u{1F438}\u{1F40D}\u{1F422}\u{1F98E}\u{1F40A}\u{1F995}\u{1F996}\u{1F409}")) {
    shade();
    if (k === "\u{1F438}") {
      for (let x of [21, 79]) dot(x, 69, 17, fir);
      o(50, 68, 28, 24, leaf);
      o(50, 72, 19, 17, mint);
      o(50, 45, 41, 24, leaf);
      for (let x of [27, 73]) {
        dot(x, 29, 18, leaf);
        dot(x, 29, 12, snow);
        eye(x, 28, 6);
        o(x, 53, 6, 3, pink);
      }
      s(fir, 4, "M37 51Q50 59 63 51");
    } else if (k === "\u{1F40D}") {
      s(fir, 15, "M9 65C36 109 79 46 83 68C85 88 7 87 44 52L52 33");
      for (let x of [24, 46, 65]) dot(x, 76, 5, mint);
      o(58, 29, 26, 16, leaf);
      eye(69, 25);
      l(red, 3, 80, 35, 93, 42 + wave * 7);
    } else if (k === "\u{1F422}") {
      for (let x of [22, 62]) r(x - 6, 58, 12, 23, leaf, 5);
      dot(81, 49, 16, leaf);
      eye(86, 46);
      a(fir, "M5 65Q11 1 51 26Q70 32 76 65Z");
      for (let x of [25, 49]) dot(x, 50, 9, leaf);
    } else {
      const long = k === "\u{1F995}", x = long ? 66 : 74, y = long ? 17 : k === "\u{1F40A}" ? 60 : 36;
      for (let x2 of [30, 62]) r(x2 - 6, 58, 12, 30, fir, 4);
      a(leaf, "M2 71L34 45Q60 33 72 54Q77 87 2 71");
      if (k !== "\u{1F98E}") for (let i = 0; i < 4; i++) f(orange, 6 + i * 11, 68 - i * 6, 13 + i * 11, 51 - i * 6, 20 + i * 11, 60 - i * 6);
      l(leaf, 13, 58, 62, x, y);
      o(x + 3, y, 17, 12, leaf);
      eye(x + 6, y - 3);
      if (k === "\u{1F40A}") r(75, 62, 22, 8, leaf, 4);
    }
    return true;
  }
  if (has("\u{1F415}\u{1F408}\u{1F429}\u{1F436}\u{1F431}\u{1F43A}\u{1F98A}")) {
    const cat = has("\u{1F408}\u{1F431}"), fox = k === "\u{1F98A}", grayDog = k === "\u{1F43A}", v = p.scene?.word;
    const fur = cat && (p.raw?.includes("\u2B1B") || sceneHas(/black cat/)) ? ink : fox ? orange : grayDog ? gray : cat ? "#ec9845" : k === "\u{1F429}" ? ivory : "#dc9852";
    const dark2 = fur === ink ? coal : grayDog ? ink : brown, asleep = v === "sleep" || v === "flop" || sceneHas(/asleep/), running = /^(run|jump|escape|attack|dash|catch|creep|walk|follow|play)$/.test(v);
    const tense = /^(hiss|snarl|bark|tremble)$/.test(v) || sceneHas(/scared|afraid|fearful/);
    let phase = running ? Math.sin(t * tau * 2) : 0;
    if (running && v !== "creep") g.translate(0, -(v === "jump" ? 13 * beat : 4 * Math.abs(phase)));
    if (tense) g.translate(Math.sin(t * tau * 5) * 1.7, 0);
    shade();
    if (v === "roll" || sceneHas(/belly/)) {
      g.translate(50, 53);
      g.rotate(v === "roll" ? t * tau : Math.PI * beat);
      g.scale(0.84, 0.84);
      g.translate(-50, -52);
    }
    if (asleep) {
      o(47, 66, 38, 21, fur);
      s(fur, 9, "M35 59C-6 57 8 94 60 84");
      o(67, 84, 16, 5, ivory);
    } else {
      at(25, 60, 1, v === "have" ? 0.1 : wave * 0.33, () => {
        if (cat) s(fur, 7, "M5 5Q-19 -2 -11 -27Q-5 -39 0 -28");
        else if (fox) a(orange, "M9 7Q-26 -4 -15 -32Q9 -20 4 5");
        else {
          s(fur, 10, "M6 6Q-16 0 -16 -19");
          dot(-15, -20, 5, k === "\u{1F429}" ? wood : snow);
        }
      });
      for (let i of [-1, 1]) for (let j of [-1, 1]) {
        let x = 44 + i * 15 + j * 5, dx = x + phase * i * j * 9, y = 87 - Math.max(0, phase * i * j * 6);
        l(j === -1 ? dark2 : fur, 9, x, 65, dx, y);
        l(j === -1 ? dark2 : ivory, 6, dx - 2, y, dx + 4, y);
      }
      o(44, 62, 30, sceneHas(/skinny/) ? 11 : 17, fur);
      if (cat) for (let x of [31, 41]) r(x, 46, 5, 12, dark2, 3);
      else {
        r(55, 40, 18, 27, fur, 5);
        if (!grayDog && !fox) r(50, 52, 29, 7, red, 4);
      }
    }
    at(asleep ? 67 : 66, asleep ? 60 : v === "drink" || v === "eat" ? 36 + beat * 26 : 39 + beat * 2, asleep ? 0.83 : 1, asleep ? 0.23 : v === "drink" || v === "eat" ? beat * 0.7 : 0, () => {
      if (cat || fox || grayDog) {
        f(fur, -23, 1, -25, -31, -2, -17, 23, -33, 24, 2);
        f(pink, -20, -23, -19, -7, -10, -15);
        f(pink, 18, -23, 9, -15, 19, -8);
      }
      o(0, 0, 26, 22, fur);
      if (cat) for (let x of [-6, 3, 12]) r(x, -21, 4, 10, dark2, 3);
      else if (!fox && !grayDog) {
        o(-21, -5, 10, 21, dark2);
        o(19, -10, 9, 16, dark2);
        o(2, -3, 17, 17, fur);
      }
      o(4, 11, 15, 11, ivory);
      for (let x of [-8, 12]) {
        if (asleep) s(coal, 2.5, "M" + (x - 5) + " -1q5 6 10 0");
        else {
          if (fur === ink || tense) dot(x, -2, 6, lemon);
          eye(x, -2, 3.5);
        }
      }
      if (cat) for (let i of [-1, 1]) for (let y of [8, 13]) l(dark2, 1.7, 3 + i * 12, y, 3 + i * 27, y + (y - 10));
      o(4, 6, cat ? 4 : 6, cat ? 3 : 4, coal);
      if (tense || v === "pant" || v === "drink" || v === "lick") {
        o(5, 14, 6, 5, coal);
        if (!cat) o(6, 18 + beat * 3, 4, 6, pink);
      } else s(brown, 2, "M-3 11Q0 15 4 11Q8 15 11 11");
    });
    return true;
  }
  if (has("\u{1F40E}\u{1F434}\u{1F993}\u{1F404}\u{1F40F}\u{1F411}\u{1F402}\u{1F9AC}\u{1F416}\u{1F437}\u{1F417}\u{1F410}\u{1F98C}\u{1F992}\u{1F418}\u{1F9A3}\u{1F42B}\u{1F42A}\u{1F98F}\u{1F99B}\u{1F999}\u{1FACE}\u{1FACF}")) {
    const sheep = has("\u{1F411}\u{1F40F}"), pig = has("\u{1F416}\u{1F437}\u{1F417}"), horse = has("\u{1F40E}\u{1F434}\u{1F993}\u{1FACF}"), cow = has("\u{1F404}\u{1F402}\u{1F9AC}"), deer = has("\u{1F98C}\u{1FACE}"), gi = k === "\u{1F992}", big = has("\u{1F418}\u{1F9A3}\u{1F99B}\u{1F98F}"), goat = k === "\u{1F410}";
    const fur = sheep || goat ? cream : k === "\u{1F404}" || k === "\u{1F993}" ? snow : cow ? brown : pig ? pink : big ? gray : deer || gi ? sand : wood;
    const long = horse || deer || gi || k === "\u{1F999}", v = p.scene?.word;
    shade();
    let h = long ? 16 : 20;
    if (horse) a(brown, "M26 41Q2 37 11 65L4 82Q23 82 22 58Z");
    else l(big ? gray : brown, 3, 23, 44, 9, 52, 12, 65);
    for (let i of [-1, 1]) for (let j of [-1, 1]) {
      let x = 42 + i * 17 + j * 5, dx = x + (/^(run|walk|ride|trot|follow)$/.test(v) ? 8 * Math.sin(t * tau * 2) * i * j : 0);
      l(big ? gray : j < 0 ? brown : wood, big ? 11 : 7, x, 61, dx, 86);
      l(coal, 6, dx - 1, 88, dx + 2, 88);
    }
    if (has("\u{1F42A}\u{1F42B}")) for (let x of k === "\u{1F42A}" ? [39] : [29, 47]) o(x, 35, 11, 13, fur);
    o(42, 54, 33, h, fur);
    if (k === "\u{1F404}") {
      o(26, 49, 10, 11, coal);
      o(50, 62, 9, 11, coal);
      o(41, 74, 9, 4, pink);
    }
    if (sheep) around(42, 52, 10, () => dot(0, -18, 10, snow));
    if (long) {
      l(fur, 18, 61, 55, 70, gi ? 18 : 31);
      if (horse) s(coal, 8, "M54 43Q59 14 71 20");
    }
    if (deer || gi) for (let x of [24, 35, 47]) {
      dot(x, 50, 4, gi ? wood : snow);
      dot(x + 4, 59, 3, gi ? wood : snow);
    }
    if (k === "\u{1F993}") for (let x of [22, 33, 44, 55]) l(ink, 4, x, 41, x - 4, 64);
    let down = /^(graze|eat|drink)$/.test(v);
    at(73, (gi ? 19 : long ? 33 : 43) + (down ? 24 * beat : v === "snort" ? wave * 4 : 0), 1, down ? 0.58 : 0, () => {
      if (cow || goat || deer || gi) for (let i of [-1, 1]) {
        let x = 11 * i;
        l(brown, 4, x * 0.6, -9, x * 1.5, gi ? -14 : deer ? -26 : -20);
        if (deer) l(brown, 4, x * 1.12, -17, x * 1.94, -16, x * 2, -21);
      }
      if (big && k !== "\u{1F98F}") o(-14, 1, 15, 20, silver);
      else {
        f(fur, -13, 0, -21, -17, -5, -13, 9, -13, 16, -18, 14, -2);
        if (sheep) o(-16, -1, 9, 5, brown);
      }
      o(0, 2, big ? 19 : 16, 18, sheep ? brown : fur);
      if (big && has("\u{1F418}\u{1F9A3}")) s(gray, 10, "M10 10Q19 48 1 37");
      else {
        o(long ? 9 : 3, long ? 12 : 10, long ? 12 : 15, long ? 11 : 9, pig || cow ? pig ? rose : pink : ivory);
        if (pig || cow) for (let x of [-2, 9]) dot(x, 11, 2.5, coal);
        if (goat) f(brown, -4, 18, 4, 30, 8, 17);
        if (k === "\u{1F98F}") f(cream, 9, 10, 20, -16, 21, 11);
      }
      eye(-4, -2, 3);
      if (!long && !big) eye(10, -2, 2.6);
    });
    return true;
  }
  if (has("\u{1F407}\u{1F43B}\u{1F42D}\u{1F981}\u{1F42F}\u{1F412}\u{1F43F}\u{1F9A7}\u{1F9A5}\u{1F9A8}\u{1F400}\u{1F9AB}\u{1F987}\u{1F439}\u{1F998}\u{1F428}\u{1F43C}\u{1F405}\u{1F98D}\u{1F9A6}\u{1F9A1}\u{1F406}\u{1F994}\u{1F99D}")) {
    const mouse = has("\u{1F42D}\u{1F400}"), rabbit = k === "\u{1F407}", ape = has("\u{1F412}\u{1F9A7}\u{1F98D}"), tiger = has("\u{1F42F}\u{1F405}"), panda = k === "\u{1F43C}", bat = k === "\u{1F987}", squirrel = k === "\u{1F43F}", lion = k === "\u{1F981}", polar = p.raw?.includes("\u2744");
    const fur = rabbit || panda || polar ? ivory : mouse || has("\u{1F428}\u{1F99D}\u{1F98D}") ? gray : k === "\u{1F9A8}" || bat ? coal : tiger ? orange : lion || k === "\u{1F406}" ? sun : k === "\u{1F994}" ? sand : k === "\u{1F43B}" ? brown : wood;
    shade(91);
    if (ape) s(brown, 6, "M48 69C-3 97 -4 45 18 49Q30 51 19 61");
    if (mouse) s(pink, 4, "M51 78Q25 94 14 75L6 63");
    if (squirrel || k === "\u{1F9A8}") {
      s(fur, 20, "M43 76C23 86 -1 15 24 24");
      s(ivory, 5, "M38 76Q12 59 15 32");
    }
    if (k === "\u{1F9AB}" || k === "\u{1F9A6}") o(25, 79, 22, 10, brown);
    if (k === "\u{1F998}") f(wood, 3, 86, 32, 65, 49, 77);
    if (k === "\u{1F994}") around(46, 51, 14, () => f(brown, -9, 26, 0, 49, 14, 30));
    let hx = squirrel || k === "\u{1F998}" || ape ? 60 : 50;
    if (rabbit && p.scene?.word === "jump") g.translate(0, -beat * 10);
    if (bat) for (let i of [-1, 1]) at(50, 50, 1, i * 0.18 * wave, () => {
      g.scale(i, 1);
      a(plum, "M9 0Q30 -32 48 -27L36 9Q25 -1 23 16L10 14Z");
    });
    else {
      o(hx - 5, 70, 22, 19, fur);
      o(hx, 72, 14, 16, cream);
      for (let i of [-1, 1]) {
        o(hx + 15 * i, 86, 11, 6, panda ? coal : fur);
        o(hx + i * 17, 70 + wave, 7, 9, panda ? ink : fur);
      }
    }
    if (k === "\u{1F9A5}") {
      l(wood, 6, 7, 9, 93, 9);
      for (let x of [22, 78]) l(brown, 9, x, 10, x, 56);
    }
    if (lion) around(hx, 44, 10, () => dot(0, 29, 12, rust));
    let hy = rabbit ? 53 : 43;
    for (let i of [-1, 1]) {
      if (rabbit) {
        o(hx + 12 * i, 26, 9, 22, fur);
        o(hx + 12 * i, 23, 4, 15, pink);
      } else if (bat || tiger || k === "\u{1F998}") f(fur, hx + i * 26, 34, hx + i * 24, 8, hx + i * 6, 26);
      else {
        dot(hx + i * 23, 26, mouse ? 17 : 12, panda ? coal : fur);
        dot(hx + i * 23, 26, mouse ? 10 : 6, ape || mouse ? pink : cream);
      }
    }
    o(hx, hy, 29, 23, fur);
    if (tiger) for (let i of [-1, 0, 1]) f(coal, hx + 10 * i - 4, hy - 21, hx + 10 * i + 4, hy - 21, hx + 8 * i, hy - 9);
    if (k === "\u{1F406}") for (let i of [-1, 0, 1]) dot(hx + 10 * i, hy - 15, 4, brown);
    if (k === "\u{1F9A8}" || k === "\u{1F9A1}") l(ivory, 8, hx, hy - 22, hx, hy + 5);
    if (k === "\u{1F99D}" || k === "\u{1F9A5}") r(hx - 26, hy - 7, 52, 11, brown, 5);
    for (let i of [-1, 1]) {
      if (ape || panda) dot(hx + i * 11, hy, 11, panda ? coal : sand);
      if (panda || fur === coal || fur === brown) dot(hx + i * 11, hy - 2, 6, ivory);
      eye(hx + i * 11, hy - 2);
    }
    o(hx, hy + 10, 14, 10, ape ? sand : snow);
    o(hx, hy + 6, 6, k === "\u{1F428}" ? 8 : 4, mouse || rabbit ? rose : coal);
    if (k === "\u{1F9AB}" || rabbit) r(hx - 5, hy + 12, 10, 10, cream);
    s(coal, 2, "M" + (hx - 6) + " " + (hy + 12) + "q6 6 12 0");
    return true;
  }
  if (k === "\u{1F6F8}") {
    o(50, 72, 30, 9, lemon);
    o(50, 44, 24, 28, aqua);
    o(50, 53, 46, 16, sea);
    for (let x of [16, 34, 50, 66, 84]) dot(x, 53, 4, sun);
    return true;
  }
  if (k === "\u26F2") {
    o(50, 81, 45, 12, lake);
    r(42, 44, 16, 39, wood, 4);
    o(50, 46, 22, 8, sand);
    s(sea, 5, "M10 76Q17 1 50 40Q91 1 90 76M50 40V11");
    return true;
  }
  return false;
}

// ../lab21/EibunLab21/series/games/eigonou/src/picture/props17.js
var N = "#23365b";
var B = "#2462ad";
var D = "#175282";
var A = "#8acadd";
var G = "#4d823f";
var T = "#178586";
var R = "#e44941";
var P = "#eb7d83";
var O = "#ee7a25";
var Y = "#ffbe2d";
var C = "#fff1c8";
var W = "#fffbeb";
var H = "#efba74";
var M = "#b56838";
var K = "#70402f";
var V = "#866096";
var L = "#a3bbbf";
var S = "#507586";
var F = "#dce7dc";
function props(k, p, t = 1) {
  const { g, oval: e, rect: r, line: l, path: a, stroke: s, poly: f } = p;
  const scene = p.scene, text = scene?.signature || "", verb = scene?.word || "";
  const has = (re) => !!text && re.test(text);
  const paintFor = (noun, base) => {
    if (!text) return base;
    const tone = text.toLowerCase().match(new RegExp("\\b(white|red|yellow|orange|blue|green|black|pink|brown|purple) (?:[a-z]+ )?" + noun + "s?\\b"))?.[1];
    return { white: F, red: R, yellow: Y, orange: O, blue: B, green: G, black: N, pink: P, brown: M, purple: V }[tone] || base;
  };
  const dot = (x, y, d, c) => e(x, y, d, d, c);
  const at = (x, y, z, u, draw) => {
    g.save();
    g.translate(x, y);
    g.rotate(u);
    g.scale(z, z);
    draw();
    g.restore();
  };
  const repeat = (n, fn) => {
    for (let i = 0; i < n; i++) fn(i);
  };
  const wave = Math.sin(Math.PI * t), turn = t * Math.PI * 2;
  const gloss = (x, y, w) => l("#fff6daaa", 3, x, y, x + w, y);
  const knob = (x, y) => {
    dot(x, y, 4, K);
    dot(x - 1, y - 1, 3, Y);
  };
  const star = (x, y, z) => at(x, y, z, 0, () => f(Y, -1, -11, 3, -4, 11, -3, 6, 3, 7, 10, 0, 6, -7, 10, -6, 2, -11, -3, -4, -4));
  const pencil = (x, y, z, u) => at(x, y, z, u, () => {
    const pen = "\u{1F58A}\u{1F58B}".includes(k);
    r(-8, -44, 16, 19, pen ? N : R, 5);
    r(-8, -32, 16, 58, pen ? B : Y, 2);
    r(-8, -30, 5, 55, pen ? D : O);
    f(pen ? L : H, -8, 25, 8, 25, 0, 45);
    f(N, -4, 36, 4, 36, 0, 45);
    r(-9, -36, 18, 6, pen ? Y : L, 2);
    l(W, 2, 4, -23, 4, 18);
    if (pen) r(8, -39, 5, 23, Y, 2);
  });
  const sheet = (x, y, z, u, c = B) => at(x, y, z, u, () => {
    r(-33, -41, 66, 85, c, 5);
    r(-29, -37, 58, 77, W, 3);
    r(-21, -27, 29, 7, R, 2);
    repeat(5, (i) => r(-21, -12 + i * 9, i === 4 ? 26 : 42, 3, i === 2 ? B : L, 2));
  });
  switch (k) {
    case "\u{1F4D6}": {
      a(T, "M4 21Q28 14 50 26Q72 14 96 21V83Q74 76 55 86H45Q26 76 4 83Z");
      a(H, "M8 21Q28 13 50 24Q72 13 92 21V77Q72 72 50 81Q28 72 8 77Z");
      for (let i of [1, -1]) {
        g.save();
        if (i < 0) {
          g.translate(100, 0);
          g.scale(-1, 1);
        }
        a(W, "M10 14Q31 10 50 21V78Q28 68 10 73Z");
        s(B, 4, "M17 27Q30 25 41 30");
        for (let y of [39, 48, 57]) s(L, 3, "M17 " + y + "q13 -2 24 3");
        g.restore();
      }
      l(H, 2, 50, 23, 50, 75);
      f(R, 65, 15, 74, 14, 74, 38, 69, 34, 65, 39);
      if (wave > 0.06) f("#fff1c1ec", 50, 21, 50 + 39 * Math.cos(t * Math.PI), 19 - wave * 13, 50 + 39 * Math.cos(t * Math.PI), 72 - wave * 16, 50, 78);
      break;
    }
    case "\u{1F4DA}":
      if (has(/\b(?:librar(?:y|ies)|shel(?:f|ves)|bookstore)\b/i)) {
        r(5, 7, 90, 86, K, 4);
        for (let y of [13, 52]) {
          repeat(7, (i) => {
            let h = 22 + (i * 5 + y) % 12, x = 11 + i * 11;
            r(x, y + 33 - h, 10, h, [T, R, Y, B, V, H, G][(i + y) % 7], 1);
            r(x + 2, y + 39 - h, 6, 3, W);
          });
          r(5, y + 33, 90, 6, H);
        }
        break;
      }
      for (let [x, y, w, c] of [[9, 63, 77, B], [19, 38, 73, R], [13, 13, 69, T]]) {
        r(x, y, w, 25, c, 6);
        r(x + 18, y + 5, w - 18, 15, C, 3);
        r(x + 6, y + 3, 4, 19, Y);
        l(H, 2, x + 24, y + 13, x + w - 4, y + 13);
      }
      break;
    case "\u{1F4D7}":
    case "\u{1F4D5}":
    case "\u{1F4D8}":
    case "\u{1F4D4}":
    case "\u{1F4D3}":
    case "\u{1F4D2}":
      at(50, 49, 1, -0.09, () => {
        const c = { "\u{1F4D7}": G, "\u{1F4D5}": R, "\u{1F4D3}": N, "\u{1F4D2}": Y, "\u{1F4D4}": M }[k] || B;
        r(-33, -40, 66, 84, c, 7);
        r(-29, 26, 59, 13, C, 4);
        r(-33, -40, 66, 73, c, 5);
        r(-33, -38, 7, 72, "#152c5036", 3);
        r(-17, -26, 40, 21, W, 3);
        l(S, 3, -11, -19, 16, -19);
        l(S, 2, -11, -12, 4, -12);
        if (k === "\u{1F4D2}") repeat(6, (i) => l(N, 4, -36, -33 + 11 * i, -26, -33 + 11 * i));
        else f(k === "\u{1F4D5}" ? Y : R, 6, 33, 16, 33, 16, 48, 11, 44, 6, 48);
      });
      break;
    case "\u270F":
    case "\u{1F58A}":
    case "\u{1F58B}":
      pencil(50, 50, 1.18, 0.78);
      break;
    case "\u{1F4CB}":
    case "\u{1F4DD}":
    case "\u{1F4D1}":
    case "\u{1F4C4}":
    case "\u{1F4C3}":
    case "\u{1F4F0}":
    case "\u{1F9FE}":
      if (k === "\u{1F4F0}") {
        r(5, 19, 90, 68, S, 6);
        r(10, 13, 77, 70, F, 4);
        r(15, 20, 66, 9, N);
        r(16, 36, 27, 21, T);
        dot(23, 42, 4, Y);
        f(G, 16, 57, 34, 42, 43, 57);
        repeat(5, (i) => r(49, 37 + i * 8, i === 4 ? 22 : 31, 4, S));
        r(16, 63, 27, 4, S);
        r(16, 71, 27, 4, S);
      } else {
        if (k === "\u{1F4D1}") sheet(40, 48, 0.86, -0.18, T);
        sheet(k === "\u{1F4DD}" ? 42 : 51, 50, 0.96, k === "\u{1F4C3}" ? -0.12 : 0, k === "\u{1F4CB}" ? M : B);
        if (k === "\u{1F4CB}") {
          dot(51, 12, 9, S);
          dot(51, 10, 3, W);
          r(32, 10, 38, 13, S, 4);
          gloss(37, 14, 27);
        }
        if (k === "\u{1F4DD}") pencil(67 + wave * 5, 56, 0.9, 0.65 + wave * 0.1);
        if (k === "\u{1F4D1}") r(75, 18, 14, 11, Y, 3);
        if (k === "\u{1F4C3}") a(H, "M44 93Q38 77 17 74H75Q87 77 85 87Z");
        if (k === "\u{1F9FE}") repeat(6, (i) => r(31 + i * 6, 77, 2 + i % 2, 9, N));
      }
      break;
    case "\u{1F4DC}":
      r(13, 8, 76, 84, H, 9);
      r(22, 14, 60, 65, C);
      repeat(4, (i) => l(M, 3, 33, 30 + i * 9, 66 - i % 2 * 7, 30 + i * 9));
      r(10, 8, 79, 12, Y, 5);
      r(10, 78, 79, 14, Y, 6);
      e(84, 85, 6, 7, M);
      f(R, 55, 64, 70, 62, 75, 86, 64, 81, 57, 88);
      dot(62, 62, 11, R);
      star(62, 62, 0.65);
      break;
    case "\u{1F4C6}":
    case "\u{1F4C5}":
    case "\u{1F5D3}":
      r(9, 16, 82, 73, B, 9);
      r(13, 26, 74, 57, W, 6);
      r(9, 14, 82, 20, R, 6);
      for (let x of [25, 50, 75]) l(N, 7, x, 8, x, 22);
      repeat(12, (i) => r(19 + i % 4 * 17, 40 + Math.floor(i / 4) * 14, 11, 9, i === 6 ? R : i % 4 === 0 ? P : L, 2));
      dot(58, 58, 7 + wave * 2, R);
      dot(58, 58, 3, C);
      break;
    case "\u{1F4E7}":
    case "\u{1F4E9}":
    case "\u2709":
    case "\u{1F48C}":
      r(6, 23, 88, 59, B, 5);
      f(A, 9, 25, 91, 25, 50, 63);
      f(F, 9, 78, 50, 46, 91, 78);
      f(W, 10, 27, 90, 27, 50, 59);
      if (k === "\u{1F48C}") a(R, "M50 68C11 46 42 31 50 46C58 31 89 46 50 68");
      else if (k === "\u{1F4E9}") at(50, 22 + 10 * wave, 1, 0, () => f(R, -5, -15, 5, -15, 5, 4, 16, 4, 0, 21, -16, 4, -5, 4));
      else if (k === "\u{1F4E7}") {
        dot(77, 67, 17, R);
        s(W, 3, "M82 71Q92 62 80 57Q63 53 66 70Q68 79 79 77M81 62L80 70Q73 75 73 67Q73 61 80 63");
      }
      break;
    // Home and classroom.
    case "\u{1F4A1}":
      if (has(/\blamps?\b/i)) {
        const hanging = has(/suspend|above|ceiling/i);
        if (hanging) l(S, 4, 50, 3, 50, 34);
        else {
          r(46, 39, 8, 46, M, 3);
          e(50, 85, 27, 6, K);
        }
        f("#ffcb4540", 16, 49, 84, 49, 98, 88, 2, 88);
        dot(50, 46, 16, Y);
        f(R, 31, 11, 69, 11, 87, 51, 13, 51);
        f(O, 38, 11, 61, 11, 71, 51, 28, 51);
        r(12, 47, 76, 6, H, 3);
        break;
      }
      if (has(/\b(?:dim|faint|darkness)\b/i)) g.globalAlpha *= 0.55;
      if (has(/\b(bright|brightly|brighter|illuminat\w*)\b/i)) repeat(8, (i) => at(50, 41, 1, i * 0.72 - 1.9, () => l(O, 4, 36, 0, 43 + wave * 3, 0)));
      dot(50, 41, 35 + wave * 5, "#ffbd312c");
      a(Y, "M36 73C36 57 19 56 19 35A31 30 0 0 1 81 35C81 57 64 58 64 73Z");
      s(C, 6, "M29 35Q30 18 47 16");
      l(O, 4, 43, 68, 38, 40, 50, 48, 62, 40, 57, 68);
      r(35, 69, 30, 17, S, 4);
      r(42, 86, 16, 6, N, 3);
      gloss(38, 75, 21);
      break;
    case "\u{1FA91}":
    case "\u{1F4BA}": {
      const metal = has(/\b(?:steel|metal|iron)\b/i);
      const leg = metal ? S : M, seat = metal ? L : H;
      if (has(/\b(?:table|desk|bench|stool)(?:es|s)?\b/i) && !has(/\bchairs?\b/i)) {
        const stool = has(/\bstools?\b/i), bench = has(/\bbenches?\b|\bbench\b/i), desk = has(/\bdesks?\b/i);
        const circular = stool || has(/\b(?:round|circular) (?:wooden )?table/i);
        if (bench) {
          for (let x of [20, 80]) r(x, 14, 7, 64, K);
          for (let y2 of [15, 31]) r(9, y2, 83, 12, seat, 3);
        }
        if (desk) {
          r(55, 39, 32, 44, leg, 2);
          for (let y2 of [44, 61]) {
            r(57, y2, 27, 15, seat, 2);
            r(66, y2 + 4, 10, 3, K);
          }
        }
        const y = stool ? 31 : bench ? 52 : 37;
        if (has(/\bfront desks?\b/i)) {
          r(13, 38, 74, 43, M);
          r(20, 48, 60, 24, H);
          e(36, 33, 10, 6, Y);
          dot(36, 26, 3, O);
        }
        for (let x of stool ? [34, 66] : [19, 81]) l(leg, 8, x, y, x + (x < 50 ? -4 : 4), 84);
        if (circular) {
          const w = stool ? 31 : 46;
          e(50, y + 6, w, 14, leg);
          e(50, y, w, 14, seat);
        } else {
          r(5, y, 90, 12, leg, 3);
          r(5, y - 4, 90, 10, seat, 3);
        }
        if (desk && !has(/\bfront desks?\b/i)) {
          r(18, 25, 31, 8, B, 2);
          r(16, 18, 28, 7, R, 2);
          l(C, 3, 19, 21, 35, 21);
        }
        break;
      }
      if (has(/\b(?:unstable|wobbl\w*)\b/i)) {
        g.translate(50, 90);
        g.rotate(Math.sin(turn * 2) * 0.11);
        g.translate(-50, -90);
      }
      const royal = has(/\bthrone\b/i), soft = k === "\u{1F4BA}" || royal || has(/\bcomfortable chair\b/i);
      if (royal) {
        f(Y, 12, 6, 30, 14, 41, 0, 53, 14, 68, 4, 64, 30, 17, 30);
        g.translate(0, 12);
        g.scale(0.93, 0.83);
      }
      for (let x of [15, 65]) l(metal ? S : K, 7, x, 56, x - 2, 92);
      l(leg, 7, 83, 47, 83, 83);
      r(11, 8, 54, 52, royal ? Y : soft ? D : leg, 6);
      r(18, 17, 40, 39, royal ? R : soft ? B : seat, 4);
      if (soft) {
        r(20, 8, 36, 14, royal ? O : A, 5);
        r(7, 42, 15, 28, N, 5);
        r(72, 41, 16, 29, N, 5);
      } else repeat(3, (i) => r(22 + 13 * i, 28, 5, 20, M, 2));
      f(soft ? T : Y, 11, 51, 66, 51, 88, 59, 88, 66, 16, 66, 11, 61);
      r(15, 59, 73, 9, royal ? Y : soft ? D : leg, 4);
      if (royal) star(38, 32, 1);
      break;
    }
    case "\u{1F6CB}":
      if (has(/\brooms?\b/i) && !has(/\b(?:sofas?|couch(?:es)?)\b/i)) {
        const dark2 = has(/\bdark(?:ness)?\b/i), warm = has(/warm|comfortable|pleasant/i);
        r(6, 5, 88, 86, dark2 ? D : warm ? "#f8d89e" : "#d4e6dc", 5);
        r(6, 75, 88, 16, H, 3);
        r(13, 11, 42, 37, W, 2);
        r(17, 14, 34, 30, dark2 ? N : A);
        dot(40, 25, 7, dark2 ? C : Y);
        l(W, 3, 32, 14, 32, 44);
        l(W, 3, 16, 31, 52, 31);
        if (has(/curtain/i)) for (let x of [10, 48]) r(x, 8, 10, 37, P, 4);
        l(M, 4, 79, 73, 79, 35);
        f(Y, 73, 23, 86, 23, 92, 40, 67, 40);
        e(79, 75, 10, 3, K);
        e(53, 84, 35, 6, C);
        g.translate(9, 31);
        g.scale(0.6, 0.6);
      }
      r(16, 24, 68, 51, T, 12);
      for (let x of [21, 53]) {
        r(x, 29, 27, 31, "#51ad98", 7);
        dot(x + 13, 43, 2, T);
      }
      for (let x of [13, 78]) r(x, 72, 8, 13, K, 2);
      r(6, 59, 88, 18, T, 6);
      for (let x of [3, 78]) r(x, 43, 19, 30, "#70bea5", 7);
      r(19, 53, 62, 14, "#a3d7b6", 5);
      at(35, 43, 1, 0.18, () => {
        r(-12, -11, 24, 22, O, 5);
        f(Y, 0, -8, 9, 0, 0, 8, -9, 0);
      });
      break;
    case "\u{1F6CF}":
    case "\u{1F6CC}":
      r(4, 22, 9, 62, M, 4);
      r(88, 41, 8, 43, K, 4);
      r(11, 61, 80, 11, M, 3);
      r(13, 46, 75, 15, W, 6);
      e(27, 44, 15, 7, C);
      if (k === "\u{1F6CC}") {
        dot(29, 36, 11, H);
        a(K, "M18 43Q9 24 29 23L39 30L25 32Z");
        l(N, 2, 30, 37, 33, 37);
      }
      a(B, "M37 55Q41 32 56 36L85 39V65H37Z");
      r(36, 38, 11, 27, A, 3);
      star(64, 50, 0.7);
      break;
    case "\u{1FA9F}":
    case "\u{1F5BC}":
    case "\u{1FA9E}": {
      const window = k === "\u{1FA9F}", mirror = k === "\u{1FA9E}";
      if (mirror) {
        e(50, 50, 33, 46, M);
        e(50, 49, 29, 42, Y);
        e(50, 49, 25, 38, A);
        l(W, 5, 32, 47, 56, 22);
        l(W, 3, 34, 63, 66, 30);
        break;
      }
      r(5, 13, 90, 74, M, 6);
      r(8, 15, 84, 68, H, 3);
      r(14, 21, 72, 56, A, 1);
      dot(66, 35, 10, Y);
      f("#91b261", 14, 62, 34, 38, 65, 77, 14, 77);
      f(G, 16, 77, 68, 46, 86, 63, 86, 77);
      if (window) {
        const open = verb === "open" ? t : has(/\bopen window/i) ? 1 : 0;
        if (open > 0) {
          for (let i of [-1, 1]) {
            g.save();
            if (i < 0) {
              g.translate(100, 0);
              g.scale(-1, 1);
            }
            const x = 50 - 38 * open;
            f("#b8ecfcbb", 11, 21, x, 21 - 10 * open, x, 77 + 9 * open, 11, 77);
            l(M, 5, 11, 21, x, 21 - 10 * open, x, 77 + 9 * open, 11, 77);
            g.restore();
          }
        } else {
          r(47, 19, 7, 59, H);
          r(12, 46, 77, 6, H);
          l(W, 3, 19, 39, 29, 28);
        }
        if (has(/curtains?/i)) {
          a(R, "M2 10H38Q26 43 16 50L28 86H2ZM98 10H62Q72 43 84 50L72 86H98");
          for (let x of [2, 84]) r(x, 46, 15, 7, Y);
        }
        if (has(/\b(?:wet|rain|condensation)\b/i)) repeat(6, (i) => e(23 + i * 10, 27 + (i * 11 + 12 * t) % 34, 3, 5, W));
        if (has(/broken/i) || verb === "smash" && t > 0.49) l(N, 3, 15, 26, 29, 45, 21, 50, 39, 56, 31, 73);
        r(1, 82, 98, 8, K, 3);
      } else {
        l(C, 3, 10, 17, 91, 17);
        l(K, 3, 10, 83, 91, 83);
        if (has(/\b(?:abstract|bold colors|bright colors)\b/i)) {
          r(14, 21, 72, 56, C);
          dot(36, 44, 18, R);
          f(B, 27, 69, 50, 27, 78, 54);
          r(53, 51, 24, 14, Y);
        }
        if (has(/\b(?:family|friend|faces?|champions?|children)\b/i)) {
          const group = has(/family|friends|champions|children|faces/i);
          for (let x of group ? [35, 65] : [50]) at(x, 53, 1, 0, () => {
            e(0, 17, 16, 7, x < 50 ? B : R);
            dot(0, -1, 13, H);
            a(x < 50 ? N : K, "M-14 0Q-18 -18 4 -16Q15 -16 14 0L6 -10L2 -6L-4 -8Z");
            for (let i of [-4, 4]) dot(i, 0, 1.5, N);
            s(M, 2, "M-3 5Q0 8 3 5");
          });
        }
        if (has(/new house/i)) {
          r(26, 45, 37, 28, C);
          f(R, 19, 47, 44, 26, 70, 47);
          r(40, 55, 10, 18, M);
        }
      }
      break;
    }
    case "\u{1F6AA}": {
      const opening = verb === "close" ? 1 - t : /^(?:open|enter|evacuate|unlock|push)$/.test(verb) ? t : 0;
      if (has(/\bgates?\b/i)) {
        for (let x of [4, 87]) r(x, 15, 9, 75, S, 2);
        for (let i of [-1, 1]) at(i === -1 ? 12 : 88, 20, 1, 0, () => {
          g.scale(-i * (1 - 0.56 * opening), 1);
          for (let x of [4, 13, 22, 31]) {
            r(x, 8, 6, 53, D);
            f(N, x - 2, 11, x + 3, 0, x + 8, 11);
          }
          for (let y of [18, 46]) r(0, y, 38, 6, N);
        });
        break;
      }
      const tDoor = opening;
      r(18, 6, 64, 87, K, 4);
      r(25, 12, 50, 80, C);
      f(paintFor("door", M), 24, 11, 74 - 31 * tDoor, 13 + 7 * tDoor, 74 - 31 * tDoor, 93, 24, 93);
      r(30, 24, 30 - 22 * tDoor, 30, H, 3);
      r(30, 66, 30 - 22 * tDoor, 17, "#96512f", 3);
      knob(67 - 28 * tDoor, 59);
      if (verb === "knock" && wave > 0.12) for (let i of [-1, 0, 1]) l(Y, 4, 42, 43 + i * 5, 34 - 10 * wave, 43 + i * 16);
      break;
    }
    case "\u{1F9F1}":
      repeat(4, (i) => {
        let x = 5, y = 14 + i * 19;
        for (let w of i % 2 ? [23, 44, 23] : [45, 45]) {
          r(x, y, w - 2, 17, i % 2 ? "#c75338" : "#e47c47", 3);
          gloss(x + 4, y + 4, w - 11);
          x += w;
        }
      });
      break;
    case "\u{1F5FA}":
      f(H, 4, 20, 34, 11, 67, 20, 96, 11, 96, 79, 66, 90, 35, 81, 4, 91);
      f(A, 8, 24, 34, 16, 67, 25, 92, 16, 92, 76, 66, 85, 35, 76, 8, 85);
      a(G, "M8 30L27 23L46 33L33 50L24 62L8 55ZM51 55L69 42L76 25L92 23V60L81 52L73 71L65 73Z");
      l("#fffae780", 3, 34, 16, 34, 74);
      l("#11405b33", 4, 66, 24, 66, 83);
      a(R, "M51 57Q28 30 51 25Q74 30 51 57");
      dot(51, 36, 5, W);
      break;
    case "\u{1F4E6}":
    case "\u{1F381}":
      f(k === "\u{1F381}" ? R : M, 9, 24, 59, 12, 91, 26, 91, 78, 39, 90, 9, 74);
      f(k === "\u{1F381}" ? P : H, 9, 24, 59, 12, 91, 26, 39, 38);
      f(k === "\u{1F381}" ? "#cb3341" : "#975230", 9, 24, 39, 38, 39, 90, 9, 74);
      f(k === "\u{1F381}" ? Y : C, 28, 19, 41, 16, 72, 30, 72, 82, 60, 85, 60, 33);
      if (k === "\u{1F381}") {
        f(Y, 20, 29, 69, 16, 80, 20, 32, 34, 32, 86, 20, 80);
        s(Y, 6, "M50 26C0 -12 8 36 50 26C92 -13 90 33 50 26");
        dot(50, 23, 8, O);
      } else {
        f(W, 45, 52, 58, 50, 58, 68, 45, 70);
        l(K, 2, 48, 57, 55, 56);
        l(K, 2, 48, 62, 52, 61);
      }
      break;
    case "\u{1F392}":
    case "\u{1F9F3}":
    case "\u{1F4BC}":
    case "\u{1F45C}":
    case "\u{1F45B}":
    case "\u{1F45D}":
    case "\u{1F6CD}": {
      const bag = k === "\u{1F392}", suit = k === "\u{1F9F3}", purse = "\u{1F45C}\u{1F45B}\u{1F45D}\u{1F6CD}".includes(k);
      s(K, 6, bag ? "M38 24V10Q50 2 62 10V24" : suit ? "M40 31V8H60V31" : "M32 42V26Q50 -2 68 26V42");
      if (bag) {
        const leather = has(/leather/i);
        r(11, 48, 78, 36, leather ? K : D, 8);
        r(17, 16, 66, 74, paintFor("bag", leather ? M : B), 20);
        r(21, 18, 58, 36, leather ? H : "#388aca", 16);
        r(24, 52, 52, 31, N, 9);
        r(27, 53, 46, 26, leather ? M : T, 8);
        l(C, 3, 33, 61, 67, 61);
        star(50, 35, 1);
        r(54, 61, 5, 9, Y, 2);
      } else if (suit) {
        for (let x of [30, 70]) dot(x, 88, 6, N);
        r(19, 24, 62, 64, K, 8);
        r(19, 24, 57, 60, M, 8);
        for (let x of [29, 61]) r(x, 24, 6, 60, H);
        star(47, 43, 1);
        r(40, 58, 16, 11, A, 3);
      } else if (purse) {
        if (k === "\u{1F6CD}") r(6, 24, 52, 58, T, 3);
        a(k === "\u{1F45D}" ? Y : R, "M22 32H78L89 78Q89 88 79 88H21Q10 88 11 78Z");
        r(19, 29, 62, 9, K, 4);
        a(P, "M22 38H78L74 50Q50 65 26 50Z");
        knob(50, 55);
        if (k === "\u{1F45B}") {
          dot(45, 26, 6, Y);
          dot(56, 26, 6, H);
        }
      } else {
        r(7, 30, 86, 55, K, 7);
        r(7, 27, 86, 32, M, 7);
        r(42, 50, 16, 17, Y, 4);
        r(44, 53, 12, 6, C);
      }
      break;
    }
    // Science, music and media.
    case "\u{1F4BB}":
    case "\u{1F4FA}":
    case "\u{1F5A5}":
    case "\u{1F4F1}":
    case "\u2328": {
      const phone = k === "\u{1F4F1}", tv = k === "\u{1F4FA}", laptop = k === "\u{1F4BB}";
      if (k === "\u2328") {
        r(3, 24, 94, 52, N, 6);
        repeat(3, (i) => repeat(8, (j) => r(9 + 10.7 * j, 30 + i * 11, 8, 8, (i + j) % 5 ? F : A, 2)));
        r(25, 64, 50, 7, L, 3);
        break;
      }
      if (phone) {
        r(24, 5, 52, 90, N, 10);
        r(29, 13, 42, 67, A, 3);
        dot(50, 87, 4, W);
        repeat(6, (i) => r(33 + i % 3 * 12, 45 + Math.floor(i / 3) * 14, 10, 10, [T, Y, R, B, W, G][i], 3));
        l(W, 3, 35, 24, 57, 24);
        l(W, 3, 35, 31, 47, 31);
      } else {
        if (tv) {
          l(S, 4, 27, 7, 46, 25, 62, 6);
          for (let x of [23, 78]) r(x, 75, 8, 14, K);
        } else if (!laptop) {
          r(43, 68, 14, 18, S);
          r(27, 83, 46, 8, N, 3);
        }
        r(9, tv ? 22 : 13, 82, tv ? 58 : 61, tv ? M : N, 8);
        r(15, tv ? 28 : 19, tv ? 56 : 70, tv ? 45 : 48, A, 4);
        if (tv) {
          dot(82, 39, 6, K);
          dot(82, 55, 6, Y);
          l(K, 3, 79, 66, 85, 66);
          f(W, 37, 37, 37, 64, 57, 50);
        } else {
          r(26, 26, 48, 34, W, 3);
          r(26, 26, 48, 7, B, 3);
          r(31, 39, 15, 15, T);
          l(S, 3, 51, 41, 67, 41);
          l(S, 3, 51, 48, 62, 48);
        }
        if (laptop) {
          f(S, 10, 71, 90, 71, 98, 83, 98, 87, 2, 87, 2, 83);
          f(L, 12, 70, 88, 70, 98, 82, 2, 82);
          r(39, 76, 22, 4, F);
        }
      }
      break;
    }
    case "\u{1F4F7}":
    case "\u{1F4F8}":
    case "\u{1F3A5}":
    case "\u{1F4F9}":
    case "\u{1F4FD}": {
      const movie = "\u{1F3A5}\u{1F4FD}\u{1F4F9}".includes(k);
      let x = movie ? 37 : 50;
      if (movie) {
        f(N, 62, 55, 94, 39, 94, 85, 62, 70);
        if (k !== "\u{1F4F9}") for (let j of [24, 56]) {
          dot(j, 27, 17, N);
          dot(j, 27, 13, S);
          repeat(4, (i) => dot(j + 8 * Math.cos(i * 1.571 + turn), 27 + 8 * Math.sin(i * 1.571 + turn), 4, N));
        }
      } else {
        r(32, 17, 33, 17, N, 3);
        r(18, 21, 11, 12, R, 3);
      }
      r(8, movie ? 42 : 29, movie ? 59 : 84, movie ? 41 : 51, N, 8);
      if (!movie) {
        r(8, 27, 84, 18, S, 6);
        r(73, 31, 13, 9, k === "\u{1F4F8}" ? Y : W, 2);
      }
      dot(x, movie ? 62 : 56, movie ? 14 : 21, L);
      dot(x, movie ? 62 : 56, movie ? 11 : 17, D);
      dot(x + 1, movie ? 62 : 56, movie ? 7 : 12, N);
      dot(x - 4, movie ? 59 : 51, 5, A);
      if (k === "\u{1F4F8}") star(80, 25, 1 + wave * 0.6);
      break;
    }
    case "\u{1F4BE}":
      r(13, 12, 75, 76, D, 5);
      r(26, 12, 40, 28, L);
      r(54, 16, 8, 19, N);
      r(24, 48, 53, 40, F, 4);
      r(24, 48, 53, 9, R);
      repeat(3, (i) => r(31, 63 + 7 * i, 38, 3, L));
      break;
    case "\u{1F4BF}":
    case "\u{1F4C0}":
      dot(50, 50, 43, S);
      dot(50, 50, 41, k === "\u{1F4BF}" ? L : Y);
      at(50, 50, 1, turn, () => {
        f("#fffbceab", -34, -20, -20, -34, 34, 20, 20, 34);
        f("#caeeff8a", -21, 33, -33, 21, 21, -33, 33, -21);
      });
      dot(50, 50, 18, S);
      dot(50, 50, 14, F);
      dot(50, 50, 7, N);
      break;
    case "\u{1F39E}":
    case "\u{1F4FC}":
      r(5, 21, 90, 58, N, 5);
      r(12, 33, 76, 34, S, 4);
      if (k === "\u{1F4FC}") {
        for (let x of [30, 70]) {
          dot(x, 50, 14, N);
          dot(x, 50, 7, F);
          dot(x, 50, 4, S);
        }
        r(43, 45, 14, 10, C);
        r(34, 71, 32, 6, L);
      } else {
        repeat(9, (i) => {
          for (let y of [25, 70]) r(9 + i * 9.5, y, 6, 5, F);
        });
        repeat(3, (i) => {
          r(11 + i * 27, 34, 23, 32, A);
          dot(20 + i * 27, 45, 6, Y);
          f(G, 11 + i * 27, 66, 26 + i * 27, 48, 34 + i * 27, 66);
        });
      }
      break;
    case "\u{1F3AC}":
      r(10, 36, 81, 51, N, 5);
      r(10, 36, 81, 12, S);
      at(10, 36, 1, -0.06 - 0.27 * wave, () => {
        r(0, -14, 81, 14, N, 3);
        repeat(4, (i) => f(F, 5 + i * 20, -14, 16 + i * 20, -14, 11 + i * 20, 0, i * 20, 0));
      });
      repeat(4, (i) => f(W, 10 + i * 20, 36, 21 + i * 20, 36, 26 + i * 20, 48, 15 + i * 20, 48));
      l(L, 3, 19, 70, 82, 70);
      l(L, 3, 46, 58, 46, 81);
      break;
    case "\u{1F4DE}":
      a(N, "M31 7Q39 10 41 30L30 39Q36 55 60 68L72 57Q94 64 94 76Q89 92 74 93Q17 78 8 26Q8 12 31 7");
      s(B, 6, "M21 41Q34 65 55 75");
      break;
    case "\u{1F4FB}":
      l(S, 4, 22, 35, 77, 6);
      r(6, 28, 88, 57, R, 8);
      r(10, 30, 79, 8, P, 4);
      dot(34, 59, 22, K);
      dot(34, 59, 16, N);
      dot(34, 59, 10, S);
      r(60, 42, 27, 11, W, 3);
      r(70, 42, 4, 11, N);
      knob(65, 66);
      knob(81, 66);
      break;
    case "\u{1F4E1}":
      at(48, 50, 1, -0.76, () => {
        a(S, "M-44 -5H44Q37 30 0 30Q-37 30 -44 -5");
        l(S, 5, 0, -5, 0, -31);
        dot(0, -31, 8, R);
        l(A, 3, -38, 1, 38, 1);
      });
      f(N, 50, 92, 66, 62, 80, 92);
      break;
    case "\u{1F4E3}":
    case "\u{1F4E2}": {
      f(K, 26, 50, 42, 50, 48, 86, 33, 86);
      r(6, 38, 27, 23, N, 6);
      f(k === "\u{1F4E3}" ? Y : R, 20, 34, 75, 14, 75, 83, 20, 65);
      e(75, 49, 14, 35, k === "\u{1F4E3}" ? O : R);
      e(77, 49, 10, 28, C);
      e(75, 49, 6, 9, S);
      l(W, 3, 30, 39, 56, 30);
      break;
    }
    case "\u{1F3A4}":
    case "\u{1F399}":
      if (k === "\u{1F3A4}") {
        at(51, 49, 1, 0.77, () => {
          f(N, -12, -15, 12, -15, 7, 53, -7, 53);
          r(-11, 3, 22, 6, Y);
          dot(0, -26, 23, S);
          dot(0, -28, 20, L);
          repeat(3, (i) => l(S, 2, -14, -37 + i * 8, 14, -37 + i * 8));
        });
      } else {
        l(N, 6, 50, 66, 50, 89);
        r(29, 86, 42, 8, N, 4);
        s(N, 6, "M20 37V47A30 26 0 0 0 80 47V37");
        r(31, 7, 38, 54, S, 18);
        repeat(4, (i) => l(A, 4, 39, 20 + 8 * i, 61, 20 + 8 * i));
      }
      break;
    case "\u{1F3A7}":
      s(N, 9, "M14 57Q13 12 50 12Q87 12 86 57");
      for (let x of [6, 70]) {
        r(x, 46, 24, 39, B, 10);
        r(x < 30 ? 22 : 68, 44, 10, 43, N, 4);
      }
      break;
    case "\u{1F3AE}":
      a(N, "M8 51Q12 12 35 25H66Q89 15 94 65C99 97 82 92 66 68H34Q-5 113 8 51");
      dot(29, 47, 16, D);
      l(F, 6, 19, 47, 39, 47);
      l(F, 6, 29, 37, 29, 57);
      dot(67, 51, 6, Y);
      dot(79, 41, 6, R);
      break;
    case "\u{1F5A8}":
      r(23, 6, 54, 35, N, 3);
      r(28, 10, 44, 28, W);
      r(8, 29, 84, 47, S, 8);
      dot(78, 42, 4, Y);
      r(18, 54, 64, 14, N, 5);
      r(24, 60, 52, 32, F);
      repeat(3, (i) => r(30, 66 + i * 7, 34 - i * 3, 3, B));
      break;
    case "\u{1F3BC}":
      repeat(5, (i) => l(L, 2, 9, 29 + i * 10, 92, 29 + i * 10));
      s(D, 6, "M37 62C25 51 56 44 54 61C50 82 14 77 20 53C23 39 54 29 42 11Q26 8 36 40L44 82Q42 94 31 87");
      e(72, 54, 10, 7, R);
      l(R, 4, 80, 53, 80, 23, 91, 28);
      break;
    case "\u{1F3B9}":
      r(5, 23, 90, 56, N, 5);
      repeat(8, (i) => r(8 + i * 10.6, 34, 9, 42, W, 1));
      for (let i of [1, 2, 4, 5, 6]) r(4 + i * 10.6, 30, 7, 27, N, 2);
      l(R, 3, 10, 29, 89, 29);
      break;
    case "\u{1F3B8}":
    case "\u{1F3BB}": {
      const violin = k === "\u{1F3BB}";
      at(48, 52, 1, 0.77, () => {
        a(violin ? M : O, "M-22 5Q-19 -9 0 -9Q19 -9 22 5Q10 12 21 22C50 57 -50 57 -21 22Q-10 12 -22 5");
        e(0, 22, 11, 11, K);
        r(-6, -43, 12, 66, K);
        r(-8, -55, 16, 19, M, 4);
        r(-13, 32, 26, 6, K, 2);
        for (let x of [-3, 0, 3]) l(C, 1, x, -46, x, 32);
        for (let y of [-50, -44]) for (let x of [-9, 9]) dot(x, y, 3, Y);
      });
      if (violin) {
        l(K, 4, 9, 13, 87, 87);
        l(H, 2, 11, 19, 83, 87);
      }
      break;
    }
    case "\u{1F941}":
      r(13, 39, 74, 43, R, 4);
      e(50, 78, 37, 10, O);
      repeat(4, (i) => l(C, 3, 14 + i * 18, 42, 23 + i * 18, 80, 32 + i * 18, 42));
      e(50, 40, 38, 13, Y);
      e(50, 39, 34, 9, W);
      for (let x of [-1, 1]) {
        let y = 31 + x * wave * 6;
        l(M, 4, 50 + 38 * x, 8, 50 + 10 * x, y);
        dot(50 + 10 * x, y, 5, K);
      }
      break;
    case "\u{1F3BA}":
      s(O, 9, "M19 37H59Q77 38 75 60Q72 75 52 75H26Q5 75 14 54H62");
      for (let x of [29, 42, 55]) l(Y, 6, x, 26, x, 60);
      f(Y, 52, 46, 88, 20, 88, 84, 52, 61);
      e(87, 52, 9, 32, O);
      r(7, 30, 12, 16, M, 4);
      break;
    case "\u{1FA88}":
      at(50, 50, 1, 0.76, () => {
        r(-7, -55, 14, 110, H, 4);
        r(-9, -42, 18, 7, M);
        repeat(6, (i) => dot(0, -19 + i * 11, 3, K));
      });
      break;
    // Time, money and keepsakes.
    case "\u{1F552}":
    case "\u{1F553}":
    case "\u{1F559}":
    case "\u{1F558}":
    case "\u{1F55B}":
    case "\u{1F550}":
    case "\u23F0":
    case "\u{1F570}":
    case "\u231A":
    case "\u23F1":
    case "\u{1F9ED}": {
      const watch = k === "\u231A", alarm = k === "\u23F0", stop = k === "\u23F1", clock2 = k === "\u{1F570}";
      if (watch) {
        r(32, 1, 36, 98, M, 5);
        r(38, 2, 23, 96, K, 3);
        r(75, 43, 12, 13, N, 3);
      }
      if (alarm) {
        for (let i of [-1, 1]) {
          l(N, 7, 50 + i * 21, 74, 50 + i * 30, 92);
          at(50 + i * 29, 20, 1, i * 0.72, () => {
            r(-3, -17, 6, 6, N);
            e(0, 0, 18, 13, R);
            l(K, 4, -18, 3, 18, 3);
          });
        }
      }
      if (clock2) {
        a(M, "M20 90V35A30 30 0 0 1 80 35V90Z");
        r(12, 85, 76, 10, K, 3);
        r(40, 56, 20, 28, K, 4);
        l(Y, 3, 50, 57, 50, 72);
        dot(50, 74, 6, Y);
      }
      if (stop) {
        r(46, 7, 8, 16, S);
        r(40, 3, 20, 10, R, 2);
        l(S, 8, 73, 27, 82, 18);
      }
      at(50, clock2 ? 34 : stop ? 57 : 50, clock2 ? 0.62 : watch ? 0.77 : alarm || stop ? 0.87 : 1, 0, () => {
        dot(0, 0, 43, k === "\u{1F9ED}" ? M : alarm ? R : N);
        dot(0, 0, 37, W);
        repeat(12, (i) => at(0, 0, 1, Math.PI * i / 6, () => r(-1.6, -34, 3.2, i % 3 ? 4 : 8, S)));
        if (k === "\u{1F9ED}") {
          at(0, 0, 1, 0.5 + 0.3 * wave, () => {
            f(R, -8, 0, 0, -30, 8, 0);
            f(B, -8, 0, 0, 30, 8, 0);
          });
        } else {
          const hour = has(/two hours/i) ? 2 : { "\u{1F550}": 1, "\u{1F559}": 10, "\u{1F553}": 4, "\u{1F558}": 9, "\u{1F55B}": 12, "\u{1F552}": 3 }[k] || 10;
          at(0, 0, 1, hour * Math.PI / 6, () => l(D, 6, 0, 1, 0, -20));
          at(0, 0, 1, stop ? turn : hour === 12 ? 0.02 : clock2 || alarm || watch ? 1 : 0, () => l(R, 4, 0, 3, 0, -28));
        }
        dot(0, 0, 5, Y);
      });
      break;
    }
    case "\u23F3":
    case "\u231B":
      a(A, "M23 13H77C80 38 60 41 55 50C60 60 80 64 77 89H23C20 64 40 60 45 50C40 41 20 38 23 13");
      f(Y, 29 + 18 * t, 22 + 20 * t, 71 - 18 * t, 22 + 20 * t, 50, 49);
      l(Y, 2, 50, 44, 50, 83);
      f(Y, 28, 83, 50, 81 - t * 21, 72, 83);
      for (let y of [8, 83]) r(15, y, 70, 10, M, 3);
      break;
    case "\u{1F4B0}":
    case "\u{1FA99}":
    case "\u{1F4B4}":
    case "\u{1F4B5}":
    case "\u{1F4B8}":
    case "\u{1F4B3}":
    case "\u{1FAAA}": {
      const money = k === "\u{1F4B0}", coin = k === "\u{1FA99}", flying = k === "\u{1F4B8}";
      if (money) {
        a(Y, "M37 25L27 8Q38 3 49 9Q65 4 73 7L64 26C110 85 81 93 50 93C11 93 -4 75 37 25");
        a(O, "M26 43Q-1 97 81 81Q72 100 27 91Q1 85 26 43");
        l(K, 6, 36, 26, 63, 26);
      } else if (coin) {
        dot(50, 50, 43, O);
        dot(50, 48, 42, Y);
        dot(50, 48, 34, C);
        dot(50, 48, 30, Y);
        gloss(40, 12, 15);
      } else if (k === "\u{1F4B3}" || k === "\u{1FAAA}") {
        r(4, 19, 92, 62, B, 8);
        r(4, 29, 92, 10, N);
        r(13, 49, 20, 16, Y, 3);
        if (k === "\u{1FAAA}") {
          dot(23, 54, 7, C);
          e(23, 66, 12, 6, C);
        }
        l(F, 4, 42, 50, 83, 50);
        l(A, 4, 42, 62, 66, 62);
        break;
      } else {
        if (flying) {
          for (let i of [-1, 1]) at(50 + i * 29, 45, 1, i * (0.25 - 0.54 * wave), () => {
            g.scale(i, 1);
            a(A, "M-10 8Q31 -5 10 -37Q-12 -21 -10 8");
            s(W, 4, "M0 -3L9 -22");
          });
        }
        r(5, 24, 90, 56, k === "\u{1F4B4}" ? V : G, 5);
        r(9, 29, 82, 46, C, 3);
        r(14, 34, 72, 36, k === "\u{1F4B4}" ? "#b6a8c9" : "#8bb667", 3);
        for (let x of [23, 77]) dot(x, 52, 5, W);
        e(50, 52, 18, 22, C);
      }
      at(50, money ? 60 : 51, coin ? 1 : money ? 0.81 : 0.56, 0, () => {
        if (k === "\u{1F4B4}") {
          l(K, 6, -17, -19, 0, 0, 17, -19);
          l(K, 6, 0, 0, 0, 21);
          for (let y of [3, 12]) l(K, 4, -14, y, 14, y);
        } else {
          s(money || coin ? K : G, 6, "M12 -13C-12 -29 -22 -4 -1 0C25 3 11 29 -13 14");
          l(money || coin ? K : G, 4, 0, -24, 0, 24);
        }
      });
      break;
    }
    case "\u{1F511}":
    case "\u{1F5DD}":
    case "\u{1F510}":
    case "\u{1F512}":
    case "\u{1F513}": {
      const lock = "\u{1F510}\u{1F512}\u{1F513}".includes(k);
      if (lock) {
        const y = k === "\u{1F513}" ? 24 : 39;
        s(S, 10, "M30 46V" + y + "a20 18 0 0 1 40 0v7");
        r(17, 40, 66, 48, Y, 9);
        r(17, 69, 66, 19, O, 7);
        dot(50, 58, 8, N);
        f(N, 47, 59, 53, 59, 57, 77, 43, 77);
      }
      if (!lock || k === "\u{1F510}") at(lock ? 73 : 50, lock ? 72 : 51, lock ? 0.5 : 1, 0.78, () => {
        const c = k === "\u{1F5DD}" ? M : lock ? N : O;
        dot(0, -29, 22, c);
        dot(0, -29, 12, W);
        r(-7, -12, 14, 66, c, 3);
        r(-2, 29, 21, 9, c);
        r(1, 45, 21, 9, c);
        l(lock ? A : Y, 4, -3, -9, -3, 47);
        s(lock ? A : Y, 4, "M-15 -30A15 15 0 0 1 15 -30");
      });
      break;
    }
    case "\u{1F48E}":
    case "\u{1F48D}":
      if (k === "\u{1F48D}") {
        dot(50, 61, 32, O);
        dot(50, 58, 31, Y);
        dot(50, 58, 23, W);
      }
      at(50, k === "\u{1F48D}" ? 23 : 49, k === "\u{1F48D}" ? 0.57 : 1, 0, () => {
        f(B, -45, -14, -27, -32, 27, -32, 45, -14, 0, 39);
        f(A, -45, -14, -27, -32, 27, -32, 45, -14);
        f("#d7f9fa", -22, -14, 0, -32, 22, -14);
        f("#64adc3", -22, -14, 22, -14, 0, 39);
        f(W, -45, -14, -27, -32, -22, -14);
      });
      star(82, 24, 0.6 + wave * 0.3);
      break;
    case "\u{1F4FF}":
      s(M, 3, "M14 42A36 30 0 1 1 86 42A36 30 0 1 1 14 42");
      repeat(16, (i) => dot(50 + 36 * Math.cos(i * Math.PI / 8), 42 + 30 * Math.sin(i * Math.PI / 8), 6, i % 3 ? V : R));
      f(Y, 50, 71, 62, 95, 38, 95);
      break;
    case "\u{1F397}":
    case "\u{1F380}":
      if (k === "\u{1F397}") {
        s(O, 13, "M23 85L61 42Q76 10 50 10Q25 10 37 41L77 86");
        l(Y, 11, 36, 44, 74, 85);
      } else {
        f(R, 49, 39, 36, 88, 25, 79, 13, 82);
        f(R, 49, 39, 64, 88, 75, 79, 87, 82);
        a(P, "M50 40Q0 -19 10 57Q14 68 50 47Q98 78 91 29Q89 -3 50 40");
        r(40, 30, 20, 24, R, 7);
      }
      break;
    case "\u{1F3F7}":
    case "\u{1F516}":
    case "\u{1F3AB}":
    case "\u{1F39F}":
      if (k === "\u{1F516}") {
        f(R, 28, 9, 72, 9, 72, 92, 50, 75, 28, 92);
        star(50, 34, 1.3);
      } else if (k === "\u{1F3F7}") {
        s(M, 4, "M67 25C97 -3 98 19 75 30");
        f(O, 6, 58, 51, 14, 81, 18, 85, 47, 40, 92);
        dot(68, 30, 7, C);
        l(W, 5, 24, 56, 47, 34);
        l(W, 4, 32, 64, 47, 49);
      } else at(50, 50, 1, -0.24, () => {
        a(k === "\u{1F3AB}" ? Y : P, "M-44 -27H44V-7Q32 0 44 7V27H-44V7Q-32 0 -44 -7Z");
        repeat(6, (i) => r(17, -25 + i * 9, 3, 5, N));
        l(K, 4, -34, -15, 9, -15);
        l(K, 3, -33, -5, -2, -5);
        l(K, 3, -33, 6, 6, 6);
      });
      break;
    case "\u{1F514}":
    case "\u{1F515}":
    case "\u{1F6CE}":
      if (k === "\u{1F6CE}") {
        r(6, 65, 88, 12, N, 4);
        r(46, 26, 8, 17, S);
        r(38, 20, 24, 8, L, 4);
        a(Y, "M12 65A38 32 0 0 1 88 65");
        s(C, 4, "M24 54Q29 44 42 42");
      } else at(50, 46, 1, 0.18 * wave, () => {
        dot(0, -32, 10, M);
        dot(0, 31, 12, O);
        a(Y, "M-36 24Q-23 15 -24 -9A24 23 0 0 1 24 -9Q23 16 36 24Z");
        r(-38, 21, 76, 9, O, 5);
        s(C, 5, "M-15 0Q-17 -19 -3 -22");
        if (k === "\u{1F515}") l(R, 8, -36, -30, 36, 40);
      });
      break;
    // A small wardrobe, with the same fabrics as the four children.
    case "\u{1F455}":
    case "\u{1F45A}":
    case "\u{1F9E5}":
    case "\u{1F454}":
    case "\u{1F94B}":
    case "\u{1F457}":
    case "\u{1FA71}": {
      const dress = k === "\u{1F457}", suit = k === "\u{1FA71}", jacket = k === "\u{1F9E5}", karate = k === "\u{1F94B}", tie = k === "\u{1F454}";
      if (suit) {
        a(R, "M22 11L35 9Q48 45 65 9L78 11Q65 51 80 70Q61 72 55 90H45Q38 72 20 70Q35 51 22 11");
        l(W, 4, 30, 49, 70, 49);
        break;
      }
      const c = paintFor(dress ? "dress" : tie ? "tie" : jacket ? "(?:jacket|coat)" : "(?:shirt|sweater|uniform)", dress ? R : karate ? F : tie ? A : jacket ? O : k === "\u{1F45A}" ? P : B);
      if (jacket || karate || tie || has(/sweater|wool/i)) {
        f(c, 27, 16, 14, 22, 3, 70, 20, 76, 30, 49, 70, 49, 80, 76, 97, 70, 86, 22, 73, 16);
        l(K, 3, 7, 66, 19, 70);
        l(K, 3, 81, 70, 93, 66);
      } else {
        f(c, 31, 13, 20, 17, 3, 39, 20, 54, 36, 37, 64, 37, 80, 54, 97, 39, 80, 17, 69, 13);
      }
      a(c, "M22 17L38 10Q50 25 62 10L78 17L73 44V85H27V44Z");
      if (dress) {
        f(c, 32, 42, 68, 42, 89, 87, 11, 87);
        r(28, 40, 44, 8, Y);
        for (let x of [25, 48, 70]) dot(x, 74, 4, P);
      } else if (tie || karate) {
        f(W, 35, 10, 50, 26, 65, 10, 75, 14, 59, 36, 50, 30, 41, 36, 25, 14);
        if (tie) f(B, 42, 26, 58, 26, 54, 35, 59, 68, 50, 77, 41, 68, 46, 35);
        else {
          l(N, 8, 26, 60, 74, 60);
          l(N, 6, 50, 60, 38, 82);
          l(N, 6, 50, 60, 61, 80);
          l(L, 4, 59, 28, 34, 53);
        }
      } else if (jacket) {
        a(R, "M35 25Q12 0 49 7Q90 1 66 25L50 36Z");
        l(C, 3, 50, 35, 50, 84);
        l(R, 5, 31, 64, 40, 56);
        l(R, 5, 60, 56, 69, 64);
      } else {
        l(C, 8, 28, 47, 72, 47);
        s(k === "\u{1F455}" ? D : R, 5, "M35 12Q50 34 65 12");
      }
      break;
    }
    case "\u{1F456}":
    case "\u{1FA73}":
      f(B, 22, 7, 78, 7, 88, k === "\u{1F456}" ? 91 : 65, 59, k === "\u{1F456}" ? 94 : 66, 50, 43, 41, k === "\u{1F456}" ? 94 : 66, 12, k === "\u{1F456}" ? 91 : 65);
      r(21, 8, 58, 10, D, 2);
      s(A, 3, "M24 29Q34 27 35 19M65 19Q66 27 76 29M50 18V35");
      knob(50, 13);
      for (let i of [-1, 1]) at(50 + i * (k === "\u{1F456}" ? 23 : 20), k === "\u{1F456}" ? 88 : 61, 1, -i * 0.1, () => r(-15, -5, 30, 10, A, 2));
      break;
    case "\u{1F45F}":
    case "\u{1F45E}":
    case "\u{1F462}":
    case "\u{1F97E}":
    case "\u{1F9E6}":
    case "\u26F8":
    case "\u{1F6FC}": {
      const sock = k === "\u{1F9E6}", boot = "\u{1F462}\u{1F9E6}\u{1F97E}".includes(k), roller = k === "\u{1F6FC}", ice = k === "\u26F8", sturdy = k === "\u{1F97E}";
      const c = sock ? R : k === "\u{1F462}" ? M : sturdy ? O : k === "\u{1F45E}" ? K : roller ? P : ice ? A : B;
      const h = boot ? sturdy ? 23 : 6 : ice || roller ? 20 : 34;
      if (ice) {
        l(S, 6, 27, 67, 27, 83, 69, 83, 69, 67);
        s(L, 5, "M8 85H77Q88 85 92 77");
      }
      if (roller) for (let x of [25, 51, 77]) {
        dot(x, 81, 10, N);
        dot(x, 81, 5, Y);
      }
      if (sock) {
        a(c, "M29 5H70V52L88 66Q99 83 80 91Q66 97 29 70Z");
        r(27, 5, 45, 13, Y, 4);
        r(29, 23, 41, 7, W);
        a(P, "M29 51Q43 51 43 79L29 70Z");
        break;
      }
      let shift = ice || roller ? 0 : 10;
      g.save();
      g.translate(0, shift);
      r(10, h, 39, 53 - h, c, 3);
      a(c, "M11 43L47 34Q57 50 80 52Q95 54 95 69L8 70Z");
      if (!boot && !roller && !ice) {
        e(29, 32, 17, 7, N);
        a(C, "M20 38Q30 46 43 36Q30 57 20 38");
      }
      if (boot) {
        r(8, h, 43, 8, sturdy ? K : H, 3);
        r(9, 43, 40, 7, K);
        r(35, 42, 10, 8, Y, 2);
      }
      r(6, 65, 90, 9, boot ? K : C, 4);
      if (!boot) {
        l(Y, 3, 19, 60, 44, 60);
        for (let i = 0; i < 3; i++) l(W, 3, 45 + i * 6, 42 + i * 4, 37 + i * 6, 48 + i * 4);
      } else if (sturdy) repeat(6, (i) => r(8 + i * 15, 72, 9, 5, K));
      if (has(/dirty|muddy/i)) {
        for (let j of [18, 36, 55, 76]) e(j, 63 - j % 9, 6, 4, M);
      } else if (has(/shine|gloss|shiny/i)) {
        star(35, 21, 1);
        star(80, 40, 0.8);
      }
      g.restore();
      break;
    }
    case "\u{1FA74}":
      at(50, 50, 1, 0.38, () => {
        a(T, "M-22 -27C-19 -55 31 -52 25 -18L13 30Q-6 56 -20 30Z");
        l(Y, 9, -18, 9, 3, -15, 20, 7);
        dot(3, -15, 6, O);
      });
      break;
    case "\u{1F9E3}":
      s(R, 22, "M33 78Q28 47 69 35C103 10 19 3 21 30C23 51 79 29 71 83");
      l(Y, 7, 24, 68, 43, 71);
      l(Y, 7, 61, 66, 82, 64);
      for (let x of [25, 33, 41, 63, 71, 79]) l(M, 4, x, 86, x + 1, 93);
      break;
    case "\u{1F9E2}":
    case "\u{1F452}":
    case "\u{1FA96}":
    case "\u{1F393}":
    case "\u{1F451}":
      if (k === "\u{1F393}") {
        a(N, "M22 43H78V68Q50 88 22 68");
        f(D, 2, 37, 50, 15, 98, 37, 50, 60);
        l(Y, 3, 51, 37, 84, 49, 84, 70);
        r(80, 66, 9, 14, Y, 3);
        dot(50, 37, 5, Y);
      } else if (k === "\u{1F451}") {
        f(Y, 8, 29, 29, 47, 50, 14, 70, 47, 92, 29, 80, 78, 20, 78);
        r(18, 74, 64, 11, O, 5);
        for (let x of [9, 50, 91]) dot(x, x === 50 ? 14 : 28, 6, Y);
        f(R, 50, 39, 60, 53, 50, 67, 40, 53);
        dot(29, 60, 5, B);
        dot(71, 60, 5, B);
      } else {
        const hat = k === "\u{1F452}", helmet = k === "\u{1FA96}";
        if (hat) e(50, 66, 47, 14, H);
        if (helmet) s(K, 5, "M19 53Q29 110 77 53");
        a(hat ? Y : helmet ? G : R, "M11 60Q15 15 49 15Q85 15 89 60Q46 70 11 60");
        if (hat) {
          r(12, 49, 76, 13, R, 3);
          dot(67, 54, 9, P);
          dot(67, 54, 4, Y);
        } else if (helmet) {
          r(9, 51, 83, 10, "#405933", 4);
          s("#a2bc5a", 5, "M25 41Q30 26 45 26");
        } else {
          a(D, "M48 60Q91 51 98 65Q81 77 48 60");
          s(P, 4, "M50 16Q66 25 63 54");
          star(38, 37, 1);
          dot(48, 15, 5, K);
        }
      }
      break;
    case "\u{1F453}":
    case "\u{1F576}":
    case "\u{1F97D}":
    case "\u{1F93F}":
      if (k === "\u{1F97D}" || k === "\u{1F93F}") {
        r(5, 36, 90, 25, N, 4);
        r(12, 28, 76, 44, T, 14);
        r(17, 33, 66, 34, A, 9);
        f(T, 35, 70, 50, 52, 65, 70);
        l(W, 4, 29, 51, 40, 40);
        if (k === "\u{1F93F}") s(O, 6, "M50 78V85Q88 92 89 68V15");
      } else {
        l(K, 6, 9, 39, 24, 20);
        l(K, 6, 91, 39, 76, 20);
        l(K, 6, 39, 47, 61, 47);
        for (let x of [27, 73]) {
          dot(x, 52, 22, K);
          dot(x, 52, 17, k === "\u{1F576}" ? N : A);
          l("#ffffffab", 4, x - 10, 51, x - 2, 42);
        }
      }
      break;
    case "\u{1F9E4}":
    case "\u{1F94A}":
      at(50, 50, 1, -0.29, () => {
        if (k === "\u{1F9E4}") {
          a(T, "M-24 28V-28Q-25 -46 -5 -46Q14 -46 14 -28V-1Q42 -22 32 -2L14 29Z");
          r(-27, 24, 46, 16, Y, 5);
          repeat(5, (i) => r(-23 + 8 * i, 25, 3, 14, O));
        } else {
          r(-24, 15, 46, 30, K, 6);
          r(-19, 24, 36, 11, W, 3);
          r(-35, -37, 61, 59, R, 21);
          r(6, -6, 35, 23, "#bf3027", 11);
          s(P, 6, "M-25 -11Q-24 -27 -9 -27");
        }
      });
      break;
    case "\u{1F9F8}":
    case "\u{1F38E}":
    case "\u{1FA86}":
      if (k === "\u{1F9F8}") {
        for (let x of [26, 74]) {
          dot(x, 22, 13, M);
          dot(x, 22, 8, H);
          e(x, 58, 12, 10, H);
          e(x + 1, 79, 14, 14, M);
        }
        e(50, 67, 23, 24, M);
        e(50, 69, 14, 17, H);
        e(50, 33, 30, 24, H);
        for (let x of [39, 61]) dot(x, 30, 3, N);
        e(50, 42, 14, 10, C);
        e(50, 39, 5, 4, K);
        s(K, 2, "M43 44Q50 49 57 44");
        f(R, 35, 50, 50, 55, 65, 50, 65, 62, 50, 57, 35, 62);
      } else for (let x of k === "\u{1F38E}" ? [26, 74] : [50]) at(x, 50, k === "\u{1F38E}" ? 0.74 : 1, 0, () => {
        const c = x === 26 ? B : R;
        e(0, 16, 30, 29, c);
        dot(0, -16, 24, c);
        dot(0, -16, 19, C);
        a(K, "M-19 -17Q-20 -39 0 -35Q15 -35 19 -17L6 -21L0 -26L-9 -20Z");
        for (let i of [-1, 1]) dot(i * 7, -12, 2, N);
        star(0, 20, 1.3);
        if (k === "\u{1F38E}") r(-9, -48, 18, 12, Y, 3);
      });
      break;
    // Playground and games.
    case "\u26BD":
    case "\u{1F3C0}":
    case "\u26BE":
    case "\u{1F3D0}":
    case "\u{1F3C8}":
    case "\u{1F3B3}":
      at(50, 50, 1, k === "\u{1F3C8}" ? -0.65 : turn * 0.42, () => {
        if (k === "\u{1F3C8}") {
          a(M, "M-49 0Q0 -61 49 0Q0 61 -49 0");
          for (let x of [-28, 28]) l(C, 5, x, -17, x, 17);
          l(C, 3, -15, 0, 15, 0);
          for (let x of [-10, 0, 10]) l(C, 3, x, -5, x, 5);
          return;
        }
        dot(0, 0, 43, N);
        dot(0, 0, 40, k === "\u{1F3C0}" ? O : k === "\u{1F3B3}" ? V : W);
        if (k === "\u26BD") {
          repeat(5, (i) => at(0, 0, 1, i * Math.PI * 0.4, () => {
            f(N, -14, 5, 0, -15, 14, 5);
            l(N, 3, 0, -13, 0, -34);
            f(N, 0, -29, -12, -37, -5, -41, 5, -41, 12, -37);
          }));
        } else if (k === "\u{1F3C0}") {
          l(K, 4, 0, -40, 0, 40);
          l(K, 4, -40, 0, 40, 0);
          s(K, 4, "M-27 -31Q-3 0 -27 31M27 -31Q3 0 27 31");
        } else if (k === "\u26BE") {
          for (let i of [-1, 1]) {
            g.save();
            g.scale(i, 1);
            s(R, 3, "M28 -30Q5 0 28 30");
            for (let y of [-20, -10, 0, 10, 20]) l(R, 3, 12 + y * y * 0.012, y + 2, 22 + y * y * 0.012, y - 2);
            g.restore();
          }
        } else if (k === "\u{1F3B3}") {
          dot(-10, -23, 6, N);
          dot(8, -23, 6, N);
          dot(-3, -6, 6, N);
        } else repeat(3, (i) => at(0, 0, 1, i * 2 * Math.PI / 3, () => {
          a(i % 2 ? Y : B, "M0 0Q12 -26 39 -13Q46 6 34 22Q22 3 0 0");
          s(N, 3, "M0 0Q12 -26 39 -13");
        }));
        s("#ffffff65", 4, "M-33 -4Q-28 -28 -8 -31");
      });
      break;
    case "\u{1F3BE}":
    case "\u{1F3F8}":
      at(51, 50, 0.93, 0.65, () => {
        l(N, 8, 0, 18, 0, 54);
        l(M, 11, 0, 32, 0, 54);
        l(B, 4, -17, 5, 0, 22, 17, 5);
        e(0, -20, 28, 35, B);
        e(0, -20, 23, 30, W);
        for (let i of [-2, -1, 0, 1, 2]) {
          let a2 = i === 2 || i === -2 ? 15 : 21;
          l(L, 2, i * 8, -19 - a2 * 1.24, i * 8, -19 + a2 * 1.24);
          l(L, 2, -a2, -20 + i * 10, a2, -20 + i * 10);
        }
      });
      if (k === "\u{1F3BE}") {
        dot(75, 70, 18, "#90be26");
        s(W, 3, "M61 60Q75 66 66 84M82 55Q76 70 89 78");
      } else {
        f(A, 67, 85, 55, 56, 87, 54, 78, 85);
        l(W, 3, 67, 56, 72, 78);
        dot(73, 84, 9, O);
      }
      break;
    case "\u{1F3CF}":
      at(49, 51, 1, 0.73, () => {
        r(-6, -48, 12, 82, K, 5);
        r(-14, -6, 28, 55, H, 4);
        r(-5, 3, 10, 27, O);
        r(-6, -42, 12, 8, R);
      });
      dot(76, 75, 13, R);
      s(C, 2, "M67 67Q80 69 83 84");
      break;
    case "\u{1F6DE}":
    case "\u{1F6DF}":
      if (k === "\u{1F6DE}") {
        dot(50, 50, 45, N);
        dot(50, 50, 30, S);
        dot(50, 50, 25, L);
        repeat(6, (i) => at(50, 50, 1, turn * 0.65 + i * Math.PI / 3, () => {
          f(N, -6, -20, 6, -20, 1, -8, -2, -8);
          l(S, 3, -7, -38, 2, -35);
        }));
        dot(50, 50, 6, N);
      } else {
        s(R, 23, "M18 50A32 32 0 1 1 82 50A32 32 0 1 1 18 50");
        repeat(4, (i) => at(50, 50, 1, i * 1.571 + 0.78, () => f(F, -10, -44, 10, -44, 7, -20, -7, -20)));
      }
      break;
    case "\u{1F6F9}":
      r(12, 54, 13, 19, K, 3);
      r(75, 54, 13, 19, K, 3);
      for (let x of [18, 82]) dot(x, 71, 10, N);
      s(B, 9, "M4 38Q10 54 22 54H78Q90 54 96 38");
      l(Y, 5, 22, 50, 78, 50);
      break;
    case "\u{1F3BF}":
      at(50, 50, 1, 0.79, () => {
        for (let x of [-10, 10]) {
          l(R, 12, x, -48, x, 48);
          l(Y, 6, x, -36, x, -19);
          r(x - 7, -4, 14, 27, N, 4);
        }
      });
      l(S, 3, 22, 10, 86, 80);
      l(N, 8, 17, 5, 29, 18);
      l(S, 4, 83, 67, 74, 77);
      break;
    case "\u{1F3C1}":
    case "\u{1F6A9}":
    case "\u{1F3F4}":
    case "\u{1F3F3}":
    case "\u26F3": {
      if (k === "\u26F3") {
        e(50, 78, 47, 15, "#7da847");
        e(42, 77, 15, 5, N);
        dot(79, 78, 7, W);
      }
      const x = k === "\u26F3" ? 42 : 18, w = k === "\u26F3" ? 46 : 69;
      l(K, 5, x, 11, x, k === "\u26F3" ? 77 : 93);
      dot(x, 10, 5, Y);
      if (k === "\u{1F3C1}") repeat(4, (i) => repeat(6, (j) => r(x + 2 + j * 11, 14 + i * 11 + 3 * Math.sin(j + t * 4), 11.4, 11.3, (i + j) % 2 ? N : F)));
      else if (k === "\u26F3" || k === "\u{1F6A9}") f(R, x + 2, 13, x + w, 29 + 6 * wave, x + 2, 48);
      else {
        a(k === "\u{1F3F3}" ? F : N, "M20 14C44 4 67 25 90 13V53C68 66 44 42 20 55Z");
        s(S, 2, "M20 14C44 4 67 25 90 13");
      }
      break;
    }
    case "\u{1F945}":
      r(14, 35, 78, 45, "#addfd89c");
      for (let i = 0; i < 6; i++) l(S, 2, 15 + i * 12, 20, 24 + i * 12, 74);
      repeat(5, (i) => l(S, 2, 16, 27 + i * 11, 83, 27 + i * 11));
      l(R, 6, 9, 76, 9, 18, 81, 18, 81, 76);
      l(M, 4, 81, 18, 94, 74, 81, 76);
      break;
    case "\u{1F6DD}":
      l(B, 5, 9, 81, 27, 16, 44, 16);
      l(B, 5, 28, 83, 42, 21);
      repeat(4, (i) => l(B, 4, 25 - 4 * i, 29 + i * 14, 40 - 4 * i, 29 + i * 14));
      s(O, 14, "M32 25C66 19 48 79 91 77");
      s(Y, 5, "M32 21C66 15 48 75 91 73");
      break;
    case "\u{1FA81}":
      s(S, 2, "M49 64Q31 71 57 82Q75 91 45 95");
      f(O, 14, 26, 50, 3, 86, 26, 50, 72);
      f(Y, 14, 26, 50, 3, 50, 26);
      f(R, 50, 26, 86, 26, 50, 72);
      l(K, 2, 50, 3, 50, 72);
      l(K, 2, 14, 26, 86, 26);
      f(T, 39, 70, 61, 81, 61, 68, 39, 82);
      break;
    case "\u{1F388}":
      s(M, 2, "M49 66C29 79 67 81 43 97");
      e(50, 35, 30, 33, R);
      f(R, 50, 63, 44, 72, 56, 72);
      s(P, 7, "M31 35Q30 23 42 15");
      break;
    case "\u{1F3AF}":
      for (let i = 0; i < 5; i++) dot(45, 55, 44 - 9 * i, i % 2 ? W : R);
      l(N, 5, 45, 55, 88, 12);
      f(T, 68, 32, 67, 18, 85, 3, 85, 14, 97, 16, 82, 32);
      break;
    case "\u{1F3F9}":
      at(49, 51, 1, 0.72, () => {
        l(S, 2, -46, 12, 0, 42 - 22 * t, 46, 12);
        s(M, 6, "M-46 12Q0 -36 46 12");
        l(N, 4, 0, 39 - 22 * t, 0, -31 - 13 * t);
        f(N, 0, -51 - 9 * t, -11, -25 - 13 * t, 11, -25 - 13 * t);
      });
      break;
    case "\u{1F3A3}":
    case "\u{1FA9D}":
      if (k === "\u{1F3A3}") {
        l(M, 8, 9, 90, 25, 51);
        s(N, 4, "M23 54Q47 -13 71 25");
        l(S, 2, 71, 23, 71, 59);
        dot(33, 59, 10, B);
      }
      at(k === "\u{1F3A3}" ? 71 : 50, k === "\u{1F3A3}" ? 72 : 51, k === "\u{1F3A3}" ? 0.52 : 1, 0.12 * wave, () => {
        dot(19, -34, 9, S);
        dot(19, -34, 4, C);
        s(S, 8, "M19 -28V18C19 51 -29 47 -29 17V4");
        f(N, -32, -14, -11, 11, -34, 9);
      });
      break;
    case "\u{1F3C6}":
      s(O, 7, "M24 25Q-11 18 25 54L38 57M76 25Q111 18 75 54L62 57");
      a(Y, "M20 13H80Q79 54 55 62V73H45V62Q21 56 20 13");
      r(17, 10, 66, 9, O, 4);
      r(34, 70, 32, 7, O, 3);
      r(26, 77, 48, 14, K, 3);
      r(39, 80, 22, 8, H);
      s(C, 4, "M30 25L33 38");
      star(51, 36, 1.35);
      f(O, 49, 26, 60, 34, 50, 45, 41, 35);
      break;
    case "\u{1F3C5}":
    case "\u{1F947}":
    case "\u{1F948}":
    case "\u{1F949}":
    case "\u{1F396}": {
      f(R, 13, 7, 37, 7, 66, 51, 41, 51);
      f(B, 62, 7, 86, 7, 58, 55, 35, 55);
      const c = k === "\u{1F949}" ? M : k === "\u{1F948}" ? L : Y;
      dot(50, 64, 32, k === "\u{1F948}" ? S : O);
      dot(50, 63, 28, c);
      dot(48, 60, 22, "#ffffff33");
      if (k === "\u{1F947}") l(K, 6, 41, 55, 51, 47, 51, 77);
      else if (k === "\u{1F948}") s(N, 6, "M40 55C40 42 65 44 59 58L41 77H61");
      else if (k === "\u{1F949}") s(W, 6, "M40 51C58 40 70 61 49 62C71 61 57 85 40 74");
      else s(O, 5, "M50 46L54 57L67 58L57 67L60 78L50 72L38 78L42 66L32 58L45 57Z");
      break;
    }
    case "\u{1F3B2}":
      f(B, 8, 27, 46, 9, 92, 25, 92, 75, 53, 93, 8, 77);
      f(A, 8, 27, 46, 9, 92, 25, 53, 43);
      f(T, 8, 27, 53, 43, 53, 93, 8, 77);
      e(50, 26, 9, 6, R);
      for (let i of [-1, 1]) {
        dot(30 + i * 11, 59 + i * 8, 5, W);
        dot(73 - i * 9, 59 + i * 10, 4, W);
      }
      dot(30, 59, 4, W);
      break;
    case "\u265F":
      dot(49, 24, 20, N);
      s(S, 4, "M37 24Q37 16 47 13");
      f(N, 41, 38, 57, 38, 71, 78, 26, 78);
      r(29, 41, 40, 10, D, 4);
      r(18, 75, 62, 16, N, 6);
      break;
    case "\u{1F0CF}":
      at(50, 50, 1, 0.18, () => {
        r(-30, -42, 60, 84, N, 6);
        r(-27, -39, 54, 78, W, 4);
        a(R, "M0 20C-40 -11 -4 -25 0 -8C6 -26 40 -12 0 20");
        dot(-17, -29, 5, R);
        dot(17, 29, 5, R);
      });
      break;
    case "\u{1F3B0}":
      r(5, 23, 77, 59, R, 8);
      r(11, 32, 65, 36, C, 4);
      for (let x of [22, 43, 64]) l(R, 5, x - 6, 42, x + 6, 42, x - 4, 59);
      l(S, 5, 82, 58, 91, 58, 91, 28);
      dot(90, 20, 8, Y);
      r(29, 72, 25, 5, K);
      break;
    case "\u{1F9E9}":
      a(T, "M12 20H35C13 -5 77 -5 54 20H78V42C101 16 103 81 78 58V83H53C77 57 10 57 35 83H12V59C38 83 38 16 12 42Z");
      l("#94cf9e", 4, 20, 26, 42, 26);
      break;
    // Tools and mechanisms.
    case "\u2699":
      if (has(/\b(?:machinery|machines?|engine|system|motor|transmission)\b/i)) {
        r(5, 16, 88, 70, S, 7);
        r(12, 22, 76, 52, F, 5);
        for (let i of [14, 62]) r(i, 82, 22, 10, N, 2);
        for (let i of [0, 1, 2]) dot(19 + i * 10, 80, 3, [Y, G, R][i]);
        if (has(/engine|motor|transmission/i)) repeat(4, (i) => r(19 + i * 17, 7, 10, 13, N, 2));
        for (let i of [0, 1]) at(35 + i * 30, 43 + i * 13, i ? 0.38 : 0.52, i ? -0.4 - 2 * t : 0.6 + t, () => {
          repeat(8, (j) => at(0, 0, 1, j * 0.785, () => r(-9, -44, 18, 14, N, 2)));
          dot(0, 0, 35, i ? O : D);
          dot(0, 0, 23, i ? Y : A);
          dot(0, 0, 11, W);
        });
        break;
      }
      at(50, 50, 1, 0.95 * t, () => {
        repeat(8, (i) => at(0, 0, 1, i * Math.PI / 4, () => {
          r(-8, -45, 16, 18, S, 2);
          r(-8, -45, 16, 6, L, 2);
        }));
        dot(0, 1, 36, D);
        dot(0, -1, 33, S);
        dot(0, -2, 24, A);
        dot(0, 0, 21, D);
        dot(0, 0, 14, W);
        repeat(4, (i) => at(0, 0, 1, i * 1.571, () => dot(0, -29, 3, L)));
      });
      break;
    case "\u{1F6E0}":
    case "\u2692":
    case "\u{1F527}":
    case "\u{1F528}":
    case "\u26CF":
    case "\u{1FA93}":
    case "\u{1FA9B}":
    case "\u{1F52A}":
    case "\u{1FA9A}":
    case "\u2694": {
      if (k === "\u{1F6E0}" && has(/\bhammers?\b/i)) return props("\u{1F528}", p, t);
      if (k === "\u{1F6E0}" && has(/\b(?:office|paperwork|work)\b/i) && !has(/\b(?:tools?|maintenance|repairs?)\b/i)) return props("\u{1F4BC}", p, t);
      const pair = "\u2692\u{1F6E0}\u2694".includes(k);
      for (let i of pair ? [1, -1] : [1]) at(50, 50, pair ? 0.89 : 1, i * 0.75, () => {
        if (k === "\u{1F527}" || k === "\u{1F6E0}" && i < 0) {
          a(S, "M-7 -14Q-33 -36 -11 -51V-28H9V-48Q34 -32 7 -14V39Q5 53 -7 40Z");
          l(L, 4, -3, -14, -3, 34);
          dot(0, 39, 9, S);
          dot(0, 39, 4, F);
        } else if (k === "\u{1F52A}" || k === "\u2694" || k === "\u{1FA9A}" || k === "\u{1FA9B}") {
          const knife = k === "\u{1F52A}", saw = k === "\u{1FA9A}";
          if (saw) {
            f(L, -15, 18, -4, -48, 11, -48, 16, 18);
            repeat(6, (i2) => f(S, -5 - 2 * i2, -45 + i2 * 10, -11 - 2 * i2, -43 + i2 * 10, -6 - 2 * i2, -38 + i2 * 10));
            r(-19, 15, 38, 28, O, 6);
            r(-11, 22, 22, 12, K, 4);
          } else if (k === "\u{1FA9B}") {
            r(-4, -42, 8, 46, L);
            f(S, -5, -53, 5, -53, 4, -36, -4, -36);
            r(-11, -1, 22, 50, B, 8);
            r(-12, -1, 24, 8, D);
            l(A, 3, -4, 13, -4, 37);
          } else {
            f(L, -7, -51, knife ? 15 : 7, -18, knife ? 16 : 7, 17, -7, 17);
            l(W, 3, -4, -33, -4, 13);
            r(-7, 15, 14, 34, K, 3);
            dot(0, 24, 2, H);
            dot(0, 40, 2, H);
            if (!knife) r(-16, 13, 32, 6, Y, 3);
          }
        } else {
          r(-6, -34, 12, 83, M, 3);
          r(-6, 3, 4, 42, H, 2);
          if (k === "\u26CF" || k === "\u2692" && i < 0) a(S, "M-39 -11Q0 -61 39 -11Q-2 -30 -39 -11");
          else if (k === "\u{1FA93}") {
            a(D, "M-16 -36Q10 -32 28 -37Q39 -24 29 -7Q10 -19 -17 -18Z");
            s(L, 5, "M29 -37Q36 -21 29 -8");
          } else {
            a(S, "M-25 -42H11Q28 -39 30 -20Q14 -32 6 -18H-6L-10 -23H-25Z");
            r(-30, -44, 10, 24, N, 2);
            gloss(-13, -37, 18);
          }
        }
      });
      break;
    }
    case "\u{1F9F0}":
      s(K, 7, "M31 34V19H69V34");
      r(6, 32, 88, 52, "#ae302a", 6);
      r(6, 29, 88, 27, R, 6);
      r(10, 54, 80, 4, K);
      for (let x of [19, 70]) {
        r(x, 49, 12, 15, L, 2);
        r(x + 2, 52, 8, 3, W);
      }
      gloss(13, 36, 34);
      break;
    case "\u{1F6E1}":
      a(D, "M50 5Q70 18 92 16Q95 79 50 96Q5 79 8 16Q30 18 50 5");
      a(Y, "M50 9Q69 21 87 20Q88 74 50 91Q12 74 13 20Q33 21 50 9");
      a(B, "M50 17Q64 26 80 26Q79 67 50 83Q22 66 20 26Q35 26 50 17");
      a("#9dd8f667", "M50 17V83Q22 66 20 26Q35 26 50 17");
      star(50, 48, 1.5);
      break;
    case "\u{1F9F2}":
      at(50, 50, 1, 0.58, () => {
        s(R, 18, "M-27 -34V3A27 27 0 0 0 27 3V-34");
        for (let x of [-36, 18]) r(x, -41, 18, 19, S, 2);
      });
      break;
    case "\u{1F529}":
      at(50, 50, 1, 0.72, () => {
        r(-11, -39, 22, 79, S, 4);
        repeat(8, (i) => l(L, 4, -11, -24 + 8 * i, 10, -28 + i * 8));
        r(-24, -45, 48, 17, N, 4);
        gloss(-17, -39, 26);
        f(D, -20, -8, 15, -8, 25, 2, 15, 15, -17, 15, -25, 3);
      });
      break;
    case "\u{1FA9C}":
      at(50, 50, 1, 0.17, () => {
        for (let x of [-25, 17]) r(x, -45, 8, 90, M, 2);
        repeat(5, (i) => {
          r(-17, -34 + i * 16, 34, 7, H);
          dot(-21, -31 + i * 16, 2, K);
          dot(21, -31 + i * 16, 2, K);
        });
      });
      break;
    case "\u{1FAA4}":
      f(M, 7, 49, 66, 36, 94, 70, 34, 88);
      f(H, 8, 49, 66, 36, 94, 63, 32, 82);
      f(Y, 52, 56, 67, 42, 79, 52, 69, 65);
      s(N, 5, "M35 64L24 22L65 13L73 52");
      l(S, 3, 31, 36, 68, 27);
      break;
    case "\u26D3":
    case "\u{1F517}": {
      let n = k === "\u{1F517}" ? 2 : 3;
      at(50, 50, 1, -0.73, () => {
        repeat(n, (i) => at((i - (n - 1) / 2) * (n === 2 ? 37 : 30), 0, n === 2 ? 1 : 0.71, 0, () => {
          s(i % 2 ? D : S, 10, "M-12 -14H12A14 14 0 0 1 12 14H-12A14 14 0 0 1 -12 -14Z");
          l(A, 3, -14, -16, 10, -16);
        }));
      });
      break;
    }
    case "\u{1F4CE}":
      at(50, 50, 1, 0.65, () => s(S, 6, "M-18 12V-25A18 18 0 0 1 18 -25V27A15 15 0 0 1 -12 27V-22A9 9 0 0 1 6 -22V18"));
      break;
    case "\u{1F50B}":
    case "\u{1FAAB}":
      r(40, 5, 20, 13, N, 3);
      r(25, 13, 50, 78, S, 6);
      r(29, 18, 42, 68, W, 4);
      if (k === "\u{1FAAB}") r(33, 72, 34, 11, R, 2);
      else repeat(4, (i) => r(33, 21 + i * 16, 34, 13, G, 2));
      f(k === "\u{1FAAB}" ? R : Y, 54, 27, 35, 56, 48, 56, 44, 73, 65, 44, 52, 44);
      break;
    case "\u{1F50C}":
      s(K, 6, "M48 60Q34 73 21 73T7 92");
      at(52, 48, 1, 0.68, () => {
        for (let x of [-15, 9]) r(x, -41, 7, 27, S, 3);
        r(-24, -18, 48, 39, N, 11);
        r(-26, -18, 52, 10, S, 4);
        r(-8, 17, 16, 18, D, 4);
        gloss(-14, 1, 20);
      });
      break;
    case "\u{1F526}":
      at(50, 50, 1, 0.77, () => {
        r(-12, -21, 24, 66, D, 6);
        f(N, -21, -41, 21, -41, 12, -10, -12, -10);
        r(-23, -43, 46, 10, S, 3);
        r(-19, -44, 38, 4, Y, 2);
        dot(0, 4, 6, R);
        gloss(-6, 30, 12);
      });
      break;
    case "\u{1F9EF}":
      s(N, 6, "M34 17Q15 20 20 56");
      l(K, 7, 38, 14, 70, 7);
      r(33, 13, 30, 16, S, 3);
      r(31, 23, 42, 69, R, 12);
      r(30, 45, 44, 29, W);
      r(44, 50, 17, 18, O);
      r(34, 85, 36, 9, K, 3);
      break;
    case "\u{1F6A8}":
      r(12, 72, 76, 13, N, 5);
      a(R, "M19 71V52A31 29 0 0 1 81 52V71");
      r(35, 43, 31, 27, O, 9);
      r(34 + 12 * wave, 44, 18, 20, Y, 5);
      for (let i of [-1, 1]) l(O, 5, 50 + i * 28, 20, 50 + i * 37, 10);
      l(O, 5, 50, 14, 50, 4);
      break;
    case "\u{1F4A3}":
      s(M, 5, "M62 37Q49 17 70 17L78 19");
      dot(44, 58, 35, N);
      r(49, 18, 20, 16, D, 2);
      s(S, 6, "M20 53Q23 40 36 35");
      star(80, 19, 1 + 0.45 * wave);
      break;
    case "\u{1F52B}":
      r(20, 31, 69, 31, T, 8);
      r(7, 39, 23, 15, Y, 4);
      f(B, 60, 55, 80, 51, 88, 80, 68, 85);
      r(37, 23, 38, 14, O, 7);
      s(K, 4, "M48 59Q53 75 66 63");
      break;
    case "\u{1F50E}":
    case "\u{1F50D}":
    case "\u{1F52C}":
    case "\u{1F52D}":
      if (k === "\u{1F52C}") {
        s(S, 12, "M44 29Q83 33 78 59Q73 82 43 83");
        dot(68, 48, 10, N);
        dot(68, 48, 5, A);
        l(D, 8, 21, 66, 52, 66);
        r(17, 81, 69, 11, N, 3);
        at(40, 33, 1, 0.48, () => {
          r(-10, -16, 20, 34, B, 2);
          r(-13, -26, 26, 11, N, 2);
          r(-7, 17, 14, 10, S);
          gloss(-5, -10, 11);
        });
      } else if (k === "\u{1F52D}") {
        l(S, 5, 28, 91, 51, 42, 67, 91);
        at(50, 37, 1, -0.48, () => {
          r(-43, -6, 40, 12, S);
          r(-25, -12, 63, 24, B, 4);
          r(28, -17, 14, 34, N, 3);
          r(-24, -12, 5, 24, Y);
        });
      } else at(50, 50, 1, k === "\u{1F50E}" ? 0.77 : -0.77, () => {
        r(-7, 2, 14, 51, K, 6);
        r(-7, 16, 14, 8, H);
        dot(0, -18, 33, N);
        dot(0, -18, 27, A);
        s(W, 5, "M-20 -16Q-18 -36 -4 -37");
      });
      break;
    // Workshop, fine arts and stationery.
    case "\u{1F3A8}":
      a(H, "M45 9C5 9 -10 65 23 84C44 99 77 85 63 69C47 48 80 61 88 53Q104 13 45 9");
      for (let [x, y, c] of [[46, 25, B], [24, 38, R], [25, 61, G], [43, 73, Y], [69, 32, V]]) dot(x, y, 9, c);
      e(45, 49, 7, 9, C);
      break;
    case "\u{1F58C}":
    case "\u{1F58D}":
    case "\u{1FA84}":
      at(50, 50, 1, 0.79, () => {
        if (k === "\u{1FA84}") {
          r(-6, -44, 12, 92, N, 2);
          r(-6, -45, 12, 17, C, 2);
          star(0, -39, 1.4);
          star(27, -22, 0.65 + 0.45 * wave);
          star(-26, -14, 0.87);
        } else if (k === "\u{1F58D}") {
          r(-10, -40, 20, 86, R, 3);
          r(-10, -30, 20, 50, O);
          r(-10, 12, 20, 5, Y);
          f(R, -10, -40, 0, -53, 10, -40);
        } else {
          r(-6, -50, 12, 74, M, 5);
          r(-10, 7, 20, 17, S, 3);
          a(B, "M-9 23Q-24 44 -11 52Q23 41 9 23");
          a(T, "M-11 51Q0 43 15 34Q8 51 -11 51");
        }
      });
      break;
    case "\u{1F4CF}":
    case "\u{1F4D0}":
      if (k === "\u{1F4CF}") at(50, 50, 1, 0.78, () => {
        r(-11, -49, 22, 98, Y, 2);
        repeat(13, (i) => l(M, 2, -10, -43 + i * 7, i % 3 ? -5 : 1, -43 + i * 7));
        dot(4, 41, 3, C);
      });
      else {
        f(Y, 9, 8, 9, 89, 92, 89);
        f(W, 25, 46, 25, 75, 54, 75);
        repeat(9, (i) => {
          l(M, 2, 10, 26 + i * 7, 16, 26 + i * 7);
          l(M, 2, 24 + i * 7, 88, 24 + i * 7, 82);
        });
      }
      break;
    case "\u{1F4CD}":
    case "\u{1F4CC}":
      if (k === "\u{1F4CD}") {
        a(R, "M50 96Q17 62 17 39A33 33 0 0 1 83 39Q83 62 50 96");
        dot(50, 38, 14, W);
        s(P, 4, "M27 33Q30 18 46 15");
      } else at(48, 50, 1, 0.77, () => {
        f(S, -5, 7, 5, 7, 0, 58);
        f(R, -14, -31, 14, -31, 21, 6, -20, 6);
        r(-20, -42, 40, 13, "#b33029", 5);
        r(-28, -2, 56, 12, R, 5);
        l(P, 5, -8, -25, -10, -9);
      });
      break;
    case "\u{1F5D2}":
    case "\u{1F4C7}":
      sheet(50, 53, 0.95, 0, T);
      if (k === "\u{1F5D2}") repeat(5, (i) => r(26 + i * 12, 6, 5, 17, N, 3));
      else {
        r(24, 26, 23, 29, A, 3);
        dot(35, 36, 7, H);
        e(35, 51, 10, 6, B);
        r(79, 30, 8, 17, Y, 2);
      }
      break;
    case "\u{1F5DE}":
      at(50, 50, 1, 0.75, () => {
        r(-16, -43, 32, 86, L, 2);
        r(-11, -43, 21, 86, F);
        r(-16, -5, 32, 10, R);
        e(0, -43, 16, 5, W);
        e(-1, -43, 11, 3, S);
        repeat(3, (i) => l(S, 2, -9, -28 + i * 6, 8, -29 + i * 6));
      });
      break;
    case "\u{1F4E8}":
      f(A, 15, 71, 85, 71, 96, 91, 5, 91);
      r(10, 21, 80, 48, B, 4);
      f(W, 15, 25, 85, 25, 50, 51);
      f(R, 44, 41, 56, 41, 56, 66, 67, 66, 50, 82, 32, 66, 44, 66);
      break;
    case "\u{1F4EE}":
      r(42, 61, 16, 32, K);
      r(15, 18, 70, 55, R, 9);
      r(12, 16, 76, 12, "#c93432", 6);
      r(26, 32, 48, 8, N, 3);
      r(38, 46, 24, 18, W);
      l(R, 3, 43, 51, 57, 51);
      l(R, 3, 43, 55, 57, 55);
      l(R, 3, 50, 55, 50, 61);
      break;
    case "\u{1F5C4}":
    case "\u{1F5C3}":
    case "\u{1F5F3}":
    case "\u{1F4C1}":
    case "\u{1F4C2}":
    case "\u{1F5C2}":
      if (k === "\u{1F5C4}") {
        r(17, 5, 66, 90, S, 3);
        repeat(3, (i) => {
          r(22, 10 + i * 28, 56, 24, L, 2);
          r(40, 15 + i * 28, 20, 10, W, 2);
          r(43, 18 + i * 28, 14, 3, N, 1);
        });
      } else if (k === "\u{1F5F3}" || k === "\u{1F5C3}") {
        r(10, 42, 80, 44, D, 4);
        f(B, 10, 42, 19, 24, 80, 24, 90, 42);
        r(20, 31, 60, 6, N, 2);
        if (k === "\u{1F5F3}") {
          f(F, 37, 34, 27, 10, 59, 3, 66, 34);
          l(T, 4, 40, 17, 46, 23, 57, 12);
          l(W, 5, 39, 62, 47, 71, 64, 53);
        } else {
          r(30, 9, 41, 25, H, 3);
          r(24, 14, 37, 20, Y, 3);
          r(24, 21, 44, 13, C);
          r(34, 55, 32, 17, L, 3);
          r(40, 60, 20, 5, N, 2);
        }
      } else {
        r(7, 20, 33, 18, O, 5);
        r(6, 27, 78, 56, O, 4);
        if (k !== "\u{1F4C1}") {
          r(13, 33, 65, 45, W);
          if (k === "\u{1F5C2}") repeat(3, (i) => r(20 + i * 20, 24, 17, 28, [R, B, T][i], 3));
        }
        f(Y, 7, 84, k === "\u{1F4C1}" ? 7 : 21, 43, 96, 43, 82, 84);
        gloss(24, 48, 49);
      }
      break;
    case "\u{1FAA7}":
    case "\u{1F6C3}":
      if (k === "\u{1FAA7}") {
        r(45, 39, 10, 55, K, 2);
        at(50, 35, 1, -0.09, () => {
          r(-43, -25, 86, 50, M, 3);
          r(-39, -21, 78, 42, H, 2);
          l(K, 4, -24, -5, 24, -5);
          l(K, 4, -24, 6, 7, 6);
          dot(-34, 0, 2, K);
          dot(34, 0, 2, K);
        });
      } else {
        r(14, 42, 42, 46, B, 13);
        dot(35, 32, 18, H);
        r(14, 10, 43, 17, N, 3);
        dot(35, 17, 5, Y);
        r(48, 55, 47, 31, M, 4);
        r(65, 47, 13, 10, K, 3);
        r(5, 84, 91, 9, S);
      }
      break;
    case "\u{1F9EE}":
      r(8, 13, 84, 74, M, 5);
      r(15, 20, 70, 60, C);
      repeat(4, (i) => {
        let y = 27 + i * 15;
        l(K, 3, 15, y, 85, y);
        repeat(5, (j) => e(21 + j * 10 + (j > i ? 17 : 0), y, 5, 7, [R, B, O, T][i]));
      });
      break;
    case "\u{1F9F5}":
    case "\u{1F9F6}":
    case "\u{1FAA2}":
      if (k === "\u{1F9F5}") {
        r(22, 14, 56, 75, H, 5);
        r(27, 14, 46, 75, K);
        for (let y of [9, 78]) r(16, y, 68, 12, M, 5);
        r(21, 21, 58, 57, B, 7);
        repeat(5, (i) => l(A, 3, 24, 29 + 10 * i, 75, 25 + 10 * i));
        s(B, 3, "M68 37Q96 34 90 88");
      } else if (k === "\u{1F9F6}") {
        dot(47, 50, 39, R);
        repeat(4, (i) => s(P, 4, "M" + (12 + i * 8) + " " + (52 - i * 9) + "q20 2 42 35"));
        s(P, 4, "M49 36Q63 26 76 29M59 46Q68 38 82 39M68 56Q82 50 84 51");
        s(R, 4, "M31 81Q44 99 72 89Q91 78 94 93");
      } else {
        s(M, 12, "M7 79C53 51 88 20 59 12C30 3 15 54 46 70S84 67 85 43Q87 27 94 26");
        s(H, 6, "M7 77C53 49 88 18 59 10C30 1 15 52 46 68S84 65 85 41Q87 25 94 24");
        l(M, 10, 47, 49, 61, 34);
        l(H, 6, 49, 46, 61, 32);
      }
      break;
    case "\u2702":
      f(S, 28, 67, 86, 3, 81, 26, 39, 72);
      f(L, 71, 69, 14, 4, 20, 27, 61, 73);
      dot(50, 50, 5, K);
      for (let x of [27, 73]) {
        dot(x, 75, 17, R);
        dot(x, 75, 10, W);
      }
      break;
    case "\u{1FAA1}":
      s(R, 4, "M88 77C98 30 68 51 47 25Q25 2 7 41");
      at(49, 53, 1, -0.64, () => {
        f(S, -6, -33, 6, -33, 0, 54);
        s(S, 4, "M-4 -25V-42A4 5 0 0 1 4 -42V-25");
        r(-2, -42, 4, 11, C);
      });
      break;
    case "\u{1F383}":
      for (let i of [-1, 1]) e(50 + 20 * i, 55, 25, 34, O);
      e(50, 54, 28, 37, Y);
      r(44, 8, 11, 19, G, 5);
      f(K, 18, 52, 31, 36, 40, 52);
      f(K, 60, 52, 71, 36, 82, 52);
      a(K, "M22 60Q50 77 78 60Q51 98 22 60");
      r(44, 64, 9, 10, Y);
      break;
    // Daily life.
    case "\u{1F6D2}":
      for (let x of [37, 73]) {
        dot(x, 81, 10, N);
        dot(x, 81, 5, A);
      }
      l(S, 6, 6, 15, 18, 15, 30, 69, 83, 69);
      f(T, 21, 27, 95, 27, 86, 59, 28, 59);
      repeat(5, (i) => l(F, 3, 34 + i * 12, 33, 36 + i * 11, 54));
      l(F, 3, 30, 43, 88, 43);
      r(5, 10, 18, 8, R, 4);
      break;
    case "\u{1F9FA}":
      s(K, 6, "M21 45Q27 -12 50 31Q73 -12 79 45");
      f(M, 7, 38, 93, 38, 82, 85, 18, 85);
      repeat(6, (i) => l(H, 4, 17 + i * 13, 42, 24 + i * 10, 82));
      for (let y of [51, 64, 77]) l(H, 5, 19, y, 81, y);
      r(4, 32, 92, 10, M, 5);
      gloss(12, 35, 67);
      break;
    case "\u{1F9FD}":
      r(10, 29, 80, 52, T, 12);
      r(10, 21, 80, 52, Y, 12);
      repeat(8, (i) => dot(21 + i * 8, 34 + i * 17 % 31, i % 2 ? 4 : 6, O));
      for (let [x, y] of [[67, 21], [80, 34], [83, 12]]) dot(x, y, 9, A);
      break;
    case "\u{1F9FC}":
      r(9, 30, 82, 46, R, 17);
      r(9, 23, 82, 45, P, 17);
      s(W, 4, "M19 42Q18 32 32 31");
      repeat(4, (i) => {
        let x = 55 + i * 10, y = i % 2 ? 30 : 21;
        dot(x, y, 11 - i * 0.7, A);
        dot(x - 2, y - 4, 3, W);
      });
      break;
    case "\u{1F9F4}":
    case "\u{1FAD9}":
    case "\u{1F376}":
    case "\u{1F3FA}":
    case "\u26B1": {
      const soap = k === "\u{1F9F4}", sake = k === "\u{1F376}", jar = k === "\u{1FAD9}", urn = k === "\u26B1";
      if (soap) {
        r(36, 15, 26, 21, N, 3);
        l(S, 6, 49, 14, 49, 8, 69, 8);
        r(22, 26, 55, 66, T, 14);
        r(22, 46, 55, 28, F);
        dot(49, 60, 10, Y);
        gloss(33, 33, 27);
      } else if (jar) {
        r(20, 19, 60, 69, A, 14);
        r(26, 23, 48, 62, F, 8);
        r(19, 9, 62, 14, R, 4);
        l(W, 4, 31, 34, 31, 62);
      } else if (sake) {
        a(A, "M31 6H59C54 55 72 29 68 84Q65 96 21 89C12 41 38 50 31 6");
        r(28, 8, 34, 6, B);
        dot(44, 65, 15, W);
        r(39, 57, 10, 17, D);
        f(D, 64, 63, 95, 63, 88, 90, 71, 90);
        e(80, 64, 16, 5, W);
      } else {
        if (!urn) s(K, 6, "M30 31Q4 18 17 52Q21 65 33 63M70 31Q96 18 83 52Q79 65 67 63");
        a(urn ? V : M, "M31 18H69C58 36 105 41 67 81L70 89H30L33 81C-4 41 42 32 31 18");
        r(26, 12, 48, 11, urn ? Y : H, 4);
        if (urn) dot(50, 11, 7, O);
        l(Y, 5, 25, 45, 75, 45);
        l(Y, 5, 26, 64, 74, 64);
        l(H, 4, 29, 57, 40, 50, 50, 57, 60, 50, 71, 57);
      }
      break;
    }
    case "\u{1FAD6}":
      s(M, 7, "M68 40Q100 30 90 57Q86 69 72 67");
      a(T, "M22 50L3 25L13 25L33 40Q67 22 77 50Q89 88 48 89Q15 89 22 50");
      e(48, 34, 25, 7, G);
      dot(48, 24, 6, Y);
      s(A, 5, "M28 59Q24 75 47 79");
      star(53, 58, 1.1);
      break;
    case "\u{1F962}":
    case "\u{1F374}":
    case "\u{1F944}":
      if (k === "\u{1F962}") for (let x of [24, 38]) {
        l(M, 6, x, 8, x + 36, 90);
        l(R, 7, x, 8, x + 9, 28);
        l(Y, 7, x + 12, 35, x + 13, 38);
      }
      else {
        let x = k === "\u{1F374}" ? 70 : 50;
        r(x - 5, 31, 10, 62, S, 4);
        e(x, 27, 18, 23, L);
        s(W, 4, "M" + (x - 11) + " 26q1 -11 8 -13");
        if (k === "\u{1F374}") {
          r(21, 28, 10, 64, S, 4);
          for (let x2 of [14, 26, 38]) l(S, 5, x2, 9, x2, 35);
          r(12, 29, 28, 13, S, 6);
        }
      }
      break;
    case "\u{1F5D1}":
    case "\u{1FAA3}":
    case "\u{1F6E2}": {
      const bin = k === "\u{1F5D1}", oil = k === "\u{1F6E2}", c = oil ? B : bin ? S : R;
      if (oil) {
        r(18, 13, 64, 76, B, 5);
        e(50, 14, 32, 8, A);
        for (let y of [29, 63, 84]) r(15, y, 70, 7, D, 3);
        dot(61, 13, 5, S);
      } else {
        f(c, 16, 28, 84, 28, 75, 89, 25, 89);
        r(12, 23, 76, 10, c, 4);
        if (bin) {
          r(37, 12, 26, 12, N, 4);
          r(8, 21, 84, 10, N, 4);
          for (let x of [34, 50, 66]) l(L, 4, x, 41, x, 76);
        } else {
          e(50, 28, 37, 8, K);
          s(S, 5, "M19 36C17 -1 83 -1 81 36");
          l(P, 5, 27, 43, 31, 72);
        }
      }
      break;
    }
    case "\u{1F9FB}":
      r(15, 12, 62, 68, L, 5);
      r(19, 11, 59, 65, F, 6);
      e(48, 16, 31, 10, L);
      e(47, 16, 17, 5, K);
      a(W, "M28 26Q59 36 78 19Q71 86 95 79Q39 107 28 78");
      l(F, 3, 38, 59, 75, 53);
      break;
    case "\u{1FA92}":
      at(50, 50, 1, 0.26, () => {
        r(-8, -25, 16, 72, D, 6);
        r(-32, -39, 64, 22, N, 4);
        r(-29, -36, 58, 14, L, 3);
        l(N, 2, -28, -29, 28, -29);
        l(A, 3, -3, -6, -3, 34);
      });
      break;
    case "\u{1FAA5}":
      at(50, 50, 1, 0.76, () => {
        r(-8, -48, 9, 97, B, 4);
        r(-11, 3, 15, 48, T, 8);
        r(0, -47, 15, 28, L, 2);
        repeat(4, (i) => l(W, 4, 3, -44 + i * 7, 14, -44 + i * 7));
        l(A, 4, 17, -42, 17, -27);
      });
      break;
    case "\u{1FAAE}":
      at(50, 50, 1, 0.72, () => {
        r(-18, -45, 13, 90, M, 4);
        repeat(10, (i) => l(H, 5, -8, -41 + 9 * i, 18, -41 + 9 * i));
      });
      break;
    case "\u{1FAAD}":
      at(50, 92, 1, 0, () => {
        repeat(9, (i) => at(0, 0, 1, (i - 4) * 0.22, () => {
          f(i % 2 ? R : P, -7, -66, 7, -66, 4, -34, -4, -34);
          l(M, 2, 0, 0, 0, -66);
        }));
        dot(0, 0, 4, Y);
      });
      break;
    case "\u{1F488}":
      r(30, 13, 40, 75, W, 2);
      for (let i = 0; i < 4; i++) f(i % 2 ? R : B, 30, 26 + i * 16, 70, 13 + i * 16, 70, 24 + i * 16, 30, 38 + i * 16);
      for (let y of [9, 82]) r(23, y, 54, 11, N, 5);
      l("#ffffff80", 5, 58, 22, 58, 79);
      break;
    case "\u{1F9F9}":
      at(50, 50, 1, 0.43, () => {
        r(-4, -52, 8, 70, M, 4);
        f(Y, -11, 8, 11, 8, 26, 46, -26, 46);
        r(-14, 8, 28, 9, T, 2);
        for (let x of [-2, -1, 0, 1, 2]) l(O, 3, x * 4, 23, x * 8, 46);
      });
      break;
    case "\u{1F6C1}":
      s(S, 5, "M18 57V26Q18 4 33 19V28");
      for (let x of [21, 72]) r(x, 70, 8, 18, S);
      for (let x of [31, 44, 61, 74]) dot(x, x % 2 ? 43 : 35, 12, F);
      a(A, "M7 46H93Q86 83 69 83H28Q13 82 7 46");
      r(4, 39, 92, 12, T, 6);
      gloss(21, 60, 45);
      break;
    case "\u{1F6BF}":
      s(S, 7, "M88 92V26C88 0 60 7 53 27");
      a(B, "M23 30Q48 3 65 43");
      l(S, 6, 23, 29, 65, 44);
      repeat(7, (i) => {
        let x = 24 + i % 4 * 11, y = 40 + i * 5 + (t * 12 + i * 6) % 10;
        l(A, 4, x, y, x - 5, y + 11);
      });
      break;
    case "\u2602":
      s(K, 5, "M50 9V80Q47 100 32 83");
      a(R, "M4 52C9 1 91 1 96 52Q81 42 72 53Q50 43 28 53Q14 43 4 52");
      a(P, "M28 53Q31 21 50 14Q68 21 72 53Q50 43 28 53");
      break;
    case "\u{1F56F}":
      r(33, 38, 34, 53, H, 5);
      r(32, 38, 36, 24, C, 6);
      r(54, 46, 9, 22, C, 5);
      l(K, 3, 50, 31, 50, 43);
      at(50, 33, 1, 0.14 * wave, () => {
        a(O, "M0 0Q-18 -2 2 -28Q20 -3 0 0");
        e(0, -7, 5, 7, Y);
      });
      e(50, 92, 29, 4, M);
      break;
    case "\u{1FAA6}":
      a(S, "M19 85V42A31 31 0 0 1 81 42V85");
      r(12, 80, 76, 11, N, 3);
      l(L, 7, 50, 24, 50, 64);
      l(L, 7, 35, 38, 65, 38);
      break;
    case "\u{1F52E}":
      dot(50, 44, 40, V);
      dot(47, 39, 33, "#af8ecb");
      s(C, 4, "M21 36Q26 17 41 14");
      star(55, 43, 0.7 + wave);
      f(M, 27, 74, 73, 74, 83, 92, 18, 92);
      gloss(31, 79, 36);
      break;
    case "\u{1F6AC}":
      at(49, 59, 1, -0.4, () => {
        r(-41, -7, 82, 14, L);
        r(-41, -7, 22, 14, H);
        r(36, -7, 6, 14, R);
      });
      s(S, 4, "M84 36Q95 24 78 17Q74 11 82 6");
      break;
    // Health and science.
    case "\u{1F9EA}":
    case "\u{1F48A}":
    case "\u{1F321}":
    case "\u{1F489}":
    case "\u{1FA79}":
      at(50, 50, 1, 0.7, () => {
        if (k === "\u{1F9EA}") {
          r(-16, -42, 32, 87, A, 15);
          r(-16, -40, 32, 20, A);
          r(-21, -42, 42, 7, B, 3);
          a(T, "M-12 10L12 -9V28A12 12 0 0 1 -12 28");
          dot(-5, 18 - 22 * wave, 4, C);
          dot(6, 24 - 11 * wave, 3, G);
          dot(5, -15 - 7 * wave, 4, W);
        } else if (k === "\u{1F48A}") {
          r(-21, -44, 42, 88, R, 21);
          a(Y, "M-21 0H21V23A21 21 0 0 1 -21 23");
          l(P, 5, -13, -24, -13, -8);
          l(C, 4, -13, 6, -13, 20);
        } else if (k === "\u{1F321}") {
          r(-10, -46, 20, 81, S, 9);
          r(-6, -41, 12, 76, F, 5);
          dot(0, 31, 17, S);
          dot(0, 31, 13, R);
          l(R, 6, 0, 30, 0, has(/cold|dry ice/i) ? 15 : has(/high/i) ? -34 : -11 - 4 * wave);
          repeat(4, (i) => l(N, 2, 5, i * 12 - 30, 13, i * 12 - 30));
        } else if (k === "\u{1F489}") {
          l(N, 3, 0, -55, 0, -18);
          r(-12, -24, 24, 53, A, 3);
          r(-7, -17, 14, 29, R);
          l(S, 6, 0, 31, 0, 49);
          l(S, 6, -10, 49, 10, 49);
          l(S, 6, -16, 30, 16, 30);
          repeat(4, (i) => r(4, -8 + 7 * i, 8, 2, S));
        } else {
          r(-19, -48, 38, 96, H, 18);
          r(-15, -15, 30, 30, C, 3);
          for (let x of [-5, 5]) for (let y of [-34, -24, 24, 34]) dot(x, y, 2, M);
        }
      });
      break;
    case "\u{1FA7A}":
      s(T, 7, "M34 51V70C34 105 83 94 79 66L77 53");
      s(S, 5, "M21 14Q8 7 13 28C21 60 47 59 55 28Q60 7 47 14");
      for (let x of [23, 45]) dot(x, 13, 5, N);
      dot(76, 43, 16, N);
      dot(76, 43, 11, L);
      dot(76, 43, 5, S);
      break;
    case "\u{1F9BD}":
      dot(40, 60, 34, S);
      dot(40, 60, 28, F);
      repeat(8, (i) => at(40, 60, 1, i * 0.785, () => l(L, 2, 0, 0, 25, 0)));
      l(N, 6, 12, 8, 26, 9, 40, 60, 74, 60, 85, 83);
      r(27, 20, 13, 33, B, 3);
      r(39, 50, 37, 9, D, 2);
      dot(81, 86, 9, N);
      dot(81, 86, 4, W);
      dot(40, 60, 7, N);
      break;
    case "\u{1F9EB}":
      e(50, 53, 43, 32, D);
      e(50, 46, 43, 31, A);
      e(50, 46, 37, 25, F);
      repeat(9, (i) => dot(50 + Math.sin(i * 2.1) * i * 3, 46 + Math.cos(i * 1.7) * i * 2, 4 + i % 3, i % 2 ? T : Y));
      break;
    case "\u{1F9EC}":
      repeat(12, (i) => {
        let x = 22 * Math.cos(i * Math.PI / 6);
        l(i % 3 ? H : Y, 4, 50 - x, 8 + i * 7, 50 + x, 8 + i * 7);
      });
      s(B, 7, "M28 7C28 29 72 29 72 50S28 71 28 93");
      s(R, 7, "M72 7C72 29 28 29 28 50S72 71 72 93");
      break;
    default:
      return false;
  }
  return true;
}

// ../lab21/EibunLab21/series/games/eigonou/src/picture/cast17.js
var ink2 = "#283658";
var navy2 = "#22396e";
var sky = "#6ac9e6";
var sea2 = "#2678ad";
var teal = "#218981";
var leaf2 = "#709b45";
var red2 = "#d84049";
var berry = "#aa343a";
var gold = "#ffbe38";
var tangerine = "#ed7627";
var cream2 = "#fff7df";
var white = "#fffef8";
var skin = "#ffc487";
var tan = "#e18e53";
var blush = "#eb8059";
var brown2 = "#64312b";
var violet = "#7966ad";
var rose2 = "#f48e8a";
var tau2 = 2 * Math.PI;
var faces = "\u{1F604}\u{1F60A}\u{1F642}\u{1F62E}\u{1F60B}\u{1F623}\u{1F60C}\u{1F630}\u{1F61F}\u{1F917}\u{1F614}\u{1F620}\u{1F622}\u{1F929}\u{1F915}\u{1F607}\u{1F602}\u{1F92B}\u{1F971}\u{1F616}\u{1F624}\u{1F976}\u{1F914}\u{1F610}\u{1F635}\u{1F608}\u{1F628}\u{1F912}\u{1F632}\u{1F634}\u{1F633}\u{1F975}\u{1F92A}\u{1F631}\u263A\u{1F60D}\u{1F923}\u{1F61C}\u{1F92F}\u{1F613}\u{1F922}\u{1F61E}\u{1F921}\u{1F97A}\u{1F927}\u{1F627}\u{1F621}\u{1F62C}\u{1F979}\u{1F913}\u{1F629}\u{1F615}\u{1F606}";
var facesExtra = "\u{1F600}\u{1F601}\u{1F603}\u{1F609}\u{1F972}\u{1F605}\u{1F643}\u{1F60E}\u{1F617}\u{1F61A}\u{1F625}\u{1F601}\u{1F62A}\u{1F910}\u{1F641}\u{1F928}\u{1F925}\u{1F624}\u{1F62F}\u{1F62B}\u{1F636}\u{1F92C}\u{1F60F}\u{1F61D}\u{1F612}\u{1F62D}\u{1F611}";
var job = "\u{1F465}\u{1F464}\u{1F9D1}\u{1F468}\u{1F469}\u{1F46A}\u{1F467}\u{1F466}\u{1F476}\u{1F9D2}\u{1F9D3}\u{1F475}\u{1F477}\u{1F478}\u{1F487}\u{1F470}\u{1F931}\u{1FAC2}\u{1FAC3}\u{1F5E3}\u{1F46B}\u{1F9D9}\u{1F9DF}\u{1F9B8}";
var hand = "\u{1FAF4}\u{1FAF2}\u270B\u{1F44D}\u{1F447}\u{1F91D}\u{1F932}\u{1F446}\u{1F590}\u{1F64F}\u270A\u{1F44F}\u{1F64C}\u{1F449}\u270D\u{1F44B}\u{1F44C}\u{1F450}\u{1F90F}\u{1FAF5}\u{1F44E}\u{1F485}";
var body = "\u{1F4AA}\u{1F463}\u{1F9B6}\u{1F9B5}\u{1F9E0}\u{1F443}\u{1F441}\u{1F440}\u{1F445}\u{1F444}\u{1F48B}\u{1FAC1}\u{1FAC0}\u{1F9B7}\u{1F442}";
var moves = "\u{1F3C3}\u{1F6B6}\u{1F9CD}\u{1F3CA}\u{1F64B}\u{1F483}\u{1F645}\u{1F9D8}\u{1F3CB}\u{1F647}\u{1F481}\u{1F6CC}\u{1F6B4}\u{1F6A3}\u{1F938}\u{1FAE1}\u{1F93E}\u{1F3C7}\u{1F9D7}\u{1F6BB}\u{1F6B8}";
var ticks = "\u2705\u274C\u2753\u26A0\u{1F6AB}\u2757\u{1F6D1}\u2611\u2B55\u2754\u2714\u2716\u2797\u2796";
var arrows = "\u{1F504}\u2B06\u2194\u{1F501}\u27A1\u2197\u2B07\u{1F500}\u2195\u21AA\u2199\u2196\u2B05\u{1F519}";
var shapes = { "\u{1F7EB}": brown2, "\u{1F7E7}": tangerine, "\u{1F7E6}": sea2, "\u{1F7EA}": violet, "\u2B1C": white, "\u{1F537}": sea2, "\u{1F539}": sky, "\u{1F53A}": red2, "\u{1F7E0}": tangerine, "\u{1F535}": sea2, "\u{1F7E4}": brown2, "\u26AB": ink2, "\u{1F534}": red2, "\u{1F7E2}": leaf2, "\u{1F7E3}": violet, "\u{1F518}": teal };
function cast(k, p, t = 1) {
  if (!k) return false;
  const { g, raw = k, rig: rig2, oval: o, rect: r, line: l, path: f, stroke: s, poly: b } = p;
  const scene = p.scene, text = (scene?.signature || "").toLowerCase(), action = scene?.word;
  const wave = Math.sin(t * tau2), peak = Math.sin(t * Math.PI), bounce = peak * peak;
  const dot = (x, y, d, c) => o(x, y, d, d, c);
  const at = (x, y, z, a, fn, sy = z) => {
    g.save();
    g.translate(x, y);
    if (a) g.rotate(a);
    g.scale(z, sy);
    g.translate(-50, -50);
    fn();
    g.restore();
  };
  const star = (x, y, d, c, n = 5) => {
    let q = [];
    for (let i = 0; i < n * 2; i++) {
      const a = i * Math.PI / n, v = i % 2 ? d * 0.47 : d;
      q.push(x + Math.sin(a) * v, y - Math.cos(a) * v);
    }
    b(c, ...q);
  };
  function heart(x, y, z, c = red2) {
    at(x, y, z, 0, () => {
      f(c, "M50 91C38 80 4 59 6 31C7 9 35 2 50 23C65 0 95 10 94 32Q95 55 50 91Z");
      s("#fff8", 5, "M16 34Q16 21 30 20");
    });
  }
  function drop(x, y, z, c = sky) {
    at(x, y, z, 0, () => {
      f(c, "M50 4C44 19 16 46 16 63A34 33 0 0 0 84 63C84 43 60 25 50 4");
      s("#fffc", 6, "M28 63Q28 52 38 42");
    });
  }
  function rays(x, y, c = gold) {
    l(c, 5, x, y, x + 10, y - 8);
    l(c, 4, x + 4, y + 9, x + 15, y + 7);
  }
  function face(kind = "\u{1F642}", hair2 = navy2, style = "", tone = skin) {
    const has = (list) => list.includes(kind);
    if (style === "bob") f(hair2, "M7 80Q-1 -1 50 8Q98 1 94 80Q54 94 7 80");
    if (kind === "\u{1F608}") {
      b(berry, 13, 31, 9, 5, 37, 22);
      b(berry, 87, 31, 92, 5, 63, 22);
    }
    for (const x of [13, 87]) {
      o(x, 57, 9, 11, tone);
      o(x, 58, 4, 5, tan);
    }
    f(tone, "M13 52Q12 13 50 16Q88 14 87 53Q89 90 50 91Q12 90 13 52");
    if (style === "baby") {
      s(hair2, 5, "M37 30C30 10 56 13 51 23C49 30 38 26 47 16Q57 6 66 12");
    } else if (style === "bob") {
      f(hair2, "M8 53Q3 2 50 7Q92 5 92 53L82 42L62 42L58 30L57 42L28 43L27 35L25 43L17 43L16 59Z");
    } else if (style === "spike") {
      f(hair2, "M15 57L3 36L17 34L3 23L23 24L18 9L39 18L44 2L57 12L74 3L71 16L93 13L81 24L98 25L88 34L96 42L85 53L75 33L72 42L54 28L59 43L34 29L35 41L22 35Z");
    } else {
      f(hair2, "M13 58L8 40L2 36Q12 35 17 22Q27 4 59 9Q66 9 59 2Q77 2 80 16Q98 20 88 57L80 47L74 35Q66 44 42 45L51 36Q42 43 22 45L27 38L18 44Z");
      s("#ffffff22", 4, "M24 27Q34 14 52 15");
    }
    const joy = has("\u{1F604}\u{1F60A}\u{1F60B}\u{1F917}\u{1F602}\u{1F923}\u{1F606}\u{1F605}\u{1F601}\u263A\u{1F61C}"), tired = has("\u{1F971}\u{1F634}\u{1F614}\u{1F60C}\u{1F61E}\u{1F629}\u{1F613}\u{1F607}"), fear = has("\u{1F630}\u{1F61F}\u{1F623}\u{1F616}\u{1F614}\u{1F975}\u{1F622}\u{1F915}\u{1F912}\u{1F628}\u{1F97A}\u{1F631}\u{1F629}\u{1F627}\u{1F635}\u{1F61E}\u{1F979}\u{1F615}\u{1F62B}\u{1F62D}\u{1F625}\u{1F641}"), mad = has("\u{1F620}\u{1F621}\u{1F624}\u{1F608}\u{1F92C}");
    for (let side of [-1, 1]) {
      const x = 50 + side * 15;
      o(50 + side * 24, 65, has("\u{1F633}\u{1F60A}\u{1F621}\u{1F975}") ? 10 : 7, has("\u{1F633}\u{1F60A}\u{1F621}\u{1F975}") ? 6 : 3.7, has("\u{1F976}") ? sky : "#f2835b99");
      if (fear || mad || kind === "\u{1F914}") l(brown2, 3, x - side * 6, mad ? 50 : 44, x + side * 6, mad ? 44 : 49);
      if (has("\u{1F60D}\u{1F929}")) {
        if (kind === "\u{1F60D}") heart(x, 56, 0.23);
        else star(x, 55, 12, gold);
      } else if (kind === "\u{1F635}") {
        l(ink2, 3, x - 5, 50, x + 5, 60);
        l(ink2, 3, x - 5, 60, x + 5, 50);
      } else if (has("\u{1F623}\u{1F606}\u{1F616}\u{1F927}")) l(ink2, 4, x + side * 4, 51, x - side * 5, 56, x + side * 4, 60);
      else if (tired || joy && kind !== "\u{1F61C}" || has("\u{1F61C}\u{1F609}") && side < 0) {
        s(ink2, 3.6, "M" + (x - 6) + " 58q6 " + (tired ? 7 : -12) + " 12 0");
      } else {
        const wet = has("\u{1F97A}\u{1F979}\u{1F622}"), w = wet ? 7 : has("\u{1F631}\u{1F633}\u{1F632}\u{1F628}") ? 5 : 3.8;
        o(x, 56, w, wet ? 9 : 7.2, ink2);
        dot(x + 1.2, 53, w * 0.36, white);
        if (wet) dot(x - 2, 60, 2, sky);
      }
      if (kind === "\u{1F913}") {
        o(x, 56, 13, 13, ink2);
        dot(x, 56, 10, cream2);
        o(x, 56, 3, 6, ink2);
        l(ink2, 3, 47, 55, 53, 55);
      }
      if (has("\u{1F602}\u{1F923}\u{1F62D}")) drop(50 + side * 29, 69 + 4 * bounce, 0.21);
    }
    if (has("\u{1F604}\u{1F602}\u{1F60D}\u{1F929}\u{1F606}\u{1F923}\u{1F601}\u{1F605}\u{1F917}\u{1F61C}\u{1F92A}\u{1F60B}\u{1F921}\u{1F608}")) {
      f(berry, "M35 67Q51 70 65 67Q62 85 50 84Q38 84 35 67");
      f(rose2, "M41 79Q49 72 59 79Q52 89 41 79");
      if (has("\u{1F60B}\u{1F61C}\u{1F92A}")) o(56, 81, 6, 8, rose2);
    } else if (has("\u{1F62E}\u{1F632}\u{1F631}\u{1F628}\u{1F971}\u{1F629}\u{1F627}\u{1F630}\u{1F92F}\u{1F975}")) o(50, 74, kind === "\u{1F62E}" ? 5 : 9, kind === "\u{1F62E}" ? 6 : 10, berry);
    else if (has("\u{1F976}\u{1F62C}")) {
      r(37, 69, 26, 9, white, 4);
      for (let x = 43; x < 61; x += 6) l("#a9bfd7", 1.5, x, 70, x, 77);
    } else if (has("\u{1F610}\u{1F633}\u{1F92B}\u{1F912}\u{1F611}")) l(berry, 3, 43, 73, 57, 73);
    else if (has("\u{1F634}\u{1F635}")) o(50, 73, 4, 5, berry);
    else if (kind === "\u{1F615}" || kind === "\u{1F914}") s(berry, 3, "M43 75Q55 72 57 70");
    else if (fear && kind !== "\u{1F979}" || mad || kind === "\u{1F922}") s(berry, 3.4, "M41 76Q50 66 59 76");
    else if (kind !== "\u{1F636}") s(berry, 3.5, "M40 70Q50 81 60 70");
    if (has("\u{1F613}\u{1F630}\u{1F975}\u{1F605}")) drop(82, 40 + 8 * t, 0.25);
    if (kind === "\u{1F622}") drop(35, 69 + 8 * t, 0.19);
    if (kind === "\u{1F607}") s(gold, 4, "M19 12A31 7 0 1 0 81 12A31 7 0 1 0 19 12");
    if (kind === "\u{1F634}") l(sea2, 3, 77, 8, 91, 8, 77, 21, 91, 21);
    if (kind === "\u{1F621}" || kind === "\u{1F624}") at(85, 25, 0.26, 0, anger);
    if (kind === "\u{1F912}") {
      l(white, 8, 54, 74, 88, 86);
      l(red2, 3, 63, 77, 86, 85);
      dot(87, 86, 5, red2);
    }
    if (kind === "\u{1F915}") {
      l(cream2, 17, 16, 33, 85, 20);
      l("#e9dabb", 2, 16, 36, 84, 24);
      l(red2, 4, 63, 19, 63, 29);
      l(red2, 4, 58, 24, 68, 24);
    }
    if (kind === "\u{1F927}") {
      b(white, 33, 87, 24, 74, 50, 62, 79, 74, 67, 88, 51, 84);
      o(30, 83, 8, 10, tan);
      o(69, 83, 8, 10, tan);
    }
    if (kind === "\u{1F92B}" || kind === "\u{1F914}") {
      l(tan, 9, 47, 92, kind === "\u{1F92B}" ? 50 : 63, kind === "\u{1F92B}" ? 66 : 81);
      o(44, 88, 10, 8, skin);
    }
    if (kind === "\u{1F921}") {
      dot(50, 64, 7, red2);
      dot(9, 40, 8, red2);
      dot(91, 40, 8, red2);
    }
    if (kind === "\u{1F631}" || kind === "\u{1F917}") {
      o(20, 73, 9, 16, tan);
      o(80, 73, 9, 16, tan);
    }
    if (kind === "\u{1F971}") o(56, 81, 10, 14, tan);
    if (kind === "\u{1F92F}") star(52, 16, 16, gold, 7);
  }
  function portrait(x, y, z, type, mood, shade) {
    at(x, y, z, 0, () => {
      f(shade, "M3 98Q3 70 49 70Q96 70 97 98Z");
      r(39, 80, 23, 8, cream2, 2);
      at(50, 42, 0.93, 0, () => face(mood, type === "spike" ? "#ac3c19" : type === "bob" ? brown2 : navy2, type));
    });
  }
  if (faces.includes(k) || facesExtra.includes(k)) {
    at(50, 50 - 3 * peak, 0.96, k === "\u{1F923}" ? 0.26 : wave * 0.047, () => face(k, k === "\u{1F608}" ? violet : navy2, "", k === "\u{1F976}" ? "#bee7ef" : k === "\u{1F922}" ? "#d1dc92" : skin));
    return true;
  }
  const family = raw.includes("\u{1F469}\u200D") && k === "\u{1F468}" || k === "\u{1F46A}", friends = raw.includes("\u{1F91D}") && k === "\u{1F9D1}";
  if (job.includes(k) || "\u{1F474}\u{1F9D4}\u{1F935}\u{1F491}\u{1F575}\u{1F47F}\u{1F46E}\u{1F482}\u{1F973}\u{1F479}\u{1F9CC}\u{1F9DA}\u{1F930}".includes(k)) {
    if (family || friends || "\u{1F465}\u{1F46B}\u{1FAC2}\u{1F491}".includes(k)) {
      const crowd = k === "\u{1F465}", pair = k === "\u{1F46B}" || friends, child = family || crowd;
      if (crowd && text) {
        const team = /\bteams?\b|players|tennis/i.test(text);
        if (/assembly|audience|passengers|community|capacity|society|people|crowd|turnout|customers|population|festival/i.test(text)) {
          const active = /crowd|turnout|population|audience/.test(text);
          for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) {
            const n = i + j * 3;
            if (action === "grow" && n > 2 && t < (n - 2) / 4) continue;
            portrait(17 + 32 * i, 32 + j * 38 + (active ? 2 * Math.sin(n + tau2 * t) : 0), 0.336, ["spike", "bob", ""][(n * 5 + j) % 3], action === "surprise" ? "\u{1F62E}" : active ? "\u{1F604}" : "\u{1F642}", [violet, teal, sea2, leaf2, red2, tangerine][n]);
          }
          return true;
        }
        if (/class|students|school|teacher|children/i.test(text) && !team) {
          r(9, 9, 82, 44, "#ba7c49", 3);
          r(13, 13, 74, 36, "#286356", 2);
          s(white, 3, "M35 39L44 20L53 39M40 33L48 33M60 22V39M60 29C73 21 76 41 60 38");
          for (let i = 0; i < 3; i++) portrait(18 + 32 * i, 69 + wave * 2 * (i - 1), 0.35, ["", "bob", "spike"][i], action === "sing" ? "\u{1F62E}" : "\u{1F642}", [leaf2, red2, sea2][i]);
          r(4, 83, 92, 9, "#d39457", 3);
          return true;
        }
        if (team) {
          const win = /victory|success|\b(?:won|wins?|succeed|high score)\b/.test(text);
          const expression = action === "lose" ? "\u{1F614}" : win ? "\u{1F604}" : action === "surprise" ? "\u{1F62E}" : "\u{1F642}";
          for (let i = 0; i < 3; i++) {
            const x = 17 + 33 * i, y = 56 + (i === 1 ? -12 : 6) - (win ? 8 * peak : 0);
            portrait(x, y, 0.348, /female/i.test(text) ? "bob" : ["spike", "bob", ""][i], expression, teal);
            l(gold, 2, x - 8, y + 14, x + 8, y + 14);
          }
          if (win) {
            star(49, 14, 11, gold);
            rays(71, 17);
            l(gold, 4, 13, 11, 21, 19);
          }
          if (/soccer|game|players/.test(text)) {
            g.save();
            g.translate(67 + t * 15, 85 - 9 * peak);
            rig2.symbol(g, "ball", 22);
            g.restore();
          }
          return true;
        }
        if (/meet|committee|club|discussion/i.test(text)) {
          portrait(50, 29, 0.37, "", "\u{1F642}", leaf2);
          portrait(23, 48, 0.41, "bob", "\u{1F642}", red2);
          portrait(77, 48, 0.41, "spike", "\u{1F642}", teal);
          o(50, 76, 45, 17, "#a46139");
          o(50, 72, 45, 17, "#da9250");
          r(35, 60, 24, 15, cream2, 1);
          l(ink2, 2, 40, 65, 55, 65);
          for (let j = 0; j < 3; j++) dot(62 + j * 8, 11 - 3 * Math.sin(4 * t - j), 3, sea2);
          return true;
        }
      }
      portrait(28, child ? 44 : 54, 0.53, "", "\u{1F642}", sea2);
      portrait(72, child ? 44 : 54, 0.53, "bob", "\u{1F60A}", red2);
      if (child) portrait(50, crowd ? 65 : 72, crowd ? 0.56 : 0.4, crowd ? "spike" : "baby", "\u{1F604}", crowd ? tangerine : leaf2);
      if (k === "\u{1FAC2}") {
        l(sea2, 9, 11, 64, 35, 73, 65, 69);
        l(red2, 9, 91, 64, 73, 73, 43, 67);
        dot(67, 69, 5, skin);
        dot(41, 67, 5, skin);
      }
      if (k === "\u{1F491}" || k === "\u{1FAC2}") heart(50, 16, 0.26 + bounce * 0.04);
      if (pair) l(skin, 9, 38, 85, 50, 89, 62, 85);
      return true;
    }
    if (k === "\u{1FAC3}") {
      f(sea2, "M14 28L34 16Q50 30 66 16L86 28L92 46L78 55L70 46L74 89H26L30 46L24 55L8 46Z");
      o(50, 61, 23, 23, cream2);
      const y = 62 + 3 * wave;
      at(50, y, 0.46, 0, () => {
        s(berry, 9, "M43 7V35M47 70Q21 56 18 89");
        f(rose2, "M42 35C94 -9 98 99 43 77Q23 63 42 35");
      });
      for (let j of [-1, 1]) l(gold, 4, 50 + j * 31, 69, 50 + j * 44, 74);
      return true;
    }
    if (k === "\u{1F931}" || k === "\u{1F930}") {
      portrait(49, 37, 0.64, "bob", "\u{1F60A}", red2);
      o(50, 71, 34, 25, k === "\u{1F931}" ? sky : tangerine);
      l(red2, 11, 24, 62, 18, 75, 40, 85);
      l(red2, 11, 78, 62, 82, 75, 61, 85);
      if (k === "\u{1F931}") at(63, 65 - 3 * peak, 0.39, -0.35, () => face("\u{1F60C}", brown2, "baby"));
      dot(44, 85, 6, skin);
      dot(57, 85, 6, skin);
      return true;
    }
    if (k === "\u{1F476}" && text) {
      const asleep = action === "sleep" || action === "wake" && t < 0.5;
      if (asleep || action === "wake") {
        if (/crib|wooden|cradle/.test(text)) r(6, 30, 88, 61, "#c27c4d", 9);
        r(8, 35, 84, 48, cream2, 6);
        at(33, 46, 0.49, -0.4, () => face(asleep ? "\u{1F634}" : "\u{1F62E}", brown2, "baby"));
        f(sky, "M9 65L53 53L88 36L92 82H9Z");
        s(white, 4, "M13 74Q56 59 85 47");
        if (asleep) l(sea2, 3, 62, 27, 73, 27, 62, 38, 73, 38);
        return true;
      }
      if (action === "crawl") {
        const x = 39 + 18 * t;
        o(x, 83, 32, 4, "#8c54331f");
        l(skin, 10, x - 14, 60, x - 24, 76, x - 33, 78);
        l(teal, 20, x - 18, 58, x + 6, 58);
        l(skin, 8, x, 61, x + 5 + wave * 5, 78);
        at(x + 11, 39, 0.48, 0.18, () => face("\u{1F642}", brown2, "baby"));
        return true;
      }
      if (/bath/.test(text)) {
        at(50, 42, 0.6, 0, () => face("\u{1F60A}", brown2, "baby"));
        r(9, 56, 82, 34, sky, 14);
        r(5, 55, 90, 10, sea2, 4);
        for (let i of [19, 68, 81]) bubble(i, 55 + wave * 4, 9);
        return true;
      }
    }
    const has = (c) => raw.includes(c);
    const teacher = has("\u{1F3EB}"), medical = has("\u2695"), artist = has("\u{1F3A8}"), grad = has("\u{1F393}"), chef = has("\u{1F373}"), tie = has("\u{1F4BC}") || k === "\u{1F935}", old = "\u{1F475}\u{1F9D3}\u{1F474}".includes(k);
    const tall = chef || grad || "\u{1F478}\u{1F477}\u{1F470}\u{1F9D9}\u{1F482}\u{1F46E}\u{1F973}\u{1F475}\u{1F575}".includes(k);
    const girl = "\u{1F469}\u{1F467}\u{1F478}\u{1F487}\u{1F470}\u{1F9D9}\u{1F475}\u{1F9DA}".includes(k) || k === "\u{1F9D1}" && /\b(she|mother|her|daughter)\b/i.test(scene?.subj || "");
    const evil = "\u{1F479}\u{1F9CC}\u{1F47F}\u{1F9DF}".includes(k);
    if (teacher) {
      r(29, 5, 69, 59, "#a7663e", 3);
      r(33, 9, 61, 51, "#306969", 2);
      l(cream2, 3, 56, 41, 64, 21, 73, 41);
      l(cream2, 3, 59, 34, 69, 34);
      l(cream2, 3, 78, 39, 87, 39);
    }
    if (k === "\u{1F470}") f("#fffdf3", "M9 92Q4 2 49 8Q94 3 94 91Z");
    if (k === "\u{1F9B8}") b(red2, 12, 92, 45, 49, 91, 81, 99, 96, 78, 90, 57, 97);
    if (k === "\u{1F5E3}") {
      const soft = /tender|quiet|gentle|mellow|lower|hardly/i.test(text);
      const fem = /\b(she|her|mother)\b/i.test(text);
      if (/throat/.test(text)) {
        r(17, 66, 47, 27, sea2, 7);
        at(41, 39, 0.72, 0, () => face("\u{1F642}", brown2, "bob"));
        dot(41, 71, 8 + 3 * peak, red2);
        l(red2, 4, 54, 69, 76, 61);
        return true;
      }
      if (/conversation|interview|gossip/.test(text)) {
        portrait(27, 63, 0.51, "bob", t < 0.5 ? "\u{1F62E}" : "\u{1F642}", red2);
        portrait(73, 63, 0.51, "", t < 0.5 ? "\u{1F642}" : "\u{1F62E}", sea2);
        r(t < 0.5 ? 18 : 49, 7, 35, 22, teal, 10);
        for (let i of [0, 1, 2]) dot((t < 0.5 ? 27 : 58) + 8 * i, 17, 2, cream2);
        return true;
      }
      at(34, 55, 0.62, 0.06, () => face(soft ? "\u{1F60A}" : t < 0.15 ? "\u{1F642}" : "\u{1F62E}", fem ? brown2 : navy2, fem ? "bob" : ""));
      for (let j = -1; j <= 1; j++) l(soft ? teal : sea2, soft ? 3 : 5, 71, 58 + j * 7, soft ? 81 : 92 + peak * 4, 58 + j * (soft ? 12 : 18));
      return true;
    }
    if (k === "\u{1F9DA}") for (let x of [20, 80]) o(x, 54, 16, 37, sky);
    const base = teacher ? 35 : tall ? 50 : 49, size = teacher ? 0.65 : tall ? 0.66 : 0.9;
    at(base, 93 - 46 * size, size, 0, () => {
      const shirt = medical || chef || k === "\u{1F470}" ? white : tie || k === "\u{1F46E}" ? ink2 : girl ? red2 : k === "\u{1F477}" ? tangerine : k === "\u{1F466}" ? leaf2 : sea2;
      f(shirt, "M5 98Q8 70 49 70Q92 70 95 98Z");
      if (k === "\u{1F477}") {
        l(gold, 6, 22, 80, 27, 98);
        l(gold, 6, 78, 80, 73, 98);
      }
      if (k === "\u{1F464}" || k === "\u{1F468}" || k === "\u{1F466}") r(25, 89, 50, 5, cream2, 1);
      if (k === "\u{1F9B8}") star(50, 90, 10, gold);
      if (tie) {
        b(cream2, 28, 76, 50, 94, 72, 76);
        b(red2, 42, 74, 57, 74, 53, 83, 57, 98, 43, 98, 47, 83);
      }
      if (medical) {
        s(ink2, 3.8, "M26 74Q21 97 37 92Q47 90 47 80");
        dot(70, 86, 6, teal);
        dot(70, 86, 3, white);
      }
      if (old && girl) dot(50, 9, 19, "#b6b3ae");
      at(50, 40 + wave * 1.1, 0.9, old ? 0.07 : 0, () => face(old || teacher ? "\u{1F913}" : evil && /friendly/.test(text) ? "\u{1F604}" : evil ? "\u{1F620}" : k === "\u{1F476}" ? "\u{1F60A}" : k === "\u{1F973}" ? "\u{1F604}" : "\u{1F642}", old ? "#b8b3ad" : evil ? teal : girl ? brown2 : k === "\u{1F466}" ? "#a83816" : navy2, k === "\u{1F476}" ? "baby" : girl ? "bob" : k === "\u{1F466}" || evil ? "spike" : "", evil ? "#a1d096" : skin));
      if (grad) {
        r(20, -3, 60, 20, navy2, 3);
        b(ink2, -11, -9, 48, -28, 111, -9, 48, 7);
        l(gold, 3, 49, -10, 97, -3, 97, 19);
        dot(97, 23, 5, gold);
      } else if (chef) {
        r(17, -9, 65, 26, "#cedce1", 4);
        r(20, -15, 60, 28, white, 3);
        for (const [x, y] of [[21, -11], [79, -11], [49, -18]]) {
          dot(x, y, 20, "#dbe7e7");
          dot(x, y + 3, 19, white);
        }
      } else if (artist) {
        o(41, 10, 39, 12, red2);
        dot(44, -2, 5, berry);
      } else if (k === "\u{1F477}") {
        f(gold, "M4 19Q5 -22 49 -22Q96 -22 96 19Z");
        r(40, -26, 19, 39, "#ffdf75", 5);
        r(-3, 12, 106, 10, tangerine, 4);
      } else if (k === "\u{1F9D9}") {
        b(violet, 5, 16, 30, -33, 74, -38, 57, -20, 90, 17);
        o(50, 16, 58, 9, ink2);
        star(41, -3, 10, gold);
      } else if (k === "\u{1F478}") {
        b(gold, 21, 14, 10, -24, 34, -8, 50, -31, 66, -8, 90, -24, 79, 14);
        dot(50, 2, 8, red2);
      } else if (k === "\u{1F470}") {
        for (let x = 22; x <= 78; x += 14) dot(x, 7, 8, white);
        dot(50, 7, 5, gold);
      } else if (k === "\u{1F46E}" || k === "\u{1F575}" || k === "\u{1F482}") {
        r(10, -12, 80, 26, ink2, 8);
        o(50, 17, 47, 8, navy2);
        star(49, 3, 10, gold);
      } else if (k === "\u{1F973}") {
        b(teal, 24, 13, 45, -34, 73, 13);
        dot(45, -34, 7, gold);
        l(gold, 5, 37, -6, 60, 2);
      }
      if (k === "\u{1F9D4}" || k === "\u{1F474}") f(old ? "#b0afac" : ink2, "M13 44Q24 77 50 75Q79 76 86 44Q83 87 50 90Q15 83 13 44");
    });
    if (teacher) {
      l(skin, 9, 56, 86, 71, 68);
      l("#bc7c44", 4, 69, 71, 86 - 8 * t, 34);
      dot(71, 68, 6, skin);
    }
    if (artist) {
      o(73, 78, 24, 16, "#f3bf73");
      for (let i = 0; i < 3; i++) dot(58 + i * 14, 75, 5, [sea2, leaf2, red2][i]);
    }
    if (k === "\u{1F487}") {
      for (let i of [-1, 1]) {
        l("#7594a9", 4, 78 + i * 8, 77, 78 - i * (6 + 6 * peak), 39);
        dot(78 + i * 8, 80, 7, red2);
        dot(78 + i * 8, 80, 3, cream2);
      }
    }
    return true;
  }
  function actor(x, y, scale, id, move, flip = false) {
    const pose = ["walk", "run", "idle"].includes(move) ? rig2.pose(move, t) : rig2.motion({ move }, t);
    g.save();
    g.translate(x, y);
    g.scale(flip ? -scale : scale, scale);
    for (let layer of ["back", "front"]) rig2.person(g, id, pose, layer);
    g.restore();
  }
  if (moves.includes(k) || "\u26F7\u{1F3C4}\u{1F46F}\u{1F6AE}".includes(k)) {
    const girl = raw.includes("\u2640") || k === "\u{1F483}" || /\b(she|girl|mother|aunt|woman)\b/i.test(scene?.subj || "");
    if (k === "\u{1F3CB}") {
      if (/basketball|gym/.test(text)) {
        r(38, 8, 57, 40, "#a96339", 4);
        r(42, 12, 49, 32, cream2, 2);
        r(53, 26, 26, 17, red2, 2);
        r(56, 29, 20, 11, cream2);
        l(teal, 3, 50, 43, 56, 66, 77, 66, 83, 43);
        l(red2, 5, 45, 43, 87, 43);
        const x2 = 16 + t * 51, y = 77 - 54 * peak;
        dot(x2, y, 13, tangerine);
        l(brown2, 2, x2 - 13, y, x2 + 13, y);
        l(brown2, 2, x2, y - 13, x2, y + 13);
      } else if (/leverage/.test(text)) {
        b(teal, 31, 81, 46, 56, 62, 81);
        at(46, 51, 1, 0.3 * t - 0.18, () => {
          l(navy2, 6, 10, 49, 87, 49);
          r(12, 22, 24, 24, tangerine, 2);
          l(cream2, 4, 24, 26, 24, 44);
          l(red2, 5, 77, 11, 77, 37);
          l(red2, 5, 69, 29, 77, 38, 85, 29);
        });
      } else if (/box|bag/.test(text)) {
        const bag = /bag/.test(text), base = 83 - 17 * peak;
        at(49, 25 + 3 * wave, 0.48, 0, () => face("\u{1F623}"));
        r(35, 41, 30, 44, sea2, 6);
        l(navy2, 8, 41, 79, 33, 92);
        l(navy2, 8, 59, 79, 67, 92);
        if (bag) s(brown2, 4, "M39 " + (base - 27) + "q1 -20 21 0");
        r(22, base - 29, 56, 30, bag ? brown2 : "#bf8248", bag ? 5 : 2);
        if (!bag) {
          r(22, base - 29, 56, 10, "#db9f61");
          r(46, base - 29, 8, 30, cream2);
        }
        for (let j of [1, -1]) {
          l(sea2, 9, 50 + j * 14, 44, 50 + j * 30, base - 10);
          dot(50 + j * 26, base - 6, 6, skin);
        }
        drop(73, 29 + 4 * t, 0.15);
      } else {
        const y = 38 - 26 * t;
        r(38, 50, 24, 24, sea2, 5);
        l(navy2, 9, 41, 72, 32, 91);
        l(navy2, 9, 59, 72, 68, 91);
        at(50, 38, 0.4, 0, () => face("\u{1F623}"));
        for (let j of [1, -1]) {
          l(sea2, 7, 50 + j * 11, 54, 50 + j * 20, 45 - 13 * t);
          l(skin, 6, 50 + j * 20, 45 - 13 * t, 50 + j * 21, y);
          r(45 + j * 35, y - 10, 10, 20, teal, 3);
        }
        l(navy2, 4, 10, y, 90, y);
        dot(29, y, 4, skin);
        dot(71, y, 4, skin);
      }
      return true;
    }
    if (k === "\u{1F3CA}" || k === "\u{1F3C4}") {
      let x2 = 35 + 18 * t;
      if (k === "\u{1F3CA}" && /drain|too deep|free use|by the pool|into the pool|dive|plunge/.test(text)) {
        const level = action === "drain" ? 39 + t * 46 : 68;
        r(5, 30, 90, 65, "#cbe8e8", 3);
        r(7, level, 86, 94 - level, sky);
        s(sea2, 5, "M20 80V28Q20 11 37 20M41 80V28Q41 11 56 20");
        for (let i of [43, 55, 67]) l(sea2, 3, 21, i, 41, i);
        if (action === "drain") {
          l(red2, 5, 67, 36, 67, 68);
          l(red2, 5, 57, 61, 67, 71, 77, 61);
        } else if (/jump|dive|plunge/.test(action)) {
          const y = 62 + 29 * t - 14 * peak;
          actor(51 + t * 22, y, 0.166, "he", "dance");
          r(7, level, 86, 94 - level, "#67cae8cf");
        }
        return true;
      }
      if (k === "\u{1F3CA}") {
        l(skin, 9, x2 + 7, 59, x2 + 21, 42 + 10 * wave, x2 + 34, 54 + 11 * wave);
        o(x2 - 5, 66, 28, 13, sea2);
        at(x2, 48 + 4 * wave, 0.45, 0.29, () => face());
      } else {
        actor(x2, 74, 0.217, "he", "dance");
        o(x2, 74, 33, 4, gold);
      }
      for (let j = 0; j < 3; j++) {
        const y = 72 + 9 * j;
        s([sky, sea2, teal][j], 7, "M6 " + y + "q11 -7 22 0t22 0t22 0t22 0");
      }
      return true;
    }
    if (k === "\u{1F6CC}") {
      r(3, 54, 94, 32, brown2, 5);
      r(3, 36, 9, 55, brown2, 4);
      r(87, 49, 10, 42, brown2, 4);
      r(10, 45, 79, 25, cream2, 5);
      at(32, 43, 0.43, -0.48, () => face("\u{1F634}"));
      r(41, 43 - 3 * peak, 46, 26, sky, 6);
      l(white, 4, 48, 47, 48, 65);
      return true;
    }
    if (k === "\u{1F6BB}" || k === "\u{1F6B8}" || k === "\u{1F46F}") {
      actor(29, 91, 0.257, "i", k === "\u{1F6B8}" ? "walk" : k === "\u{1F46F}" ? "dance" : "idle");
      actor(73, 91, k === "\u{1F6B8}" ? 0.18 : 0.26, "you", k === "\u{1F6B8}" ? "walk" : k === "\u{1F46F}" ? "dance" : "idle");
      if (k === "\u{1F6BB}") l(teal, 4, 50, 9, 50, 92);
      return true;
    }
    if (k === "\u{1F6B4}" || k === "\u{1F3C7}" || k === "\u{1F6A3}" || k === "\u{1F9D7}") {
      if (k === "\u{1F6B4}") {
        for (let x2 of [24, 76]) {
          dot(x2, 75, 19, ink2);
          dot(x2, 75, 15, cream2);
          l(teal, 4, x2 - 13 * wave, 75 - 13 * Math.cos(t * tau2), x2 + 13 * wave, 75 + 13 * Math.cos(t * tau2));
        }
        l(red2, 4, 24, 75, 41, 53, 68, 53, 76, 75);
        l(red2, 4, 41, 53, 52, 73, 24, 75);
        l(red2, 4, 51, 73, 71, 44);
        const sleeve = girl ? red2 : sea2;
        l(sleeve, 13, 39, 52, 45, 35);
        l(sleeve, 6, 44, 37, 56, 45);
        l(skin, 5, 56, 45, 68, 44);
        l(navy2, 7, 41, 53, 57, 55 + 3 * wave, 52 + 6 * Math.cos(t * tau2), 72 + 6 * wave);
        l(sleeve, 5, 50 + 6 * Math.cos(t * tau2), 72 + 6 * wave, 59 + 6 * Math.cos(t * tau2), 72 + 6 * wave);
        at(46, 21, 0.37, 0.18, () => face("\u{1F642}", girl ? brown2 : navy2, girl ? "bob" : ""));
      } else if (k === "\u{1F3C7}") {
        for (let i = 0; i < 4; i++) {
          const x2 = 25 + i % 2 * 38;
          l(brown2, 6, x2, 65, x2 + (i > 1 ? 10 : -10) * wave, 90);
        }
        s(ink2, 6, "M25 58Q12 46 5 72");
        actor(43, 74, 0.22, "he", "sit");
        o(44, 60, 31, 13, "#b76539");
        l(brown2, 19, 64, 56, 74, 32, 86, 39);
        b(brown2, 64, 32, 66, 15, 76, 29);
        dot(77, 31, 2, cream2);
      } else if (k === "\u{1F6A3}") {
        actor(48, 79, 0.239, "i", "sit");
        b(tangerine, 3, 61, 97, 61, 82, 82, 19, 82);
        l(brown2, 5, 67 - 16 * wave, 39, 25 + 14 * wave, 87);
        l(sky, 5, 5, 88, 94, 88);
      } else {
        b("#d7af7b", 73, 5, 98, 7, 98, 96, 42, 96);
        actor(43, 90 - 13 * t, 0.235, "he", "walk");
        l(skin, 6, 48, 56 - 13 * t, 66, 35 - 13 * t);
        l(sea2, 5, 60, 32 - 13 * t, 73, 31 - 13 * t);
      }
      return true;
    }
    if (k === "\u{1F9D8}") {
      at(50, 30, 0.5, 0, () => face("\u{1F60C}", brown2, "bob"));
      r(32, 49, 36, 32, teal, 8);
      for (const i of [-1, 1]) {
        l(skin, 7, 50 + i * 18, 55, 50 + i * 22, 69, 50 + i * 34, 64 - 3 * peak);
        l(navy2, 13, 50 + i * 8, 87, 50 + i * 27, 77, 50 - i * 6, 75);
      }
      return true;
    }
    if (k === "\u{1F938}" && /grandfather|elderly/.test(text)) {
      o(50, 94, 29, 4, "#92513730");
      for (let i of [-1, 1]) {
        const lifted = Math.max(0, i * wave);
        l(navy2, 8, 50 + i * 6, 68, 50 + i * 16, 78 - 10 * lifted, 50 + i * 20, 90 - 10 * lifted);
        l(brown2, 6, 50 + i * 18, 91 - 10 * lifted, 50 + i * 25, 91 - 10 * lifted);
        l(teal, 8, 50 + i * 9, 48, 50 + i * 23, 51 - 8 * wave * i);
        l(skin, 7, 50 + i * 23, 51 - 8 * wave * i, 50 + i * 32, 37 - 13 * wave * i);
      }
      r(34, 40, 32, 32, teal, 6);
      r(34, 58, 32, 4, cream2);
      at(50, 25 + wave, 0.48, 0.09 * wave, () => face("\u{1F913}", "#b8b3ad"));
      return true;
    }
    if (k === "\u{1F938}") {
      at(50, 50, 0.94, (t - 0.5) * Math.PI, () => actor(50, 95, 0.29, "he", "dance"));
      return true;
    }
    if ("\u{1F481}\u{1F645}\u{1FAE1}".includes(k)) {
      portrait(49, 49, 0.85, "bob", "\u{1F642}", red2);
      if (k === "\u{1F645}") {
        l(leaf2, 10, 18, 89, 71, 58);
        l(red2, 10, 82, 89, 29, 58);
        dot(72, 57, 6, skin);
        dot(28, 57, 6, skin);
      }
      if (k === "\u{1FAE1}") {
        l(red2, 11, 22, 82, 8, 51);
        l(skin, 8, 8, 51, 22, 35, 48, 29);
      }
      if (k === "\u{1F481}") {
        l(red2, 11, 74, 86, 89, 81, 89, 65);
        l(skin, 8, 79, 59, 95, 59);
      }
      return true;
    }
    const walk = k === "\u{1F6B6}", run = k === "\u{1F3C3}", travel = walk || run;
    const move = run ? "run" : walk ? "walk" : k === "\u{1F647}" ? "bow" : k === "\u{1F483}" ? "dance" : k === "\u{1F64B}" ? "wave" : k === "\u{1F93E}" ? "cheer" : "idle";
    const x = travel ? 38 + 24 * t : 50;
    o(x, 93, 19, 3, "#8c543322");
    if (k === "\u26F7") l(sea2, 5, 12, 96, 89, 84);
    const multiple = /\b(?:visitors|guests|dancers|students|players|children|runners|hikers|team)\b/i.test(text) && !run;
    if (multiple) {
      actor(32, 92, 0.215, girl ? "she" : "he", move);
      actor(73, 92, 0.215, "you", move);
    } else actor(x, 92, k === "\u{1F483}" ? 0.263 : 0.278, girl ? "she" : run ? "he" : "i", move);
    if (k === "\u{1F93E}") {
      dot(69 + 21 * t, 35 - 12 * peak, 9, tangerine);
      l(cream2, 2, 64 + 21 * t, 31 - 12 * peak, 74 + 21 * t, 38 - 12 * peak);
    } else if (k === "\u{1F483}") {
      note(80, 28, 0.25);
      note(16, 61, 0.2);
    } else if (run) {
      for (let j = 0; j < 3; j++) l(gold, 3, x - 27, 39 + j * 10, x - 15 + j * 2, 39 + j * 10);
    } else if (k === "\u{1F6AE}") {
      r(72, 63, 22, 28, teal, 3);
      dot(79, 49 + t * 23, 6, cream2);
    }
    return true;
  }
  function palm(spread = 1, shade = sea2) {
    r(34, 63, 34, 29, skin, 6);
    r(30, 82, 42, 15, shade, 4);
    l(cream2, 2, 35, 87, 67, 87);
    for (const [x, y, dx] of [[31, 25, -9], [44, 14, -4], [56, 11, 5], [68, 17, 12]]) {
      l(tan, 12, x, 49, x + dx * spread, y + 1);
      l(skin, 11, x, 48, x + dx * spread, y);
    }
    f(skin, "M25 38Q43 44 74 36L74 61Q74 78 48 79Q26 75 25 60Z");
    f(skin, "M54 63Q66 50 82 40C92 32 98 42 89 50L68 71Q52 83 54 63");
    s(tan, 2.6, "M69 51Q56 55 54 65M32 50Q40 54 44 63");
  }
  function cradle(shade) {
    f(tan, "M5 44L23 50L44 63L63 50Q73 42 78 50L91 45Q97 44 96 51Q75 79 50 79L22 73L5 67Z");
    f(skin, "M6 41L25 45Q42 36 59 41L73 48C80 57 69 59 55 55L51 56Q72 60 86 49Q98 43 96 50Q91 59 77 67Q62 77 46 76L18 69L6 65Z");
    s(tan, 2.5, "M71 54Q55 55 48 51M74 65Q62 70 52 69");
    b(shade, 4, 33, 29, 40, 19, 76, 4, 71);
    l(cream2, 3, 20, 42, 14, 68);
  }
  function fist() {
    r(34, 51, 35, 37, skin, 7);
    r(29, 78, 44, 16, sea2, 3);
    r(19, 28, 63, 42, tan, 17);
    for (let i = 0; i < 4; i++) {
      const h = [25, 20, 22, 27][i];
      r(21 + i * 15, h, 14, 24, skin, 7);
      l("#ffdfae", 2.5, 26 + i * 15, h + 6, 30 + i * 15, h + 6);
    }
    f(skin, "M31 66Q22 57 20 45Q20 38 28 39L53 44Q62 52 50 56L37 54Q46 58 55 66Z");
  }
  function thumb() {
    f(tan, "M21 44Q40 33 43 13C44 4 53 5 56 14Q59 26 54 36L80 36Q91 40 86 53L77 78Q75 90 53 86L27 79Z");
    f(skin, "M18 42Q40 32 43 12C46 5 52 6 54 12Q58 24 52 37L63 40L59 81Q41 81 21 74Z");
    for (let i = 0; i < 4; i++) r(55 - i, 36 + 12 * i, 34 - i * 3.2, 11.2, skin, 5);
    r(6, 35, 20, 50, teal, 4);
    dot(16, 74, 3, gold);
  }
  function point() {
    r(31, 56, 37, 32, skin, 5);
    r(26, 80, 47, 17, sea2, 4);
    r(24, 33, 56, 39, tan, 13);
    r(26, 4, 14, 62, skin, 7);
    for (let j = 0; j < 3; j++) r(41 + 13 * j, 30 + 4 * j, 12, 24, skin, 6);
    l(skin, 13, 29, 66, 18, 49, 28, 49, 44, 59);
    s(tan, 2, "M31 49Q40 51 47 59");
  }
  if (hand.includes(k) || k === "\u{1FAF6}") {
    if (k === "\u{1FAF4}") at(50, 50 - 3 * peak, 1, 0, () => cradle(sea2));
    else if (k === "\u{1FAF2}") at(50, 50 + 2 * wave, -1, 0.06, () => cradle(red2), 1);
    else if (k === "\u{1F932}" || k === "\u{1F450}" || k === "\u{1F64C}") {
      for (const i of [-1, 1]) {
        const lifted = k === "\u{1F64C}";
        at(50 + i * 24, 54 - (lifted ? 16 : 3) * peak, -i * 0.52, i * (lifted ? 0.15 : 0.25), () => palm(k === "\u{1F932}" ? 0.08 : 0.8, i === 1 ? leaf2 : teal), 0.72);
        if (lifted) l(gold, 4, 50 + 11 * i, 19, 50 + 16 * i, 7);
      }
    } else if (k === "\u{1F91D}") {
      at(50, 50 - 4 * wave, 0.96, 0, () => {
        b(sea2, 2, 25, 29, 31, 19, 66, 2, 61);
        b(red2, 98, 25, 71, 30, 82, 65, 98, 60);
        b(tan, 24, 36, 49, 30, 76, 35, 83, 59, 56, 75, 19, 59);
        f(skin, "M27 34L41 30L77 56Q84 64 75 67L59 55L73 67Q77 74 68 74L53 62L65 75Q65 81 57 78L21 57Z");
        f("#ec9e60", "M73 35Q55 22 43 32L32 43Q32 55 52 41L72 58L80 54Z");
        for (let i = 0; i < 4; i++) l("#eea365", 7, 27 + i * 8, 55 + i * 5, 24 + i * 8, 61 + i * 5);
        l(cream2, 2, 21, 35, 14, 59);
        l(cream2, 2, 79, 35, 87, 59);
      });
    } else if (k === "\u{1F44D}" || k === "\u{1F44E}") at(50, 50, 0.98, k === "\u{1F44E}" ? Math.PI - 0.1 : 0.09 - 0.15 * peak, thumb);
    else if (k === "\u{1F449}" || k === "\u{1F446}" || k === "\u{1F447}") at(50, 50, 0.98, k === "\u{1F446}" ? 0 : k === "\u{1F447}" ? Math.PI : Math.PI / 2, point);
    else if (k === "\u{1FAF5}") {
      fist();
      dot(37, 33, 14, tan);
      dot(37, 31, 13, skin);
      o(36, 26, 6, 4, "#ffdfae");
    } else if (k === "\u270A") at(50, 51 - 6 * peak, 1, 0, fist);
    else if (k === "\u{1F44F}") {
      const x = 9 - 8 * peak;
      at(50 + x, 50, 0.77, 0.36, () => palm(0.1, tangerine));
      at(50 - x, 54, 0.76, 0.7, () => palm(0.16, sea2));
      rays(68, 15);
    } else if (k === "\u{1F64F}") {
      for (let j of [-1, 1]) {
        l(j === 1 ? red2 : sea2, 18, 49 + j * 33, 83, 49 + j * 18, 69);
        l(skin, 15, 49 + j * 17, 67, 49 + j * 9, 49, 49 + j * 8, 15);
        l(tan, 3, 49 + j * 4, 66, 49 + j * 2, 43);
      }
    } else if (k === "\u270D") {
      at(49 + wave * 5, 53, 0.94, 0, () => {
        b(cream2, 7, 66, 90, 66, 97, 94, 5, 94);
        s(sea2, 3, "M10 80q6 -7 10 0t12 0");
        l(gold, 9, 37, 75, 78, 11);
        b(ink2, 32, 82, 33, 72, 41, 77);
        at(60, 54, 0.8, -0.48, fist);
      });
    } else if (k === "\u{1F44C}" || k === "\u{1F90F}") {
      r(30, 60, 33, 34, skin, 5);
      r(26, 81, 40, 15, tangerine, 4);
      o(45, 56, 24, 22, skin);
      for (let i = 0; i < 3; i++) l(skin, 11, 28 + i * 10, 48, 10 + i * 17, 23 - 6 * i);
      s(skin, 11, k === "\u{1F44C}" ? "M49 45C71 5 98 29 83 52Q78 63 48 60" : "M49 45Q60 17 88 31M44 62Q68 67 87 54");
      s(tan, 2, "M42 47Q47 60 55 65");
    } else if (k === "\u{1F485}") {
      palm(0.7);
      for (let [x, y] of [[25, 25], [41, 14], [60, 11], [76, 17]]) o(x, y + 4, 4, 6, red2);
      l(berry, 6, 87, 12, 75, 20);
      r(83, 4, 13, 17, navy2, 3);
    } else if (k === "\u{1FAF6}") {
      heart(50, 51, 0.55);
      for (let i of [-1, 1]) s(skin, 9, i > 0 ? "M51 31Q78 3 90 35Q95 65 51 84" : "M49 31Q22 3 10 35Q5 65 49 84");
    } else {
      at(50, 50, 0.96, k === "\u{1F44B}" ? -0.12 + wave * 0.19 : 0, () => palm(k === "\u270B" ? 0.14 : 1));
      if (k === "\u{1F44B}") rays(81, 13);
    }
    return true;
  }
  if (body.includes(k)) {
    if (k === "\u{1F4AA}") {
      if (/strong wind|harsh conditions/.test(text)) {
        const winter = text.includes("winter");
        o(48, 89, 39, 7, winter ? "#c3e0ee" : leaf2);
        at(46, 86, 0.84, 0.06 + 0.15 * peak, () => {
          l(brown2, 10, 50, 48, 48, 18, 56, -6);
          l(brown2, 5, 49, 25, 27, -3);
          l(brown2, 5, 49, 25, 68, -6);
          for (const [x, y] of [[26, -7], [66, -10], [46, -28]]) {
            dot(x, y, 20, leaf2);
            o(x, y - 8, 18, 11, winter ? white : "#96ba5c");
          }
        });
        s(sky, 4, "M6 22H30Q45 22 38 11M5 34H48M12 46H30Q45 46 38 59");
        return true;
      }
      if (/elbows/.test(text)) {
        r(34, 45, 32, 47, sea2, 7);
        at(49, 26, 0.49, 0, () => face("\u{1F642}", brown2, "bob"));
        for (let i of [-1, 1]) {
          const x = 50 + i * 36, y = 69 - 26 * t;
          l(sea2, 10, 50 + i * 12, 50, x, y);
          l(skin, 8, x, y, 50 + i * 24, 47 - 24 * t);
          dot(x, y, 9, red2);
          dot(x, y, 5, gold);
        }
        return true;
      }
      f(skin, "M11 72L21 21L42 14L54 27L49 36L35 31L36 62C41 45 60 46 67 55C83 44 98 60 92 82Q59 96 12 85Z");
      s(tan, 4, "M13 83Q61 94 91 80");
      s(tan, 3, "M34 68Q41 55 54 55");
      l(skin, 10, 43, 22, 50, 32);
      s(tan, 3, "M22 27L37 24L46 33");
      rays(64, 28);
    } else if (k === "\u{1F463}") {
      for (let i of [-1, 1]) {
        at(50 + 21 * i, 50 + 13 * i + 5 * wave * i, 0.55, i * 0.21, () => {
          if (/dog/.test(text)) {
            o(50, 65, 28, 19, brown2);
            for (let j = 0; j < 4; j++) o(17 + 22 * j, 18 + (j === 0 || j === 3 ? 13 : 0), 10, 14, brown2);
            return;
          }
          if (/chicken/.test(text)) {
            for (let j = 0; j < 3; j++) l(brown2, 8, 50, 62, 15 + 35 * j, j === 1 ? 6 : 23);
            l(brown2, 8, 50, 63, 50, 85);
            return;
          }
          o(50, 77, 16, 20, tan);
          o(50, 45, 20, 23, tan);
          r(36, 40, 28, 32, tan);
          for (let j = 0; j < 5; j++) dot(50 + (j - 2) * 11 * i, 10 + j * 4, 7 - j * 0.75, tan);
        });
      }
    } else if (k === "\u{1F9B6}" || k === "\u{1F9B5}") {
      f(skin, k === "\u{1F9B5}" ? "M19 12L51 8L71 36Q79 48 59 63L51 78L65 86Q72 94 56 94L29 92L26 84L43 50L19 28Z" : "M20 7L55 7Q48 51 61 54L87 68Q98 84 77 87L31 88Q8 87 16 61Z");
      if (k === "\u{1F9B6}") {
        o(32, 63, 7, 6, tan);
        s(tan, 3, "M19 84Q43 90 82 85M69 65Q72 74 69 82M77 68Q81 73 78 81");
      } else {
        s(tan, 3, "M33 78L49 51L58 49");
        o(61, 43, 8, 6, blush);
      }
    } else if (k === "\u{1F9E0}") {
      r(58, 59, 15, 32, rose2, 6);
      o(75, 63, 14, 15, "#d85f69");
      for (let [x, y, d] of [[23, 53, 17], [27, 36, 17], [45, 28, 18], [68, 33, 19], [76, 47, 18], [52, 53, 23], [34, 57, 16]]) dot(x, y, d, rose2);
      s("#c34a54", 3.7, "M20 45Q37 33 33 58M44 16Q38 33 49 35Q63 36 58 21M44 67Q36 45 54 49L63 52Q69 52 69 42Q71 32 80 36M63 61Q75 53 82 57");
    } else if (k === "\u{1F443}") {
      f(skin, "M39 7L64 7C61 43 84 47 84 60Q84 79 68 78Q47 96 34 80C3 86 19 50 27 47Z");
      o(35, 73, 10, 5, brown2);
      o(65, 73, 10, 5, brown2);
      s(tan, 3, "M40 35Q28 58 46 61");
    } else if (k === "\u{1F441}" || k === "\u{1F440}") {
      const both = k === "\u{1F440}";
      for (const x of both ? [27, 73] : [50]) at(x, 50, both ? 0.49 : 1, 0, () => {
        f(ink2, "M4 50Q48 -10 96 49Q48 110 4 50");
        f(white, "M9 50Q48 2 91 50Q48 99 9 50");
        const v = 52 + wave * 6;
        dot(v, 50, 21, teal);
        dot(v, 50, 14, navy2);
        dot(v + 5, 42, 6, white);
      }, both ? 0.92 : 1);
    } else if (k === "\u{1F445}" || k === "\u{1F444}" || k === "\u{1F48B}") {
      f(red2, "M5 47C26 38 32 18 50 31C69 18 78 38 95 47Q47 108 5 47");
      f(berry, "M11 47C32 47 41 35 51 44C62 36 72 48 89 47Q50 71 11 47");
      if (k === "\u{1F445}") {
        r(30, 49, 40, 41, rose2, 21);
        l(red2, 3, 50, 57, 50, 71);
      } else s(rose2, 3, "M34 65Q45 70 55 68");
    } else if (k === "\u{1FAC1}") {
      for (const i of [1, -1]) at(50, 50, 1 + 0.04 * peak, 0, () => {
        f("#ef9386", i === 1 ? "M45 36C41 7 10 31 8 78Q7 95 39 80Q46 78 45 36" : "M55 36C59 7 90 31 92 78Q93 95 61 80Q54 78 55 36");
        l(berry, 4, 50, 33, 50 + i * 15, 49, 50 + i * 24, 68);
        l(berry, 3, 50 + i * 17, 54, 50 + i * 29, 50);
      });
      l(berry, 7, 50, 9, 50, 34);
    } else if (k === "\u{1FAC0}") {
      at(50, 50, 0.95 + 0.05 * Math.sin(t * tau2 * 2), 0, () => {
        s(red2, 12, "M22 50C12 5 80 2 65 44");
        l(sea2, 12, 25, 12, 31, 46, 79, 22);
        f(red2, "M82 76Q86 99 55 90Q11 76 14 47Q21 28 45 37C58 21 80 30 82 76");
        s(berry, 4, "M42 40Q69 52 67 79M57 54L76 56");
      });
    } else if (k === "\u{1F9B7}") {
      f("#a9cecd", "M11 36Q4 -3 50 13Q95 -2 90 37Q77 130 59 78Q51 46 41 78Q25 131 11 36");
      f(white, "M15 36Q10 0 50 17Q95 2 85 37Q72 112 62 72Q51 37 38 72Q26 114 15 36");
      star(78, 18, 13, gold, 4);
    } else {
      f(skin, "M18 52C6 12 43 -4 68 15Q96 33 67 63Q47 110 27 90C11 74 24 65 18 52");
      s(tan, 6, "M28 38C44 -1 87 36 58 53Q41 63 44 74M26 52Q45 35 45 51Q53 65 32 65");
    }
    return true;
  }
  function anger() {
    for (let i = 0; i < 4; i++) at(50, 50, 1, i * Math.PI / 2, () => s(red2, 9, "M13 42Q42 46 42 13"));
  }
  function note(x, y, z) {
    at(x, y, z, wave * 0.12, () => {
      s(navy2, 8, "M27 74L27 25L77 14L77 62");
      b(sea2, 24, 23, 80, 10, 80, 29, 24, 41);
      o(19, 77, 16, 13, teal);
      o(68, 65, 16, 13, teal);
    });
  }
  function bubble(x, y, z) {
    dot(x, y, z, sky);
    dot(x, y, z * 0.9, "#dff7ef");
    o(x - 3, y - z * 0.4, z * 0.45, z * 0.23, white);
    o(x + z * 0.44, y + z * 0.49, z * 0.13, z * 0.09, white);
  }
  if ("\u{1F4A7}\u{1F4A6}\u{1FA78}\u{1FAE7}".includes(k)) {
    if (k === "\u{1FAE7}") {
      bubble(62, 63 - 10 * t, 28);
      bubble(24, 44 - 7 * t, 16);
      bubble(47, 26 - 9 * t, 10);
    } else if (k === "\u{1F4A6}") {
      for (let j of [-1, 0, 1]) at(50 + 29 * j, 40 + 20 * t + 12 * j * j, 0.51, -j * 0.5, () => drop(50, 50, 1));
    } else if (k === "\u{1FA78}") drop(50, 48 + 5 * t, 0.97, red2);
    else if (/tears|sweat/.test(text)) {
      const tears = text.includes("tears");
      at(43, 49, 0.81, 0.09, () => face(tears ? "\u{1F61F}" : "\u{1F623}", brown2, "bob"));
      drop(tears ? 61 : 80, (tears ? 64 : 30) + 11 * t, 0.26);
    } else if (/humid|condens|wet|dribb?le|drip|rain|spray/.test(text)) {
      for (let j = 0; j < 3; j++) drop(22 + 28 * j, 27 + 37 * ((t + j * 0.32) % 1), j === 1 ? 0.61 : 0.41);
    } else if (/pond|stream|on the water|sea water|deep water|still water|green fields|near the shore/.test(text)) {
      const oil = /oil/.test(text), poison = /poison/.test(text);
      o(50, 61, 46, 26, poison ? "#9cb158" : sky);
      o(50, 57, 30, 12, oil ? ink2 : sea2);
      o(50, 57, 21, 7, oil ? violet : sky);
      s(white, 4, "M16 52Q17 46 28 45M67 73Q78 72 82 66");
      if (!/oil|poison|still water/.test(text)) drop(50, 25 + 22 * t, 0.41, sea2);
    } else if (/freeze|ice melt/.test(text)) {
      const z = action === "freeze" ? t : 1 - t;
      drop(50, 50, 0.35 + 0.59 * (1 - z), sky);
      at(50, 50, 0.3 + 0.68 * z, 0, () => {
        r(13, 13, 74, 74, "#368bdcd9", 12);
        r(19, 19, 62, 62, "#82ddec", 10);
        for (let i = 0; i < 3; i++) at(50, 50, 1, i * Math.PI / 3, () => {
          l(white, 4, 50, 24, 50, 76);
          l(white, 3, 43, 30, 50, 36, 57, 30);
          l(white, 3, 43, 70, 50, 64, 57, 70);
        });
      });
    } else if (/warm|boil/.test(text)) {
      drop(50, 61, 0.76, sky);
      for (let j of [-1, 0, 1]) s(tangerine, 4, "M" + (50 + 16 * j + wave * 3) + " 29q8 -6 1 -12t0 -12");
    } else if (/tap|pipe|narrow tube/.test(text)) {
      r(4, 12, 57, 18, "#8097a1", 5);
      r(47, 14, 16, 25, "#8097a1", 3);
      l("#cfe2e8", 4, 9, 17, 54, 17, 54, 26);
      r(43, 34, 24, 7, navy2, 3);
      drop(55, 51 + 26 * t, 0.46, sky);
    } else drop(50, 48 + 5 * t, 0.97, /blue ink/.test(text) ? navy2 : /oil|grease|fuel/.test(text) ? "#ab722e" : sky);
    return true;
  }
  if ("\u{1F632}\u{1F4A5}\u2728\u2B50\u{1F31F}\u{1F4AB}\u{1F389}\u{1F38A}\u{1F386}".includes(k)) {
    if (k === "\u2728") {
      star(39, 51, 32 + 4 * peak, gold, 4);
      star(78, 23, 13 + 3 * peak, tangerine, 4);
      star(72, 79, 16, gold, 4);
      star(39, 51, 13, cream2, 4);
    } else if (k === "\u{1F4AB}") {
      s(gold, 6, "M81 36Q105 56 67 71C2 101 -16 55 43 31Q95 15 62 43");
      star(49, 32, 23, tangerine);
    } else if (k === "\u2B50" || k === "\u{1F31F}") {
      star(50, 52, 39 + 4 * peak, tangerine);
      star(50, 50, 38 + 4 * peak, gold);
      star(39, 40, 11, cream2, 4);
      if (k === "\u{1F31F}") for (let i = 0; i < 5; i++) at(50, 50, 1, Math.PI / 5 + i * tau2 / 5, () => l(tangerine, 4, 50, 7, 50, 17));
    } else if (k === "\u{1F4A5}") {
      star(50, 51, 39 + 8 * peak, tangerine, 9);
      star(50, 51, 28 + 3 * peak, gold, 8);
      star(50, 51, 16, cream2, 6);
      l(red2, 4, 9, 21, 19, 26);
      rays(79, 24, red2);
    } else {
      if (k === "\u{1F389}") {
        b(red2, 6, 94, 20, 36, 62, 78);
        b(gold, 14, 61, 18, 48, 49, 80, 36, 86);
        s(berry, 7, "M22 39Q45 55 61 77");
        s(teal, 5, "M42 54C37 24 76 45 58 15");
        s(tangerine, 4, "M54 65Q54 48 81 53");
      } else if (k === "\u{1F38A}") {
        l(sea2, 4, 50, 3, 50, 21);
        f(red2, "M17 47A33 33 0 0 1 83 47Q50 26 17 47");
        l(gold, 6, 32, 19, 69, 19);
      }
      for (let i = 0; i < 13; i++) {
        const v = i * 2.4, a = (i % 3 + 2) * (8 + 3 * t), c = [teal, gold, red2, violet][i % 4];
        const x = (k === "\u{1F389}" ? 57 : 50) + Math.cos(v) * a * 0.8, y = (k === "\u{1F389}" ? 39 : 47) + Math.sin(v) * a * 0.8 + 8 * t;
        if (i % 2) l(c, 4, x, y, x + 5 * Math.sin(v), y + 7 * Math.cos(v));
        else dot(x, y, 3, c);
      }
    }
    return true;
  }
  if ("\u2665\u2764\u{1F493}\u{1F495}\u{1F494}\u{1F497}\u{1F49E}\u{1F49B}\u{1F49A}\u{1FA77}\u{1F49D}".includes(k)) {
    if (k === "\u{1F495}" || k === "\u{1F49E}") {
      heart(35, 61, 0.67);
      heart(72, 33 - 5 * t, 0.53, rose2);
    } else {
      heart(50, 52, 0.92 + 0.08 * peak, k === "\u2665" ? berry : k === "\u{1F49B}" ? gold : k === "\u{1F49A}" ? leaf2 : k === "\u{1FA77}" ? rose2 : red2);
      if (k === "\u{1F497}") {
        heart(50, 52, 0.65, rose2);
        heart(50, 52, 0.35, cream2);
      }
      if (k === "\u{1F493}") l(cream2, 5, 14, 52, 36, 52, 45, 33, 54, 69, 62, 46, 67, 52, 86, 52);
      if (k === "\u{1F494}" && !raw.includes("\u{1FA79}")) l(cream2, 6, 50, 17, 43, 42, 56, 51, 45, 62, 54, 91);
      if (raw.includes("\u{1FA79}") || k === "\u{1F49D}") l(cream2, 10, 29, 64, 71, 37);
    }
    return true;
  }
  if ("\u{1F3B5}\u{1F3B6}".includes(k)) {
    if (k === "\u{1F3B5}") note(51, 51 - 4 * peak, 0.96);
    else {
      note(34, 59 - 6 * peak, 0.64);
      note(76, 34 - 4 * wave, 0.47);
    }
    return true;
  }
  if ("\u{1F4AC}\u{1F5E8}\u{1F4AD}\u{1F5EF}".includes(k)) {
    if (k === "\u{1F4AD}") {
      for (let [x, y, d] of [[26, 36, 21], [44, 28, 21], [68, 30, 19], [78, 44, 18], [59, 52, 19], [38, 47, 21], [28, 76, 9], [14, 89, 5]]) dot(x, y, d, teal);
    } else if (k === "\u{1F5EF}") {
      b(red2, 4, 19, 31, 24, 40, 5, 62, 19, 92, 9, 84, 39, 98, 63, 69, 63, 85, 88, 52, 70, 16, 78, 21, 55);
    } else {
      f(k === "\u{1F4AC}" ? sea2 : teal, "M33 13H65Q95 13 95 42T65 71H58Q45 84 18 87L27 70Q5 65 5 42Q5 13 33 13");
    }
    for (let j = 0; j < 3; j++) dot(32 + 18 * j, 42 - 4 * Math.sin(t * tau2 - j), 5.6, white);
    return true;
  }
  if ("\u{1F4A8}\u{1F300}\u2668\u3030\u27B0".includes(k)) {
    if (k === "\u2668") {
      s(red2, 6, "M22 67C-30 99 130 99 77 67");
      s(tangerine, 4, "M29 69Q45 75 71 69");
      for (let x of [26, 50, 74]) s(red2, 6, "M" + x + " " + (57 + 3 * wave) + "q-7 -11 0 -24t0 -24");
    } else if (k === "\u{1F4A8}") {
      at(50 + 5 * wave, 50, 0.92, 0, () => {
        s(sea2, 7, "M8 43H53C79 43 70 8 50 17Q44 20 43 27");
        s(sky, 7, "M27 56H82Q99 56 94 42");
        s(teal, 6, "M11 70H55Q75 70 64 85");
      });
    } else if (k === "\u{1F300}") {
      at(50, 50, 0.95, t * tau2 * 0.6, () => s(sea2, 7, "M45 46C40 27 75 27 65 54C51 85 12 58 25 29C43 -8 109 20 85 68Q61 108 14 77"));
    } else if (k === "\u27B0") s(teal, 7, "M7 77C112 32 50 -7 35 42Q29 67 92 77");
    else s(sea2, 8, "M7 61Q24 23 48 49T93 41");
    return true;
  }
  if ("\u{1F50A}\u{1F508}\u{1F507}".includes(k)) {
    r(6, 34, 28, 32, sea2, 6);
    b(navy2, 26, 37, 53, 14, 53, 86, 26, 63);
    if (k === "\u{1F507}") {
      l(red2, 7, 66, 35, 90, 65);
      l(red2, 7, 90, 35, 66, 65);
    } else for (let i = 0; i < (k === "\u{1F508}" ? 1 : 3); i++) {
      const y = 10 + i * 9;
      s(teal, 5, "M" + (62 + i * 10) + " " + (50 - y) + "q" + (7 + 5 * peak) + " " + y + " 0 " + 2 * y);
    }
    return true;
  }
  if (k === "\u{1F4A2}") {
    at(50, 50, 0.9 + 0.14 * peak, 0, anger);
    return true;
  }
  if (k === "\u{1F3AD}") {
    for (let i of [-1, 1]) at(50 + 18 * i, 50 + 11 * i, 0.59, 0.2 * i, () => {
      f(i === 1 ? red2 : teal, "M6 8Q50 23 94 8Q94 81 50 96Q6 85 6 8");
      o(28, 40, 10, 6, cream2);
      o(72, 40, 10, 6, cream2);
      s(cream2, 7, i === 1 ? "M30 69Q50 44 70 69" : "M30 59Q50 85 70 59");
    });
    return true;
  }
  if ("\u{1F4C8}\u{1F4C9}\u{1F4CA}\u{1F4F6}".includes(k)) {
    const up = k !== "\u{1F4C9}";
    for (let j = 0; j < 4; j++) {
      const v = (20 + 16 * (up ? j : 3 - j)) * (0.65 + 0.35 * t);
      r(13 + 20 * j, 84 - v, 15, v, k === "\u{1F4F6}" ? teal : [sky, sea2, teal, leaf2][j], 3);
    }
    l(ink2, 4, 8, 8, 8, 85, 94, 85);
    if (k === "\u{1F4C8}" || k === "\u{1F4C9}") at(50, 50, 1, 0, () => {
      l(berry, 5, 18, 60, 41, 32, 54, 41, 87, 10);
      l(berry, 5, 70, 11, 88, 9, 88, 26);
    }, up ? 1 : -1);
    return true;
  }
  if (k === "\u2696") {
    l(ink2, 6, 50, 16, 50, 84);
    l(ink2, 9, 30, 87, 70, 87);
    at(50, 27, 1, 0.13 * wave, () => {
      for (let x of [21, 79]) {
        l(sea2, 3, x - 15, 82, x, 50, x + 15, 82);
        f(gold, "M" + (x - 18) + " 82q18 27 36 0Z");
      }
      l(ink2, 5, 16, 49, 84, 49);
      dot(50, 49, 7, gold);
    });
    return true;
  }
  if (k === "\u{1F573}") {
    o(50, 55, 46, 26, tan);
    o(50, 50, 42, 21, brown2);
    o(50, 54, 39, 17, ink2);
    for (let x of [16, 38, 70, 81]) dot(x, 77 + Math.sin(x) * 9, 4, tan);
    return true;
  }
  if (k === "\u269B" || k === "\u2623" || k === "\u267B") {
    if (k === "\u2623") dot(50, 50, 46, gold);
    for (let i = 0; i < 3; i++) at(50, 50, 0.97, i * tau2 / 3 + 0.38 * t, () => {
      if (k === "\u269B") {
        s(sea2, 3, "M8 50A42 15 0 1 0 92 50A42 15 0 1 0 8 50");
        dot(11, 45, 5, teal);
      } else if (k === "\u267B") {
        s(leaf2, 10, "M17 59L39 19Q50 1 60 17L67 29");
        b(leaf2, 51, 33, 78, 17, 79, 45);
      } else s(ink2, 7, "M38 14A18 18 0 1 0 62 14");
    });
    if (k !== "\u267B") dot(50, 50, 7, k === "\u2623" ? ink2 : red2);
    return true;
  }
  if (k === "\u{1F47B}" || k === "\u{1F47D}" || k === "\u{1F47E}" || k === "\u{1F916}" || k === "\u2620") {
    if (k === "\u{1F47B}") {
      at(50, 51 - 5 * peak, 0.98, 0, () => {
        f("#c7dce6", "M7 87Q1 4 45 7Q87 1 95 91L74 80L62 95L42 82L27 94Z");
        f(white, "M12 79Q6 11 46 12Q81 7 89 78L72 72L62 87L42 75L27 87Z");
        for (let x of [33, 66]) o(x, 44, 5, 9, ink2);
        o(48, 60, 9, 10, brown2);
      });
    } else if (k === "\u2620") {
      l(ink2, 8, 14, 78, 89, 19);
      l(ink2, 8, 10, 18, 85, 79);
      dot(50, 44, 35, "#dae5ed");
      r(30, 57, 40, 26, "#dae5ed", 6);
      dot(37, 44, 10, ink2);
      dot(63, 44, 10, ink2);
      l(ink2, 4, 43, 75, 43, 83);
      l(ink2, 4, 56, 75, 56, 83);
    } else if (k === "\u{1F916}") {
      r(9, 24, 82, 62, sea2, 14);
      l(ink2, 4, 50, 10, 50, 23);
      dot(50, 10, 7, red2);
      for (let x of [31, 69]) dot(x, 47, 10, cream2);
      l(cream2, 6, 31, 68, 69, 68);
    } else {
      f(leaf2, "M5 44C3 -7 95 -7 95 44Q83 77 50 94Q14 77 5 44");
      o(33, 44, 9, 14, ink2);
      o(67, 44, 9, 14, ink2);
      o(50, 71, 9, 3, ink2);
    }
    return true;
  }
  if (ticks.includes(k) || k === "\u2795") {
    if ("\u2705\u2611\u2714".includes(k)) {
      if (k === "\u2611") {
        r(10, 12, 76, 76, sea2, 9);
        r(16, 18, 64, 64, cream2, 5);
      }
      if (k === "\u2705") dot(49, 52, 40, "#d5edc1");
      l(teal, 11, 16, 55, 39, 76, 86, 21);
      if (k === "\u2705" && peak > 0.35) rays(66, 75);
    } else if (k === "\u274C" || k === "\u2716") {
      const c = k === "\u274C" ? red2 : ink2;
      l(c, 12, 18, 22, 81, 81);
      l(c, 12, 80, 21, 21, 80);
    } else if (k === "\u2B55" || k === "\u{1F6AB}") {
      s(red2, 9, "M50 11A39 39 0 1 0 50 89A39 39 0 1 0 50 11");
      if (k === "\u{1F6AB}") l(red2, 9, 22, 23, 79, 77);
    } else if (k === "\u{1F6D1}") {
      b(red2, 31, 5, 69, 5, 95, 31, 95, 69, 69, 95, 31, 95, 5, 69, 5, 31);
      at(50, 50, 0.73, 0, () => palm(0.15, navy2));
    } else if ("\u2795\u2796\u2797".includes(k)) {
      l(teal, 12, 16, 50, 84, 50);
      if (k === "\u2795") l(teal, 12, 50, 16, 50, 84);
      if (k === "\u2797") {
        dot(50, 24, 7, teal);
        dot(50, 76, 7, teal);
      }
    } else if (k === "\u2754" || k === "\u2753") {
      at(50, 50, 0.95, wave * 0.12, () => {
        const c = k === "\u2754" ? sea2 : red2;
        s(c, 12, "M25 32C27 5 75 5 75 31Q75 47 59 52Q49 55 49 66");
        dot(49, 85, 7, c);
      });
    } else {
      if (k === "\u26A0") b(gold, 50, 5, 96, 89, 4, 89);
      const c = k === "\u26A0" ? ink2 : red2;
      l(c, 11, 50, k === "\u26A0" ? 36 : 12, 50, 58);
      dot(50, k === "\u26A0" ? 75 : 80, 6, c);
    }
    return true;
  }
  if (arrows.includes(k) || "\u2198\u21A9\u{1F503}".includes(k)) {
    if ("\u{1F504}\u{1F503}\u{1F501}".includes(k)) {
      for (let j = 0; j < 2; j++) at(50, 50, 1, j * Math.PI + (k === "\u{1F501}" ? 0 : 0.35 * t), () => {
        const c = j === 0 ? sea2 : teal;
        if (k === "\u{1F501}") {
          s(c, 8, "M11 41Q11 26 27 26H80");
          l(c, 8, 69, 13, 83, 26, 69, 39);
        } else {
          s(c, 8, "M17 40Q31 -3 73 27");
          l(c, 8, 74, 12, 78, 31, 57, 32);
        }
      }, k === "\u{1F504}" ? -1 : 1);
    } else if (k === "\u{1F500}") {
      for (let i of [-1, 1]) at(50, 50, 1, 0, () => {
        const c = i === 1 ? teal : tangerine;
        s(c, 8, "M9 74C50 74 48 25 84 25");
        l(c, 7, 75, 12, 89, 25, 76, 39);
      }, i);
    } else if ("\u21AA\u21A9".includes(k)) {
      at(50, 50, k === "\u21AA" ? 1 : -1, 0, () => {
        s(teal, 9, "M76 28H33C3 28 3 72 33 72H84");
        l(teal, 9, 68, 55, 87, 72, 68, 89);
      }, 1);
    } else {
      const angle = { "\u2195": 2, "\u2B06": -2, "\u2B07": 2, "\u2197": -1, "\u2196": -3, "\u2198": 1, "\u2199": 3, "\u2B05": 4, "\u{1F519}": 4 }[k] || 0;
      at(50, 50, 0.98, angle * Math.PI / 4, () => {
        l(teal, 9, 10, 50, 89, 50);
        l(teal, 9, 67, 26, 89, 50, 67, 74);
        if ("\u2194\u2195".includes(k)) l(teal, 9, 32, 26, 10, 50, 32, 74);
        if (k === "\u{1F519}") l(ink2, 7, 8, 27, 8, 74);
      });
    }
    return true;
  }
  if ("\u23F8\u23E9\u25B6\u23EA".includes(k)) {
    if (k === "\u23F8") {
      r(24, 16, 18, 68, sea2, 5);
      r(58, 16, 18, 68, sea2, 5);
    } else if (k === "\u25B6") b(teal, 25, 11, 86, 50, 25, 89);
    else at(50, 50, k === "\u23EA" ? -1 : 1, 0, () => {
      for (let x of [10, 50]) b(teal, x, 18, x + 43, 50, x, 82);
    }, 1);
    return true;
  }
  if (shapes[k] || "\u25AB\u25FC\u26AA\u25FB\u{1F7E1}\u2B1B".includes(k)) {
    const c = shapes[k] || ("\u25AB\u26AA\u25FB".includes(k) ? white : k === "\u{1F7E1}" ? gold : ink2);
    if ("\u{1F537}\u{1F539}".includes(k)) {
      b(c, 50, 8, 92, 50, 50, 92, 8, 50);
      b("#ffffff44", 50, 8, 50, 92, 8, 50);
    } else if (k === "\u{1F53A}") b(c, 50, 10, 94, 84, 6, 84);
    else if ("\u{1F7EB}\u{1F7E7}\u{1F7E6}\u{1F7EA}\u2B1C\u25AB\u25FC\u25FB\u2B1B".includes(k)) {
      r(12, 12, 76, 76, k === "\u2B1C" ? "#c9d1d4" : ink2, 6);
      r(12, 10, 76, 73, c, 6);
      l("#ffffff33", 5, 20, 20, 77, 20);
    } else {
      dot(50, 50, 40, c);
      o(37, 31, 11, 6, "#ffffff77");
      if (k === "\u{1F518}") {
        dot(50, 50, 30, white);
        dot(50, 50, 16, teal);
      }
    }
    return true;
  }
  if ("\u2640\u2642\u26A7".includes(k)) {
    const c = k === "\u2640" ? red2 : k === "\u2642" ? sea2 : violet;
    s(c, 7, "M40 24A25 25 0 1 0 40 74A25 25 0 1 0 40 24");
    if (k !== "\u2642") {
      l(c, 6, 40, 74, 40, 96);
      l(c, 6, 30, 85, 50, 85);
    }
    if (k !== "\u2640") {
      l(c, 6, 58, 30, 83, 7);
      l(c, 6, 62, 7, 83, 7, 83, 28);
    }
    return true;
  }
  if (k === "\u2695") {
    l(teal, 8, 50, 12, 50, 91);
    s(sea2, 6, "M75 27C22 -8 8 35 53 44Q95 56 46 66T43 87");
    dot(74, 26, 7, sea2);
    return true;
  }
  if (k === "\u{1F4A4}") {
    for (const [x, y, d] of [[13, 65, 23], [35, 38, 22], [61, 9, 29]]) l(sea2, 6, x, y, x + d, y, x, y + d, x + d, y + d);
    return true;
  }
  const word = labels[k];
  if (word) {
    if (k === "\u{1F4AF}") {
      s(red2, 4, "M14 76L84 66M23 86L80 79");
    } else if (k === "\u{1F194}") {
      r(4, 14, 92, 72, teal, 7);
      r(7, 24, 86, 58, cream2, 5);
      portrait(29, 53, 0.45, "", "\u{1F642}", sea2);
    } else if (k !== "\u{1F524}" && k !== "\u{1F520}" && k !== "\u{1F522}" && k !== "\u{1F523}") {
      r(6, 15, 88, 70, k === "\u{1F198}" ? red2 : sea2, 9);
    }
    const id = k === "\u{1F194}", reward = k === "\u{1F4AF}", tiles = "\u{1F524}\u{1F520}\u{1F522}\u{1F523}".includes(k);
    const d = id ? 21 : Math.min(88 / word.length, 50);
    for (let j = 0; j < word.length; j++) {
      const x = (id ? 70 : 50) + (j - (word.length - 1) * 0.5) * d;
      at(x, reward ? 40 : 50, d / 32, tiles ? (j - 1) * 0.12 : reward ? -0.16 : 0, () => {
        if (tiles) r(34, 25, 32, 50, [red2, teal, gold][j], 5);
        s(id ? ink2 : reward ? red2 : cream2, 4.5, letters[word[j]]);
      });
    }
    return true;
  }
  return false;
}
var labels = { "\u{1F524}": "abc", "\u{1F520}": "ABC", "\u{1F522}": "123", "\u{1F523}": "+?!", "\u{1F194}": "ID", "\u{1F193}": "FREE", "\u{1F17F}": "P", "\u{1F198}": "SOS", "\u{1F195}": "NEW", "\u{1F4AF}": "100", "\u{1F3E7}": "ATM", "\u2139": "i" };
var letters = {
  "0": "M50 35C37 35 37 65 50 65C63 65 63 35 50 35",
  "1": "M42 42L50 35V65M43 65H57",
  "2": "M41 43C43 27 75 34 41 65H59",
  "3": "M40 36H58L46 48C65 44 63 70 42 63",
  "+": "M40 50H60M50 39V61",
  "!": "M50 36V53M50 62V64",
  "?": "M41 43C41 31 62 30 58 44L50 53V55M50 63V64",
  a: "M59 44V63M59 54C59 40 41 40 41 54S59 68 59 54",
  b: "M41 36V63M41 54C41 40 59 40 59 54S41 68 41 54",
  c: "M58 46C37 34 35 75 58 62",
  A: "M39 65L50 35L61 65M44 55H56",
  B: "M42 65V35H50C62 35 62 50 50 50H42H50C64 50 64 65 50 65Z",
  C: "M60 38C36 24 36 76 60 62",
  D: "M42 65V35Q60 33 60 50T42 65Z",
  E: "M59 35H41V65H59M41 50H55",
  F: "M59 35H41V65M41 50H55",
  I: "M42 35H58M50 35V65M42 65H58",
  i: "M50 35V36M50 46V65",
  M: "M40 65V35L50 52L60 35V65",
  N: "M41 65V35L59 65V35",
  O: "M50 35C36 35 36 65 50 65C64 65 64 35 50 35",
  P: "M42 65V35H50C64 35 64 53 50 53H42",
  R: "M42 65V35H50C64 35 64 53 50 53H42M49 53L60 65",
  S: "M59 38C41 27 34 45 49 49S62 69 40 62",
  T: "M39 35H61M50 35V65",
  W: "M38 35L44 65L50 49L56 65L62 35"
};

// ../lab21/EibunLab21/series/games/eigonou/src/picture/paper.js
function pens(g, raw, rig2) {
  const curve = (coords) => {
    g.beginPath();
    g.moveTo(coords[0], coords[1]);
    for (let i = 2; i < coords.length; i += 2) g.lineTo(coords[i], coords[i + 1]);
  };
  return {
    g,
    raw,
    rig: rig2,
    oval(x, y, w, h, c) {
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(x, y, Math.abs(w), Math.abs(h), 0, 0, Math.PI * 2);
      g.fill();
    },
    rect(x, y, w, h, c, r = 0) {
      g.fillStyle = c;
      g.beginPath();
      if (r && g.roundRect) g.roundRect(x, y, w, h, r);
      else g.rect(x, y, w, h);
      g.fill();
    },
    line(c, w, ...pts) {
      g.strokeStyle = c;
      g.lineWidth = w;
      curve(pts);
      g.stroke();
    },
    poly(c, ...pts) {
      g.fillStyle = c;
      curve(pts);
      g.closePath();
      g.fill();
    },
    path(c, d) {
      g.fillStyle = c;
      g.fill(new Path2D(d));
    },
    stroke(c, w, d) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.stroke(new Path2D(d));
    }
  };
}
function sketch(g, raw, x, y, d, t = 1) {
  if (typeof raw !== "string") return false;
  const k = raw.match(/^\p{Extended_Pictographic}/u)?.[0];
  if (!k) return false;
  if (!(d > 0)) return true;
  g.save();
  try {
    g.translate(x - d / 2, y - d / 2);
    g.scale(d / 100, d / 100);
    g.lineJoin = g.lineCap = "round";
    g.setLineDash([]);
    const p = pens(g, raw, rig);
    p.scene = drawing.get(g);
    return world(k, p, t) || props(k, p, t) || cast(k, p, t);
  } finally {
    g.restore();
  }
}
var drawing = /* @__PURE__ */ new WeakMap();

// ../lab21/EibunLab21/series/games/eigonou/src/picture/jump.js
var clamp = (x) => Math.max(0, Math.min(1, x));
function ease(a, b, x) {
  const p = clamp((x - a) / (b - a));
  return p * p * (3 - 2 * p);
}
function clock(move, time) {
  const n = move === "skip" ? 3 : move === "hop" || move === "dance" ? 2 : 1;
  const step = Math.min(n - 1, Math.floor(clamp(time) * n));
  const t = clamp(time * n - step), a = 0.253, b = 0.737, u = clamp((t - a) / (b - a));
  const flight = 4 * u * (1 - u), load = ease(0, 0.155, t) * (1 - ease(0.155, a, t)), land = ease(b, 0.834, t) * (1 - ease(0.834, 1, t));
  const reach = ease(0.14, 0.41, t) * (1 - ease(0.53, 0.814, t));
  return { n, step, t, u, flight, load, land, reach, advance: (step + u) / n };
}
function jumpPose(pose, move, time, { L: L2, H: H2, m, k, w, sole }) {
  const { step, t, flight, load, land, reach } = clock(move, time);
  const skip = move === "skip", leap = move === "leap", one = skip || move === "hop", dance = move === "dance";
  const lift = (leap ? 99 : one ? 40 : dance ? 42 : 74) * flight, wind = load * 0.9 + land * 0.72;
  const bend = wind * (one ? 24 : 39);
  const roll = ease(0.19, 0.257, t) * (1 - ease(0.74, 0.808, t));
  const lean = 0.025 + wind * 0.38 + reach * (leap ? 0.125 : 0.035);
  pose.hip = [-bend * 0.62, -124 + bend - 6 * roll - lift];
  pose.lean = lean;
  pose.head = 0.02 + wind * 0.18 - 0.15 * flight;
  pose.gaze = 0.07 + land * 0.27 - 0.3 * flight;
  const local = (x, y) => m(pose.hip, k([x, y], lean));
  pose.neck = local(0, -L2.spine - L2.neck);
  pose.legs = pose.legs.map((_, i) => {
    const side = i ? -1 : 1, lead = one && step % 2 ? -side : side;
    const spread = leap ? 83 : one ? 44 : 39;
    const angle = 0.34 * roll + flight * (lead === 1 ? -0.5 : 0.38);
    const x = side * 16 + 8 * roll + lead * spread * flight;
    const y = -sole(angle) - lift - flight * (leap ? 49 : one ? 29 : lead === 1 ? 22 : 13);
    const root = m(pose.hip, [side * 5, 0]);
    return { p: H2(root, [x, y], L2.thigh, L2.shin, -1), a: angle };
  });
  pose.arms = pose.arms.map((_, i) => {
    const side = i ? -1 : 1;
    const shoulder = local(side * 16, -L2.spine);
    const back = i ? -0.37 : 0.15;
    const high = i ? leap ? -1.65 : -1.27 : leap ? 1.72 : 1.96;
    const upper = back + (high - back) * reach - (i ? 0.98 : 1.42) * load + (i ? 0.38 : 0.61) * land;
    const flex = (i ? 0.35 : 0.17) + 0.09 * wind + (leap ? 0.03 : 0.17) * flight;
    const elbow = m(shoulder, w(upper, L2.upper)), wrist = m(elbow, w(upper + flex, L2.fore));
    return { p: [shoulder, elbow, wrist], rot: Math.PI / 2 - upper - flex, kind: reach > 0.35 ? "open" : "loose" };
  });
  return pose;
}

// ../lab21/EibunLab21/series/games/eigonou/src/picture/rig.js
var rig = (() => {
  let t = Math.PI, e = 2 * t, { sin: n, cos: a, min: i, max: o, sqrt: r, abs: s, hypot: l, atan2: d, acos: p } = Math, u = (C2, E = 0, W2 = 1) => o(E, i(W2, C2)), f = (C2, E, W2) => C2 + (E - C2) * W2;
  function A2(C2, E, W2) {
    let M2 = u((W2 - C2) / (E - C2));
    return M2 * M2 * (3 - 2 * M2);
  }
  function b(C2, E) {
    if (C2 <= E[0][0]) return E[0].slice(1);
    for (let W2 = 1; W2 < E.length; W2++) {
      let M2 = E[W2 - 1], rt = E[W2];
      if (C2 > rt[0]) continue;
      let pt = E[W2 - 2] || M2, bt = E[W2 + 1] || rt, St = rt[0] - M2[0], dt = (C2 - M2[0]) / St;
      return M2.slice(1).map((ht, qt) => {
        let Lt = qt + 1, re = rt[Lt] - ht, Se = (ht - pt[Lt]) * re <= 0 ? 0 : (rt[Lt] - pt[Lt]) * St / (rt[0] - pt[0]), ve = re * (bt[Lt] - rt[Lt]) <= 0 ? 0 : (bt[Lt] - ht) * St / (bt[0] - M2[0]);
        return f(ht, rt[Lt], dt * dt * (3 - 2 * dt)) + dt * (1 - dt) * ((1 - dt) * Se - dt * ve);
      });
    }
    return E.at(-1).slice(1);
  }
  let m = ([C2, E], [W2, M2]) => [C2 + W2, E + M2], g = ([C2, E], [W2, M2]) => [C2 - W2, E - M2], w = (C2, E) => [E * n(C2), E * a(C2)];
  function k([C2, E], W2) {
    return [a(W2) * C2 - n(W2) * E, n(W2) * C2 + a(W2) * E];
  }
  function H2(C2, E, W2, M2, rt) {
    let [pt, bt] = g(E, C2), St = u(l(pt, bt), s(W2 - M2) + 1e-3, W2 + M2 - 1e-3), dt = d(bt, pt), ht = dt + rt * p(u((St * St + W2 * W2 - M2 * M2) / (2 * W2 * St), -1, 1));
    return [C2, m(C2, [W2 * a(ht), W2 * n(ht)]), m(C2, [St * a(dt), St * n(dt)])];
  }
  let v = { ball: [26, 26], box: [27, 24], apple: [17, 17], flower: [5, 7], book: [27, 19] }, P2 = { idle: 3.7, walk: 2.36, run: 1.48, kick: 2.5, hold: 3, give: 3.55 }, L2 = { thigh: 56, shin: 55, upper: 41, fore: 37, spine: 68, neck: 14 }, _ = (C2) => o(18 * a(C2) + 28 * n(C2), 18 * a(C2) - 11 * n(C2), 16);
  function lt(C2, E) {
    let W2 = E ? 0.32 : 0.6, M2 = E ? 236 : 148, rt = E ? 38 : 40, pt = E ? 0.73 : 0.61, bt = E ? -0.1 : -0.2;
    if (C2 < W2) {
      let Lt = C2 / W2, re = bt * (1 - A2(0, 0.23, Lt)) + pt * A2(0.68, 1, Lt);
      return [rt - M2 * C2, -_(re), re];
    }
    let St = (C2 - W2) / (1 - W2), [dt, ht, qt] = b(St, E ? [[0, rt - M2 * W2, -_(pt), pt], [0.16, -59, -58, 1.1], [0.32, -56, -84, 1.3], [0.5, -16, -66, 0.98], [0.68, 34, -67, 0.5], [0.86, 51, -39, 0.08], [1, rt, -_(bt), bt]] : [[0, rt - M2 * W2, -_(pt), pt], [0.19, -52, -49, 0.65], [0.35, -30, -51, 0.48], [0.61, 17, -36, -0.01], [0.81, 40, -30, -0.19], [0.92, 44, -25, -0.24], [1, rt, -_(bt), bt]]);
    return [dt, i(-_(qt), ht), qt];
  }
  function I(C2, E, W2 = "flower", M2 = false) {
    let rt = C2 === "walk", pt = C2 === "run", bt = rt || pt, St = C2 === "kick", dt = C2 === "give", ht = C2 === "hold", qt = 2 * E % 1, Lt = n(E * e), re = 0.025, Se = 0.02, ve = [0, -124 + 1.3 * Lt], Ct = [[-20, -18, 0], [18, -18, 0]], hn = [], fa = 0, qo = 0, Gi = null, Tn = 0, Kt = (Rt, Wt, _t = "loose", De = 0.96) => ({ a: Rt, b: Wt, kind: _t, rot: De });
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
      ve = [De, be], re = Aa, fa = 0.72 - 0.44 * A2(0.48, 0.7, E), Se = 0.16 - 0.225 * A2(0.49, 0.73, E), Ct = [[19, -18, 0], [Rt, i(-_(_t), Wt), _t]], hn = [Kt(xa, 0.58, "loose", 1.18 - xa), Kt(Lr, 0.42, "fist", 1.18 - Lr)];
      let [Ho, Io] = v[W2], ri = u((E - 0.5) * P2.kick, 0, 1.2), Er = 81 + Ho, Go = -Io, Oi = 0;
      if (W2 === "ball") {
        let tn = ri * 1.02;
        Oi = 169 * (1 - Math.exp(-1.88 * tn));
        let Zr = tn < 0.57 ? tn / 0.57 : tn < 0.88 ? (tn - 0.57) / 0.31 : u((tn - 0.88) / 0.14);
        Go -= 4 * (tn < 0.57 ? 52 : tn < 0.88 ? 15 : 3.3) * Zr * (1 - Zr);
      } else {
        let si = u(ri / 0.91);
        if (Oi = (W2 === "box" ? 98 : 138) * (1 - (1 - si) ** 2), W2 === "apple") {
          let tn = u(ri / 0.37);
          Go -= 76 * tn * (1 - tn);
        }
      }
      Gi = { x: Er + Oi, y: Go, rot: W2 === "box" ? 0 : Oi / Ho, item: W2, owner: -1 };
    } else if (ht || dt) {
      let [Rt, Wt] = v[W2], _t = W2 === "flower", De = W2 === "apple", be = dt ? M2 ? A2(0.2, 0.45, E) * (1 - A2(0.57, 0.87, E)) : A2(0.12, 0.44, E) * (1 - A2(0.58, 0.83, E)) : 0, Aa = dt ? M2 ? A2(0.19, 0.454, E) : 1 - A2(0.555, 0.79, E) : 1, Lr = dt ? A2(0.1, 0.47, E) + A2(0.54, 0.86, E) : 0, xa = ht ? A2(0.05, 0.41, E) * (1 - A2(0.65, 0.98, E)) : 0, Ho = _t ? 62 : De ? 50 : 57, Io = dt ? 92 + (Lr - 1) * (92 - Ho) * (M2 ? -1 : 1) : Ho + 3 * xa, ri = dt ? -150 - 11 * A2(0.1, 0.44, E) - 6 * A2(0.58, 0.84, E) - 5 * Math.sin(t * A2(0.12, 0.44, E)) - 5 * Math.sin(t * A2(0.57, 0.85, E)) : -151 - 26 * xa + Lt * 2;
      _t && (ri += dt ? 1 : 11 - 3 * xa);
      let Er = M2 ? A2(0.375, 0.466, E) : 1 - A2(0.554, 0.644, E), Go = M2 ? -1 : 1;
      Gi = { x: dt ? (Io - 92) * Go : Io, y: ri, rot: _t ? -0.125 - 0.055 * Lt + (dt ? 0.27 * A2(0.52, 0.87, E) : 0) : 0, item: W2, owner: dt && E >= 0.51 ? 1 : 0 }, ve = [(M2 ? 1 : -1) + be * 12, -124 + 3 * be + 0.85 * Lt], re = 0.045 + 0.165 * be - 0.045 * xa, Ct = [[-18, -18, 0], [20, -18, 0]], Se = 0.113 + 0.088 * xa - 0.092 * be, fa = 0.6 - 0.5 * be;
      let Oi = _t ? "grip" : De ? "cradle" : "support", si = Io - (_t ? 5 : De ? 9 : Rt - 5), tn = ri + (_t ? M2 ? 8 : -7 : De ? 8 : Wt - 7);
      if (dt && (M2 && E < 0.43 || !M2 && E > 0.57)) {
        let X0 = 1 - Er;
        si = f(si, 92 - (_t ? 9 : De ? 13 : Rt + 5), X0), tn = f(tn, -149 + (_t ? M2 ? 15 : -9 : Wt + 1), X0);
      }
      let Zr = -0.08 - 0.14 * xa;
      hn[1] = { ...Kt(-0.31, 0.38, "loose"), aim: [si - 10, tn + 2], take: Aa, kind: Aa < 0.22 ? "loose" : Er < 0.36 ? "open" : Oi, rot: f(1.23, Zr, Aa) }, _t || De ? hn[0] = Kt(-0.21 - 0.42 * be, 0.36 + 0.24 * be, "loose", 1.32 + 0.15 * be) : hn[0] = { ...Kt(0.11, 0.15, "loose"), aim: [i(85, si + 18), tn + 5], take: Aa, kind: Aa < 0.2 ? "loose" : "support", rot: f(1.05, -0.16, Aa) }, Tn = Aa;
    }
    let In = (Rt, Wt) => m(ve, k([Rt, Wt], re)), oi = In(0, -L2.spine - L2.neck), Ro = Ct.map(([Rt, Wt, _t], De) => ({ p: H2(m(ve, [De ? -5 : 5, 0]), [Rt, Wt], L2.thigh, L2.shin, -1), a: _t })), Mt = hn.map((Rt, Wt) => {
      let _t = In((Wt ? -1 : 1) * (16 + 4 * qo), -L2.spine), De = m(_t, w(Rt.a, L2.upper)), be = m(De, w(Rt.a + Rt.b, L2.fore));
      return { p: Rt.aim ? H2(_t, [f(be[0], Rt.aim[0], Rt.take), f(be[1], Rt.aim[1], Rt.take)], L2.upper, L2.fore, 1) : [_t, De, be], kind: Rt.kind, rot: Rt.rot, aim: Rt.aim, take: Rt.take };
    });
    return { verb: C2, partner: M2, hip: ve, lean: re, head: Se, neck: oi, legs: Ro, arms: Mt, prop: Gi, t: E, gaze: fa, brace: Tn, swing: qo };
  }
  let O2 = { i: ["#1756b1", "#133e8a", "#d5a465", "#b47d39", "#f2cb8f", "#154fa0"], you: ["#ffe8b2", "#ebc98f", "#668e36", "#4d722a", "#a5be63", "#527934"], he: ["#f6720a", "#cd4a0b", "#504844", "#3b3436", "#948475", "#de4b21"], she: ["#dc365f", "#b62850", "#202c59", "#16234b", "#21315d", "#1f2b54"] }, K2 = "#ffbd7f", N2 = "#ffc78a", at = "#ed924d", it = "#1d1c1b", B2 = "#182647", X = /* @__PURE__ */ new Map(), h;
  function j(C2, E, W2, M2 = 1) {
    let rt = X.get(C2);
    rt || (rt = new Path2D(C2), X.set(C2, rt)), E && (h.fillStyle = E, h.fill(rt)), W2 && (h.strokeStyle = W2, h.lineWidth = M2, h.stroke(rt));
  }
  function z(C2, E, W2, M2, rt, pt = 0) {
    h.beginPath(), h.fillStyle = rt, h.ellipse(C2, E, W2, M2, pt, 0, e), h.fill();
  }
  function G2(C2, E, W2, M2 = 2) {
    h.lineWidth = M2, h.strokeStyle = W2, h.beginPath(), h.moveTo(...C2), h.lineTo(...E), h.stroke();
  }
  function Z(C2, E, W2, M2) {
    h.save(), h.translate(C2, E), W2 && h.rotate(W2), M2(), h.restore();
  }
  function mt(C2, E, W2, M2, rt, pt) {
    h.fillStyle = pt, h.beginPath(), h.roundRect ? h.roundRect(C2, E, W2, M2, rt) : h.rect(C2, E, W2, M2), h.fill();
  }
  const expressions = {
    happy: [-0.03, -0.07, 0, [2.17, 2.44, "open"], [-2.14, -2.4, "open"]],
    excited: [0.08, -0.1, 2, [1.34, 2.95, "fist"], [-1.38, -2.94, "fist"]],
    ready: [0.18, 0, 7, [0.93, 1.56, "fist"], [-1.14, 0.36, "fist"]],
    afraid: [-0.18, 0.06, 10, [1.09, 2.68, "open"], [-0.74, 1.95, "open"]],
    shy: [0.05, 0.21, 2, [0.08, -0.59, "loose"], [-0.54, 1.1, "loose"]],
    kind: [0.1, -0.07, 1, [1.05, 1.85, "support"], [-0.24, 1.99, "loose"]],
    tired: [0.21, 0.33, 10, [0.05, 0.13, "loose"], [-0.22, 0.14, "loose"]],
    sad: [0.09, 0.34, 4, [0.15, -0.16, "loose"], [-0.12, 0.42, "loose"]],
    upset: [0.03, 0.13, 4, [0.4, -0.24, "fist"], [-0.61, 0.32, "fist"]],
    sleepy: [0.23, 0.4, 8, [0.12, -0.32, "loose"], [-1, 2.57, "fist"]],
    angry: [0.12, 0.08, 5, [0.59, 0.14, "fist"], [-0.78, -0.62, "fist"]],
    worried: [0.11, 0.23, 3, [0.54, 2.96, "fist"], [-0.21, 1.48, "loose"]],
    surprised: [-0.16, -0.14, 12, [1.48, 2.64, "open"], [-1.36, -2.5, "open"]],
    proud: [-0.12, -0.21, 2, [1.01, -0.74, "fist"], [-1.1, 0.86, "fist"]],
    strong: [-0.08, -0.15, 5, [1.6, -2.83, "fist"], [-1.48, 2.96, "fist"]],
    hungry: [0.14, 0.16, 9, [0.34, -0.87, "open"], [-0.17, 1.08, "open"]],
    cold: [0.2, 0.23, 12, [0.06, -1.78, "fist"], [-0.11, 1.97, "fist"]],
    hot: [0.06, -0.08, 3, [1.3, -2.63, "open"], [-0.4, 0.22, "loose"]],
    sick: [0.22, 0.31, 12, [0.84, -2.69, "open"], [-0.17, 1.15, "loose"]],
    curious: [0.27, -0.15, 6, [0.53, 2.86, "loose"], [-0.48, 0.15, "loose"]],
    relaxed: [-0.08, -0.12, 1, [0.5, 0.59, "loose"], [-0.57, -0.48, "loose"]]
  };
  const similar = {
    asleep: "sleepy",
    glad: "happy",
    cheerful: "happy",
    pleased: "happy",
    joyful: "happy",
    amazed: "surprised",
    shocked: "surprised",
    mad: "angry",
    ill: "sick",
    unhappy: "sad",
    scared: "afraid",
    frightened: "afraid",
    anxious: "worried",
    nervous: "worried",
    embarrassed: "shy",
    exhausted: "tired",
    confident: "proud",
    calm: "relaxed",
    powerful: "strong",
    friendly: "kind",
    grateful: "kind",
    "in love": "kind"
  };
  const moods = Object.freeze([...Object.keys(expressions), ...Object.keys(similar)]);
  function mood(word, phase = 1) {
    const time = u(phase), pose = I("idle", time);
    if (!moods.includes(word) || !time) return pose;
    word = similar[word] || word;
    const [lean, head, bend, ...arms] = expressions[word], joy = word === "happy" || word === "excited";
    const amount = A2(0, joy ? 0.39 : 0.58, time);
    const air = joy ? u((time - 0.29) / 0.38) : 0;
    const jump = 4 * air * (1 - air), lift = jump * (word === "happy" ? 27 : 18);
    const dip = joy ? b(time, [[0, 0], [0.17, 14], [0.29, -1], [0.67, -1], [0.75, 10], [0.92, 0]])[0] : 0;
    const hip = [-12 * lean * amount, f(pose.hip[1], (joy ? -126 : -124) + bend, amount) + dip - lift];
    const tremor = word === "cold" || word === "afraid" || word === "angry";
    if (tremor) hip[0] += Math.sin(time * 47) * 2.4 * Math.sin(time * Math.PI);
    const nod = word === "sleepy" || word === "sick" ? Math.sin(time * Math.PI) * 0.1 : 0;
    pose.lean = f(pose.lean, lean, amount) + dip * 5e-3 + nod;
    pose.head = f(pose.head, head, A2(0, 0.48, time));
    pose.hip = hip;
    const local = (x, y) => m(hip, k([x, y], pose.lean));
    pose.neck = local(0, -L2.spine - L2.neck);
    pose.legs = pose.legs.map((leg, index) => {
      const side = index ? 1 : -1;
      const ankle = [leg.p[2][0] + side * (joy ? 7 * amount : 0) + side * jump * 10, -18 - lift - 6 * jump];
      const root = m(hip, [side * f(-5, 10, amount), 0]);
      return { p: H2(root, ankle, L2.thigh, L2.shin, -1), a: jump * side * 0.18 };
    });
    pose.arms = arms.map(([upper, fore, kind], index) => {
      const side = index ? -1 : 1, swing = joy ? A2(0.14, 0.52, time) : amount;
      const shoulder = local(side * (16 + 4 * amount), -L2.spine);
      const elbow = m(shoulder, w(f(index ? -0.37 : 0.15, upper, swing), L2.upper));
      const angle = f(index ? -0.02 : 0.32, fore, swing);
      return {
        p: [shoulder, elbow, m(elbow, w(angle, L2.fore))],
        kind: swing > 0.33 ? kind : "loose",
        rot: f(0.96, t / 2 - fore, swing),
        mirror: index && fore < 0
      };
    });
    if (time > 0.08) pose.mood = word;
    return pose;
  }
  function motion(type, time, expression2) {
    const { icon, path, move: v2 } = type;
    if (v2 === "smile" || v2 === "grin") {
      const q2 = I("idle", time);
      if (time > 0.12) q2.mood = "happy";
      q2.head -= 0.085 * n(t * time);
      q2.gaze = 0.28;
      return q2;
    }
    const face = {
      laugh: "happy",
      giggle: "happy",
      smile: "happy",
      cry: "sad",
      weep: "sad",
      frown: "upset",
      rest: "relaxed",
      chill: "relaxed",
      relax: "relaxed",
      celebrate: "excited",
      welcome: "kind",
      greet: "kind",
      panic: "afraid",
      regret: "sad",
      worry: "afraid"
    }[v2];
    if (face) return mood(face, time);
    if (["steps", "fast"].includes(icon) && !["crawl", "creep", "sneak"].includes(v2))
      return I(icon === "fast" || v2 === "jog" || v2 === "hurry" ? "run" : "walk", time);
    const q = I("idle", time), reach = A2(0.02, 0.52, time), swing = n(e * time * 2), beat = swing * reach, peak = n(t * time), clap = (1 - a(e * time * 3)) * 0.5, up = A2(0.15, 0.78, time);
    let lean = 0, head = 0, lift = 0, dip = 0, foot = 0, hand2 = null, other = null, grip = "open";
    if (moods.includes(expression2)) q.mood = expression2;
    if (["sit", "stand", "squat", "kneel"].includes(v2)) {
      const amount = v2 === "stand" ? 1 - up : up;
      dip = amount * (v2 === "kneel" ? 49 : 42);
      foot = amount * (v2 === "kneel" ? -32 : 46);
      lean = 0.2 * peak;
      hand2 = [35, 63];
      other = [48, 60];
      if (v2 === "sit" || v2 === "stand") q.chair = true;
    } else if (icon === "jump" || v2 === "exercise" || v2 === "dance") {
      return jumpPose(q, v2, time, { L: L2, H: H2, m, k, w, sole: _ });
    } else if (v2 === "sleep" || v2 === "lie" || v2 === "faint") {
      lean = 0.34 * up;
      head = 0.52 * up;
      dip = 29 * up;
      hand2 = [44, -12];
      other = [44, -8];
      q.mood = "tired";
    } else if (v2 === "wake" || v2 === "stretch" || v2 === "cheer") {
      lean = -0.12 * peak;
      head = -0.22 * peak;
      hand2 = [-38, -64];
      other = [42, -60];
      q.mood = "happy";
    } else if (v2 === "wave" || v2 === "wavehand") {
      hand2 = [58 + beat * 18, -24];
      q.mood = "kind";
    } else if (v2 === "clap") {
      hand2 = [45 + 22 * clap, -8];
      other = [86 - 19 * clap, -8];
    } else if (v2 === "bow" || v2 === "crawl" || v2 === "creep" || v2 === "pick" || v2 === "lift" || v2 === "sneak") {
      lean = 0.58 * peak;
      dip = 34 * peak;
      hand2 = [28, 65];
      other = [40, 60];
      head = 0.39 * peak;
    } else if (v2 === "nod" || v2 === "agree") {
      head = 0.22 * beat;
    } else if (v2 === "swim") {
      lean = 0.36;
      hand2 = [69 * a(e * time), -54 * swing];
      other = [-68 * a(e * time), 54 * swing];
    } else if (icon === "phone" || icon === "ear" || v2 === "listen") {
      hand2 = [-29, -24];
      head = -0.1 * reach;
    } else if (icon === "mouth" || icon === "cup" || icon === "nose" || icon === "breath") {
      const sip = A2(0, 0.48, time) * (1 - A2(0.71, 1, time));
      hand2 = [63 - 28 * sip, 22 - 46 * sip];
      grip = "grip";
      head = icon === "cup" ? -0.12 * sip : 0.14 * sip;
    } else if (icon === "eye" || icon === "lens" || icon === "camera") {
      hand2 = [56, -39];
      head = 0.14 * beat;
      lean = 0.17 * reach;
      if (v2 === "photo") other = [65, -37];
    } else if (icon === "thought" || icon === "ask" || v2 === "wait") {
      hand2 = [24, -16];
      head = 0.16 * peak;
      other = [4, 35];
    } else if (icon === "heart" || v2 === "hug") {
      hand2 = [22, 9];
      other = [-8, 20];
      q.mood = path === "away" ? "upset" : "kind";
    } else if (icon === "book" || icon === "pen" || v2 === "type") {
      hand2 = [47 + 10 * beat, 17 + 7 * beat];
      other = [56, 24];
      grip = "grip";
      head = 0.29 * reach;
      lean = 0.13 * reach;
    } else if (icon === "chat" || icon === "sound" || icon === "note" || icon === "talk") {
      hand2 = [67, -8 + 17 * beat];
      other = [48, 36];
      head = -0.09 * beat;
    } else if (icon === "arc" || icon === "ball" || icon === "clash") {
      const thrust = A2(0.32, 0.58, time);
      hand2 = [-45 + 127 * thrust, -43 + 29 * thrust];
      lean = 0.26 * peak * (2 * thrust - 1);
      grip = "fist";
    } else if (["clean", "food", "cut", "tool", "blocks", "press", "mix", "plus", "crack"].includes(icon)) {
      hand2 = [54 + 14 * beat, 28 + 19 * beat];
      other = [51, 31];
      lean = 0.18 * reach;
      grip = "grip";
    } else if (["shield", "stop", "wall"].includes(icon)) {
      hand2 = [70, -24];
      other = [86, -8];
      lean = -0.1 * reach;
    } else if (["hand", "parcel", "box", "arrow", "cart", "link", "coin", "bag", "dot", "drop", "shirt"].includes(icon)) {
      const am = path === "in" ? 1 - up : up;
      hand2 = [32 + 30 * am, path === "down" ? 57 * up : 9];
      other = [42 + 36 * am, 16];
      grip = "support";
      lean = 0.15 * peak;
    } else if (icon === "pulse") {
      hand2 = [58, 22 + 23 * beat];
      lean = 0.09 * beat;
      head = 0.16 * beat;
    } else {
      hand2 = [57, 26 - 30 * peak];
      head = 0.12 * peak;
    }
    q.gaze = 0.55 * reach;
    q.head += head;
    q.lean += lean;
    q.hip = [-18 * lean, q.hip[1] + dip - lift];
    const local = (x, y) => m(q.hip, k([x, y], q.lean));
    q.neck = local(0, -L2.spine - L2.neck);
    q.legs = q.legs.map((leg, index) => {
      const side = index ? -1 : 1, ankle = [leg.p[2][0] + foot, -18 - lift];
      return { p: H2(m(q.hip, [side * 5, 0]), ankle, L2.thigh, L2.shin, -1), a: 0 };
    });
    q.arms = q.arms.map((arm, i2) => {
      const target = i2 ? hand2 : other, root = local(i2 ? -16 : 16, -L2.spine);
      if (!target) return { ...arm, p: arm.p.map((pt) => m(g(pt, arm.p[0]), root)) };
      const at2 = v2 === "stand" ? 1 - up : reach;
      const end = m(root, g(arm.p[2], arm.p[0]));
      const goal = m(local(0, -L2.spine), target);
      const [a0, b0, c0] = H2(root, [f(end[0], goal[0], at2), f(end[1], goal[1], at2)], L2.upper, L2.fore, 1);
      return { p: [a0, b0, c0], kind: i2 ? grip : "support", rot: d(c0[1] - b0[1], c0[0] - b0[0]) };
    });
    return q;
  }
  function expression(word, x, y, spacing) {
    word = similar[word] || word;
    const joy = word === "happy", sad = word === "sad", upset = word === "upset" || word === "angry";
    const droop = /^(worried|cold|hungry|sick)$/.test(word);
    const surprise = word === "surprised" || word === "curious";
    if (word === "hot" || word === "sick" || word === "angry") {
      for (const dx of [-5, 36]) z(dx, -23, 10, 6, "#f98662");
    }
    if (word === "cold") for (const dx of [-63, 62]) j("M" + dx + " -55l-5 10 7 7-6 12", null, "#4587b5", 3.8);
    if (word === "sleepy") j("M48 -63h12l-12 12h13M63 -85h17l-17 17h18", null, "#466998", 3.7);
    if (word === "angry") j("M-53 -68q9 1 10 -9M-39 -76q0 8 9 9M-51 -63q8 0 8 9M-38 -54q0 -9 9 -9", null, "#cf442e", 3.3);
    if (word === "surprised") j("M52 -69l6 -19M61 -61l17 -13M65 -51l17 -4", null, "#e99825", 5);
    if (word === "hungry") j("M-62 28q-13 10 0 22M-71 19q-21 18 0 39", null, "#d67723", 4);
    if (word === "sick") j("M-5 -70h34v15H-5Z", "#e7fbff", "#65adc4", 2);
    if (word === "curious") j("M51 -79c2 -14 23 -13 19 0Q68 -74 61 -71L61 -65M61 -61v4", null, "#278684", 5);
    const warm = word === "shy" || word === "kind", wide = word === "afraid" || surprise;
    if (warm) {
      z(-4, -21, 10, 5, "#ff9870");
      z(36, -23, 6, 4, "#ff9870");
    }
    for (let i2 = 0; i2 < 2; i2++) Z(x + i2 * spacing, y - i2 * 2, 0, () => {
      if (i2) h.scale(-1, 1);
      if (joy) j("M-6 1Q0 -10 6 1", null, it, 3.5);
      else if (/^(relaxed|tired|sick|sleepy|hot)$/.test(word)) j("M-5 0Q0 6 5 0", null, it, 3);
      else {
        z(0, word === "shy" ? 4 : sad ? 2 : 0, wide ? 4.8 : 3.6, sad ? 5 : 7, it);
        if (word === "excited") z(-1, -3, 1.7, 1.8, "white");
      }
      if (sad || wide || droop || word === "tired") j("M-6 -7Q1 -6 5 -11", null, "#70321c", 2.3);
      if (upset) j("M-6 -11L5 -6", null, "#70321c", 2.5);
    });
    if (joy || word === "excited" || word === "ready") {
      j("M6 -23Q18 -20 29 -24Q29 -7 18 -7Q9 -7 6 -23Z", "#ba3d22");
      j("M11 -11Q16 -19 26 -16Q25 -7 18 -7Q14 -7 11 -11Z", "#fa7042");
    } else if (wide || word === "tired" || word === "sleepy" || word === "hot") z(18, -15, 5, 6, "#ab4329");
    else if (sad || upset || droop) j("M10 -13Q17 -21 25 -14", null, "#963c27", 2.8);
    else j("M9 -18Q17 -8 27 -19", null, "#963c27", 2.6);
    if (sad) j("M-2 -27Q-12 -13 -2 -13Q7 -13 -2 -27Z", "#47a9e3");
    if (word === "afraid" || word === "worried" || word === "hot") j("M-35 -53Q-49 -36 -37 -36Q-28 -36 -35 -53Z", "#5ec2ef");
    if (word === "kind") j("M59 -53C40 -65 56 -74 59 -65C67 -76 78 -61 59 -53Z", "#e44646");
    if (joy || word === "excited") {
      for (const side of [-1, 1]) for (const angle of [-0.9, -0.44, 0.05]) {
        const dx = side * a(angle), dy = n(angle);
        G2([side * 57 + dx * 10, -61 + dy * 31], [side * 57 + dx * 22, -61 + dy * 47], "#f8ae09", 5.5);
      }
    }
    if (!sad) for (let i2 = 0; i2 < 3; i2++) G2([-13 + 4 * i2, -19], [-11 + 4 * i2, -24], "#e56435", 1.8);
    for (let i2 = 0; i2 < 2; i2++) G2([33 + i2 * 4, -21], [35 + i2 * 4, -25], "#e56435", 1.8);
  }
  function ie(C2, E, W2 = 0, M2 = true, rt = 0, feeling, elder) {
    let pt = C2 === "she", bt = C2 === "you", St = C2 === "he", dt = C2 === "i", ht = pt ? "#663321" : bt ? "#2b211d" : St ? "#b13b15" : "#152d63", qt = "#713a27", Lt = St ? "#c14313" : ht;
    if (elder) ht = Lt = "#aba79c";
    pt && (Z(-26, -80, -0.08 + 0.11 * n(E * e * 2 + 0.4) + 0.56 * rt, () => {
      j("M4 9C-6 -23 -45 -30 -62 -11C-85 16 -70 59 -109 44C-99 73 -64 78 -45 55C-29 33 -40 6 -12 14Z", ht), j("M-44 0C-61 11 -51 41 -74 52C-60 51 -51 36 -49 25Z", "#743d28");
    }), j("M-24 -68C-70 -50 -35 -7 -5 -6C-6 -12 -9 -18 0 -21L10 -47Z", ht)), St && (j("M-20 -7L-44 -12L-40 -23L-66 -30L-54 -40L-71 -53L-54 -57L-62 -70L-40 -71L-45 -87L-27 -82L-18 -100L-7 -88L16 -101L12 -89L38 -93L33 -79L49 -73L41 -62L49 -52L34 -45L9 -19Z", ht), j("M-55 -53L-42 -55L-46 -66L-20 -59L-30 -74L-1 -70L3 -83L29 -82L25 -64L-27 -36Z", "#c54613")), bt && (j("M-63 -3Q-51 -49 -37 -69Q-21 -90 4 -88Q30 -86 42 -60Q51 -33 61 -5Q32 5 3 4Q-30 4 -63 -3Z", ht), j("M-49 -8L-29 -48L-32 -5Z", "#392a22")), dt && j("M-21 -6Q-46 -21 -44 -51Q-43 -84 -7 -88Q24 -93 39 -71Q52 -44 37 -33L3 -41L-13 -12Z", ht), j("M-30 -46C-28 -80 9 -84 31 -65Q48 -51 43 -28Q39 -3 12 -1Q-19 1 -28 -18Q-34 -30 -30 -46Z", N2), bt || (z(-24, -24, 11, 10, N2, 0.15), j("M-29 -25Q-25 -29 -21 -23", null, at, 1.6)), dt && (j("M-68 -54C-47 -55 -16 -101 19 -85Q36 -81 38 -63L31 -72Q24 -48 -10 -42L-3 -55Q-9 -47 -20 -43L-22 -29Q-30 -40 -36 -30L-43 -44Q-58 -43 -68 -54Z", ht), j("M11 -82C28 -92 26 -99 16 -105C34 -104 39 -88 22 -82Z", ht), j("M-52 -54Q-29 -59 -9 -77Q-32 -53 -52 -54Z", "#213b77")), bt && j("M-31 -37L-28 -64Q-16 -87 14 -80Q40 -77 43 -45L39 -43L35 -57L35 -45L16 -47L13 -63L11 -47L-3 -46L-4 -58L-9 -46L-16 -45L-16 -7L-25 -3Z", ht), St && (j("M-36 -34Q-30 -41 -21 -31L-20 -51L-9 -41L-8 -69Q6 -64 17 -49Q20 -63 14 -69Q31 -66 41 -48L43 -64Q28 -84 5 -81L-43 -68Z", Lt), j("M-41 -66L-31 -58L-33 -69L-17 -62L-25 -78L1 -71L-11 -85Z", "#ac3513")), pt && (j("M-30 -32L-37 -52C-30 -92 30 -99 49 -59Q58 -45 42 -32Q48 -47 30 -64Q17 -42 -1 -43Q15 -55 17 -67Q-2 -46 -20 -42L-21 -29Q-25 -34 -30 -32Z", ht), j("M-31 -71C-55 -93 -38 -113 -27 -99L-16 -85C-4 -99 7 -95 2 -84L-8 -71Z", "#ed3441"), z(-18, -80, 7, 7, "#c72336"), j("M-31 -48Q-28 -60 -19 -65Q-26 -55 -25 -46Z", "#7c3c26"));
    let re = St ? 7 : 3, Se = bt ? -32 : -34, ve = M2 ? Math.min(1, s(E - 0.29) * 42, s(E - 0.86) * 48) : 1;
    if (feeling) return expression(feeling, re, Se, St ? 25 : 27);
    (St || pt) && j("M-2 -44Q4 -50 11 -44", null, qt, 1.7);
    for (let Ct = 0; Ct < 2; Ct++) {
      let hn = re + Ct * (St ? 25 : 27) + W2, fa = Se - Ct * 2 + 2.4 * W2;
      ve < 0.56 ? Z(hn, fa, 0, () => j("M-4 -1Q0 3 4 -1", null, it, 2.2)) : z(hn, fa, 3.9, 7.65 * ve, it, -0.09);
    }
    j("M9 -21Q18 -20 27 -23Q27 -7 19 -8Q12 -8 9 -21Z", "#c4421f"), j("M13 -13Q18 -19 25 -17Q24 -9 19 -8Q15 -8 13 -13Z", "#f87440");
    for (let Ct = 0; Ct < 3; Ct++) G2([-12 + Ct * 3.8, -19 - Ct * 0.55], [-10 + Ct * 3.8, -23 - Ct * 0.55], "#ed673a", 1.4);
    for (let Ct = 0; Ct < 2; Ct++) G2([35 + Ct * 3, -21], [36.4 + Ct * 3, -24], "#f27c44", 1.3);
  }
  function Et(C2, E, W2) {
    let M2 = O2[C2][5], rt = "#fff2cf";
    Z(...E.p[2], E.a, () => {
      C2 === "she" ? (j("M-11 -8L9 -8L10 2Q23 0 28 7Q32 14 29 18H-13Q-18 9 -11 -8Z", M2), z(8, 2, 9, 4.6, rt, 0.06), j("M-2 1Q-1 -6 9 -5L12 -1Z", M2), j("M-13 14H30L29 18H-13Z", "#162442")) : (j("M-12 -7L8 -8L16 0Q34 -1 33 13L-14 14Q-15 3 -12 -7Z", M2), j("M-14 11L14 10Q22 3 30 5Q35 8 34 15Q25 19 -14 18Z", rt), j("M-13 17L22 16Q31 16 33 14", null, "#c3936a", 1.45), G2([6, -5], [12, -3], rt, 2.7), G2([2, 0], [9, 2], rt, 2.7)), W2 && j("M-13 -6Q7 -13 18 1L26 2Q34 6 31 17L-13 18Z", "rgba(58,30,27,.13)");
    });
  }
  function Pt(C2, E, W2, M2, rt) {
    let pt = g(E, C2), bt = l(...pt);
    bt < 0.2 || Z(...C2, d(pt[1], pt[0]), () => {
      h.fillStyle = rt, h.beginPath(), h.moveTo(0, -W2), h.lineTo(bt, -M2), h.arc(bt, 0, M2, -t / 2, t / 2), h.lineTo(0, W2), h.arc(0, 0, W2, t / 2, 1.5 * t), h.fill();
    });
  }
  function Zt(C2, E, W2) {
    let [M2, rt, pt] = E.p, bt = O2[C2], St = C2 === "she", dt = C2 === "you", ht = bt[W2 ? 3 : 2], qt = St ? 18 : 16, Lt = St ? 17 : dt ? 15 : 14.8, re = g(pt, rt), Se = d(-re[0], re[1]);
    Pt(rt, pt, 10, 8.6, St ? W2 ? "#e19b60" : "#ffbf7d" : "#2d2c37"), Pt(M2, rt, qt, Lt, ht), Z(...rt, Se, () => {
      let ve = St ? 29 : 45, Ct = St ? 21 : dt ? 17 : 16;
      h.fillStyle = ht, h.beginPath(), h.moveTo(-Lt, -1), h.lineTo(-Ct, ve), h.lineTo(Ct, ve), h.lineTo(Lt, -1), h.fill(), St ? (mt(-9, 40, 18, 11, 1.1, W2 ? "#eddebc" : "#fffbea"), mt(-9.8, 38, 19.6, 3.5, 1.4, W2 ? "#e0bd8d" : "#ffebbd")) : (mt(-Ct - 1, ve - 6, 2 * Ct + 2, 10, 1.7, bt[4]), W2 && mt(-Ct - 1, ve - 6, 2 * Ct + 2, 10, 1.7, "#3f210b30"));
    }), Et(C2, E, W2);
  }
  function Yt(C2, E) {
    if (E.outfit && !E.shirt) return Z(...E.hip, E.lean, () => E.coatArt(h, E.outfit));
    let [W2, M2, rt, pt] = O2[C2];
    if (E.shirt) {
      Z(...E.hip, E.lean, () => {
        j("M-28 -59Q-29 -79 -8 -78L10 -78Q27 -77 26 -57L27 1Q0 6 -27 1Z", W2, M2, 2);
        j("M-11 -77Q0 -57 11 -77L15 -71L11 -59L0 -65L-12 -59L-16 -71Z", M2);
        if (E.skirt) j("M-27 -26L28 -26L48 58Q0 74 -50 58Z", W2, M2, 2);
        G2([0, -64], [0, -3], M2, 1.4);
        for (const y of [-48, -33, -18]) z(4, y, 1.9, 1.9, "#776b64");
      });
      return;
    }
    Z(...E.hip, E.lean, () => {
      if (z(0, -1, 22, 15, rt), C2 === "he" && (j("M-9 -76Q-33 -92 -41 -75L-26 -45L6 -54Z", "#c94a0b"), j("M-7 -74Q-27 -82 -35 -72L-30 -62L-4 -52Z", "#ed5e06")), j("M-27 -58Q-29 -74 -9 -77L10 -76Q24 -74 25 -61L27 -9Q28 0 22 1L-20 3Q-30 0 -29 -9Z", W2), C2 === "i") {
        j("M-28 -45L26 -46L26 -33L-28 -31Z", "#fff4d6"), j("M-26 -6L25 -8L25 3L-25 5Z", "#14469d");
        for (let bt = -20; bt < 26; bt += 5) G2([bt, 0], [bt, -6], "#2957ab", 1.3);
        j("M-23 -33L-22 -10L-14 -24Z", "#16479d");
      } else if (C2 === "you") {
        j("M-25 -49L23 -50L27 3L-24 5Z", rt), j("M-20 -74L-10 -77L-5 -42H-17ZM15 -75L23 -72L22 -45H13Z", rt);
        for (let bt of [-10, 18]) z(bt, -46, 3.7, 3.7, "#f9df92");
        j("M-10 -35L19 -36L18 -20Q14 -11 4 -11Q-6 -11 -9 -18Z", "#61862e", "#a7bd58", 2.1);
      } else if (C2 === "he") {
        j("M-21 -28L-10 -39L17 -39L26 -24L22 -11L-18 -10Z", "#f06c09"), j("M-20 -24L-9 -38M24 -27L17 -38", null, "#da5106", 2.25), j("M-24 -7L24 -8L24 1L-24 4Z", "#d85804"), j("M-28 -67Q-18 -82 7 -68Q26 -84 25 -63L8 -60Z", "#f97908"), j("M-21 -72L8 -61L23 -70", null, "#cc510b", 2);
        for (let bt of [3, 16]) G2([bt, -64], [bt + 1, -46], "#ffedce", 2.8), z(bt + 1, -46, 2.7, 2.7, "#fff2db");
      } else {
        j("M-25 -8Q-4 -4 25 -10L25 2Q-4 6 -25 3Z", "#c72c56");
        for (let bt = -20; bt < 24; bt += 5) G2([bt, -5], [bt + 1, 1], "#e45670", 1.2);
      }
      Pt([0, -72], [0, -90], 9.4, 9.6, at), j("M-12 -78Q-1 -71 11 -78L13 -72Q5 -63 -12 -71Z", C2 === "he" ? "#e76504" : C2 === "you" ? "#fff1cf" : M2);
    });
  }
  function ye(C2, E) {
    let W2 = E ? "#f7ac6e" : N2;
    Z(...C2.p[2], C2.rot, () => {
      if (C2.mirror) h.scale(1, -1);
      switch (C2.kind) {
        case "fist":
          j("M-6 -6L2 -7Q13 -18 21 -10Q28 -4 21 6Q17 13 8 12L-5 7Z", W2), j("M7 -7Q18 -9 13 -3L10 0Q17 -3 22 1M12 5Q16 3 20 6", null, at, 1.3);
          break;
        case "grip":
          j("M-5 -6L5 -9C10 -15 20 -14 17 -8Q23 -6 19 -2Q23 3 18 6Q20 10 15 11L9 11L-5 7Z", W2), j("M6 -6Q11 -9 17 -8M11 -2L18 -2M11 3L18 4M11 7L16 8", null, "#df8045", 1.35);
          break;
        case "cradle":
        case "support":
          j("M-5 -5C2 -6 7 -15 10 -13Q13 -11 8 -6Q21 -8 26 -10Q30 -7 26 -5Q32 -6 29 -1Q29 4 23 5Q20 13 4 8L-5 6Z", W2), j("M16 -3L26 -5M17 2L28 0M19 6L25 4", null, "#e38f4e", 1.25);
          break;
        case "open":
          j("M-6 -7Q0 -8 11 -16Q17 -16 10 -8L8 -6L28 -9Q33 -8 28 -5L20 -3L31 -4Q35 -1 30 1L20 3L28 3Q31 6 26 7L17 8Q23 11 17 12L6 10L-5 6Z", W2), j("M14 -2L22 -3M15 3L23 2M13 7L19 7", null, at, 1.1);
          break;
        default:
          j("M-5 -7Q6 -9 14 -13Q18 -12 15 -9L10 -5L23 -7Q29 -6 24 -3L15 -1L27 0Q30 3 25 4L15 4L22 6Q24 9 18 10L12 8Q17 13 10 12Q4 11 -4 6Z", W2);
      }
    });
  }
  function Ie(C2, E, W2) {
    let [M2, rt] = O2[C2], pt = W2 ? rt : M2, [bt, St, dt] = E.p, ht = g(dt, St), qt = d(-ht[0], ht[1]), Lt = C2 === "you" ? 11.3 : 10.7;
    W2 || Pt([bt[0] + 1, bt[1] + 2], [St[0] + 2, St[1] + 1], 11, 12, rt), Pt(bt, St, 11.5, 11.6, pt), Pt(St, m(dt, k([0, -10], qt)), 11.6, Lt + 1, pt), Z(...dt, qt, () => {
      if (mt(-Lt, -13, Lt * 2, 11, 2, C2 === "you" ? W2 ? "#e9d5ae" : "#f8e4ba" : rt), !W2) for (let re = -7; re <= 8; re += 5) G2([re, -11], [re, -4], M2, 1.45);
      mt(-7, -2, 14, 6, 2, W2 ? at : K2);
    }), ye(E, W2);
  }
  function oe(C2, E, W2, M2 = 0, tint) {
    Z(E, W2, M2, () => {
      C2 === "flower" ? (j("M0 23 Q0 -10 6 -41", null, "#548129", 3.2), j("M2 -10Q-24 -13 -21 -29Q-2 -29 2 -10Z M3 -19Q14 -38 26 -35Q23 -19 3 -19Z", "#6c9b2b"), Z(6, -47, 0.1, () => {
        for (let rt = 0; rt < 6; rt++) h.rotate(t / 3), z(0, -14, 8.6, 11.9, tint || "#ffb200");
        z(0, 0, 8.5, 8.5, "#bb5716"), z(-1, -2, 6.8, 6.8, "#cb6016");
      })) : C2 === "apple" ? (j("M0 -13C-11 -22 -24 -9 -16 8Q-11 20 -2 16Q10 22 16 6C24 -13 12 -20 0 -13Z", tint || "#e83b34"), G2([0, -12], [4, -25], "#713c22", 3), j("M1 -17Q-13 -17 -15 -28Q-2 -29 1 -17Z", "#478d31"), z(-10, -6, 3, 5, "#ffa074", 0.48)) : C2 === "box" ? (j("M-27 -21L10 -25L27 -20V19L-10 24L-27 19Z", tint || "#d58c47"), j("M-9 -15L27 -20V19L-9 24Z", tint || "#f4b25e"), j("M-27 -21L10 -25L27 -20L-9 -15Z", tint || "#ffda87"), tint && (j("M-27 -21L-9 -15V24L-27 19Z", "#26203b45"), j("M-27 -21L10 -25L27 -20L-9 -15Z", "#ffffff58")), j("M-14 -22L-4 -23L14 -18L14 -3L10 -5L5 -2L5 -17Z", "#fff0b4"), G2([-21, -9], [-16, -7], "#985b34", 2)) : C2 === "book" ? (j("M-26 -17L-11 -21L27 -14V18L15 22L-26 15Z", "#036a69"), j("M-21 -16L-11 -19L24 -13L14 -10Z", "#fcf3d6"), j("M-26 -16L14 -10V22L-26 16Z", tint || "#16a39b"), G2([-21, -12], [-21, 14], "#0b7c74", 2), j("M-3 -5L0 1L7 2L1 6L3 13L-3 9L-9 12L-8 5L-13 0L-6 1Z", "#ffe07a"), j("M8 -15L12 -16L17 -13L17 -3L14 -6L12 -4L12 -12Z", "#e43d44")) : (z(0, 0, 26.5, 26.5, "#28334a"), z(0, 0, 25, 25, tint || "#fffcf4"), j("M-10 -6L0 -12 12 -4 4 10 -9 6Z M-24 9L-18 11 -14 19 -15 22Q-22 18 -24 9M1 25L3 20 11 18 16 21Q8 27 1 25M24 -11L19 -6 22 4 26 5Q27 -6 24 -11M-22 -14L-16 -15 -10 -22 -12 -23Q-19 -21 -22 -14M-4 -25L0 -21 9 -20 13 -23Q5 -27 -4 -25", "#20314c"), j("M-21 14L-9 6L-10 -6L-16 -20M-9 6L4 10L7 21M4 10L12 -4L24 -7M12 -4L0 -12L1 -24M0 -12L-10 -6", null, "#20314c", 1.7));
    });
  }
  function Ve(C2) {
    let E = (M2, rt) => {
      G2(M2, rt, "#12283e", 5.9), G2(M2, rt, "#77f5fc", 2.9);
    }, W2 = [C2.hip, C2.neck];
    E(C2.neck, C2.hip);
    for (let M2 of [...C2.arms, ...C2.legs]) E(M2.p[0], M2.p[1]), E(M2.p[1], M2.p[2]), W2.push(...M2.p);
    E(C2.arms[0].p[0], C2.arms[1].p[0]), E(C2.legs[0].p[0], C2.legs[1].p[0]), E(C2.neck, m(C2.neck, k([0, -35], C2.head)));
    for (let [M2, rt] of W2) z(M2, rt, 5.3, 5.3, "#0e3150"), z(M2, rt, 3.2, 3.2, "#fff7a6");
  }
  function mn(C2, E) {
    Zt(C2, E.legs[0], true), Zt(C2, E.legs[1], false), Ie(C2, E.arms[0], true), Yt(C2, E), Z(...E.neck, E.head, () => E.outfit && !E.outfit.ownFace ? E.headArt(h, E.outfit, E.t || 0, E.gaze || 0, E.mood, expression) : ie(C2, E.t, E.gaze, true, E.lean, E.mood, E.elder));
  }
  function Je(C2, E, W2) {
    h.fillStyle = "#e0f2f4", h.fillRect(-C2 / 2, -E, C2, E + E * 0.28);
    let M2 = E * 0.29;
    h.fillStyle = "#fff2cf", h.fillRect(-C2 / 2, -E * 0.49, C2, E * 0.49), h.beginPath(), h.ellipse(0, -E * 0.49, C2 * 0.75, 30, 0, 0, t), h.fillStyle = "#e0f2f4", h.fill(), z(C2 * 0.34, -E * 0.79, 23, 23, "#ffcd5a");
    function rt(dt, ht, qt = 1) {
      Z(dt, ht, 0, () => {
        h.scale(qt, qt), j("M-57 4Q-56 -6 -34 -8C-32 -31 4 -36 12 -12Q31 -21 39 -6Q58 -6 61 5Z", "#fffefa");
      });
    }
    rt(-C2 * 0.33, -E * 0.77, 0.66), rt(C2 * 0.29, -E * 0.727, 0.49), j("M-14 -3Q-8 -4 -4 2Q-1 -4 6 -4M11 7Q14 4 17 10Q21 4 25 5", null, null), Z(-C2 * 0.21, -E * 0.9, 0.08, () => j("M-14 -3Q-8 -4 -4 2Q-1 -4 6 -4M11 7Q14 4 17 10Q21 4 25 5", null, "#87b6c0", 2));
    let pt = (dt, ht) => (dt % ht + ht) % ht;
    for (let dt = -1; dt <= Math.ceil(C2 / 240) + 1; dt++) {
      let ht = -C2 / 2 + dt * 240 - pt(W2 * 0.14, 240);
      z(ht, -M2 * 0.95, 171, 50, "#bedfc5"), z(ht + 103, -M2 * 0.75, 138, 55, "#a8d5bd");
    }
    h.fillStyle = "#cce399", h.fillRect(-C2 / 2, -M2, C2, M2 * 1.8);
    function bt(dt, ht, qt, Lt) {
      Z(dt, ht, 0, () => {
        h.scale(qt, qt), j("M-4 -35C-48 -41 -43 -71 -30 -107Q-17 -151 2 -151Q31 -150 39 -87Q51 -31 -4 -35Z", Lt ? "#68b388" : "#96bf61"), j("M-3 0L-2 -61L-23 -83L-2 -71L1 -123L4 -86L20 -101L4 -77L5 1Z", Lt ? "#4a8563" : "#608747");
      });
    }
    let St = 504;
    for (let dt = -1; dt <= Math.ceil(C2 / St) + 1; dt++) {
      let ht = -C2 / 2 + dt * St - pt(W2 * 0.5, St);
      bt(ht + 15, -M2 * 0.75, 1.09, 1), bt(ht + 73, -M2 * 0.78, 0.63, 0), bt(ht + 445, -M2 * 0.82, 0.89, 0), bt(ht + 310, -M2 * 0.9, 0.53, 1);
      for (let qt = 0; qt < 8; qt++) z(ht + 70 * qt, -M2 * 0.63, 43, 14 + 9 * (qt % 3), "#a4cc78");
    }
    h.fillStyle = "#e1eba8", h.fillRect(-C2 / 2, -M2 * 0.62, C2, M2 * 1.6), h.fillStyle = "#f9e6af", h.fillRect(-C2 / 2, -M2 * 0.3, C2, M2 * 0.62), h.fillStyle = "#fff0c9", h.fillRect(-C2 / 2, -M2 * 0.245, C2, M2 * 0.53);
    for (let dt = -1; dt <= Math.ceil(C2 / 148) + 1; dt++) {
      let ht = -C2 / 2 + dt * 148 - pt(W2, 148);
      z(ht, -14, 10, 1.6, "#efd699"), z(ht + 40, 18, 7, 1.7, "#f0d99f");
      for (let [qt, Lt] of [[47, -M2 * 0.48], [10, M2 * 0.4], [79, M2 * 0.53], [135, M2 * 0.72]]) Z(ht + qt, Lt, 0, () => j("M-6 0L-10 -8L-3 -3L0 -12L1 -3L9 -7L6 0Z", "#94bd57"));
      z(ht + 101, -M2 * 0.45, 3.8, 3.8, "#fffdf4"), z(ht + 102, -M2 * 0.45, 1.5, 1.5, "#f6b302");
    }
  }
  function bn(C2, E) {
    h.fillStyle = "#fff7e2", h.fillRect(-C2 / 2, -E, C2, E * 1.5), z(0, -123, 201, 151, "#ffedc5"), h.fillStyle = "#f5dfb6", h.fillRect(-C2 / 2, -17, C2, E), h.fillStyle = "#fbe9c8", h.fillRect(-C2 / 2, -11, C2, E);
  }
  function le(C2, E, W2, M2 = 0, rt = "#d9492b") {
    Z(C2, E, M2, () => {
      G2([-W2 / 2, 0], [W2 / 2 - 3, 0], "#fffcf3", 9), G2([-W2 / 2, 0], [W2 / 2 - 3, 0], rt, 5.5), Z(W2 / 2, 0, 0, () => j("M-15 -11L3 -1Q5 0 3 2L-15 12L-12 0Z", rt));
    });
  }
  function cn(C2, E, W2, M2, rt) {
    h = C2;
    let { verb: pt, who: bt, other: St, item: dt, bones: ht, focus: qt } = M2, Lt = pt === "walk" || pt === "run", re = pt === "give", Se = pt === "kick", ve = i(E / (M2.card ? 178 : re ? 478 : Se ? 462 : 316), W2 / (M2.card ? 375 : 404)), Ct = E / ve, hn = W2 / ve, fa = W2 * 0.5 + 134 * ve, qo = Lt ? (pt === "walk" ? 296 : 472) * (rt + (M2.laps || 0)) : 0, Gi = re ? -92 : Se ? -76 : pt === "hold" ? -18 : 0, Tn = [{ k: bt, x: Gi, dir: 1, p: I(pt, rt, dt) }];
    re && St && Tn.push({ k: St, x: 92, dir: -1, p: I(pt, rt, dt, true) });
    let Kt = Tn[0].p.prop, In = Kt ? (re ? 0 : Gi) + Kt.x : 0;
    h.save(), h.beginPath(), h.rect(0, 0, E, W2), h.clip(), h.lineCap = "round", h.lineJoin = "round", h.translate(E * 0.5, fa), h.scale(ve, ve);
    let oi = fa / ve;
    h.fillStyle = Lt || Se ? "#e0f2f4" : "#fff7e2", h.fillRect(-Ct / 2, -oi, Ct, hn), M2.scenery === "native" ? h.clearRect(-Ct / 2 - 2, -oi - 2, Ct + 4, hn + 4) : Lt || Se || M2.scenery === "park" ? Je(Ct, oi, qo) : bn(Ct, oi), M2.dark && (h.fillStyle = M2.dark, h.fillRect(-Ct / 2, -oi, Ct, hn));
    function Ro(Mt, Rt) {
      Z(Mt.x, 0, 0, () => {
        h.scale(Mt.dir, 1), Rt(Mt.k, Mt.p);
      });
    }
    for (let Mt of Tn) z(Mt.x, 2, 68, 7, Lt || Se ? "#71551823" : "#a4652c31"), qt === (Mt.dir > 0 ? "subj" : "iobj") && (z(Mt.x, -146, 94, 162, "#fffefa9a"), h.beginPath(), h.ellipse(Mt.x, 2, 72, 10, 0, 0, e), h.strokeStyle = "#2663c4", h.lineWidth = 4, h.stroke());
    qt === "obj" && Kt && z(In, Kt.y - (dt === "flower" ? 23 : 0), 47, 52, "#fffef1");
    for (let Mt of Tn) Ro(Mt, mn);
    if (Kt) if (Se && z(In, 2, 22, 4, "#73633137"), M2.symbol && M2.symbol.complete && M2.symbol.naturalWidth) Z(In, Kt.y, Kt.rot, () => {
      h.drawImage(M2.symbol, -26, -26, 52, 52);
    });
    else if (M2.mark) Z(In, Kt.y, Kt.rot, () => {
      h.textAlign = "center", h.font = "46px sans-serif", h.fillText(M2.mark, 0, 17);
    });
    else if (M2.bouquet) for (let Mt = -1; Mt < 2; Mt++) Z(In, Kt.y + 5, Kt.rot + Mt * 0.31, () => {
      h.scale(0.77, 0.77), oe("flower", 0, 0, 0);
    });
    else oe(dt, In, Kt.y, Kt.rot);
    for (let Mt of Tn) Ro(Mt, (Rt, Wt) => Ie(Rt, Wt.arms[1], false));
    if (re) {
      let Mt = u((rt - 0.13) * 1.6);
      le(-5 + Mt * 10, -86, 52, 0, qt === "verb" ? "#ce2825" : "#e45c38");
    }
    if (Se && rt >= 0.5 && rt <= 0.82) {
      let Mt = In - v[dt][0] - 9, Rt = 1 - A2(0.64, 0.82, rt);
      h.globalAlpha = Rt;
      for (let Wt = 0; Wt < 3; Wt++) G2([Mt - 20 + (Wt % 2 ? 0 : 7), Kt.y - 7 + Wt * 7], [Mt - 3, Kt.y - 7 + Wt * 7], "#df7926", 2.5);
      h.globalAlpha = 1;
    }
    if (qt === "obj" && Kt) {
      let Mt = dt === "flower" ? Kt.y - 22 : Kt.y;
      h.beginPath(), h.ellipse(In, Mt, dt === "flower" ? 36 : 38, dt === "flower" ? 54 : 38, 0, 0, e), h.strokeStyle = "#2465c3", h.setLineDash([6, 6]), h.lineWidth = 3, h.stroke(), h.setLineDash([]);
    }
    if (qt === "subj" || qt === "iobj") {
      let Mt = Tn[qt === "subj" ? 0 : 1];
      if (Mt) {
        let Rt = M2.focusWord || (qt === "subj" ? { i: "I", you: "You", he: "He", she: "She" }[Mt.k] : { i: "me", you: "you", he: "him", she: "her" }[Mt.k]), Wt = M2.all ? 29 : 24, _t = Rt.length <= 1 ? 21 : Rt.length === 2 ? 30 : 39, De = Mt.x;
        Z(De, 28, 0, () => {
          let be = "#1955ac";
          mt(-_t, -15, _t * 2, 32, 12, be), j("M-8 -13L0 -22L8 -13Z", be), h.fillStyle = "#fffefa", h.textAlign = "center", h.font = "bold " + Wt + "px Arial,sans-serif", h.fillText(Rt, 0, 9);
        });
      }
    }
    if (qt === "place" && M2.scenery === "park" && (mt(-76, 14, 152, 31, 11, "#18734e"), h.fillStyle = "#fff", h.textAlign = "center", h.font = "bold 23px Arial,sans-serif", h.fillText("in the park", 0, 37)), qt === "verb" && !re && (Se && le(49, -95, 65, -0.3), Lt && le(94, -180, 47, 0), pt === "hold" && le(In + 59, Kt.y + 26, 38, t + 0.34)), M2.neg && Z(pt === "give" ? 0 : Se ? 25 : pt === "hold" ? 33 : 0, -109, 0, () => {
      z(0, 0, 36, 36, "#fffdf6e0");
      for (let [Rt, Wt] of [["#fffdf9", 16], ["#dd3826", 9]]) G2([-18, -18], [18, 18], Rt, Wt), G2([-18, 18], [18, -18], Rt, Wt);
    }), ht) for (let Mt of Tn) Ro(Mt, (Rt, Wt) => Ve(Wt));
    return h.restore(), Tn;
  }
  function Ii(C2, E, W2, M2, rt = false) {
    h = C2, h.save(), h.lineJoin = "round", h.lineCap = "round", h.translate(E / 2, W2 / 2);
    let pt = rt ? i(E, W2) / (M2 === "flower" ? 96 : 63) : i(E, W2) / 126;
    h.scale(pt, pt), rt ? oe(M2, 0, M2 === "flower" ? 20 : 0) : (h.translate(M2 === "she" ? -22 : M2 === "i" || M2 === "he" ? 6 : 0, 50), M2 === "she" && h.scale(-0.684, 0.87), ie(M2, 0)), h.restore();
  }
  function labPerson(ctx, who, pose, layer, peer) {
    h = ctx;
    if (peer && who === "he") who = "i";
    const color = O2[who];
    if (peer) O2[who] = ["#448f96", "#246b72", "#263956", "#233c60", "#68aebe", "#384b69"];
    if (pose?.outfit) O2[who] = pose.outfit.palette;
    if (pose?.shirt) O2[who] = [...pose.shirt, ...O2[who].slice(2)];
    h.save();
    h.lineJoin = "round";
    h.lineCap = "round";
    try {
      if (layer === "head" && pose?.outfit && !pose.outfit.ownFace) pose.headArt(h, pose.outfit, pose.t || 0, pose.gaze || 0, pose.mood, expression);
      else if (layer === "head") ie(who, 0, 0, true, 0, pose?.mood);
      else if (layer === "front") Ie(who, pose.arms[1], false);
      else mn(who, pose);
      if (pose?.elder && layer === "back") Z(...pose.neck, pose.head, () => {
        j("M-51 -41Q-61 -96 -4 -98Q37 -98 45 -60Q23 -78 -5 -60L-22 -51L-18 -65Q-33 -48 -33 -28Z", "#b0ac9d");
        j("M-43 -60Q-36 -88 -8 -89Q-20 -79 -23 -69Z", "#f8f4e6");
        for (let x of [4, 32]) {
          h.beginPath();
          h.ellipse(x, -33, 11, 10, 0, 0, 2 * Math.PI);
          h.lineWidth = 2;
          h.strokeStyle = "#745b44";
          h.stroke();
        }
        G2([13, -34], [21, -34], "#745b44", 2);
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
      if (peer || pose?.shirt || pose?.outfit) O2[who] = color;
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
  return { person: labPerson, symbol: labSymbol, display: cn, icon: Ii, pose: I, motion, mood, moods, seconds: P2, shape: L2, sizes: v, select: O2 };
})();

// ../lab21/EibunLab21/series/games/eigonou/src/picture/identity.js
var jobs = [
  ["teacher", /teachers?|tutors?|professors?|principals?|instructors?/],
  ["pupil", /students?|pupils?|classmates?|school(?:girl|boy)s?|graduates?/],
  ["artist", /artists?|painters?|designers?|poets?|illustrators?|photographers?|tailors?/],
  ["driver", /drivers?|conductors?|taxi drivers?|porters?/],
  ["farmer", /farmers?|gardeners?|beekeeper|ranchers?/],
  ["builder", /builders?|engineers?|mechanics?|carpenters?|workers?|plumbers?|electricians?/],
  ["suit", /colleagues?|co-workers?|coworkers?|managers?|leaders?|directors?|chairm[ea]n|presidents?|ministers?|governors?|politicians?|salesm[ea]n|agents?|business(?:m[ea]n|wom[ea]n|people)|clerks?|staff|editors?|inspectors?|owners?|secretar(?:y|ies)|employees?|reporters?|speakers?/],
  ["coach", /coaches|coach|trainers?|referees?/],
  ["player", /players?|pitchers?|champions?|athletes?|cyclists?|skaters?|runners?|boxers?|golfers?/],
  ["waiter", /waiters?|waitress(?:es)?|stewards?|servers?|butlers?|hosts?|cashiers?|clerks?/],
  ["cook", /cooks?|chefs?|bakers?/],
  ["scientist", /scientists?|researchers?|chemists?|inventors?/],
  ["doctor", /doctors?|dentists?|physicians?|surgeons?|vets?/],
  ["nurse", /nurses?|midwives?/],
  ["uniform", /police(?: offic(?:ers?)|woman|man)?|officers?|guards?|captains?|pilots?|soldiers?|firefighters?|sailors?/],
  ["guide", /guides?|tour guides?/],
  ["travel", /hikers?|climbers?|travelers?|travellers?|passengers?|tourists?|visitors?|campers?/],
  ["dancer", /dancers?|ballerinas?/],
  ["music", /musicians?|singers?|composers?|violinists?|pianists?|actors?|actresses|performers?/]
].map(([job2, rx]) => [job2, new RegExp("\\b(?:" + rx.source + ")$")]);
var palettes = [
  ["#1c7f88", "#1b596a", "#46526a", "#263954", "#7485a3", "#794632"],
  ["#cd4f41", "#a7362d", "#304979", "#213968", "#5578a0", "#823d34"],
  ["#5c8141", "#375f39", "#99653e", "#805130", "#c08f59", "#7d4230"],
  ["#ffb328", "#c57022", "#214c73", "#203357", "#4d7499", "#b93e36"],
  ["#7658a5", "#513e79", "#374b5e", "#273544", "#698498", "#805832"],
  ["#3173b1", "#235286", "#c18949", "#956238", "#e6b978", "#633927"],
  ["#d77337", "#9d492e", "#314957", "#25384d", "#657e8c", "#7e4227"],
  ["#ca5279", "#a13363", "#384063", "#202d4d", "#637293", "#a13957"],
  ["#faf1d9", "#d6ccb8", "#294365", "#203654", "#547999", "#663e2f"],
  ["#293d69", "#1e2f50", "#2b3f60", "#1a2a41", "#384e73", "#583e34"],
  ["#7ab1c8", "#4f83a3", "#385271", "#233a5c", "#698894", "#a76241"]
];
var careerColors = { pupil: [9, 9], dancer: [7, 5], teacher: [4, 6], suit: [9, 4], artist: [8, 10], cook: [8, 8], waiter: [8, 8], uniform: [9, 5], doctor: [8, 8], scientist: [8, 8], nurse: [10, 0], builder: [5, 0], coach: [1, 0], guide: [4, 0], farmer: [3, 2], driver: [10, 5], music: [4, 1] };
var hair = ["#422c2c", "#883f24", "#593228", "#25243a", "#b2542b", "#392f27"];
var ash = "#9c998e";
var gold2 = "#ffb735";
var dark = "#253759";
var green = "#146873";
var milk = "#fff9e6";
var red3 = "#d34049";
function profile(label, i = 0) {
  if (!label) return;
  const n = label.toLowerCase().replace(/^(?:the|a|an|my|your|our|his|her|their|some|the two) /, "").split(/\b(?:of|from|with|in|on|at|who|near)\b/)[0].trim();
  if (!n || /^(?:i|you|we|he|she|they|me|us|him|it|them|myself|yourself|yourselves|himself|herself|themselves|ourselves|each other|everyone|both|everybody)$/.test(n)) return;
  const job2 = jobs.find(([, rx]) => rx.test(n))?.[0] || "";
  const adult = /\b(?:parents?|couple|mother|father|mum|mom|dad|papa|mama|uncle|aunt|grandma|grandpa|grandparents?|grandmother|grandfather|wife|husband|man|woman|men|women|lad(?:y|ies)|gentlem[ae]n|elderly|adults?)$/.test(n);
  const elder = /\b(?:grandpa|grandma|grandparents?|grandmother|grandfather|elderly|old (?:man|woman|lady)|seniors?)\b/.test(n);
  const baby = /\b(?:bab(?:y|ies)|infants?|toddlers?)$/.test(n);
  const small = baby || /\b(?:child(?:ren)?|kids?|little (?:boy|girl|brother|sister)|toddlers?)$/.test(n);
  const young = small || job2 === "pupil" || /\b(?:boys?|girls?|sons?|daughters?|teenagers?|sisters?|brothers?|mika|ken|cousins?|friends?)$/.test(n);
  const dad = /\b(?:dad|papa|father)$/.test(n) || n === "parents" && !i;
  const mom = /\b(?:mum|mom|mama|mother)$/.test(n) || n === "parents" && !!i;
  let seed = i * 5;
  for (const c of n) seed = (seed * 31 + c.charCodeAt(0)) % 1777;
  const woman = mom || /\b(?:women|woman|lad(?:y|ies)|girls?|aunts?|sisters?|grandm(?:other|a)|daughters?|wives|wife|mika|bride)$/.test(n) || !dad && !/\b(?:grandpa|grandfather|boys?|sons?|uncles?|man|men|brothers?|ken|husband|groom)$/.test(n) && (/parents$|couple|children|child$/.test(n) ? !!i : seed % 2 === 0);
  const style = dad ? "part" : mom ? "bun" : baby ? "baby" : elder ? woman ? "bun" : "bald" : (job2 === "music" || job2 === "dancer") && woman ? "bun" : small ? woman ? "tails" : "crop" : woman ? ["bob", "bun", "tails"][seed % 3] : ["part", "curl", "crop"][seed % 3];
  const tone = dad ? 0 : mom ? 1 : baby ? 7 : elder ? woman ? 4 : 2 : small ? woman ? 7 : 3 : careerColors[job2]?.[i % 2] ?? seed % 8;
  const spec = {
    job: job2,
    style,
    palette: palettes[tone],
    hair: elder ? ash : dad ? hair[0] : mom ? hair[2] : small ? hair[2] : hair[seed % 6],
    elder,
    small,
    young,
    baby,
    dad,
    mom,
    woman,
    adult,
    glasses: elder || dad || job2 === "scientist" || job2 === "teacher" && !i || job2 === "suit" && i === 1,
    size: baby ? 0.54 : small ? 0.725 : young ? 0.9 : elder ? 0.94 : 1,
    head: baby ? 1.22 : small ? 1.1 : young ? 0.99 : elder ? 0.93 : 0.87
  };
  return spec;
}
function paintPerson(g, name, pose, layer, spec) {
  if (!spec) {
    rig.person(g, name.replace("Peer", ""), pose, layer, name.endsWith("Peer"));
    return;
  }
  rig.person(g, spec.ownFace ? name.replace("Peer", "") : "i", { ...pose, elder: false, outfit: spec, headArt, coatArt }, layer, false);
}
function headArt(g, s, t, gaze, mood, expression) {
  g.save();
  const { oval: o, rect: r, path: f, stroke: l, line: h } = pens(g), hair2 = s.hair;
  g.scale(s.head, s.head);
  const skin2 = "#ffc68c", eclipse = s.elder ? "#c7c3b6" : "#ffffff21", ear = "#ee975b";
  const side = s.style === "bob" || s.style === "bun" || s.style === "tails";
  if (s.style === "bob") {
    f(hair2, "M-59 6Q-43 -10 -48 -44Q-38 -102 17 -92Q55 -88 54 -14L60 -1Q48 7 31 7L29 -13L24 5Q-10 17 -59 6");
  } else if (s.style === "tails") {
    for (const x of [-46, 42]) {
      o(x, -40, 16, 16, hair2);
      o(x + (x > 0 ? 4 : -8), -22, 13, 12, hair2);
      o(x, -49, 6, 6, red3);
    }
  } else if (s.style === "bun") {
    o(-35, -81, 24, 22, hair2);
    o(-40, -87, 14, 9, eclipse);
    o(-29, -69, 20, 5, s.elder ? green : red3, 0.35);
  }
  if (s.style !== "baby") f(hair2, "M-27 -10Q-66 -49 -36 -79Q-16 -98 16 -88Q44 -81 46 -48L34 -30Z");
  if (s.elder || s.dad) f(skin2, "M-29 -56Q-23 -82 12 -76Q43 -72 44 -37L42 -20Q39 6 7 -1Q-20 -3 -28 -25Z");
  else f(skin2, "M-31 -50C-20 -89 36 -87 42 -48Q44 -38 46 -28C49 9 -23 10 -31 -30Z");
  o(-27, -28, 11, 10, skin2);
  l(ear, 1.8, "M-33 -26Q-30 -33 -25 -27");
  if (s.style === "part") {
    f(hair2, "M-44 -37Q-59 -68 -45 -85L-43 -75Q-28 -101 2 -91Q31 -89 33 -78Q51 -80 47 -48L36 -61L32 -69Q18 -50 -10 -51L-2 -59L-21 -50L-20 -30Q-25 -40 -36 -35Z");
    f(eclipse, "M-34 -65Q-14 -88 13 -81Q-15 -77 -34 -65");
  } else if (s.style === "bald") {
    f(skin2, "M-25 -45Q-28 -86 5 -87Q37 -87 42 -61L41 -31Z");
    f(hair2, "M-41 -34Q-63 -55 -40 -76Q-35 -87 -17 -85Q-36 -60 -18 -58L-17 -27Q-26 -43 -41 -34");
    l(ash, 3, "M-5 -83Q6 -96 20 -87M-2 -80Q10 -89 20 -85");
  } else if (s.style === "baby") {
    l(hair2, 5, "M-9 -72Q1 -95 14 -82Q20 -73 9 -69Q4 -68 4 -73");
  } else if (s.style === "curl") {
    for (const [x, y, k] of [[-35, -53, 17], [-32, -68, 20], [-17, -79, 17], [0, -76, 20], [17, -80, 17], [34, -66, 14]]) o(x, y, k, k, hair2);
    o(-18, -83, 14, 5, eclipse, -0.32);
  } else if (side) {
    f(hair2, "M-38 -38Q-60 -78 -12 -91Q36 -100 44 -58L42 -48Q33 -53 29 -67Q11 -47 -2 -50L10 -64Q-6 -53 -20 -51L-20 -27Q-28 -39 -38 -38");
    f(eclipse, "M-37 -56Q-29 -85 7 -82Q-11 -82 -37 -56");
    if (s.style === "bob") {
      r(-31, -59, 13, 4, gold2, 2);
      o(-27, -20, 3, 4, milk);
    }
    if (s.style === "bun") o(-27, -19, 3.6, 4, milk);
  } else {
    f(hair2, "M-46 -37Q-59 -77 -29 -85L-38 -91L-17 -89Q10 -106 31 -84Q54 -74 44 -46L25 -60L26 -49L5 -60L5 -49L-14 -57L-20 -29Q-29 -41 -46 -37");
    f(eclipse, "M-34 -73Q-15 -88 2 -82Q-11 -81 -34 -73");
  }
  if (mood) expression(mood, 3, -34, 27);
  else {
    const blink = Math.min(1, Math.abs(t - 0.29) * 42, Math.abs(t - 0.86) * 48);
    for (let j = 0; j < 2; j++) {
      const x = 3 + 27 * j + gaze, y = -34 - j + (s.small ? 4 : 0) + gaze;
      if (blink < 0.45) l(dark, 2.4, "M" + (x - 5) + " " + y + "q4 3 10 0");
      else {
        o(x, y, s.small ? 4.5 : 3.6, (s.young ? 7.5 : 6.1) * blink, "#33201e", -0.05);
        o(x - 0.8, y - 3, 1, 1.4, milk);
      }
      l(hair2, 2.3, "M" + (x - 6) + " " + (y - 11) + "q5 -5 11 -1");
    }
    for (let j = 0; j < 3; j++) h("#e97047", 1.7, -13 + j * 4, -18, -11 + j * 4, -23);
    if (s.young) {
      f("#b83724", "M8 -18Q18 -16 27 -20Q27 -5 18 -6Q10 -6 8 -18");
      f("#f97b52", "M12 -10Q17 -15 24 -13Q19 -2 12 -10");
    } else l("#a63824", 2.8, "M9 -16Q18 -7 28 -17");
  }
  if (s.glasses) {
    for (const x of [3, 30]) {
      g.beginPath();
      g.ellipse(x, -34, 11, 10, 0, 0, 2 * Math.PI);
      g.lineWidth = 2.4;
      g.strokeStyle = dark;
      g.stroke();
    }
    h(dark, 2.4, 14, -34, 19, -34);
    h(dark, 2.4, -7, -36, -24, -34);
  }
  if (s.elder) {
    h("#cc7942", 1.4, -11, -31, -16, -27);
    h("#cc7942", 1.4, -10, -28, -14, -24);
  }
  if (s.job === "dancer") {
    for (let i = 0; i < 5; i++) o(-25 + 9 * Math.cos(i * 1.257), -81 + 9 * Math.sin(i * 1.257), 7, 7, red3);
    o(-25, -81, 6, 6, gold2);
  } else if (s.job === "artist") {
    o(-7, -84, 47, 15, red3, 0.19);
    r(-9, -105, 7, 12, dark, 2);
    l("#ae2b39", 5, "M-42 -80L24 -71");
  } else if (s.job === "cook") {
    f("#c7d6da", "M-37 -80L-39 -92C-61 -99 -44 -125 -20 -117Q-2 -143 18 -118C48 -123 58 -102 37 -93L35 -80Z");
    r(-35, -102, 69, 24, milk, 6);
    for (const x of [-27, 0, 25]) o(x, x ? -102 : -108, 17, 13, milk);
    r(-39, -87, 74, 9, "#dfcfad", 3);
  } else if (s.job === "builder") {
    f(gold2, "M-47 -67Q-42 -104 -6 -104Q35 -106 42 -66Z");
    r(-52, -72, 109, 11, "#f39422", 5);
    r(-7, -108, 11, 35, "#f49926", 4);
    r(-40, -83, 47, 7, milk, 3);
  } else if (s.job === "farmer" || s.job === "travel") {
    const straw = s.job === "farmer";
    r(-34, -104, 66, 41, straw ? "#eab24c" : "#829a52", 11);
    r(-34, -85, 66, 12, straw ? red3 : green, 2);
    o(-1, -71, 64, 8, straw ? "#ffd477" : "#607844");
  } else if (s.job === "uniform" || s.job === "driver") {
    f(dark, "M-42 -69L-50 -87Q-6 -115 42 -91L37 -68Z");
    f("#12264c", "M-42 -69L39 -74L58 -66Q45 -57 3 -64Z");
    o(15, -82, 7, 8, gold2);
    h(gold2, 2, -40, -73, 37, -77);
  } else if (s.job === "coach" || s.job === "player" || s.job === "guide") {
    const clr = s.job === "coach" ? red3 : s.job === "player" ? dark : gold2;
    f(clr, "M-49 -64Q-47 -100 -8 -101Q33 -99 41 -69L62 -65Q61 -52 7 -62Z");
    f("#ffffff63", "M-49 -65L40 -69L62 -65Q61 -52 7 -62Z");
    o(21, -80, 7, 7, milk);
  }
  g.restore();
}
function coatArt(g, s) {
  const { rect: r, oval: o, path: f, line: l, stroke: h } = pens(g), [color, edge, trouser] = s.palette;
  const job2 = s.job;
  r(-8, -91, 17, 22, "#ef9b5b", 4);
  o(0, 0, 25, 14, trouser);
  f(color, "M-30 -56Q-31 -76 -9 -77Q1 -69 9 -77Q31 -77 29 -57L31 -2Q2 6 -31 0Z");
  if (job2 === "dancer") {
    f(edge, "M-27 -35Q-4 -23 25 -41L30 -4Q1 6 -29 1Z");
    f(milk, "M-22 -74Q2 -45 24 -74Q4 -31 -22 -74");
    f(gold2, "M-29 -19Q6 -8 28 -24L29 -17Q18 -5 -29 -11Z");
    f(color, "M21 -14Q43 -3 52 17Q30 3 20 -7M22 -12Q36 6 33 24Q18 1 16 -13");
    o(16, -18, 5, 5, gold2);
  } else if (s.small) {
    f(milk, "M-28 -52L27 -52V-41H-28ZM-28 -33L28 -33V-22H-28Z");
    r(-28, -9, 58, 11, edge, 4);
  } else if (job2 === "farmer" || job2 === "artist" || job2 === "cook" || job2 === "waiter") {
    const bib = job2 === "farmer" ? dark : job2 === "waiter" ? "#373c55" : job2 === "cook" ? red3 : green;
    f(bib, "M-21 -74L-13 -75L-10 -53H13L17 -75L24 -72L26 -44L38 29H-32L-25 -44Z");
    r(-5, -34, 24, 18, "#ffffff33", 5);
    if (job2 === "artist") for (let i = 0; i < 3; i++) o(-5 + i * 6, -14 + i * 5, 5, 5, [red3, milk, gold2][i]);
    if (job2 === "waiter") f(red3, "M-10 -75L3 -68L15 -75V-60L4 -67L-10 -60Z");
  } else if (job2 === "player" || job2 === "coach" || job2 === "guide") {
    r(-25, -10, 52, 8, milk, 2);
    h(milk, 5, "M-10 -75Q1 -57 11 -75");
    if (job2 === "player") {
      l(milk, 5, -3, -46, 4, -51, 4, -27);
      r(12, -50, 4, 24, milk, 2);
    } else {
      l(dark, 2.5, -9, -77, 3, -44, 12, -77);
      r(-6, -44, 19, 18, milk, 3);
      r(-3, -39, 13, 4, dark);
    }
  } else if (job2 === "builder") {
    r(-25, -72, 10, 74, gold2, 2);
    r(15, -72, 10, 74, gold2, 2);
    r(-26, -41, 54, 9, milk);
    r(-26, -26, 54, 9, gold2);
  } else {
    if (s.elder || s.mom || job2 === "teacher" || job2 === "music" || job2 === "suit" || job2 === "uniform") {
      f(milk, "M-14 -76L17 -75L2 -39Z");
      if (job2 === "suit" || job2 === "uniform" || job2 === "teacher") f(red3, "M-3 -73H7L4 -65L9 -48L2 -39L-4 -49L0 -65Z");
      f(edge, "M-24 -74L-14 -78L3 -38L14 -78L26 -69L14 -65L19 -58L2 -35L-17 -58L-11 -65Z");
    } else {
      f(edge, "M-12 -77L0 -68L11 -77L16 -69L10 -61L1 -67L-10 -61L-16 -69Z");
    }
    l(edge, 2, 1, -51, 1, -1);
    for (const y of [-39, -24, -9]) o(5, y, 2, 2, s.elder ? gold2 : milk);
    if (job2 === "uniform" || job2 === "teacher" || job2 === "scientist" || job2 === "nurse" || job2 === "doctor") {
      r(10, -54, 16, 13, job2 === "nurse" ? milk : gold2, 2);
      r(12, -52, 12, 5, dark, 1);
    }
    if (job2 === "doctor" || job2 === "nurse") {
      h(dark, 3.5, "M-16 -73Q-37 -42 -12 -44Q2 -48 -6 -71M-14 -44Q-17 -12 11 -26");
      o(13, -28, 6, 6, green);
      o(13, -28, 3, 3, milk);
    }
    if (job2 === "pupil") {
      f(milk, "M-18 -75L2 -61L17 -74L21 -68L2 -49L-21 -68Z");
      f(red3, "M-9 -63L12 -63L2 -45Z");
      r(-41, -60, 18, 52, "#a13d2e", 6);
      h("#ae4e36", 5, "M-38 -48Q-32 -80 -15 -69L-10 -22L-33 -21");
    }
    if (s.dad || s.mom) r(11, -54, 15, 16, edge, 3);
  }
}
export {
  paintPerson,
  profile,
  rig,
  sketch
};
