import * as L from './lib.mjs'; import { ITEM } from './v7.mjs';
export const V = {}; for (const i of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]) Object.assign(V, (await import(`./v${i}.mjs`)).default);
export const make = k => { const r = L.build(k, V[k].n, V[k].T), q = s => s.replace(/<g class="slot"( transform="scale\([\d.]+\)")?><rect [^>]*\/><\/g>/g, (_, t) => { if (!ITEM[k]) { console.log('■が残る', k); return _ } return `<g class="slot"${t || ''}>${L.it(ITEM[k], 25)}</g>` }); return { svg: q(r.svg), still: q(r.still) } };
