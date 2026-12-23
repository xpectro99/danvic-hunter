/* Pantalla logica del juego. En partida, con el movil en vertical (giro bloqueado o iPhone), todo se dibuja girado 90 grados: siempre horizontal */
export const V = { g: false, w: innerWidth, h: innerHeight };
export const px = e => V.g ? e.clientY : e.clientX, py = e => V.g ? innerWidth - e.clientX : e.clientY;
export function mide(g) {
  V.g = g; V.w = g ? innerHeight : innerWidth; V.h = g ? innerWidth : innerHeight; const d = document.documentElement, c = d.classList;
  c.toggle('gira', g); c.toggle('vert', V.h > V.w); c.toggle('bajo', V.w > V.h && V.h <= 430); c.toggle('corto', V.w > V.h && V.w < 640); d.style.setProperty('--vw', V.w / 100 + 'px'); d.style.setProperty('--vh', V.h / 100 + 'px');
}
