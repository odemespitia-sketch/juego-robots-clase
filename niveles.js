/* Temas y 20 niveles. Cada nivel es de un tipo: arrastrar (drag), elegir, o grilla (programar al robot). */
const TEMAS = [
  { n: 'Secuencias', i: '🔢', c: '#ff8a1f' },
  { n: 'Clasificación', i: '🗂️', c: '#2bb673' },
  { n: 'Paso a paso', i: '👣', c: '#3a86ff' },
  { n: 'Bloques', i: '🧩', c: '#8338ec' },
  { n: 'Bugs', i: '🐞', c: '#ef4b4b' },
  { n: 'Circuitos', i: '⚡', c: '#e0a800' },
  { n: 'Máquinas simples', i: '⚙️', c: '#0096c7' },
];

const em = (x) => `<span class="emo">${x}</span>`;
const forma = (t, col) => {
  const f = { o: `<circle cx="30" cy="30" r="22"/>`, c: `<rect x="9" y="9" width="42" height="42" rx="3"/>`, t: `<path d="M30 6L55 52H5Z"/>` }[t];
  return `<svg viewBox="0 0 60 60" class="forma"><g fill="${col}" stroke="#1b2333" stroke-width="2.5" stroke-linejoin="round">${f}</g></svg>`;
};
const hueco = (t) => {
  const f = { o: `<circle cx="30" cy="30" r="22"/>`, c: `<rect x="9" y="9" width="42" height="42" rx="3"/>`, t: `<path d="M30 6L55 52H5Z"/>` }[t];
  return `<svg viewBox="0 0 60 60" class="forma"><g fill="none" stroke="#1b2333" stroke-width="3" stroke-dasharray="6 5" stroke-linejoin="round">${f}</g></svg>`;
};
const K = '#1b2333';
const MAQ = {
  rampa: `<svg viewBox="0 0 64 64" class="maq"><path d="M4 56H60V18Z" fill="#d9a066" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/><g transform="rotate(-34 30 38)"><rect x="22" y="22" width="16" height="16" rx="2" fill="#ff8a1f" stroke="${K}" stroke-width="2.5"/></g></svg>`,
  polea: `<svg viewBox="0 0 64 64" class="maq"><path d="M8 6H56" stroke="${K}" stroke-width="4"/><path d="M32 6V14" stroke="${K}" stroke-width="3"/><circle cx="32" cy="22" r="10" fill="#9aa5b8" stroke="${K}" stroke-width="2.5"/><circle cx="32" cy="22" r="3" fill="${K}"/><path d="M22 22V58M42 22V40" stroke="#b5651d" stroke-width="2.5"/><path d="M35 40H49L47 54H37Z" fill="#3a86ff" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/></svg>`,
  palanca: `<svg viewBox="0 0 64 64" class="maq"><path d="M24 56L32 40L40 56Z" fill="#ff8a1f" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/><g transform="rotate(-14 32 40)"><rect x="2" y="36" width="60" height="6" rx="2" fill="#d9a066" stroke="${K}" stroke-width="2.5"/></g><ellipse cx="11" cy="28" rx="9" ry="7" fill="#8d8d8d" stroke="${K}" stroke-width="2.5"/></svg>`,
  rueda: `<svg viewBox="0 0 64 64" class="maq"><circle cx="32" cy="32" r="24" fill="#3c4556" stroke="${K}" stroke-width="2.5"/><circle cx="32" cy="32" r="15" fill="#c9d1de" stroke="${K}" stroke-width="2"/><path d="M32 17V47M17 32H47M21 21L43 43M43 21L21 43" stroke="${K}" stroke-width="2"/><circle cx="32" cy="32" r="4" fill="${K}"/></svg>`,
};

const NIVELES = [
  // 1-3 SECUENCIAS
  { tema: 0, titulo: 'Ordena 1, 2, 3', voz: 'Arrastra los dibujos en orden. ¿Qué pasa primero, después y al final?', t: 40, tipo: 'drag', modo: 'fila',
    piezas: [{ id: 'b', h: em('🐣') }, { id: 'c', h: em('🐥') }, { id: 'a', h: em('🥚') }],
    metas: [{ id: '1', h: '1', acepta: ['a'] }, { id: '2', h: '2', acepta: ['b'] }, { id: '3', h: '3', acepta: ['c'] }] },
  { tema: 0, titulo: 'Ordena 1, 2, 3, 4', voz: 'Ordena cómo crece la planta, desde la semilla hasta el árbol.', t: 50, tipo: 'drag', modo: 'fila',
    piezas: [{ id: 'c', h: em('🪴') }, { id: 'a', h: em('🌰') }, { id: 'd', h: em('🌳') }, { id: 'b', h: em('🌱') }],
    metas: [{ id: '1', h: '1', acepta: ['a'] }, { id: '2', h: '2', acepta: ['b'] }, { id: '3', h: '3', acepta: ['c'] }, { id: '4', h: '4', acepta: ['d'] }] },
  { tema: 0, titulo: '¿Qué sigue?', voz: 'Mira el patrón de colores. ¿Qué dos colores siguen?', t: 50, tipo: 'drag', modo: 'fila',
    antes: ['🔴', '🔵', '🟡', '🔴', '🔵', '🟡', '🔴'].map(em).join(''),
    piezas: [{ id: 'g', h: em('🟢') }, { id: 'y', h: em('🟡') }, { id: 'r', h: em('🔴') }, { id: 'b', h: em('🔵') }],
    metas: [{ id: '1', h: '?', acepta: ['b'] }, { id: '2', h: '?', acepta: ['y'] }] },
  // 4-6 CLASIFICACIÓN
  { tema: 1, titulo: '¿Usa electricidad?', voz: 'Lleva cada cosa a su caja. ¿Funciona con electricidad, o no?', t: 50, tipo: 'drag', modo: 'cajas',
    piezas: [{ id: 'si1', h: em('💡') }, { id: 'no1', h: em('🪁') }, { id: 'si2', h: em('📺') }, { id: 'no2', h: em('📚') }, { id: 'si3', h: em('🔦') }, { id: 'no3', h: em('🧸') }],
    metas: [{ id: 'si', h: em('🔌') + '<b>Sí</b>', acepta: ['si1', 'si2', 'si3'], cap: 3 }, { id: 'no', h: em('✋') + '<b>No</b>', acepta: ['no1', 'no2', 'no3'], cap: 3 }] },
  { tema: 1, titulo: 'Por su forma', voz: 'Separa por forma: círculos, cuadrados y triángulos. ¡No importa el color!', t: 60, tipo: 'drag', modo: 'cajas',
    piezas: [{ id: 'o1', h: forma('o', '#ef4b4b') }, { id: 't1', h: forma('t', '#3a86ff') }, { id: 'c1', h: forma('c', '#2bb673') }, { id: 'o2', h: forma('o', '#ffbe0b') }, { id: 'c2', h: forma('c', '#ef4b4b') }, { id: 't2', h: forma('t', '#ffbe0b') }],
    metas: [{ id: 'o', h: hueco('o'), acepta: ['o1', 'o2'], cap: 2 }, { id: 'c', h: hueco('c'), acepta: ['c1', 'c2'], cap: 2 }, { id: 't', h: hueco('t'), acepta: ['t1', 't2'], cap: 2 }] },
  { tema: 1, titulo: 'Entra o sale', voz: 'Algunas partes le dan información a la computadora: entran. Otras nos muestran o nos dejan oír: salen. Clasifícalas.', t: 70, tipo: 'drag', modo: 'cajas',
    piezas: [{ id: 'e1', h: em('⌨️') }, { id: 's1', h: em('🖨️') }, { id: 'e2', h: em('🖱️') }, { id: 's2', h: em('🔊') }, { id: 'e3', h: em('🎤') }, { id: 's3', h: em('🎧') }, { id: 'e4', h: em('📷') }],
    metas: [{ id: 'e', h: `<span class="flujo">${em('👆')}<i>→</i>${em('💻')}</span><b>Entra</b>`, acepta: ['e1', 'e2', 'e3', 'e4'], cap: 4 }, { id: 's', h: `<span class="flujo">${em('💻')}<i>→</i>${em('👀')}</span><b>Sale</b>`, acepta: ['s1', 's2', 's3'], cap: 3 }] },
  // 7-9 PASO A PASO
  { tema: 2, titulo: 'Llega a la batería', voz: 'Toca las flechas para darle órdenes a tu robot. Después toca el botón verde para que camine hasta la batería.', t: 45, tipo: 'grilla', modo: 'tocar',
    w: 4, h: 1, ini: [0, 0], meta: [3, 0], rocas: [], max: 5 },
  { tema: 2, titulo: 'Baja y llega', voz: 'Ahora el camino tiene curvas. Da las órdenes paso a paso y prueba.', t: 60, tipo: 'grilla', modo: 'tocar',
    w: 4, h: 4, ini: [0, 0], meta: [2, 3], rocas: [[1, 1], [3, 2]], max: 7 },
  { tema: 2, titulo: 'Esquiva las rocas', voz: 'Cuidado con las rocas. Busca un camino y dale todas las órdenes a tu robot.', t: 90, tipo: 'grilla', modo: 'tocar',
    w: 5, h: 5, ini: [0, 0], meta: [4, 4], rocas: [[1, 0], [1, 1], [3, 1], [3, 2], [1, 3], [4, 3]], max: 10 },
  // 10-12 BLOQUES
  { tema: 3, titulo: 'Arma el programa', voz: 'Arrastra los bloques al programa, uno debajo del otro. Luego toca el botón verde.', t: 70, tipo: 'grilla', modo: 'bloques',
    w: 4, h: 4, ini: [0, 3], meta: [3, 0], rocas: [[1, 2], [2, 2], [2, 3], [3, 2]], max: 7 },
  { tema: 3, titulo: 'Bloques que repiten', voz: 'Solo caben dos bloques. Toca un bloque del programa para que se repita más veces: por dos, por tres, por cuatro.', t: 80, tipo: 'grilla', modo: 'bloques', veces: true,
    w: 5, h: 5, ini: [0, 0], meta: [4, 4], rocas: [[2, 2], [1, 3], [3, 1]], max: 2 },
  { tema: 3, titulo: 'Programa corto', voz: 'Solo caben cuatro bloques. Usa las repeticiones y esquiva las rocas.', t: 100, tipo: 'grilla', modo: 'bloques', veces: true,
    w: 6, h: 6, ini: [0, 0], meta: [5, 5], rocas: [[0, 3], [4, 0], [2, 4], [4, 2], [1, 2], [5, 1]], max: 4 },
  // 13-15 BUGS
  { tema: 4, titulo: 'Encuentra el bug', voz: 'Este programa tiene un error, un bug. Toca el bloque equivocado para cambiar su flecha. Luego prueba.', t: 60, tipo: 'grilla', modo: 'bug',
    w: 4, h: 3, ini: [0, 0], meta: [3, 2], rocas: [[1, 1], [2, 2]], prog: [['R', 1], ['R', 1], ['R', 1], ['D', 1], ['R', 1]] },
  { tema: 4, titulo: 'Arregla el camino', voz: 'El robot choca con una roca. Busca el bloque malo y arréglalo.', t: 80, tipo: 'grilla', modo: 'bug',
    w: 5, h: 5, ini: [0, 0], meta: [4, 2], rocas: [[1, 0], [2, 1], [3, 3], [4, 0]], prog: [['D', 1], ['D', 1], ['R', 1], ['U', 1], ['R', 1], ['R', 1]] },
  { tema: 4, titulo: 'Dos bugs', voz: '¡Ahora hay dos bugs escondidos! Encuéntralos y arréglalos.', t: 100, tipo: 'grilla', modo: 'bug',
    w: 5, h: 5, ini: [0, 4], meta: [4, 0], rocas: [[0, 0], [1, 1], [3, 2], [3, 3], [4, 4]], prog: [['R', 2], ['D', 3], ['L', 2], ['U', 1]] },
  // 16-17 CIRCUITOS
  { tema: 5, titulo: 'Enciende el bombillo', voz: 'Pon la pila y el bombillo en el circuito. Después cierra el interruptor tocándolo.', t: 60, tipo: 'drag', modo: 'circuito',
    piezas: [{ id: 'ban', h: em('🍌') }, { id: 'pila', h: em('🔋') }, { id: 'oso', h: em('🧸') }, { id: 'foco', h: em('💡') }],
    metas: [{ id: 'p', h: '', acepta: ['pila'] }, { id: 'f', h: '', acepta: ['foco'] }] },
  { tema: 5, titulo: '¿Deja pasar la corriente?', voz: 'Si pones metal en el circuito, el bombillo prende. Si pones plástico, madera o tela, no prende. Clasifica.', t: 80, tipo: 'drag', modo: 'cajas',
    piezas: [{ id: 'si1', h: em('🔑') }, { id: 'no1', h: em('🧸') }, { id: 'si2', h: em('📎') }, { id: 'no2', h: em('🪵') }, { id: 'si3', h: em('🥄') }, { id: 'no3', h: em('🧦') }],
    metas: [{ id: 'si', h: `<span class="foco on">${em('💡')}</span><b>Prende</b>`, acepta: ['si1', 'si2', 'si3'], cap: 3 }, { id: 'no', h: `<span class="foco off">${em('💡')}</span><b>No prende</b>`, acepta: ['no1', 'no2', 'no3'], cap: 3 }] },
  // 18-20 MÁQUINAS SIMPLES
  { tema: 6, titulo: 'La rueda', voz: 'El robot quiere mover la caja. ¿Qué ruedas le pones al carrito para que ruede?', t: 45, tipo: 'elegir', escena: 'carro',
    opciones: [{ id: 'c', h: forma('c', '#3c4556') }, { id: 't', h: forma('t', '#3c4556') }, { id: 'o', h: forma('o', '#3c4556') }], ok: 'o' },
  { tema: 6, titulo: 'La palanca', voz: 'La roca pesa mucho. ¿Dónde pones el triángulo para que el robot la levante con poca fuerza?', t: 60, tipo: 'elegir', escena: 'palanca', ok: 'a' },
  { tema: 6, titulo: 'Cada máquina a su trabajo', voz: 'Lleva cada máquina al trabajo donde ayuda. La rampa, la polea y la palanca. ¡Una sobra!', t: 90, tipo: 'drag', modo: 'trabajos',
    piezas: [{ id: 'rueda', h: MAQ.rueda }, { id: 'polea', h: MAQ.polea }, { id: 'rampa', h: MAQ.rampa }, { id: 'palanca', h: MAQ.palanca }],
    metas: [{ id: 'camion', h: em('📦') + '<i>→</i>' + em('🚚'), acepta: ['rampa'] }, { id: 'pozo', h: `<span class="pozo">${em('🪣')}<s></s></span>`, acepta: ['polea'] }, { id: 'roca', h: em('🪨') + '<i>↑</i>', acepta: ['palanca'] }] },
];

/* ---------- Motor de arrastrar y soltar (mouse y dedo). Un toque selecciona, otro toque suelta. ---------- */
function arrastre(root, alSoltar, alTocar) {
  let sel = null, d = null;
  const limpiarSel = () => { if (sel) sel.classList.remove('elegida'); sel = null; root.classList.remove('con-seleccion'); };
  const metaEn = (x, y) => { const el = document.elementFromPoint(x, y); return el && el.closest ? el.closest('.meta') : null; };
  let marcada = null;
  const marcar = (m) => { if (marcada === m) return; if (marcada) marcada.classList.remove('sobre'); marcada = m; if (m) m.classList.add('sobre'); };
  const mover = (e) => {
    if (!d) return;
    const dist = Math.hypot(e.clientX - d.x0, e.clientY - d.y0);
    if (!d.clon && dist > 8) {
      d.clon = d.p.cloneNode(true); d.clon.classList.add('volando'); d.clon.classList.remove('elegida');
      d.clon.style.width = d.w + 'px'; d.clon.style.height = d.h + 'px';
      document.body.appendChild(d.clon); d.p.classList.add('fantasma'); limpiarSel();
    }
    if (d.clon) {
      d.clon.style.transform = `translate(${e.clientX - d.dx}px, ${e.clientY - d.dy}px) scale(1.08)`;
      marcar(metaEn(e.clientX, e.clientY));
    }
  };
  const soltar = (e) => {
    window.removeEventListener('pointermove', mover); window.removeEventListener('pointerup', soltar); window.removeEventListener('pointercancel', soltar);
    if (!d) return;
    const { p, clon } = d; d = null; marcar(null);
    if (clon) {
      clon.remove(); p.classList.remove('fantasma');
      const m = metaEn(e.clientX, e.clientY);
      if (m) alSoltar(p, m);
    } else if (alTocar) {
      alTocar(p);
    } else {
      if (sel === p) { limpiarSel(); return; }
      limpiarSel(); sel = p; p.classList.add('elegida'); root.classList.add('con-seleccion');
    }
  };
  root.addEventListener('pointerdown', (e) => {
    const p = e.target.closest('.pieza');
    if (p && !p.classList.contains('puesta') && root.contains(p)) {
      if (e.button > 0) return;
      e.preventDefault();
      const r = p.getBoundingClientRect();
      d = { p, x0: e.clientX, y0: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, h: r.height, clon: null };
      window.addEventListener('pointermove', mover); window.addEventListener('pointerup', soltar); window.addEventListener('pointercancel', soltar);
      return;
    }
    const m = e.target.closest('.meta');
    if (m && sel) { const s = sel; limpiarSel(); alSoltar(s, m); }
  });
}

const barajar = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pausa = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- Montar un nivel. api = { error(el), exito(), robot } ---------- */
function montarNivel(L, cont, api) {
  if (L.tipo === 'drag') return nivelArrastrar(L, cont, api);
  if (L.tipo === 'elegir') return nivelElegir(L, cont, api);
  if (L.tipo === 'grilla') return nivelGrilla(L, cont, api);
}

function nivelArrastrar(L, cont, api) {
  const piezasHTML = barajar(L.piezas).map((p) => `<button class="pieza" data-id="${p.id}" type="button">${p.h}</button>`).join('');
  let metasHTML;
  if (L.modo === 'circuito') {
    metasHTML = `<div class="circuito">
      <svg viewBox="0 0 320 200" class="cables"><path id="cable" d="M60 40H260V160H60Z" fill="none" stroke="#1b2333" stroke-width="7" stroke-linejoin="round"/></svg>
      <div class="meta hueco-c" data-meta="p" style="left:5%;top:30%"><span class="pista">${em('🔋')}</span></div>
      <div class="meta hueco-c" data-meta="f" style="left:61%;top:-1%"><span class="pista">${em('💡')}</span></div>
      <button class="interruptor" type="button" disabled aria-label="Interruptor"><span></span></button>
    </div>`;
  } else {
    metasHTML = `<div class="metas ${L.modo}">` + L.metas.map((m) => `<div class="meta ${L.modo === 'fila' ? 'casilla' : 'caja'}" data-meta="${m.id}"><div class="rotulo">${m.h}</div><div class="dentro"></div></div>`).join('') + `</div>`;
  }
  cont.innerHTML = `${L.antes ? `<div class="patron">${L.antes}${L.metas.map(() => '').join('')}</div>` : ''}${metasHTML}<div class="bandeja">${piezasHTML}</div>`;
  if (L.antes) { const pat = cont.querySelector('.patron'); const fila = cont.querySelector('.metas'); pat.appendChild(fila); }
  const total = L.metas.reduce((s, m) => s + (m.cap || 1), 0);
  let puestas = 0;
  arrastre(cont, (p, m) => {
    const def = L.metas.find((x) => x.id === m.dataset.meta);
    const dentro = m.querySelector('.dentro') || m;
    const lleno = dentro.querySelectorAll('.pieza').length >= (def.cap || 1);
    if (!def || lleno || !def.acepta.includes(p.dataset.id)) { api.error(p); m.classList.add('mal'); setTimeout(() => m.classList.remove('mal'), 500); return; }
    p.classList.add('puesta'); p.disabled = true;
    const pista = m.querySelector('.pista'); if (pista) pista.remove();
    dentro.appendChild(p); m.classList.add('bien-flash'); setTimeout(() => m.classList.remove('bien-flash'), 500);
    api.sonar('bien');
    puestas++;
    if (puestas === total) {
      if (L.modo === 'circuito') {
        const sw = cont.querySelector('.interruptor'); sw.disabled = false; sw.classList.add('llama');
        sw.addEventListener('click', () => { sw.classList.add('cerrado'); sw.classList.remove('llama'); cont.querySelector('.circuito').classList.add('encendido'); api.sonar('bien'); setTimeout(api.exito, 900); }, { once: true });
      } else setTimeout(api.exito, 450);
    }
  });
}

function nivelElegir(L, cont, api) {
  let escena = '', ops = '';
  if (L.escena === 'carro') {
    escena = `<div class="escena carro-escena"><div class="carro"><span class="carga">${em('📦')}</span><div class="tabla"></div><div class="ruedas"><span></span><span></span></div></div><div class="empuja">${api.robot}</div><div class="piso"></div></div>`;
    ops = `<div class="opciones">` + L.opciones.map((o) => `<button class="op" data-op="${o.id}" type="button">${o.h}</button>`).join('') + `</div>`;
  }
  if (L.escena === 'palanca') {
    escena = `<div class="escena palanca-escena">
      <svg viewBox="0 0 320 170" class="pal-svg">
        <g class="viga"><rect x="20" y="96" width="280" height="10" rx="3" fill="#d9a066" stroke="${K}" stroke-width="3"/>
          <ellipse cx="48" cy="78" rx="30" ry="20" fill="#8d8d8d" stroke="${K}" stroke-width="3"/><path d="M30 74q10-8 22-4" stroke="#b7b7b7" stroke-width="4" fill="none"/></g>
        <line x1="0" y1="160" x2="320" y2="160" stroke="${K}" stroke-width="3"/>
        ${[['a', 92], ['b', 160], ['c', 228]].map(([id, x]) => `<g class="op fulcro" data-op="${id}" data-x="${x}"><rect x="${x - 30}" y="100" width="60" height="62" fill="transparent"/><path d="M${x} 107L${x + 22} 158H${x - 22}Z" fill="#fff" stroke="${K}" stroke-width="3" stroke-dasharray="6 4" stroke-linejoin="round"/></g>`).join('')}
      </svg>
      <div class="empuja-pal">${api.robot}</div></div>`;
  }
  cont.innerHTML = escena + ops;
  let listo = false;
  cont.querySelectorAll('[data-op]').forEach((b) => b.addEventListener('click', async () => {
    if (listo) return;
    const id = b.dataset.op;
    if (L.escena === 'carro') {
      const rs = cont.querySelectorAll('.ruedas span');
      rs.forEach((s) => (s.innerHTML = b.innerHTML));
      const carro = cont.querySelector('.carro');
      if (id !== L.ok) { carro.classList.remove('atasca'); void carro.offsetWidth; carro.classList.add('atasca'); api.error(b); return; }
      listo = true; b.classList.add('bien'); carro.classList.add('rueda'); cont.querySelector('.empuja').classList.add('rueda'); api.sonar('bien'); await pausa(1500); api.exito();
    }
    if (L.escena === 'palanca') {
      const x = +b.dataset.x, viga = cont.querySelector('.viga');
      cont.querySelectorAll('.fulcro').forEach((f) => f.classList.remove('puesto'));
      b.classList.add('puesto');
      viga.style.transformOrigin = `${x}px 101px`;
      viga.classList.remove('sube', 'tiembla'); void viga.getBoundingClientRect();
      if (id !== L.ok) { viga.classList.add('tiembla'); api.error(null); return; }
      listo = true; viga.classList.add('sube'); api.sonar('bien'); await pausa(1500); api.exito();
    }
  }));
}

const DIRS = { U: [0, -1], R: [1, 0], D: [0, 1], L: [-1, 0] };
const ROT = { U: -90, R: 0, D: 90, L: 180 };
const flecha = (d) => `<svg viewBox="0 0 24 24" class="flecha" style="transform:rotate(${ROT[d]}deg)"><path d="M4 12h13M12 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function nivelGrilla(L, cont, api) {
  const esRoca = (x, y) => L.rocas.some(([a, b]) => a === x && b === y);
  let prog = L.modo === 'bug' ? L.prog.map(([d, n]) => ({ d, n })) : [];
  const max = L.modo === 'bug' ? prog.length : L.max;
  let celdas = '';
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
    celdas += `<div class="celda">${esRoca(x, y) ? em('🪨') : ''}${L.meta[0] === x && L.meta[1] === y ? `<span class="objetivo">${em('🔋')}</span>` : ''}</div>`;
  }
  const paleta = L.modo === 'bug' ? `<div class="aviso-bug">${em('🐞')}<span>Toca el bloque malo</span></div>`
    : `<div class="paleta">${['U', 'R', 'D', 'L'].map((d) => `<button class="${L.modo === 'bloques' ? 'pieza bloque' : 'tecla'} d-${d}" data-d="${d}" type="button" aria-label="Flecha">${flecha(d)}</button>`).join('')}</div>`;
  cont.innerHTML = `<div class="grilla-zona">
      <div class="tablero" style="--w:${L.w};--h:${L.h}"><div class="celdas">${celdas}</div><div class="bot">${api.robot}</div></div>
      <div class="lado">
        ${paleta}
        <div class="programa ${L.modo === 'bloques' ? 'meta' : ''}" data-meta="prog"><div class="inicio">▶</div><div class="lista"></div></div>
        <div class="acciones">
          ${L.modo === 'bug' ? '' : `<button class="btn-borrar" type="button" aria-label="Borrar todo">${em('🗑️')}</button>`}
          <button class="btn-correr" type="button" aria-label="Probar">▶</button>
        </div>
      </div></div>`;
  const tablero = cont.querySelector('.tablero'), bot = cont.querySelector('.bot'), lista = cont.querySelector('.lista');
  const poner = (x, y) => { bot.style.setProperty('--x', x); bot.style.setProperty('--y', y); };
  poner(L.ini[0], L.ini[1]);
  let corriendo = false;
  const dibujar = () => {
    let h = prog.map((b, i) => `<button class="bloque-p d-${b.d}" data-i="${i}" type="button">${flecha(b.d)}${(L.veces || L.modo === 'bug') ? `<b>×${b.n}</b>` : ''}${L.modo !== 'bug' && L.veces ? `<s data-x="${i}" aria-label="Quitar">×</s>` : ''}</button>`).join('');
    for (let i = prog.length; i < max; i++) h += `<span class="vacio"></span>`;
    lista.innerHTML = h;
  };
  dibujar();
  const agregar = (d) => { if (corriendo) return; if (prog.length >= max) { api.error(lista); return; } prog.push({ d, n: 1 }); api.sonar('clic'); dibujar(); };
  if (L.modo === 'tocar') cont.querySelectorAll('.tecla').forEach((b) => b.addEventListener('click', () => agregar(b.dataset.d)));
  if (L.modo === 'bloques') arrastre(cont, (p, m) => { if (m.dataset.meta === 'prog') agregar(p.dataset.d); }, (p) => agregar(p.dataset.d));
  lista.addEventListener('click', (e) => {
    if (corriendo) return;
    const x = e.target.closest('[data-x]');
    if (x) { prog.splice(+x.dataset.x, 1); dibujar(); return; }
    const b = e.target.closest('.bloque-p'); if (!b) return;
    const i = +b.dataset.i;
    if (L.modo === 'bug') { const o = ['U', 'R', 'D', 'L']; prog[i].d = o[(o.indexOf(prog[i].d) + 1) % 4]; }
    else if (L.veces) prog[i].n = (prog[i].n % 5) + 1;
    else prog.splice(i, 1);
    api.sonar('clic'); dibujar();
  });
  const borrar = cont.querySelector('.btn-borrar');
  if (borrar) borrar.addEventListener('click', () => { if (!corriendo) { prog = []; dibujar(); } });
  cont.querySelector('.btn-correr').addEventListener('click', async () => {
    if (corriendo) return;
    if (!prog.length) { api.error(lista); return; }
    corriendo = true; cont.classList.add('corriendo');
    let [x, y] = L.ini; poner(x, y); await pausa(150);
    let choque = false;
    const bloques = lista.querySelectorAll('.bloque-p');
    fuera: for (let i = 0; i < prog.length; i++) {
      bloques.forEach((b) => b.classList.remove('activo')); bloques[i].classList.add('activo');
      for (let k = 0; k < prog[i].n; k++) {
        const [dx, dy] = DIRS[prog[i].d];
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= L.w || ny >= L.h || esRoca(nx, ny)) {
          bot.style.setProperty('--x', x + dx * 0.35); bot.style.setProperty('--y', y + dy * 0.35);
          bloques[i].classList.add('culpable'); choque = true; await pausa(260); bot.classList.add('choca'); poner(x, y); await pausa(450);
          break fuera;
        }
        x = nx; y = ny; poner(x, y); api.sonar('paso'); await pausa(360);
      }
    }
    bloques.forEach((b) => b.classList.remove('activo'));
    if (!choque && x === L.meta[0] && y === L.meta[1]) { tablero.classList.add('llego'); api.sonar('bien'); await pausa(700); api.exito(); return; }
    api.error(null); await pausa(500);
    bot.classList.remove('choca'); lista.querySelectorAll('.culpable').forEach((b) => b.classList.remove('culpable'));
    poner(L.ini[0], L.ini[1]); corriendo = false; cont.classList.remove('corriendo');
  });
}
