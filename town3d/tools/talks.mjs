// 英会話の台本(src/apps/gamebox/cafetalk/scenes/*.txt)を、場面ごとの小さいファイルと本体にする
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { build } from 'esbuild';
import { parseScenes, headOf } from '../src/apps/gamebox/cafetalk/parse.js';
const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/apps/gamebox/cafetalk');
export const readTalks = () => fs.readdirSync(SRC + '/scenes').filter(f => f.endsWith('.txt')).sort().flatMap(f => parseScenes(fs.readFileSync(SRC + '/scenes/' + f, 'utf8'), f));
export async function buildTalks(out) {
  const L = readTalks(); if (new Set(L.map(s => s.id)).size !== L.length) throw Error('同じ名前の場面がある');
  fs.mkdirSync(out + '/s', { recursive: true }); for (const s of L) fs.writeFileSync(`${out}/s/${s.id}.json`, JSON.stringify(s));
  await build({ entryPoints: [SRC + '/entry.js'], bundle: true, minify: true, target: 'es2020', format: 'iife', outfile: out + '/game.js', define: { __TALKS__: JSON.stringify(L.map(headOf)) } });
}
