// Card decks, boards and avatars. Plain data, no DOM, so the Windows build can be generated from it
// (node D:\Cribbage\web-tests\gen-looks.mjs writes Cribbage\Looks.g.cs).

// suit colours are listed in suit order: clubs, diamonds, hearts, spades
export const DECKS = {
  classic:   { name: 'Classic',    paper: '#fdfbf4', edge: '#999999', suit: ['#19191e', '#be1822', '#be1822', '#19191e'], court: '#f6e4ae',
               back: '#841620', backIn: '#640e18', backLine: '#ffdc96', backRing: '#e0ba6e', backEdge: '#ffffff' },
  fourcolor: { name: 'Four-color', paper: '#fdfbf4', edge: '#999999', suit: ['#17803a', '#1f5fc4', '#c8161d', '#19191e'], court: '#efe9d2',
               back: '#1d4f91', backIn: '#143a6e', backLine: '#bcd6ff', backRing: '#e0ba6e', backEdge: '#ffffff' },
  midnight:  { name: 'Midnight',   paper: '#1d2130', edge: '#6a7090', suit: ['#e8e8f2', '#ff7676', '#ff7676', '#e8e8f2'], court: '#303756',
               back: '#12141c', backIn: '#0b0c12', backLine: '#e0ba6e', backRing: '#e0ba6e', backEdge: '#2b3045' },
  parchment: { name: 'Parchment',  paper: '#f0e0bd', edge: '#9a7b45', suit: ['#3d2b17', '#9b2c1f', '#9b2c1f', '#3d2b17'], court: '#e2c88c',
               back: '#3f5b3a', backIn: '#2c4229', backLine: '#e8d49a', backRing: '#e8d49a', backEdge: '#f0e0bd' },
};

export const BOARDS = {
  walnut: { name: 'Walnut', a: '#c49458', b: '#8b5c2b', edge: '#4a2b10', hole: '#341c08', label: '#4a2b10' },
  maple:  { name: 'Maple',  a: '#ecd0a0', b: '#c99a5c', edge: '#7a5326', hole: '#5a3a14', label: '#7a5326' },
  ebony:  { name: 'Ebony',  a: '#4a4a54', b: '#202026', edge: '#0a0a0d', hole: '#000000', label: '#d4af6a' },
  marble: { name: 'Marble', a: '#f6f3ec', b: '#cfc8b8', edge: '#8a8374', hole: '#6b6557', label: '#6b6557' },
};

const circ = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const ell = (x, y, rx, ry) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
const P = (d, fill = null, stroke = null, w = 0, m = false) => ({ d, fill, stroke, w, m });

// Each avatar is drawn on a 100x100 grid in layers: back, head, deco (under the face), top (over the face).
// The face (eyes and mouth) is shared; "mouth: false" avatars have a beak or similar in the way.
export const AVATARS = {
  fox: { name: 'Fox', mouth: true, back: [],
    head: [P('M50 92C28 92 10 70 12 50L10 12L36 28C46 25 54 25 64 28L90 12L88 50C90 70 72 92 50 92Z', '#e8772e', '#8a3c0f', 2),
           P('M16 20L30 30L17 42Z', '#f6c9a0'), P('M84 20L70 30L83 42Z', '#f6c9a0')],
    deco: [P('M50 90C36 90 26 74 24 62C36 66 64 66 76 62C74 74 64 90 50 90Z', '#fff7ec')],
    top: [P(circ(50, 65, 4.5), '#222222')] },
  owl: { name: 'Owl', mouth: false, back: [],
    head: [P('M50 94C20 94 10 70 12 46C12 28 24 16 50 16C76 16 88 28 88 46C90 70 80 94 50 94Z', '#8a6a45', '#4c3820', 2),
           P('M16 30L12 8L36 20Z', '#6e5232', '#4c3820', 1.5), P('M84 30L88 8L64 20Z', '#6e5232', '#4c3820', 1.5)],
    deco: [P(ell(50, 82, 20, 11), '#c9a97a'), P(circ(35, 46, 15), '#f6f0dc', '#4c3820', 1.5), P(circ(65, 46, 15), '#f6f0dc', '#4c3820', 1.5)],
    top: [P('M44 57L56 57L50 70Z', '#f2a33a', '#8a5a10', 1.2)] },
  cat: { name: 'Cat', mouth: true, back: [],
    head: [P('M14 8L38 26C46 24 54 24 62 26L86 8L90 44C94 72 74 90 50 90C26 90 6 72 10 44Z', '#9aa3ad', '#4d555e', 2)],
    deco: [P('M18 18L32 28L19 38Z', '#f2b6c0'), P('M82 18L68 28L81 38Z', '#f2b6c0'), P(ell(50, 70, 16, 11), '#e8ecef')],
    top: [P('M46 61L54 61L50 66Z', '#e58a9b'),
          P('M6 60L30 65', null, '#4d555e', 1.5), P('M6 72L30 70', null, '#4d555e', 1.5),
          P('M94 60L70 65', null, '#4d555e', 1.5), P('M94 72L70 70', null, '#4d555e', 1.5)] },
  bear: { name: 'Bear', mouth: true,
    back: [P(circ(20, 20, 13), '#7a5230', '#4a2f17', 2), P(circ(80, 20, 13), '#7a5230', '#4a2f17', 2),
           P(circ(20, 20, 6.5), '#c99a6b'), P(circ(80, 20, 6.5), '#c99a6b')],
    head: [P(circ(50, 54, 40), '#8a5e36', '#4a2f17', 2)],
    deco: [P(ell(50, 71, 17, 13), '#d9b98a')],
    top: [P(ell(50, 63, 6, 4.5), '#2a1a0c')] },
  robot: { name: 'Robot', mouth: true,
    back: [P('M50 15L50 5', null, '#666666', 3), P(circ(50, 5, 4), '#e44444'), P('M2 40H10V64H2Z', '#8e9aa6', '#5b6772', 1.5), P('M98 40H90V64H98Z', '#8e9aa6', '#5b6772', 1.5)],
    head: [P('M18 14H82Q90 14 90 22V82Q90 90 82 90H18Q10 90 10 82V22Q10 14 18 14Z', '#b9c4cf', '#5b6772', 2)],
    deco: [P('M20 30H80Q84 30 84 34V62Q84 66 80 66H20Q16 66 16 62V34Q16 30 20 30Z', '#cfeaf2', '#5b6772', 1.5), P(circ(17, 21, 2.5), '#5b6772'), P(circ(83, 21, 2.5), '#5b6772')],
    top: [] },
  wizard: { name: 'Wizard', mouth: true, back: [],
    head: [P(circ(50, 58, 31), '#f1c9a0', '#a77c55', 1.5)],
    deco: [P('M20 62C20 92 40 98 50 98C60 98 80 92 80 62C72 72 60 70 50 70C40 70 28 72 20 62Z', '#f2f2f2', '#bbbbbb', 1.5)],
    top: [P(ell(50, 34, 40, 8), '#2f4db0', '#22388a', 1.5), P('M28 34L48 3Q50 0 52 3L72 34Z', '#3a5fd0', '#22388a', 1.5),
          P('M31 29L69 29L72 34L28 34Z', '#e0ba6e'), P(circ(50, 18, 3), '#ffd54a')] },
};

const ink = '#1f1f24';
const FACE = {
  neutral: [P(circ(36, 46, 4), ink), P(circ(64, 46, 4), ink), P('M42 78Q50 82 58 78', null, ink, 2.4, true)],
  happy: [P('M30 49Q36 40 42 49', null, ink, 2.8), P('M58 49Q64 40 70 49', null, ink, 2.8), P('M38 74Q50 88 62 74Z', '#6a1d1d', ink, 2, true)],
  sad: [P(circ(36, 47, 4), ink), P(circ(64, 47, 4), ink), P('M29 37L43 42', null, ink, 2.4), P('M71 37L57 42', null, ink, 2.4), P('M41 83Q50 74 59 83', null, ink, 2.4, true)],
};
export const MOODS = Object.keys(FACE);
export const faceParts = (a, mood) => FACE[mood].filter(p => a.mouth || !p.m);

const path = p => `<path d="${p.d}" fill="${p.fill ?? 'none'}"${p.stroke ? ` stroke="${p.stroke}" stroke-width="${p.w}" stroke-linecap="round" stroke-linejoin="round"` : ''}/>`;
export function avatarSvg(id, mood = 'neutral') {
  const a = AVATARS[id] ?? AVATARS.fox;
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${[...a.back, ...a.head, ...a.deco, ...faceParts(a, mood), ...a.top].map(path).join('')}</svg>`;
}

// CSS custom properties that make the card and board SVGs follow a look.
export function deckVars(id) {
  const d = DECKS[id] ?? DECKS.classic;
  return `--paper:${d.paper};--edge:${d.edge};--k-0:${d.suit[0]};--k-1:${d.suit[1]};--k-2:${d.suit[2]};--k-3:${d.suit[3]};--court:${d.court};` +
    `--back:${d.back};--back-in:${d.backIn};--back-line:${d.backLine};--back-ring:${d.backRing};--back-edge:${d.backEdge};`;
}
export function boardVars(id) {
  const b = BOARDS[id] ?? BOARDS.walnut;
  return `--wood-a:${b.a};--wood-b:${b.b};--b-edge:${b.edge};--hole:${b.hole};--b-label:${b.label};`;
}
