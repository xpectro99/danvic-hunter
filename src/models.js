import * as THREE from 'three';
import { Builder, M, rng, lerp, clamp, noise, mix, TAU } from './util.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const skinMat = new THREE.MeshLambertMaterial({ vertexColors: true });

function rig(names, geo) { // names: {bone:[parent,x,y,z]} en coordenadas absolutas de reposo
  const bones = {}, list = [], abs = {};
  for (const k in names) { const [par, x, y, z] = names[k], b = new THREE.Bone(); b.name = k; abs[k] = [x, y, z]; if (par) { const a = abs[par]; b.position.set(x - a[0], y - a[1], z - a[2]); bones[par].add(b); } else b.position.set(x, y, z); b.userData.rest = b.position.clone(); bones[k] = b; list.push(b); }
  const mesh = new THREE.SkinnedMesh(geo, skinMat); mesh.add(list[0]); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(list)); mesh.castShadow = true;
  mesh.boundingSphere = new THREE.Sphere(V(0, 1, 0), 2.2); mesh.frustumCulled = true; mesh.computeBoundingSphere = () => { };
  return { mesh, b: bones };
}

/* ---------- ANIMALES ---------- */
export const COAT = {
  ciervo: { top: 0x7d5230, belly: 0xb08d66, neck: 0x5d3c25, leg: 0x6b4a30, nose: 0x1c1613, rump: 0xd9c39a },
  corzo: { top: 0x8d6243, belly: 0xc4a582, neck: 0x855b3e, leg: 0x74523a, nose: 0x15110f, rump: 0xf2ead8 },
  gamo: { top: 0x976846, belly: 0xdccdb2, neck: 0x85593b, leg: 0xc19a6b, nose: 0x1c1613, rump: 0xf4efe2, spots: true },
  muflon: { top: 0x5a3a26, belly: 0xe4dccb, neck: 0x3a261b, leg: 0xe0d7c6, nose: 0xcfc4b4, rump: 0xeee8dc, saddle: 0xc9bca5 },
  jabali: { top: 0x3a322c, belly: 0x5b4d42, neck: 0x2f2824, leg: 0x211c19, nose: 0x6a4d47, rump: 0x3a322c },
  cabra: { top: 0x9a7f5c, belly: 0xd9ccb2, neck: 0x7a6249, leg: 0x2e2621, nose: 0x4a3b30, rump: 0xcbb894 },
  zorro: { top: 0xc0632a, belly: 0xf1e6d6, neck: 0xb95d28, leg: 0x2b201b, nose: 0x120e0c, rump: 0xb95d28 },
  lince: { top: 0xb08a58, belly: 0xefe4cd, neck: 0xab8554, leg: 0xb8966a, nose: 0x8a5a50, rump: 0xab8554, spots: 0x2f241b },
  perro: { top: 0xb8793e, belly: 0xf4ecdd, neck: 0xb8793e, leg: 0xf0e6d4, nose: 0x15110f, rump: 0xb8793e, patch: 0xdbccb3, dog: 1, collar: 0xff6a13 },
  pancho: { top: 0x3b2418, belly: 0xe9e2d6, neck: 0x3b2418, leg: 0xe9e2d6, nose: 0x2a1a14, rump: 0x3b2418, patch: 0xe6dfd3, dog: 1, drop: 1, collar: 0x3f9a4a },
  toby: { top: 0x9a5f2c, belly: 0xf6f0e4, neck: 0xf6f0e4, leg: 0xf3ecdf, nose: 0x0f0d0c, rump: 0x7d4a22, dog: 1, long: 1, collar: 0x2f6fb5 }
};
function quad(sp, female) {
  const k = COAT[sp], B = new Builder(), boar = sp === 'jabali', can = sp === 'zorro' || sp === 'lince' || !!k.dog, cap = sp === 'muflon' || sp === 'cabra';
  const g = female ? .88 : 1, nk = female ? .8 : sp === 'ciervo' ? 1.25 : sp === 'gamo' ? 1.15 : cap ? 1.2 : 1;
  let R, head, neckB, legF, legB, eye, ear;
  const s = (z, y, rx, ry, w, c = k.top, c2 = k.belly) => ({ p: [0, y, z], rx, ry, w, c, c2 });
  const S = [['spine', 1]], C = [['chest', 1]], N = [['neck', 1]], NC = [['neck', .5], ['chest', .5]], NH = [['neck', .4], ['head', .6]], H = [['head', 1]];
  if (boar) {
    R = [s(-.62, .60, .03, .04, S, k.rump), s(-.57, .59, .13, .15, S, k.rump), s(-.4, .57, .2, .23, S), s(-.1, .58, .22, .26, [['spine', .7], ['chest', .3]]), s(.18, .63, .22, .3, C), s(.4, .64, .19, .29, C, k.neck), s(.56, .6, .165, .24, NC, k.neck), s(.7, .55, .14, .19, NH, k.neck), s(.86, .48, .105, .135, H), s(1.02, .41, .07, .085, H), s(1.13, .37, .055, .058, H, 0x4b3d38), s(1.17, .36, .058, .058, H, k.nose, k.nose)];
    head = [0, .57, .68]; neckB = [0, .62, .5]; legF = [.12, .56, .33, .085]; legB = [.12, .56, -.4, .1]; eye = [.098, .545, .86]; ear = [.1, .7, .72];
  } else if (can) {
    const l = sp === 'lince', sn = l ? .1 : k.long ? .25 : .2;
    R = [s(-.52, .66, .03, .04, S), s(-.47, .66, .1, .11, S), s(-.3, .65, .125, .14, S), s(0, .64, .125, .15, [['spine', .6], ['chest', .4]]), s(.25, .64, .13, .18, C), s(.38, .7, .105, .15, NC, k.neck), s(.48, .82, .085, .11, N, k.neck), s(.54, .92, .1, .1, NH), s(.62, .95, l ? .125 : .11, .11, H), s(.7, .92, .085, .08, H), s(.7 + sn * .6, .89, .045, .045, H), s(.7 + sn, .885, .025, .028, H, k.nose, k.nose)];
    if (k.long) { [[1, 1.35, 1.25], [2, 1.35, 1.3], [3, 1.4, 1.35], [4, 1.45, 1.35], [5, 1.6, 1.4], [6, 1.6, 1.35], [7, 1.12, 1.05]].forEach(([i, a, b]) => { R[i].rx *= a; R[i].ry *= b; }); R[4].c = 0x9a5f2c; R[7].c = R[8].c = R[9].c = R[10].c = 0x9a5f2c; R[7].c2 = R[8].c2 = R[9].c2 = R[10].c2 = 0xf6f0e4; }
    head = [0, .92, .55]; neckB = [0, .72, .38]; legF = [.085, .6, .28, .06]; legB = [.085, .62, -.34, .085]; eye = [.07, .965, .7]; ear = [.07, 1.03, .59];
  } else {
    const up = cap ? -.1 : 0;
    R = [s(-.56, .92, .02, .03, S, k.rump, k.rump), s(-.53, .9, .1 * g, .12, S, k.rump, k.rump), s(-.43, .87, .16 * g, .19, S), s(-.2, .84, .175 * g, .195, S), s(.05, .82, .18 * g, .215, [['spine', .5], ['chest', .5]]), s(.27, .83, .165 * g, .24, C), s(.41, .9, .125 * g, .2 * nk, NC, k.top, k.neck), s(.52, 1.03 + up * .5, .09 * nk, .145 * nk, N, k.neck, k.neck), s(.61, 1.18 + up, .075 * nk, .105 * nk, N, k.neck, k.neck), s(.67, 1.31 + up, .07, .082, NH), s(.75, 1.345 + up, .078, .085, H), s(.86, 1.305 + up, .055, .065, H), s(.97, 1.255 + up, .04, .044, H), s(1.02, 1.235 + up, .032, .032, H, k.nose, k.nose)];
    head = [0, 1.31 + up, .67]; neckB = [0, .95, .42]; legF = [.1 * g, .78, .3, .075]; legB = [.105 * g, .82, -.4, .115]; eye = [.064, 1.365 + up, .795]; ear = [.075, 1.41 + up, .69];
  }
  const col = (x, y, z, c, u) => {
    if (k.saddle && z > -.25 && z < .1 && y > .85 && u > .1) return mix(c, k.saddle, .7);
    if (k.patch && noise(z * 5 + (sp === 'pancho' ? 8 : 3), y * 4 + x * 5) > .55) return mix(k.patch, 0x000000, .12 * noise(x * 30, z * 30));
    const n = noise(x * 22 + 5, z * 22 + y * 14); return mix(c, 0x000000, .2 * n);
  };
  B.loft(R, { seg: 14, sub: 3, col });
  if (k.spots) { const dk = k.spots !== true, q = rng(7), z0 = -.45, z1 = dk ? .4 : .34; for (let i = 0; i < 84; i++) { const z = lerp(z0, z1, (i % 14 + q() * .5) / 14), an = lerp(-.25, 1.3, ((i / 14 | 0) % 3 + q() * .4) / 3), sd = i < 42 ? 1 : -1; let j = 0; while (j < R.length - 2 && R[j + 1].p[2] < z) j++; const a = R[j], b = R[j + 1], t = clamp((z - a.p[2]) / (b.p[2] - a.p[2]), 0, 1), rx = lerp(a.rx, b.rx, t), ry = lerp(a.ry, b.ry, t), y = lerp(a.p[1], b.p[1], t), s = .016 + q() * .007; B.ico(1, Math.cos(an) * rx * sd, y + Math.sin(an) * ry, z, dk ? k.spots : 0xf5ecd8, { sx: .009, sy: s, sz: s * 1.25, rz: an * sd, bone: z < .02 ? 'spine' : 'chest' }); } }
  const names = { spine: [null, 0, boar ? .58 : .82, -.05], chest: ['spine', 0, boar ? .6 : .82, .12], neck: ['chest', ...neckB], head: ['neck', ...head], horn: ['head', head[0], head[1], head[2]], tail: ['spine', 0, R[0].p[1], -.53] };
  for (const sd of [-1, 1]) for (const f of [1, 0]) {
    const L = f ? legF : legB, id = (f ? 'F' : 'B') + (sd > 0 ? 'l' : 'r'), t = L[3], x = L[0] * sd, y = L[1], z = L[2], kn = boar ? .27 : can ? .31 : .4, hz = f ? z + .01 : z - .06, tk = boar ? 1.15 : can ? 1 : cap ? 1.15 : 1;
    names['U' + id] = [f ? 'chest' : 'spine', x, y, z]; names['D' + id] = ['U' + id, x, kn, hz];
    const u = [['U' + id, 1]], m = [['U' + id, .5], ['D' + id, .5]], d = [['D' + id, 1]], lc = k.leg, ht = cap ? mix(k.leg, k.top, .5) : k.top;
    B.loft([{ p: [x * .9, y + .08, z], rx: t * .5, ry: t * .8, c: ht, w: u }, { p: [x, y - .06, z], rx: t * .82, ry: t * 1.35, c: ht, w: u }, { p: [x * 1.02, lerp(y, kn, .62), z + (f ? .005 : .015)], rx: t * .55, ry: t * .8, c: ht, w: u }, { p: [x, kn, hz], rx: .036 * tk, ry: .042 * tk, c: lc, w: m }, { p: [x, kn * .5, hz + (f ? 0 : .02)], rx: .024 * tk, ry: .027 * tk, c: lc, w: d }, { p: [x, .07, hz + .02], rx: .03 * tk, ry: .034 * tk, c: lc, w: d }, { p: [x, 0, hz + .04], rx: .035 * tk, ry: .048 * tk, c: can ? lc : 0x1d1714, w: d }], { seg: 8, sub: 2 });
  }
  for (const q of [-1, 1]) {
    B.ball(.019, .019, .019, eye[0] * q, eye[1], eye[2], sp === 'lince' ? 0xc9a23a : 0x0b0807, { bone: 'head', ws: 8, hs: 6 });
    const e = ear, L = boar ? .14 : can ? .13 : cap ? .1 : .17, out = can ? .15 : .75;
    if (k.drop) { B.loft([{ p: [e[0] * q, e[1] - .02, e[2]], rx: .02, ry: .03, c: k.neck }, { p: [(e[0] + .055) * q, e[1] - .07, e[2] + .01], rx: .016, ry: .06, c: k.neck }, { p: [(e[0] + .06) * q, e[1] - .17, e[2] + .02], rx: .01, ry: .05, c: k.neck }, { p: [(e[0] + .055) * q, e[1] - .22, e[2] + .03], rx: .004, ry: .015, c: k.neck }], { seg: 8, sub: 2, bone: 'head' }); continue; }
    if (k.long) { B.loft([{ p: [e[0] * q, e[1] - .02, e[2]], rx: .035, ry: .015, c: 0x7d4a22 }, { p: [(e[0] + .02) * q, e[1] + .06, e[2]], rx: .042, ry: .018, c: 0x7d4a22 }, { p: [(e[0] + .03) * q, e[1] + .11, e[2] + .015], rx: .032, ry: .014, c: 0x9a5f2c }, { p: [(e[0] + .035) * q, e[1] + .1, e[2] + .055], rx: .008, ry: .008, c: 0x9a5f2c }], { seg: 6, sub: 2, bone: 'head' }); continue; }
    B.loft([{ p: [e[0] * q, e[1] - .02, e[2]], rx: .02, ry: .012, c: k.neck }, { p: [(e[0] + L * .5 * out) * q, e[1] + L * .45, e[2] - .01], rx: .043, ry: .014, c: k.top }, { p: [(e[0] + L * out) * q, e[1] + L * (can ? 1 : .75), e[2] - .02], rx: .006, ry: .005, c: sp === 'lince' ? 0x15110f : k.neck }], { seg: 6, sub: 2, bone: 'head' });
    if (sp === 'lince') B.tube([[e[0] * q * 1.2, e[1] + .11, e[2]], [e[0] * q * 1.35, e[1] + .2, e[2] - .02]], .009, .003, 0x15110f, 'head');
  }
  if (k.long) { // cola tupida y pelo largo en pecho, vientre y patas
    B.loft([{ p: [0, .68, -.5], rx: .05, ry: .05, c: k.top }, { p: [0, .56, -.66], rx: .09, ry: .09, c: k.top }, { p: [0, .38, -.76], rx: .095, ry: .1, c: 0x7d4a22 }, { p: [0, .27, -.84], rx: .05, ry: .05, c: 0xf6f0e4 }, { p: [0, .24, -.9], rx: .006, ry: .006, c: 0xf6f0e4 }], { seg: 10, sub: 2, bone: 'tail' });
    const q = rng(31), tf = (x, y, z, h, c, bone, rx = 0, rz = 0) => B.ball(.017, h * .66, .034, x, y, z, c, { ws: 6, hs: 5, rx, rz, bone });
    for (let i = 0; i < 230; i++) { const t = q(), z = lerp(-.44, .3, t), sd = i % 2 ? 1 : -1, lo = q(), y = lerp(.45, .74, lo), rx = lerp(.12, .175, Math.sin(t * 2.6)); tf(rx * sd * lerp(.74, .97, Math.min(1, lo * 1.6)), y, z, .12 + q() * .05, lo < .32 ? mix(0xf3ecdf, 0xcdb893, q() * .5) : mix(k.top, 0x7d4a22, q() * .35), z < 0 ? 'spine' : 'chest', .25, .18 * sd); }
    for (let i = 0; i < 120; i++) { const a = lerp(-2.2, 2.2, q()), y = lerp(.5, .86, q()), r = lerp(.17, .12, (y - .5) / .36); tf(Math.sin(a) * r * .95, y, .37 + Math.cos(a) * r * .7, .16, mix(0xfaf5ea, 0xe8dcc6, q()), 'chest', -.25, .1 * Math.sin(a)); }
    for (const n of ['Bl', 'Br', 'Fl', 'Fr']) for (let i = 0; i < 6; i++) { const f = n[0] === 'F', sd = n[1] === 'l' ? 1 : -1; tf((.085 + (q() - .5) * .05) * sd, lerp(.36, .52, q()), (f ? .28 : -.34) - .06, .14, f ? 0xf3ecdf : mix(k.top, 0xf3ecdf, q()), 'U' + n, .2); }
    B.box(.026, .012, .16, 0, .985, .72, 0xf6f0e4, { bone: 'head', rx: .3 });
  }
  else if (sp === 'zorro' || k.dog) B.loft([{ p: [0, .66, -.5], rx: .03, ry: .03, c: k.top }, { p: [0, .62, -.68], rx: sp === 'zorro' ? .075 : .022, ry: sp === 'zorro' ? .075 : .022, c: k.top }, { p: [0, sp === 'zorro' ? .5 : .78, -.86], rx: sp === 'zorro' ? .06 : .016, ry: sp === 'zorro' ? .06 : .016, c: k.top }, { p: [0, sp === 'zorro' ? .44 : .88, -.97], rx: .012, ry: .012, c: k.belly }], { seg: 8, sub: 2, bone: 'tail' });
  else B.tube([[0, R[0].p[1], -.52], [0, R[0].p[1] - .06, -.6], [0, R[0].p[1] - (boar ? .24 : .17), -.6]], boar ? .016 : .032, .01, boar ? k.leg : k.top, 'tail');
  if (k.dog) B.torus(k.long ? .135 : .092, .016, 0, .8, .46, k.collar, { bone: 'neck', rx: -.95 });
  if (boar) for (let i = 0; i < 26; i++) { const t = i / 25, z = lerp(-.35, .72, t), y = lerp(.8, .74, t) + Math.sin(t * 2.6) * .16; B.cyl(.001, .016, .11, 0, y, z, 0x1b1613, { seg: 4, rx: -.6, bone: t < .4 ? 'spine' : t < .75 ? 'chest' : 'neck' }); }
  if (boar && !female) for (const q of [-1, 1]) B.tube([[.055 * q, .37, 1.06], [.085 * q, .4, 1.08], [.088 * q, .46, 1.05]], .014, .004, 0xf3ead6, 'head');
  if (cap && !female && sp === 'cabra') B.loft([{ p: [0, 1.13, .82], rx: .02, ry: .02, c: 0x2e2621 }, { p: [0, 1.04, .83], rx: .03, ry: .03, c: 0x2e2621 }, { p: [0, .94, .8], rx: .004, ry: .004, c: 0x2e2621 }], { seg: 6, bone: 'head' });
  // Cuernas
  if (!female) { const hx = head, y0 = eye[1] + .05, z0 = eye[2] - .05, hb = 'horn', bone = 0x6b4f33, tip = 0xe9dcc0;
    for (const q of [-1, 1]) {
      const P = (a) => a.map(([x, y, z]) => [x * q, y0 + y, z0 + z]);
      if (sp === 'ciervo') {
        B.tube(P([[.035, 0, 0], [.13, .16, -.08], [.29, .4, -.13], [.33, .66, -.05], [.26, .88, .03]]), .027, .012, bone, hb, { tip, sub: 3 });
        for (const t of [[[.06, .05, -.02], [.09, .1, .12], [.08, .2, .22]], [[.1, .13, -.06], [.17, .2, .08], [.17, .3, .15]], [[.25, .34, -.12], [.34, .4, .02], [.35, .52, .08]], [[.33, .66, -.05], [.42, .78, -.06], [.43, .9, -.02]], [[.31, .74, -.02], [.27, .88, -.12], [.25, .98, -.13]], [[.29, .8, .01], [.35, .92, .07], [.35, 1, .1]]]) B.tube(P(t), .016, .004, bone, hb, { tip });
      } else if (sp === 'corzo') {
        B.tube(P([[.028, 0, 0], [.045, .13, -.02], [.075, .27, -.01], [.07, .37, -.03]]), .018, .005, 0x5b4029, hb, { tip });
        B.tube(P([[.055, .17, -.02], [.075, .23, .06], [.07, .29, .09]]), .011, .003, 0x5b4029, hb, { tip }); B.tube(P([[.075, .27, -.01], [.1, .32, -.07], [.1, .36, -.1]]), .01, .003, 0x5b4029, hb, { tip });
      } else if (sp === 'gamo') {
        B.tube(P([[.035, 0, 0], [.13, .13, -.08], [.24, .32, -.14]]), .024, .02, bone, hb); B.tube(P([[.06, .05, -.02], [.09, .1, .11], [.08, .19, .18]]), .014, .004, bone, hb, { tip });
        B.loft([{ p: [.24 * q, y0 + .3, z0 - .14], rx: .02, ry: .03, c: bone }, { p: [.31 * q, y0 + .48, z0 - .15], rx: .016, ry: .11, c: 0x86694a }, { p: [.34 * q, y0 + .66, z0 - .14], rx: .014, ry: .14, c: 0x9d8261 }, { p: [.33 * q, y0 + .78, z0 - .12], rx: .006, ry: .1, c: tip }], { seg: 8, sub: 2, bone: hb });
        for (let i = 0; i < 5; i++) B.tube(P([[.335, .56 + i * .045, -.2 + i * .035], [.35, .68 + i * .055, -.29 + i * .075], [.34, .74 + i * .06, -.32 + i * .1]]), .013, .003, 0x9d8261, hb, { tip });
      } else if (sp === 'muflon') { const pts = []; for (let i = 0; i <= 12; i++) { const a = -.5 + i / 12 * 5; pts.push([.05 + i * .0125, .02 + Math.cos(a) * .15 - .13, -.1 - Math.sin(a) * .16]); } B.tube(P(pts), .05, .01, 0x8d7450, hb, { seg: 8, sub: 2, tip: 0xc8b185 }); }
      else if (sp === 'cabra') B.tube(P([[.03, -.01, -.01], [.07, .17, -.05], [.17, .36, -.15], [.28, .5, -.3], [.31, .6, -.46], [.25, .7, -.58]]), .04, .01, 0x5d4c3a, hb, { seg: 8, sub: 3, tip: 0x8b765a });
    } }
  return { B, names };
}
/* Caza menor: liebre y conejo comparten huesos con el resto; las aves llevan alas */
export const HARE = { conejo: { top: 0x8a7a66, belly: 0xe6ddcd, ear: .24, tip: 0x6d5f4f }, liebre: { top: 0xa87b4c, belly: 0xf3ead9, ear: .36, tip: 0x17120f } };
function hare(sp) {
  const k = HARE[sp], B = new Builder(), L = sp === 'liebre' ? 1.12 : 1, S = [['spine', 1]], C = [['chest', 1]], H = [['head', 1]], NC = [['neck', .5], ['chest', .5]], s = (z, y, rx, ry, w, c = k.top, c2 = k.belly) => ({ p: [0, y, z], rx, ry, w, c, c2 }), col = (x, y, z, c) => mix(c, 0x2a2018, .34 * noise(x * 30 + 5, z * 30 + y * 22));
  B.loft([s(-.47, .42, .03, .04, S), s(-.42, .42, .13, .15, S), s(-.26, .44, .19 / L, .23 / L, S), s(-.02, .42, .16 / L, .19 / L, [['spine', .6], ['chest', .4]]), s(.18, .4, .125, .16, C), s(.29, .46, .095, .12, NC), s(.37, .56, .085, .1, [['neck', .4], ['head', .6]]), s(.45, .6, .1, .11, H), s(.55, .57, .078, .085, H), s(.63, .535, .045, .048, H), s(.655, .53, .012, .015, H, 0x9a6a60, 0x9a6a60)], { seg: 14, sub: 3, col });
  const names = { spine: [null, 0, .42, -.05], chest: ['spine', 0, .42, .12], neck: ['chest', 0, .46, .26], head: ['neck', 0, .56, .38], tail: ['spine', 0, .46, -.45] };
  for (const sd of [-1, 1]) {
    for (const f of [1, 0]) { const id = (f ? 'F' : 'B') + (sd > 0 ? 'l' : 'r'), x = (f ? .07 : .12) * sd, y = f ? .33 : .36, z = f ? .22 : -.26, hz = f ? .23 : -.32, kn = f ? .17 : .15; names['U' + id] = [f ? 'chest' : 'spine', x, y, z]; names['D' + id] = ['U' + id, x, kn, hz]; const u = [['U' + id, 1]], d = [['D' + id, 1]], m = [['U' + id, .5], ['D' + id, .5]], t = f ? .04 : .085; B.loft([{ p: [x * .9, y + .06, z], rx: t * .5, ry: t * .8, c: k.top, w: u }, { p: [x, y - .05, z], rx: t * .8, ry: t * 1.45, c: k.top, w: u }, { p: [x, kn, hz], rx: .026, ry: .034, c: k.top, w: m }, { p: [x, .04, hz + .02], rx: .022, ry: .026, c: k.belly, w: d }], { seg: 8, sub: 2, col }); B.ball(.028, .024, f ? .05 : .11, x, .022, hz + (f ? .04 : .07), k.belly, { bone: 'D' + id }); }
    B.ball(.02, .022, .022, .09 * sd, .625, .5, 0x120d0a, { bone: 'head', ws: 8, hs: 6 }); B.ball(.006, .006, .006, .106 * sd, .634, .508, 0xffffff, { bone: 'head', ws: 5, hs: 4 }); const e = k.ear;
    B.loft([{ p: [.035 * sd, .67, .42], rx: .02, ry: .016, c: k.top }, { p: [.06 * sd, .67 + e * .5, .37], rx: .042, ry: .014, c: k.top }, { p: [.085 * sd, .67 + e * .88, .31], rx: .028, ry: .01, c: k.tip }, { p: [.09 * sd, .67 + e, .29], rx: .004, ry: .004, c: k.tip }], { seg: 8, sub: 2, bone: 'head' });
  }
  B.ball(.055, .06, .05, 0, .48, -.49, 0xf8f3ea, { bone: 'tail' }); B.ball(.045, .05, .02, 0, .51, -.462, k.tip, { bone: 'tail' }); return { B, names };
}
export const BIRD = {
  perdiz: { top: 0x8a7460, belly: 0xc98a55, head: 0x8d7a68, wing: 0x7d6a58, wing2: 0x5f5145, beak: 0xc9271c, leg: 0xc9371c, tail: .2, tc: 0x9a5a35 },
  faisan: { top: 0xa8541f, belly: 0x7c3214, head: 0x14513f, wing: 0xb98a55, wing2: 0x7a5a3c, beak: 0xe0d5b4, leg: 0x7d7468, tail: .95, tc: 0xb98f5c },
  paloma: { top: 0x7f8a98, belly: 0xc3a3a6, head: 0x76869a, wing: 0x8894a2, wing2: 0x39404a, beak: 0xe08a3a, leg: 0xc0453f, tail: .28, tc: 0x55606d },
  corneja: { top: 0x22222a, belly: 0x1b1b21, head: 0x1d1d24, wing: 0x26262f, wing2: 0x16161b, beak: 0x111114, leg: 0x18181b, tail: .3, tc: 0x1a1a20 },
  buitre: { top: 0x9a7a55, belly: 0xa88a64, head: 0xe6dcc6, wing: 0x94744f, wing2: 0x2f2620, beak: 0x8c8570, leg: 0x7c7668, tail: .3, tc: 0x2c241d, big: 1 },
  aguila: { top: 0x3d2a1d, belly: 0x35241a, head: 0xb98f55, wing: 0x432e20, wing2: 0x251a13, beak: 0xe0b23a, leg: 0xe0b23a, tail: .42, tc: 0x5a4a3a, big: 1 }
};
function bird(sp) {
  const k = BIRD[sp], B = new Builder(), th = sp === 'paloma' ? .86 : 1, S = [['spine', 1]], C = [['chest', 1]], H = [['head', 1]], s = (z, y, rx, ry, w, c = k.top, c2 = k.belly) => ({ p: [0, y, z], rx, ry, w, c, c2 });
  const col = (x, y, z, c) => { if (sp === 'perdiz') { if (z > .28 && y > .64 && y < .755 && Math.abs(x) < .06) return mix(0xf4eee2, 0, .03); if (z > .24 && y > .54 && y < .65) return mix(noise(x * 60, y * 60) > .5 ? 0x1c1613 : 0xb9a88f, 0, 0); if (Math.abs(x) > .09 && y < .47 && z < .16 && z > -.2 && Math.sin(z * 75) > .35) return mix(0x2a1a12, 0xf0e6d6, Math.sin(z * 75) > .8 ? .8 : 0); } if (sp === 'faisan' && y > .56 && y < .605 && z > .2) return mix(0xffffff, 0, .04); if (sp === 'paloma' && z > .26 && y > .6 && y < .69 && Math.abs(x) > .03) return mix(0xf6f6f2, 0, .03); return mix(c, 0x000000, .26 * noise(x * 34 + 5, z * 34 + y * 20)); };
  B.loft([s(-.36, .42, .03, .025, S), s(-.25, .42, .1 * th, .09 * th, S), s(-.03, .42, .165 * th, .175 * th, [['spine', .5], ['chest', .5]]), s(.15, .46, .15 * th, .165 * th, C), s(.265, .56, .088 * th, .1 * th, [['neck', .5], ['chest', .5]], k.head, k.head), s(.315, .68, .06, .066, [['neck', .5], ['head', .5]], k.head, k.head), s(.35, .765, .07, .07, H, k.head, k.head), s(.41, .785, .055, .055, H, k.head, k.head), s(.445, .78, .024, .024, H, k.beak, k.beak), s(.51, .762, .005, .007, H, k.beak, k.beak)], { seg: 14, sub: 3, col });
  const names = { spine: [null, 0, .42, -.05], chest: ['spine', 0, .44, .12], neck: ['chest', 0, .55, .24], head: ['neck', 0, .72, .32], tail: ['spine', 0, .42, -.32] }, n = sp === 'faisan' ? 5 : 7;
  for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * (sp === 'faisan' ? .22 : .75), l = k.tail * (sp === 'faisan' ? 1 - Math.abs(i / (n - 1) - .5) * .9 : 1); B.box(.045, .008, l, Math.sin(a) * l * .5, .425 - l * .08 + (i % 2) * .004, -.32 - Math.cos(a) * l * .5, i % 2 ? k.tc : mix(k.tc, 0x000000, .25), { bone: 'tail', ry: a, rx: -.16 }); }
  for (const sd of [-1, 1]) {
    const w = sd > 0 ? 'WL' : 'WR', l = sd > 0 ? 'l' : 'r'; names[w] = ['chest', .12 * sd, .5, .1]; if (k.big) { B.ball(.34, .03, .2, .42 * sd, .5, .06, k.wing, { bone: w }); B.ball(.32, .02, .17, .85 * sd, .51, .05, k.wing, { bone: w }); B.ball(.5, .012, .09, .6 * sd, .497, -.1, k.wing2, { bone: w }); for (let i = 0; i < 6; i++) B.ball(.15, .007, .024, (1.17 - Math.abs(i - 2) * .025) * sd, .515, .17 - i * .055, k.wing2, { bone: w, ry: (i - 1.5) * .17 * sd }); if (sp === 'aguila') B.ball(.12, .012, .03, .3 * sd, .525, .2, 0xf3ecdc, { bone: w }); } else { B.ball(.19, .022, .15, .28 * sd, .5, .06, k.wing, { bone: w }); B.ball(.22, .014, .105, .52 * sd, .5, .03, k.wing2, { bone: w, ry: .16 * sd }); } if (sp === 'paloma') B.ball(.05, .017, .12, .4 * sd, .505, .05, 0xf6f6f2, { bone: w });
    names['UB' + l] = ['spine', .06 * sd, .32, .02]; names['DB' + l] = ['UB' + l, .06 * sd, .17, .0]; B.tube([[.06 * sd, .34, .02], [.06 * sd, .17, 0]], .035, .016, k.belly, 'UB' + l); B.tube([[.06 * sd, .17, 0], [.06 * sd, .015, .02]], .012, .01, k.leg, 'DB' + l); for (const q of [-.5, 0, .5]) B.tube([[.06 * sd, .012, .02], [(.06 + Math.sin(q) * .08) * sd, .008, .02 + Math.cos(q) * .09]], .009, .004, k.leg, 'DB' + l);
    B.ball(.014, .015, .015, .058 * sd, .79, .385, sp === 'paloma' ? 0xe8d9a0 : 0x100c0a, { bone: 'head', ws: 8, hs: 6 }); B.ball(.008, .009, .009, .069 * sd, .79, .388, 0x0a0807, { bone: 'head', ws: 6, hs: 5 }); if (sp === 'faisan') B.ball(.012, .036, .038, .054 * sd, .782, .39, 0xd0201a, { bone: 'head' }); if (sp === 'perdiz') B.torus(.02, .005, .06 * sd, .79, .386, 0xd0301c, { bone: 'head', ry: Math.PI / 2, seg: 10 });
  }
  return { B, names };
}
const smoothstep = v => clamp((v - .8) * 5, .04, .7);
function animBird(r, st, dt) {
  const b = r.b, k = Math.min(1, dt * 9), al = 1 - (r.dead = lerp(r.dead, st.dead ? 1 : 0, Math.min(1, dt * 6))), t = st.t || 0; r.fly = lerp(r.fly || 0, st.fly ? 1 : 0, k); r.graze = lerp(r.graze, st.graze ? 1 : 0, k * .5); const plan = !!BIRD[r.sp].big; r.ph += dt * (st.fly ? plan ? 6 : r.sp === 'corneja' ? 13 : r.sp === 'paloma' ? 26 : 38 : 4 + st.speed * 9); const f = r.fly, mv = clamp(st.speed, 0, 1) * (1 - f) * al, p = r.ph, gl = plan ? smoothstep(Math.sin(t * .45)) : r.sp === 'paloma' ? 1 : r.sp === 'corneja' ? Math.sin(t * .9) > .75 ? .1 : .8 : Math.sin(t * 1.7) > .55 ? .15 : 1, open = Math.max(f * al, r.dead * .55);
  for (const [w, sd] of [['WL', 1], ['WR', -1]]) b[w].rotation.set(1.3 * (1 - open), 1.45 * sd * (1 - open), sd * (Math.sin(p) * .95 * gl + .15) * f * al - r.dead * .5 * sd, 'YXZ');
  if (st.fall) for (const [w, sd] of [['WL', 1], ['WR', -1]]) b[w].rotation.set(.25 * Math.sin(t * 11 + sd), .5 * sd + .2 * Math.sin(t * 9), sd * (.85 + .4 * Math.sin(t * 15 + sd * 1.3)), 'YXZ'); // alas flojas que arrastra el aire
  for (const [l, ph] of [['l', 0], ['r', Math.PI]]) { b['UB' + l].rotation.x = Math.sin(p + ph) * .7 * mv + f * 1.25; b['DB' + l].rotation.x = Math.max(0, Math.cos(p + ph)) * .8 * mv + f * .3; }
  const pk = r.graze * (1 - f) * al * (Math.sin(t * 1.3) > -.3 ? 1 : 0); b.spine.rotation.x = pk * .5 - f * .12; b.neck.rotation.x = pk * 1.1 + f * .75 + r.dead * .9 + Math.sin(p) * .12 * mv; b.head.rotation.x = pk * .3 - f * .6 + Math.max(0, Math.sin(t * 9)) * .25 * pk; b.head.rotation.y = st.alert ? Math.sin(t * 1.4) * .6 : 0; b.tail.rotation.x = -f * .1; r.mesh.rotation.z = r.dead * 1.9 * (r.side || 1); if (r.dead > .01) r.mesh.rotation.x = 0;
}
const geoCache = {};
export function makeAnimal(sp, female = false) {
  const key = sp + female; if (!geoCache[key]) { const { B, names } = HARE[sp] ? hare(sp) : BIRD[sp] ? bird(sp) : quad(sp, female), id = Object.keys(names); B.si = B.si.map(v => typeof v === 'string' ? id.indexOf(v) : v); geoCache[key] = { g: B.build(true), names }; }
  const { g, names } = geoCache[key], r = rig(names, g); r.sp = sp; r.ph = Math.random() * 6; r.graze = 0; r.alert = 0; r.dead = 0; r.gait = 0; return r;
}
/* st: {speed, graze, alert, dead, t} */
export function animAnimal(r, st, dt) {
  if (BIRD[r.sp]) return animBird(r, st, dt);
  const b = r.b, sp = st.speed, low = r.sp === 'jabali' || !!HARE[r.sp], k = Math.min(1, dt * 7);
  r.gait = lerp(r.gait, clamp((sp - 2) / 4, 0, 1), k); r.graze = lerp(r.graze, st.graze ? 1 : 0, k * .5); r.alert = lerp(r.alert, st.alert ? 1 : 0, k); r.dead = lerp(r.dead, st.dead ? 1 : 0, Math.min(1, dt * 5));
  const alive = 1 - r.dead, run = r.gait, mv = clamp(sp / 1.2, 0, 1) * alive; r.ph += dt * (sp < 2 ? 2.2 + sp * 3.2 : 5 + sp * 1.02) * (mv > .02 ? 1 : 0);
  const p = r.ph, leg = (id, ph, front) => {
    const u = b['U' + id], d = b['D' + id], w = Math.sin(p + ph), c = Math.cos(p + ph), amp = lerp(.42, .88, run) * mv;
    u.rotation.x = -w * amp + (front ? -.05 : .1) * run * mv - r.dead * (front ? .5 : -.35); d.rotation.x = Math.max(0, c) * lerp(.75, 1.35, run) * mv * (front ? 1 : -.75) + r.dead * (front ? .7 : -.6);
  };
  leg('Fl', 0, 1); leg('Fr', lerp(Math.PI, .55, run), 1); leg('Br', lerp(.35, Math.PI + .2, run), 0); leg('Bl', lerp(Math.PI + .35, Math.PI + .75, run), 0);
  if (st.limp && alive > .5) { const f = st.limp[0] === 'F'; b['U' + st.limp].rotation.x = f ? -.35 : .2; b['D' + st.limp].rotation.x = (f ? 1.1 : -1) + Math.sin(p) * .15 * mv; } // pata herida: encogida
  const st0 = r.cae = lerp(r.cae || 0, st.cae ? 1 : 0, Math.min(1, dt * 9)), F = st0 * alive; if (F > .01) for (const q of ['Fl', 'Fr']) { b['U' + q].rotation.x -= .75 * F; b['D' + q].rotation.x += 1.5 * F; } // se desploma: doblan las manos
  const bob = Math.sin(p) * run * mv;
  b.spine.position.y = b.spine.userData.rest.y + bob * .09 + Math.abs(Math.sin(p)) * .015 * mv; b.spine.rotation.x = Math.cos(p) * .13 * run * mv + F * .32; b.spine.position.y -= F * .14; b.chest.rotation.x = -Math.cos(p) * .1 * run * mv;
  const gz = r.graze * (1 - mv * .7), t = st.t || 0;
  b.neck.rotation.x = gz * (low ? .35 : 1.15) + run * mv * .28 - r.alert * (low ? .12 : .16) + r.dead * .35 - Math.cos(p) * .1 * run * mv; b.neck.rotation.y = st.look || 0;
  b.head.rotation.x = gz * (low ? .22 : .55) + Math.sin(t * 7 + p) * .05 * gz - run * mv * .2; b.head.rotation.y = r.alert * Math.sin(t * .9) * .25;
  b.tail.rotation.x = r.alert * 1.2 + run * mv * 1.3; b.tail.rotation.z = Math.sin(t * (COAT[r.sp]?.dog ? 14 : 3)) * (COAT[r.sp]?.dog ? .5 : .15) * alive;
  r.mesh.rotation.z = r.dead * 1.5 * (r.side || 1) + F * .3 * (r.side || 1); if (r.dead > .01) r.mesh.rotation.x = 0;
}

/* ---------- CAZADORES ---------- */
const HUM = { // proporciones: tl torso, ll pierna, al brazo, w hombro, d fondo, h radio de cabeza
  daniel: { ll: .60, tl: .43, al: .43, w: .155, d: .105, h: .155, lim: .85, skin: 0xf4c9a8, hair: 0xf6d77c, brow: 0xcfa855, eyes: [0x3aa0e8, 0x7a4a22], shirt: 0x4d7d8f, pants: 0x5b6144, boots: 0x5a3d28, vest: 0xff6a13 },
  victor: { ll: .82, tl: .62, al: .60, w: .255, d: .185, h: .165, lim: 1.42, skin: 0xefbd99, hair: 0xb98a45, brow: 0x8d6733, eyes: [0x6b3f1e, 0x6b3f1e], shirt: 0x8c3b2a, pants: 0x4d4a3c, boots: 0x3b2a20, vest: 0xff6a13 },
  miguel: { ll: .95, tl: .61, al: .66, w: .185, d: .115, h: .15, lim: .92, skin: 0xdfa984, hair: 0x33231a, brow: 0x2b1d15, eyes: [0x4b3524, 0x4b3524], shirt: 0x5b6a3a, pants: 0x3f4433, boots: 0x33261d, vest: 0xff6a13 },
  abuelo: { ll: .97, tl: .64, al: .67, w: .205, d: .138, h: .153, lim: 1.08, skin: 0xe0ab86, hair: 0xc9c4bb, brow: 0xb9b3a8, eyes: [0x5b4630, 0x5b4630], shirt: 0xb9b39c, pants: 0x4c4636, boots: 0x3a2a1d, vest: 0x3b4452, band: 0x3b4452, pocket: 0x2c3440, zip: 0x9a9a92, belly: 1.06 },
  david: { ll: .92, tl: .615, al: .635, w: .262, d: .168, h: .15, lim: 1.5, skin: 0xeab48c, hair: 0xe9c25e, brow: 0xb68c3c, eyes: [0x4a86b8, 0x4a86b8], shirt: 0x3d4a2f, pants: 0x4a4c41, boots: 0x2f241c, vest: 0xff6a13, belly: .9, short: 1 }
};
export function makeHuman(id) {
  const o = HUM[id], B = new Builder(), L = o.ll, T = o.tl, w = o.w, d = o.d, l = o.lim, sh = L + T, hy = sh + o.h * 1.32, r = o.h, R = rng(id.length * 97);
  const names = { hips: [null, 0, L, 0], chest: ['hips', 0, L + T * .45, 0], head: ['chest', 0, sh + .02, 0], aL: ['chest', w + .02, sh - .055, 0], fL: ['aL', w + .02, sh - .055 - o.al * .5, 0], aR: ['chest', -w - .02, sh - .055, 0], fR: ['aR', -w - .02, sh - .055 - o.al * .5, 0], tL: ['hips', w * .48, L - .02, 0], sL: ['tL', w * .48, L * .52, 0], tR: ['hips', -w * .48, L - .02, 0], sR: ['tR', -w * .48, L * .52, 0] };
  const HI = [['hips', 1]], CH = [['chest', 1]], HC = [['hips', .5], ['chest', .5]], belly = id === 'victor' ? 1.12 : o.belly || 1, bd = o.band ?? 0xe8f0c0, ring = (y, rx, ry, c, ww, z = 0) => ({ p: [0, y, z], rx, ry, c, w: ww });
  B.loft([ring(L - .09, w * .45, d * .6, o.pants, HI), ring(L - .03, w * .86, d * .95, o.pants, HI), ring(L + .06, w * .9, d * 1, o.pants, HI), ring(L + .075, w * .9, d, o.shirt, HI), ring(L + T * .35, w * .9 * belly, d * 1.02 * belly, o.shirt, HC, .008), ring(L + T * .72, w * 1.02, d * 1.08, o.shirt, CH), ring(sh - .05, w * 1.04, d * .85, o.shirt, CH), ring(sh, w * .62, d * .55, o.shirt, CH), ring(sh + .03, r * .5, r * .5, o.shirt, CH)], { seg: 16, sub: 2 });
  B.cyl(w * .93, w * .93, .045, 0, L + .068, 0, 0x2c1f17, { seg: 16, bone: 'hips', m: M(0, L + .068, 0, 0, 0, 0, 1, 1, d / w * 1.04) }); B.box(.05, .04, .02, 0, L + .068, d * 1.0, 0xc9a24a, { bone: 'hips' });
  // chaleco naranja con banda reflectante
  const vy = [.14, .36, .37, .46, .47, .8, .93], vc = [o.vest, o.vest, bd, bd, o.vest, o.vest, o.vest], vx = [.98, 1.0, 1.01, 1.03, 1.03, 1.1, .92];
  B.loft(vy.map((q, i) => ring(L + T * q, w * vx[i] * (i < 5 ? lerp(1, belly, .8) : 1), d * vx[i] * 1.12 * (i < 5 ? belly : 1), vc[i], q < .3 ? HI : q < .5 ? HC : CH, .006)), { seg: 18 });
  B.box(.012, T * .72, .01, 0, L + T * .5, d * 1.17 * belly, o.zip ?? 0x5b2a0c, { bone: 'chest' });
  for (const q of [-1, 1]) B.box(w * .5, .07, .025, w * .52 * q, L + T * .24, d * 1.1 * belly, o.pocket ?? 0xd9540a, { bone: 'chest' });
  B.cyl(r * .42, r * .5, .12, 0, sh + .035, 0, o.skin, { bone: 'head' });
  for (const [q, n] of [[1, 'L'], [-1, 'R']]) {
    const x = (w + .02) * q, y = sh - .055, a = o.al, U = [['a' + n, 1]], E = [['a' + n, .5], ['f' + n, .5]], F = [['f' + n, 1]], g = (dy, rr, c, ww) => ({ p: [x, y - dy, 0], rx: rr * l, ry: rr * l, c, w: ww });
    if (o.short) B.loft([g(-.05, .03, o.shirt, U), g(-.02, .064, o.shirt, U), g(a * .16, .066, o.shirt, U), g(a * .27, .062, o.shirt, U), g(a * .275, .056, o.skin, U), g(a * .36, .06, o.skin, U), g(a * .5, .043, o.skin, E), g(a * .63, .052, o.skin, F), g(a * .8, .04, o.skin, F), g(a * .95, .03, o.skin, F)], { seg: 12, sub: 2 }); // manga corta, biceps y antebrazo
    else B.loft([g(-.05, .03, o.shirt, U), g(-.02, .058, o.shirt, U), g(a * .22, .052, o.shirt, U), g(a * .5, .043, o.shirt, E), g(a * .78, .04, o.shirt, F), g(a * .9, .036, o.shirt, F), g(a * .905, .028, o.skin, F), g(a * .97, .029, o.skin, F)], { seg: 10, sub: 2 });
    B.ball(.038 * l ** .6, .05 * l ** .6, .045 * l ** .6, x, y - a * 1.03, .005, o.skin, { bone: 'f' + n });
    B.ball(.014 * l ** .6, .034, .016, x - .026 * q, y - a * 1.02, .035, o.skin, { bone: 'f' + n, ws: 6, hs: 5 });
    const lx = w * .48 * q, t = [['t' + n, 1]], k = [['t' + n, .5], ['s' + n, .5]], s = [['s' + n, 1]], h = (yy, rr, c, ww, z = 0) => ({ p: [lx, yy, z], rx: rr * l, ry: rr * l * 1.08, c, w: ww });
    B.loft([h(L + .02, .06, o.pants, t), h(L - .08, .082, o.pants, t), h(L * .75, .072, o.pants, t), h(L * .52, .056, o.pants, k, .006), h(L * .36, .057, o.pants, s, -.008), h(L * .24, .055, o.pants, s), h(L * .235, .062, o.boots, s), h(.07, .052, o.boots, s)], { seg: 10, sub: 2 });
    B.loft([{ p: [lx, .05, -.075 * l ** .5], rx: .045 * l ** .7, ry: .05, c: o.boots }, { p: [lx, .055, 0], rx: .052 * l ** .7, ry: .055, c: o.boots }, { p: [lx, .042, .1], rx: .055 * l ** .7, ry: .042, c: o.boots }, { p: [lx, .034, .155 * l ** .4], rx: .035, ry: .03, c: o.boots }], { seg: 10, sub: 2, bone: 's' + n }); B.box(.1 * l ** .7, .018, .25 * l ** .4, lx, .009, .035, 0x17120f, { bone: 's' + n });
  }
  // Cabeza
  const hb = 'head', Z = z => z * r;
  B.loft([[-1.0, .3, .3, .22], [-.92, .52, .55, .14], [-.6, .72, .8, .06], [-.2, .84, .92, 0], [.2, .88, .97, -.02], [.6, .76, .84, -.03], [.9, .45, .5, -.03], [1, .1, .1, -.03]].map(([y, x, z, off]) => ({ p: [0, hy + y * r, off * r], rx: x * r, ry: z * r, c: o.skin })), { seg: 18, sub: 3, bone: hb });
  B.ball(.13 * r, .17 * r, .17 * r, 0, hy - .16 * r, Z(.93), mix(o.skin, 0xd88a68, .25), { bone: hb });
  for (const q of [-1, 1]) {
    const ex = .34 * r * q, ey = hy + .08 * r, ez = Z(.79); B.ball(.17 * r, .165 * r, .1 * r, ex, ey, ez, 0xffffff, { bone: hb, ws: 14, hs: 10 }); B.ball(.19 * r, .12 * r, .115 * r, ex, ey + .15 * r, ez, mix(o.skin, 0xb87a58, .18), { bone: hb, ws: 14, hs: 8 });
    const iris = q > 0 ? o.eyes[0] : o.eyes[1]; B.ball(.105 * r, .125 * r, .05 * r, ex - .015 * q * r, ey, ez + .072 * r, iris, { bone: hb, ws: 14, hs: 8 }); B.ball(.052 * r, .062 * r, .03 * r, ex - .015 * q * r, ey, ez + .105 * r, 0x0a0807, { bone: hb }); B.ball(.022 * r, .024 * r, .015 * r, ex + .03 * r, ey + .045 * r, ez + .13 * r, 0xffffff, { bone: hb, ws: 6, hs: 5 });
    B.box(.32 * r, .055 * r, .07 * r, ex, ey + .29 * r, Z(.86), o.brow, { bone: hb, rz: .09 * q, ry: .3 * q }); B.ball(.08 * r, .19 * r, .13 * r, .87 * r * q, hy - .02 * r, -.02 * r, o.skin, { bone: hb });
    if (id === 'daniel' || id === 'abuelo') B.ball(.12 * r, .08 * r, .04 * r, .46 * r * q, hy - .27 * r, Z(.74), 0xf0a78e, { bone: hb });
  }
  B.loft([[-.24, 0], [-.12, .045], [0, .055], [.12, .045], [.24, 0]].map(([x], i) => ({ p: [x * r * (id === 'abuelo' ? 1.5 : 1.15), hy - .5 * r + (id === 'abuelo' ? x * x * 2.6 - .03 : Math.abs(x) * .32) * r, Z(.915 - Math.abs(x) * .45)], rx: .026 * r, ry: .036 * r, c: 0xa8503f })), { seg: 6, bone: hb });
  const hairShell = (dn, front, thick, color, jag) => { const g = new THREE.SphereGeometry(1, 28, 18), P = g.attributes.position; for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const lim = z > .25 ? front : z > -.1 ? lerp(dn + .25, front, (z + .1) / .35) : dn, m = 1 + thick * (1 + (noise(x * 9 + 9, z * 9 + y * 6) - .5) * jag); if (y < lim) { const k2 = lim; const s = Math.sqrt(Math.max(.0001, 1 - k2 * k2)) / Math.max(.0001, Math.hypot(x, z)); x *= s * .93; z *= s * .93; y = k2; } P.setXYZ(i, x * .89 * m, y * m, z * .98 * m - .02); } g.computeVertexNormals(); B.geo(g, { m: M(0, hy, 0, 0, 0, 0, r, r, r), bone: hb, col: (x, y, z) => mix(color, 0x000000, .22 * noise(x * 60, z * 60 + y * 30)) }); };
  if (id === 'daniel') { hairShell(-.45, .52, .1, o.hair, .8); for (let i = 0; i < 13; i++) { const a = -.95 + i / 12 * 1.9, x = Math.sin(a) * .8, z = Math.cos(a) * .86; B.tube([[x * r * .8, hy + r * .92, z * r * .62], [x * r * 1.03, hy + r * .72, z * r * 1.05], [(x + .1) * r * 1.03, hy + r * (.38 + R() * .14), z * r * 1.1]], .1 * r, .015 * r, mix(o.hair, 0xffefb0, R() * .5), hb, { seg: 6 }); } for (let i = 0; i < 6; i++) B.tube([[(R() - .5) * .5 * r, hy + r * .95, (R() - .7) * .6 * r], [(R() - .5) * .8 * r, hy + r * 1.18, (R() - .6) * .8 * r]], .1 * r, .01, o.hair, hb); }
  if (id === 'victor') { hairShell(-.4, .5, .1, o.hair, 1.2); for (let i = 0; i < 95; i++) { const y = lerp(-.35, .99, Math.sqrt(R())), a = R() * TAU, q = Math.sqrt(1 - y * y), x = Math.cos(a) * q, z = Math.sin(a) * q; if (z > .2 && y < .52) continue; if (z > -.15 && y < 0) continue; const s = r * (.15 + R() * .1); B.torus(s * .72, s * .42, x * r * .97, hy + y * r * 1.08, z * r * 1.04, mix(o.hair, R() > .5 ? 0xe0b870 : 0x7a5626, R() * .4), { bone: hb, rx: R() * 6, ry: R() * 6, seg: 8 }); }
    for (const q of [-1, 1]) { B.torus(.245 * r, .032 * r, .36 * r * q, hy + .07 * r, Z(1.0), 0x14110f, { bone: hb, seg: 22 }); B.box(.03 * r, .04 * r, .9 * r, .8 * r * q, hy + .1 * r, Z(.52), 0x14110f, { bone: hb, ry: .13 * q }); B.box(.16 * r, .04 * r, .05 * r, .66 * r * q, hy + .1 * r, Z(.97), 0x14110f, { bone: hb }); } B.box(.24 * r, .045 * r, .05 * r, 0, hy + .1 * r, Z(1.03), 0x14110f, { bone: hb }); }
  if (id === 'abuelo') { // calvo: solo una franja corta de canas de oreja a oreja
    for (let i = 0; i < 95; i++) { const a = lerp(1.42, TAU - 1.42, R()), y = lerp(-.42, .24, R()), q = Math.sqrt(1 - y * y); B.ball(.13 * r, .12 * r, .1 * r, Math.sin(a) * q * r * .87, hy + y * r, Math.cos(a) * q * r * .95 - .02 * r, mix(o.hair, R() > .5 ? 0xffffff : 0x8f8a82, R() * .4), { bone: hb, ry: a, ws: 7, hs: 5 }); }
    for (const q of [-1, 1]) for (let i = 0; i < 3; i++) B.tube([[.52 * r * q, hy + (.14 - i * .05) * r, Z(.74)], [.66 * r * q, hy + (.2 - i * .12) * r, Z(.6)]], .012 * r, .006 * r, 0xb98462, hb); }
  if (id === 'david') { hairShell(-.2, .56, .045, mix(o.hair, 0x8a6a30, .35), .4); for (let i = 0; i < 75; i++) { const x = (R() - .5) * 1.15, z = lerp(-.7, .62, R()), h = .2 + R() * .13; if (x * x + z * z > .62) continue; const y = Math.sqrt(1 - x * x * 1.1 - z * z * .8) * .98; B.tube([[x * r * .88, hy + y * r, z * r * .95], [x * r * .95, hy + (y + h * .6) * r, (z + .05) * r * .98], [x * r * 1.02, hy + (y + h) * r, (z + .13) * r]], .085 * r, .012 * r, mix(o.hair, R() > .5 ? 0xfff0b5 : 0xb98a3a, R() * .45), hb, { seg: 5 }); } }
  if (id === 'miguel') { hairShell(-.3, .55, .055, o.hair, .5);
    B.loft([[-1.07, .2, .28, .25], [-.98, .52, .56, .17], [-.66, .735, .815, .068], [-.52, .775, .85, .045], [-.44, .785, .855, .035]].map(([y, x, z, f]) => ({ p: [0, hy + y * r, f * r], rx: x * r * 1.045, ry: z * r * 1.045, c: 0x3b2a1f })), { seg: 18, sub: 2, bone: hb, col: (x, y, z, c) => { const m = Math.abs(x) < .24 * r && y > hy - .6 * r && y < hy - .42 * r && z > 0; return m ? mix(o.skin, 0xa8503f, .5) : mix(c, 0x8a6547, .3 + .4 * noise(x * 260, y * 260)); } });
    B.loft([[-.24], [-.12], [0], [.12], [.24]].map(([x]) => ({ p: [x * r, hy - (.34 + Math.abs(x) * .4) * r, Z(.93 - Math.abs(x) * .35)], rx: .035 * r, ry: .045 * r, c: 0x4a3626 })), { seg: 6, bone: hb });
    // mochila, manta y prismaticos
    B.box(w * 1.5, T * .62, .16, 0, L + T * .56, -d - .085, 0x5a4a2f, { bone: 'chest' }); B.box(w * 1.1, T * .28, .07, 0, L + T * .44, -d - .185, 0x6d5a39, { bone: 'chest' }); B.cyl(.065, .065, w * 1.8, 0, L + T * .97, -d - .08, 0x7f3a2a, { rz: Math.PI / 2, bone: 'chest' });
    for (const q of [-1, 1]) { B.cyl(.026, .032, .1, .034 * q, L + T * .62, d + .055, 0x181a18, { rx: Math.PI / 2 - .3, bone: 'chest' }); B.tube([[.034 * q, L + T * .65, d + .03], [.09 * q, sh - .06, d * .8], [.07 * q, sh + .02, 0]], .006, .006, 0x20180f, 'chest'); }
  } else { B.box(w * 1.05, T * .5, .1, 0, L + T * .58, -d - .055, id === 'daniel' ? 0x3d5a63 : id === 'abuelo' ? 0x6b4a2c : id === 'david' ? 0x2f3a2a : 0x5b4a30, { bone: 'chest' }); B.box(w * .8, T * .2, .045, 0, L + T * .48, -d - .12, id === 'daniel' ? 0x4f7480 : 0x6d5a39, { bone: 'chest' }); for (let i = 0; i < 7; i++) B.cyl(.009, .009, .05, w * .92 * Math.sin(-.9 + i * .3), L + .075, d * 1.06 * Math.cos(-.9 + i * .3) + .008, 0xc9a24a, { seg: 6, bone: 'hips' }); }
  const ids = Object.keys(names); B.si = B.si.map(v => typeof v === 'string' ? ids.indexOf(v) : v);
  const q = rig(names, B.build(true)); q.id = id; q.o = o; q.ph = 0; q.mv = 0; q.aim = 0; q.cr = 0; q.height = hy + r; q.eye = hy; q.hold = new THREE.Group(); q.b.chest.add(q.hold); q.hold.visible = false; return q;
}
const DN = V(0, -1, 0), t1 = V(), t2 = V(), t3 = V(), qa = new THREE.Quaternion();
function arm(up, fo, S, T, a, b, pole) {
  t1.copy(T).sub(S); let D = Math.min(t1.length(), (a + b) * .999); t1.normalize(); const x = (a * a - b * b + D * D) / (2 * D), y = Math.sqrt(Math.max(0, a * a - x * x));
  t2.copy(pole).addScaledVector(t1, -pole.dot(t1)).normalize(); t3.copy(t1).multiplyScalar(x).addScaledVector(t2, y); // codo relativo
  const e = t3.clone(); up.quaternion.setFromUnitVectors(DN, t3.normalize()); t2.copy(t1).multiplyScalar(D).sub(e).normalize(); qa.copy(up.quaternion).invert(); t2.applyQuaternion(qa); fo.quaternion.setFromUnitVectors(DN, t2);
}
const pR = V(-.7, -.8, -.25), pL = V(.6, -1, .1), H1 = V(), H2 = V(), gA = V(), gB = V(), hq1 = new THREE.Quaternion(), hq2 = new THREE.Quaternion(), eu = new THREE.Euler();
/* st: {speed, dir(-1 atras), aim(0/1), pitch, crouch, armed, t, wave} */
export function animHuman(h, st, dt) {
  const b = h.b, k = Math.min(1, dt * 9), o = h.o; h.mv = lerp(h.mv, clamp(st.speed / 3, 0, 1.5), k); h.aim = lerp(h.aim, st.aim ? 1 : 0, k); h.cr = lerp(h.cr, st.crouch ? 1 : 0, k);
  const mv = Math.min(1, h.mv), run = clamp((st.speed - 3.5) / 2.5, 0, 1); h.ph += dt * (4.5 + st.speed * 1.25) / Math.sqrt(o.ll / .8) * (st.dir || 1) * (mv > .03 ? 1 : 0);
  const p = h.ph, s = Math.sin(p), c = Math.cos(p), A = lerp(.55, .95, run) * mv, cr = h.cr, t = st.t;
  b.tL.rotation.x = -s * A - cr * 1.15; b.tR.rotation.x = s * A - cr * .55; b.sL.rotation.x = Math.max(0, c) * lerp(.7, 1.5, run) * mv + cr * 1.6; b.sR.rotation.x = Math.max(0, -c) * lerp(.7, 1.5, run) * mv + cr * 1.5;
  b.hips.position.y = o.ll - cr * o.ll * .34 + Math.abs(c) * .045 * mv - .02 * mv; b.hips.rotation.x = run * .12 * mv; b.hips.rotation.y = s * .08 * mv; b.tL.rotation.y = b.tR.rotation.y = 0;
  const br = Math.sin(t * 1.7 + o.ll * 9) * .012; b.chest.rotation.set(run * .12 * mv + br + cr * .12 + (st.pitch ? -st.pitch * .55 * h.aim : 0), -s * .1 * mv * (1 - h.aim) - h.aim * .42, 0);
  b.head.rotation.set(-br - run * .15 * mv - (st.pitch || 0) * (.45), h.aim * .42 + (st.look || 0), h.aim * -.1);
  if (st.armed) {
    h.hold.visible = true; const w = o.w, ty = o.tl * .55, L = h.weapon?.userData.len || 1;
    // posiciones del arma: descanso cruzada al pecho / encarada
    H1.set(-w * .55, ty * .42, o.d + .1); H2.set(-w * .62, ty * 1.02 + .02, o.d + .13); h.hold.position.lerpVectors(H1, H2, h.aim);
    hq1.setFromEuler(eu.set(.42 + Math.sin(p * 2) * .04 * mv, .95, 0)); hq2.setFromEuler(eu.set(0, .42, 0)); h.hold.quaternion.slerpQuaternions(hq1, hq2, h.aim); h.hold.updateMatrix();
    gA.set(0, -.035, -.02).applyMatrix4(h.hold.matrix); gB.set(0, -.02, Math.min(.36, o.al * .62)).applyMatrix4(h.hold.matrix);
    if (st.reload) gB.lerp(gA, .5 + .5 * Math.sin(t * 9));
    arm(b.aR, b.fR, b.aR.position, gA, o.al * .5, o.al * .53, pR); arm(b.aL, b.fL, b.aL.position, gB, o.al * .5, o.al * .53, pL);
  } else {
    h.hold.visible = false; const wv = st.wave || 0, bi = st.bino || 0;
    if (bi > .5) { gA.set(-.05, o.tl * .62 + o.h * 1.35, o.d + .14); gB.set(.05, gA.y, gA.z); arm(b.aR, b.fR, b.aR.position, gA, o.al * .5, o.al * .53, pR); arm(b.aL, b.fL, b.aL.position, gB, o.al * .5, o.al * .53, pL); }
    else { b.aL.rotation.set(s * A * .8, 0, .12); b.aR.rotation.set(-s * A * .8, 0, -.12); b.fL.rotation.set(-.25 - run * 1.1, 0, 0); b.fR.rotation.set(-.25 - run * 1.1, 0, 0); if (wv) { b.aR.rotation.set(-1.55, .15, 0); b.fR.rotation.set(-.08, 0, 0); } }
  }
  // Salto: piernas recogidas. Nado: cuerpo tumbado, brazada de crol y patada
  const J = h.jp = lerp(h.jp || 0, st.air ? 1 : 0, Math.min(1, dt * 14)), S = h.sw = lerp(h.sw || 0, st.swim ? 1 : 0, Math.min(1, dt * 7));
  if (J > .01) { b.tL.rotation.x = lerp(b.tL.rotation.x, -1.05, J); b.sL.rotation.x = lerp(b.sL.rotation.x, 1.35, J); b.tR.rotation.x = lerp(b.tR.rotation.x, -.25, J); b.sR.rotation.x = lerp(b.sR.rotation.x, 1.0, J); }
  if (S > .01) {
    const go = clamp(st.speed / 1.5, 0, 1), q = h.sp = (h.sp || 0) + dt * (2.2 + st.speed * 1.5), til = lerp(.55, 1.22, go) * S, K = Math.sin(q * 2.2) * .38;
    b.hips.rotation.set(til, Math.sin(q) * .16 * S * go, 0); b.hips.position.y = lerp(b.hips.position.y, h.eye * .8 - lerp(.34, .13, go), S); b.chest.rotation.x = lerp(b.chest.rotation.x, 0, S); b.head.rotation.x = lerp(b.head.rotation.x, -til * .8, S);
    b.tL.rotation.x = lerp(b.tL.rotation.x, K, S); b.tR.rotation.x = lerp(b.tR.rotation.x, -K, S); b.sL.rotation.x = lerp(b.sL.rotation.x, .25 + K * .4, S); b.sR.rotation.x = lerp(b.sR.rotation.x, .25 - K * .4, S);
    const idle = 1 - go; b.aL.rotation.set(lerp(-(q % (Math.PI * 2)), -1.1, idle), 0, lerp(.1, .5 + Math.sin(q * 2) * .4, idle)); b.aR.rotation.set(lerp(-((q + Math.PI) % (Math.PI * 2)), -1.1, idle), 0, -lerp(.1, .5 + Math.sin(q * 2) * .4, idle)); b.fL.rotation.set(-.3, 0, 0); b.fR.rotation.set(-.3, 0, 0);
  }
}

/* ---------- ARMAS ---------- origen en la empuñadura, cañon hacia +z, linea de mira en userData.sight */
const wood = 0x6e4123, wood2 = 0x8b5a30, steel = 0x2b2e33, dark = 0x17181a, brass = 0xc9a24a;
const wMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .25 }), wCache = {};
function scope(B, z, y, len, r) { B.cyl(.014, .014, len, 0, y, z, dark, { rx: Math.PI / 2, seg: 12 }); B.cyl(r, .015, .07, 0, y, z + len * .5 + .03, dark, { rx: Math.PI / 2, seg: 14 }); B.cyl(r, r, .06, 0, y, z + len * .5 + .09, dark, { rx: Math.PI / 2, seg: 14 }); B.cyl(.02, .016, .07, 0, y, z - len * .5 - .03, dark, { rx: Math.PI / 2, seg: 12 }); B.cyl(.018, .018, .001, 0, y, z - len * .5 - .066, 0x7fb4d8, { rx: Math.PI / 2 }); B.cyl(.011, .011, .03, 0, y + .022, z, steel); B.cyl(.011, .011, .03, .022, y, z, steel, { rz: Math.PI / 2 }); for (const q of [-.3, .3]) B.box(.012, .035, .02, 0, y - .024, z + q * len, steel); }
function stock(B, c, o = {}) { B.loft([{ p: [0, -.075 - (o.drop || 0), -.36], rx: .021, ry: .062, c: dark }, { p: [0, -.074 - (o.drop || 0), -.345], rx: .021, ry: .062, c: dark }, { p: [0, -.073 - (o.drop || 0), -.34], rx: .021, ry: .06, c }, { p: [0, -.05, -.2], rx: .02, ry: .042, c }, { p: [0, -.028, -.07], rx: .017, ry: .027, c }, { p: [0, -.012, .02], rx: .02, ry: .03, c }, { p: [0, -.01, .2], rx: .022, ry: .028, c }, { p: [0, -.006, o.fore || .46], rx: .016, ry: .019, c }], { seg: 10, sub: 2 }); if (o.grip) B.loft([{ p: [0, -.02, -.02], rx: .017, ry: .025, c }, { p: [0, -.12, -.07], rx: .018, ry: .024, c }], { seg: 8 }); }
const guard = B => { B.torus(.028, .004, 0, -.05, .045, steel, { ry: Math.PI / 2 }); B.box(.005, .03, .006, 0, -.045, .045, steel); };
// Miras abiertas: alza con muesca (z cerca del ojo) y punto de mira brillante en la boca, ambos a la altura y
function irons(B, y, zr, zf, base, o = {}) {
  const w = o.w || .021, n = o.n || .0085, h = .013; for (const q of [-1, 1]) { B.box((w - n) , h, .005, q * (w + n) / 2, y - h / 2 + .001, zr, dark, { rz: o.v ? q * .5 : 0 }); }
  B.box(w * 2, .006, .006, 0, y - h - .002, zr, dark); B.box(.016, Math.max(.004, y - h - base), .02, 0, (y - h + base) / 2, zr, dark);
  B.box(.0045, y - base, .012, 0, (y + base) / 2 - .003, zf, dark); B.ball(.0046, .0046, .004, 0, y - .002, zf - .007, o.c || brass, { ws: 10, hs: 8 });
  if (o.hood) B.torus(.0135, .0016, 0, y - .002, zf, dark, { seg: 20 });
}
export function makeWeapon(id) {
  if (!wCache[id]) {
    const B = new Builder(), rz = { rx: Math.PI / 2 }; let sight = .05, muzzle = .8, sx = 0;
    if (id === 'cerrojo' || id === 'magnum') { const m = id === 'magnum', c = m ? 0x3c4136 : wood; stock(B, c); B.cyl(.018, .018, .24, 0, .02, .1, steel, rz); B.cyl(.0095, .014, m ? .74 : .62, 0, .02, m ? .58 : .52, steel, rz); if (m) B.cyl(.017, .017, .08, 0, .02, .97, dark, rz); B.cyl(.005, .005, .07, .035, .012, .03, steel, { rz: 1.1 }); B.ball(.012, .012, .012, .066, -.004, .03, dark); B.box(.022, .03, .1, 0, -.04, .13, dark); guard(B); scope(B, .11, .078, m ? .24 : .2, m ? .031 : .025); sight = .078; muzzle = m ? 1.01 : .83; }
    if (id === 'mauser') { stock(B, 0x7a4a26); B.cyl(.018, .018, .24, 0, .018, .1, steel, rz); B.cyl(.0095, .015, .62, 0, .018, .52, steel, rz); B.cyl(.005, .005, .07, .035, .01, .03, 0xb9b9b2, { rz: 1.1 }); B.ball(.012, .012, .012, .066, -.006, .03, 0xb9b9b2); B.box(.022, .03, .1, 0, -.04, .13, dark); B.torus(.021, .004, 0, .006, .42, dark); guard(B); irons(B, .056, .24, .8, .028, { hood: 1 }); sight = .056; muzzle = .83; }
    if (id === 'semi') { stock(B, 0x23261f, { fore: .42 }); B.box(.036, .05, .3, 0, .018, .12, dark); B.cyl(.009, .012, .45, 0, .02, .55, steel, rz); B.box(.024, .09, .07, 0, -.075, .13, dark, { rx: .12 }); B.box(.02, .012, .34, 0, .049, .14, steel); guard(B); B.box(.042, .012, .06, 0, .06, .12, dark); B.torus(.024, .0035, 0, .09, .13, dark, { seg: 20 }); sight = .09; muzzle = .78; }
    if (id === 'escopeta') { stock(B, wood2, { fore: .3 }); B.box(.045, .055, .14, 0, .012, .07, 0xa9a9a2); for (const q of [-1, 1]) B.cyl(.0125, .0125, .68, .0125 * q, .024, .47, steel, rz); B.box(.006, .004, .66, 0, .038, .47, dark); for (let i = 0; i < 9; i++) B.box(.003, .007, .004, 0, .041, .18 + i * .075, dark); B.box(.009, .004, .64, 0, .045, .47, 0x3a3d42); B.ball(.006, .006, .006, 0, .052, .79, 0xff7a1a, { ws: 10, hs: 8 }); B.loft([{ p: [0, .0, .2], rx: .025, ry: .018, c: wood2 }, { p: [0, .002, .42], rx: .022, ry: .014, c: wood2 }], { seg: 8 }); guard(B); sight = .054; muzzle = .82; }
    if (id === 'superpuesta') { stock(B, 0x8a5227, { fore: .28 }); B.box(.04, .07, .14, 0, .008, .07, 0xb4b4ac); for (const q of [0, 1]) B.cyl(.0125, .0125, .74, 0, .03 - q * .027, .5, steel, rz); B.box(.01, .005, .72, 0, .046, .5, 0x3a3d42); B.ball(.006, .006, .006, 0, .053, .86, 0xff3a2a, { ws: 10, hs: 8 }); B.loft([{ p: [0, -.004, .2], rx: .024, ry: .028, c: 0x8a5227 }, { p: [0, 0, .46], rx: .02, ry: .024, c: 0x8a5227 }], { seg: 8 }); guard(B); sight = .055; muzzle = .88; }
    if (id === 'carabina') { stock(B, 0x9a6233, { fore: .4 }); B.cyl(.014, .014, .2, 0, .018, .1, steel, rz); B.cyl(.0085, .0095, .5, 0, .018, .45, steel, rz); B.box(.018, .04, .05, 0, -.05, .12, dark); B.cyl(.004, .004, .05, .03, .012, .03, steel, { rz: 1.1 }); guard(B); scope(B, .11, .068, .16, .018); sight = .068; muzzle = .71; }
    if (id === 'express') { stock(B, 0x5a2f1a, { fore: .28 }); B.box(.05, .06, .15, 0, .01, .07, 0x8e8f88); for (const q of [-1, 1]) B.cyl(.0125, .015, .6, .014 * q, .024, .44, steel, rz); irons(B, .066, .26, .72, .034, { v: 1, w: .025, c: 0xf6efd8 }); B.loft([{ p: [0, 0, .2], rx: .028, ry: .02, c: 0x5a2f1a }, { p: [0, .002, .44], rx: .024, ry: .015, c: 0x5a2f1a }], { seg: 8 }); guard(B); sight = .066; muzzle = .75; }
    if (id === 'palanca') { stock(B, wood2, { fore: .15 }); B.box(.036, .07, .2, 0, .005, .08, brass); B.cyl(.011, .013, .58, 0, .028, .46, steel, rz); B.cyl(.01, .01, .5, 0, .003, .42, steel, rz); B.loft([{ p: [0, .012, .19], rx: .022, ry: .026, c: wood2 }, { p: [0, .012, .42], rx: .02, ry: .024, c: wood2 }], { seg: 8 }); B.torus(.032, .005, 0, -.06, .01, steel, { ry: Math.PI / 2, sx: 1.5 }); irons(B, .066, .22, .73, .04, { w: .019 }); sight = .066; muzzle = .76; }
    if (id === 'ballesta') { stock(B, 0x35392b, { fore: .5 }); B.box(.028, .03, .42, 0, .012, .28, dark); for (const q of [-1, 1]) { B.tube([[.02 * q, .015, .5], [.17 * q, .015, .47], [.3 * q, .015, .36]], .016, .008, dark); B.tube([[.3 * q, .02, .36], [0, .028, .1]], .002, .002, 0xe9e2d0, 0, { sub: 1 }); } B.torus(.04, .006, 0, .01, .56, steel, { sy: .8 }); B.cyl(.004, .004, .42, 0, .032, .33, 0xd8d2c2, rz); B.cyl(.001, .008, .04, 0, .032, .56, steel, rz); guard(B); scope(B, .1, .088, .16, .022); sight = .088; muzzle = .58; }
    if (id === 'arco') { B.loft([{ p: [0, -.06, .3], rx: .016, ry: .022, c: wood }, { p: [0, .06, .3], rx: .014, ry: .02, c: wood }], { seg: 8 }); for (const q of [-1, 1]) { B.tube([[0, .06 * q, .3], [0, .2 * q, .34], [0, .27 * q, .33]], .017, .013, 0x39402f); B.tube([[0, .27 * q, .33], [0, .4 * q, .27], [0, .5 * q, .16]], .014, .008, dark, 0, { flat: 1.6 }); B.cyl(.035, .035, .014, 0, .5 * q, .15, steel, { rz: Math.PI / 2, seg: 14 }); B.tube([[0, .5 * q, .12], [0, 0, -.12]], .002, .002, 0xefe8d8, 0, { sub: 1 }); } B.cyl(.0035, .0035, .72, 0, .02, .22, 0xe4ddca, rz); B.cyl(.001, .008, .04, 0, .02, .6, steel, rz); for (let i = 0; i < 3; i++) B.box(.002, .022, .07, 0, .02, -.08, i ? 0xff6a13 : 0xf4f0e4, { m: new THREE.Matrix4().makeRotationZ(i * TAU / 3).setPosition(0, .02, -.08).multiply(M(0, .012, 0)) }); B.torus(.03, .0026, .06, .09, .33, dark, { seg: 24 }); B.box(.045, .006, .01, .02, .055, .33, dark); [[0, 0x7dff5a], [-.009, 0xffd23a], [-.018, 0xff4a2a]].forEach(([y, c], i) => { B.box(.03, .0014, .0014, .076, .09 + y, .33, 0x9a9a92); B.ball(.0032, .0032, .0032, .06, .09 + y, .327, c, { ws: 8, hs: 6 }); }); sight = .09; sx = .06; muzzle = .62; }
    wCache[id] = { g: B.build(), sight, muzzle, sx };
  }
  const c = wCache[id], m = new THREE.Mesh(c.g, wMat); m.castShadow = true; m.userData = { sight: c.sight, muzzle: c.muzzle, sx: c.sx }; return m;
}
export function setWeapon(h, id) { if (h.wid === id) return; h.wid = id; if (h.weapon) h.hold.remove(h.weapon); h.weapon = makeWeapon(id); h.hold.add(h.weapon); }
