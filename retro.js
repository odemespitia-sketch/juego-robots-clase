// Misión extra de recompensa: aventura en pixeles con vista desde arriba (arte propio).
// El niño camina por el mapa, recoge los bloques 1 a 5 en orden y enciende la supercomputadora.
(function () {
'use strict';
const PAL = ['#e0f8d0', '#88c070', '#346856', '#081820'];
const T = 16, VW = 10, VH = 9; // pantalla de 160 x 144 pixeles

// Mapa 20 x 18. # árbol, . pasto, , flores, = camino, ~ agua, o roca, C supercomputadora (2x2), 1-5 bloques, @ inicio
const MAPA = [
  '####################',
  '#....,,...#....~~~.#',
  '#.CC.....=#..1.~~~.#',
  '#.CC=====...o..~~..#',
  '#....,..=......,...#',
  '#.##....=..###.....#',
  '#.##.2..=..###..,,.#',
  '#.......====.....,.#',
  '#..o.......=....o..#',
  '#~~~...,...=.....3.#',
  '#~~~.......====....#',
  '#~~..##.......=..o.#',
  '#....##..4....=....#',
  '#..,......o...=.##.#',
  '#.o...........=.##.#',
  '#...5...,,....@..,.#',
  '#.......,,.........#',
  '####################',
];
const ANCHO = MAPA[0].length, ALTO = MAPA.length, TOTAL = 5;

// ---------- Dibujos en pixeles (0-3 = tonos de la paleta, . = transparente) ----------
const espejo = (filas) => filas.map((f) => f + f.split('').reverse().join(''));
const voltear = (filas) => filas.map((f) => f.split('').reverse().join(''));
const ABAJO = espejo(['.......3', '.....332', '....3222', '...32212', '...32222', '...33333', '...30000', '...30300', '...30000', '....3000', '...33111', '..311111', '..301111', '...31111', '....3223', '....3333']);
const ARRIBA = espejo(['.......3', '.....332', '....3222', '...32222', '...32222', '...33333', '...32222', '...32222', '...32222', '....3222', '...33111', '..311111', '..301111', '...31111', '....3223', '....3333']);
const pasoA = (s) => s.slice(0, 14).concat(['....32233333....', '....3333........']);
const pasoB = (s) => s.slice(0, 14).concat(['....33333223....', '........3333....']);
const LADO = ['........33......', '......332233....', '.....32222223...', '....322112223...', '....3222222223..', '....33333333333.', '....3222300003..', '....3222300303..', '....3222300003..', '.....33330003...', '.....3311113....', '....31111113....', '....31110113....', '....3111113.....', '.....3223.......', '.....3333.......'];
const LADO_B = LADO.slice(0, 13).concat(['....3111113.....', '....3223322.....', '....333.333.....']);
const SPR = {
  abajo: [ABAJO, pasoA(ABAJO), ABAJO, pasoB(ABAJO)],
  arriba: [ARRIBA, pasoA(ARRIBA), ARRIBA, pasoB(ARRIBA)],
  der: [LADO, LADO_B, LADO, LADO_B],
  izq: [voltear(LADO), voltear(LADO_B), voltear(LADO), voltear(LADO_B)],
};
const DIGITOS = { 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '011', '001', '111'], 4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '111', '001', '111'] };

function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); f(x); return c; }
const px = (x, i, j, t) => { x.fillStyle = PAL[t]; x.fillRect(i, j, 1, 1); };
function deFilas(filas) { return lienzo(filas[0].length, filas.length, (x) => filas.forEach((f, j) => [...f].forEach((ch, i) => { if (ch !== '.') px(x, i, j, +ch); }))); }
function campo(fn) { return lienzo(T, T, (x) => { for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) { const t = fn(i, j); if (t != null) px(x, i, j, t); } }); }

const pasto = (i, j) => ((i === 3 && j === 4) || (i === 2 && j === 3) || (i === 4 && j === 3) || (i === 11 && j === 11) || (i === 10 && j === 10) || (i === 12 && j === 10) ? 2 : 1);
const TIL = {
  '.': campo(pasto),
  ',': campo((i, j) => { const f = [[4, 4], [11, 10]].find(([a, b]) => Math.abs(i - a) + Math.abs(j - b) <= 1); if (f) return i === f[0] && j === f[1] ? 3 : 0; return pasto(i, j); }),
  '=': campo((i, j) => ((i * 7 + j * 3) % 11 === 0 ? 1 : 0)),
  '#': campo((i, j) => {
    if (j >= 12 && i >= 6 && i <= 9) return j === 15 || i === 6 || i === 9 ? 3 : 2;
    const d = Math.hypot(i - 7.5, j - 6.5);
    if (d < 6.2) return d > 5.2 ? 3 : (i + j < 10 && (i + j) % 3 === 0 ? 1 : 2);
    return pasto(i, j);
  }),
  'o': campo((i, j) => { const d = Math.hypot((i - 7.5) / 1.2, j - 9); if (d < 5) return d > 4 ? 3 : (i < 7 && j < 8 ? 0 : 1); return pasto(i, j); }),
};
const AGUA = [0, 1].map((k) => campo((i, j) => ((j % 6 === 2 && ((i + k * 4) % 8 < 4)) || (j % 6 === 5 && ((i + 4 + k * 4) % 8 < 4)) ? 1 : 2)));
const BLOQUE = {};
for (const n in DIGITOS) BLOQUE[n] = lienzo(T, T, (x) => {
  for (let j = 1; j < 15; j++) for (let i = 1; i < 15; i++) { const borde = i === 1 || i === 14 || j === 1 || j === 14; if ((i === 1 || i === 14) && (j === 1 || j === 14)) continue; px(x, i, j, borde ? 3 : j > 11 ? 1 : 0); }
  DIGITOS[n].forEach((f, j) => [...f].forEach((ch, i) => { if (ch === '1') { x.fillStyle = PAL[3]; x.fillRect(5 + i * 2, 2 + j * 2, 2, 2); } }));
});
function compu(encendida, fase) {
  return lienzo(32, 32, (x) => {
    for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) px(x, i, j, pasto(i % 16, j % 16));
    x.fillStyle = PAL[3]; x.fillRect(2, 1, 28, 30);
    x.fillStyle = PAL[2]; x.fillRect(3, 2, 26, 28);
    x.fillStyle = PAL[3]; x.fillRect(5, 4, 22, 12);
    if (encendida) {
      x.fillStyle = PAL[0]; x.fillRect(6, 5, 20, 10);
      x.fillStyle = PAL[3]; x.fillRect(11, 8, 2, 2); x.fillRect(19, 8, 2, 2); x.fillRect(12, 12, 8, 1); x.fillRect(11, 11, 1, 1); x.fillRect(20, 11, 1, 1);
    } else { x.fillStyle = PAL[2]; x.fillRect(6, 5, 20, 10); x.fillStyle = PAL[1]; x.fillRect(7, 6, 3, 1); }
    for (let k = 0; k < 5; k++) { x.fillStyle = PAL[encendida ? ((k + fase) % 2 ? 0 : 1) : 3]; x.fillRect(6 + k * 4, 19, 2, 2); }
    x.fillStyle = PAL[3]; x.fillRect(5, 24, 22, 4); x.fillStyle = PAL[1];
    for (let k = 0; k < 5; k++) x.fillRect(6 + k * 4, 25, 3, 2);
  });
}
const COMPU = [compu(false, 0), compu(true, 0), compu(true, 1)];

// ---------- Juego ----------
let activo = null;
window.abrirMisionExtra = function (opc) {
  if (activo) return;
  opc = opc || {};
  const capa = document.createElement('div');
  capa.className = 'capa retro-capa';
  const botonesHUD = Array.from({ length: TOTAL }, (_, i) => `<i data-k="${i + 1}">${i + 1}</i>`).join('');
  capa.innerHTML = `<div class="consola">
    <div class="consola-top"><span class="consola-tit">🌟 Misión secreta</span><button class="voz" type="button" aria-label="Escuchar instrucciones">🔊</button><button class="consola-x" type="button" aria-label="Cerrar">×</button></div>
    <div class="bisel"><div class="hud">${botonesHUD}<b class="meta-ico">🖥️</b></div><canvas width="${VW * T}" height="${VH * T}"></canvas></div>
    <div class="mandos"><div class="cruz"><button data-d="arriba" aria-label="Arriba">▲</button><button data-d="izq" aria-label="Izquierda">◀</button><span></span><button data-d="der" aria-label="Derecha">▶</button><button data-d="abajo" aria-label="Abajo">▼</button></div>
    <div class="ayuda-retro">${[1, 2, 3, 4, 5].map((n) => `<i>${n}</i>`).join('')}<span>→</span><b>🖥️</b></div></div>
  </div>`;
  document.body.appendChild(capa);
  const cv = capa.querySelector('canvas'), x = cv.getContext('2d');
  x.imageSmoothingEnabled = false;

  const st = { tx: 0, ty: 0, dir: 'arriba', mov: null, paso: 0, sig: 1, bloques: {}, gana: false, t0: performance.now(), sacude: null, aviso: 0 };
  const compuEn = { x: 0, y: 0 };
  MAPA.forEach((f, j) => [...f].forEach((ch, i) => {
    if (ch === '@') { st.tx = i; st.ty = j; }
    if (ch >= '1' && ch <= '5') st.bloques[ch] = { x: i, y: j };
    if (ch === 'C' && !compuEn.set) { compuEn.x = i; compuEn.y = j; compuEn.set = true; }
  }));
  const celda = (i, j) => (i < 0 || j < 0 || i >= ANCHO || j >= ALTO ? '#' : MAPA[j][i]);
  const bloqueEn = (i, j) => Object.keys(st.bloques).find((k) => st.bloques[k] && st.bloques[k].x === i && st.bloques[k].y === j);
  const libre = (i, j) => { const c = celda(i, j); return !'#~oC'.includes(c) && !bloqueEn(i, j); };
  const sonar = (t) => { try { if (opc.sonar) opc.sonar(t); } catch (e) {} };
  const juntoCompu = () => [[0, -1], [0, 1], [-1, 0], [1, 0]].some(([a, b]) => celda(st.tx + a, st.ty + b) === 'C');
  const hud = () => capa.querySelectorAll('.hud i').forEach((e) => { const k = +e.dataset.k; e.classList.toggle('lleno', k < st.sig); e.classList.toggle('toca', k === st.sig && !st.gana); });
  hud();

  const DV = { arriba: [0, -1], abajo: [0, 1], izq: [-1, 0], der: [1, 0] };
  let pulsada = null;
  function intentar(d) {
    if (st.mov || st.gana) return;
    st.dir = d;
    const [dx, dy] = DV[d], nx = st.tx + dx, ny = st.ty + dy;
    const b = bloqueEn(nx, ny);
    if (b) {
      if (+b === st.sig) { st.bloques[b] = null; st.sig++; sonar('bien'); hud(); }
      else if (!st.sacude || performance.now() - st.sacude.t > 400) { st.sacude = { k: b, t: performance.now() }; sonar('mal'); capa.querySelector('.hud').classList.remove('avisa'); void capa.offsetWidth; capa.querySelector('.hud').classList.add('avisa'); }
      return;
    }
    if (celda(nx, ny) === 'C') { tocarCompu(); return; }
    if (libre(nx, ny)) { st.mov = { dx, dy, t: performance.now() }; st.paso++; }
  }
  function tocarCompu() {
    if (st.gana) return;
    if (st.sig > TOTAL) {
      st.gana = true; st.tg = performance.now(); hud(); sonar('gana');
      setTimeout(final, 2200);
    } else if (performance.now() - st.aviso > 600) { st.aviso = performance.now(); sonar('mal'); const h = capa.querySelector('.hud'); h.classList.remove('avisa'); void h.offsetWidth; h.classList.add('avisa'); }
  }
  function final() {
    if (!activo) return;
    const seg = Math.round((performance.now() - st.t0) / 1000);
    try { if (!opc.prueba) localStorage.setItem('tallerRobots.insignia', String(opc.ronda || 1)); } catch (e) {}
    const conf = Array.from({ length: 28 }, (_, i) => `<i style="left:${(i * 37) % 100}%;background:${['#ff8a1f', '#2bb673', '#3a86ff', '#ffd23f', '#ef476f', '#8338ec'][i % 6]};animation-delay:${((i * 7) % 10) / 20}s;animation-duration:${1.4 + ((i * 13) % 10) / 10}s"></i>`).join('');
    const fin = document.createElement('div');
    fin.className = 'retro-fin';
    fin.innerHTML = `<div class="confeti">${conf}</div><div class="premio"><div class="icono" style="font-size:72px">🌟</div><h2>¡Encendiste la supercomputadora!</h2><p style="font-size:20px">Insignia de Súper Programador · ⏱️ ${seg} s</p><button class="grande" type="button">🏆</button></div>`;
    capa.appendChild(fin);
    fin.querySelector('button').addEventListener('click', cerrar);
    if (typeof opc.alGanar === 'function') opc.alGanar(seg);
  }

  const teclas = { ArrowUp: 'arriba', ArrowDown: 'abajo', ArrowLeft: 'izq', ArrowRight: 'der', w: 'arriba', s: 'abajo', a: 'izq', d: 'der', W: 'arriba', S: 'abajo', A: 'izq', D: 'der' };
  const abajoT = (e) => { const d = teclas[e.key]; if (!d) return; e.preventDefault(); pulsada = d; intentar(d); };
  const arribaT = (e) => { if (teclas[e.key] === pulsada) pulsada = null; };
  addEventListener('keydown', abajoT); addEventListener('keyup', arribaT);
  capa.querySelectorAll('.cruz button').forEach((b) => {
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); pulsada = b.dataset.d; b.classList.add('on'); intentar(pulsada); });
    const soltar = () => { if (pulsada === b.dataset.d) pulsada = null; b.classList.remove('on'); };
    b.addEventListener('pointerup', soltar); b.addEventListener('pointerleave', soltar); b.addEventListener('pointercancel', soltar);
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  });
  capa.querySelector('.voz').addEventListener('click', () => { if (opc.hablar) opc.hablar('Camina con las flechas. Recoge los bloques en orden: uno, dos, tres, cuatro y cinco. Después lleva los bloques a la supercomputadora para encenderla.'); });
  capa.querySelector('.consola-x').addEventListener('click', cerrar);

  const DUR = 170;
  let raf;
  function cuadro(ahora) {
    raf = requestAnimationFrame(cuadro);
    let ox = 0, oy = 0;
    if (st.mov) {
      const p = Math.min(1, (ahora - st.mov.t) / DUR);
      ox = st.mov.dx * p * T; oy = st.mov.dy * p * T;
      if (p >= 1) {
        st.tx += st.mov.dx; st.ty += st.mov.dy; st.mov = null; ox = oy = 0;
        if (juntoCompu() && st.sig > TOTAL) tocarCompu();
        if (pulsada) intentar(pulsada);
      }
    }
    const jx = st.tx * T + ox, jy = st.ty * T + oy;
    const cx = Math.max(0, Math.min(ANCHO * T - VW * T, Math.round(jx - (VW * T) / 2 + T / 2)));
    const cy = Math.max(0, Math.min(ALTO * T - VH * T, Math.round(jy - (VH * T) / 2 + T / 2)));
    const fAgua = Math.floor(ahora / 500) % 2;
    x.fillStyle = PAL[0]; x.fillRect(0, 0, cv.width, cv.height);
    const i0 = Math.floor(cx / T), j0 = Math.floor(cy / T);
    for (let j = j0; j <= j0 + VH; j++) for (let i = i0; i <= i0 + VW; i++) {
      let c = celda(i, j); if (c === '@' || c === 'C' || (c >= '1' && c <= '5')) c = '.';
      x.drawImage(c === '~' ? AGUA[fAgua] : TIL[c] || TIL['.'], i * T - cx, j * T - cy);
    }
    const fc = st.gana ? 1 + (Math.floor(ahora / 200) % 2) : 0;
    x.drawImage(COMPU[fc], compuEn.x * T - cx, compuEn.y * T - cy);
    for (const k in st.bloques) {
      const b = st.bloques[k]; if (!b) continue;
      let dx = 0; const bob = +k === st.sig ? (Math.floor(ahora / 300) % 2) : 0;
      if (st.sacude && st.sacude.k === k && ahora - st.sacude.t < 400) dx = Math.round(Math.sin((ahora - st.sacude.t) / 25) * 2);
      x.drawImage(BLOQUE[k], b.x * T - cx + dx, b.y * T - cy - bob);
    }
    const fr = st.mov ? (st.paso % 2 ? 1 : 3) : 0;
    x.drawImage(SPR_IMG[st.dir][fr], Math.round(jx - cx), Math.round(jy - cy) - 1);
    if (st.gana) { // destellos alrededor de la supercomputadora
      const t = (ahora - st.tg) / 1000;
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + t * 2, r = 20 + Math.sin(t * 4) * 4; x.fillStyle = PAL[k % 2 ? 0 : 3]; x.fillRect(Math.round(compuEn.x * T - cx + 16 + Math.cos(a) * r), Math.round(compuEn.y * T - cy + 16 + Math.sin(a) * r), 2, 2); }
    }
  }
  raf = requestAnimationFrame(cuadro);

  function cerrar() {
    cancelAnimationFrame(raf); removeEventListener('keydown', abajoT); removeEventListener('keyup', arribaT);
    capa.remove(); activo = null; if (typeof opc.alCerrar === 'function') opc.alCerrar();
  }
  activo = { cerrar, estado: st };
};
window.cerrarMisionExtra = () => { if (activo) activo.cerrar(); };
window.MISION_EXTRA = { MAPA };
// Casco claro, camiseta oscura y pantalón medio: así el personaje resalta sobre el pasto.
const recolor = (filas) => filas.map((f, j) => f.replace(/[0-3]/g, (c) => (j <= 9 ? { 2: '0', 1: '1' }[c] : j <= 13 ? { 1: '2' }[c] : { 2: '1' }[c]) || c));
const SPR_IMG = {};
for (const d in SPR) SPR_IMG[d] = SPR[d].map((f) => deFilas(recolor(f)));
})();
