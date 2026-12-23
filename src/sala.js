import { V, px, py } from './vista.js';
import * as THREE from 'three';
import { Builder, clamp, damp, mix, noise, rng } from './util.js';
import { CHARS, SPECIES, MAPS, MEDALS, ZONES, TROFEOS, WEAPONS } from './data.js';
import { makeAnimal, COAT, HARE, BIRD } from './models.js';
import { Store } from './store.js';
/* Sala de trofeos en 3D. Se pinta en el mismo lienzo del juego. Cada cazador tiene su pared, con lo guardado en su dispositivo */
const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), geo = {}, PASO = 1.7, $ = s => document.querySelector(s);
const mesh = (g, m = mat) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
const HUESO = 0xe9dfc8;

/* Recorta del animal del juego los triangulos que mueven ciertos huesos (cabeza y cuello, o solo la cuerna) */
function parte(sp, f, want) {
  const r = makeAnimal(sp, f), g = r.mesh.geometry, ns = r.mesh.skeleton.bones.map(b => b.name), P = g.attributes, ok = i => { let s = 0; for (let j = 0; j < 4; j++) if (want.includes(ns[P.skinIndex.array[i * 4 + j]])) s += P.skinWeight.array[i * 4 + j]; return s >= .49; };
  const map = new Map(), I = [], p = [], n = [], c = [], add = i => { if (!map.has(i)) { map.set(i, p.length / 3); for (const [a, k] of [[p, 'position'], [n, 'normal'], [c, 'color']]) a.push(...P[k].array.slice(i * 3, i * 3 + 3)); } I.push(map.get(i)); };
  for (let t = 0; t < g.index.count; t += 3) { const q = [0, 1, 2].map(j => g.index.array[t + j]); if (q.every(ok)) q.forEach(add); }
  const o = new THREE.BufferGeometry(); for (const [k, a] of [['position', p], ['normal', n], ['color', c]]) o.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); o.setIndex(I); return o;
}
const cache = (k, f) => geo[k] ||= f();
const cap = sp => sp === 'muflon' || sp === 'cabra', piv = sp => [0, cap(sp) ? 1.21 : 1.31, .67];
function cuerna(t) { // la cuerna crece con la medalla, como en el monte
  const m = mesh(cache('h' + t.sp, () => parte(t.sp, false, ['horn']))), s = (.72 + t.med * .12) * (t.sp === 'gamo' ? .82 : 1), p = piv(t.sp), g = new THREE.Group(); m.position.set(-p[0], -p[1], -p[2]); g.add(m); g.scale.setScalar(s); g.position.set(...p); return g;
}
function escudo(w, h) { return cache('e' + w + h, () => { const s = new THREE.Shape(); s.moveTo(-w, h * .8); s.quadraticCurveTo(-w * .5, h * .86, 0, h); s.quadraticCurveTo(w * .5, h * .86, w, h * .8); s.quadraticCurveTo(w * 1.08, -h * .35, 0, -h); s.quadraticCurveTo(-w * 1.08, -h * .35, -w, h * .8); return new Builder().geo(new THREE.ExtrudeGeometry(s, { depth: .04, bevelEnabled: true, bevelSize: .025, bevelThickness: .02, bevelSegments: 2, curveSegments: 14 }), { col: (x, y) => mix(0x6e4128, 0x432414, noise(x * 26, y * 3)) }).build(); }); }

function cornamenta(t) {
  const g = new THREE.Group(), q = new THREE.Group(); q.add(mesh(cache('c' + t.sp, () => parte(t.sp, false, ['neck', 'head'])))); q.add(cuerna(t)); q.position.set(0, -.92, -.38); g.add(q); const e = mesh(escudo(.27, .42)); e.position.z = -.03; g.add(e); g.userData.y = 1.2; return g;
}
/* Craneo limpio: nuca, orbitas, hocico y dientes con las medidas de cada especie */
const CR = { q: [.064, 1.365, .795, 1.0, 1.25], cap: [.064, 1.265, .795, 1.0, 1.15], jabali: [.098, .545, .86, 1.15, .39], zorro: [.07, .965, .7, .89, .895], hare: [.085, .625, .5, .64, .55], bird: [.05, .79, .385, .5, .765] };
function craneo(t) {
  const sp = t.sp, d = CR[sp] || CR[HARE[sp] ? 'hare' : BIRD[sp] ? 'bird' : cap(sp) ? 'cap' : 'q'], [ex, ey, ez, tz, ty] = d, s = ex / .064, ave = !!BIRD[sp];
  const G = cache('s' + sp + !!t.f, () => {
    const B = new Builder(), L = tz - ez, r = (z, y, rx, ry, c = HUESO) => ({ p: [0, y, z], rx, ry, c, c2: 0xcdbf9f }), col = (x, y, z, c) => mix(c, 0x8a7550, .3 * noise(x * 60 + 9, z * 45 + y * 30));
    B.loft([r(ez - .15 * s, ey - .02 * s, .012 * s, .015 * s), r(ez - .13 * s, ey - .015 * s, .05 * s, .05 * s), r(ez - .06 * s, ey - .005 * s, .068 * s, .066 * s), r(ez, ey - .012 * s, .058 * s, .062 * s), r(ez + L * .3, ey + (ty - ey) * .35, .042 * s, .046 * s), r(ez + L * .7, ey + (ty - ey) * .75, (ave ? .014 : .03) * s, (ave ? .016 : .03) * s), r(tz, ty, (ave ? .003 : .02) * s, (ave ? .004 : .015) * s)], { seg: 14, sub: 3, col });
    for (const q of [-1, 1]) {
      B.torus(.024 * s, .008 * s, .055 * s * q, ey, ez, HUESO, { bone: 0, ry: Math.PI / 2 - .35 * q, seg: 14 }); B.ball(.014 * s, .022 * s, .022 * s, .052 * s * q, ey, ez, 0x120d09); if (ave) continue;
      B.tube([[.055 * s * q, ey - .05 * s, ez - .05 * s], [.04 * s * q, ey + (ty - ey) * .4 - .062 * s, ez + L * .35], [.016 * s * q, ty - .03 * s, ez + L * .88]], .015 * s, .008 * s, HUESO); // mandibula
      B.ball(.007 * s, .008 * s, .02 * s, .012 * s * q, ty + .008 * s, tz - .012 * s, 0x2a1d14); for (let i = 0; i < 6; i++) { const k = .25 + i * .075; B.box(.009 * s, .017 * s, .013 * s, .033 * s * (1 - k * .45) * q, ey + (ty - ey) * k - .04 * s, ez + L * k, 0xf7f1df); }
      if (sp === 'jabali' && !t.f) B.tube([[.055 * q, .37, 1.06], [.1 * q, .39, 1.09], [.11 * q, .47, 1.05]], .017, .004, 0xfff6e0); if (sp === 'zorro') B.cyl(.001, .007, .05, .016 * q, ty - .035, tz - .03, 0xfff6e0, { rx: Math.PI, seg: 6 }); if (HARE[sp]) B.box(.012, .045, .01, .008 * q, ty - .035, tz - .005, 0xfff6e0);
    } return B.build();
  });
  const g = new THREE.Group(), q = new THREE.Group(), i = new THREE.Group(); i.add(mesh(G)); if (!t.f && TROFEOS[t.tro] && ['ciervo', 'corzo', 'gamo', 'muflon', 'cabra'].includes(sp)) i.add(cuerna(t)); i.position.set(0, -ey, -ez + .1 * s); q.add(i); q.rotation.x = .85; q.position.z = .1 + .07 * s; if (s < 1.05 && (HARE[sp] || ave)) q.scale.setScalar(1.6); g.add(q); const e = mesh(escudo(.17, .28)); e.position.set(0, -.06, -.03); g.add(e); g.userData.y = 1.5; return g;
}
/* Piel tendida en la pared; las aves se montan enteras sobre una rama */
function piel(t) {
  const sp = t.sp, g = new THREE.Group(); if (BIRD[sp]) { const r = makeAnimal(sp, t.f); r.mesh.position.set(0, -.32, .32); r.mesh.rotation.y = .9; r.mesh.castShadow = true; g.add(r.mesh); g.add(mesh(cache('rama', () => new Builder().tube([[-.45, -.36, .3], [-.1, -.33, .34], [.25, -.36, .3], [.5, -.28, .22]], .035, .02, 0x5b4028).tube([[0, -.35, .33], [.02, -.42, .15], [0, -.45, 0]], .03, .035, 0x5b4028).build()))); g.scale.setScalar(1.15); g.userData.y = 1.75; return g; }
  const k = COAT[sp] || HARE[sp], neck = k.neck || k.top, w = sp === 'jabali' ? 1.15 : HARE[sp] ? .9 : 1;
  g.add(mesh(cache('p' + sp, () => {
    const s = new THREE.Shape(), R = [[0, .84], [.07, .8], [.1, .66], [.15, .52], [.27, .5], [.45, .6], [.5, .52], [.36, .33], [.29, .15], [.31, -.08], [.33, -.26], [.47, -.46], [.45, -.56], [.35, -.53], [.21, -.42], [.1, -.47], [.035, -.52], [.02, -.72]]; s.moveTo(0, .84); s.splineThru([...R.slice(1), [0, -.76], ...R.slice(1).reverse().map(([x, y]) => [-x, y]), [0, .84]].map(([x, y]) => new THREE.Vector2(x * w, y)));
    const S = new THREE.ShapeGeometry(s, 10), pts = s.getPoints(16), N = 46, P = [], I = [], C = [], id = {}, dentro = (x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if (a.y > y !== b.y > y && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) c = !c; } return c; }, borde = (x, y) => { let d = 9; for (const a of pts) d = Math.min(d, Math.hypot(a.x - x, a.y - y)); return d; }; S.dispose();
    const X = i => (i / N - .5) * 1.25 * w, Y = j => (j / (N * 1.4 | 0)) * 1.64 - .78, v = (i, j) => { const key = i + '_' + j; if (key in id) return id[key]; let x = X(i), y = Y(j); if (!dentro(x, y)) { let d = 9, m; for (const a of pts) { const q = Math.hypot(a.x - x, a.y - y); if (q < d) { d = q; m = a; } } x = m.x; y = m.y; } const b = borde(x, y); P.push(x, y, .025 + Math.min(.05, b * .28) + noise(x * 5 + 3, y * 5) * .035); const pt = clamp(1 - b / .055, 0, 1); let c = mix(k.top, 0x000000, .3 * noise(x * 38 + 7, y * 16)); if (y > .5) c = mix(c, neck, .7); if (y < -.42 && k.rump && Math.abs(x) < .16) c = mix(c, k.rump, .8); if (k.saddle && Math.abs(x) > .06 && y > -.12 && y < .2) c = mix(c, k.saddle, .65); if (Math.abs(x) < .025) c = mix(c, 0x120c08, .4); C.push(...mix(c, k.belly, pt * .85)); return id[key] = P.length / 3 - 1; };
    for (let j = 0; j < (N * 1.4 | 0); j++) for (let i = 0; i < N; i++) if (dentro((X(i) + X(i + 1)) / 2, (Y(j) + Y(j + 1)) / 2)) { const a = v(i, j), b = v(i + 1, j), c = v(i + 1, j + 1), d = v(i, j + 1); I.push(a, b, c, a, c, d); }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); o.setIndex(I); o.computeVertexNormals(); if (!k.spots) return o;
    const B = new Builder(), q = rng(5), dk = k.spots !== true; B.geo(o.toNonIndexed(), {}); const col = o.toNonIndexed().attributes.color.array; for (let i = 0; i < col.length; i++) B.c[i] = col[i]; for (let i = 0; i < 70; i++) { const x = (q() - .5) * .5, y = q() * .85 - .4; B.ball(.014, .02, .006, x, y, .085, dk ? k.spots : 0xf5ecd8, { ws: 7, hs: 4 }); } return B.build();
  }))); g.scale.setScalar(clamp(SPECIES[sp].scale, .75, 1.1)); g.userData.y = 1.72; return g;
}
/* Cabeza entera en oro, con su cuerna si la tiene. Las pequeñas se agrandan para que luzcan igual en la pared */
const oro = new THREE.MeshPhongMaterial({ color: 0xd99a1c, specular: 0xffe9a0, shininess: 55, emissive: 0x3d2600, side: THREE.DoubleSide });
function dorada(t) {
  const f = !!t.f, g = new THREE.Group(), q = new THREE.Group(), k = t.sp + f, b = cache('ob' + k, () => new THREE.Box3().setFromBufferAttribute(parte(t.sp, f, ['neck', 'head']).attributes.position)), c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()), s = .78 / Math.max(z.y, z.z);
  const m = mesh(cache('o' + k, () => parte(t.sp, f, ['neck', 'head', 'horn'])), oro); m.position.set(-c.x, -c.y, -b.min.z); q.add(m); q.scale.setScalar(s); g.add(q); const e = mesh(escudo(.27, .42)); e.position.z = -.03; g.add(e); g.userData.y = alta(t) ? 1.2 : 1.6; return g;
}
const alta = t => !t.f && ['ciervo', 'gamo', 'cabra'].includes(t.sp);
const HACE = [null, piel, craneo, cornamenta, dorada];

export const Sala = {
  open(ch) { this.on = true; this.ch = ch; if (!this.scene) this.build(); this.poner(ch); document.body.classList.add('sala'); },
  close() { this.on = false; document.body.classList.remove('sala'); },
  build() {
    const s = this.scene = new THREE.Scene(); s.background = new THREE.Color(0x17100a); this.cam = new THREE.PerspectiveCamera(40, 2, .05, 60); s.add(new THREE.HemisphereLight(0xfff4e4, 0xa08468, 2.3)); const L = this.luz = new THREE.DirectionalLight(0xffe9c8, 2.7); L.castShadow = true; L.shadow.mapSize.set(1024, 1024); Object.assign(L.shadow.camera, { left: -5, right: 5, top: 4, bottom: -4, near: .5, far: 16 }); L.shadow.bias = -.0015; L.shadow.normalBias = .02; s.add(L, L.target); this.pared = new THREE.Group(); this.cosas = new THREE.Group(); s.add(this.pared, this.cosas);
    const e = $('#salaV'); let d = null; e.addEventListener('pointerdown', v => { d = { id: v.pointerId, x: px(v), y: py(v), m: 0 }; this.vx = 0; try { e.setPointerCapture(v.pointerId); } catch { } }); // arrastrar recorre la pared o gira el trofeo elegido
    e.addEventListener('pointermove', v => { if (!d || d.id !== v.pointerId) return; const dx = px(v) - d.x, dy = py(v) - d.y; d.m += Math.abs(dx) + Math.abs(dy); d.x = px(v); d.y = py(v); if (d.m < 7) return; if (this.sel >= 0) { this.ry = clamp(this.ry + dx * .01, -1.45, 1.45); this.rx = clamp(this.rx + dy * .008, -.6, .6); } else { const k = this.ancho() / V.w; this.x -= dx * k; this.vx = -dx * k * 40; } });
    e.addEventListener('pointerup', v => { if (!d || d.id !== v.pointerId) return; if (d.m < 7) { const w = this.cam.position.x + (px(v) / V.w - .5) * this.ancho(), i = Math.round(w / PASO); this.elige(i === this.sel || !this.T[i] ? -1 : i); } d = null; }); e.addEventListener('pointercancel', () => d = null); $('#salaP').onclick = () => this.mueve(-1); $('#salaN').onclick = () => this.mueve(1);
    addEventListener('keydown', v => { if (!this.on || $('#trofeos').classList.contains('show')) return; if (v.code === 'ArrowLeft') this.mueve(-1); if (v.code === 'ArrowRight') this.mueve(1); });
  },
  ancho() { return 2 * Math.tan(this.cam.fov * Math.PI / 360) * this.cam.position.z * this.cam.aspect; },
  poner(ch) {
    this.ch = ch; this.T = Store.tr.filter(t => t.by === ch && t.tro).sort((a, b) => b.tro - a.tro || b.pts - a.pts); this.x = this.T.length > 1 ? PASO * Math.min(1, (this.T.length - 1) / 2) : 0; this.vx = 0; this.sel = -1; this.rx = this.ry = 0; this.cosas.clear();
    this.O = this.T.map((t, i) => { const g = HACE[t.tro](t), h = new THREE.Group(); h.add(g); h.position.set(i * PASO, g.userData.y, .04); this.cosas.add(h); return h; });
    for (const m of this.pared.children) m.geometry.dispose(); this.pared.clear(); const B = new Builder(), q = rng(12), x0 = -9, x1 = Math.max(1, this.T.length) * PASO + 8; for (let x = x0; x < x1; x += .34) { const c = mix(0x7a6350, 0x584536, q()); B.box(.33, 4.6, .06, x, 2.3, -.05 - q() * .012, c, {}); } B.box(x1 - x0, .16, .1, (x0 + x1) / 2, .12, 0, 0x3a2212); B.box(x1 - x0, .24, .22, (x0 + x1) / 2, 3.5, .05, 0x3a2212); for (let z = .2; z < 6; z += .42) B.box(x1 - x0, .06, .41, (x0 + x1) / 2, -.03, z, mix(0x6b4426, 0x472a16, q()));
    for (let i = 0; i < Math.max(1, this.T.length); i++) if (this.T[i]) { B.box(.44, .1, .02, i * PASO, .5, .01, 0xc79a45); B.box(.38, .012, .022, i * PASO, .515, .012, 0x5c4214); B.box(.26, .01, .022, i * PASO, .488, .012, 0x5c4214); } this.pared.add(mesh(B.build())); this.panel();
  },
  elige(i) { if (this.O[this.sel]) this.O[this.sel].userData.vuelve = 1; this.sel = i; this.rx = 0; this.ry = 0; this.vx = 0; if (i >= 0) { this.x = i * PASO; this.ry = .45; } this.panel(); },
  mueve(d) { const n = this.T.length; if (!n) return; this.elige(this.sel < 0 ? clamp(Math.round(this.x / PASO), 0, n - 1) : (this.sel + d + n) % n); },
  panel() {
    const n = [4, 3, 2, 1].map(i => [i, this.T.filter(t => t.tro === i).length]).filter(q => q[1]).map(([i, c]) => `${c} ${c === 1 ? TROFEOS[i].name.toLowerCase() : TROFEOS[i].plural}`).join(' · '); $('#salaR').textContent = n; const t = this.T[this.sel], s = t && SPECIES[t.sp]; $('#salaP').hidden = $('#salaN').hidden = !this.T.length;
    $('#salaI').innerHTML = t ? `<b>${TROFEOS[t.tro].name} de ${(t.f ? s.female : s.name).toLowerCase()}</b><span>${t.f || s.small ? '' : MEDALS[t.med][0] + ' · '}${String(t.kg).replace('.', ',')} kg · tiro a ${t.d} m${WEAPONS[t.w] ? ` con ${WEAPONS[t.w].name}` : ''} · ${ZONES[t.z][0].toLowerCase()}</span><span>${MAPS[t.map]?.name || ''} · ${new Date(t.ts).toLocaleDateString('es-ES')} · ${(t.pts + TROFEOS[t.tro].pts).toLocaleString('es-ES')} puntos</span>` : this.T.length ? '<span>Arrastra para recorrer la pared. Toca un trofeo para verlo de cerca y girarlo.</span>' : `<b>La pared de ${CHARS[this.ch].name} está vacía</b><span>Un tiro a la cabeza da trofeo seguro.</span>`;
  },
  frame(dt, asp) { // null = pintar el juego
    if (!this.on) return null; if (!$('#sala').classList.contains('show')) { this.close(); return null; } const c = this.cam, z = this.sel >= 0; if (!z) { this.x += (this.vx || 0) * dt; this.vx = damp(this.vx || 0, 0, 4, dt); } this.x = clamp(this.x, 0, Math.max(0, (this.T.length - 1) * PASO)); const h = this.O[this.sel], t = this.T[this.sel], al = t && alta(t), [dy, dz] = !t ? [0, 5.1] : t.tro >= 3 ? al ? [.42, 4.3] : [.1, 3.2] : t.tro === 2 ? al ? [.12, 3.8] : [-.1, 2.6] : [0, 3.9], y = z ? h.position.y + dy : 1.72;
    if (c.aspect !== asp) { c.aspect = asp; c.updateProjectionMatrix(); } c.position.set(damp(c.position.x, this.x, 9, dt), damp(c.position.y || y, y, 7, dt), damp(c.position.z || 5.1, dz, 7, dt)); c.lookAt(c.position.x, c.position.y - .02, 0); this.luz.position.set(c.position.x - 2.6, 5, 5.5); this.luz.target.position.set(c.position.x, 1.4, 0);
    this.O.forEach((o, i) => { const s = i === this.sel; o.visible = Math.abs(o.position.x - c.position.x) < this.ancho() / 2 + 1.2; o.rotation.y = damp(o.rotation.y, s ? this.ry : 0, 10, dt); o.rotation.x = damp(o.rotation.x, s ? this.rx : 0, 10, dt); o.position.z = damp(o.position.z, s ? .45 : .04, 8, dt); }); return this;
  }
};
