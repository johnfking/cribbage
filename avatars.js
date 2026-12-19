// Avatar portraits: layered SVG, three moods each. Generated from design/sheet.html.
// ---------- svg helpers ----------
const lg = (id, x1, y1, x2, y2, stops) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const rg = (id, cx, cy, r, stops) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`;
const P = (d, fill, stroke, w = 1, extra = '') => `<path d="${d}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"` : ''} ${extra}/>`;
const C = (x, y, r, fill, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const E = (x, y, rx, ry, fill, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
const frame = (id, bgA, bgB, body, defs = '') => `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><defs>
  ${lg(id + 'bg', 0, 0, 1, 1, [[0, bgA], [1, bgB]])}${rg(id + 'glow', .5, .35, .7, [[0, '#ffffff33'], [1, '#ffffff00']])}
  <clipPath id="${id}clip"><rect width="120" height="120" rx="16"/></clipPath>${defs}</defs>
  <g clip-path="url(#${id}clip)"><rect width="120" height="120" fill="url(#${id}bg)"/><rect width="120" height="120" fill="url(#${id}glow)"/>${body}</g></svg>`;

const INK = '#2a1a14';
// ---------- shared human face (head centre 60,56) ----------
function humanFace(id, m, o) {
  const { skin, shade, iris, brow, lip, my = 0, browW = 1.9, blush = '#ee7d7d' } = o;
  const brows = {
    neutral: ['M42.5 47.5 Q49 44.2 55.5 46.8', 'M64.5 46.8 Q71 44.2 77.5 47.5'],
    happy:   ['M42.5 46 Q49 41.8 55.5 45', 'M64.5 45 Q71 41.8 77.5 46'],
    sad:     ['M42.5 49 Q49 46.5 55.5 43.8', 'M64.5 43.8 Q71 46.5 77.5 49'],
  }[m];
  const eye = cx => m === 'happy'
    ? P(`M${cx - 5.4} 57 Q${cx} 49.8 ${cx + 5.4} 57`, 'none', INK, 1.9)
    : E(cx, 55.5, 5.4, 3.7, '#fff', `stroke="${shade}" stroke-width=".5"`) + C(cx + .2, 55.6, 3, `url(#${id}iris)`) + C(cx + .2, 55.6, 1.35, '#0d0d10') +
      C(cx + 1.2, 54.5, 1, '#fff') + C(cx - .9, 56.7, .5, '#ffffffaa') +
      P(`M${cx - 5.7} 55.6 Q${cx} ${55.2 - 7.4} ${cx + 5.7} 55.6`, 'none', INK, 1.5) +
      P(`M${cx - 4.5} 59.3 Q${cx} 60.6 ${cx + 4.5} 59.3`, 'none', shade, .7);
  const mouth = {
    neutral: P(`M53.5 ${75 + my} Q60 ${78 + my} 66.5 ${75 + my}`, 'none', lip, 2.1),
    happy: P(`M51.5 ${73 + my} Q60 ${74.5 + my} 68.5 ${73 + my} Q66 ${84 + my} 60 ${84 + my} Q54 ${84 + my} 51.5 ${73 + my}Z`, '#6e1d2c', '#4a1119', .8) +
           P(`M52.8 ${73.4 + my} Q60 ${75 + my} 67.2 ${73.4 + my} Q66.5 ${76.6 + my} 60 ${76.9 + my} Q53.5 ${76.6 + my} 52.8 ${73.4 + my}Z`, '#fff') +
           E(60, 81.6 + my, 3.6, 1.7, '#d8606c'),
    sad: P(`M53 ${79.5 + my} Q60 ${74.2 + my} 67 ${79.5 + my}`, 'none', lip, 2.1),
  }[m];
  return `
    ${P('M49.5 78 L49 100 Q60 107 71 100 L70.5 78Z', `url(#${id}neck)`)}
    ${E(36.3, 58, 3.6, 6, skin, `stroke="${shade}" stroke-width=".8"`)}${E(83.7, 58, 3.6, 6, skin, `stroke="${shade}" stroke-width=".8"`)}
    ${P('M36 52 C36 33 46 28 60 28 C74 28 84 33 84 52 C84 72 74 86.5 60 86.5 C46 86.5 36 72 36 52Z', `url(#${id}skin)`, shade, .8)}
    ${m === 'happy' ? E(45, 66, 5.5, 3.2, blush, 'opacity=".45"') + E(75, 66, 5.5, 3.2, blush, 'opacity=".45"') : ''}
    ${eye(49)}${eye(71)}
    ${m === 'sad' ? P('M46.6 61.5 Q45 65 46.6 66.6 Q48.2 65 46.6 61.5Z', '#8fc8f0cc') : ''}
    ${brows.map(d => P(d, 'none', brow, browW)).join('')}
    ${P('M60.5 56.5 Q57.6 65.5 58.8 68 Q60.2 69.4 62.6 67.8', 'none', shade, 1.15)}
    ${E(57.6, 68.6, 1, .6, shade, 'opacity=".6"')}${E(62.4, 68.6, 1, .6, shade, 'opacity=".6"')}
    ${mouth}`;
}
const humanDefs = (id, skin, hi, shade, iris) => rg(id + 'skin', .42, .38, .75, [[0, hi], [.65, skin], [1, shade]]) +
  lg(id + 'neck', 0, 0, 0, 1, [[0, shade], [1, skin]]) + rg(id + 'iris', .5, .5, .5, [[0, iris[0]], [1, iris[1]]]);

// ---------- characters ----------
const CHARACTERS = {};

CHARACTERS.captain = {
  name: 'Captain',
  draw(m) {
    const id = 'cp';
    const skin = '#e3ad86', shade = '#b97c58';
    const defs = humanDefs(id, skin, '#f3c9a6', shade, ['#7cc3e8', '#2a6f99']) +
      lg(id + 'coat', 0, 0, 0, 1, [[0, '#2c4373'], [1, '#141f3a']]) + lg(id + 'beard', 0, 0, 0, 1, [[0, '#ffffff'], [1, '#c4ccd6']]) +
      lg(id + 'cap', 0, 0, 0, 1, [[0, '#2d467a'], [1, '#14203c']]) + lg(id + 'gold', 0, 0, 1, 1, [[0, '#ffe58a'], [1, '#b8892a']]);
    const body =
      P('M8 120 Q12 98 42 94 L60 106 L78 94 Q108 98 112 120Z', `url(#${id}coat)`, '#0c1428', 1) +
      P('M47 95 L60 119 L73 95 L60 103Z', '#eef2f7', '#b9c3d0', .8) +
      P('M42 94 L60 106 L47 100Z M78 94 L60 106 L73 100Z', '#1b2a4d', '#0c1428', .8) +
      C(33, 110, 2, `url(#${id}gold)`) + C(87, 110, 2, `url(#${id}gold)`) + C(36, 117, 2, `url(#${id}gold)`) + C(84, 117, 2, `url(#${id}gold)`) +
      P('M14 104 L30 97 L33 103 L17 111Z', `url(#${id}gold)`, '#7a5a16', .7) + P('M106 104 L90 97 L87 103 L103 111Z', `url(#${id}gold)`, '#7a5a16', .7) +
      humanFace(id, m, { skin, shade, iris: 0, brow: '#f4f6fa', lip: '#a8503f', my: 2, browW: 2.6 }) +
      // beard + moustache over the lower face
      P('M35.5 55 C33 76 44 95 60 97 C76 95 87 76 84.5 55 C83 64 78 69 71.5 69.5 C66 66.5 54 66.5 48.5 69.5 C42 69 37 64 35.5 55Z', `url(#${id}beard)`, '#aab4c0', .8) +
      P('M60 70.2 C54 64 43.5 66 40.5 73.5 C46 70.5 53 72.5 60 72.8 C67 72.5 74 70.5 79.5 73.5 C76.5 66 66 64 60 70.2Z', '#f7f9fc', '#a9b3bf', .8) +
      P('M44 82 Q47 90 52 93 M76 82 Q73 90 68 93 M60 88 V95 M52 86 Q55 92 58 95 M68 86 Q65 92 62 95', 'none', '#aab4c0', .7, 'opacity=".7"') +
      // cap
      P('M32 44 C30 17 90 17 88 44Z', `url(#${id}cap)`, '#0c1428', .9) +
      P('M32 37 H88 V45 H32Z', '#0f1830', '#0c1428', .6) + P('M32 37.8 H88 M32 44 H88', 'none', `url(#${id}gold)`, 1.1) +
      P('M34 44.5 Q60 56 86 44.5 Q60 49 34 44.5Z', '#0b1222', '#000', .6) +
      C(60, 28, 6.2, `url(#${id}gold)`, 'stroke="#7a5a16" stroke-width=".8"') +
      P('M60 24.5 V32 M56.5 27.6 H63.5 M56 30.2 Q60 33.6 64 30.2', 'none', '#6a4a10', 1.1);
    return frame(id, '#3b7a9a', '#16394f', body, defs);
  },
};

CHARACTERS.lady = {
  name: 'Lady',
  draw(m) {
    const id = 'ld';
    const skin = '#f2cdb2', shade = '#c98f72';
    const defs = humanDefs(id, skin, '#fde4d0', shade, ['#9fd89a', '#3f8a4a']) +
      lg(id + 'hair', 0, 0, 1, 1, [[0, '#b2562a'], [1, '#5a260f']]) + lg(id + 'hat', 0, 0, 0, 1, [[0, '#9a2a47'], [1, '#5a1228']]) +
      lg(id + 'dress', 0, 0, 0, 1, [[0, '#2b6e7a'], [1, '#143c46']]) + lg(id + 'gold', 0, 0, 1, 1, [[0, '#ffe58a'], [1, '#b8892a']]);
    const body =
      // hair behind the head
      P('M31 50 C26 28 42 20 60 20 C78 20 94 28 89 50 C94 68 90 86 82 92 L38 92 C30 86 26 68 31 50Z', `url(#${id}hair)`, '#3c1808', .8) +
      P('M12 120 Q16 98 44 94 L60 104 L76 94 Q104 98 108 120Z', `url(#${id}dress)`, '#0c2a31', 1) +
      P('M42 94 Q60 118 78 94 L74 91 Q60 104 46 91Z', '#fbf4e6', '#c9bda0', .8) +
      P('M47 96 Q60 108 73 96', 'none', '#c9bda0', .7, 'stroke-dasharray="1.6 1.6"') +
      C(60, 106, 3.6, `url(#${id}gold)`, 'stroke="#7a5a16" stroke-width=".7"') + C(60, 106, 1.6, '#c4263a') +
      humanFace(id, m, { skin, shade, iris: 0, brow: '#6a2e14', lip: '#b3232f', browW: 1.7 }) +
      // lips a touch redder, lashes
      P('M43.2 53.5 L41 51.6 M45.5 52.3 L44.2 49.9', 'none', INK, .9) + P('M76.8 53.5 L79 51.6 M74.5 52.3 L75.8 49.9', 'none', INK, .9) +
      // fringe and side curls
      P('M35.5 50 C37 36 48 31.5 60 32 C72 31.5 83 36 84.5 50 C79 42 70 38.5 60 38.5 C50 38.5 41 42 35.5 50Z', `url(#${id}hair)`, '#3c1808', .6) +
      C(33, 70, 6, `url(#${id}hair)`, 'stroke="#3c1808" stroke-width=".7"') + C(87, 70, 6, `url(#${id}hair)`, 'stroke="#3c1808" stroke-width=".7"') +
      P('M30 69 Q33 65.5 36 69 M84 69 Q87 65.5 90 69', 'none', '#e08a4a', 1, 'opacity=".7"') +
      C(36.2, 65.4, 1.7, `url(#${id}gold)`) + P('M36.2 67 V70.4', 'none', '#d4a63a', 1.1) + C(36.2, 71.4, 1.5, '#c4263a') +
      C(83.8, 65.4, 1.7, `url(#${id}gold)`) + P('M83.8 67 V70.4', 'none', '#d4a63a', 1.1) + C(83.8, 71.4, 1.5, '#c4263a') +
      // hat
      P('M41 36 C39 9 81 9 79 36Z', `url(#${id}hat)`, '#3e0c1c', .9) +
      P('M41 29.5 H79 V36 H41Z', '#f2e3c0', '#b8a070', .7) + P('M54 29.6 Q60 24 66 29.6 Q60 33 54 29.6Z', '#c4263a', '#6a1020', .6) +
      E(60, 37, 40, 7.4, `url(#${id}hat)`, 'transform="rotate(-5 60 37)" stroke="#3e0c1c" stroke-width=".9"') +
      P('M74 22 C92 20 104 12 108 2 C100 6 92 7 84 11 C80 14 77 17 74 22Z', '#f7ecd0', '#c4aa6a', .8) +
      P('M76 21 C88 17 98 10 106 3 M82 16 L86 20 M88 13 L91 17 M94 10 L96 14', 'none', '#c4aa6a', .8);
    return frame(id, '#7a3a66', '#2f1230', body, defs);
  },
};

CHARACTERS.gentleman = {
  name: 'Gentleman',
  draw(m) {
    const id = 'gm';
    const skin = '#e2ae8b', shade = '#b27b58';
    const defs = humanDefs(id, skin, '#f1c8a8', shade, ['#c9895a', '#6b3a1c']) +
      lg(id + 'suit', 0, 0, 0, 1, [[0, '#3a3a44'], [1, '#121216']]) + lg(id + 'hat', 1, 0, 0, 0, [[0, '#0a0a0d'], [.5, '#2c2c34'], [1, '#08080a']]) +
      lg(id + 'gold', 0, 0, 1, 1, [[0, '#ffe58a'], [1, '#b8892a']]);
    const body =
      P('M8 120 Q12 98 42 94 L60 108 L78 94 Q108 98 112 120Z', `url(#${id}suit)`, '#050507', 1) +
      P('M47 95 L60 120 L73 95 L60 106Z', '#f4f1ea', '#b9b2a2', .8) +
      P('M42 94 L60 108 L45 103Z M78 94 L60 108 L75 103Z', '#4a4a56', '#050507', .8) +
      humanFace(id, m, { skin, shade, iris: 0, brow: '#2a1a12', lip: '#9a4a3a', my: 1, browW: 2.1 }) +
      // hair at the sides
      P('M35.5 46 C34 56 35 64 38 68 L39.5 54Z M84.5 46 C86 56 85 64 82 68 L80.5 54Z', '#3a2316', '#1c1008', .6) +
      // moustache
      P('M60 69.4 C55 64.5 45 65.5 41 71.5 C42 74 45 74.4 47 72.6 C51 71 56 71.6 60 72.2 C64 71.6 69 71 73 72.6 C75 74.4 78 74 79 71.5 C75 65.5 65 64.5 60 69.4Z', '#2f1d12', '#120a05', .6) +
      // bow tie
      P('M60 101 L48 94 Q45 101 48 108Z', '#a3232f', '#4e0c14', .7) + P('M60 101 L72 94 Q75 101 72 108Z', '#a3232f', '#4e0c14', .7) + P('M56.5 97.5 H63.5 V104.5 H56.5Z', '#c4303c', '#4e0c14', .7) +
      // monocle
      C(71, 55.5, 8, '#cfe8ff', 'opacity=".18"') + C(71, 55.5, 8, 'none', `stroke="url(#${id}gold)" stroke-width="1.7"`) +
      P('M72 52 Q75 53 76 56', 'none', '#fff', 1, 'opacity=".6"') + P('M77.8 60 C84 68 82 80 88 94', 'none', `url(#${id}gold)`, 1.1) +
      // top hat
      E(60, 37.5, 35, 6.2, `url(#${id}suit)`, 'stroke="#050507" stroke-width=".9"') +
      P('M40 37 L41.5 6 Q60 1.5 78.5 6 L80 37Z', `url(#${id}hat)`, '#050507', .9) +
      P('M40.3 30 H79.7 V36.4 H40.3Z', '#8c1e2c', '#3e0a12', .6) + P('M56 29.8 H64 V36.6 H56Z', `url(#${id}gold)`, '#7a5a16', .6) + P('M58.2 31.2 H61.8 V35.2 H58.2Z', '#8c1e2c') +
      P('M45 11 L45.8 29', 'none', '#ffffff40', 2);
    return frame(id, '#2b6a4a', '#0e2a1c', body, defs);
  },
};

// animals share an eye/mouth style: expressive, with a highlight in each eye
function animalEyes(id, m, o) {
  const { cxL = 46, cxR = 74, cy = 56, rx = 6.4, ry = 5, iris, lid = '#2a1a14', slit = true } = o;
  const eye = (cx, side) => m === 'happy'
    ? P(`M${cx - rx} ${cy + 1} Q${cx} ${cy - 7.2} ${cx + rx} ${cy + 1}`, 'none', lid, 2.2)
    : P(`M${cx - rx} ${cy} Q${cx} ${cy - ry * 1.5} ${cx + rx} ${cy} Q${cx} ${cy + ry * 1.2} ${cx - rx} ${cy}Z`, '#fffdf2', lid, 1) +
      C(cx, cy, ry * .98, `url(#${id}iris)`) + (slit ? E(cx, cy, 1.5, ry * .88, '#0c0a0a') : C(cx, cy, 2.7, '#0c0a0a')) +
      C(cx + 1.5, cy - 1.7, 1.15, '#fff') + C(cx - 1.3, cy + 1.6, .55, '#ffffffbb') +
      P(`M${cx - rx} ${cy} Q${cx} ${cy - ry * 1.5} ${cx + rx} ${cy}`, 'none', lid, 1.6);
  const tears = m === 'sad' ? P(`M${cxL - 1} ${cy + 7} Q${cxL - 3} ${cy + 11} ${cxL - 1} ${cy + 12.4} Q${cxL + 1} ${cy + 11} ${cxL - 1} ${cy + 7}Z`, '#8fc8f0dd') : '';
  const brows = m === 'sad'
    ? P(`M${cxL - 6.5} ${cy - 8} L${cxL + 5} ${cy - 11.5}`, 'none', lid, 1.8) + P(`M${cxR + 6.5} ${cy - 8} L${cxR - 5} ${cy - 11.5}`, 'none', lid, 1.8)
    : m === 'happy' ? '' : P(`M${cxL - 6} ${cy - 9.6} Q${cxL} ${cy - 12} ${cxL + 5.5} ${cy - 10.4}`, 'none', lid, 1.4, 'opacity=".5"') + P(`M${cxR + 6} ${cy - 9.6} Q${cxR} ${cy - 12} ${cxR - 5.5} ${cy - 10.4}`, 'none', lid, 1.4, 'opacity=".5"');
  return eye(cxL, -1) + eye(cxR, 1) + tears + brows;
}

CHARACTERS.grandma = {
  name: 'Grandma',
  draw(m) {
    const id = 'gr', skin = '#f0c9ad', shade = '#c28d70';
    const defs = humanDefs(id, skin, '#fbe3d0', shade, ['#9ac4e8', '#3d78a8']) +
      lg(id + 'hair', 0, 0, 0, 1, [[0, '#ffffff'], [1, '#b4bcc8']]) + lg(id + 'cardi', 0, 0, 0, 1, [[0, '#9a77c0'], [1, '#52397a']]) +
      lg(id + 'gold', 0, 0, 1, 1, [[0, '#ffe58a'], [1, '#b8892a']]);
    let pearls = '';
    for (let i = 0; i <= 8; i++) { const t = i / 8, x = (1 - t) * (1 - t) * 45 + 2 * t * (1 - t) * 60 + t * t * 75, y = (1 - t) * (1 - t) * 95 + 2 * t * (1 - t) * 118 + t * t * 95; pearls += C(x.toFixed(1), y.toFixed(1), 2.1, '#fffaf0', 'stroke="#c9bfae" stroke-width=".5"'); }
    const body =
      P('M32 50 C27 30 42 22 60 22 C78 22 93 30 88 50 C92 66 87 80 81 85 L39 85 C33 80 28 66 32 50Z', `url(#${id}hair)`, '#8d96a4', .8) +
      C(60, 19, 12, `url(#${id}hair)`, 'stroke="#8d96a4" stroke-width=".8"') + P('M52 14 Q60 10 68 14 M50 20 Q60 15 70 20 M52 25 Q60 21 68 25', 'none', '#aab2be', 1) +
      P('M10 120 Q14 98 44 94 L60 106 L76 94 Q106 98 110 120Z', `url(#${id}cardi)`, '#2c1c46', 1) +
      P('M60 106 V120', 'none', '#2c1c46', 1) + C(60, 112, 1.9, '#e9dcf7') + C(60, 118, 1.9, '#e9dcf7') +
      P('M46 95 Q60 110 74 95 L70 93 Q60 103 50 93Z', '#fbf4e6', '#c9bda0', .8) + pearls +
      humanFace(id, m, { skin, shade, iris: 0, brow: '#9aa2ae', lip: '#c0605f', browW: 1.7 }) +
      E(44, 66, 5, 3, '#ee8a8a', 'opacity=".28"') + E(76, 66, 5, 3, '#ee8a8a', 'opacity=".28"') +
      P('M35.5 50 C37 36 48 31.5 60 32 C72 31.5 83 36 84.5 50 C80 43 70 39 60 39 C50 39 40 43 35.5 50Z', `url(#${id}hair)`, '#8d96a4', .6) +
      // round glasses
      C(49, 55.5, 8.6, '#d8ecff', 'opacity=".16"') + C(71, 55.5, 8.6, '#d8ecff', 'opacity=".16"') +
      C(49, 55.5, 8.6, 'none', `stroke="url(#${id}gold)" stroke-width="1.5"`) + C(71, 55.5, 8.6, 'none', `stroke="url(#${id}gold)" stroke-width="1.5"`) +
      P('M57.6 54 Q60 52 62.4 54 M40.5 53.5 L36 52 M79.5 53.5 L84 52', 'none', `url(#${id}gold)`, 1.3) +
      P('M43 51 Q46 49.5 49 51', 'none', '#fff', 1, 'opacity=".6"');
    return frame(id, '#6f9a5e', '#223c2a', body, defs);
  },
};

CHARACTERS.cowboy = {
  name: 'Sheriff',
  draw(m) {
    const id = 'cb', skin = '#d9a37c', shade = '#a97550';
    const defs = humanDefs(id, skin, '#ecc09a', shade, ['#9cc2d8', '#3f7490']) +
      lg(id + 'vest', 0, 0, 0, 1, [[0, '#8a5a34'], [1, '#4a2c16']]) + lg(id + 'hat', 0, 0, 0, 1, [[0, '#cfa062'], [1, '#7a4f24']]) +
      lg(id + 'gold', 0, 0, 1, 1, [[0, '#ffe58a'], [1, '#b8892a']]);
    let star = '';
    const sp = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3.4 : 8; sp.push([(33 + r * Math.cos(a)).toFixed(1), (108 + r * Math.sin(a)).toFixed(1)]); }
    star = P('M' + sp.map(p => p.join(' ')).join(' L') + 'Z', `url(#${id}gold)`, '#7a5a16', .7);
    const body =
      P('M8 120 Q12 98 42 94 L60 108 L78 94 Q108 98 112 120Z', '#c4d2e2', '#7e8ea2', 1) +
      P('M8 120 Q12 99 40 95 L52 120Z M112 120 Q108 99 80 95 L68 120Z', `url(#${id}vest)`, '#2a170a', 1) + star +
      P('M44 91 L60 119 L76 91 Q60 99 44 91Z', '#b3232f', '#5a0e16', .8) + C(54, 100, 1, '#fff') + C(60, 105, 1, '#fff') + C(66, 100, 1, '#fff') + C(60, 96, 1, '#fff') +
      humanFace(id, m, { skin, shade, iris: 0, brow: '#3a2414', lip: '#9a5a45', my: 1, browW: 2.3 }) +
      P('M37 62 C38 80 48 87 60 87 C72 87 82 80 83 62 C80 72 72 76 60 76 C48 76 40 72 37 62Z', '#3a2414', null, 0, 'opacity=".2"') +
      P('M35.5 46 C34.5 54 36 62 39 66 L40 52Z M84.5 46 C85.5 54 84 62 81 66 L80 52Z', '#6a4424', '#3a2414', .5) +
      P('M60 69.8 C56 66 48 66.5 44.5 71 C46 73.4 49 73 51 71.6 C54.5 70.8 57 71.4 60 71.8 C63 71.4 65.5 70.8 69 71.6 C71 73 74 73.4 75.5 71 C72 66.5 64 66 60 69.8Z', '#6a4424', '#2e1c0c', .6) +
      // hat
      P('M8 40 Q28 54 60 49 Q92 54 112 40 Q104 28 86 33 L34 33 Q16 28 8 40Z', `url(#${id}hat)`, '#4a2e12', .9) +
      P('M37 38 C35 12 49 7 60 13 C71 7 85 12 83 38 Q60 44 37 38Z', `url(#${id}hat)`, '#4a2e12', .9) +
      P('M60 13 V26 M49 12 Q52 18 54 22 M71 12 Q68 18 66 22', 'none', '#7a4f24', 1, 'opacity=".7"') +
      P('M37.4 33 Q60 39 82.6 33 L83 38 Q60 44 37 38Z', '#3a2210', '#1c1006', .6) + C(60, 38.4, 2.6, `url(#${id}gold)`, 'stroke="#7a5a16" stroke-width=".6"') +
      P('M16 40 Q30 49 58 46', 'none', '#ffffff40', 1.6);
    return frame(id, '#b9743a', '#4a2410', body, defs);
  },
};

CHARACTERS.cat = {
  name: 'Bowler Cat',
  draw(m) {
    const id = 'ct';
    const defs = lg(id + 'fur', 0, 0, 0, 1, [[0, '#c3cad3'], [1, '#808a96']]) + lg(id + 'white', 0, 0, 0, 1, [[0, '#ffffff'], [1, '#e2e6ea']]) +
      lg(id + 'hat', 1, 0, 0, 0, [[0, '#0a0a0d'], [.45, '#34343c'], [1, '#08080a']]) + rg(id + 'iris', .5, .45, .6, [[0, '#d5f58a'], [1, '#5fa32a']]) +
      lg(id + 'coat', 0, 0, 0, 1, [[0, '#59616c'], [1, '#2c3138']]);
    const whisk = P('M44 76 L24 72 M44 80 L24 82 M44 84 L26 91 M76 76 L96 72 M76 80 L96 82 M76 84 L94 91', 'none', '#f4f6f8', 1.1, 'opacity=".85"');
    const mouth = {
      neutral: P('M60 76 V79 Q55 84 50.5 80.5 M60 79 Q65 84 69.5 80.5', 'none', '#4a3a3a', 1.4),
      happy: P('M60 76 V78.6', 'none', '#4a3a3a', 1.4) + P('M52 79 Q60 80 68 79 Q65.6 91 60 91 Q54.4 91 52 79Z', '#6e1d2c', '#4a3a3a', 1.1) + E(60, 87.6, 3.8, 2.2, '#e0707a'),
      sad: P('M60 76 V79 Q56 76.5 51.5 82 M60 79 Q64 76.5 68.5 82', 'none', '#4a3a3a', 1.4),
    }[m];
    const body =
      P('M12 120 Q16 99 42 96 L78 96 Q104 99 108 120Z', `url(#${id}coat)`, '#14181c', 1) +
      P('M30 99 Q60 117 90 99 L94 109 Q60 127 26 109Z', '#b3232f', '#5a0e16', .8) +
      P('M33 103 L31.5 111 M42 108 L41 116 M51 111 L50.5 119 M60 112.5 V120 M69 111 L69.5 119 M78 108 L79 116 M87 103 L88.5 111', 'none', '#f2e6c8', 2.4, 'opacity=".9"') +
      P('M26 58 L20 20 L47 38Z', `url(#${id}fur)`, '#3f4852', 1) + P('M94 58 L100 20 L73 38Z', `url(#${id}fur)`, '#3f4852', 1) +
      P('M27 49 L24 27 L40 38Z', '#e9a3b0') + P('M93 49 L96 27 L80 38Z', '#e9a3b0') +
      P('M23 60 C22 44 32 38 44 38 Q60 33 76 38 C88 38 98 44 97 60 C96 82 80 95 60 97 C40 95 24 82 23 60Z', `url(#${id}fur)`, '#3f4852', 1) +
      P('M54 38 V47 M60 36.5 V47 M66 38 V47 M26 56 L37 58 M25 64 L36 64.6 M94 56 L83 58 M95 64 L84 64.6', 'none', '#586270', 2.1) +
      E(52, 80, 11, 8.5, `url(#${id}white)`) + E(68, 80, 11, 8.5, `url(#${id}white)`) +
      animalEyes(id, m, { cxL: 45, cxR: 75, cy: 58, rx: 6.6, ry: 5, iris: 1, lid: '#2a2f36' }) +
      P('M55.6 69 H64.4 L60 75Z', '#e58a9b', '#a85a6a', .8) + mouth + whisk +
      // bowler hat
      E(60, 36.6, 23, 4.6, '#101014', 'stroke="#000" stroke-width=".8"') +
      P('M43.5 36 C42 12 78 12 76.5 36Z', `url(#${id}hat)`, '#000', .9) + P('M43.2 30 H76.8 V36 H43.2Z', '#8c1e2c', '#3e0a12', .6) + P('M49 17.5 Q51 14.5 56 14', 'none', '#ffffff55', 2);
    return frame(id, '#9a3a3a', '#3b1212', body, defs);
  },
};

CHARACTERS.tabby = {
  name: 'Dealer Tabby',
  draw(m) {
    const id = 'tb';
    const defs = lg(id + 'fur', 0, 0, 0, 1, [[0, '#f6b25c'], [1, '#c97522']]) + lg(id + 'white', 0, 0, 0, 1, [[0, '#ffffff'], [1, '#ece4d8']]) +
      rg(id + 'iris', .5, .45, .6, [[0, '#f6e27a'], [1, '#c98a1c']]) + lg(id + 'vest', 0, 0, 0, 1, [[0, '#3a3a44'], [1, '#17171c']]) +
      lg(id + 'visor', 0, 0, 0, 1, [[0, '#46b573'], [1, '#1f7040']]);
    const whisk = P('M44 76 L24 72 M44 80 L24 82 M44 84 L26 91 M76 76 L96 72 M76 80 L96 82 M76 84 L94 91', 'none', '#fff8ee', 1.1, 'opacity=".9"');
    const mouth = {
      neutral: P('M60 76 V79 Q55 84 50.5 80.5 M60 79 Q65 84 69.5 80.5', 'none', '#5a3220', 1.4),
      happy: P('M60 76 V78.6', 'none', '#5a3220', 1.4) + P('M52 79 Q60 80 68 79 Q65.6 91 60 91 Q54.4 91 52 79Z', '#6e1d2c', '#5a3220', 1.1) + E(60, 87.6, 3.8, 2.2, '#e0707a'),
      sad: P('M60 76 V79 Q56 76.5 51.5 82 M60 79 Q64 76.5 68.5 82', 'none', '#5a3220', 1.4),
    }[m];
    const body =
      P('M12 120 Q16 99 42 96 L78 96 Q104 99 108 120Z', '#f4efe6', '#8a8070', 1) +
      P('M12 120 Q16 100 40 96 L54 120Z M108 120 Q104 100 80 96 L66 120Z', `url(#${id}vest)`, '#050507', 1) +
      P('M60 104 L46 97 Q44 105 47 112Z', '#c4303c', '#5a0e16', .8) + P('M60 104 L74 97 Q76 105 73 112Z', '#c4303c', '#5a0e16', .8) + C(60, 104, 3.4, '#a3232f', 'stroke="#5a0e16" stroke-width=".7"') +
      P('M26 58 L20 20 L47 38Z', `url(#${id}fur)`, '#8a4a12', 1) + P('M94 58 L100 20 L73 38Z', `url(#${id}fur)`, '#8a4a12', 1) +
      P('M27 49 L24 27 L40 38Z', '#f0a0a8') + P('M93 49 L96 27 L80 38Z', '#f0a0a8') +
      P('M23 60 C22 44 32 38 44 38 Q60 33 76 38 C88 38 98 44 97 60 C96 82 80 95 60 97 C40 95 24 82 23 60Z', `url(#${id}fur)`, '#8a4a12', 1) +
      P('M54 38 V47 M60 36.5 V48 M66 38 V47 M26 56 L37 58 M25 64 L36 64.6 M94 56 L83 58 M95 64 L84 64.6', 'none', '#9a5214', 2.2) +
      E(52, 80, 11, 8.5, `url(#${id}white)`) + E(68, 80, 11, 8.5, `url(#${id}white)`) +
      animalEyes(id, m, { cxL: 45, cxR: 75, cy: 60, rx: 6.6, ry: 5, iris: 1, lid: '#3a2210' }) +
      P('M55.6 70 H64.4 L60 76Z', '#e58a9b', '#a85a6a', .8) + mouth + whisk +
      // dealer's eyeshade
      P('M22 46 Q60 22 98 46 L99 52 Q60 30 21 52Z', `url(#${id}visor)`, '#14502c', 1) + P('M27 46 Q60 27 93 46', 'none', '#ffffff66', 1.4) +
      P('M24 52 Q60 36 96 52 Q60 46 24 52Z', '#1f7040', '#14502c', .8);
    return frame(id, '#3f7f5f', '#12281d', body, defs);
  },
};

CHARACTERS.coon = {
  name: 'Maine Coon',
  draw(m) {
    const id = 'mc';
    const defs = lg(id + 'fur', 0, 0, 0, 1, [[0, '#b08450'], [1, '#6a4524']]) + lg(id + 'tan', 0, 0, 0, 1, [[0, '#e8cf9e'], [1, '#c9a46c']]) +
      lg(id + 'white', 0, 0, 0, 1, [[0, '#fffaf0'], [1, '#e8dcc6']]) + rg(id + 'iris', .5, .45, .6, [[0, '#e8dc6a'], [1, '#a8942a']]) +
      lg(id + 'knit', 0, 0, 0, 1, [[0, '#7ea6dc'], [1, '#3f6aa8']]);
    const whisk = P('M44 77 L20 72 M44 81 L19 83 M45 85 L23 93 M76 77 L100 72 M76 81 L101 83 M75 85 L97 93', 'none', '#fffaf0', 1.1, 'opacity=".9"');
    const mouth = {
      neutral: P('M60 77 V80 Q55 85 50.5 81.5 M60 80 Q65 85 69.5 81.5', 'none', '#4a2c1a', 1.4),
      happy: P('M60 77 V79.4', 'none', '#4a2c1a', 1.4) + P('M52 80 Q60 81 68 80 Q65.6 92 60 92 Q54.4 92 52 80Z', '#6e1d2c', '#4a2c1a', 1.1) + E(60, 88.6, 3.8, 2.2, '#e0707a'),
      sad: P('M60 77 V80 Q56 77.5 51.5 83 M60 80 Q64 77.5 68.5 83', 'none', '#4a2c1a', 1.4),
    }[m];
    const body =
      // fluffy chest and blue knit
      P('M10 120 Q14 100 40 97 L80 97 Q106 100 110 120Z', `url(#${id}knit)`, '#27457a', 1) +
      P('M30 100 Q38 108 46 100 Q52 110 60 101 Q68 110 74 100 Q82 108 90 100 Q92 116 78 120 L42 120 Q28 116 30 100Z', `url(#${id}tan)`, '#9a7a44', .8) +
      // tufted ears
      P('M25 60 L17 17 L48 38Z', `url(#${id}fur)`, '#3a2410', 1) + P('M95 60 L103 17 L72 38Z', `url(#${id}fur)`, '#3a2410', 1) +
      P('M27 50 L23 27 L40 38Z', '#e8a0a8') + P('M93 50 L97 27 L80 38Z', '#e8a0a8') +
      P('M17 17 L13 8 M17 17 L20 6 M17 17 L24 8 M103 17 L107 8 M103 17 L100 6 M103 17 L96 8', 'none', '#e8cf9e', 1.8) +
      // head with cheek ruffs
      P('M21 62 C18 46 30 38 44 38 Q60 33 76 38 C90 38 102 46 99 62 L104 74 L96 76 L99 86 L88 87 C82 97 70 99 60 99 C50 99 38 97 32 87 L21 86 L24 76 L16 74Z', `url(#${id}fur)`, '#3a2410', 1) +
      P('M54 38 V48 M60 36 V50 M66 38 V48 M47 40 L50 46 M73 40 L70 46 M24 58 L38 60 M23 67 L37 67 M96 58 L82 60 M97 67 L83 67 M30 78 L40 76 M90 78 L80 76', 'none', '#2e1c0c', 2.2) +
      P('M40 78 C42 70 52 70 60 76 C68 70 78 70 80 78 C80 90 70 96 60 96 C50 96 40 90 40 78Z', `url(#${id}tan)`) +
      E(52, 82, 10, 8, `url(#${id}white)`) + E(68, 82, 10, 8, `url(#${id}white)`) +
      animalEyes(id, m, { cxL: 45, cxR: 75, cy: 60, rx: 6.8, ry: 5.2, iris: 1, lid: '#2e1c0c' }) +
      P('M55.6 71 H64.4 L60 77Z', '#d98090', '#8a4a58', .8) + mouth + whisk;
    return frame(id, '#7aa0c8', '#2a4466', body, defs);
  },
};


export const AVATARS = CHARACTERS;
export const AVATAR_ORDER = ['captain', 'lady', 'gentleman', 'grandma', 'cowboy', 'cat', 'tabby', 'coon'];
