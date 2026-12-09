{
const SB_URL = 'https://oikqntfdxzlpfbfqgyii.supabase.co';
const SB_KEY = 'sb_publishable_WceYWxNmh4qtKmPe6tH13Q_IoeJVlJX';
const LS_YO = 'tallerRobots.yo';
const app = document.getElementById('app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const linkAlumnos = location.origin + location.pathname;


/* ---------- Íconos: cada emoji se cambia por su imagen SVG local, para que se vea igual en todos los equipos ---------- */
const EMOJIS = new Set('1f330 1f331 1f333 1f34c 1f3a4 1f3a7 1f3af 1f3c1 1f3c6 1f41e 1f423 1f425 1f440 1f446 1f463 1f4a1 1f4bb 1f4cb 1f4ce 1f4da 1f4e6 1f4f7 1f4fa 1f50a 1f50b 1f50c 1f511 1f512 1f522 1f526 1f534 1f535 1f5a8 1f5b1 1f5c2 1f5d1 1f69a 1f7e1 1f7e2 1f916 1f944 1f947 1f948 1f949 1f95a 1f9e6 1f9e9 1f9f8 1f9f9 1fa81 1faa3 1faa8 1fab4 1fab5 23f3 23f8 23f9 23ed 2328 1f5a5 1f3a8 1f31f 1f3e0 2699 23f1 1f3ae 26a1 270b 270f 2b50'.split(' '));
const EMOJI_RE = /[\u{1F000}-\u{1FAFF}☀-➿⬀-⯿⏩-⏿]️?/gu;
const SALTAR = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'OPTION', 'TITLE']);
function codigoEmoji(t) { return [...t].filter((c) => c !== '️').map((c) => c.codePointAt(0).toString(16)).join('-'); }
function cambiarEmojis(raiz) {
  const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentNode && !SALTAR.has(n.parentNode.nodeName) && !(n.parentNode.closest && n.parentNode.closest('svg')) && EMOJI_RE.test(n.nodeValue) ? (EMOJI_RE.lastIndex = 0, NodeFilter.FILTER_ACCEPT) : (EMOJI_RE.lastIndex = 0, NodeFilter.FILTER_REJECT)) });
  const nodos = []; while (w.nextNode()) nodos.push(w.currentNode);
  for (const n of nodos) {
    const txt = n.nodeValue; let ult = 0, hubo = false; const frag = document.createDocumentFragment();
    txt.replace(EMOJI_RE, (m, i) => {
      if (m === '⏸' && txt[i + 1] !== '️') return m;
      const c = codigoEmoji(m); if (!EMOJIS.has(c)) return m;
      if (i > ult) frag.appendChild(document.createTextNode(txt.slice(ult, i)));
      const img = document.createElement('img'); img.className = 'emj'; img.src = 'img/e/' + c + '.svg'; img.alt = m; img.draggable = false;
      frag.appendChild(img); ult = i + m.length; hubo = true; return m;
    });
    if (!hubo) continue;
    if (ult < txt.length) frag.appendChild(document.createTextNode(txt.slice(ult)));
    n.parentNode.replaceChild(frag, n);
  }
}
new MutationObserver((ms) => { for (const m of ms) { if (m.type === 'characterData') { if (m.target.parentNode) cambiarEmojis(m.target.parentNode); } else m.addedNodes.forEach((n) => { if (n.nodeType === 1) cambiarEmojis(n); else if (n.nodeType === 3 && n.parentNode) cambiarEmojis(n.parentNode); }); } })
  .observe(document.body, { childList: true, subtree: true, characterData: true });

let sb = null;
try { sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: false, autoRefreshToken: false } }); } catch (e) { console.error(e); }

const S = { partida: { estado: 'espera', ronda: 0 }, jugadores: [], cargado: false, sinRed: false };
const leerYo = () => { try { return JSON.parse(localStorage.getItem(LS_YO)); } catch (e) { return null; } };
const guardarYo = (v) => { try { v ? localStorage.setItem(LS_YO, JSON.stringify(v)) : localStorage.removeItem(LS_YO); } catch (e) {} };
let YO = leerYo();

const orden = (a) => a.slice().sort((x, y) => y.puntos - x.puntos || y.nivel - x.nivel || new Date(x.actualizado) - new Date(y.actualizado));

/* ---------- Red ---------- */
let cargando = false, otraVez = false;
async function cargar() {
  if (!sb) return;
  if (cargando) { otraVez = true; return; }
  cargando = true;
  try {
    const [p, j] = await Promise.all([
      sb.from('partida').select('*').eq('id', 1).single(),
      sb.from('jugadores').select('id,nombre,robot,grupo,ruta,nivel,puntos,primeros,saltados,detalle,actualizado'),
    ]);
    if (p.error || j.error) throw p.error || j.error;
    S.partida = p.data; S.jugadores = j.data; S.cargado = true; S.sinRed = false;
  } catch (e) { console.warn(e); S.sinRed = true; }
  cargando = false;
  pintar();
  if (otraVez) { otraVez = false; cargar(); }
}
let tCarga;
const pedir = () => { clearTimeout(tCarga); tCarga = setTimeout(cargar, 200); };
if (sb) {
  sb.channel('taller')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'jugadores' }, pedir)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'partida' }, pedir)
    .subscribe();
}
setInterval(cargar, 5000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) cargar(); });

const errorTexto = (e) => (e && (e.message || e.details || '')) + '';

/* ---------- Sonidos ---------- */
let actx = null;
function sonar(tipo) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const notas = { bien: [[660, 0], [880, 0.09]], mal: [[180, 0], [150, 0.12]], clic: [[520, 0]], paso: [[400, 0]], gana: [[523, 0], [659, 0.1], [784, 0.2], [1046, 0.3]] }[tipo] || [];
    notas.forEach(([f, t]) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = tipo === 'mal' ? 'square' : 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, actx.currentTime + t); g.gain.exponentialRampToValueAtTime(0.18, actx.currentTime + t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + t + (tipo === 'paso' || tipo === 'clic' ? 0.08 : 0.2));
      o.connect(g).connect(actx.destination); o.start(actx.currentTime + t); o.stop(actx.currentTime + t + 0.25);
    });
  } catch (e) {}
}
function hablar(txt) {
  try { const u = new SpeechSynthesisUtterance(txt); u.lang = 'es-ES'; u.rate = 0.95; const v = speechSynthesis.getVoices().find((v) => v.lang && v.lang.startsWith('es')); if (v) u.voice = v; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {}
}

/* ---------- Router ---------- */
const vista = () => (location.hash === '#docente' ? 'docente' : location.hash === '#pantalla' ? 'pantalla' : 'alumno');
window.addEventListener('hashchange', () => { claveActual = null; pintar(); });
let claveActual = null;

function pintar() {
  avisoRed();
  if (!sb) { app.innerHTML = `<div class="centro"><h1>No se pudo cargar</h1><p>Revisa el internet y recarga la página.</p></div>`; return; }
  if (!S.cargado) return;
  const v = vista();
  if (v === 'docente') return pintarDocente();
  if (v === 'pantalla') return pintarPantalla();
  pintarAlumno();
}
function avisoRed() {
  let a = document.querySelector('.aviso-red');
  if (S.sinRed && !a) { a = document.createElement('div'); a.className = 'aviso-red'; a.textContent = 'Sin conexión… reintentando'; document.body.appendChild(a); }
  if (!S.sinRed && a) a.remove();
}

/* =================== ALUMNO =================== */
let pendiente = null; // { n, pts, pri } nivel resuelto esperando guardarse
let rondaVista = null;
let robotElegido = null;
const GRUPOS = ['1A', '1B', '1C', '1D', '1E'];
let grupoElegido = (() => { try { return localStorage.getItem('tallerRobots.grupo'); } catch (e) { return null; } })();
const listaDe = (j) => (j && j.ruta === 'piar' ? PIAR : NIVELES);
const maxDe = (j) => listaDe(j).length;
let celebrando = false;
const reloj = { acum: 0, desde: null };
const relojCorre = (si) => { if (si && reloj.desde == null) reloj.desde = Date.now(); if (!si && reloj.desde != null) { reloj.acum += Date.now() - reloj.desde; reloj.desde = null; } };
const segundos = () => (reloj.acum + (reloj.desde != null ? Date.now() - reloj.desde : 0)) / 1000;

function yoFila() { return YO && S.jugadores.find((j) => j.id === YO.id); }

function pintarAlumno() {
  const est = S.partida.estado;
  if (rondaVista !== null && rondaVista !== S.partida.ronda) pendiente = null;
  rondaVista = S.partida.ronda;
  let yo = yoFila();
  if (YO && !yo) { YO = null; guardarYo(null); pendiente = null; }
  let clave;
  const nivelHecho = yo ? Math.max(yo.nivel, pendiente ? pendiente.n : 0) : 0;
  if (!yo) clave = est === 'fin' ? 'fin' : 'unirse';
  else if (est === 'fin') clave = 'fin';
  else if (est === 'espera') clave = 'espera';
  else if (nivelHecho >= maxDe(yo)) clave = 'completo-' + yo.ruta;
  else clave = 'nivel-' + yo.ruta + '-' + (nivelHecho + 1);

  if (celebrando && !(clave.startsWith('nivel-') || clave.startsWith('completo'))) {
    celebrando = false; const pr = document.querySelector('.capa .premio'); if (pr) pr.parentElement.remove();
  }
  if (clave !== claveActual && !celebrando) {
    if (claveActual && claveActual.startsWith('completo') && window.cerrarMisionExtra) window.cerrarMisionExtra();
    claveActual = clave;
    if (clave === 'unirse') pantallaUnirse();
    else if (clave === 'espera') pantallaEspera();
    else if (clave === 'fin') pantallaFin();
    else if (clave.startsWith('completo')) pantallaCompleto();
    else pantallaNivel(nivelHecho + 1);
  }
  // Actualizaciones en vivo sin reconstruir
  if (clave === 'unirse') actualizarUnirse();
  if (clave === 'espera') actualizarEspera();
  if (clave === 'fin') pantallaFin();
  if (clave.startsWith('completo')) actualizarCompleto();
  actualizarBarra();
  actualizarTop10(clave !== 'unirse' && clave !== 'fin');
  const enNivel = clave.startsWith('nivel-');
  capaPausa(est === 'pausa' && (enNivel || clave.startsWith('completo')));
  relojCorre(enNivel && est === 'jugando' && !celebrando);
  if (pendiente && est === 'jugando') enviarPendiente();
}

let topAbierto = (() => { try { const v = localStorage.getItem('tallerRobots.top'); return v == null ? innerWidth >= 1100 : v === '1'; } catch (e) { return innerWidth >= 1100; } })();
function actualizarTop10(mostrar) {
  let t = document.getElementById('top10');
  document.body.classList.toggle('con-top', mostrar && topAbierto);
  if (!mostrar) { if (t) { t.remove(); const ab = document.querySelector('.abrir-top'); if (ab) ab.remove(); } return; }
  if (!t) {
    t = document.createElement('aside'); t.id = 'top10'; t.className = 'top10';
    t.innerHTML = `<h3><span>🏆 Top 10</span><button class="cerrar" type="button" aria-label="Ocultar">‹</button></h3><ol></ol>`;
    const ab = document.createElement('button'); ab.className = 'abrir-top'; ab.type = 'button'; ab.innerHTML = '🏆 <span>›</span>';
    document.body.appendChild(t); document.body.appendChild(ab);
    const fijar = (v) => { topAbierto = v; try { localStorage.setItem('tallerRobots.top', v ? '1' : '0'); } catch (e) {} t.classList.toggle('cerrado', !v); document.body.classList.toggle('con-top', v); };
    t.querySelector('.cerrar').onclick = () => fijar(false); ab.onclick = () => fijar(true);
  }
  t.classList.toggle('cerrado', !topAbierto);
  const yoId = YO && YO.id;
  const firma = JSON.stringify(orden(S.jugadores).slice(0, 10).map((j) => [j.id, j.puntos])) + yoId;
  if (t.dataset.f === firma) return; t.dataset.f = firma;
  t.querySelector('ol').innerHTML = orden(S.jugadores).slice(0, 10).map((j, i) => `<li class="${j.id === yoId ? 'soy' : ''}"><span>${i + 1}</span>${robotSVG(j.robot)}<span class="n">${esc(j.nombre)}</span><b>${j.puntos}</b></li>`).join('') || '<li><span></span><span></span><span class="n">Nadie aún</span></li>';
}

function barraHTML() {
  return `<header class="barra"><div class="yo"></div><div class="podio"></div></header>`;
}
function actualizarBarra() {
  const yo = yoFila();
  const b = app.querySelector('.barra'); if (!b || !yo) return;
  const puntos = yo.puntos + (pendiente && pendiente.n > yo.nivel ? pendiente.pts : 0);
  b.querySelector('.yo').innerHTML = `${robotSVG(yo.robot)}<span>${esc(yo.nombre)}</span><span class="pts">${puntos} pts</span>`;
  const top = orden(S.jugadores).slice(0, 3);
  b.querySelector('.podio').innerHTML = `<span class="titulo">Top 3</span>` + top.map((j, i) => `<div class="p ${j.id === yo.id ? 'soy' : ''}"><span class="m">${['🥇', '🥈', '🥉'][i]}</span>${robotSVG(j.robot)}<span class="nm">${esc(j.nombre)}</span><b>${j.puntos}</b></div>`).join('');
  const mapa = app.querySelector('.mapa');
  if (mapa) { const hechos = Math.max(yo.nivel, pendiente ? pendiente.n : 0); mapa.querySelectorAll('i').forEach((el, i) => { el.className = i < hechos ? 'hecho' : i === hechos ? 'ahora' : ''; }); }
}

function pantallaUnirse() {
  const est = S.partida.estado;
  app.innerHTML = `<div class="centro">
    <h1>Taller de Robots</h1>
    <div class="tarjeta entrada">
      <label for="nombre" style="font-size:22px;font-weight:800">✏️ Tu nombre</label>
      <input id="nombre" class="nombre" maxlength="20" autocomplete="off" placeholder="Nombre">
      <div style="font-size:22px;font-weight:800">🏫 Tu grupo</div>
      <div class="grupos">${GRUPOS.map((g) => `<button class="gr" type="button" data-g="${g}">${g}</button>`).join('')}</div>
      <div style="font-size:22px;font-weight:800">🤖 Elige tu robot</div>
      <div class="robots">${ROBOTS.map((r, i) => `<button class="rb" type="button" data-r="${i}">${robotSVG(i)}<span>${esc(r.n)}</span></button>`).join('')}</div>
      <div class="msg" id="msg"></div>
      <button class="grande" id="entrar" type="button" disabled>¡Entrar! ▶</button>
    </div></div>`;
  const nombre = app.querySelector('#nombre'), entrar = app.querySelector('#entrar'), msg = app.querySelector('#msg');
  const revisar = () => { entrar.disabled = !(nombre.value.trim() && robotElegido != null && GRUPOS.includes(grupoElegido)); };
  const marcarGrupo = () => app.querySelectorAll('.gr').forEach((b) => b.classList.toggle('sel', b.dataset.g === grupoElegido));
  marcarGrupo();
  app.querySelector('.grupos').addEventListener('click', (e) => { const b = e.target.closest('.gr'); if (!b) return; grupoElegido = b.dataset.g; try { localStorage.setItem('tallerRobots.grupo', grupoElegido); } catch (er) {} sonar('clic'); marcarGrupo(); revisar(); });
  nombre.addEventListener('input', revisar);
  app.querySelector('.robots').addEventListener('click', (e) => {
    const b = e.target.closest('.rb'); if (!b || b.classList.contains('ocupado')) return;
    robotElegido = +b.dataset.r; sonar('clic'); actualizarUnirse(); revisar();
  });
  entrar.addEventListener('click', async () => {
    entrar.disabled = true; msg.textContent = '';
    const { data, error } = await sb.rpc('unirse', { p_nombre: nombre.value.trim(), p_robot: robotElegido, p_grupo: grupoElegido });
    if (error) {
      const t = errorTexto(error);
      msg.textContent = t.includes('ROBOT_OCUPADO') ? '🔒 Ese robot ya tiene dueño. ¡Elige otro!' : t.includes('SALA_LLENA') ? 'El salón ya tiene 18 jugadores.' : t.includes('TERMINADA') ? 'La partida terminó.' : 'No se pudo entrar. Intenta otra vez.';
      if (t.includes('ROBOT_OCUPADO')) robotElegido = null;
      sonar('mal'); await cargar(); revisar(); return;
    }
    YO = { id: data.id, token: data.token }; guardarYo(YO); sonar('gana');
    await cargar();
  });
  revisar();
}
function actualizarUnirse() {
  const ocupados = new Set(S.jugadores.map((j) => j.robot));
  if (robotElegido != null && ocupados.has(robotElegido)) { robotElegido = null; const e = app.querySelector('#entrar'); if (e) e.disabled = true; }
  app.querySelectorAll('.rb').forEach((b) => { const i = +b.dataset.r; b.classList.toggle('ocupado', ocupados.has(i)); b.classList.toggle('sel', i === robotElegido); });
}

function pantallaEspera() {
  const yo = yoFila();
  app.innerHTML = `${barraHTML()}<div class="centro"><div class="tarjeta">${robotSVG(yo.robot, 'robot mi-bot')}<h1>¡Hola, ${esc(yo.nombre)}!</h1><p style="font-size:26px">⏳ Espera a que tu profe inicie el juego</p></div><div class="espera-bots"></div></div>`;
  actualizarEspera();
}
function actualizarEspera() {
  const c = app.querySelector('.espera-bots'); if (!c) return;
  c.innerHTML = S.jugadores.map((j) => `<div>${robotSVG(j.robot)}<br>${esc(j.nombre)}</div>`).join('');
}

function pantallaNivel(n) {
  const yo = yoFila(), LISTA = listaDe(yo), L = LISTA[n - 1], T = TEMAS[L.tema], esPiar = yo.ruta === 'piar';
  reloj.acum = 0; reloj.desde = null; celebrando = false;
  let errores = 0;
  app.innerHTML = `${barraHTML()}<div class="mapa">${LISTA.map((_, i) => `<i>${i + 1}</i>`).join('')}</div>
    <main class="mesa" style="--tema:${T.c}"><div class="cabeza"><span class="tema" style="background:${T.c}">${T.i} ${esc(T.n)}</span><h1>${n}. ${esc(L.titulo)}</h1><button class="voz" type="button" aria-label="Escuchar instrucciones">🔊</button>${esPiar ? '<button class="saltar" type="button">⏭ Saltar</button>' : ''}</div><div class="reto"></div></main>`;
  app.querySelector('.voz').addEventListener('click', () => hablar(L.voz));
  if (esPiar) app.querySelector('.saltar').addEventListener('click', () => {
    if (celebrando) return;
    celebrando = true; relojCorre(false);
    pendiente = { n, pts: 0, pri: false, saltado: true };
    mostrarPremio(n, 0, 0, 0, true, LISTA.length); enviarPendiente();
  });
  const api = {
    robot: robotSVG(yo.robot),
    sonar,
    error(el) {
      errores++; sonar('mal');
      if (el) { el.classList.remove('pieza-mal'); void el.offsetWidth; el.classList.add('pieza-mal'); setTimeout(() => el.classList.remove('pieza-mal'), 450); }
    },
    exito() {
      if (celebrando) return;
      celebrando = true; relojCorre(false);
      const seg = segundos();
      const rap = Math.round(50 * Math.max(0, 1 - seg / L.t));
      const pri = errores === 0 ? 50 : 0;
      const pts = 100 + pri + rap;
      pendiente = { n, pts, pri: errores === 0, saltado: false };
      sonar('gana'); actualizarBarra();
      mostrarPremio(n, pri, rap, pts, false, LISTA.length);
      enviarPendiente();
    },
  };
  montarNivel(L, app.querySelector('.reto'), api);
  actualizarBarra();
}

let enviando = false;
async function enviarPendiente() {
  if (!pendiente || enviando || !YO) return;
  if (S.partida.estado !== 'jugando') return;
  enviando = true;
  const p = pendiente;
  const { data, error } = await sb.rpc('completar', { p_id: YO.id, p_token: YO.token, p_nivel: p.n, p_puntos: p.pts, p_primero: p.pri, p_saltado: !!p.saltado });
  enviando = false;
  if (error) {
    const t = errorTexto(error);
    if (t.includes('NO_AUTORIZADO')) { YO = null; guardarYo(null); pendiente = null; claveActual = null; cargar(); return; }
    if (!t.includes('NO_JUGANDO')) setTimeout(enviarPendiente, 3000);
    return;
  }
  if (pendiente === p) pendiente = null;
  cargar();
}

function mostrarPremio(n, pri, rap, pts, saltado, total) {
  const yo = yoFila();
  const capa = document.createElement('div');
  capa.className = 'capa';
  if (saltado) {
    capa.innerHTML = `<div class="premio">${robotSVG(yo.robot)}<h2 style="color:var(--azul)">¡Bien intentado!</h2><p style="font-size:22px">Vamos con la siguiente misión</p><button class="grande" type="button">${n >= total ? '🏆' : 'Siguiente ▶'}</button></div>`;
    document.body.appendChild(capa);
    capa.querySelector('button').addEventListener('click', () => { capa.remove(); celebrando = false; claveActual = null; pintar(); });
    return;
  }
  const conf = Array.from({ length: 28 }, (_, i) => `<i style="left:${(i * 37) % 100}%;background:${['#ff8a1f', '#2bb673', '#3a86ff', '#ffd23f', '#ef476f', '#8338ec'][i % 6]};animation-delay:${((i * 7) % 10) / 20}s;animation-duration:${1.4 + ((i * 13) % 10) / 10}s"></i>`).join('');
  capa.innerHTML = `<div class="confeti">${conf}</div><div class="premio">${robotSVG(yo.robot)}<h2>¡Muy bien!</h2>
    <ul><li><span>⭐ Reto</span><span>+100</span></li>
    <li class="${pri ? 'extra' : ''}"><span>🎯 Primer intento</span><span>+${pri}</span></li>
    <li class="${rap ? 'extra' : ''}"><span>⚡ Rapidez</span><span>+${rap}</span></li>
    <li class="total"><span>Total</span><span>+${pts}</span></li></ul>
    <button class="grande" type="button">${n >= total ? '🏆' : 'Siguiente ▶'}</button></div>`;
  document.body.appendChild(capa);
  capa.querySelector('button').addEventListener('click', () => { capa.remove(); celebrando = false; claveActual = null; pintar(); });
}

function capaPausa(si) {
  let c = document.getElementById('capa-pausa');
  if (si && !c) { c = document.createElement('div'); c.id = 'capa-pausa'; c.className = 'capa'; c.innerHTML = `<div><div class="icono">⏸️</div><h2>Pausa</h2><p style="font-size:24px">👀 Mira a tu profe</p></div>`; document.body.appendChild(c); }
  if (!si && c) c.remove();
}

// Misión extra de recompensa: se desbloquea con el 98% de los puntos posibles de la ruta.
const UMBRAL_EXTRA = 0.98;
const puntosMaxDe = (j) => maxDe(j) * 200;
function pantallaCompleto() {
  const yo = yoFila();
  app.innerHTML = `${barraHTML()}<div class="centro"><div class="tarjeta"><div class="icono" style="font-size:80px">🏆</div>${robotSVG(yo.robot, 'robot mi-bot')}<h1>¡Terminaste las ${maxDe(yo)} ${yo.ruta === 'piar' ? 'misiones' : 'niveles'}!</h1><div id="extra"></div><p style="font-size:24px">Espera el ranking final ⏳</p></div></div>`;
  actualizarBarra(); actualizarCompleto();
}
function actualizarCompleto() {
  const caja = app.querySelector('#extra'), yo = yoFila(); if (!caja || !yo) return;
  const pts = yo.puntos + (pendiente && !pendiente.saltado ? pendiente.pts : 0);
  const gano = (() => { try { return localStorage.getItem('tallerRobots.insignia') === String(S.partida.ronda); } catch (e) { return false; } })();
  const estado = gano ? 'gano' : pts >= Math.ceil(puntosMaxDe(yo) * UMBRAL_EXTRA) ? 'abierta' : 'no';
  if (caja.dataset.estado === estado) return;
  caja.dataset.estado = estado;
  if (estado === 'no') { caja.innerHTML = ''; return; }
  caja.innerHTML = estado === 'gano'
    ? `<div class="insignia">🌟 Súper Programador</div><button class="grande retro-btn" type="button">🎮 Jugar otra vez</button>`
    : `<p class="desbloqueo">🔓 ¡Desbloqueaste la misión secreta!</p><button class="grande retro-btn" type="button">🎮 Jugar</button>`;
  caja.querySelector('button').addEventListener('click', () => window.abrirMisionExtra({ ronda: S.partida.ronda, sonar, hablar, alGanar: () => { caja.dataset.estado = ''; actualizarCompleto(); } }));
}

function rankingHTML(yoId) {
  return `<ol class="ranking">${orden(S.jugadores).map((j, i) => `<li class="${j.id === yoId ? 'soy' : ''}"><span class="pos">${['🥇', '🥈', '🥉'][i] || i + 1}</span>${robotSVG(j.robot)}<span class="nom">${esc(j.nombre)}</span><span class="pp">${j.puntos} pts</span></li>`).join('')}</ol>`;
}
function podioGrande() {
  const t = orden(S.jugadores).slice(0, 3);
  const alto = [150, 110, 80], orden3 = [1, 0, 2];
  return `<div class="podio-grande">${orden3.filter((i) => t[i]).map((i) => `<div>${robotSVG(t[i].robot)}<span class="nm">${esc(t[i].nombre)}</span><span class="ps">${t[i].puntos} pts</span><span class="esc" style="height:${alto[i]}px">${['🥇', '🥈', '🥉'][i]}</span></div>`).join('')}</div>`;
}
let finFirma = '';
function pantallaFin() {
  const firma = JSON.stringify(S.jugadores.map((j) => [j.id, j.puntos]));
  if (firma === finFirma && app.querySelector('.final')) return;
  finFirma = firma;
  app.innerHTML = `<div class="centro final"><h1>🏆 ¡Fin del juego!</h1>${podioGrande()}${rankingHTML(YO && YO.id)}</div>`;
}

/* =================== PANTALLA DEL SALÓN (proyector) =================== */
function qrHTML(txt, celda) {
  try { const q = qrcode(0, 'M'); q.addData(txt); q.make(); return q.createSvgTag({ cellSize: celda || 4, margin: 2, scalable: true }); } catch (e) { return ''; }
}
let pantFirma = '';
function pintarPantalla() {
  const est = S.partida.estado;
  const firma = est + JSON.stringify(S.jugadores.map((j) => [j.id, j.puntos, j.nivel]));
  if (firma === pantFirma && claveActual === 'pantalla') return;
  pantFirma = firma; claveActual = 'pantalla';
  const lista = orden(S.jugadores);
  if (est === 'espera') {
    app.innerHTML = `<div class="centro"><h1>Taller de Robots</h1><p style="font-size:24px">Entra desde tu equipo con este link o código QR</p>
      <div class="tarjeta link-caja" style="justify-content:center"><div class="qr" style="line-height:0">${qrHTML(linkAlumnos, 6)}</div><code style="font-size:clamp(18px,3vw,30px)">${esc(linkAlumnos)}</code></div>
      <h2 style="margin-top:18px">Ya entraron: ${lista.length} de 18</h2><div class="espera-bots">${lista.map((j) => `<div>${robotSVG(j.robot)}<br>${esc(j.nombre)}</div>`).join('')}</div></div>`;
  } else if (est === 'fin') {
    app.innerHTML = `<div class="centro"><h1>🏆 Ranking final</h1>${podioGrande()}${rankingHTML(null)}</div>`;
  } else {
    app.innerHTML = `<div class="centro"><h1>${est === 'pausa' ? '⏸️ Pausa' : '🏁 ¡A jugar!'}</h1>${podioGrande()}
      <div class="carrera">${lista.map((j) => `<div class="carril"><span class="nm">${esc(j.nombre)}</span><div class="via"><span style="position:absolute;left:${4 + (j.nivel / maxDe(j)) * 86}%;top:0;height:100%">${robotSVG(j.robot)}</span></div><span class="pp">${j.puntos}</span></div>`).join('')}</div></div>`;
  }
}

/* =================== PANEL DEL DOCENTE =================== */
let PIN = (() => { try { return sessionStorage.getItem('tallerRobots.pin'); } catch (e) { return null; } })();
let docFirma = '';
async function accion(a, valor) {
  const { error } = await sb.rpc('docente', { p_pin: PIN, p_accion: a, p_valor: valor ?? null });
  if (error) {
    const t = errorTexto(error);
    if (t.includes('PIN_INCORRECTO')) { PIN = null; try { sessionStorage.removeItem('tallerRobots.pin'); } catch (e) {} claveActual = null; pintar(); }
    return t;
  }
  await cargar();
  return null;
}
function confirmar(texto, siTxt, fn) {
  const d = document.createElement('div'); d.className = 'dialogo';
  d.innerHTML = `<div class="tarjeta"><p style="font-size:20px;font-weight:700">${texto}</p><div class="botones" style="justify-content:center"><button class="bt" data-no type="button">Cancelar</button><button class="bt r" data-si type="button">${siTxt}</button></div></div>`;
  document.body.appendChild(d);
  d.querySelector('[data-no]').onclick = () => d.remove();
  d.querySelector('[data-si]').onclick = () => { d.remove(); fn(); };
}

function pintarDocente() {
  if (!PIN) {
    if (claveActual === 'pin') return;
    claveActual = 'pin';
    app.innerHTML = `<div class="centro"><div class="tarjeta entrada"><h1 style="margin:0">Panel del docente</h1><p>Escribe tu clave</p>
      <input class="pin-in" id="pin" inputmode="numeric" type="password" maxlength="8" style="margin:0 auto"><div class="msg" id="msg"></div>
      <button class="grande" id="ok" type="button">Entrar</button></div></div>`;
    const ir = async () => {
      const v = app.querySelector('#pin').value.trim();
      const { error } = await sb.rpc('docente', { p_pin: v, p_accion: 'probar' });
      if (error) { app.querySelector('#msg').textContent = 'Clave incorrecta'; return; }
      PIN = v; try { sessionStorage.setItem('tallerRobots.pin', v); } catch (e) {}
      claveActual = null; pintar();
    };
    app.querySelector('#ok').onclick = ir;
    app.querySelector('#pin').addEventListener('keydown', (e) => { if (e.key === 'Enter') ir(); });
    return;
  }
  if (claveActual !== 'docente') {
    claveActual = 'docente'; docFirma = '';
    app.innerHTML = `<div class="panel">
      <div class="tarjeta"><h2>Panel del docente</h2>
        <div>Estado: <span class="estado" id="estado"></span> · <b id="cuenta"></b></div>
        <div class="botones" id="ctrl">
          <button class="bt v" data-a="jugando" type="button">▶ Iniciar</button>
          <button class="bt a" data-a="pausa" type="button">⏸ Pausar</button>
          <button class="bt v" data-a="reanudar" type="button">▶ Reanudar</button>
          <button class="bt r" data-a="fin" type="button">⏹ Terminar</button>
        </div>
        <div class="botones">
          <button class="bt" data-a="reiniciar" type="button">↺ Reiniciar puntajes</button>
          <button class="bt" data-a="nueva_clase" type="button">🧹 Nueva clase (borrar alumnos)</button>
          <button class="bt n" data-a="excel" type="button">↓ Exportar a Excel</button>
          <button class="bt" data-a="pin" type="button">🔑 Cambiar clave</button>
        </div>
        <div class="msg" id="dmsg"></div>
      </div>
      <div class="tarjeta"><h2>Link para los alumnos</h2>
        <div class="link-caja"><div class="qr">${qrHTML(linkAlumnos, 4)}</div><code>${esc(linkAlumnos)}</code>
        <div class="botones"><button class="bt" id="copiar" type="button">📋 Copiar link</button><a class="bt" href="#pantalla" target="_blank" rel="noopener" style="text-decoration:none;color:inherit">📺 Pantalla del salón</a></div></div>
      </div>
      <div class="tarjeta"><h2>Progreso de cada alumno</h2>
        <div class="botones" style="margin:0 0 8px;align-items:center">Ver grupo: <select id="filtro" class="bt" style="padding:4px 10px"><option value="">Todos</option>${GRUPOS.map((g) => `<option>${g}</option>`).join('')}</select></div>
        <div style="overflow-x:auto"><table><thead><tr><th>#</th><th></th><th>Nombre</th><th>Grupo</th><th>Nivel</th><th></th><th style="text-align:right">Puntos</th><th style="text-align:right">🎯</th><th style="text-align:right">⏭</th><th>Ruta</th><th></th></tr></thead><tbody id="filas"></tbody></table></div>
      <p class="nota">🎯 = resueltos al primer intento · ⏭ = misiones saltadas · El botón PIAR cambia al alumno a la ruta especial (12 misiones con botón Saltar) y lo devuelve a la misión 1. La × saca a un alumno y libera su robot. El Excel trae también el historial de todas las clases del grupo elegido.</p></div>
      <p class="nota" style="color:#dfe8f6;text-align:center">Íconos: Twemoji, licencia CC-BY 4.0.</p>
    </div>`;
    const msg = app.querySelector('#dmsg');
    app.querySelector('#copiar').onclick = async () => { try { await navigator.clipboard.writeText(linkAlumnos); msg.style.color = 'var(--ok)'; msg.textContent = 'Link copiado ✓'; } catch (e) { msg.textContent = 'Copia el link a mano.'; } };
    app.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', async () => {
      const a = b.dataset.a; msg.textContent = ''; msg.style.color = '';
      if (a === 'excel') return exportar();
      if (a === 'pin') return cambiarPin();
      if (a === 'reiniciar') return confirmar('¿Poner todos los puntajes en cero? Los alumnos se quedan con su robot y vuelven al nivel 1.', 'Sí, reiniciar', async () => { const e = await accion('reiniciar'); if (e) msg.textContent = 'No se pudo.'; });
      if (a === 'nueva_clase') return confirmar('¿Borrar a todos los alumnos y liberar los robots? El historial de misiones se conserva y sale en el Excel.', 'Sí, borrar', async () => { const e = await accion('nueva_clase'); if (e) msg.textContent = 'No se pudo.'; });
      if (a === 'fin') return confirmar('¿Terminar la partida y mostrar el ranking final a todos?', 'Sí, terminar', async () => { const e = await accion('fin'); if (e) msg.textContent = 'No se pudo.'; });
      const e = await accion(a === 'reanudar' ? 'jugando' : a);
      if (e) msg.textContent = 'No se pudo. Revisa el internet.';
    }));
    app.querySelector('#filtro').addEventListener('change', () => { docFirma = ''; pintar(); });
    app.querySelector('#filas').addEventListener('click', (e) => {
      const r = e.target.closest('[data-ruta]');
      if (r) { const j = S.jugadores.find((x) => x.id === r.dataset.ruta); if (!j) return; const nueva = j.ruta === 'piar' ? 'general' : 'piar';
        return confirmar(nueva === 'piar' ? `¿Pasar a ${esc(j.nombre)} a la ruta PIAR? Empieza en la misión 1 y conserva sus puntos.` : `¿Devolver a ${esc(j.nombre)} a la ruta general? Empieza en el nivel 1 y conserva sus puntos.`, 'Sí, cambiar', () => accion('ruta', j.id + '|' + nueva)); }
      const b = e.target.closest('[data-quitar]'); if (!b) return;
      const j = S.jugadores.find((x) => x.id === b.dataset.quitar); if (!j) return;
      confirmar(`¿Sacar a ${esc(j.nombre)} del juego? Su robot quedará libre.`, 'Sí, sacar', () => accion('quitar', j.id));
    });
  }
  const est = S.partida.estado;
  const nombres = { espera: 'Esperando', jugando: 'Jugando', pausa: 'En pausa', fin: 'Terminado' };
  const ee = app.querySelector('#estado'); ee.textContent = nombres[est]; ee.className = 'estado est-' + est;
  app.querySelector('#cuenta').textContent = `${S.jugadores.length} de 18 alumnos`;
  const vis = { jugando: est === 'espera' || est === 'fin', pausa: est === 'jugando', reanudar: est === 'pausa', fin: est === 'jugando' || est === 'pausa' };
  app.querySelectorAll('#ctrl [data-a]').forEach((b) => b.classList.toggle('oculto', !vis[b.dataset.a]));
  const iniciar = app.querySelector('#ctrl [data-a=jugando]'); iniciar.textContent = est === 'fin' ? '▶ Volver a jugar' : '▶ Iniciar';
  const firma = JSON.stringify(S.jugadores);
  if (firma !== docFirma) {
    docFirma = firma;
    const filtro = app.querySelector('#filtro').value;
    app.querySelector('#filas').innerHTML = orden(S.jugadores).filter((j) => !filtro || j.grupo === filtro).map((j, i) => `<tr><td>${i + 1}</td><td>${robotSVG(j.robot)}</td><td><b>${esc(j.nombre)}</b></td><td>${esc(j.grupo)}</td><td class="num">${j.nivel}/${maxDe(j)}</td><td><div class="barrita"><i style="width:${(j.nivel / maxDe(j)) * 100}%"></i></div></td><td class="num">${j.puntos}</td><td class="num">${j.primeros}</td><td class="num">${j.saltados || 0}</td><td><button class="bt ruta ${j.ruta === 'piar' ? 'v' : ''}" data-ruta="${esc(j.id)}" type="button" style="min-height:40px;font-size:15px;padding:2px 10px">${j.ruta === 'piar' ? 'PIAR ✓' : 'PIAR'}</button></td><td><button class="quitar" data-quitar="${esc(j.id)}" type="button" aria-label="Sacar">×</button></td></tr>`).join('') || `<tr><td colspan="11" class="nota">Todavía no entra nadie${filtro ? ' de este grupo' : ''}. Comparte el link.</td></tr>`;
  }
}

function cambiarPin() {
  const d = document.createElement('div'); d.className = 'dialogo';
  d.innerHTML = `<div class="tarjeta entrada"><p style="font-size:20px;font-weight:700;margin:0">Nueva clave (4 a 8 números)</p><input class="pin-in" inputmode="numeric" maxlength="8" style="margin:0 auto"><div class="msg"></div><div class="botones" style="justify-content:center"><button class="bt" data-no type="button">Cancelar</button><button class="bt v" data-si type="button">Guardar</button></div></div>`;
  document.body.appendChild(d);
  d.querySelector('[data-no]').onclick = () => d.remove();
  d.querySelector('[data-si]').onclick = async () => {
    const v = d.querySelector('input').value.trim();
    if (!/^[0-9]{4,8}$/.test(v)) { d.querySelector('.msg').textContent = 'Solo números, de 4 a 8.'; return; }
    const e = await accion('cambiar_pin', v);
    if (e) { d.querySelector('.msg').textContent = 'No se pudo.'; return; }
    PIN = v; try { sessionStorage.setItem('tallerRobots.pin', v); } catch (er) {}
    d.remove(); const m = app.querySelector('#dmsg'); m.style.color = 'var(--ok)'; m.textContent = 'Clave cambiada ✓ Anótala.';
  };
}

function cargarXLSX() {
  return new Promise((ok, mal) => { if (window.XLSX) return ok(); const s = document.createElement('script'); s.src = 'lib/xlsx.min.js'; s.onload = ok; s.onerror = mal; document.head.appendChild(s); });
}
async function exportar() {
  const msg = app.querySelector('#dmsg');
  try { await cargarXLSX(); } catch (e) { msg.textContent = 'No se pudo preparar el archivo.'; return; }
  const filtro = app.querySelector('#filtro') ? app.querySelector('#filtro').value : '';
  const dos = (x) => String(x).padStart(2, '0');
  const fechaTxt = (d) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())} ${dos(d.getHours())}:${dos(d.getMinutes())}`;
  const filas = orden(S.jugadores).filter((j) => !filtro || j.grupo === filtro).map((j, i) => {
    const f = { Puesto: i + 1, Nombre: j.nombre, Grupo: j.grupo, Ruta: j.ruta === 'piar' ? 'PIAR' : 'General', Robot: ROBOTS[j.robot].n, 'Nivel alcanzado': `${j.nivel} de ${maxDe(j)}`, Puntos: j.puntos, 'Al primer intento': j.primeros, Saltadas: j.saltados || 0 };
    for (let n = 1; n <= 22; n++) { const v = j.detalle && j.detalle[n] != null ? j.detalle[n] : ''; f['N' + n] = v === 'S' ? 'Saltada' : v === '' ? '' : +v; }
    return f;
  });
  const libro = XLSX.utils.book_new();
  const hoja = XLSX.utils.json_to_sheet(filas.length ? filas : [{ Nota: 'No hay alumnos en la partida actual' }]);
  hoja['!cols'] = [{ wch: 7 }, { wch: 22 }, { wch: 7 }, { wch: 9 }, { wch: 11 }, { wch: 15 }, { wch: 8 }, { wch: 16 }, { wch: 9 }].concat(Array(22).fill({ wch: 7 }));
  XLSX.utils.book_append_sheet(libro, hoja, 'Partida actual');
  const { data: hist, error } = await sb.rpc('historial', { p_pin: PIN, p_grupo: filtro || null });
  if (!error) {
    const filasH = (hist || []).map((r) => { const L = (r.ruta === 'piar' ? PIAR : NIVELES)[r.nivel - 1]; return { Fecha: fechaTxt(new Date(r.fecha)), Grupo: r.grupo, Nombre: r.nombre, Ruta: r.ruta === 'piar' ? 'PIAR' : 'General', Nivel: r.nivel, Reto: L ? L.titulo : '', Tema: L ? TEMAS[L.tema].n : '', Resultado: r.saltado ? 'Saltado' : 'Resuelto', 'Primer intento': r.primer_intento ? 'Sí' : 'No', Puntos: r.puntos }; });
    const hh = XLSX.utils.json_to_sheet(filasH.length ? filasH : [{ Nota: 'Todavía no hay misiones registradas' }]);
    hh['!cols'] = [{ wch: 17 }, { wch: 7 }, { wch: 22 }, { wch: 9 }, { wch: 6 }, { wch: 26 }, { wch: 18 }, { wch: 10 }, { wch: 14 }, { wch: 8 }];
    XLSX.utils.book_append_sheet(libro, hh, 'Historial');
  }
  const h = new Date(); const fecha = `${h.getFullYear()}-${dos(h.getMonth() + 1)}-${dos(h.getDate())}`;
  XLSX.writeFile(libro, `resultados-taller-robots${filtro ? '-' + filtro : ''}-${fecha}.xlsx`);
  msg.style.color = 'var(--ok)'; msg.textContent = 'Archivo descargado ✓';
}

/* Arranque */
app.innerHTML = `<div class="cargando">${robotSVG(Math.floor(Math.random() * 18))}<br>Cargando el taller…</div>`;
cargar();
if (location.hash === '#mision-extra') window.abrirMisionExtra({ prueba: true, sonar, hablar, alCerrar: () => { history.replaceState(null, '', location.pathname); } });
setTimeout(() => { if (!S.cargado) { S.sinRed = true; avisoRed(); } }, 10000);
}
