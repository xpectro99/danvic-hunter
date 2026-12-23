import * as THREE from 'three';
import { Game } from './game.js';
import { UI } from './ui.js';
import { initInput, I } from './input.js';
import { Net } from './net.js';
import { S, Store } from './store.js';
import { QUALITY } from './data.js';
import { Audio } from './audio.js';
import { V, mide } from './vista.js';
import { Sala } from './sala.js';
const cv = document.getElementById('gl'); let r;
try { r = new THREE.WebGLRenderer({ canvas: cv, antialias: S.q > 0, powerPreference: 'high-performance' }); } catch { document.getElementById('nogl').hidden = false; }
if (r) {
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.type = THREE.PCFShadowMap; const g = new Game(r); let dyn = 1;
  const movil = matchMedia('(pointer: coarse)'), gira = () => (movil.matches || I.dev === 'touch') && innerHeight > innerWidth; // en el movil, siempre horizontal: menu y partida, tambien con mando
  const size = window.dvResize = () => { mide(gira()); const w = V.w, h = V.h; r.setPixelRatio(Math.min(devicePixelRatio || 1, QUALITY[S.q].pr) * dyn); r.setSize(w, h, false); g.cam.aspect = w / h; g.cam.updateProjectionMatrix(); if (g.w) g.w.pmat.uniforms.px.value = h * r.getPixelRatio() * .9; };
  addEventListener('resize', size); addEventListener('orientationchange', () => setTimeout(size, 300));
  initInput(S, cv); Net.cb = { link: () => { if (g.state !== 'menu') g.linked(); }, unlink: () => { if (g.state !== 'menu') g.unlinked(); }, msg: o => g.msg(o), lost: () => { UI.toMenu(); UI.toast('Otro jugador tenía ya ese personaje'); } }; Net.status = () => ({ map: g.map, mode: g.mode, caza: g.caza, dif: g.dif }); UI.init(g); size();
  let t0 = performance.now(), slow = 0, fast = 0, avg = 16; const frame = t => { requestAnimationFrame(frame); let ms = t - t0; if (ms <= 0) return; t0 = t; const dt = Math.min(.05, ms / 1000); g.update(dt); if (gira() !== V.g) size(); const sl = Sala.frame(dt, g.cam.aspect), v = sl || g; r.render(v.scene, v.cam); // resolucion dinamica: baja un poco si el movil no llega
    if (ms < 200) avg += (ms - avg) * .05; if (avg > 34) slow += dt; else slow = 0; if (avg < 18) fast += dt; else fast = 0; if (slow > 2 && dyn > .6) { dyn = Math.max(.6, dyn - .12); slow = 0; size(); } if (fast > 12 && dyn < 1) { dyn = Math.min(1, dyn + .08); fast = 0; size(); } };
  requestAnimationFrame(frame); document.addEventListener('visibilitychange', () => { Audio.suspend(document.hidden); if (document.hidden && g.state === 'play' && !Net.linked && !g.paused) UI.pause(true); }); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); });
  let wl; const lock = async () => { try { if (I.active && !wl) { wl = await navigator.wakeLock?.request('screen'); wl?.addEventListener('release', () => wl = null); } } catch { } }; setInterval(lock, 4000); if (/[?&]debug/.test(location.search)) window.DV = { Sala, Store, g, S, UI, Net, I, r, THREE };
}
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
