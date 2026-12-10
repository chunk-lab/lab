// 送る前の点検: 町のプログラム(src/)に「測る・補正する」計算が増えていないかを見る。公開は止めない(結果を報告に1行書く)
//   node tools/check_calc.mjs          … 見本(tools/calc_seen.txt)にない、測る・補正する行を出す → 「増えた計算: なし / n か所」
//   node tools/check_calc.mjs --save   … いまの行を見本にする(増えた行を確かめて、相談して決めたあとだけ)
//   見本にある行 = 前もって作った表がないとき・表を作るときだけ動く予備、テスト用、遊びに必要なその場の判定(カメラ・雪玉など)
import fs from 'fs';
const root = new URL('..', import.meta.url).pathname, seenF = root + 'tools/calc_seen.txt';
const MARKS = [
  ['外形の箱を測る', /setFromObject|computeBoundingBox|computeBoundingSphere|posedBox\(|bodyMinY\(/],
  ['光線を当てる', /Raycaster|intersectObjects?\(/],
  ['皮膚の点を動かして測る', /applyBoneTransform/],
  ['動きを進めて測る', /mixer\.update\(0\)/],
  ['まざり方で合わせる', /getEffectiveWeight|createInterpolant/],
  ['姿勢をその場で作る・補正する', /setFromAxisAngle|\bbend\(|ovAim\(/],
];
const files = []; const walk = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = d + '/' + f.name; if (f.isDirectory()) walk(p); else if (f.name.endsWith('.js')) files.push(p); } }; walk(root + 'src');
const now = [];
for (const p of files) { const rel = p.slice(root.length); fs.readFileSync(p, 'utf8').split('\n').forEach(l => { const code = l.replace(/\/\/.*$/, '').trim(); if (!code) return; for (const [name, re] of MARKS) if (re.test(code)) { now.push(`${rel}\t${name}\t${code.slice(0, 160)}`); break; } }); }
if (process.argv.includes('--save')) { fs.writeFileSync(seenF, [...new Set(now)].sort().join('\n') + '\n'); console.log('見本にしました', now.length); process.exit(0); }
const seen = new Set(fs.existsSync(seenF) ? fs.readFileSync(seenF, 'utf8').split('\n') : []);
const add = now.filter(x => !seen.has(x));
console.log(add.length ? `増えた計算: ${add.length}か所\n` + add.map(x => '  ' + x.replace(/\t/g, ' | ')).join('\n') : '増えた計算: なし');
