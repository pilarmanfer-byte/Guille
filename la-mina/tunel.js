'use strict';
// Dibujo del túnel en perspectiva, la vagoneta y las escenas de caída.
const MINAS = [
  { n: 'Cueva Turquesa', c: '#1b7075', r: [38, 128, 130], f: [8, 34, 40], a: '#ff7fa8', g: 0, p: 'el Rubí' },
  { n: 'Cueva de Hielo', c: '#2f74b5', r: [74, 140, 196], f: [14, 38, 74], a: '#d8f6ff', g: 1, p: 'el Zafiro' },
  { n: 'Cueva del Musgo', c: '#4f7d2c', r: [98, 138, 58], f: [22, 40, 18], a: '#ffb52e', g: 2, p: 'la Esmeralda' },
  { n: 'Cueva del Desierto', c: '#c26a2d', r: [205, 122, 62], f: [74, 26, 22], a: '#38d6c4', g: 3, p: 'el Topacio' },
  { n: 'Cueva Violeta', c: '#7a3f9e', r: [134, 80, 168], f: [38, 16, 58], a: '#9dff8a', g: 4, p: 'la Amatista' },
  { n: 'Cueva de Lava', c: '#b3282d', r: [172, 58, 50], f: [52, 10, 18], a: '#ffb02e', g: 5, p: 'el Diamante' }
];
const IMG = {};
for (const id of [...PJ.map(p => p.id), 'sol', 'palo', 'dientes', 'triangulo', 'redondo']) { const i = IMG[id] = new Image(); i.src = `sprites/${id}.png`; }
const GIMG = GEMAS.map((_, i) => { const m = new Image(); m.src = 'data:image/svg+xml,' + encodeURIComponent(gemaTxt(i)); return m; });
const calma = matchMedia('(prefers-reduced-motion:reduce)').matches;
const lim = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const suave = x => { x = lim(x); return x * x * (3 - 2 * x); };
const azar = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const PASO = 2, LEJOS = 30, PTS = 10, CARRO = 6, FONDO = 9;

class Tunel {
  constructor(cv) { this.cv = cv; this.x = cv.getContext('2d'); this.W = this.H = 0; }
  mide() {
    const w = this.cv.clientWidth, h = this.cv.clientHeight; if (!w || !h) return false;
    const q = Math.min(devicePixelRatio || 1, 1.75);
    if (w !== this.W || h !== this.H || q !== this.q) { this.W = w; this.H = h; this.q = q; this.cv.width = w * q; this.cv.height = h * q; this.f = Math.min(h * .8, w * 1.15); this.hor = h * .3; this.vin = null; }
    this.x.setTransform(q, 0, 0, q, 0, 0); return true;
  }
  // curva de la vía; se endereza al salir y al llegar al cruce
  curva(z, s) { const e = suave(z / 20) * suave((s.largo - 12 - z) / 28); return e * (6 * Math.sin(z * .055 + s.semilla) + 2.500 * Math.sin(z * .13)) * (calma ? .3 : 1); }
  P(x, y, z) {
    const s = this.s, dz = Math.max(.7, z - s.cam), k = this.f / dz;
    return [this.W / 2 + (x + this.curva(z, s) - this.c0 - this.c1 * dz - s.camx) * k, this.hor + (s.alto - y) * k, k];
  }
  boca(s) { // x de cada boca según el ancho de la pantalla
    const d = FONDO + CARRO + 1, m = Math.min(8, .315 * this.W * d / this.f);
    return s.bocas === 1 ? [0] : s.bocas === 2 ? [-m * .85, m * .85] : [-m, 0, m];
  }
  ancho(z) { return 1 + (this.s.tipo === 'fork' ? 1.05 : .35) * suave((z - this.s.largo + 11) / 9); }
  col(k, t) { const { r, f } = this.t; return `rgb(${[0, 1, 2].map(i => lim((r[i] * (1 - t) * k + f[i] * t) | 0, 0, 255)).join()})`; }
  poli(p, c) { const x = this.x; x.fillStyle = c; x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); x.fill(); }
  linea(a, b, w, c) { const x = this.x; x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
  sprite(id, px, py, h, giro = 0) { const i = IMG[id]; if (!i.complete || !i.naturalWidth) return; const w = h * i.naturalWidth / i.naturalHeight, x = this.x; x.save(); x.translate(px, py); x.rotate(giro); x.drawImage(i, -w / 2, -h, w, h); x.restore(); }
  arco(k, z) { // puntos de la sección del túnel
    const w = this.ancho(z), p = [];
    for (let j = 0; j <= PTS; j++) { const a = Math.PI * j / PTS, r = 1 + (azar(k * 7 + this.s.semilla * 100 | 0, j) - .5) * .28; p.push(this.P(-Math.cos(a) * 5.6 * w * r, Math.pow(Math.sin(a), .8) * 7 * (1 + (w - 1) * .45) * r, z)); }
    return p;
  }
  dibuja(s, t) {
    if (!this.mide()) return; this.s = s; this.t = MINAS[s.mina]; const x = this.x, { W, H } = this;
    this.c0 = this.curva(s.cam, s); this.c1 = (this.curva(s.cam + .5, s) - this.c0) * 2;
    x.save(); if (s.temblor > 0 && !calma) x.translate((Math.random() - .5) * 14 * s.temblor, (Math.random() - .5) * 14 * s.temblor);
    x.fillStyle = this.col(1, 1); x.fillRect(-20, -20, W + 40, H + 40);
    const zf = s.largo + FONDO, k0 = Math.floor(s.cam / PASO), bx = this.boca(s), carroZ = s.cam + CARRO + (s.extra || 0);
    let kN = k0 + LEJOS; if (kN * PASO > zf) { kN = Math.ceil(zf / PASO); this.muro(s, zf, bx, t); }
    let sup = this.arco(kN, Math.min(kN * PASO, zf));
    for (let k = kN - 1; k >= k0; k--) {
      const z = k * PASO, z2 = Math.min(z + PASO, zf), inf = this.arco(k, z), n = Math.pow(lim((z - s.cam) / (LEJOS * PASO)), .75), ab = s.tipo === 'fork' && z >= s.largo;
      for (let j = 0; j < PTS; j++) this.poli([inf[j], inf[j + 1], sup[j + 1], sup[j]], this.col(.6 + .5 * (j / PTS) + .28 * azar(k, j + 20), n));
      const a = this.P(-14, 0, z), b = this.P(14, 0, z), c = this.P(14, 0, z2), d = this.P(-14, 0, z2);
      const fl = ab ? this.col(.12, .55) : this.col(.62 + .14 * azar(k, 50), n * .9);
      this.poli([inf[0], inf[PTS], sup[PTS], sup[0]], fl);
      if (s.tipo === 'fork' && k === Math.ceil(s.largo / PASO)) { const q = []; for (let i = 0; i <= 12; i++) { const u = -11 + i * 22 / 12; q.push(this.P(u, 0, z)); } for (let i = 12; i >= 0; i--) { const u = -11 + i * 22 / 12; q.push(this.P(u, -1.300 - 1.200 * azar(i, 3), z)); } this.poli(q, this.col(.42, .1)); }
      sup = inf; this.via(s, k, z, z2, ab ? bx : [0], ab, n);
      // cristales, vigas y faroles
      if (!(z > s.largo - 3)) for (const l of [-1, 1]) if (azar(k, l + 70) < .3) { const w = this.ancho(z) * 4.4 * l; for (let i = 0; i < 3; i++) { const q = w + (i - 1) * .6, hh = .8 + 1.6 * azar(k, i + 80), o = this.P(q, 0, z), u = this.P(q + (i - 1) * .4, hh, z); x.globalAlpha = 1 - n * .8; this.poli([[o[0] - .3 * o[2], o[1]], [u[0] - .22 * o[2], u[1] + .3 * o[2]], u, [o[0] + .3 * o[2], o[1]]], this.t.a); this.poli([o, u, [o[0] + .3 * o[2], o[1]]], '#0003'); x.globalAlpha = 1; } }
      if (k % 6 === 0 && z < s.largo - 8) {
        const m = 4.7, p1 = this.P(-m, 0, z), p2 = this.P(-m * .92, 5.2, z), p3 = this.P(m * .92, 5.2, z), p4 = this.P(m, 0, z), g = .5 * p1[2], c1 = `rgb(${[122, 74, 40].map((v, i) => v * (1 - n) + this.t.f[i] * n | 0)})`, c2 = `rgb(${[168, 108, 58].map((v, i) => v * (1 - n) + this.t.f[i] * n | 0)})`;
        this.linea(p1, p2, g, c1); this.linea(p4, p3, g, c2); this.linea([p2[0] - g, p2[1]], [p3[0] + g, p3[1]], g * 1.1, c2);
        const l = this.P(k % 12 ? 2.700 : -2.700, 4.2, z), r = l[2] * 2.400, gr = x.createRadialGradient(l[0], l[1], 0, l[0], l[1], r); gr.addColorStop(0, `rgba(255,226,140,${.75 * (1 - n)})`); gr.addColorStop(1, 'rgba(255,200,90,0)'); x.fillStyle = gr; x.fillRect(l[0] - r, l[1] - r, 2 * r, 2 * r);
        this.linea([l[0], l[1] - l[2] * .9], l, l[2] * .06, '#2a2234'); x.fillStyle = '#ffe9a8'; x.beginPath(); x.arc(l[0], l[1], l[2] * .26, 0, 7); x.fill();
      }
      for (const o of s.cosas) if (!o.ya && o.z >= z && o.z < z + PASO) this.cosa(o, t);
      if (s.tipo === 'fork' && s.largo + 5 >= z && s.largo + 5 < z + PASO) { // los dos guías del cruce
        const e = s.bocas === 2 ? 1.300 : bx[2] / 2, b1 = Math.abs(Math.sin(t * 2.600)) * .25; for (const [id, u, q] of [['triangulo', -e, b1], ['redondo', e, .25 - b1]]) { const p = this.P(u, -.6 + q, s.largo + 5); this.sprite(id, p[0], p[1], p[2] * 3.300); }
      }
      if (s.pj && carroZ >= z && carroZ < z + PASO) { let u = s.lado * 1.7; if (s.va >= 0) u += bx[s.va] * suave((carroZ - s.largo) / FONDO); const p = this.P(u, s.salto, carroZ), q = this.P(u, 0, carroZ); if (s.salto > .05) { x.fillStyle = '#0005'; x.beginPath(); x.ellipse(q[0], q[1], q[2] * 1.2, q[2] * .3, 0, 0, 7); x.fill(); } this.vagon(p[0], p[1], p[2], s.lado * .2, s.pj, t); }
    }
    for (const p of s.chispas) { x.globalAlpha = lim(p.v * 2); x.fillStyle = p.c; x.fillRect(p.x - 4, p.y - 4, 8, 8); } x.globalAlpha = 1;
    if (!this.vin) { this.vin = x.createRadialGradient(W / 2, H * .5, Math.min(W, H) * .35, W / 2, H * .5, Math.hypot(W, H) * .62); this.vin.addColorStop(0, 'rgba(0,0,0,0)'); this.vin.addColorStop(1, 'rgba(0,0,0,.5)'); }
    x.fillStyle = this.vin; x.fillRect(-20, -20, W + 40, H + 40); x.restore(); this.telon(s);
  }
  telon(s) { if (s.negro > 0) { this.x.globalAlpha = lim(s.negro); this.x.fillStyle = s.tipo === 'exit' && s.va >= 0 ? '#fff3c0' : '#0b0a10'; this.x.fillRect(0, 0, this.W, this.H); this.x.globalAlpha = 1; } }
  via(s, k, z, z2, ramas, ab, n) {
    const mz = [122, 74, 40].map((v, i) => v * (1 - n) + this.t.f[i] * n | 0), mt = [205, 214, 222].map((v, i) => v * (1 - n) + this.t.f[i] * n | 0);
    const cx = (m, q) => m * suave((q - s.largo) / FONDO);
    for (const m of ramas) {
      for (const o of [1, 0]) { const a = z + o * PASO / 2 + .15, b = a + .5; if (b > z2) continue; const u = cx(m, a);
        if (ab && o) for (const l of [-1, 1]) this.linea(this.P(u + l * .8, 0, a), this.P(u + l * 1.100, -7, a), this.P(0, 0, a)[2] * .16, `rgb(${mz.map(v => v * .6 | 0)})`);
        this.poli([this.P(u - 1.350, 0, a), this.P(u + 1.350, 0, a), this.P(u + 1.350, 0, b), this.P(u - 1.350, 0, b)], `rgb(${mz})`); }
      for (const l of [-.9, .9]) { const a = cx(m, z) + l, b = cx(m, z2) + l; this.poli([this.P(a - .1, .12, z), this.P(a + .1, .12, z), this.P(b + .1, .12, z2), this.P(b - .1, .12, z2)], `rgb(${mt})`); }
    }
  }
  muro(s, z, bx, t) {
    const x = this.x, k = this.P(0, 0, z)[2], n = lim((z - s.cam) / (LEJOS * PASO));
    this.poli([this.P(-16, -8, z), this.P(-16, 13, z), this.P(16, 13, z), this.P(16, -8, z)], this.col(.62, n));
    for (let i = 0; i < 16; i++) { const u = -13 + azar(i, 1) * 26, v = azar(i, 2) * 9; this.poli([this.P(u, v, z), this.P(u + 2 + azar(i, 3) * 2, v + .8, z), this.P(u + 1, v + 2.300, z)], this.col(i % 2 ? .72 : .54, n)); }
    if (s.tipo === 'fork') this.poli([this.P(-16, -8, z), this.P(-16, 0, z), this.P(16, 0, z), this.P(16, -8, z)], this.col(.3, n));
    for (const m of bx) {
      const o = this.P(m, 0, z), r = 2.2 * k, h = 1.500 * k, sol = s.tipo === 'exit';
      const forma = e => { x.beginPath(); x.moveTo(o[0] - r - e, o[1]); x.lineTo(o[0] - r - e, o[1] - h); x.arc(o[0], o[1] - h, r + e, Math.PI, 0); x.lineTo(o[0] + r + e, o[1]); x.closePath(); };
      if (sol) { const g = x.createRadialGradient(o[0], o[1] - h, 0, o[0], o[1] - h, r * 4); g.addColorStop(0, 'rgba(255,240,170,.95)'); g.addColorStop(1, 'rgba(255,220,120,0)'); x.fillStyle = g; x.fillRect(o[0] - r * 4, o[1] - h - r * 4, r * 8, r * 8); }
      forma(.38 * k); x.fillStyle = '#8f5526'; x.fill(); forma(0); x.fillStyle = sol ? '#bfeaff' : '#0b0a10'; x.fill();
      if (sol) { x.save(); forma(0); x.clip(); x.fillStyle = '#7ccb5a'; x.beginPath(); x.ellipse(o[0], o[1], r * 1.6, r * .6, 0, 0, 7); x.fill(); this.sprite('sol', o[0], o[1] - r * .35, r * 1.9, Math.sin(t) * .12); x.restore(); }
      if (s.tipo === 'gate') { x.save(); forma(0); x.clip(); const ab = r * 2 * suave(s.puerta || 0); for (const l of [-1, 1]) for (let i = 0; i < 3; i++) { x.fillStyle = i % 2 ? '#b77a3f' : '#a56a34'; x.fillRect(o[0] + (l < 0 ? -r + i * r / 3 - ab / 2 : i * r / 3 + ab / 2), o[1] - h - r, r / 3 - 1, h + r); } x.restore(); }
    }
    if (s.jefe) { const p = this.P(0, 5.200, z); this.sprite('dientes', p[0], p[1] + Math.sin(t * 2) * 4 + k * .5, k * 5, Math.sin(t * 1.500) * .05); }
  }
  cosa(o, t) {
    const x = this.x, p = this.P(o.x * 1.7, o.y, o.z), k = p[2];
    if (o.t === 'roca') { this.poli([[p[0] - 1.100 * k, p[1]], [p[0] - .8 * k, p[1] - .7 * k], [p[0] - .1 * k, p[1] - 1.050 * k], [p[0] + .7 * k, p[1] - .75 * k], [p[0] + 1.100 * k, p[1]]], '#8d8794'); this.poli([[p[0] - .1 * k, p[1] - 1.050 * k], [p[0] + .7 * k, p[1] - .75 * k], [p[0] + 1.100 * k, p[1]], [p[0] + .2 * k, p[1]]], '#5e5866'); return; }
    const g = GIMG[o.g], w = k * 1.050; x.save(); x.translate(p[0], p[1] - k * .8 + Math.sin(t * 4 + o.z) * k * .08); x.scale(calma ? 1 : .75 + .25 * Math.cos(t * 3 + o.z), 1); if (g.complete) x.drawImage(g, -w / 2, -w / 2, w, w); x.restore();
  }
  // vagoneta: caja de madera con cuatro ruedas redondas, como en el dibujo
  vagon(px, py, k, giro, pj, t) {
    const x = this.x; x.save(); x.translate(px, py); x.rotate(giro); x.scale(k, k); x.lineJoin = 'round'; x.strokeStyle = '#2a2234';
    x.fillStyle = '#5b3417'; x.fillRect(-1.050, -1.550, 2.100, .5);
    const i = IMG[pj.id], h = pj.h, w = i.naturalWidth ? h * i.naturalWidth / i.naturalHeight : 0; x.save(); x.beginPath(); x.rect(-4, -9, 8, 9 - .45); x.clip(); if (w) x.drawImage(i, -w / 2, -1.300 + pj.s - h + Math.sin(t * 9) * .04, w, h); x.restore();
    const rueda = (a, b, r) => { x.lineWidth = .1; x.fillStyle = '#9aa3ad'; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#2a2234'; x.beginPath(); x.arc(a, b, r * .25, 0, 7); x.fill(); };
    x.lineWidth = .1; x.fillStyle = '#e2a457'; x.beginPath(); x.moveTo(-1.250, -1.350); x.lineTo(1.250, -1.350); x.lineTo(1.050, -.25); x.lineTo(-1.050, -.25); x.closePath(); x.fill();
    x.fillStyle = '#0002'; x.beginPath(); x.moveTo(.2, -1.350); x.lineTo(1.250, -1.350); x.lineTo(1.050, -.25); x.lineTo(.4, -.25); x.fill();
    x.lineWidth = .05; x.strokeStyle = '#8f5526'; x.beginPath(); x.moveTo(-1.200, -1); x.lineTo(1.200, -1); x.moveTo(-1.130, -.62); x.lineTo(1.130, -.62); x.stroke();
    x.strokeStyle = '#2a2234'; x.lineWidth = .1; x.beginPath(); x.moveTo(-1.250, -1.350); x.lineTo(1.250, -1.350); x.lineTo(1.050, -.25); x.lineTo(-1.050, -.25); x.closePath(); x.stroke();
    x.fillStyle = '#9aa3ad'; x.fillRect(-1.350, -1.500, 2.700, .24); x.strokeRect(-1.350, -1.500, 2.700, .24);
    rueda(-1.050, -.28, .33); rueda(1.050, -.28, .33); x.restore();
  }
  // escenas de lado: precipicio o malo en la vía
  escena(s, t, T) {
    if (!this.mide()) return; const m = this.t = MINAS[s.mina]; this.s = s; const x = this.x, { W, H } = this, u = Math.min(W / 11, H / 9);
    const cap = (y, k, n, e) => { const p = [[0, H]]; for (let i = 0; i <= 10; i++) p.push([W * i / 10, y + (azar(i, e) - .5) * H * .22]); p.push([W, H]); this.poli(p, this.col(k, n)); };
    x.fillStyle = this.col(1, .55); x.fillRect(0, 0, W, H); const baja = s.caida ? suave((t - 1.400) / 1.500) * H * .35 : 0; cap(H * .3 - baja * .3, .85, .45, 1); cap(H * .5 - baja * .6, .7, .4, 2);
    const y0 = H * .62 - baja * 1.600, fin = s.caida ? W * .42 : W, pared = [[0, y0], [fin, y0], [fin - u * .4, y0 + u * 1.500], [fin + u * .2, y0 + u * 3], [fin - u * .5, H + 400], [0, H + 400]];
    if (s.caida) this.poli([[W, y0 + u * .6], [W * .86, y0 + u * .4], [W * .9, y0 + u * 2.500], [W * .84, H + 400], [W, H + 400]], this.col(.5, .15));
    this.poli(pared, this.col(.62, .1)); for (let q = u * .3; q < fin + (s.caida ? u * .6 : 0); q += u * .8) { x.fillStyle = '#7a4a28'; x.fillRect(q, y0 - u * .16, u * .4, u * .2); }
    this.linea([0, y0 - u * .2], [fin, y0 - u * .2], u * .12, '#cdd6de'); if (s.caida) this.linea([fin, y0 - u * .2], [fin + u * .8, y0 + u * .35], u * .12, '#cdd6de');
    if (s.caida) {
      const v = W * .42 / 1.100; let cx, cy, g = 0, par = 0;
      if (t < 1.100) { cx = v * t; cy = y0 - u * .2; } else { const q = t - 1.100, q2 = Math.min(q, .9); cx = W * .42 + W * .2 * suave(q / 1.200); cy = H * .62 - u * .2 - u * 1.600 * Math.sin(Math.min(q2 * 3.500, Math.PI)) * .6 + H * .12 * q2; g = q < .9 ? q * 1.300 : 1.170 * (1 - suave((q - .9) / .4)); par = suave((q - .9) / .3); cx += Math.sin(q * 2.200) * u * .5 * par; g += Math.sin(q * 2.200) * .14 * par; }
      if (par > 0) { x.save(); x.translate(cx, cy); x.rotate(g); x.scale(par, par); x.strokeStyle = '#fff'; x.lineWidth = 2; for (const q of [-2, -.7, .7, 2]) { x.beginPath(); x.moveTo(q * u * .45, -u * 1.300); x.lineTo(q * u, -u * 4.400); x.stroke(); } for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? '#fffdf4' : '#e8453c'; x.beginPath(); x.moveTo(0, -u * 6.200); x.quadraticCurveTo((i - 2) * u * 1.250, -u * 6.100, (i - 2) * u * 1.100, -u * 4.300); x.lineTo((i - 1) * u * 1.100, -u * 4.300); x.quadraticCurveTo((i - 1) * u * 1.250, -u * 6.100, 0, -u * 6.200); x.fill(); } x.restore(); }
      this.vagon(cx, cy, u * .95, g, s.pj, T);
      if (t > 1.300) for (let i = 0; i < 5; i++) { const q = t - 1.300; const gx = W * .48 + (i - 2) * u * q * 1.200, gy = H * .45 - u * 5 * q + 9 * u * q * q; if (gy < H) x.drawImage(GIMG[i], gx, gy, u * .7, u * .7); }
    } else {
      const en = suave(t / .9), sale = suave((t - 2.300) / 1.100); const cx = W * (-.12 + .4 * en - .5 * sale); const malo = s.jefe ? 'dientes' : 'palo', b = Math.abs(Math.sin(T * 7)) * u * .3, ent = suave((t - .5) / .5);
      this.sprite(malo, W * .72, y0 + (1 - ent) * H * .6 - b, H * (s.jefe ? .6 : .5), Math.sin(T * 6) * .06); this.vagon(cx, y0 - u * .2, u * .95, t > .8 && t < 1.300 ? -.12 : 0, s.pj, T);
      if (!s.jefe && t > 1.100) for (let i = 0; i < 3; i++) { const q = lim((t - 1.100 - i * .2) / .7); if (q > 0 && q < 1) x.drawImage(GIMG[i], cx + (W * .72 - cx) * q, y0 - u * 2 - Math.sin(q * Math.PI) * u * 2, u * .7, u * .7); }
    }
    this.telon(s);
  }
}
