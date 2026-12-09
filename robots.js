/* 18 robots originales, dibujados con SVG. Cada uno combina color, cabeza, ojos, antena y boca distintos. */
const ROBOTS = [
  { n: 'Tuerca',   c: '#e63946', h: 0, e: 0, a: 0, m: 0 },
  { n: 'Chispa',   c: '#f4a261', h: 1, e: 2, a: 2, m: 1 },
  { n: 'Bip',      c: '#2a9d8f', h: 2, e: 1, a: 1, m: 2 },
  { n: 'Perno',    c: '#457b9d', h: 3, e: 3, a: 3, m: 0 },
  { n: 'Voltio',   c: '#ffbe0b', h: 4, e: 0, a: 2, m: 1 },
  { n: 'Engrane',  c: '#8338ec', h: 0, e: 2, a: 4, m: 1 },
  { n: 'Pixel',    c: '#3a86ff', h: 1, e: 3, a: 0, m: 2 },
  { n: 'Bobina',   c: '#ff006e', h: 2, e: 0, a: 3, m: 0 },
  { n: 'Clic',     c: '#06d6a0', h: 3, e: 1, a: 4, m: 1 },
  { n: 'Zumbi',    c: '#fb5607', h: 4, e: 2, a: 1, m: 0 },
  { n: 'Tornillo', c: '#6c757d', h: 0, e: 1, a: 3, m: 2 },
  { n: 'Lumen',    c: '#9ef01a', h: 1, e: 0, a: 1, m: 0 },
  { n: 'Cobre',    c: '#b5651d', h: 2, e: 3, a: 2, m: 1 },
  { n: 'Imán',     c: '#d62828', h: 3, e: 2, a: 0, m: 2 },
  { n: 'Radar',    c: '#0096c7', h: 4, e: 1, a: 4, m: 2 },
  { n: 'Turbo',    c: '#7209b7', h: 0, e: 3, a: 1, m: 1 },
  { n: 'Nube',     c: '#90a4c8', h: 1, e: 1, a: 3, m: 1 },
  { n: 'Resorte',  c: '#ef476f', h: 2, e: 2, a: 4, m: 0 },
];

function robotSVG(i, cls) {
  const r = ROBOTS[i] || ROBOTS[0];
  const c = r.c, k = '#1b2333', w = '#ffffff', s = 'rgba(0,0,0,.18)';
  const top = [22, 18, 16, 26, 12][r.h];
  let head = '', eyes = '', ant = '', mouth = '';
  // Cabezas
  if (r.h === 0) head = `<rect x="18" y="22" width="64" height="44" rx="10" fill="${c}"/><rect x="18" y="56" width="64" height="10" rx="5" fill="${s}"/>`;
  if (r.h === 1) head = `<circle cx="50" cy="44" r="26" fill="${c}"/><path d="M26 52a26 26 0 0 0 48 0" fill="${s}"/>`;
  if (r.h === 2) head = `<path d="M20 66V46a30 30 0 0 1 60 0v20z" fill="${c}"/><rect x="20" y="58" width="60" height="8" fill="${s}"/>`;
  if (r.h === 3) head = `<circle cx="12" cy="46" r="7" fill="${k}"/><circle cx="88" cy="46" r="7" fill="${k}"/><rect x="12" y="26" width="76" height="40" rx="6" fill="${c}"/><rect x="12" y="58" width="76" height="8" rx="4" fill="${s}"/>`;
  if (r.h === 4) head = `<rect x="26" y="12" width="48" height="54" rx="16" fill="${c}"/><rect x="26" y="56" width="48" height="10" rx="5" fill="${s}"/>`;
  // Ojos
  if (r.e === 0) eyes = `<circle cx="38" cy="40" r="8" fill="${w}"/><circle cx="62" cy="40" r="8" fill="${w}"/><circle cx="40" cy="41" r="4" fill="${k}"/><circle cx="64" cy="41" r="4" fill="${k}"/>`;
  if (r.e === 1) eyes = `<rect x="27" y="33" width="46" height="14" rx="7" fill="${k}"/><circle cx="40" cy="40" r="4" fill="#7df9ff"/><circle cx="60" cy="40" r="4" fill="#7df9ff"/>`;
  if (r.e === 2) eyes = `<circle cx="50" cy="40" r="12" fill="${w}"/><circle cx="52" cy="41" r="6" fill="${k}"/><circle cx="54" cy="38" r="2" fill="${w}"/>`;
  if (r.e === 3) eyes = `<rect x="31" y="33" width="14" height="14" rx="3" fill="${w}"/><rect x="55" y="33" width="14" height="14" rx="3" fill="${w}"/><rect x="36" y="38" width="6" height="6" fill="${k}"/><rect x="60" y="38" width="6" height="6" fill="${k}"/>`;
  // Antenas
  if (r.a === 0) ant = `<line x1="50" y1="${top}" x2="50" y2="${top - 12}" stroke="${k}" stroke-width="3"/><circle cx="50" cy="${top - 14}" r="5" fill="#ffd23f" stroke="${k}" stroke-width="2"/>`;
  if (r.a === 1) ant = `<line x1="40" y1="${top + 2}" x2="32" y2="${top - 12}" stroke="${k}" stroke-width="3"/><line x1="60" y1="${top + 2}" x2="68" y2="${top - 12}" stroke="${k}" stroke-width="3"/><circle cx="32" cy="${top - 13}" r="4" fill="#ff8a1f"/><circle cx="68" cy="${top - 13}" r="4" fill="#ff8a1f"/>`;
  if (r.a === 2) ant = `<path d="M52 ${top} l-6 -7 l7 -2 l-6 -9" fill="none" stroke="#ffd23f" stroke-width="4" stroke-linejoin="round"/>`;
  if (r.a === 3) ant = `<line x1="50" y1="${top}" x2="50" y2="${top - 9}" stroke="${k}" stroke-width="3"/><ellipse cx="50" cy="${top - 10}" rx="16" ry="3.5" fill="${k}"/>`;
  if (r.a === 4) ant = `<path d="M30 ${top + 6} l-6 -16 l14 8z M70 ${top + 6} l6 -16 l-14 8z" fill="${c}" stroke="${k}" stroke-width="2"/>`;
  // Bocas
  if (r.m === 0) mouth = `<rect x="38" y="52" width="24" height="7" rx="2" fill="${k}"/><path d="M44 52v7M50 52v7M56 52v7" stroke="${c}" stroke-width="1.5"/>`;
  if (r.m === 1) mouth = `<path d="M40 53q10 8 20 0" fill="none" stroke="${k}" stroke-width="3" stroke-linecap="round"/>`;
  if (r.m === 2) mouth = `<circle cx="50" cy="56" r="3.5" fill="${k}"/>`;
  const body = `<rect x="34" y="66" width="32" height="6" fill="${k}"/>
    <circle cx="26" cy="82" r="6" fill="${k}"/><circle cx="74" cy="82" r="6" fill="${k}"/>
    <rect x="28" y="70" width="44" height="26" rx="9" fill="${c}"/><rect x="28" y="88" width="44" height="8" rx="4" fill="${s}"/>
    <circle cx="50" cy="81" r="5" fill="${w}" opacity=".85"/>`;
  return `<svg class="${cls || 'robot'}" viewBox="0 0 100 100" aria-label="Robot ${r.n}" role="img">${body}${ant}${head}${eyes}${mouth}</svg>`;
}
