// ビルド時だけ実行。通常の辞書はそのまま、4択用は同じ行の末尾に誤答3語を付ける。
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { levels, poolFor } from '../src/apps/gamebox/buzz/rules.js';
import { rng } from '../src/core/core.js';

export function choiceBank(rows) {
  const groups = new Map(), rand = rng(20270101);
  for (const row of rows) {
    if (!groups.has(row[1])) groups.set(row[1], []);
    groups.get(row[1]).push(row);
  }
  // 辞書の並びが近い語ばかりを組み合わせない。
  for (const group of groups.values()) {
    for (let i = group.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [group[i], group[j]] = [group[j], group[i]];
    }
  }
  return rows.map(row => {
    const [word, part, definition, aliases] = row;
    const group = groups.get(part), wrong = new Set();
    const exclude = new Set([word, ...aliases, ...definition.toLowerCase().split(/[^a-z]+/)]);
    const start = Math.floor(rand() * group.length);
    for (let i = 0; i < group.length && wrong.size < 3; i++) {
      const [other, , meaning, alts] = group[(start + i) % group.length];
      if (exclude.has(other) || meaning === definition || alts.includes(word) ||
          alts.some(a => aliases.includes(a))) continue;
      wrong.add(other);
    }
    if (wrong.size !== 3) throw Error('4択の候補不足: ' + word);
    return [...row, [...wrong]];
  });
}

export function buildBuzzChoices(dir) {
  for (const level of levels.keys()) {
    const rows = JSON.parse(readFileSync(join(dir, 'oewn26-' + (level || 1) + '.json'), 'utf8'));
    const data = choiceBank(poolFor(rows, level));
    writeFileSync(join(dir, 'oewn26-choice-' + level + '.json'), JSON.stringify(data));
  }
}
