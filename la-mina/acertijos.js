'use strict';
// ---------- utilidades y dibujos SVG compartidos ----------
const az = n => Math.floor(Math.random() * n);
const uno = a => a[az(a.length)];
const mezcla = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = az(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const img = (id, cls = '') => `<img src="sprites/${id}.png" alt="" class="${cls}" draggable="false">`;

// gemas: contorno, corona clara y facetas
const GEMAS = [
  { n: 'rubíes', c: '#e8304a', l: '#ff8a94', d: '#a3142f', p: '20,8 44,8 60,26 32,58 4,26', f: '4,26 60,26 44,8 20,8', v: '22,26 32,58 42,26' },
  { n: 'zafiros', c: '#2f7fe6', l: '#8cc4ff', d: '#1b4fa8', p: '32,4 58,20 58,44 32,60 6,44 6,20', f: '32,4 58,20 32,30 6,20', v: '32,30 58,20 58,44 32,60' },
  { n: 'esmeraldas', c: '#1fae62', l: '#86e8a8', d: '#0f7443', p: '20,4 44,4 58,18 58,46 44,60 20,60 6,46 6,18', f: '20,4 44,4 44,18 20,18', v: '44,18 58,18 58,46 44,60 44,46' },
  { n: 'topacios', c: '#f7b51c', l: '#ffe58a', d: '#c47a08', p: '32,4 60,56 4,56', f: '32,4 42,38 22,38', v: '42,38 60,56 4,56 22,38' },
  { n: 'amatistas', c: '#9550dc', l: '#d3a8ff', d: '#632aa3', p: '32,3 61,25 50,59 14,59 3,25', f: '32,3 61,25 32,32 3,25', v: '32,32 61,25 50,59' },
  { n: 'diamantes', c: '#a9ecf5', l: '#ffffff', d: '#54b9cc', p: '16,8 48,8 62,24 32,60 2,24', f: '2,24 62,24 48,8 16,8', v: '40,24 32,60 62,24' }
];
const gemaTxt = i => { const g = GEMAS[i]; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><polygon points="${g.p}" fill="${g.c}"/><polygon points="${g.v}" fill="${g.d}"/><polygon points="${g.f}" fill="${g.l}"/><polygon points="${g.p}" fill="none" stroke="#2a2234" stroke-width="4" stroke-linejoin="round"/></svg>`; };
const estTxt = on => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><path d="M32 4l8.500 18.500 20 2.500-14.700 14 3.700 20L32 49 14.500 59l3.700-20L3.500 25l20-2.500z" fill="${on ? '#ffd84a' : '#d9d3c4'}" stroke="#2a2234" stroke-width="4" stroke-linejoin="round"/></svg>`;
const estrellas = n => `<span class="est" aria-label="${n} de 3 estrellas">${[0, 1, 2].map(i => estTxt(i < n)).join('')}</span>`;

const PJ = [
  { id: 'pelos', n: 'Pelos', h: 3.7, s: 1.75 }, { id: 'gato', n: 'Gato', h: 3.3, s: 1.4 }, { id: 'gorra', n: 'Gorra', h: 1.9, s: .3 },
  { id: 'nieve', n: 'Nieve', h: 2.9, s: .9 }, { id: 'galleta', n: 'Galleta', h: 2.1, s: .5 }, { id: 'robot', n: 'Robot', h: 2.7, s: .75 },
  { id: 'tablet', n: 'Tablet', h: 2.2, s: .5 }, { id: 'mochila', n: 'Mochila', h: 2.1, s: .4 }, { id: 'bloques', n: 'Bloques', h: 3.2, s: 1.3 }
];

// ---------- preguntas de los cruces ----------
// Cada una devuelve {t: lo que se lee, v: lo que se ve, o: opciones html, ok: índice, r: respuesta para el aviso, c: clase}
const opciones = (bien, mal, dif) => { const o = mezcla([bien, ...mezcla([...new Set(mal)].filter(x => x !== bien)).slice(0, dif ? 2 : 1)]); return { o, ok: o.indexOf(bien) }; };
const cerca = (n, min = 0) => [n - 2, n - 1, n + 1, n + 2, n + 3].filter(x => x >= min);
const hueco = '<span class="hueco">?</span>';

const PREG = {
  suma(d) {
    let a, b, op = '+', r;
    if (d === 0) { a = 1 + az(3); b = 1 + az(3); }
    else if (d === 1) { op = uno('+−'); a = 3 + az(8); b = 1 + az(op === '+' ? 9 : a); }
    else { op = uno('+−×'); if (op === '×') { a = 2 + az(8); b = uno([2, 3, 4, 5, 10]); } else { a = 14 + az(40); b = 5 + az(op === '+' ? 35 : a - 6); } }
    r = op === '+' ? a + b : op === '−' ? a - b : a * b;
    const g = az(5), dib = n => gemaTxt(g).repeat(n);
    const mal = d === 2 ? [r - 10, r + 10, r + 1, r - 1, r + 2].filter(x => x >= 0) : cerca(r);
    return { t: `¿Cuánto es ${a} ${{ '+': 'más', '−': 'menos', '×': 'por' }[op]} ${b}?`, v: d ? `${a} ${op} ${b} = ${hueco}` : `${dib(a)} + ${dib(b)}`, ...opciones(r, mal, d), r };
  },
  contar(d) {
    const g = az(5);
    if (d === 0) { const n = 2 + az(6); return { t: '¿Cuántas gemas hay?', v: gemaTxt(g).repeat(n), ...opciones(n, cerca(n, 1), d), r: n }; }
    if (d === 1) { const n = 3 + az(5), o = (g + 1 + az(4)) % 5; return { t: `¿Cuántas gemas como esta hay?`, v: `${gemaTxt(g)}<span>→</span>${mezcla([...Array(n).fill(g), ...Array(3 + az(3)).fill(o)]).map(gemaTxt).join('')}`, ...opciones(n, cerca(n, 1), d), r: n }; }
    const f = 3 + az(5), c = 3 + az(6), n = f * c; return { t: `Hay ${f} vagonetas con ${c} gemas cada una. ¿Cuántas gemas son?`, v: `${f} × ${c}`, ...opciones(n, [n + c, n - c, n + 1, n + f], d), r: n };
  },
  serie(d) {
    if (d === 2) { const p = uno([2, 3, 4, 5, 10, -2, -3]), a = p < 0 ? 24 + az(12) : 1 + az(9), s = [0, 1, 2, 3].map(i => a + p * i), n = a + p * 4; return { t: '¿Qué número sigue?', v: `${s.join(', ')}, ${hueco}`, ...opciones(n, [n + 1, n - 1, n + p], d), r: n }; }
    const [a, b, c] = mezcla([0, 1, 2, 3, 4]), pat = d ? uno([[a, b, c], [a, a, b], [a, b, b]]) : [a, b], k = d ? 5 + az(3) : 4 + az(2), s = Array.from({ length: k }, (_, i) => gemaTxt(pat[i % pat.length]));
    const x = gemaTxt(pat[k % pat.length]); return { t: '¿Qué gema sigue?', v: s.join('') + hueco, ...opciones(x, [a, b, c].map(gemaTxt), d), r: x };
  },
  sombra(d) {
    const p = mezcla(PJ).slice(0, 3), x = img(p[0].id); return { t: '¿De quién es esta sombra?', v: img(p[0].id, 'negro'), ...opciones(x, p.map(q => img(q.id)), d), r: p[0].n };
  },
  letra(d) {
    if (d === 2) { const [b, ...m] = uno([['vagoneta', 'bagoneta', 'vajoneta'], ['linterna', 'linterma', 'lintena'], ['burbuja', 'vurbuja', 'burvuja'], ['hielo', 'ielo', 'yelo'], ['cueva', 'cueba', 'queva'], ['zanahoria', 'zanaoria', 'sanahoria'], ['excavar', 'escavar', 'excabar'], ['girasol', 'jirasol', 'guirasol'], ['brújula', 'brúgula', 'vrújula']]); return { t: '¿Qué palabra está bien escrita?', v: '', ...opciones(b, m, d), r: b, c: 'palabra' }; }
    const [w, id] = uno([['GATO', 'gato'], ['ROBOT', 'robot'], ['SOL', 'sol'], ['GORRA', 'gorra'], ['NIEVE', 'nieve'], ['GALLETA', 'galleta'], ['MOCHILA', 'mochila'], ['PELOS', 'pelos']]);
    const i = d ? 1 + az(w.length - 1) : 0, l = w[i], voc = 'AEIOU'.includes(l);
    return { t: '¿Qué letra falta?', v: img(id) + `<span>${w.slice(0, i)}${hueco}${w.slice(i + 1)}</span>`, ...opciones(l, [...(voc ? 'AEIOU' : d ? 'BDLMNPRST' : 'BDFLMPT')], d), r: `${l}, de ${w}` };
  },
  mas(d) {
    if (d === 2) { const ns = new Set(), o = []; while (o.length < 3) { const a = 4 + az(9), b = 3 + az(9); if (!ns.has(a + b)) { ns.add(a + b); o.push([a, b]); } } const m = Math.max(...ns), ok = o.findIndex(x => x[0] + x[1] === m); return { t: '¿Qué camino suma más?', v: '', o: o.map(x => x.join('+')), ok, r: o[ok].join(' + '), c: 'palabra' }; }
    const menos = d && az(2), k = d ? 3 : 2, ns = mezcla(d ? [3, 4, 5, 6, 7, 8] : [1, 2, 3, 4, 6]).slice(0, k), m = Math[menos ? 'min' : 'max'](...ns), g = az(5);
    return { t: `¿Qué camino tiene ${menos ? 'menos' : 'más'} gemas?`, v: '', o: ns.map(n => gemaTxt(g).repeat(n)), ok: ns.indexOf(m), r: `el de ${m}`, c: 'muchas' };
  }
};
let mazo = [], mazoM = [];
const pregunta = d => { if (d === 3) { if (!mazoM.length) mazoM = mezcla(Object.keys(MATE2)); return MATE2[mazoM.pop()](); } if (!mazo.length) mazo = mezcla(Object.keys(PREG)); return PREG[mazo.pop()](d); };

// ---------- estaciones: se juegan tocando o con izquierda / arriba / derecha ----------
const EST = {
  // repetir la canción de los cristales
  simon(el, d, listo, teclas) {
    el.innerHTML = `<p>Escucha los cristales y repite</p><div class="simon">${['#ff5a6e', '#ffd84a', '#49b6e8'].map((c, i) => `<button aria-label="Cristal ${i + 1}"><svg viewBox="0 0 60 90"><path d="M30 3l20 24-7 58H17L10 27z" fill="${c}"/><path d="M30 3l20 24-7 58H30V34z" fill="#0002"/><path d="M30 3L10 27l20 7 20-7z" fill="#fff8"/><path d="M30 3l20 24-7 58H17L10 27z" fill="none" stroke="#2a2234" stroke-width="4" stroke-linejoin="round"/></svg><span class="tecla">${teclas[i]}</span></button>`).join('')}</div>`;
    const b = [...el.querySelectorAll('button')], p = el.querySelector('p'), fin = [3, 4, 5, 4][d]; let sec = [az(3), az(3)], pos = 0, libre = false, vivo = true;
    const luz = i => { if (!vivo) return; b[i].classList.add('luz'); Son.nota([392, 523, 659][i], .3, 'triangle', .2); setTimeout(() => b[i].classList.remove('luz'), 300); };
    const toca = () => { libre = false; pos = 0; p.textContent = 'Escucha los cristales…'; sec.forEach((s, i) => setTimeout(luz, 700 + i * 560, s)); setTimeout(() => { libre = true; p.textContent = '¡Ahora tú!'; }, 700 + sec.length * 560); };
    const da = i => { if (!libre) return; luz(i); if (sec[pos] !== i) { libre = false; p.textContent = '¡Casi! Escucha otra vez'; Son.mal(); setTimeout(toca, 1000); return; } if (++pos === sec.length) { libre = false; if (sec.length >= fin) { p.textContent = '¡Muy bien!'; setTimeout(listo, 600); } else { sec.push(az(3)); p.textContent = '¡Bien! Una más…'; setTimeout(toca, 700); } } };
    b.forEach((x, i) => x.onclick = () => da(i)); toca();
    return { tecla: k => da({ i: 0, a: 1, d: 2 }[k]), cierra() { vivo = false; } };
  },
  // girar las piezas para unir la vía
  via(el, d, listo) {
    const C = [3, 4, 5, 4][d], R = [2, 3, 3, 3][d], ruta = []; let r = az(R); const r0 = r;
    for (let c = 0; c < C; c++) { ruta.push([r, c]); let t = c && c < C - 1 ? az(R) : c ? r : (r + 1) % R; while (t !== r) { r += Math.sign(t - r); ruta.push([r, c]); } }
    // lados: 0 arriba, 1 derecha, 2 abajo, 3 izquierda
    const lado = (a, b) => b[1] > a[1] ? 1 : b[1] < a[1] ? 3 : b[0] > a[0] ? 2 : 0;
    const pz = ruta.map((a, i) => { const e = i ? lado(a, ruta[i - 1]) : 3, s = i < ruta.length - 1 ? lado(a, ruta[i + 1]) : 1, recta = (e + s) % 2 === 0 && e !== s; return { a, quiere: [e, s].sort().join(), recta, g: 0 }; });
    const abre = p => (p.recta ? [0, 2] : [0, 1]).map(x => (x + p.g) % 4).sort().join();
    pz.forEach(p => { do p.g = az(4); while (abre(p) === p.quiere); });
    const riel = p => p.recta ? '<path d="M20 5h20M20 18h20M20 31h20M20 44h20M20 57h20" stroke="#8f5526" stroke-width="5" transform="translate(0 -1)"/><path d="M23 0v60M37 0v60" stroke="#4a4f5a" stroke-width="4"/>' : '<path d="M19 6l22 0M22 20l20-7M32 33l12-15M45 41l5-20M57 41V19" stroke="#8f5526" stroke-width="5"/><path d="M23 0a37 37 0 0 0 37 37M37 0a23 23 0 0 0 23 23" stroke="#4a4f5a" stroke-width="4"/>';
    let h = ''; for (let y = 0; y < R; y++) { h += y === r0 ? '<span>' + VAGON + '</span>' : '<span></span>'; for (let x = 0; x < C; x++) { const i = pz.findIndex(p => p.a[0] === y && p.a[1] === x); h += i < 0 ? '<span class="roca"></span>' : `<button data-i="${i}" aria-label="Pieza de vía ${i + 1}"><svg viewBox="0 0 60 60" fill="none">${riel(pz[i])}</svg></button>`; } h += y === r ? '<span>' + img('sol') + '</span>' : '<span></span>'; }
    el.innerHTML = `<p>Gira las piezas para arreglar la vía</p><div class="rueda" style="--r:${(C + 2) / R};grid-template-columns:repeat(${C + 2},1fr)">${h}</div>`;
    const b = pz.map((_, i) => el.querySelector(`[data-i="${i}"]`)); let aqui = 0, fin = false; const giro = pz.map(p => p.g);
    const pinta = () => b.forEach((x, i) => { x.firstChild.style.rotate = giro[i] * 90 + 'deg'; x.classList.toggle('ok', abre(pz[i]) === pz[i].quiere); x.classList.toggle('aqui', i === aqui && !fin); });
    const gira = i => { if (fin) return; aqui = i; pz[i].g = (pz[i].g + 1) % 4; giro[i]++; Son.nota(220, .07, 'square', .06); if (abre(pz[i]) === pz[i].quiere) Son.nota(660, .12, 'triangle', .15); if (pz.every(p => abre(p) === p.quiere)) { fin = true; setTimeout(listo, 800); } pinta(); };
    b.forEach((x, i) => x.onclick = () => gira(i)); pinta();
    return { tecla(k) { if (k === 'a') gira(aqui); else { aqui = (aqui + (k === 'd' ? 1 : pz.length - 1)) % pz.length; pinta(); } }, cierra() { } };
  },
  // parejas
  parejas(el, d, listo) {
    const mates = d === 3, n = [3, 4, 6, 4][d], C = [3, 4, 4, 4][d], R = n * 2 / C, ids = mezcla(PJ).slice(0, n).map(p => p.id), m = mezcla(mates ? parejasMates(n) : [...ids, ...ids].map(k => ({ k, h: img(k) })));
    el.innerHTML = `<p>${mates ? 'Une cada operación con su resultado' : 'Encuentra las parejas'}</p><div class="cartas" style="--r:${C / R};grid-template-columns:repeat(${C},1fr)">${m.map((_, i) => `<button aria-label="Carta ${i + 1}"></button>`).join('')}</div>`;
    const b = [...el.querySelectorAll('button')], ve = new Set(), ok = new Set(); let aqui = 0, quieto = false; const dorso = gemaTxt(1);
    const pinta = () => b.forEach((x, i) => { const v = ve.has(i) || ok.has(i); x.innerHTML = v ? m[i].h : dorso; x.className = (ok.has(i) ? 'hecha ' : v ? 'vista ' : '') + (i === aqui ? 'aqui' : ''); });
    const da = i => { aqui = i; if (!quieto && !ve.has(i) && !ok.has(i)) { ve.add(i); Son.nota(500, .08, 'triangle', .15); if (ve.size === 2) { const [p, q] = [...ve]; if (m[p].k === m[q].k) { ok.add(p).add(q); ve.clear(); Son.nota(784, .2, 'triangle', .2); if (ok.size === m.length) setTimeout(listo, 700); } else { quieto = true; setTimeout(() => { ve.clear(); quieto = false; pinta(); }, mates ? 1700 : 1000); } } } pinta(); };
    b.forEach((x, i) => x.onclick = () => da(i)); pinta();
    return { tecla(k) { if (k === 'a') da(aqui); else { aqui = (aqui + (k === 'd' ? 1 : m.length - 1)) % m.length; pinta(); } }, cierra() { } };
  }
};
const VAGON = '<svg viewBox="0 0 64 64"><path d="M6 18h52l-7 28H13z" fill="#e2a457" stroke="#2a2234" stroke-width="4" stroke-linejoin="round"/><path d="M9 28h46M11 37h42" stroke="#8f5526" stroke-width="3"/><circle cx="19" cy="51" r="8" fill="#9aa3ad" stroke="#2a2234" stroke-width="4"/><circle cx="45" cy="51" r="8" fill="#9aa3ad" stroke="#2a2234" stroke-width="4"/></svg>';
