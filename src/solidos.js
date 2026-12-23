import * as THREE from 'three';
/* Lo que para una bala: casas, torretas, puentes, arboles y rocas, con su forma exacta (por un hueco si se puede tirar).
   Matas y hierba no cuentan. Triangulos repartidos en celdas de 8 m para que cada tiro mire solo lo que tiene en su camino */
const CS = 8, key = (i, j) => i * 1000 + j, cel = v => Math.floor(v / CS);
const a = new THREE.Vector3(), b = new THREE.Vector3(), la = new THREE.Vector3(), lb = new THREE.Vector3();
export class Solidos {
  constructor(town, veg, atlas) {
    this.t = new Map(); this.v = new Map(); this.n = 0; this.inst = []; const g = town.geometry, P = g.attributes.position.array, I = g.index.array; this.P = P; this.I = I; this.st = new Uint32Array(I.length / 3); const add = (M, x0, x1, z0, z1, q) => { for (let i = cel(x0); i <= cel(x1); i++) for (let j = cel(z0); j <= cel(z1); j++) { const k = key(i, j); let l = M.get(k); if (!l) M.set(k, l = []); l.push(q); } };
    for (let k = 0; k < I.length; k += 3) { const p = I[k] * 3, q = I[k + 1] * 3, r = I[k + 2] * 3; add(this.t, Math.min(P[p], P[q], P[r]), Math.max(P[p], P[q], P[r]), Math.min(P[p + 2], P[q + 2], P[r + 2]), Math.max(P[p + 2], P[q + 2], P[r + 2]), k); }
    const c = atlas.image, x = c.getContext('2d'); this.W = c.width; this.H = c.height; this.px = x.getImageData(0, 0, c.width, c.height).data; this.fy = atlas.flipY;
    for (const im of veg) { if (im.userData.shrub) continue; const G = im.geometry; if (!G.boundingBox) G.computeBoundingBox(); const B = G.boundingBox, R = Math.max(Math.hypot(B.min.x, B.min.z), Math.hypot(B.max.x, B.max.z), Math.hypot(B.min.x, B.max.z), Math.hypot(B.max.x, B.min.z)); for (let i = 0; i < im.count; i++) { const m = new THREE.Matrix4(); im.getMatrixAt(i, m); const e = m.elements, s = Math.hypot(e[0], e[1], e[2]), r = R * s, o = { G, B, inv: m.clone().invert(), x: e[12], z: e[14], r, st: 0 }; this.inst.push(o); add(this.v, o.x - r, o.x + r, o.z - r, o.z + r, o); } }
  }
  /* Primer choque del segmento p-q con un triangulo: fraccion 0..1 o -1 */
  tri(P, i, j, k, o, dx, dy, dz) {
    const ax = P[i], ay = P[i + 1], az = P[i + 2], e1x = P[j] - ax, e1y = P[j + 1] - ay, e1z = P[j + 2] - az, e2x = P[k] - ax, e2y = P[k + 1] - ay, e2z = P[k + 2] - az, hx = dy * e2z - dz * e2y, hy = dz * e2x - dx * e2z, hz = dx * e2y - dy * e2x, det = e1x * hx + e1y * hy + e1z * hz; if (Math.abs(det) < 1e-12) return -1;
    const f = 1 / det, sx = o.x - ax, sy = o.y - ay, sz = o.z - az, u = f * (sx * hx + sy * hy + sz * hz); if (u < 0 || u > 1) return -1; const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = f * (dx * qx + dy * qy + dz * qz); if (v < 0 || u + v > 1) return -1; this.u = u; this.w = v; return f * (e2x * qx + e2y * qy + e2z * qz);
  }
  hoja(G, i, j, k) { const U = G.attributes.uv.array, u = this.u, w = this.w, t = 1 - u - w, x = U[i * 2] * t + U[j * 2] * u + U[k * 2] * w, y = U[i * 2 + 1] * t + U[j * 2 + 1] * u + U[k * 2 + 1] * w, cx = Math.min(this.W - 1, Math.max(0, x * this.W | 0)), cy = Math.min(this.H - 1, Math.max(0, (this.fy ? 1 - y : y) * this.H | 0)); return this.px[(cy * this.W + cx) * 4 + 3] > 107; }
  seg(p, q) {
    const dx = q.x - p.x, dy = q.y - p.y, dz = q.z - p.z; let best = 2; const n = this.id;
    const celda = k => {
      const T = this.t.get(k); if (T) for (const i of T) { const s = i / 3; if (this.st[s] === n) continue; this.st[s] = n; const t = this.tri(this.P, this.I[i] * 3, this.I[i + 1] * 3, this.I[i + 2] * 3, p, dx, dy, dz); if (t >= 0 && t <= 1 && t < best) best = t; }
      const V = this.v.get(k); if (V) for (const o of V) {
        if (o.st === n) continue; o.st = n; const l2 = dx * dx + dz * dz || 1e-9, h = Math.min(1, Math.max(0, ((o.x - p.x) * dx + (o.z - p.z) * dz) / l2)); if ((p.x + dx * h - o.x) ** 2 + (p.z + dz * h - o.z) ** 2 > o.r * o.r) continue;
        la.copy(p).applyMatrix4(o.inv); lb.copy(q).applyMatrix4(o.inv); const B = o.B; if (Math.max(la.y, lb.y) < B.min.y || Math.min(la.y, lb.y) > B.max.y) continue; const P = o.G.attributes.position.array, I = o.G.index.array, ex = lb.x - la.x, ey = lb.y - la.y, ez = lb.z - la.z;
        for (let i = 0; i < I.length; i += 3) { const t = this.tri(P, I[i] * 3, I[i + 1] * 3, I[i + 2] * 3, la, ex, ey, ez); if (t >= 0 && t <= 1 && t < best && this.hoja(o.G, I[i], I[i + 1], I[i + 2])) best = t; }
      }
    };
    let i = cel(p.x), j = cel(p.z); const ie = cel(q.x), je = cel(q.z), si = dx > 0 ? 1 : -1, sj = dz > 0 ? 1 : -1, tdx = dx ? CS / Math.abs(dx) : 1e9, tdz = dz ? CS / Math.abs(dz) : 1e9; let tx = dx ? ((i + (si > 0)) * CS - p.x) / dx : 1e9, tz = dz ? ((j + (sj > 0)) * CS - p.z) / dz : 1e9;
    for (let g = 0; g < 200; g++) { celda(key(i, j)); if (i === ie && j === je || Math.min(tx, tz) > Math.min(1, best)) break; if (tx < tz) { i += si; tx += tdx; } else { j += sj; tz += tdz; } } return best <= 1 ? best : -1;
  }
  /* Recorre pt(s, vector) de s0 a s1 metros; devuelve los metros hasta el primer objeto, o 0 si esta despejado. paso: tramos para las flechas */
  busca(pt, s0, s1, paso = 1e9) { for (let s = s0; s < s1 - 1e-6;) { const e = Math.min(s1, s + paso); this.id = ++this.n; pt(s, a); pt(e, b); const t = this.seg(a, b); if (t >= 0) return s + (e - s) * t; s = e; } return 0; }
  entre(p, q, s0 = 0, arco = 0) { const d = p.distanceTo(q); return this.busca((s, o) => { const t = s / d; o.lerpVectors(p, q, t); o.y += 4 * arco * t * (1 - t); }, s0, d, arco ? 5 : 1e9); }
}
