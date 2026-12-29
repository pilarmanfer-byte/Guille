'use strict';
const $ = i => document.getElementById(i);

// ---------- sonido ----------
const Son = {
  on: true, ac: null, paso: 0,
  abre() { try { this.ac = this.ac || new (window.AudioContext || window.webkitAudioContext)(); this.ac.resume(); } catch { } },
  nota(f, d = .15, tipo = 'triangle', v = .15, en = 0, hasta) {
    if (!this.on || !this.ac) return; const a = this.ac, t = a.currentTime + en, o = a.createOscillator(), g = a.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t); if (hasta) o.frequency.exponentialRampToValueAtTime(hasta, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .02);
  },
  gema() { this.nota(880, .1); this.nota(1320, .16, 'triangle', .13, .06); },
  bien() { [523, 659, 784, 1047].forEach((f, i) => this.nota(f, .2, 'triangle', .16, i * .09)); },
  mal() { this.nota(240, .3, 'sawtooth', .07, 0, 120); },
  salto() { this.nota(300, .25, 'square', .05, 0, 700); },
  golpe() { this.nota(110, .25, 'square', .14, 0, 50); },
  caida() { this.nota(900, 1.3, 'triangle', .15, 0, 130); [392, 494, 587].forEach((f, i) => this.nota(f, .4, 'triangle', .12, 1.6 + i * .12)); },
  fiesta() { [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => this.nota(f, .28, 'triangle', .17, i * .14)); },
  musica() { if (!jugando || pausado) return; const e = [0, 3, 5, 7, 10, 12], i = this.paso++; if (i % 4 === 0) this.nota(110 * 2 ** ([0, 0, -4, -2][(i >> 4) % 4] / 12), .5, 'triangle', .07); if (i % 2 === 0 || Math.random() < .25) this.nota(330 * 2 ** (e[(i * 5 + (i >> 3)) % 6] / 12), .2, 'sine', .035); }
};
setInterval(() => Son.musica(), 210);
const habla = t => { if (!Son.on || !window.speechSynthesis) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.replace(/<[^>]*>/g, '')); u.lang = 'es-ES'; u.rate = .92; const v = speechSynthesis.getVoices().find(v => v.lang.startsWith('es')); if (v) u.voice = v; speechSynthesis.speak(u); } catch { } };

// ---------- progreso guardado en este navegador ----------
let guarda = { est: [], gemas: 0, dif: 3, son: true };
try { guarda = { ...guarda, ...JSON.parse(localStorage.getItem('la-mina-curiosa') || '{}') }; } catch { }
const salva = () => { try { localStorage.setItem('la-mina-curiosa', JSON.stringify(guarda)); } catch { } };
Son.on = guarda.son;

const DIF = [{ n: 'Fácil', e: '4 a 5 años', v: 9 }, { n: 'Medio', e: '6 a 7 años', v: 11 }, { n: 'Difícil', e: '8 años o más', v: 13 }, { n: '2.º de Primaria', e: 'Matemáticas', v: 11 }];
const RUTA = ['fork', 'gate', 'fork', 'fork', 'gate', 'jefe', 'exit'];
const TECLAS = [{ KeyA: 'i', KeyW: 'a', KeyD: 'd', Space: 'a' }, { ArrowLeft: 'i', ArrowUp: 'a', ArrowRight: 'd' }];
let jugadores = 1, elegidos = [], partidas = [], jugando = false, pausado = false, mina = 0;

// ---------- una vagoneta en su panel ----------
class Partida {
  constructor(n, pj, demo) {
    this.n = n; this.pj = pj; this.demo = demo; this.gemas = 0; this.est = 0; this.i = -1; this.fin = false; this.reloj = 0; this.ordenEst = guarda.dif === 3 ? ['parejas', uno(['via', 'simon'])] : mezcla(Object.keys(EST));
    this.nom = demo || jugadores === 1 ? ['A', 'W', 'D'] : [['A', 'W', 'D'], ['←', '↑', '→']][n];
    if (demo) this.tun = new Tunel($('fondo'));
    else {
      const e = this.el = document.createElement('section'); e.className = 'panel'; e.setAttribute('aria-label', 'Jugador ' + (n + 1));
      e.innerHTML = `<canvas></canvas><div class="hud"><img class="av" src="sprites/${pj.id}.png" alt=""><span class="g">${gemaTxt(1).replace('<svg', '<svg style="width:100%;height:100%"')}</span><span class="n">0</span><span class="e"></span></div><div class="via"><i></i></div><div class="capa"></div>`;
      $('paneles').append(e); this.tun = new Tunel(e.querySelector('canvas')); this.capa = e.querySelector('.capa'); this.cuenta(); this.dedo(e.querySelector('canvas'));
    }
    this.sig();
  }
  dedo(c) { // tocar a un lado inclina, tocar en el centro salta
    c.onpointerdown = e => { const r = c.getBoundingClientRect(), q = (e.clientX - r.left) / r.width; try { c.setPointerCapture(e.pointerId); } catch { } if (this.modo !== 'viaje') return; if (q < .36) this.lleva = -1; else if (q > .64) this.lleva = 1; else this.tecla('a'); };
    c.onpointerup = c.onpointercancel = () => { this.lleva = 0; };
  }
  cuenta() { if (this.demo) return; this.el.querySelector('.n').textContent = this.gemas; this.el.querySelector('.e').innerHTML = estrellas(this.est); }
  sig() { this.i++; if (this.demo) this.i = 0; this.tramo(RUTA[this.i]); }
  tramo(tipo, cerca) {
    const jefe = tipo === 'jefe', largo = this.demo ? 1e5 : cerca ? 34 : tipo === 'exit' ? 70 : 92, d = guarda.dif, cosas = [];
    if (jefe) tipo = 'fork';
    if (!cerca) for (let z = 24; z < Math.min(largo, 400) - 12; z += 14 + az(4)) {
      const g = az(5), r = Math.random();
      if (r < [.2, .3, .4, .3][d]) { cosas.push({ t: 'roca', x: 0, y: 0, z: z + 3 }); for (const k of [0, 3, 6]) cosas.push({ t: 'gema', g, x: 0, y: k === 3 ? 2.200 : 1.100, z: z + k }); }
      else { const x = uno([-1, 0, 1]); for (let k = 0; k < 4; k++) cosas.push({ t: 'gema', g, x: r > .8 ? [-1, 0, 1, 0][k] : x, y: .3, z: z + k * 2.500 }); }
    }
    this.s = { mina: this.demo ? 0 : mina, tipo, jefe, largo, cam: 0, camx: 0, alto: 3.800, lado: 0, salto: 0, vs: 0, extra: 0, va: -1, bocas: tipo !== 'fork' ? 1 : d ? 3 : 2, cosas, chispas: [], temblor: 0, negro: 1, puerta: 0, semilla: Math.random() * 6, pj: this.demo ? null : this.pj };
    this.modo = 'viaje'; this.lleva = 0; this.vel = 6; if (this.capa) this.capa.innerHTML = '';
  }
  aviso(h, ms = 1300) { const a = document.createElement('div'); a.className = 'aviso' + (this.modo === 'escena' ? ' abajo' : ''); a.innerHTML = h; this.capa.append(a); setTimeout(() => a.remove(), ms); }
  chispa(c) { const { W, H } = this.tun; for (let i = 0; i < 12; i++) this.s.chispas.push({ x: W / 2 + this.s.lado * W * .15, y: H * .55, a: (Math.random() - .5) * 380, b: -Math.random() * 380, v: .7, c }); }
  tecla(k, baja = true) {
    if (this.fin) return;
    if (this.modo === 'viaje') { if (k === 'a') { if (baja && this.s.salto <= 0) { this.s.vs = 8.500; this.s.salto = .01; Son.salto(); } } else { const v = k === 'i' ? -1 : 1; if (baja) this.lleva = v; else if (this.lleva === v) this.lleva = 0; } }
    else if (baja && this.modo === 'pregunta') { const i = this.s.bocas === 2 ? { i: 0, d: 1 }[k] : { i: 0, a: 1, d: 2 }[k]; if (i !== undefined) this.elige(i); }
    else if (baja && this.modo === 'estacion') this.esta.tecla(k);
  }
  llega() {
    const s = this.s; if (s.tipo === 'fork') return this.pregunta();
    if (s.tipo === 'exit') { this.modo = 'sigue'; this.t = 0; s.va = 0; Son.bien(); return; }
    this.modo = 'estacion'; const c = document.createElement('div'); c.className = 'estacion'; c.innerHTML = '<div class="hoja"><div class="cu"></div><button class="pasar">Pasar sin estrella</button></div>'; this.capa.append(c);
    let ya = false; const sal = ok => { if (ya) return; ya = true; this.esta.cierra(); c.remove(); if (ok) { this.est++; this.gemas += 5; this.cuenta(); Son.bien(); this.aviso(`${estTxt(true)}<br>¡Una estrella!`); } this.modo = 'puerta'; this.t = 0; };
    c.querySelector('.pasar').onclick = () => sal(false);
    this.esta = EST[this.ordenEst[this.i > 2 ? 1 : 0]](c.querySelector('.cu'), guarda.dif, () => sal(true), this.nom); if (jugadores === 1) habla(c.querySelector('p').textContent);
  }
  pregunta() {
    const q = this.q = pregunta(guarda.dif), s = this.s; this.modo = 'pregunta';
    const h = document.createElement('div'); h.className = 'hoja pregunta'; h.innerHTML = `<p>${q.t}</p>${q.v ? `<div class="ver">${q.v}</div>` : ''}<button class="oir redondo" aria-label="Escuchar la pregunta"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6M19.500 6a8 8 0 0 1 0 12"/></svg></button>`;
    if (s.jefe) { h.classList.add('conjefe'); h.insertAdjacentHTML('beforeend', img('dientes', 'jefe')); } this.hoja = h; this.capa.append(h); h.querySelector('.oir').onclick = () => habla(q.t);
    const nom = s.bocas === 2 ? [this.nom[0], this.nom[2]] : this.nom;
    this.sen = q.o.map((o, i) => { const b = document.createElement('button'); b.className = 'senal ' + (q.c || ''); b.innerHTML = o + `<span class="tecla">${nom[i]}</span>`; b.onclick = () => this.elige(i); this.capa.append(b); return b; });
    this.coloca(); if (jugadores === 1) habla(q.t);
  }
  coloca() { // las señales cuelgan sobre cada boca
    const { W, H, f, hor } = this.tun, k = f / (FONDO + CARRO + 1); this.tun.boca(this.s).forEach((m, i) => { const b = this.sen[i]; if (b) { b.style.left = W / 2 + m * k + 'px'; b.style.top = Math.max(this.hoja.offsetTop + this.hoja.offsetHeight + b.offsetHeight / 2 + 10, Math.min(H * .62, hor + this.s.alto * k - k * 1.900)) + 'px'; } });
  }
  elige(i) {
    if (this.modo !== 'pregunta') return; const q = this.q, bien = i === q.ok; this.capa.innerHTML = ''; this.s.va = i; this.bien = bien; this.t = 0; this.modo = 'sigue';
    if (bien) { this.gemas += 3; this.cuenta(); Son.bien(); this.aviso(uno(['¡Muy bien!', '¡Genial!', '¡Camino correcto!', '¡Eres un crack!']) + ' +3', 1500); } else Son.nota(200, .5, 'triangle', .12, 0, 150);
  }
  fallo() {
    const s = this.s, r = this.q.r; this.modo = 'escena'; this.t = 0; s.caida = !s.jefe && Math.random() < .6; s.negro = 0;
    const p = Math.min(this.gemas, s.caida ? 2 : 3); this.gemas -= p; this.cuenta();
    s.caida ? Son.caida() : Son.golpe(); this.capa.innerHTML = '';
    const g = /^<svg/.test(r + '') ? r : `<b>${r}</b>`; this.aviso(`${s.caida ? '¡Un precipicio!' : s.jefe ? '¡Dientes te ha asustado!' : '¡El Palo te quita gemas!'}<br>Era ${g}`, 3900);
  }
  paso(dt) {
    const s = this.s; this.reloj += dt; s.temblor = Math.max(0, s.temblor - dt * 2.500); s.chispas = s.chispas.filter(p => (p.v -= dt) > 0); for (const p of s.chispas) { p.x += p.a * dt; p.y += p.b * dt; p.b += 900 * dt; }
    s.lado += ((this.modo === 'viaje' ? this.lleva : 0) - s.lado) * Math.min(1, dt * 9);
    if (s.salto > 0) { s.salto += s.vs * dt; s.vs -= 21 * dt; if (s.salto <= 0) { s.salto = 0; s.vs = 0; Son.nota(140, .08, 'square', .05); } }
    s.alto += ((['pregunta', 'estacion'].includes(this.modo) ? 5 : 3.800) - s.alto) * Math.min(1, dt * 3);
    if (this.modo === 'viaje') {
      s.negro = Math.max(0, s.negro - dt * 2.500); const meta = s.largo - CARRO - 1, v = Math.min(DIF[guarda.dif].v * (this.demo ? .6 : 1), (meta - s.cam) * 1.500 + .5); this.vel += (v - this.vel) * Math.min(1, dt * 4); s.cam += this.vel * dt;
      if (!this.demo && Math.floor(s.cam / 4) !== this.tac) { this.tac = Math.floor(s.cam / 4); Son.nota(90, .04, 'square', .03); }
      if (this.demo) { this.lleva = Math.sin(this.reloj * .7) > .5 ? 1 : Math.sin(this.reloj * .7) < -.5 ? -1 : 0; if (s.cam > 330) this.tramo('exit'); }
      const cz = s.cam + CARRO; for (const o of s.cosas) if (!o.ya && o.z <= cz && o.z > cz - 1.500) {
        if (o.t === 'gema') { if (Math.abs(o.x - s.lado) < .6 && (o.y < 1.500 ? s.salto < 2.200 : s.salto > .5)) { o.ya = true; if (!this.demo) { this.gemas++; this.cuenta(); Son.gema(); } this.chispa(GEMAS[o.g].c); } }
        else if (s.salto < .7 && Math.abs(s.lado) < .75) { o.ya = true; if (this.demo) continue; s.temblor = 1; this.vel = 3; Son.golpe(); const p = Math.min(2, this.gemas); this.gemas -= p; this.cuenta(); this.aviso(p ? '¡Pum! −' + p : '¡Pum!', 800); this.chispa('#8d8794'); }
      }
      if (s.cam >= meta - .1) { s.cam = meta; this.llega(); }
    } else if (this.modo === 'puerta') { this.t += dt; s.puerta = lim(this.t / .8); if (this.t > 1) { this.modo = 'sigue'; this.bien = true; this.t = 0; s.va = 0; } }
    else if (this.modo === 'sigue') {
      this.t += dt; const q = lim(this.t / 1.700), z = q * q * (FONDO + 1) + q * .4; s.extra = Math.min(1, z * .15); s.cam = s.largo - CARRO - 1 + z * .72; s.extra = z * .28;
      s.camx = this.tun.boca(s)[s.va] * suave((z - 1) / FONDO) * .9; s.negro = lim((q - .72) / .25);
      if (q >= 1) { if (s.tipo === 'exit') this.acaba(); else if (s.tipo === 'fork' && !this.bien) this.fallo(); else this.sig(); }
    } else if (this.modo === 'escena') { this.t += dt; s.negro = lim((this.t - 3.700) / .4); if (this.t > 4.200) this.tramo(s.jefe ? 'jefe' : 'fork', true); }
    else if (this.modo === 'pregunta') this.coloca();
    if (this.modo === 'escena') this.tun.escena(this.s, this.t, this.reloj); else this.tun.dibuja(this.s, this.reloj);
    if (!this.demo) { const x = this.s, p = this.fin ? 1 : (this.i + lim(x.cam / x.largo)) / RUTA.length; this.el.querySelector('.via i').style.width = p * 100 + '%'; }
  }
  acaba() {
    if (this.fin) return; this.fin = true; this.modo = 'fin'; this.s.negro = 0; this.est++; this.cuenta(); this.capa.innerHTML = '';
    if (partidas.every(p => p.fin)) return resultado(); this.aviso('¡Has llegado!<br>Espera a tu compañero', 1e7);
  }
}

// ---------- pantallas ----------
let demo = null;
const ver = id => { for (const p of ['inicio', 'elegir', 'mapa', 'juego']) $(p).hidden = p !== id; $('fondo').hidden = id === 'juego'; jugando = id === 'juego'; };
$('desfile').innerHTML = PJ.map(p => img(p.id)).join('');
const empieza = n => { Son.abre(); jugadores = n; elegidos = []; pintaElegir(); ver('elegir'); };
$('uno').onclick = () => empieza(1); $('dos').onclick = () => empieza(2);
$('caras').innerHTML = PJ.map((p, i) => `<button data-i="${i}">${img(p.id)}<span>${p.n}</span></button>`).join('');
$('niveles').innerHTML = DIF.map((d, i) => `<button class="madera claro" id="dif${i}">${d.n}<small>${d.e}</small></button>`).join('');
function pintaElegir() {
  [...$('caras').children].forEach((b, i) => { b.className = elegidos[0] === i ? 'j1' : elegidos[1] === i ? 'j2' : ''; b.setAttribute('aria-pressed', elegidos.includes(i)); });
  DIF.forEach((_, i) => $('dif' + i).setAttribute('aria-pressed', guarda.dif === i));
  $('eligeTit').textContent = jugadores === 1 ? '¿Quién conduce?' : elegidos.length === 0 ? 'Jugador 1, elige' : elegidos.length === 1 ? 'Jugador 2, elige' : '¡Listos los dos!'; $('alMapa').disabled = elegidos.length < jugadores;
}
$('caras').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i, k = elegidos.indexOf(i); if (jugadores === 1) elegidos = [i]; else if (k >= 0) elegidos.splice(k, 1); else if (elegidos.length < 2) elegidos.push(i); else elegidos = [i]; Son.nota(600, .1); pintaElegir(); };
DIF.forEach((_, i) => $('dif' + i).onclick = () => { guarda.dif = i; salva(); pintaElegir(); });
$('volver1').onclick = () => ver('inicio'); $('volver2').onclick = () => ver('elegir'); $('alMapa').onclick = () => pintaMapa();
function pintaMapa() {
  $('minas').innerHTML = MINAS.map((m, i) => { const ab = i === 0 || guarda.est[i - 1] > 0; return `<button class="mina" id="mina${i}" style="--c:${m.c}" ${ab ? '' : 'disabled'}><span class="piedra">${gemaTxt(m.g).replace('<svg', '<svg style="width:100%;height:100%"')}</span>${m.n}${ab ? estrellas(guarda.est[i] || 0) : '<span>Cerrada</span>'}</button>`; }).join('');
  MINAS.forEach((_, i) => $('mina' + i).onclick = () => juega(i));
  $('controles').textContent = jugadores === 1 ? 'Flechas o A y D para inclinarte, arriba o W para saltar las rocas. En pantalla táctil, toca los lados o el centro.' : 'Jugador 1: A, W y D. Jugador 2: flechas. En pantalla táctil, cada uno toca su mitad.'; ver('mapa');
}
function juega(i) {
  mina = i; pausado = false; $('dialogo').hidden = true; $('paneles').innerHTML = ''; $('paneles').className = jugadores === 2 ? 'dos' : ''; $('juego').classList.toggle('dosj', jugadores === 2); ver('juego');
  partidas = elegidos.map((e, n) => new Partida(n, PJ[e])); partidas.forEach(p => p.aviso(MINAS[i].n, 1800));
}
function dialogo(h) { $('dentro').innerHTML = h; $('dialogo').hidden = false; $('dentro').querySelector('.madera')?.focus(); }
function salir() { $('dialogo').hidden = true; for (const p of partidas) p.esta?.cierra(); partidas = []; $('paneles').innerHTML = ''; pausado = false; window.speechSynthesis?.cancel(); pintaMapa(); }
function resultado() {
  const m = MINAS[mina], mejor = Math.max(...partidas.map(p => p.est)), a = partidas[0], b = partidas[1]; guarda.est[mina] = Math.max(guarda.est[mina] || 0, mejor); guarda.gemas += partidas.reduce((t, p) => t + p.gemas, 0); salva(); Son.fiesta();
  const tit = !b ? '¡Has salido de la mina!' : a.gemas === b.gemas ? '¡Empate!' : `¡${(a.gemas > b.gemas ? a : b).pj.n} tiene más gemas!`;
  dialogo(`<h2>${tit}</h2><div class="fin">${partidas.map(p => `<div>${img(p.pj.id)}${estrellas(p.est)}<b>${gemaTxt(1)} ${p.gemas}</b></div>`).join('')}</div><div class="premio">${gemaTxt(m.g)}<br>${b ? 'Habéis' : 'Has'} conseguido ${m.p}</div><div class="fila pie">${mina < 5 ? '<button class="madera" id="otra">Siguiente mina</button>' : ''}<button class="madera claro" id="rep">Repetir</button><button class="madera claro" id="alm">Mapa</button></div>`);
  if ($('otra')) $('otra').onclick = () => juega(mina + 1); $('rep').onclick = () => juega(mina); $('alm').onclick = salir;
}
function pausa() { if (!jugando || !$('dialogo').hidden) return; pausado = true; window.speechSynthesis?.cancel(); dialogo('<h2>Pausa</h2><div class="fila pie"><button class="madera" id="seg">Seguir</button><button class="madera claro" id="alm">Salir al mapa</button></div>'); $('seg').onclick = () => { $('dialogo').hidden = true; pausado = false; }; $('alm').onclick = salir; }
$('pausa').onclick = pausa;
const pintaSon = () => { $('son').innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z${Son.on ? 'M17 9a4 4 0 0 1 0 6' : 'M17 9l5 6M22 9l-5 6'}"/></svg>`; $('son').setAttribute('aria-pressed', Son.on); };
$('son').onclick = () => { Son.on = guarda.son = !Son.on; if (!Son.on) window.speechSynthesis?.cancel(); salva(); pintaSon(); }; pintaSon();

// ---------- teclado ----------
const pulsa = (e, baja) => {
  if (!jugando || pausado || !$('dialogo').hidden) return; if (baja && e.code === 'Escape') return pausa();
  for (let n = 0; n < 2; n++) { const k = TECLAS[n][e.code]; if (!k) continue; const p = partidas[jugadores === 1 ? 0 : n]; if (!p) continue; e.preventDefault(); if (!e.repeat) p.tecla(k, baja); }
};
addEventListener('keydown', e => { Son.abre(); pulsa(e, true); }); addEventListener('keyup', e => pulsa(e, false));
addEventListener('blur', () => { for (const p of partidas) p.lleva = 0; });
document.addEventListener('visibilitychange', () => { if (document.hidden) pausa(); });
addEventListener('contextmenu', e => { if (jugando) e.preventDefault(); });

// ---------- bucle ----------
demo = new Partida(0, PJ[0], true);
let antes = performance.now();
function bucle(ahora) {
  const dt = Math.min(.05, (ahora - antes) / 1000); antes = ahora;
  if (jugando) { if (!pausado) for (const p of [...partidas]) if (!p.fin) p.paso(dt); } else demo.paso(dt);
  requestAnimationFrame(bucle);
}
requestAnimationFrame(bucle);
