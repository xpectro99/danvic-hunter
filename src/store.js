import { WEAPONS } from './data.js';
const K = 'danvic-hunter', raw = (() => { try { return JSON.parse(localStorage[K] || '{}'); } catch { return {}; } })();
const mem = navigator.deviceMemory || 4, mob = matchMedia('(pointer: coarse)').matches;
export const S = { char: 'daniel', map: 'sanpablo', mode: 'monteria', dif: 1, caza: 'mixta', net: 'solo', room: 'DANVIC', weapon: 'cerrojo', touch: 'auto', q: mob ? (mem >= 8 || /iPhone|iPad/.test(navigator.userAgent) ? 2 : mem >= 3 ? 1 : 0) : 2, sens: 1, assist: mob ? 0 : 2, auto: false, killcam: true, lefty: false, invert: false, vib: true, vol: .8, btn: 1, view: 0, ...(raw.s || {}) };
if (mob && raw.s && !(raw.s.ver >= 2)) S.assist = 0; // quienes ya jugaban tenian la ayuda puesta de fabrica
S.ver = 2;
export const Store = {
  xp: raw.xp || 0, tr: raw.tr || [], stars: raw.stars || {}, LV: [0, 2500, 6000, 11000, 17000, 24000],
  get level() { let l = 1; this.LV.forEach((v, i) => { if (this.xp >= v) l = i + 1; }); return l; },
  save() { try { localStorage[K] = JSON.stringify({ s: S, xp: this.xp, tr: this.tr, stars: this.stars }); } catch { } },
  addXp(n) { this.xp += Math.max(0, n); this.save(); },
  trophy(t, map) { this.tr.push({ ...t, map, ts: Date.now() }); const mio = this.tr.filter(q => q.by === t.by); if (mio.length > 120) { mio.sort((a, b) => (b.tro || 0) - (a.tro || 0) || b.pts - a.pts); this.tr = [...this.tr.filter(q => q.by !== t.by), ...mio.slice(0, 100)]; } this.save(); } , // cada cazador guarda los suyos
  star(map, n) { this.stars[map] = Math.max(this.stars[map] || 0, n); this.save(); },
  borra() { this.xp = 0; this.tr = []; this.stars = {}; if (WEAPONS.find(w => w.id === S.weapon)?.lvl > 1) S.weapon = 'cerrojo'; this.save(); }, // logros a cero; los ajustes se quedan
  unlocked: a => WEAPONS.filter(w => w.lvl > a && w.lvl <= Store.level)
};
