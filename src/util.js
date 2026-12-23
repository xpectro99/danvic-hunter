import * as THREE from 'three';
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const TAU = Math.PI * 2;
export const wrapA = a => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
export const dampA = (a, b, k, dt) => a + wrapA(b - a) * (1 - Math.exp(-k * dt));
export const hyp = (x, z) => Math.sqrt(x * x + z * z);
export function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export const pick = a => a[Math.random() * a.length | 0];
function h2(x, y) { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
export function noise(x, y) { const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(h2(xi, yi), h2(xi + 1, yi), a), lerp(h2(xi, yi + 1), h2(xi + 1, yi + 1), a), b); }
export function fbm(x, y, o = 4) { let s = 0, a = .5, n = 0; for (let i = 0; i < o; i++) { s += a * noise(x, y); n += a; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; a *= .5; } return s / n; }

const C = new THREE.Color();
export const rgb = c => { if (Array.isArray(c)) return c; C.set(c); return [C.r, C.g, C.b]; };
export const mix = (a, b, t) => { a = rgb(a); b = rgb(b); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; };

/* Constructor de mallas: une primitivas y formas "loft" (tubos organicos) en una sola geometria con colores y huesos */
export class Builder {
  constructor() { this.p = []; this.n = []; this.c = []; this.uv = []; this.si = []; this.sw = []; this.i = []; }
  geo(g, { m, color = 0xffffff, col, bone = 0, weights, uv } = {}) {
    if (m) g.applyMatrix4(m);
    const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, base = this.p.length / 3, c0 = rgb(color);
    for (let k = 0; k < P.count; k++) {
      const x = P.getX(k), y = P.getY(k), z = P.getZ(k);
      this.p.push(x, y, z); this.n.push(N.getX(k), N.getY(k), N.getZ(k));
      const c = col ? rgb(col(x, y, z, N.getX(k), N.getY(k), N.getZ(k), k)) : c0; this.c.push(c[0], c[1], c[2]);
      if (uv) { const q = uv(U ? U.getX(k) : 0, U ? U.getY(k) : 0, k); this.uv.push(q[0], q[1]); } else this.uv.push(.01, .99);
      const w = weights ? weights[k] : null;
      if (w) { const a = w.slice(0, 4); let s = 0; for (const q of a) s += q[1]; for (let j = 0; j < 4; j++) { this.si.push(a[j] ? a[j][0] : 0); this.sw.push(a[j] ? a[j][1] / s : 0); } }
      else { this.si.push(bone, 0, 0, 0); this.sw.push(1, 0, 0, 0); }
    }
    if (g.index) for (let k = 0; k < g.index.count; k++) this.i.push(base + g.index.getX(k)); else for (let k = 0; k < P.count; k++) this.i.push(base + k);
    return this;
  }
  box(w, h, d, x, y, z, color, o = {}) { return this.geo(new THREE.BoxGeometry(w, h, d), { m: M(x, y, z, o.rx, o.ry, o.rz), color, ...o }); }
  ball(rx, ry, rz, x, y, z, color, o = {}) { return this.geo(new THREE.SphereGeometry(1, o.ws || 12, o.hs || 8), { m: M(x, y, z, o.rx, o.ry, o.rz, rx, ry, rz), color, ...o }); }
  ico(r, x, y, z, color, o = {}) { return this.geo(new THREE.IcosahedronGeometry(r, o.d || 0), { m: M(x, y, z, o.rx, o.ry, o.rz, o.sx || 1, o.sy || 1, o.sz || 1), color, ...o }); }
  cyl(r1, r2, h, x, y, z, color, o = {}) { return this.geo(new THREE.CylinderGeometry(r1, r2, h, o.seg || 10, 1), { m: M(x, y, z, o.rx, o.ry, o.rz), color, ...o }); }
  torus(r, t, x, y, z, color, o = {}) { return this.geo(new THREE.TorusGeometry(r, t, 6, o.seg || 18, o.arc || TAU), { m: M(x, y, z, o.rx, o.ry, o.rz, o.sx || 1, o.sy || 1, 1), color, ...o }); }
  /* rings: {p:[x,y,z], rx, ry, c, c2, w:[[hueso,peso]]} */
  loft(rings, { seg = 10, sub = 1, bone = 0, col, color } = {}) {
    const R = [];
    if (sub > 1) for (let i = 0; i < rings.length - 1; i++) {
      const a = rings[Math.max(0, i - 1)], b = rings[i], c = rings[i + 1], d = rings[Math.min(rings.length - 1, i + 2)];
      for (let s = 0; s < sub; s++) {
        const t = s / sub, cr = (p, q, r, u) => .5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - u) * t * t + (3 * q - p - 3 * r + u) * t * t * t);
        const w = new Map(); for (const [k, v] of b.w || [[bone, 1]]) w.set(k, v * (1 - t)); for (const [k, v] of c.w || [[bone, 1]]) w.set(k, (w.get(k) || 0) + v * t);
        R.push({ p: [0, 1, 2].map(k => cr(a.p[k], b.p[k], c.p[k], d.p[k])), rx: Math.max(.001, cr(a.rx, b.rx, c.rx, d.rx)), ry: Math.max(.001, cr(a.ry, b.ry, c.ry, d.ry)), c: mix(b.c ?? color, c.c ?? color, t), c2: mix(b.c2 ?? b.c ?? color, c.c2 ?? c.c ?? color, t), w: [...w].filter(q => q[1] > .001) });
      }
    }
    if (sub > 1) R.push(rings[rings.length - 1]); else R.push(...rings);
    const P = [], I = [], W = [], K = [], T = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3();
    R.forEach((r, i) => {
      const a = R[Math.max(0, i - 1)].p, b = R[Math.min(R.length - 1, i + 1)].p; T.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
      X.set(1, 0, 0); if (Math.abs(T.x) > .85) X.set(0, 0, 1); X.addScaledVector(T, -X.dot(T)).normalize(); Y.crossVectors(T, X);
      const c1 = rgb(r.c ?? color ?? 0xffffff), c2 = rgb(r.c2 ?? c1);
      for (let s = 0; s < seg; s++) {
        const an = s / seg * TAU, ca = Math.cos(an) * r.rx, sa = Math.sin(an) * r.ry;
        const x = r.p[0] + X.x * ca + Y.x * sa, y = r.p[1] + X.y * ca + Y.y * sa, z = r.p[2] + X.z * ca + Y.z * sa; P.push(x, y, z);
        const up = (X.y * ca + Y.y * sa) / (Math.max(r.rx, r.ry)); let cc = mix(c1, c2, smooth(.25, -.65, up)); if (col) cc = col(x, y, z, cc, up); K.push(rgb(cc)); W.push(r.w || [[bone, 1]]);
      }
      if (i) for (let s = 0; s < seg; s++) { const q = (i - 1) * seg + s, w = (i - 1) * seg + (s + 1) % seg; I.push(q, w, q + seg, w, w + seg, q + seg); }
    });
    for (const e of [0, R.length - 1]) { const r = R[e], k = P.length / 3; P.push(...r.p); K.push(rgb(r.c ?? color)); W.push(r.w || [[bone, 1]]); for (let s = 0; s < seg; s++) { const q = e * seg + s, w = e * seg + (s + 1) % seg; e ? I.push(q, w, k) : I.push(w, q, k); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    return this.geo(g, { col: (x, y, z, a, b, c, k) => K[k], weights: W });
  }
  tube(pts, r0, r1, color, bone = 0, o = {}) { const n = pts.length - 1; return this.loft(pts.map((p, i) => { const r = lerp(r0, r1, i / n); return { p, rx: r * (o.flat || 1), ry: r, c: o.tip ? mix(color, o.tip, i / n) : color }; }), { seg: o.seg || 6, sub: o.sub || 2, bone }); }
  build(skin) {
    const g = new THREE.BufferGeometry(), f = (n, a, s) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, s));
    f('position', this.p, 3); f('normal', this.n, 3); f('color', this.c, 3); f('uv', this.uv, 2);
    if (skin) { g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); f('skinWeight', this.sw, 4); }
    g.setIndex(this.i); g.computeBoundingSphere(); return g;
  }
}
const _e = new THREE.Euler(), _q = new THREE.Quaternion();
export function M(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) { return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), _q.setFromEuler(_e.set(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx, sy, sz)); }
