// Misión secreta de recompensa: aventura en pixeles con vista desde arriba (arte propio).
// Tres zonas: en cada una el niño recoge los bloques en orden y enciende la máquina de la zona.
// En la última zona enciende la supercomputadora.
(function () {
'use strict';
const PAL = ['#e0f8d0', '#88c070', '#346856', '#081820'];
const T = 16, VW = 10, VH = 9; // pantalla de 160 x 144 pixeles

// Leyenda: # árbol  . pasto  , flores  = camino  b puente  ~ agua  o roca
//          H pared  _ piso  R estante de computadoras  T terminal  C supercomputadora (2x2)
//          1-9 bloques  @ inicio
const ZONAS = [
  {
    nombre: 'Pradera', meta: 'T', bichos: [],
    mapa: [
      '####################',
      '#....,,...#....~~~.#',
      '#.T......=#..1.~~~.#',
      '#...=====...o..~~..#',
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
      '#.......,,....@..,.#',
      '#.......,,.........#',
      '####################',
    ],
  },
  {
    nombre: 'Río', meta: 'T',
    bichos: [{ x: 3, y: 8, eje: 'x', a: 1, b: 12 }, { x: 9, y: 4, eje: 'x', a: 8, b: 12 }, { x: 12, y: 13, eje: 'y', a: 13, b: 16 }],
    mapa: [
      '####################',
      '#@.....#.....,...5.#',
      '#..,...#..o.....#..#',
      '#..1...#.....#..#..#',
      '#......=.....#.....#',
      '#..o...#..,..#..,..#',
      '#~~~~~b~~~~~~~b~~~~#',
      '#~~~~~b~~~~~~~b~~~~#',
      '#.....=.......=....#',
      '#..2.....##.......3#',
      '#.......o##..,.....#',
      '#~~~~~~~~~~~b~~~~~~#',
      '#~~~~~~~~~~~b~~~~~~#',
      '#.....,.....=......#',
      '#..##.......=...o..#',
      '#..##..4........T..#',
      '#.,.............,..#',
      '####################',
    ],
  },
  {
    nombre: 'Laboratorio', meta: 'C',
    bichos: [{ x: 10, y: 8, eje: 'x', a: 6, b: 18 }, { x: 17, y: 3, eje: 'y', a: 2, b: 7 }, { x: 4, y: 14, eje: 'x', a: 1, b: 11 }, { x: 13, y: 11, eje: 'x', a: 9, b: 18 }],
    mapa: [
      'HHHHHHHHHHHHHHHHHHHH',
      'H@_____H_R_R_R____6H',
      'H______H___________H',
      'H__1___H___HHHHH___H',
      'H______H___H___H___H',
      'HHHH_HHH___H_4_H___H',
      'H__________H___H___H',
      'H_R________HH_HH___H',
      'H_R__2_____________H',
      'H_______HHHHHH_HHHHH',
      'H___HHHHH__________H',
      'H___H______R___R___H',
      'H___H__5___________H',
      'H___H_______HHHH_HHH',
      'H___________H______H',
      'H_R____3____H__CC__H',
      'H_R_________H__CC__H',
      'HHHHHHHHHHHHHHHHHHHH',
    ],
  },
];
ZONAS.forEach((z) => { z.total = Math.max(...z.mapa.join('').split('').filter((c) => c >= '1' && c <= '9').map(Number)); });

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
const DIGITOS = { 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '011', '001', '111'], 4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '111', '001', '111'], 6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '010', '010', '010'], 8: ['111', '101', '111', '101', '111'], 9: ['111', '101', '111', '001', '111'] };

function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); f(x); return c; }
const px = (x, i, j, t) => { x.fillStyle = PAL[t]; x.fillRect(i, j, 1, 1); };
function deFilas(filas) { return lienzo(filas[0].length, filas.length, (x) => filas.forEach((f, j) => [...f].forEach((ch, i) => { if (ch !== '.') px(x, i, j, +ch); }))); }
function campo(fn) { return lienzo(T, T, (x) => { for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) { const t = fn(i, j); if (t != null) px(x, i, j, t); } }); }

const pasto = (i, j) => ((i === 3 && j === 4) || (i === 2 && j === 3) || (i === 4 && j === 3) || (i === 11 && j === 11) || (i === 10 && j === 10) || (i === 12 && j === 10) ? 2 : 1);
const piso = (i, j) => (i === 0 || j === 0 ? 1 : (i === 8 && j === 8 ? 1 : 0));
const TIL = {
  '.': campo(pasto),
  ',': campo((i, j) => { const f = [[4, 4], [11, 10]].find(([a, b]) => Math.abs(i - a) + Math.abs(j - b) <= 1); if (f) return i === f[0] && j === f[1] ? 3 : 0; return pasto(i, j); }),
  '=': campo((i, j) => ((i * 7 + j * 3) % 11 === 0 ? 1 : 0)),
  'b': campo((i, j) => (i === 0 || i === 15 ? 3 : j % 4 === 3 ? 2 : (i * 5 + j) % 13 === 0 ? 1 : 0)),
  '#': campo((i, j) => {
    if (j >= 12 && i >= 6 && i <= 9) return j === 15 || i === 6 || i === 9 ? 3 : 2;
    const d = Math.hypot(i - 7.5, j - 6.5);
    if (d < 6.2) return d > 5.2 ? 3 : (i + j < 10 && (i + j) % 3 === 0 ? 1 : 2);
    return pasto(i, j);
  }),
  'o': campo((i, j) => { const d = Math.hypot((i - 7.5) / 1.2, j - 9); if (d < 5) return d > 4 ? 3 : (i < 7 && j < 8 ? 0 : 1); return pasto(i, j); }),
  '_': campo(piso),
  'H': campo((i, j) => (j % 8 === 7 || (j % 16 < 8 ? i % 8 === 7 : (i + 4) % 8 === 7) ? 3 : j % 8 === 0 ? 1 : 2)),
  'R': campo((i, j) => {
    if (i < 2 || i > 13 || j < 1) return piso(i, j);
    if (i === 2 || i === 13 || j === 1 || j === 15) return 3;
    if (j % 4 === 3 && i > 3 && i < 12) return 3;
    if (j % 4 === 1 && (i === 4 || i === 6)) return 0;
    return 2;
  }),
};
const AGUA = [0, 1].map((k) => campo((i, j) => ((j % 6 === 2 && ((i + k * 4) % 8 < 4)) || (j % 6 === 5 && ((i + 4 + k * 4) % 8 < 4)) ? 1 : 2)));
const BLOQUE = {};
for (const n in DIGITOS) BLOQUE[n] = lienzo(T, T, (x) => {
  for (let j = 1; j < 15; j++) for (let i = 1; i < 15; i++) { const borde = i === 1 || i === 14 || j === 1 || j === 14; if ((i === 1 || i === 14) && (j === 1 || j === 14)) continue; px(x, i, j, borde ? 3 : j > 11 ? 1 : 0); }
  DIGITOS[n].forEach((f, j) => [...f].forEach((ch, i) => { if (ch === '1') { x.fillStyle = PAL[3]; x.fillRect(5 + i * 2, 2 + j * 2, 2, 2); } }));
});
function compu(encendida, fase) {
  return lienzo(32, 32, (x) => {
    for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) px(x, i, j, piso(i % 16, j % 16));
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
function terminal(encendida, fase) {
  return campo((i, j) => {
    if (i < 2 || i > 13 || j < 2) return pasto(i, j);
    if (j >= 13) return i >= 4 && i <= 11 ? (j === 15 ? 3 : 2) : pasto(i, j);
    if (i === 2 || i === 13 || j === 2 || j === 12) return 3;
    if (i >= 4 && i <= 11 && j >= 4 && j <= 9) {
      if (!encendida) return i === 5 && j === 5 ? 1 : 2;
      if ((j === 6 && (i === 6 || i === 9)) || (j === 8 && i >= 6 && i <= 9)) return 3;
      return 0;
    }
    if (j === 11 && (i === 5 || i === 8 || i === 11)) return encendida ? ((i + fase) % 2 ? 0 : 1) : 3;
    return 1;
  });
}
const TERM = [terminal(false, 0), terminal(true, 0), terminal(true, 1)];
const BICHO = [0, 1].map((k) => campo((i, j) => {
  const d = Math.hypot((i - 7.5) / 5.5, (j - 9.5) / 4.5);
  if (d < 1) return d > 0.78 ? 3 : (i === 7 || i === 8) ? 3 : (j < 8 && i < 7 ? 0 : 2);
  if (Math.hypot(i - 7.5, j - 4) < 2.6) return (j === 4 && (i === 6 || i === 9)) ? 0 : 3;
  if ((i === 5 && j === 1) || (i === 10 && j === 1) || (i === 6 && j === 2) || (i === 9 && j === 2)) return 3;
  const pata = k ? [8, 11, 14] : [9, 12, 15];
  if ((i === 1 || i === 14) && pata.includes(j)) return 3;
  if ((i === 2 || i === 13) && pata.includes(j - 1)) return 3;
  return null;
}));

// ---------- Juego ----------
let activo = null;
window.abrirMisionExtra = function (opc) {
  if (activo) return;
  opc = opc || {};
  const capa = document.createElement('div');
  capa.className = 'capa retro-capa';
  capa.innerHTML = `<div class="consola">
    <div class="consola-top"><span class="consola-tit">🌟 Misión secreta</span><span class="zona-tag"></span><button class="voz" type="button" aria-label="Escuchar instrucciones">🔊</button><button class="consola-x" type="button" aria-label="Cerrar">×</button></div>
    <div class="bisel"><div class="hud"></div><div class="pantalla-retro"><canvas width="${VW * T}" height="${VH * T}"></canvas><div class="cartel"></div></div></div>
    <div class="mandos"><div class="cruz"><button data-d="arriba" aria-label="Arriba">▲</button><button data-d="izq" aria-label="Izquierda">◀</button><span></span><button data-d="der" aria-label="Derecha">▶</button><button data-d="abajo" aria-label="Abajo">▼</button></div>
    <div class="ayuda-retro"></div></div>
  </div>`;
  document.body.appendChild(capa);
  const cv = capa.querySelector('canvas'), x = cv.getContext('2d');
  x.imageSmoothingEnabled = false;
  const sonar = (t) => { try { if (opc.sonar) opc.sonar(t); } catch (e) {} };
  const claveZona = 'tallerRobots.retroZona';
  let zonaIni = 0;
  try { const g = (localStorage.getItem(claveZona) || '').split(':'); if (!opc.prueba && g[0] === String(opc.ronda || 1)) zonaIni = Math.min(+g[1] || 0, ZONAS.length - 1); } catch (e) {}

  const t0 = performance.now();
  let st, Z, MAPA, ANCHO, ALTO, metaEn;
  function cargarZona(z) {
    Z = ZONAS[z]; MAPA = Z.mapa; ANCHO = MAPA[0].length; ALTO = MAPA.length;
    st = { z, tx: 0, ty: 0, dir: 'arriba', mov: null, paso: 0, sig: 1, bloques: {}, gana: false, sacude: null, aviso: 0, pausa: true, bichos: Z.bichos.map((b) => ({ ...b, dx: 1, px: b.x, py: b.y, t: 0 })) };
    metaEn = null;
    MAPA.forEach((f, j) => [...f].forEach((ch, i) => {
      if (ch === '@') { st.tx = i; st.ty = j; }
      if (ch >= '1' && ch <= '9') st.bloques[ch] = { x: i, y: j };
      if ((ch === 'C' || ch === 'T') && !metaEn) metaEn = { x: i, y: j };
    }));
    capa.querySelector('.zona-tag').textContent = `${z + 1}/${ZONAS.length}`;
    capa.querySelector('.hud').innerHTML = Array.from({ length: Z.total }, (_, i) => `<i data-k="${i + 1}">${i + 1}</i>`).join('') + `<b class="meta-ico">${Z.meta === 'C' ? '🖥️' : '💡'}</b>`;
    capa.querySelector('.ayuda-retro').innerHTML = Array.from({ length: Z.total }, (_, i) => `<i>${i + 1}</i>`).join('') + `<span>→</span><b>${Z.meta === 'C' ? '🖥️' : '💡'}</b>`;
    hud();
    cartel(`<small>Zona ${z + 1}</small>${Z.nombre}`, 1300, () => { st.pausa = false; });
    try { if (!opc.prueba) localStorage.setItem(claveZona, `${opc.ronda || 1}:${z}`); } catch (e) {}
  }
  let tCartel;
  function cartel(html, ms, luego) {
    const c = capa.querySelector('.cartel'); c.innerHTML = html; c.classList.add('ver');
    clearTimeout(tCartel); tCartel = setTimeout(() => { c.classList.remove('ver'); if (luego) luego(); }, ms);
  }
  const celda = (i, j) => (i < 0 || j < 0 || i >= ANCHO || j >= ALTO ? '#' : MAPA[j][i]);
  const bloqueEn = (i, j) => Object.keys(st.bloques).find((k) => st.bloques[k] && st.bloques[k].x === i && st.bloques[k].y === j);
  const bichoEn = (i, j) => st.bichos.find((b) => (b.x === i && b.y === j) || (b.px === i && b.py === j));
  const fijo = (i, j) => { const c = celda(i, j); return '#~oCTHR'.includes(c) || !!bloqueEn(i, j); };
  const juntoMeta = () => [[0, -1], [0, 1], [-1, 0], [1, 0]].some(([a, b]) => { const c = celda(st.tx + a, st.ty + b); return c === 'C' || c === 'T'; });
  function hud() { capa.querySelectorAll('.hud i').forEach((e) => { const k = +e.dataset.k; e.classList.toggle('lleno', k < st.sig); e.classList.toggle('toca', k === st.sig && !st.gana); }); }
  function avisar() { if (performance.now() - st.aviso < 450) return; st.aviso = performance.now(); sonar('mal'); const h = capa.querySelector('.hud'); h.classList.remove('avisa'); void h.offsetWidth; h.classList.add('avisa'); }

  const DV = { arriba: [0, -1], abajo: [0, 1], izq: [-1, 0], der: [1, 0] };
  let pulsada = null;
  function intentar(d) {
    if (st.mov || st.gana || st.pausa) return;
    st.dir = d;
    const [dx, dy] = DV[d], nx = st.tx + dx, ny = st.ty + dy;
    const b = bloqueEn(nx, ny);
    if (b) {
      if (+b === st.sig) { st.bloques[b] = null; st.sig++; sonar('bien'); hud(); }
      else { if (!st.sacude || performance.now() - st.sacude.t > 400) st.sacude = { k: b, t: performance.now() }; avisar(); }
      return;
    }
    const c = celda(nx, ny);
    if (c === 'C' || c === 'T') { tocarMeta(); return; }
    const bi = bichoEn(nx, ny);
    if (bi) { bi.toque = performance.now(); avisar(); return; }
    if (!fijo(nx, ny)) { st.mov = { dx, dy, t: performance.now() }; st.paso++; }
  }
  function tocarMeta() {
    if (st.gana) return;
    if (st.sig <= Z.total) { avisar(); return; }
    st.gana = true; st.tg = performance.now(); hud(); sonar('gana');
    const ultima = st.z === ZONAS.length - 1;
    setTimeout(() => {
      if (!activo) return;
      if (ultima) final();
      else cartel('<small>¡Muy bien!</small>⭐', 1100, () => cargarZona(st.z + 1));
    }, ultima ? 2200 : 1400);
  }
  function final() {
    if (!activo) return;
    const seg = Math.round((performance.now() - t0) / 1000);
    try { if (!opc.prueba) { localStorage.setItem('tallerRobots.insignia', String(opc.ronda || 1)); localStorage.removeItem(claveZona); } } catch (e) {}
    const conf = Array.from({ length: 28 }, (_, i) => `<i style="left:${(i * 37) % 100}%;background:${['#ff8a1f', '#2bb673', '#3a86ff', '#ffd23f', '#ef476f', '#8338ec'][i % 6]};animation-delay:${((i * 7) % 10) / 20}s;animation-duration:${1.4 + ((i * 13) % 10) / 10}s"></i>`).join('');
    const fin = document.createElement('div');
    fin.className = 'retro-fin';
    const mm = Math.floor(seg / 60), ss = String(seg % 60).padStart(2, '0');
    fin.innerHTML = `<div class="confeti">${conf}</div><div class="premio"><div class="icono" style="font-size:72px">🌟</div><h2>¡Encendiste la supercomputadora!</h2><p style="font-size:20px">Insignia de Súper Programador<br>⭐⭐⭐ · ⏱️ ${mm}:${ss}</p><button class="grande" type="button">🏆</button></div>`;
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
  capa.querySelector('.voz').addEventListener('click', () => { if (opc.hablar) opc.hablar(`Zona ${st.z + 1}. Camina con las flechas. Recoge los bloques en orden, del uno al ${Z.total}. Cuidado con los bichos: no te dejan pasar. Después ve a la ${Z.meta === 'C' ? 'supercomputadora' : 'máquina'} para encenderla.`); });
  capa.querySelector('.consola-x').addEventListener('click', cerrar);

  const DUR = 170, PASO_BICHO = 520, MOV_BICHO = 300;
  function moverBichos(ahora) {
    for (const b of st.bichos) {
      if (ahora - b.t < PASO_BICHO) continue;
      b.t = ahora; b.px = b.x; b.py = b.y;
      const k = b.eje === 'x' ? 'x' : 'y';
      for (let intento = 0; intento < 2; intento++) {
        const n = b[k] + b.dx;
        const nx = k === 'x' ? n : b.x, ny = k === 'y' ? n : b.y;
        const jug = (st.tx === nx && st.ty === ny) || (st.mov && st.tx + st.mov.dx === nx && st.ty + st.mov.dy === ny);
        const otro = st.bichos.some((o) => o !== b && ((o.x === nx && o.y === ny) || (o.px === nx && o.py === ny)));
        if (n < b.a || n > b.b || fijo(nx, ny) || jug || otro) { b.dx = -b.dx; continue; }
        b[k] = n; b.mt = ahora; break;
      }
    }
  }
  let raf;
  function cuadro(ahora) {
    raf = requestAnimationFrame(cuadro);
    if (!st.pausa && !st.gana) moverBichos(ahora);
    let ox = 0, oy = 0;
    if (st.mov) {
      const p = Math.min(1, (ahora - st.mov.t) / DUR);
      ox = st.mov.dx * p * T; oy = st.mov.dy * p * T;
      if (p >= 1) {
        st.tx += st.mov.dx; st.ty += st.mov.dy; st.mov = null; ox = oy = 0;
        if (juntoMeta() && st.sig > Z.total) tocarMeta();
        if (pulsada) intentar(pulsada);
      }
    }
    const jx = st.tx * T + ox, jy = st.ty * T + oy;
    const cx = Math.max(0, Math.min(ANCHO * T - VW * T, Math.round(jx - (VW * T) / 2 + T / 2)));
    const cy = Math.max(0, Math.min(ALTO * T - VH * T, Math.round(jy - (VH * T) / 2 + T / 2)));
    const fAgua = Math.floor(ahora / 500) % 2;
    const interior = Z.meta === 'C';
    x.fillStyle = PAL[0]; x.fillRect(0, 0, cv.width, cv.height);
    const i0 = Math.floor(cx / T), j0 = Math.floor(cy / T);
    for (let j = j0; j <= j0 + VH; j++) for (let i = i0; i <= i0 + VW; i++) {
      let c = celda(i, j); if (c === '@' || c === 'C' || c === 'T' || (c >= '1' && c <= '9')) c = interior ? '_' : '.';
      x.drawImage(c === '~' ? AGUA[fAgua] : TIL[c] || TIL['.'], i * T - cx, j * T - cy);
    }
    const fase = st.gana ? 1 + (Math.floor(ahora / 200) % 2) : 0;
    x.drawImage(Z.meta === 'C' ? COMPU[fase] : TERM[fase], metaEn.x * T - cx, metaEn.y * T - cy);
    for (const k in st.bloques) {
      const b = st.bloques[k]; if (!b) continue;
      let dx = 0; const bob = +k === st.sig ? (Math.floor(ahora / 300) % 2) : 0;
      if (st.sacude && st.sacude.k === k && ahora - st.sacude.t < 400) dx = Math.round(Math.sin((ahora - st.sacude.t) / 25) * 2);
      x.drawImage(BLOQUE[k], b.x * T - cx + dx, b.y * T - cy - bob);
    }
    for (const b of st.bichos) {
      const p = b.mt ? Math.min(1, (ahora - b.mt) / MOV_BICHO) : 1;
      let bx = (b.px + (b.x - b.px) * p) * T, by = (b.py + (b.y - b.py) * p) * T;
      if (b.toque && ahora - b.toque < 400) bx += Math.round(Math.sin((ahora - b.toque) / 25) * 2);
      x.drawImage(BICHO[Math.floor(ahora / 180) % 2], Math.round(bx - cx), Math.round(by - cy));
    }
    const fr = st.mov ? (st.paso % 2 ? 1 : 3) : 0;
    x.drawImage(SPR_IMG[st.dir][fr], Math.round(jx - cx), Math.round(jy - cy) - 1);
    if (st.gana) {
      const t = (ahora - st.tg) / 1000, m = Z.meta === 'C' ? 16 : 8;
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + t * 2, r = m + 4 + Math.sin(t * 4) * 4; x.fillStyle = PAL[k % 2 ? 0 : 3]; x.fillRect(Math.round(metaEn.x * T - cx + m + Math.cos(a) * r), Math.round(metaEn.y * T - cy + m + Math.sin(a) * r), 2, 2); }
    }
  }

  function cerrar() {
    cancelAnimationFrame(raf); clearTimeout(tCartel); removeEventListener('keydown', abajoT); removeEventListener('keyup', arribaT);
    capa.remove(); activo = null; if (typeof opc.alCerrar === 'function') opc.alCerrar();
  }
  activo = { cerrar, estado: () => ({ z: st.z, x: st.tx, y: st.ty, sig: st.sig, total: Z.total, gana: st.gana, pausa: st.pausa, mov: !!st.mov, bichos: st.bichos.map((b) => [b.x, b.y, b.px, b.py]) }) };
  cargarZona(zonaIni);
  raf = requestAnimationFrame(cuadro);
};
window.cerrarMisionExtra = () => { if (activo) activo.cerrar(); };
window.MISION_EXTRA = { ZONAS, estado: () => activo && activo.estado() };
// Casco claro, camiseta oscura y pantalón medio: así el personaje resalta sobre el pasto.
const recolor = (filas) => filas.map((f, j) => f.replace(/[0-3]/g, (c) => (j <= 9 ? { 2: '0', 1: '1' }[c] : j <= 13 ? { 1: '2' }[c] : { 2: '1' }[c]) || c));
const SPR_IMG = {};
for (const d in SPR) SPR_IMG[d] = SPR[d].map((f) => deFilas(recolor(f)));
})();
