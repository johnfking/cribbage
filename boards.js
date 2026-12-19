// Three pegging boards. Each returns its SVG, its size, and the position of every hole
// for each player, so the game can move pegs along any track shape.
// Player 0 (you) uses the left lane, on blue; player 1 (computer) the right lane, on red.
const PI = Math.PI;
const BLUE = '#2c6fd6', RED = '#d8352f';

function sampler(pts) {
  const seg = [], cum = [0];
  for (let i = 1; i < pts.length; i++) { const dd = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(dd); cum.push(cum[i - 1] + dd); }
  const total = cum[cum.length - 1];
  return {
    total,
    at(s) {
      s = Math.max(0, Math.min(total - 1e-6, s));
      let i = 1; while (cum[i] < s) i++;
      const t = (s - cum[i - 1]) / seg[i - 1], [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      const dx = (x1 - x0) / seg[i - 1], dy = (y1 - y0) / seg[i - 1];
      return { x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t, nx: -dy, ny: dx };
    },
    sub(a, b, ds = 2) { const o = []; for (let s = a; s < b; s += ds) { const p = this.at(s); o.push([p.x, p.y]); } const p = this.at(b); o.push([p.x, p.y]); return o; },
  };
}
const arc = (cx, cy, r, a0, a1, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
const line = (a, b, n = 20) => Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]);
function spline(P0, n = 24) {
  const o = [], p = [P0[0], ...P0, P0[P0.length - 1]];
  for (let i = 1; i < p.length - 2; i++) for (let k = 0; k < n; k++) {
    const t = k / n, t2 = t * t, t3 = t2 * t, f = (a, b, c, d) => .5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
    o.push([f(p[i - 1][0], p[i][0], p[i + 1][0], p[i + 2][0]), f(p[i - 1][1], p[i][1], p[i + 1][1], p[i + 2][1])]);
  }
  o.push(P0[P0.length - 1]); return o;
}
function hull(P0) {
  const p = [...P0].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length > 1 && cr(lo.at(-2), lo.at(-1), q) <= 0) lo.pop(); lo.push(q); }
  for (const q of [...p].reverse()) { while (up.length > 1 && cr(up.at(-2), up.at(-1), q) <= 0) up.pop(); up.push(q); }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
}
const d = pts => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');
const f1 = n => n.toFixed(1);
const THEMES = {
  pine:   { wood: ['#f3d493', '#d7a95a'], edge: '#7a5326' },
  walnut: { wood: ['#f6e3bd', '#dcb87c'], edge: '#8a6230' },
  maple:  { wood: ['#f6e3bd', '#dcb87c'], edge: '#8a6230' },
};
const hole = (x, y, r) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="#120a04" stroke="#00000066" stroke-width=".6"/><circle cx="${f1(x - r * .25)}" cy="${f1(y - r * .3)}" r="${r * .55}" fill="#000"/>`;
const tenRing = (x, y, r) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r + 1.8}" fill="none" stroke="#fff" stroke-width=".9"/>`;
const numLabel = (t, x, y, size) => `<text x="${f1(x)}" y="${f1(y)}" font-size="${size}" fill="#fff" fill-opacity=".95" text-anchor="middle" dominant-baseline="central" font-family="Georgia, serif" font-weight="bold">${t}</text>`;
const finishHole = (x, y, r) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="#120a04" stroke="#ffe08a" stroke-width="1.6"/>${numLabel(121, x, y, r * 0.78)}`;
const pegs = r => [0, 1].map(p => [0, 1].map(k => `<circle id="peg${p}${k}" r="${r}" fill="${p ? '#ff5a4a' : '#4d9bff'}" stroke="#fff" stroke-width="1.4"/>`).join('')).join('');
const pcard = (x, y, rot, rank, suit, red) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-20" y="-28" width="40" height="56" rx="3.5" fill="#f4f1ea" stroke="#9a9488" stroke-width=".8"/><text x="-14" y="-15" font-size="11" font-family="Georgia, serif" font-weight="bold" fill="${red ? '#c4303c' : '#222'}">${rank}</text><text x="0" y="8" font-size="26" text-anchor="middle" font-family="Georgia, serif" fill="${red ? '#c4303c' : '#222'}">${suit}︎</text></g>`;

// A board built around a centre line: wood is a fat stroke round it, a blue and a red strip run under the
// two lanes of holes.
function pathBoard(id, path, o) {
  const sm = sampler(path), n = 121, extra = Math.floor((n - 1) / 5) * o.gap, T = THEMES[o.theme];
  const step = (sm.total - o.pad * 2 - extra) / n;
  const at = i => sm.at(o.pad + (i - 1) * step + Math.floor((i - 1) / 5) * o.gap);
  const stripW = o.lane * 2 + 10, full = d(sm.sub(0, sm.total));
  let s = `<defs><linearGradient id="wood${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${o.w}" y2="${o.h}"><stop offset="0" stop-color="${T.wood[0]}"/><stop offset="1" stop-color="${T.wood[1]}"/></linearGradient>
    <filter id="sh${id}" x="-10%" y="-10%" width="125%" height="130%"><feDropShadow dx="3" dy="5" stdDeviation="5" flood-opacity=".5"/></filter></defs>`;
  if (o.hull) {
    const dd = d(hull(path)) + 'Z';
    s += `<path d="${dd}" fill="${T.edge}" stroke="${T.edge}" stroke-width="${o.frame * 2 + 5}" stroke-linejoin="round" filter="url(#sh${id})"/><path d="${dd}" fill="url(#wood${id})" stroke="url(#wood${id})" stroke-width="${o.frame * 2}" stroke-linejoin="round"/>`;
  }
  s += o.under || '';
  s += `<path d="${full}" fill="none" stroke="${T.edge}" stroke-width="${stripW + o.frame * 2 + 5}" stroke-linecap="round" stroke-linejoin="round"${o.hull ? '' : ` filter="url(#sh${id})"`}/>
        <path d="${full}" fill="none" stroke="url(#wood${id})" stroke-width="${stripW + o.frame * 2}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const off = (o2) => { const out = []; for (let t = 0; t < sm.total - .01; t += 2) { const p = sm.at(t); out.push([p.x + p.nx * o2, p.y + p.ny * o2]); } const p = sm.at(sm.total - .01); out.push([p.x + p.nx * o2, p.y + p.ny * o2]); return out; };
  for (const [ln, col] of [[-o.lane, BLUE], [o.lane, RED]]) {
    const pts = d(off(ln));
    s += `<path d="${pts}" fill="none" stroke="#fff" stroke-width="${o.lane * 2 + 3}" stroke-linecap="round" stroke-linejoin="round"/><path d="${pts}" fill="none" stroke="${col}" stroke-width="${o.lane * 2}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  const pos = [[], []];
  for (let i = 1; i < n; i++) {
    const p = at(i);
    [-o.lane, o.lane].forEach((ln, pl) => {
      const x = p.x + p.nx * ln, y = p.y + p.ny * ln;
      pos[pl][i] = [x, y];
      s += hole(x, y, o.r);
      if (i % 10 === 0 && pl === 1) s += tenRing(x, y, o.r);
    });
  }
  for (let i = 10; i < 121; i += 10) { const p = at(i); s += numLabel(i, p.x - p.nx * (o.lane + 9), p.y - p.ny * (o.lane + 9), 7.5); }
  const first = at(1), tan = [first.ny, -first.nx], fin = sm.at(sm.total - o.pad * .6);
  const p0 = sm.at(Math.max(0, o.pad - step * 1.5));
  [-o.lane, o.lane].forEach((ln, pl) => { pos[pl][0] = [p0.x + p0.nx * ln, p0.y + p0.ny * ln]; pos[pl][121] = [fin.x, fin.y]; });
  s += finishHole(fin.x, fin.y, o.r * 2.2);
  const sp = step * 1.8;
  return { w: o.w, h: o.h, pos, spare: [-tan[0] * sp, -tan[1] * sp], pegR: o.r * 2.6,
    svg: `<svg width="${o.w}" height="${o.h}" viewBox="0 0 ${o.w} ${o.h}">${s}${pegs(o.r * 2.6)}</svg>` };
}

function trio() {
  const T = THEMES.walnut, xs = [75, 155, 235];
  const posOf = (n, p) => {
    const lane = p === 0 ? -15 : 15;
    if (n <= 0) return [75 + lane, 858];
    if (n >= 121) return [235, 38];
    const col = Math.floor((n - 1) / 40); let i = (n - 1) % 40;
    if (col === 1) i = 39 - i;
    return [xs[col] + lane, 822 - i * 17.8 - Math.floor(i / 5) * 8];
  };
  let s = `<defs><linearGradient id="woodT" x2=".35" y2="1"><stop stop-color="${T.wood[0]}"/><stop offset="1" stop-color="${T.wood[1]}"/></linearGradient></defs>
    <rect x="7" y="9" width="310" height="900" rx="28" fill="#000" opacity=".35"/><rect x="2" y="2" width="306" height="896" rx="28" fill="url(#woodT)" stroke="${T.edge}" stroke-width="4"/>`;
  for (const x of xs) {
    s += `<rect x="${x - 34}" y="18" width="68" height="866" rx="9" fill="#fff"/>
      <path d="M${x} 20 H${x - 25} Q${x - 32} 20 ${x - 32} 27 V875 Q${x - 32} 882 ${x - 25} 882 H${x}Z" fill="${BLUE}"/>
      <path d="M${x} 20 H${x + 25} Q${x + 32} 20 ${x + 32} 27 V875 Q${x + 32} 882 ${x + 25} 882 H${x}Z" fill="${RED}"/><rect x="${x - .7}" y="20" width="1.4" height="862" fill="#fff"/>`;
  }
  const pos = [[], []];
  for (let p = 0; p < 2; p++) for (let n = 0; n <= 121; n++) {
    const [x, y] = posOf(n, p); pos[p][n] = [x, y];
    if (n === 121) continue;
    s += hole(x, y, 4.3);
    if (n && n % 10 === 0 && p === 1) s += tenRing(x, y, 4.3);
  }
  for (let n = 10; n <= 120; n += 10) { const [x, y] = posOf(n, 0); s += numLabel(n, x + 15, y, 9.5); }
  s += finishHole(235, 38, 9);
  return { w: 318, h: 910, pos, spare: [0, -17], pegR: 9.5, svg: `<svg width="318" height="910" viewBox="0 0 318 910">${s}${pegs(9.5)}</svg>` };
}

function horseshoe() {
  const cx = 200, top = 36, bot = 190;
  const down = r => [...line([cx - r, top], [cx - r, bot], 30), ...arc(cx, bot, r, PI, 0, 50).slice(1), ...line([cx + r, bot], [cx + r, top], 30).slice(1)];
  const u1 = down(140), u2 = down(96).reverse(), u3 = down(52);
  const hop = (a, b) => line(a, b, 6).slice(1, -1);
  const path = [...u1, ...hop(u1.at(-1), u2[0]), ...u2, ...hop(u2.at(-1), u3[0]), ...u3];
  return pathBoard('H', path, { w: 400, h: 370, theme: 'pine', lane: 10, r: 2.8, pad: 10, gap: 5, frame: 12 });
}

// How each board sits on the table: rotation (degrees) and the room it may fill, per layout.
export const BOARDS = {
  horseshoe: { name: 'Horseshoe', make: horseshoe, fit: { wide: { rot: 0, maxW: 330, maxH: 900 }, tall: { rot: 0, maxW: 620, maxH: 340 } } },
  trio: { name: 'Classic', make: trio, fit: { wide: { rot: 0, maxW: 330, maxH: 900 }, tall: { rot: 90, maxW: 620, maxH: 340 } } },
};
export const BOARD_ORDER = ['trio', 'horseshoe'];
