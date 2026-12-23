import { Peer } from 'peerjs';
/* Online sin servidor propio.
   La web es estatica (GitHub Pages): los moviles se encuentran entre ellos con servicios publicos.
   - Reserva: cada personaje es un identificador unico en PeerJS y ademas quien lo tiene "late" cada segundo en MQTT.
   - Datos: primero WebRTC directo; si la red no deja (4G/5G), por el repetidor MQTT. Basta con que funcione uno. */
const APP = 'danvic-hunter-v1', OTHER = { daniel: 'victor', victor: 'daniel' };
const clean = s => (s || 'DANVIC').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12) || 'DANVIC';
const pid = (room, ch) => `${APP}-${clean(room)}-${ch}`.toLowerCase();
const Q = new URLSearchParams(location.search), OPT = Q.has('peer') ? (([host, port]) => ({ host, port: +port, path: '/', secure: false }))(Q.get('peer').split(':')) : {};
const token = () => { let t = sessionStorage.dvtoken; if (!t) { t = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2); sessionStorage.dvtoken = t; } return t; };

/* Cliente MQTT 3.1.1 minimo (QoS 0) sobre WebSocket */
const BROKERS = Q.has('mqtt') ? [Q.get('mqtt')] : ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
class Relay {
  constructor(url, topic, onMsg) { this.url = url; this.topic = topic; this.on = onMsg; this.ok = false; this.dead = false; this.seen = 0; this.enc = new TextEncoder(); this.dec = new TextDecoder(); this.open(); }
  open() {
    if (this.dead) return; let w; try { w = this.ws = new WebSocket(this.url, 'mqtt'); } catch { return; } w.binaryType = 'arraybuffer';
    w.onopen = () => this.pkt(0x10, [...this.str('MQTT'), 4, 2, 0, 30, ...this.str('dv' + Math.random().toString(36).slice(2, 12))]);
    w.onmessage = e => { const d = new Uint8Array(e.data); let i = 0; while (i < d.length) { const t = d[i++] >> 4; let l = 0, m = 1, b; do { b = d[i++]; l += (b & 127) * m; m *= 128; } while (b & 128); const p = d.subarray(i, i + l); i += l; if (t === 2 && p[1] === 0) { this.pkt(0x82, [0, 1, ...this.str(this.topic + '#'), 0]); clearInterval(this.pi); this.pi = setInterval(() => this.pkt(0xc0, []), 20000); } else if (t === 9) { this.ok = true; this.okT = Date.now(); } else if (t === 3) { const n = p[0] << 8 | p[1]; let o; try { o = JSON.parse(this.dec.decode(p.subarray(2 + n))); } catch { continue; } this.on(this, this.dec.decode(p.subarray(2, 2 + n)).slice(this.topic.length), o); } } };
    w.onclose = () => { this.ok = false; clearInterval(this.pi); if (!this.dead) setTimeout(() => this.open(), 2500); }; w.onerror = () => { };
  }
  str(s) { const b = this.enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; }
  pkt(h, body) { if (this.ws?.readyState !== 1) return; const l = []; let n = body.length; do { let b = n % 128; n = n / 128 | 0; if (n) b |= 128; l.push(b); } while (n); this.ws.send(new Uint8Array([h, ...l, ...body])); }
  pub(sub, o) { if (this.ok) this.pkt(0x30, [...this.str(this.topic + sub), ...this.enc.encode(JSON.stringify(o))]); }
  close() { this.dead = true; clearInterval(this.pi); try { this.ws?.close(); } catch { } }
}
const wait = ms => new Promise(r => setTimeout(r, ms)), FRESH = 4500;

export const Net = {
  on: false, ch: null, room: 'DANVIC', linked: false, via: '', conn: null, last: 0, byeT: 0, status: () => ({}), cb: {}, beats: {},
  /* --- Malla MQTT de la sala: latidos (l/personaje) y datos (m/personaje) --- */
  mesh(room) { room = clean(room); if (this.M?.room === room) return; this.unmesh(); this.beats = {}; this.M = { room, rs: BROKERS.map(u => new Relay(u, `${APP}/${room}/`, (r, t, o) => this.onRelay(r, t, o))) }; },
  unmesh() { this.M?.rs.forEach(r => r.close()); this.M = null; },
  get meshOk() { return !!this.M?.rs.some(r => r.ok && Date.now() - r.okT > 1600); },
  beat(ch) { const b = this.beats[ch]; return b && b.id !== token() && Date.now() - b.t < FRESH ? b : null; },
  onRelay(r, t, o) {
    const [k, ch] = t.split('/'); if (k === 'l') {
      if (o.free) { if (this.beats[ch]?.id === o.id) delete this.beats[ch]; return; } this.beats[ch] = { ...o, t: Date.now() };
      if (!this.on || o.id === token()) return; if (ch === this.ch) { const d = Date.now() - this.t0 - o.el, lose = Math.abs(d) < 1500 ? token() > o.id : d < 0; if (lose) { this.leave(); this.cb.lost?.(); } return; } // dos con el mismo personaje: se queda el primero
      r.seen = Date.now(); if (r.seen < this.byeT) return; if (this.linked) this.last = r.seen; else this.link('repetidor');
    } else if (k === 'm' && this.on && ch === OTHER[this.ch]) { r.seen = Date.now(); this.recv(o); }
  },
  relayBest() { return this.M?.rs.filter(r => r.ok).sort((a, b) => (Date.now() - b.seen < 3000) - (Date.now() - a.seen < 3000))[0]; },

  /* Avisa de que personajes estan libres: cb(ch, undefined | null (libre) | {busy, info}) */
  watch(room, cb) {
    this.unwatch(); this.mesh(room); const W = this.w = { dead: false, peer: {}, out: {}, ch: {} }, p = W.p = new Peer(OPT);
    const ask = ch => { if (W.dead || p.disconnected || p.destroyed) return; const c = p.connect(pid(room, ch), { serialization: 'json', reliable: true, metadata: { probe: 1 } }); if (!c) return; W.ch[ch] = c; let done = false; const fin = v => { if (done || W.dead) return; done = true; clearTimeout(tm); if (v !== undefined) W.peer[ch] = v; try { c.close(); } catch { } setTimeout(() => ask(ch), v ? 5000 : 2500); }; const tm = setTimeout(() => fin(c.peerConnection?.remoteDescription ? { busy: true } : W.peer[ch] ?? null), 3500); c.on('data', d => fin({ busy: true, info: d })); c.fin = fin; };
    p.on('open', () => { ask('daniel'); ask('victor'); }); p.on('error', e => { if (e.type === 'peer-unavailable') W.ch[/-daniel/.test(e.message) ? 'daniel' : 'victor']?.fin(null); }); p.on('disconnected', () => { if (!W.dead) setTimeout(() => { if (!W.dead && !p.destroyed) try { p.reconnect(); } catch { } }, 2000); });
    const t0 = Date.now(); W.iv = setInterval(() => { for (const ch of ['daniel', 'victor']) { const b = this.beat(ch), v = b ? { busy: true, info: b.info } : W.peer[ch] ? W.peer[ch] : W.peer[ch] === null || this.meshOk ? null : undefined, j = JSON.stringify(v) ?? '?'; if (W.out[ch] !== j) { W.out[ch] = j; cb(ch, v); } } if (Date.now() - t0 > 9000 && !p.open && !this.meshOk) cb('error'); }, 300);
  },
  unwatch() { if (this.w) { this.w.dead = true; clearInterval(this.w.iv); this.w.p.destroy(); this.w = null; } },
  off() { this.unwatch(); if (!this.on) this.unmesh(); },

  /* Reserva el personaje: solo resuelve si nadie lo tiene. Vale con que responda uno de los dos servicios */
  async claim(room, ch) {
    this.unwatch(); this.leave(); this.mesh(room); this.room = clean(room);
    const viaPeer = new Promise(res => { let set = false; const p = this.peer = new Peer(pid(room, ch), { ...OPT, token: token() }), fin = v => { if (set) return; set = true; clearTimeout(tm); if (v !== 'ok') { p.destroy(); if (this.peer === p) this.peer = null; } res(v); }, tm = setTimeout(() => fin('down'), 6000);
      p.on('open', () => fin('ok')); p.on('error', e => { if (!set) return fin(e.type === 'unavailable-id' ? 'taken' : 'down'); if (e.type === 'peer-unavailable') this.dialing = null; });
      p.on('disconnected', () => { if (this.peer === p) setTimeout(() => { if (this.peer === p && !p.destroyed) try { p.reconnect(); } catch { } }, 1500); });
      p.on('connection', c => { if (c.metadata?.probe) { c.on('open', () => { c.send(this.status()); setTimeout(() => c.close(), 1500); }); return; } if (!this.on || c.peer !== pid(this.room, OTHER[this.ch])) { c.close(); return; } this.hook(c); }); });
    const viaMesh = (async () => { for (let i = 0; i < 50; i++) { if (this.beat(ch)) return 'taken'; if (this.meshOk) return 'ok'; await wait(100); } return 'down'; })();
    const [a, b] = await Promise.all([viaPeer, viaMesh]); if (a === 'taken' || b === 'taken' || (a === 'down' && b === 'down')) { const p = this.peer; this.peer = null; p?.destroy(); throw a === 'taken' || b === 'taken' ? 'unavailable-id' : 'network'; }
    this.ch = ch; this.on = true; this.t0 = Date.now(); this.dialing = null; this.byeT = 0; clearInterval(this.iv); this.iv = setInterval(() => this.loop(), 1000); this.loop();
  },
  hook(c) { c.on('open', () => { if (!this.on) { c.close(); return; } if (this.conn && this.conn !== c) { const o = this.conn; this.conn = null; o.close(); } this.conn = c; this.dialing = null; this.link('directa'); }); c.on('data', d => { if (this.conn === c) this.recv(d); }); const cl = () => { if (this.dialing === c) this.dialing = null; if (this.conn === c) { this.conn = null; if (this.on && this.beat(OTHER[this.ch]) && Date.now() > this.byeT) this.via = 'repetidor'; else this.unlink(); } }; c.on('close', cl); c.on('error', cl); },
  loop() {
    if (!this.on) return; const n = Date.now(); this.M?.rs.forEach(r => r.pub('l/' + this.ch, { id: token(), el: n - this.t0, info: this.status() }));
    if (this.ch === 'victor' && !this.conn && this.peer?.open && (!this.dialing || n - this.dialT > 9000)) { try { this.dialing?.close(); } catch { } this.dialT = n; this.dialing = this.peer.connect(pid(this.room, 'daniel'), { serialization: 'json', reliable: true }); if (this.dialing) this.hook(this.dialing); }
    if (this.linked && n - this.last > 7000) { const c = this.conn; this.conn = null; c?.close(); this.unlink(); }
  },
  link(via) { this.last = Date.now(); const was = this.linked; this.linked = true; this.via = via; if (!was) this.cb.link?.(via); },
  unlink() { if (!this.linked) return; this.linked = false; this.via = ''; this.cb.unlink?.(); },
  recv(d) { if (d.k === 'bye') { this.byeT = Date.now() + 1500; delete this.beats[OTHER[this.ch]]; this.unlink(); return; } if (Date.now() < this.byeT) return; if (!this.linked) this.link(this.conn ? 'directa' : 'repetidor'); this.last = Date.now(); this.cb.msg?.(d); },
  send(o) { if (!this.linked) return; if (this.conn?.open) this.conn.send(o); else this.relayBest()?.pub('m/' + this.ch, o); },
  get rate() { return this.via === 'directa' ? 1 / 15 : 1 / 8; },
  bye() { if (!this.on) return; if (this.conn?.open) this.conn.send({ k: 'bye' }); this.M?.rs.forEach(r => { r.pub('m/' + this.ch, { k: 'bye' }); r.pub('l/' + this.ch, { id: token(), free: 1 }); }); },
  leave() { this.bye(); clearInterval(this.iv); this.on = false; this.linked = false; this.via = ''; const p = this.peer; this.peer = this.conn = this.dialing = null; if (p) setTimeout(() => p.destroy(), 80); }
};
addEventListener('pagehide', () => { if (Net.on) { Net.bye(); Net.peer?.destroy(); } });
