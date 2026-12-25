// 町に置くのは住所と玄関までの往復経路だけ。通りのグラフとは分け、散歩や宝探しには使わない。
// [建物の座標, 玄関の座標, 通りの接続点, 玄関から通りへの曲がり角]
export const addresses = {
  hikari: [[-22, -18], [-25.72, -17.77], 'ew-25', [[-26, -17]]],
  tetsu: [[-36, -39], [-31.75, -38.74], 'nc-30', []],
  hana: [[36, 46], [35.96, 41.53], 'sc30', []],
  luna: [[-59, -61], [-59.22, -65.9], 'nc-30', [[-54, -66], [-44, -55], [-32, -43], [-31, -42]]],
  sora: [[-14, -23], [-13.57, -27.6], 'ns-25', [[-11, -28]]],
  suna: [[62, 59], [61.77, 54.19], 'sc30', [[45, 46], [41, 42]]],
  mii: [[25, 55], [25.21, 50.52], 'sc18', []],
  gon: [[51, 41], [46.11, 41.38], 'sc30', []],
  maru: [[55, -22], [50.74, -22.07], 'ew48', []],
  shiori: [[43, -27], [46.87, -26.75], 'nc30', [[47, -32]]],
  baron: [[-35, 32], [-30.15, 32.47], 'sc-30', []],
  chunkkun: [[55, -43], [50.07, -43.33], 'nc30', []],
  choco: [[-41, 49], [-41.07, 44.31], 'sc-30', [[-31, 38]]],
  yuzu: [[-48, -42], [-52.06, -42.15], 'nc-30', [[-52, -37], [-37, -34], [-32, -34]]],
  koharu: [[-26, -56], [-26.3, -59.85], 'ns-60', [[-15, -59.75]]],
};

// Private paths don't enter the wandering graph. They are traversed in reverse on the way back.
export function frontStep(id) { return addresses[id][1]; }
export function homeRoute(id, outward) {
  const [, front, join, bends] = addresses[id];
  const path = [front, ...bends, join];
  return outward ? path.slice(1) : path.reverse();
}

export function addressAt(x, z) {
  const a = Math.round(x), b = Math.round(z);
  return Object.keys(addresses).find(id => addresses[id][0][0] === a && addresses[id][0][1] === b);
}

export function visitState(r, hour, away, known, friend) {
  const id = r.def.id;
  const secret = id === 'hikari' && !(known && friend);
  const name = secret ? '表札のない家' : r.def.name + 'の家';
  if (secret) return { name, hidden: true, note: '表札がない。住んでいる人から招待されるのを待とう。' };
  if (!friend) return { name, locked:true, note: r.def.name + 'と「なかよし」になると、遊びに来られるよ。' };
  if (id === 'hikari' && away) return { name, note: '今日は町の外にお出かけ中。また別の日に来よう。' };
  // The fortune teller can take a break by invitation. The shop remains available at night.
  const night = id === 'luna';
  if (night && hour < 21) return { name, note: '星が見やすい夜に招待するわ。21時から日付が変わるまでに来てね。' };
  const schedule = r.def.schedule;
  let next, now;
  for (const slot of schedule) {
    if (slot[0] <= hour) now = slot;
    if (!next && slot[0] > hour && slot[1] === 'home') next = slot;
  }
  const due = night || now?.[1] === 'home';
  const busy = r.follow || r.visit || r.pin || r.summonT > 0 || r.act || r.battle || r.ride || r.talking;
  if (!busy && due && r.hidden && (night ? r.goal.place === 'fortune' : r.goal.place === 'home')) {
    return { name, canEnter:true, note: night ? '少し館を抜けて、星を見ましょう。うちへどうぞ。' : '「いらっしゃい！　どうぞ上がって」' };
  }
  if (busy || due) return { name, note: busy ? '今はほかの用事があるみたい。少しあとにしよう。' :
    r.goal.place === 'home' ? '今、家に向かっているよ。着くまでもう少し待ってね。' : 'ちょっと外出中。あとでもう一度来てみよう。' };
  const when = next || schedule.find(s => s[1] === 'home');
  return { name, note: id === 'chunkkun' ? 'おやつの時間に来てね。15時から17時だよ〜。' :
    '今はお出かけ中。' + (when ? (next ? '' : '明日の') + when[0] + '時ごろから帰宅の予定だよ。' : '') };
}
