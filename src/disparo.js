/* Sintesis de disparos. Cada tiro se calcula una vez con sus partes reales: onda de choque, chasquido supersonico, gases, golpe grave,
   rebote en el suelo, mecanismo y un eco de monte aparte. Sin archivos de audio: no pesan ni tienen licencia */
//        T: ms de la onda   gas: s   hz: grave  bajo: s  brillo: Hz  sup: chasquido  eco  vol
const P = {
  cerrojo: { T: 1.1, gas: .075, hz: 62, bajo: .11, brillo: 7500, sup: 1, eco: 1.55, vol: 1 }, mauser: { T: 1.05, gas: .07, hz: 66, bajo: .1, brillo: 7000, sup: .9, eco: 1.4, vol: .95 },
  semi: { T: .95, gas: .06, hz: 72, bajo: .085, brillo: 8000, sup: .95, eco: 1.25, vol: .92, mec: .05 }, palanca: { T: 1.9, gas: .1, hz: 48, bajo: .16, brillo: 4200, sup: .35, eco: 1.65, vol: 1 },
  express: { T: 1.7, gas: .105, hz: 50, bajo: .16, brillo: 5600, sup: .7, eco: 2, vol: 1.05 }, magnum: { T: 1.3, gas: .1, hz: 54, bajo: .15, brillo: 9000, sup: 1.25, eco: 2.15, vol: 1.08 },
  escopeta: { T: 2.4, gas: .12, hz: 44, bajo: .18, brillo: 3600, sup: .15, eco: 1.75, vol: 1.02 }, superpuesta: { T: 2, gas: .095, hz: 52, bajo: .14, brillo: 4200, sup: .1, eco: .85, vol: .95 },
  carabina: { T: .4, gas: .022, hz: 150, bajo: .03, brillo: 6500, sup: .35, eco: .3, vol: .5 }
};
const ruido = () => Math.random() * 2 - 1, friedl = (t, T) => t < 0 ? 0 : (1 - t / T) * Math.exp(-t / T);
const nivela = (cs, g) => { let m = 0; for (const c of cs) for (const v of c) m = Math.max(m, Math.abs(v)); for (const c of cs) for (let i = 0; i < c.length; i++) c[i] *= g / m; };
const cierra = (c, sr) => { const n = sr * .05 | 0; for (let i = 0; i < n; i++) c[c.length - 1 - i] *= i / n; };
export const DISPAROS = [...Object.keys(P), 'arco', 'ballesta'];
export function sintetiza(id, sr) {
  const TAU = Math.PI * 2, lp = f => 1 - Math.exp(-TAU * Math.min(f, sr * .45) / sr);
  if (!P[id]) { // cuerda: golpe de las palas, zumbido que se apaga y silbido de la flecha
    const b = id === 'ballesta', n = sr * .5 | 0, o = new Float32Array(n), f0 = b ? 138 : 96; let a = 0, s = 0, s2 = 0;
    for (let i = 0; i < n; i++) { const t = i / sr, r = ruido(); a += (r - a) * lp(b ? 3800 : 2400); s += (r - s) * lp(2600); s2 += (s - s2) * lp(700); let z = 0; for (let h = 1; h < 7; h++) z += Math.sin(TAU * f0 * h * (1 + .05 * Math.exp(-t / .03)) * t) / h * Math.exp(-t * h / .09); o[i] = a * Math.exp(-t / (b ? .011 : .008)) * 2.2 + Math.sin(TAU * (b ? 105 : 78) * t) * Math.exp(-t / .035) * (b ? 1.1 : .7) + z * .3 + (s - s2) * .4 * Math.exp(-(((t - .07) / .06) ** 2)); if (b) { const q = t - .012; if (q > 0) o[i] += Math.sin(TAU * 1150 * q) * Math.exp(-q / .008) * .35; } }
    cierra(o, sr); nivela([o], b ? .62 : .45); return { seco: o, eco: null };
  }
  const p = P[id], n = sr * .75 | 0, o = new Float32Array(n), T = p.T / 1000; const kh = lp(2500), ks = lp(15000); let a = 0, b = 0, h = 0, s = 0, ph = 0, k, eg, eb, dp;
  for (let i = 0; i < n; i++) {
    const t = i / sr, r = ruido(); if (i < 400 || !(i & 31)) { k = lp(320 + p.brillo * Math.exp(-t / (p.gas * .5))); eg = (Math.exp(-t / p.gas) + .14 * Math.exp(-t / (p.gas * 3.2))) * (1 - Math.exp(-t / .0008)); eb = Math.exp(-t / p.bajo) * (1 - Math.exp(-t / .004)); dp = TAU * p.hz * (1 + 1.8 * Math.exp(-t / .03)) / sr; } a += (r - a) * k; b += (a - b) * k; h += (r - h) * kh; ph += dp;
    let v = t < .05 ? friedl(t, T) * 2.6 + friedl(t - .0036, T * 1.7) * .9 : 0; // onda y su rebote en el suelo
    if (t < .04) v += p.sup * (r - h) * Math.exp(-t / .0035) * 1.5; // chasquido
    v += b * 4 * eg; // gases
    v += Math.sin(ph) * .62 * eb; // golpe grave
    v = Math.tanh(v * 1.5); s += (v - s) * ks; o[i] = s;
    if (p.mec) for (const [d, f] of [[p.mec, 2300], [p.mec + .055, 3100]]) if (t > d) o[i] += (Math.sin(TAU * f * (t - d)) * .5 + r * .5) * Math.exp(-(t - d) / .006) * .07;
  }
  cierra(o, sr); nivela([o], p.vol);
  // Eco: rebotes sueltos en laderas y arboles, y un retumbar que se va oscureciendo
  const L = Math.max(1, p.eco), m = sr * (1.1 + 1.7 * Math.min(1, p.eco) + (L - 1) * 1.9) | 0, e = [new Float32Array(m), new Float32Array(m)], R = [[.055, .5, .02], [.13, .42, .035], [.24, .36, .05], [.41, .5, .08], [.66, .34, .11], [1.02, .24 * L, .15], ...(L > 1.2 ? [[1.5, .2 * L, .2], [2.15, .13 * L, .26]] : [])].map(([d, g, w]) => [d * (.85 + Math.random() * .3), g, w, Math.random()]);
  for (let c = 0; c < 2; c++) { let x = 0, y = 0, k, g; for (let i = 0; i < m; i++) { const t = i / sr; if (!(i & 31)) { k = lp(170 + 2100 * (.5 + p.brillo / 15000) * Math.exp(-t / (.38 * L))); g = .5 * (1 - Math.exp(-t / .03)) * Math.exp(-t / (.5 * L)) * (1 + .3 * Math.sin(t * 17 + c)); for (const [d, q, w, l] of R) { const u = t - d - c * (l - .5) * .02; if (u > 0) g += q * (c ? l + .4 : 1.4 - l) * (1 - Math.exp(-u / .004)) * Math.exp(-u / w); } } x += (ruido() - x) * k; y += (x - y) * k; e[c][i] = y * g * (1 + t * 1.5); } cierra(e[c], sr); }
  nivela(e, .42 * p.eco); return { seco: o, eco: e };
}
