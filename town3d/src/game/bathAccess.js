// 商品IDは既存の水着モデルIDと同じ。通常は購入済みのみ。運営の確認モードだけ全員を試せる。
export const BATH_CAST = Object.freeze([
  ['choco','ちょこ'], ['hana','はな'], ['mii','ミイ'], ['shiori','しおり'],
  ['luna','るな'], ['koharu','こはる'], ['yuzu','ゆず'], ['hikari','ヒカリ'],
].map(([id,name]) => Object.freeze({id, name, sku:'paid:'+id, asset:id==='hana'?'hanaSpa':id==='mii'?'mie':id})));
export const isBathFixture = id => id === 'shower' || id === 'bathtub';
export function bathCast(member, admin = false) {
  if (admin === true) return BATH_CAST.slice();
  return BATH_CAST.filter(c => { try { return member?.owns?.(c.sku) === true; } catch { return false; } });
}
export function canStartBath(member, placed, fixture, selected, admin = false) {
  if (!fixture || !isBathFixture(fixture.id) || !placed.some(p => p === fixture || (fixture.uid != null && p.uid === fixture.uid && p.id === fixture.id && p.room === fixture.room))) return false;
  if (!Array.isArray(selected) || selected.length < 1 || selected.length > (fixture.id === 'bathtub' ? 2 : 1) || new Set(selected).size !== selected.length) return false;
  const owned = new Set(bathCast(member, admin).map(c => c.id));
  return selected.every(id => owned.has(id));
}
