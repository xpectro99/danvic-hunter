import { V, px, py } from './vista.js';
import { clamp, hyp } from './util.js';
/* Entrada unificada: tactil, teclado+raton y mando Xbox 360. I.mx/my mover, I.lx/ly giro acumulado, I.hold/I.hit botones */
export const I = { mx: 0, my: 0, lx: 0, ly: 0, hold: {}, hits: new Set(), dev: 'touch', active: false, wheel: 0, stick: 0 };
const kb = {}, tb = {}, pb = {}; let S, canvas, joy = null, look = null, base, knob, layer, pad = null, padPrev = [], navT = 0;
export const hit = k => I.hits.has(k), held = k => !!(kb[k] || tb[k] || pb[k]);
export const press = k => I.hits.add(k);
const KEY = { KeyW: 'up', ArrowUp: 'up', KeyS: 'dn', ArrowDown: 'dn', KeyA: 'lt', ArrowLeft: 'lt', KeyD: 'rt', ArrowRight: 'rt', ShiftLeft: 'run', KeyC: 'crouch', ControlLeft: 'crouch', KeyR: 'reload', KeyE: 'next', KeyQ: 'prev', KeyF: 'act', KeyG: 'call', KeyV: 'sense', KeyT: 'view', KeyZ: 'ping', KeyB: 'chat', KeyP: 'pause', Escape: 'pause', Space: 'jump', Enter: 'fire' };
const PADB = { 0: 'act', 1: 'crouch', 2: 'reload', 3: 'next', 4: 'call', 5: 'sense', 6: 'aim', 7: 'fire', 8: 'chat', 9: 'pause', 10: 'run', 11: 'ping', 12: 'ping', 13: 'view', 14: 'zout', 15: 'zin' };
export function setDev(d) { if (I.dev !== d) { I.dev = d; document.body.dataset.dev = d; dispatchEvent(new Event('devchange')); } }
export function initInput(settings, cv) {
  S = settings; canvas = cv; layer = document.getElementById('touch'); base = document.getElementById('joy'); knob = base.querySelector('b'); const coarse = matchMedia('(pointer: coarse)').matches; I.dev = ''; setDev(coarse ? 'touch' : 'kb');
  addEventListener('keydown', e => { if (e.code === 'Escape' && !I.active && !e.repeat) { back(); return; } if (e.target.tagName === 'INPUT') return; const k = KEY[e.code]; setDev('kb'); if (/^Digit\d$/.test(e.code)) I.hits.add('w' + (e.code[5] === '0' ? 10 : e.code[5])); if (e.code === 'Minus') I.hits.add('w11'); if (!k) return; if (I.active) e.preventDefault(); if (!kb[k]) I.hits.add(k); kb[k] = 1; });
  addEventListener('keyup', e => { const k = KEY[e.code]; if (k) kb[k] = 0; }); addEventListener('blur', () => { for (const k in kb) kb[k] = 0; clearTouch(); });
  // Raton: se escucha en toda la ventana porque el marcador tapa el lienzo
  const lock = () => { if (document.pointerLockElement !== canvas) canvas.requestPointerLock?.()?.catch?.(() => { }); };
  addEventListener('pointerdown', e => {
    if (!I.active || e.pointerType !== 'mouse') return; const ui = e.target.closest?.('button,input,#chat'), tb0 = e.target.closest?.('#touch');
    if (e.button === 0 && ((ui && !(tb0 && !S.forceTouch)) || (tb0 && S.forceTouch))) return; e.preventDefault(); setDev('kb'); lock(); mouseBtn(e.button, 1);
  }, true);
  const mouseBtn = (b, d) => { const k = b === 0 ? 'fire' : b === 2 ? 'aim' : b === 1 ? 'ping' : null; if (!k) return; if (d && !kb[k]) I.hits.add(k); kb[k] = d; };
  addEventListener('mousedown', e => { if (I.active && I.dev === 'kb' && !e.target.closest?.('button,input')) { e.preventDefault(); mouseBtn(e.button, 1); } }); // segundo boton con el primero pulsado
  addEventListener('mouseup', e => mouseBtn(e.button, 0));
  addEventListener('mousemove', e => { if (!I.active || I.dev !== 'kb') return; if (document.pointerLockElement === canvas || e.buttons) { I.lx += clamp(e.movementX, -200, 200) * .0021 * S.sens; I.ly += clamp(e.movementY, -200, 200) * .0021 * S.sens; } });
  addEventListener('wheel', e => { if (I.active) I.wheel += Math.sign(e.deltaY); }, { passive: true }); addEventListener('contextmenu', e => e.preventDefault()); for (const g of ['gesturestart', 'dblclick']) addEventListener(g, e => e.preventDefault(), { passive: false });
  document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && I.active && I.dev === 'kb' && !I.noAuto) I.hits.add('pause'); });
  // --- Tactil: palanca flotante en un lado, giro en el otro, y botones que tambien permiten apuntar arrastrando
  layer.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && !S.forceTouch) return; e.preventDefault(); setDev('touch'); const w = V.w, x = S.lefty ? w - px(e) : px(e), b = e.target.closest?.('[data-b]');
    if (b) { const k = b.dataset.b; b.setPointerCapture(e.pointerId); b.classList.add('on'); if (!tb[k]) I.hits.add(k); tb[k] = 1; b._id = e.pointerId; b._x = px(e); b._y = py(e); if (navigator.vibrate && S.vib) navigator.vibrate(8); return; }
    if (x < w * .44) { if (joy) return; joy = { id: e.pointerId, x: px(e), y: py(e) }; base.style.left = px(e) + 'px'; base.style.top = py(e) + 'px'; base.classList.add('on'); knob.style.transform = ''; }
    else if (!look) look = { id: e.pointerId, x: px(e), y: py(e) };
    layer.setPointerCapture?.(e.pointerId);
  });
  const mv = e => {
    if (joy && e.pointerId === joy.id) { const R = 56 * S.btn; let dx = px(e) - joy.x, dy = py(e) - joy.y; const d = hyp(dx, dy); if (d > R * 1.45) { const k = (d - R * 1.45) / d; joy.x += dx * k; joy.y += dy * k; base.style.left = joy.x + 'px'; base.style.top = joy.y + 'px'; dx = px(e) - joy.x; dy = py(e) - joy.y; } const m = Math.max(1, hyp(dx, dy) / R); dx /= m; dy /= m; knob.style.transform = `translate(${dx}px,${dy}px)`; const q = hyp(dx, dy) / R, z = q < .14 ? 0 : (q - .14) / .86 / q; joy.vx = dx / R * z; joy.vy = dy / R * z; joy.run = d > R * 1.25; base.classList.toggle('run', joy.run); return; }
    if (look && e.pointerId === look.id) { turn(px(e) - look.x, py(e) - look.y); look.x = px(e); look.y = py(e); return; }
    const b = e.target.closest?.('[data-b]'); if (b && b._id === e.pointerId && (b.dataset.b === 'fire' || b.dataset.b === 'aim')) { turn(px(e) - b._x, py(e) - b._y); b._x = px(e); b._y = py(e); }
  };
  const turn = (dx, dy) => { const a = Math.min(2.1, 1 + Math.max(0, hyp(dx, dy) - 5) * .045), k = .0049 * S.sens * a; I.lx += dx * k; I.ly += dy * k * .85; };
  const up = e => { if (joy && e.pointerId === joy.id) { joy = null; base.classList.remove('on', 'run'); knob.style.transform = ''; base.style.left = base.style.top = ''; } if (look && e.pointerId === look.id) look = null; const b = e.target.closest?.('[data-b]'); if (b && b._id === e.pointerId) { if (e.type === 'pointercancel' && b.dataset.b === 'fire') I.anula = true; tb[b.dataset.b] = 0; b._id = null; b.classList.remove('on'); } };
  layer.addEventListener('pointermove', mv); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) layer.addEventListener(n, up); document.addEventListener('touchmove', e => { if (I.active) e.preventDefault(); }, { passive: false });
  addEventListener('gamepadconnected', e => { if (e.gamepad.mapping !== 'standard' && !/xbox|xinput|360|045e/i.test(e.gamepad.id)) return; pad = e.gamepad.index; dispatchEvent(new CustomEvent('padon', { detail: e.gamepad.id })); }); addEventListener('gamepaddisconnected', e => { if (e.gamepad.index !== pad) return; pad = null; for (const k in pb) pb[k] = 0; });
}
export function clearTouch() { if (tb.fire) I.anula = true; for (const k in tb) tb[k] = 0; for (const k in kb) kb[k] = 0; joy = look = null; base?.classList.remove('on', 'run'); document.querySelectorAll('#touch .on').forEach(b => { b.classList.remove('on'); b._id = null; }); }
export const touchLooking = () => !!look;
export function rumble(a, ms) { if (!S.vib) return; if (I.dev === 'pad' && pad !== null) navigator.getGamepads()[pad]?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: a, weakMagnitude: a * .7 })?.catch?.(() => { }); else if (I.dev === 'touch' && navigator.vibrate) navigator.vibrate(ms * .35 | 0); }
const dz = v => Math.abs(v) < .16 ? 0 : (v - Math.sign(v) * .16) / .84;
export function pollInput(dt) {
  let mx = (kb.rt ? 1 : 0) - (kb.lt ? 1 : 0), my = (kb.dn ? 1 : 0) - (kb.up ? 1 : 0); const l = hyp(mx, my); if (l > 1) { mx /= l; my /= l; } if (joy) { mx = joy.vx || 0; my = joy.vy || 0; } I.stickRun = !!joy?.run; I.stick = 0;
  const gs = navigator.getGamepads?.() || [], ok = q => q && q.connected && (q.mapping === 'standard' || /xbox|xinput|360|045e/i.test(q.id)), g = pad !== null && ok(gs[pad]) ? gs[pad] : [...gs].find(ok); // volantes y pedales se ignoran
  if (g) {
    pad = g.index; const dn = {}, a = g.axes, x = dz(a[0] || 0), y = dz(a[1] || 0), rx = dz(a[2] || 0), ry = dz(a[3] || 0); g.buttons.forEach((b, i) => { const d = b.pressed || b.value > .35, k = PADB[i]; if (d) setDev('pad'); if (d && !padPrev[i]) { if (I.active) k && I.hits.add(k); else menuPad(i); } padPrev[i] = d; if (k && I.active) dn[k] = dn[k] || d; });
    if (I.active) for (const k in dn) pb[k] = dn[k]; else for (const k in pb) pb[k] = 0;
    if (x || y || rx || ry) setDev('pad'); if (x || y) { mx = x; my = y; } I.stick = hyp(rx, ry); const c = v => Math.sign(v) * Math.pow(Math.abs(v), 1.7); I.lx += c(rx) * dt * 3.4 * S.sens; I.ly += c(ry) * dt * 2.3 * S.sens;
    if (!I.active) { navT -= dt; if (hyp(x, y) > .5) { if (navT <= 0) { nav(Math.abs(x) > Math.abs(y) ? [Math.sign(x), 0] : [0, Math.sign(y)]); navT = .24; } } else navT = 0; }
  }
  I.mx = mx; I.my = my;
}
export function endFrame() { I.hits.clear(); I.lx = I.ly = 0; I.wheel = 0; }
/* Pantalla visible que esta por encima, y volver atras en ella */
export const topScreen = () => [...document.querySelectorAll('.screen.show')].sort((a, b) => (+getComputedStyle(a).zIndex) - (+getComputedStyle(b).zIndex)).pop();
const back = () => topScreen()?.querySelector('[data-back]')?.click();
/* Navegacion de menus con el mando */
function menuPad(i) { if (i === 0) { const e = document.activeElement; if (e && e !== document.body && e.offsetParent) e.click(); else nav([0, 1]); } else if (i === 1) back(); else if (i === 9) { if (document.querySelector('#pause.show')) back(); else document.querySelector('.screen.show [data-main]')?.click(); } else if (i >= 12) nav([[0, -1], [0, 1], [-1, 0], [1, 0]][i - 12]); }
export function nav([dx, dy]) {
  const top = topScreen(); if (!top) return; const all = [...top.querySelectorAll('button,input,select')].filter(b => b.offsetParent && !b.disabled), cur = document.activeElement; if (!all.includes(cur)) { (top.querySelector('[data-main]') || all[0])?.focus(); return; }
  if (cur.type === 'range' && dx) { cur.value = +cur.value + dx * (+cur.step || 1); cur.dispatchEvent(new Event('input', { bubbles: true })); return; }
  const r = cur.getBoundingClientRect(), cx = r.x + r.width / 2, cy = r.y + r.height / 2; let best, bs = 1e9; for (const b of all) { if (b === cur) continue; const q = b.getBoundingClientRect(), x = q.x + q.width / 2 - cx, y = q.y + q.height / 2 - cy, f = x * dx + y * dy, s = Math.abs(x * dy) + Math.abs(y * dx); if (f < 6) continue; const sc = f + s * 2.4; if (sc < bs) { bs = sc; best = b; } } if (best) { best.focus(); best.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
}
