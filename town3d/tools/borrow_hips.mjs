// 動きを借りている体(animFrom)の、歩き・走りの腰の高さを、その体の立ち姿の腰の高さにそろえる(gen_measure の最後に1回だけ通す)
//   借りた歩き・走りの腰の高さは借りもと(はな・そら)の体の高さのまま。脚の長い体だと腰が低すぎて足が地面にめりこむ
//   立ち姿の腰の高さの差を、歩き・走りの全コマに足して、表に書き戻す(町では計算しない。表を当てるだけ)
import fs from 'fs';
const dir = new URL('../assets_gen/hips/', import.meta.url), models = fs.readFileSync(new URL('../src/world/glbchar.js', import.meta.url), 'utf8');
const rd = id => { try { return JSON.parse(fs.readFileSync(new URL(id.replace(/:/g, '_') + '.json', dir))); } catch (e) { return null; } };
const MOT = ['walk', 'run'], rows = [], src = {};
for (const m of models.matchAll(/['"]?([\w:]+)['"]?: \{ url: '[^']*'[^}]*animFrom: '([^']+)'/g)) src[m[1]] = m[2];
for (const [id, af] of Object.entries(src)) {
  if (id === 'paid:yk_choco') continue;   // チョコの浴衣だけ、骨の名前がちがい立ち=ダンスなので、腰の高さを比べられない
  const h = rd(id), s = rd(af); if (!h || !s || !h.t.idle || !s.t.idle) continue;
  const dz = h.t.idle[1][2] - s.t.idle[1][2]; let n = 0;
  for (const mo of MOT) { const tr = h.t[mo]; if (!tr) continue; for (let i = 2; i < tr[1].length; i += 3) tr[1][i] = +(tr[1][i] + dz).toPrecision(6); n++; }
  if (n) { fs.writeFileSync(new URL(id.replace(/:/g, '_') + '.json', dir), JSON.stringify(h)); rows.push(id + ' +' + dz.toFixed(3)); }
}
console.log('借りた歩き・走りの腰の高さをそろえた:', rows.join(' '));
