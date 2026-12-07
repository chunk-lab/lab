// 配置モードで決めた配置(全員に配る分)。運営の「本番に保存」で layout.json が直接書きかわる
import L from './layout.json';
export const BASE_EDITS = L.edits || {};
export const BASE_PLACED = L.placed || [];
