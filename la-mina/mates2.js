'use strict';
// Matemáticas de 2.º de Primaria. Mismo formato que PREG en acertijos.js.
const entre = (a, b) => a + az(b - a + 1);
const tres = (bien, mal) => opciones(bien, mal, 1);
const hora = (h, m) => `${h === 1 ? 'la' : 'las'} ${h} ${['en punto', 'y cuarto', 'y media', 'menos cuarto'][m]}`;
function reloj(h, m) { // m: 0 en punto, 1 y cuarto, 2 y media, 3 menos cuarto (de la hora h)
  const gm = m * 90, gh = (h % 12) * 30 + [0, 7.5, 15, -7.5][m];
  const num = Array.from({ length: 12 }, (_, i) => { const a = (i + 1) * Math.PI / 6; return `<text x="${50 + 34 * Math.sin(a)}" y="${54 - 34 * Math.cos(a)}" font-size="12" text-anchor="middle" fill="#2a2234">${i + 1}</text>`; }).join('');
  return `<svg class="reloj" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#2a2234" stroke-width="5"/>${num}<path d="M50 50V29" stroke="#e8453c" stroke-width="6" stroke-linecap="round" transform="rotate(${gh} 50 50)"/><path d="M50 50V17" stroke="#2783c4" stroke-width="4" stroke-linecap="round" transform="rotate(${gm} 50 50)"/><circle cx="50" cy="50" r="4" fill="#2a2234"/></svg>`;
}
const dinero = v => v >= 5
  ? `<svg class="billete" viewBox="0 0 100 56"><rect x="3" y="3" width="94" height="50" rx="5" fill="${{ 5: '#b9c4c9', 10: '#f0988a', 20: '#8bbcf0' }[v]}" stroke="#2a2234" stroke-width="4"/><text x="50" y="38" font-size="27" text-anchor="middle" fill="#2a2234">${v} €</text></svg>`
  : `<svg class="moneda" viewBox="0 0 60 60"><circle cx="30" cy="30" r="27" fill="${v === 1 ? '#f2c94c' : '#d5dade'}" stroke="#2a2234" stroke-width="4"/><circle cx="30" cy="30" r="19" fill="${v === 1 ? '#d5dade' : '#f2c94c'}"/><text x="30" y="37" font-size="20" text-anchor="middle" fill="#2a2234">${v} €</text></svg>`;
const figura = n => `<svg class="figura" viewBox="0 0 100 100"><polygon points="${Array.from({ length: n }, (_, i) => { const a = 2 * Math.PI * (i + (n === 4 ? .5 : 0)) / n; return `${50 + 44 * Math.sin(a)},${52 - 44 * Math.cos(a)}`; }).join(' ')}" fill="#49b6e8" stroke="#2a2234" stroke-width="5" stroke-linejoin="round"/></svg>`;

const MATE2 = {
  suma() { const c = az(3) === 0, a = c ? entre(1, 6) * 100 + entre(1, 8) * 10 : entre(15, 58), b = c ? entre(1, 3) * 100 : entre(6, 40), r = a + b; return { t: `¿Cuánto es ${a} más ${b}?`, v: `${a} + ${b} = ${hueco}`, ...tres(r, c ? [r + 100, r - 100, r + 10] : [r + 10, r - 10, r + 1, r - 1]), r }; },
  resta() { const a = entre(25, 95), b = entre(6, a - 12), r = a - b; return { t: `¿Cuánto es ${a} menos ${b}?`, v: `${a} − ${b} = ${hueco}`, ...tres(r, [r + 10, r - 10, r + 1, r - 1].filter(x => x >= 0)), r }; },
  decenas() { const [c, d, u] = mezcla([1, 2, 3, 4, 5, 6, 7, 8, 9]), n = (x, y, z) => x * 100 + y * 10 + z, r = n(c, d, u); const pl = (k, w) => `${k} ${w}${k > 1 ? 's' : ''}`; return { t: `¿Qué número tiene ${pl(c, 'centena')}, ${pl(d, 'decena')} y ${pl(u, 'unidad').replace('unidads', 'unidades')}?`, v: '', ...tres(r, [n(c, u, d), n(u, d, c), n(d, c, u)]), r }; },
  vecino() { const sig = az(2), n = uno([entre(1, 9) * 100 - (sig ? 1 : 0), entre(11, 98) * 10 - (sig ? 1 : 0), entre(101, 990)]), r = n + (sig ? 1 : -1); return { t: `¿Qué número va justo ${sig ? 'después' : 'antes'} del ${n}?`, v: sig ? `${n}, ${hueco}` : `${hueco}, ${n}`, ...tres(r, [r + 10, r - 10, sig ? n - 1 : n + 1]), r }; },
  mayor() { const [a, b, c] = mezcla([1, 2, 3, 4, 5, 6, 7, 8, 9]), ns = [a * 100 + b * 10 + c, a * 100 + c * 10 + b, b * 100 + a * 10 + c], men = az(2), r = Math[men ? 'min' : 'max'](...ns); return { t: `¿Cuál es el número ${men ? 'menor' : 'mayor'}?`, v: '', ...tres(r, ns), r }; },
  signo() { const a = entre(120, 980), b = uno([a, a + entre(1, 9) * 10, a - entre(1, 9) * 10]), r = a > b ? '&gt;' : a < b ? '&lt;' : '='; return { t: '¿Qué signo falta?', v: `${a} ${hueco} ${b}`, ...tres(r, ['&gt;', '&lt;', '=']), r: `${a} ${r} ${b}` }; },
  serie() { const p = uno([2, 3, 5, 10, 100, -2, -10]), a = p === 100 ? entre(1, 5) * 100 + entre(1, 9) * 10 : p < 0 ? entre(60, 99) : entre(3, 40), r = a + p * 3; return { t: '¿Qué número sigue?', v: `${a}, ${a + p}, ${a + 2 * p}, ${hueco}`, ...tres(r, [r + 1, r - 1, r + p]), r }; },
  doble() { const m = az(2), k = m ? entre(3, 20) : entre(4, 30), r = m ? k : k * 2; return { t: m ? `¿Cuál es la mitad de ${k * 2}?` : `¿Cuál es el doble de ${k}?`, v: '', ...tres(r, [r + 2, r - 2, r + 1, m ? k * 2 : k]), r }; },
  tabla() { const a = uno([2, 2, 3, 4, 5, 5, 10]), b = entre(2, 10), r = a * b; return { t: `¿Cuánto es ${a} por ${b}?`, v: `${a} × ${b} = ${hueco}`, ...tres(r, [r + a, r - a, a + b]), r }; },
  hora() { const h = entre(1, 12), m = az(4), r = hora(h, m), o = h % 12 + 1; return { t: '¿Qué hora es?', v: reloj(h, m), ...tres(r, [hora(o, m), hora(h, (m + 1 + az(3)) % 4)]), r, c: 'palabra' }; },
  dinero() { const ps = [uno([5, 10, 20]), ...Array.from({ length: entre(2, 3) }, () => uno([1, 2, 5]))].sort((a, b) => b - a), n = ps.reduce((a, b) => a + b), e = x => x + ' €'; return { t: '¿Cuánto dinero hay?', v: ps.map(dinero).join(''), ...tres(e(n), [n + 1, n - 1, n + 2, n + 5].map(e)), r: e(n) }; },
  figura() { const n = entre(3, 6), N = { 3: 'triángulo', 4: 'cuadrado', 5: 'pentágono', 6: 'hexágono' }; return az(2) ? { t: '¿Cuántos lados tiene esta figura?', v: figura(n), ...tres(n, [3, 4, 5, 6]), r: n } : { t: '¿Cómo se llama esta figura?', v: figura(n), ...tres(N[n], Object.values(N)), r: N[n], c: 'palabra' }; },
  par() { const p = az(2), f = q => entre(5, 49) * 2 + q, r = f(p ? 0 : 1), m = new Set(); while (m.size < 2) m.add(f(p ? 1 : 0)); return { t: `¿Qué número es ${p ? 'par' : 'impar'}?`, v: '', ...tres(r, [...m]), r }; },
  problema() {
    const q = uno(PJ).n, k = az(4); let t, r, mal;
    if (k === 0) { const a = entre(18, 45), b = entre(8, 35); r = a + b; t = `${q} tiene ${a} gemas y encuentra ${b} más. ¿Cuántas tiene ahora?`; mal = [r + 10, r - 10, a - b]; }
    else if (k === 1) { const a = entre(30, 70), b = entre(8, 25); r = a - b; t = `${q} tenía ${a} gemas y se le caen ${b}. ¿Cuántas le quedan?`; mal = [r + 10, r - 1, a + b]; }
    else if (k === 2) { const a = entre(3, 9), b = uno([2, 5, 10]); r = a * b; t = `Hay ${a} vagonetas con ${b} gemas en cada una. ¿Cuántas gemas hay?`; mal = [r + b, r - b, a + b]; }
    else { const b = entre(12, 40), d = entre(5, 19); r = d; t = `${q} tiene ${b + d} gemas y Dientes tiene ${b}. ¿Cuántas más tiene ${q}?`; mal = [d + 10, d + 1, d - 1]; }
    return { t, v: '', ...tres(r, mal.filter(x => x >= 0)), r };
  }
};
// parejas de operación y resultado: [clave, texto]
function parejasMates(n) {
  const v = new Map();
  while (v.size < n) { const k = az(4), a = entre(2, 9), b = entre(3, 9), [t, r] = k === 0 ? [`${a * 5}+${b}`, a * 5 + b] : k === 1 ? [`${a}×${uno2(b)}`, a * uno2(b)] : k === 2 ? [`${a * 10}−${b}`, a * 10 - b] : [`${a + 10}+${b}`, a + 10 + b]; if (!v.has(r)) v.set(r, t); }
  return [...v].flatMap(([r, t]) => [[r, t], [r, r]]).map(([k, t]) => ({ k, h: `<b class="op">${t}</b>` }));
}
const uno2 = b => [2, 5, 10][b % 3];
