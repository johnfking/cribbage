import * as C from './core.js';
import { BOARDS, BOARD_ORDER } from './boards.js';
import { AVATARS, AVATAR_ORDER } from './avatars.js';
const { YOU, CPU } = C;
const $ = id => document.getElementById(id);

// ---------- settings + audio ----------
const load = (k, d) => { try { return JSON.parse(localStorage.getItem('crib.' + k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem('crib.' + k, JSON.stringify(v)); } catch {} };
const prefs = { voice: load('voice', true), sound: load('sound', true), volume: load('volume', .7),
  board: load('board', 'trio'), voices: [load('voiceYou', 'echo'), load('voiceCpu', 'coral')], avatars: [load('avatarYou', 'captain'), load('avatarCpu', 'cat')] };
const q = new URLSearchParams(location.search);   // ?board=trio&av=lady,coon : try a look without saving it
if (q.get('board')) prefs.board = q.get('board');
if (q.get('av')) prefs.avatars = q.get('av').split(',');
if (!BOARDS[prefs.board]) prefs.board = 'trio';
const VOICES = { echo: 'Echo', verse: 'Verse', coral: 'Coral', nova: 'Nova', joe: 'Joe', john: 'John', amy: 'Amy', kristin: 'Kristin' };
prefs.voices = prefs.voices.map((v, i) => VOICES[v] ? v : ['echo', 'coral'][i]);
prefs.avatars = prefs.avatars.map((a, i) => AVATARS[a] ? a : ['captain', 'cat'][i]);

let ctx = null, gain = null;
const buffers = new Map();
function unlockAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (navigator.audioSession) navigator.audioSession.type = 'playback'; // play even with the iPhone's silent switch on
    ctx = new AC();
    gain = ctx.createGain();
    gain.gain.value = prefs.volume;
    gain.connect(ctx.destination);
  }
  if (ctx.state !== 'running') ctx.resume();
}
document.addEventListener('pointerup', unlockAudio);
function buffer(url) {
  if (!buffers.has(url)) buffers.set(url, fetch(url)
    .then(r => { if (!r.ok) throw new Error(r.status + ' ' + url); return r.arrayBuffer(); })
    .then(b => ctx.decodeAudioData(b))
    .catch(e => { console.error(e); buffers.delete(url); return null; }));
  return buffers.get(url);
}
async function playUrl(url, holder) {
  const b = await buffer(url);
  if (!b || holder?.cancelled) return;
  await new Promise(done => {
    const s = ctx.createBufferSource();
    s.buffer = b; s.connect(gain);
    s.onended = done;
    if (holder) holder.source = s;
    s.start();
    setTimeout(done, b.duration * 1000 + 400); // don't hang the queue if the tab is suspended
  });
}
const variants = { deal: 1, select: 2, play: 4, flip: 1, peg: 3, go: 1, go2: 1, win: 1, lose: 1 };
function sfx(name, delay = 0) {
  setTimeout(() => {
    if (!prefs.sound || !ctx) return;
    playUrl(`sounds/${name}-${1 + Math.floor(Math.random() * variants[name])}.wav`);
  }, delay);
}
let talk = { cancelled: false, queue: [], busy: false };
function hush() {
  talk.cancelled = true;
  try { talk.source?.stop(); } catch {}
  talk = { cancelled: false, queue: [], busy: false };
}
async function say(who, keys, replace) {
  if (replace) hush();
  if (!prefs.voice || !ctx) return;
  const t = talk;
  t.queue.push(...keys.map(k => `voice/${prefs.voices[who]}/${k}.wav`));
  t.queue.forEach(buffer);
  if (t.busy) return;
  t.busy = true;
  while (t.queue.length && !t.cancelled) {
    await playUrl(t.queue.shift(), t);
    if (t.queue.length && !t.cancelled) await new Promise(r => setTimeout(r, 90));   // a breath between the calls
  }
  t.busy = false;
}

// ---------- layouts ----------
const LAYOUTS = {
  wide: {
    w: 1500, h: 940, tall: false,
    scores: { x: 1205, y: 58, w: 275, font: 27, pad: '10px 14px' },
    message: { x: 1207, y: 165, w: 273, font: 21, align: 'left' },
    breakdown: { x: 1207, y: 255, w: 273, h: 255, font: 15, title: 19 },
    log: { x: 1205, y: 520, w: 275, h: 400 },
    deck: { x: 367, y: 382, s: 1 }, starter: { x: 510, y: 390, s: 1 }, showStarter: { x: 510, y: 390, s: 1 },
    hand: [{ cx: 705, y: 750, step: 116, s: 1 }, { cx: 705, y: 30, step: 116, s: 1 }],
    played: [{ x: 640, y: 500, step: 48, s: 1 }, { x: 640, y: 240, step: 48, s: 1 }],
    show: { x: 648, y: 390, step: 120, s: 1 },
    crib: [{ x: 1055, y: 750, s: 1, lx: 1040, ly: 720 }, { x: 1055, y: 30, s: 1, lx: 1040, ly: 208 }],
    count: { x: 720, y: 425, font: 40 }, action: { x: 590, y: 683, w: 230, h: 44 },
  },
  tall: {
    w: 640, h: 1110, tall: true,
    scores: { x: 10, y: 4, w: 560, font: 23, pad: '9px 14px', row: true },
    message: { x: 10, y: 275, w: 620, font: 22, align: 'center' },
    breakdown: { x: 24, y: 642, w: 592, h: 184, font: 18, title: 21 },
    log: null,
    deck: { x: 12, y: 505, s: .7 }, starter: { x: 100, y: 497, s: .8 }, showStarter: { x: 26, y: 470, s: 1 },
    hand: [{ cx: 320, y: 930, step: 102, s: 1 }, { cx: 280, y: 330, step: 84, s: .7 }],
    played: [{ x: 234, y: 662, step: 52, s: .95 }, { x: 234, y: 448, step: 52, s: .95 }],
    show: { x: 154, y: 470, step: 117, s: 1 },
    crib: [{ x: 558, y: 828, s: .55, lx: 500, ly: 0 }, { x: 556, y: 330, s: .6, lx: 500, ly: 0 }],
    count: { x: 250, y: 610, font: 32 }, action: { x: 185, y: 838, w: 270, h: 60 },
  },
};
let lay = LAYOUTS.wide;
function place(el, o) { Object.assign(el.style, o); }
const px = n => n + 'px';
let board = null;
// Build the layout for this window and this board. Boards differ in shape, so the room above the
// cards (tall layout) or to the left of them (wide layout) is worked out per board.
function computeLayout(W, H) {
  const tall = W / H < .95, fit = board.fit[tall ? 'tall' : 'wide'];
  const rw = fit.rot ? board.h : board.w, rh = fit.rot ? board.w : board.h;
  const s = Math.min(fit.maxW / rw, fit.maxH / rh), bw = rw * s, bh = rh * s;
  const l = JSON.parse(JSON.stringify(tall ? LAYOUTS.tall : LAYOUTS.wide));
  if (tall) {
    const dy = 16 + Math.max(0, bh - 219);
    for (const k of ['message', 'breakdown', 'deck', 'starter', 'showStarter', 'show', 'count', 'action']) l[k].y += dy;
    l.hand.forEach(o => { o.y += dy; }); l.played.forEach(o => { o.y += dy; }); l.crib.forEach(o => { o.y += dy; });
    l.h += dy;
    l.scores = { x: 76, y: 12, w: 370, font: 23, pad: '9px 14px', row: true };
    l.avatars = [{ x: 10, y: 4, size: 60 }, { x: 452, y: 4, size: 60 }];
    l.boardPlace = { x: 10 + (620 - bw) / 2, y: 72, s, rot: fit.rot };
  } else {
    const dy = 124;
    for (const k of ['scores', 'message', 'breakdown', 'log']) l[k].y += dy;
    l.log.h -= dy;
    l.avatars = [{ x: 1205, y: 56, size: 112 }, { x: 1368, y: 56, size: 112 }];
    l.boardPlace = { x: 20 + (330 - bw) / 2, y: 20, s, rot: fit.rot };
  }
  return l;
}
function relayout() {
  const f = $('frame'), W = f.clientWidth, H = f.clientHeight;
  lay = computeLayout(W, H);
  const s = Math.min(W / lay.w, H / lay.h);
  place($('stage'), { width: px(lay.w), height: px(lay.h), transform: `translate(${(W - lay.w * s) / 2}px, ${(H - lay.h * s) / 2}px) scale(${s})` });
  const b = lay.boardPlace;
  $('board').style.transform = b.rot ? `translate(${b.x + board.h * b.s}px, ${b.y}px) scale(${b.s}) rotate(90deg)` : `translate(${b.x}px, ${b.y}px) scale(${b.s})`;
  document.querySelectorAll('#board text').forEach(t => t.setAttribute('transform', b.rot ? `rotate(-90 ${t.getAttribute('x')} ${t.getAttribute('y')})` : ''));
  const sc = lay.scores;
  place($('scores'), { left: px(sc.x), top: px(sc.y), width: px(sc.w), fontSize: px(sc.font), padding: sc.pad,
    display: sc.row ? 'flex' : 'block', justifyContent: 'space-between' });
  ['avCpu', 'avYou'].forEach((id, i) => { const a = lay.avatars[i]; place($(id), { left: px(a.x), top: px(a.y), width: px(a.size), height: px(a.size) }); });
  const m = lay.message;
  place($('message'), { left: px(m.x), top: px(m.y), width: px(m.w), fontSize: px(m.font), textAlign: m.align });
  const d = lay.breakdown;
  place($('breakdown'), { left: px(d.x), top: px(d.y), width: px(d.w), height: px(d.h), fontSize: px(d.font) });
  $('log').style.display = lay.log ? 'block' : 'none';
  if (lay.log) place($('log'), { left: px(lay.log.x), top: px(lay.log.y), width: px(lay.log.w), height: px(lay.log.h) });
  place($('count'), { left: px(lay.count.x), top: px(lay.count.y), fontSize: px(lay.count.font) });
  const a = lay.action;
  place($('action'), { left: px(a.x), top: px(a.y), width: px(a.w), height: px(a.h) });
  place($('deck'), { position: 'absolute', left: 0, top: 0, width: '110px', height: '160px', transformOrigin: '0 0', transform: `translate(${lay.deck.x}px, ${lay.deck.y}px) scale(${lay.deck.s})` });
  if (game) render();
}
addEventListener('resize', relayout);

// ---------- cards ----------
const txt = (s, x, y, size, fill, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="middle" dominant-baseline="central" ${extra}>${s}</text>`;
const backSvg = `<svg class="back" viewBox="0 0 110 160"><rect width="110" height="160" rx="9" fill="#fff"/><rect x="6" y="6" width="98" height="148" rx="6" fill="#841620"/>
  <rect x="6" y="6" width="98" height="148" rx="6" fill="url(#lattice)"/><circle cx="55" cy="80" r="30" fill="#640e18" stroke="#e0ba6e" stroke-width="2"/>${txt('♣︎', 55, 80, 38, '#e0ba6e')}</svg>`;
function faceSvg(c) {
  const ink = C.isRed(c) ? '#be1822' : '#19191e', suit = C.suitText(c) + '︎';
  const corner = txt(C.rankText(c), 16, 21, c.rank === 10 ? 21 : 25, ink, 'font-weight="bold" font-family="Georgia, serif"') + txt(suit, 16, 46, 23, ink);
  let body = '';
  if (c.rank > 10) {
    body = `<rect x="30" y="25" width="50" height="110" rx="5" fill="#f6e4ae" stroke="${ink}" stroke-width="1.5"/>` +
      txt({ 13: '♚', 12: '♛', 11: '♞' }[c.rank] + '︎', 55, 62, 44, ink) + txt(suit, 55, 110, 40, ink);
  } else if (c.rank === 1) body = txt(suit, 55, 80, 72, ink);
  else {
    const l = 39, m = 55, r = 71;
    const pips = {
      2: [[m,40],[m,120]], 3: [[m,38],[m,80],[m,122]], 4: [[l,40],[r,40],[l,120],[r,120]], 5: [[l,40],[r,40],[m,80],[l,120],[r,120]],
      6: [[l,40],[r,40],[l,80],[r,80],[l,120],[r,120]], 7: [[l,40],[r,40],[m,60],[l,80],[r,80],[l,120],[r,120]],
      8: [[l,40],[r,40],[m,60],[l,80],[r,80],[m,100],[l,120],[r,120]],
      9: [[l,34],[r,34],[l,65],[r,65],[m,80],[l,95],[r,95],[l,126],[r,126]],
      10: [[l,34],[r,34],[m,50],[l,65],[r,65],[l,95],[r,95],[m,110],[l,126],[r,126]],
    }[c.rank];
    body = pips.map(([x, y]) => txt(suit, x, y, 32, ink)).join('');
  }
  return `<svg class="face" viewBox="0 0 110 160"><rect x=".5" y=".5" width="109" height="159" rx="9" fill="#fdfbf4" stroke="#999"/>${corner}<g transform="rotate(180 55 80)">${corner}</g>${body}</svg>`;
}
document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute"><defs><pattern id="lattice" width="13" height="13" patternUnits="userSpaceOnUse">
  <path d="M0 0L13 13M13 0L0 13" stroke="#ffdc96" stroke-opacity=".25"/></pattern></defs></svg>`);
$('deck').innerHTML = [8, 6, 4, 2, 0].map(o => `<div class="card" style="transition:none;transform:translate(${o}px,${o}px)"><div class="in">${backSvg}</div></div>`).join('');

const views = new Map();
function clearCards() { views.clear(); $('cards').innerHTML = ''; }

// ---------- board ----------
function buildBoard() {
  board = Object.assign({ fit: BOARDS[prefs.board].fit }, BOARDS[prefs.board].make());
  $('board').innerHTML = board.svg;
}
const pegs = [0, 1].map(() => ({ lead: 0, value: [0, 0], shown: [0, 0], anim: [null, null] }));
function movePeg(p, k, to) {
  const g = pegs[p];
  g.value[k] = to;
  g.anim[k] = { from: g.shown[k], to, t0: performance.now() };
}
function updateBoard(score) {
  pegs.forEach((g, p) => {
    const front = g.value[g.lead];
    if (score[p] > front) { g.lead = 1 - g.lead; movePeg(p, g.lead, score[p]); }
    else if (score[p] < front) { g.lead = 0; movePeg(p, 0, 0); movePeg(p, 1, 0); }
  });
}
function drawPegs(now) {
  pegs.forEach((g, p) => {
    for (let k = 0; k < 2; k++) {
      const a = g.anim[k];
      if (a) {
        const t = Math.min(1, (now - a.t0) / 750);
        g.shown[k] = a.from + (a.to - a.from) * (.5 - Math.cos(Math.PI * t) / 2);
        if (t === 1) g.anim[k] = null;
      }
      const n = Math.min(121, Math.floor(g.shown[k])), f = g.shown[k] - n, A = board.pos[p][n], B = board.pos[p][Math.min(121, n + 1)];
      const sp = k !== g.lead && g.value[0] === 0 && g.value[1] === 0 ? board.spare : [0, 0];
      const el = $(`peg${p}${k}`);
      el.setAttribute('cx', A[0] + (B[0] - A[0]) * f + sp[0]);
      el.setAttribute('cy', A[1] + (B[1] - A[1]) * f + sp[1]);
    }
  });
  requestAnimationFrame(drawPegs);
}

// ---------- game loop ----------
let game = null, gen = 0, input = null, heard = 0;
const selected = new Set();
const auto = new URLSearchParams(location.search).has('auto');
class Cancelled extends Error {}

function logLine(s) {
  for (const id of ['log', 'sheetLog']) {
    const d = document.createElement('div');
    d.textContent = s;
    $(id).append(d);
    $(id).scrollTop = 1e9;
  }
}
function prompt_(text, button, enabled = true) {
  $('message').textContent = text;
  const a = $('action');
  a.style.visibility = button ? 'visible' : 'hidden';
  a.textContent = button ?? '';
  a.disabled = !enabled;
}
function wait(my) {
  return new Promise((ok, no) => { input = v => { input = null; my === gen ? ok(v) : no(new Cancelled()); }; });
}
const sleep = (ms, my) => new Promise((ok, no) => setTimeout(() => my === gen ? ok() : no(new Cancelled()), ms));
$('action').addEventListener('click', () => input?.(null));

// ---------- avatars ----------
const flash = [null, null], flashTimer = [0, 0], shownAv = ['', ''];
let lastScore = [0, 0];
function paintAvatars() {
  const g = game;
  [[YOU, 'avYou'], [CPU, 'avCpu']].forEach(([p, id]) => {
    let m = flash[p] ?? 'neutral';
    if (g?.phase === 'gameover') m = g.winner === p ? 'happy' : 'sad';
    else if (g && ['show', 'dealover'].includes(g.phase) && g.showLines.length === 0 && (g.showStep === 2 ? g.dealer : g.showOwner) === p) m = 'sad';
    const key = prefs.avatars[p] + ':' + m;
    if (shownAv[p] !== key) { shownAv[p] = key; $(id).innerHTML = AVATARS[prefs.avatars[p]].draw(m); }
  });
}
function reactToScore(g) {
  [YOU, CPU].forEach(p => {
    const gain = g.score[p] - lastScore[p];
    if (gain >= 4) {
      const hold = (q, m) => { flash[q] = m; clearTimeout(flashTimer[q]); flashTimer[q] = setTimeout(() => { flash[q] = null; paintAvatars(); }, 3500); };
      hold(p, 'happy');
      if (gain >= 8) hold(1 - p, 'sad');
    }
  });
  lastScore = [...g.score];
}

function render() {
  const g = game;
  reactToScore(g); paintAvatars();
  if (g.score[0] + g.score[1] > heard) {
    heard = g.score[0] + g.score[1];
    if (g.phase === 'gameover') sfx(g.winner === YOU ? 'win' : 'lose', 500); else sfx('peg', 350);
  }
  updateBoard(g.score);
  $('youScore').textContent = `You: ${g.score[YOU]}` + (g.dealer === YOU ? '  (D)' : '');
  $('cpuScore').textContent = `Computer: ${g.score[CPU]}` + (g.dealer === CPU ? '  (D)' : '');
  const showing = ['show', 'dealover'].includes(g.phase) || (g.phase === 'gameover' && g.showLines.length > 0);
  const pegging = ['pegging', 'sequenceover'].includes(g.phase);
  $('count').textContent = pegging ? `Count: ${g.count}` : '';
  $('deck').style.display = showing && lay.tall ? 'none' : 'block';

  const bd = $('breakdown');
  bd.style.display = showing ? 'block' : 'none';
  bd.textContent = '';
  if (showing) {
    const h = document.createElement('h3');
    h.style.fontSize = px(lay.breakdown.title);
    h.textContent = `${g.showStep === 2 ? 'Crib' : 'Hand'}: ${C.total(g.showLines)} points`;
    bd.append(h);
    for (const l of g.showLines) {
      const row = document.createElement('div');
      row.className = 'row';
      row.innerHTML = '<span></span><span></span>';
      row.children[0].textContent = l.text.replace(/([♣♦♥♠])/g, '$1︎');
      row.children[1].textContent = l.points;
      bd.append(row);
    }
  }

  const crib = lay.crib[g.dealer], label = $('cribLabel');
  label.textContent = !lay.tall && !(showing && g.showStep === 2) ? (g.dealer === YOU ? 'Your crib' : "Computer's crib") : '';
  place(label, { left: px(crib.lx), top: px(crib.ly), width: '140px' });

  const live = new Set();
  let z = 1;
  const put = (c, x, y, s, up, dim = false) => {
    live.add(c);
    let v = views.get(c);
    if (!v) {
      v = document.createElement('div');
      v.className = 'card';
      v.dataset.card = C.show(c);
      v.innerHTML = `<div class="in">${backSvg}${faceSvg(c)}</div>`;
      v.style.transform = `translate(${lay.deck.x}px, ${lay.deck.y}px) scale(${lay.deck.s})`;
      v.addEventListener('click', () => { if (game.hands[YOU].includes(c)) input?.(c); });
      $('cards').append(v);
      views.set(c, v);
      v.getBoundingClientRect();
    }
    v.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
    v.style.zIndex = z++;
    v.classList.toggle('up', up);
    v.classList.toggle('dim', dim);
    v.classList.toggle('mine', g.hands[YOU].includes(c) && !dim);
  };

  const counted = showing ? (g.showStep === 2 ? g.crib : g.kept[g.showOwner]) : null;
  if (counted !== g.crib) g.crib.forEach((c, i) => put(c, crib.x + i * 5 * crib.s, crib.y + i * 2 * crib.s, crib.s, false));
  for (const p of [0, 1]) {
    const L = lay.hand[p], after = g.phase === 'peggingdone' || showing;
    const hand = after ? g.kept[p] : g.hands[p];
    if (hand !== counted) {
      const start = L.cx - ((hand.length - 1) * L.step + 110 * L.s) / 2;
      hand.forEach((c, i) => {
        const lift = p === YOU && selected.has(c) ? -20 : 0;
        const blocked = p === YOU && g.phase === 'pegging' && g.turn === YOU && C.value(c) + g.count > 31;
        put(c, start + i * L.step, L.y + lift, L.s, p === YOU || after, blocked);
      });
    }
    if (pegging) {
      const P = lay.played[p];
      g.played[p].forEach((c, i) => put(c, P.x + i * P.step, P.y, P.s, true, !g.pile.includes(c)));
    }
  }
  counted?.forEach((c, i) => put(c, lay.show.x + i * lay.show.step, lay.show.y, lay.show.s, true));
  if (g.starter) { const S = showing ? lay.showStarter : lay.starter; put(g.starter, S.x, S.y, S.s, true); }
  for (const [c, v] of views) if (!live.has(c)) { v.remove(); views.delete(c); }
}

async function run(my) {
  const g = game;
  const press = async () => { if (auto) return sleep(60, my); while (await wait(my) !== null); };
  const showTitle = () => g.showStep === 2 ? (g.dealer === YOU ? 'Counting your crib.' : "Counting the computer's crib.")
    : (g.showOwner === YOU ? 'Counting your hand.' : "Counting the computer's hand.");
  for (;;) {
    if (my !== gen) return;
    render();
    switch (g.phase) {
      case 'discard': {
        selected.clear(); hush(); sfx('deal');
        if (auto) C.chooseDiscard(g.hands[YOU], g.dealer === YOU).forEach(c => selected.add(c));
        for (;;) {
          prompt_(`Pick two cards for ${g.dealer === CPU ? "the computer's" : 'your'} crib.`, 'Send to crib', selected.size === 2);
          render();
          if (auto) { await sleep(60, my); break; }
          const c = await wait(my);
          if (c) { if (!selected.delete(c) && selected.size < 2) selected.add(c); sfx('select'); }
          else if (selected.size === 2) break;
        }
        const mine = [...selected];
        selected.clear();
        const theirs = C.chooseDiscard(g.hands[CPU], g.dealer === CPU);
        g.discard(YOU, ...mine); g.discard(CPU, ...theirs);
        sfx('play');
        break;
      }
      case 'cut':
        prompt_('Cut for the starter card.', 'Cut the deck');
        await press();
        g.cut(); sfx('flip');
        break;
      case 'pegging':
        if (g.turn === CPU) {
          prompt_("Computer's turn...", null);
          await sleep(auto ? 40 : 1100, my);
          if (g.canPlay(CPU)) { g.play(C.choosePlay(g)); sfx('play'); }
          else {
            g.sayGo(); sfx('go'); sfx('go2', 230);
            prompt_('Computer says "Go."', null);
            await sleep(auto ? 40 : 1200, my);
          }
        } else if (g.canPlay(YOU)) {
          prompt_('Your turn. Pick a card to play.', null);
          let c;
          if (auto) { await sleep(60, my); c = C.choosePlay(g); }
          else do c = await wait(my); while (!c || !g.hands[YOU].includes(c) || C.value(c) + g.count > 31);
          g.play(c); sfx('play');
        } else {
          if (g.hands[YOU].length) {
            prompt_("You can't play without going over 31.", 'Say "Go"');
            await press();
          } else {   // nothing left in your hand: no decision to make, so no button to press
            prompt_("You're out of cards.", null);
            await sleep(auto ? 40 : 1000, my);
          }
          g.sayGo(); sfx('go'); sfx('go2', 230);
        }
        break;
      case 'sequenceover': {
        const last = g.hands[0].length + g.hands[1].length === 0;
        const youOut = g.hands[YOU].length === 0;   // nothing left to play: just move on after a beat
        prompt_(g.count === 31 ? 'Thirty-one for 2!' : `${g.turn === YOU ? 'You get' : 'Computer gets'} 1 for ${last ? 'last card' : 'the go'}.`, youOut ? null : 'Continue');
        if (youOut) await sleep(auto ? 40 : 1600, my); else await press();
        g.nextSequence();
        break;
      }
      case 'peggingdone':
        prompt_('Pegging is done. Time to count.', 'Count hands');
        await press();
        g.advance();
        break;
      case 'show':
        prompt_(showTitle(), 'Continue');
        await press();
        g.advance();
        break;
      case 'dealover':
        prompt_(showTitle(), 'Next deal');
        await press();
        g.advance();
        clearCards();
        break;
      case 'gameover':
        if (!g.recorded) {
          g.recorded = true;
          const k = g.winner === YOU ? 'w' : 'l';
          record[k]++; session[k]++;
          save('record', record); recordLabel();
        }
        prompt_(g.winner === YOU ? 'You win!' : 'Computer wins.', null);
        await sleep(1400, my);   // let the winning peg get home first
        showGameOver(g);
        return;
    }
  }
}

// ---------- end of game ----------
function showGameOver(g) {
  const won = g.winner === YOU, loser = g.score[won ? CPU : YOU];
  $('overTitle').textContent = won ? 'You won!' : 'Computer wins';
  $('overNote').textContent = loser <= 60 ? (won ? 'A double skunk!' : 'Double skunked...') : loser <= 90 ? (won ? 'A skunk!' : 'Skunked.')
    : `By ${121 - loser} ${121 - loser === 1 ? 'point' : 'points'}`;
  [[YOU, 'You'], [CPU, 'Cpu']].forEach(([p, id]) => {
    $('over' + id).innerHTML = AVATARS[prefs.avatars[p]].draw(g.winner === p ? 'happy' : 'sad');
    $('over' + id).parentElement.classList.toggle('winner', g.winner === p);
    $(`over${id}Score`).textContent = g.score[p];
  });
  $('sesW').textContent = session.w; $('sesL').textContent = session.l;
  $('allW').textContent = record.w; $('allL').textContent = record.l;
  document.querySelector('.over').classList.toggle('lost', !won);
  const colors = ['#ffd76a', '#ff6b5e', '#6fb0ff', '#7ee08a', '#ffffff'];
  $('confetti').innerHTML = won ? Array.from({ length: 90 }, (_, i) =>
    `<i style="left:${Math.random() * 100}%;background:${colors[i % colors.length]};animation-duration:${2.2 + Math.random() * 2}s;animation-delay:${Math.random() * 1.2}s"></i>`).join('') : '';
  $('menu').hidden = $('look').hidden = true;
  $('over').hidden = false;
}
$('againBtn').onclick = () => start();
$('quitBtn').onclick = () => {   // a web page can't close itself, so "quit" ends the session at the title screen
  gen++; input = null; game = null;
  hush(); clearCards(); selected.clear();
  session.w = session.l = 0;
  $('over').hidden = true; $('start').hidden = false;
};

function start() {
  $('over').hidden = true;
  gen++;
  input = null; heard = 0; lastScore = [0, 0]; flash[0] = flash[1] = null;
  hush(); clearCards(); selected.clear();
  $('log').textContent = ''; $('sheetLog').textContent = '';
  game = new C.Game({ log: logLine, call: say });
  logLine(game.dealer === YOU ? 'You deal first.' : 'Computer deals first.');
  run(gen).catch(e => { if (!(e instanceof Cancelled)) throw e; });
}

// ---------- menu ----------
function labels() {
  $('voiceBtn').textContent = 'Voice: ' + (prefs.voice ? 'on' : 'off');
  $('soundBtn').textContent = 'Sound effects: ' + (prefs.sound ? 'on' : 'off');
}
const record = Object.assign({ w: 0, l: 0 }, load('record', {}));
const session = { w: 0, l: 0 };   // since the page was opened, or since Quit
function recordLabel() { $('record').textContent = `Record: ${record.w} won, ${record.l} lost`; }
recordLabel();
let confirmNew = false, confirmReset = false;
function closeMenu() {
  $('menu').hidden = true; confirmNew = confirmReset = false;
  $('newGame').textContent = 'New game'; $('resetBtn').textContent = 'Reset record';
}
$('resetBtn').onclick = () => {
  if (!confirmReset) { confirmReset = true; $('resetBtn').textContent = 'Tap again to erase the record'; return; }
  record.w = record.l = session.w = session.l = 0; save('record', record); recordLabel();
  confirmReset = false; $('resetBtn').textContent = 'Reset record';
};
$('menuBtn').onclick = () => { $('menu').hidden = false; $('sheetLog').scrollTop = 1e9; };
$('closeMenu').onclick = closeMenu;
$('menu').onclick = e => { if (e.target === $('menu')) closeMenu(); };
$('newGame').onclick = () => {
  if (game && game.phase !== 'gameover' && !confirmNew) { confirmNew = true; $('newGame').textContent = 'Tap again to abandon this game'; return; }
  closeMenu(); start();
};
$('voiceBtn').onclick = () => { prefs.voice = !prefs.voice; save('voice', prefs.voice); if (!prefs.voice) hush(); labels(); };
$('soundBtn').onclick = () => { prefs.sound = !prefs.sound; save('sound', prefs.sound); labels(); unlockAudio(); sfx('select'); };
$('volume').value = prefs.volume;
$('volume').oninput = e => { prefs.volume = +e.target.value; save('volume', prefs.volume); if (gain) gain.gain.value = prefs.volume; };
labels();

function fillLook() {
  [['pickYou', 0, 'you'], ['pickCpu', 1, 'cpu']].forEach(([id, p, cls]) => {
    $(id).innerHTML = AVATAR_ORDER.map(a => `<button class="opt ${cls}${prefs.avatars[p] === a ? ' on' : ''}" data-id="${a}" aria-label="${AVATARS[a].name}">${AVATARS[a].draw('neutral')}</button>`).join('');
    $(id).querySelectorAll('.opt').forEach(b => b.onclick = () => {
      prefs.avatars[p] = b.dataset.id; save(p ? 'avatarCpu' : 'avatarYou', b.dataset.id); fillLook(); paintAvatars();
    });
  });
  $('pickVoice').innerHTML = [['You', 0, 'you'], ['Computer', 1, 'cpu']].map(([label, p]) => `<div class="vrow"><span>${label}</span>${Object.keys(VOICES).map(v =>
    `<button class="opt${prefs.voices[p] === v ? ' on' : ''}" data-p="${p}" data-v="${v}">${VOICES[v]}</button>`).join('')}</div>`).join('');
  $('pickVoice').querySelectorAll('button').forEach(b => b.onclick = () => {
    const p = +b.dataset.p; prefs.voices[p] = b.dataset.v; save(p ? 'voiceCpu' : 'voiceYou', b.dataset.v); fillLook();
    if (prefs.voice) { unlockAudio(); say(p, ['peg-fifteen'], true); }
  });
}
$('lookBtn').onclick = () => { closeMenu(); fillLook(); $('look').hidden = false; };
$('closeLook').onclick = () => { $('look').hidden = true; };
$('look').onclick = e => { if (e.target === $('look')) $('look').hidden = true; };

buildBoard();
paintAvatars();
relayout();
requestAnimationFrame(drawPegs);
$('startBtn').onclick = () => { unlockAudio(); $('start').hidden = true; start(); };
if (new URLSearchParams(location.search).has('go')) $('startBtn').click();   // test hook: skip the title screen
