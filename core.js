// Cribbage rules, scoring and AI. Port of the Windows version; keep the two in step.
const SUITS = ['♣', '♦', '♥', '♠'];
const card = (rank, suit) => ({ rank, suit, id: suit * 13 + rank });
export const DECK = SUITS.flatMap((_, s) => Array.from({ length: 13 }, (_, i) => card(i + 1, s)));
export const value = c => Math.min(c.rank, 10);
export const rankText = c => ({ 1: 'A', 11: 'J', 12: 'Q', 13: 'K' })[c.rank] ?? String(c.rank);
export const suitText = c => SUITS[c.suit];
export const isRed = c => c.suit === 1 || c.suit === 2;
export const show = c => rankText(c) + suitText(c);

const isRun = ranks => {
  const r = [...ranks].sort((a, b) => a - b);
  return r.every((x, i) => i === 0 || x === r[i - 1] + 1);
};
const line = (text, points) => ({ text, points });

export function scoreHand(hand, starter, isCrib) {
  const lines = [], all = [...hand, starter];
  const subset = mask => all.filter((_, i) => mask & 1 << i);
  for (let m = 1; m < 32; m++) {
    const cs = subset(m);
    if (cs.reduce((s, c) => s + value(c), 0) === 15) lines.push(line('Fifteen  ' + cs.map(show).join(' '), 2));
  }
  for (let i = 0; i < 5; i++)
    for (let j = i + 1; j < 5; j++)
      if (all[i].rank === all[j].rank) lines.push(line(`Pair  ${show(all[i])} ${show(all[j])}`, 2));
  for (let len = 5; len >= 3; len--) {
    let found = false;
    for (let m = 1; m < 32; m++) {
      const cs = subset(m);
      if (cs.length !== len || !isRun(cs.map(c => c.rank))) continue;
      cs.sort((a, b) => a.rank - b.rank);
      lines.push(line(`Run of ${len}  ${cs.map(show).join(' ')}`, len));
      found = true;
    }
    if (found) break;
  }
  if (hand.every(c => c.suit === hand[0].suit)) {
    if (starter.suit === hand[0].suit) lines.push(line('Flush of 5', 5));
    else if (!isCrib) lines.push(line('Flush of 4', 4));
  }
  for (const c of hand) if (c.rank === 11 && c.suit === starter.suit) lines.push(line(`His nobs  ${show(c)}`, 1));
  return lines;
}
export const total = lines => lines.reduce((s, l) => s + l.points, 0);

export function scorePegging(pile) {
  const lines = [], count = pile.reduce((s, c) => s + value(c), 0);
  if (count === 15) lines.push(line('Fifteen', 2));
  if (count === 31) lines.push(line('Thirty-one', 2));
  let same = 1;
  for (let i = pile.length - 2; i >= 0 && pile[i].rank === pile.at(-1).rank; i--) same++;
  if (same === 2) lines.push(line('Pair', 2));
  else if (same === 3) lines.push(line('Three of a kind', 6));
  else if (same === 4) lines.push(line('Four of a kind', 12));
  for (let len = pile.length; len >= 3; len--)
    if (isRun(pile.slice(pile.length - len).map(c => c.rank))) { lines.push(line(`Run of ${len}`, len)); break; }
  return lines;
}

export const callsForPegging = lines => lines.map(l => ({
  'Fifteen': 'peg-fifteen', 'Thirty-one': 'peg-thirtyone', 'Pair': 'peg-pair',
  'Three of a kind': 'peg-trips', 'Four of a kind': 'peg-quads',
})[l.text] ?? `peg-run${l.points}`);

export function callsForShow(lines) {
  if (!lines.length) return ['nineteen'];
  // Speak the way players do: three of a kind is one call (6), and a run that holds
  // a pair is a "double run" (run + pair), not a run plus separate pairs.
  const pairRanks = {};
  for (const l of lines) if (l.text.startsWith('Pair')) {
    const r = l.text.slice(6, 8).trim().replace(/[♣♦♥♠]/g, '');
    pairRanks[r] = (pairRanks[r] ?? 0) + 1;
  }
  const runs = lines.filter(l => l.text.startsWith('Run'));
  const runLen = runs.length ? runs[0].points : 0;
  const runCount = runs.length;
  const inRun = new Set();
  if (runCount > 1) for (const r of runs[0].text.slice(8).trim().split(/\s+/)) inRun.add(r.replace(/[♣♦♥♠]/g, ''));
  const runKey = runCount === 0 ? null : runCount === 1 ? `run${runLen}`
    : runCount === 2 ? `drun${runLen}` : runCount === 3 ? `trun${runLen}` : `ddrun${runLen}`;
  const absorbed = runCount > 1 ? { 2: 2, 3: 6, 4: 4 }[runCount] : 0;
  const calls = [];
  for (const l of lines) if (l.text.startsWith('Fifteen')) calls.push({ kind: 'fifteen', points: 2 });
  for (const [rank, n] of Object.entries(pairRanks)) {
    if (runCount > 1 && inRun.has(rank)) continue;
    calls.push(n === 1 ? { kind: 'pair', points: 2 } : n === 3 ? { kind: 'trips', points: 6 } : { kind: 'quads', points: 12 });
  }
  if (runKey) calls.push({ kind: runKey, points: runLen * runCount + absorbed });
  for (const l of lines) if (l.text.startsWith('Flush')) calls.push({ kind: `flush${l.points}`, points: l.points });
  for (const l of lines) if (l.text.startsWith('His nobs')) calls.push({ kind: 'nobs', points: 1 });
  let t = 0;
  // like a player: "fifteen two, and uh fifteen four, and uh a pair makes six". The last call of a count gets an "and a ...",
  // and a count of one call stands alone (each is recorded with the right tone: going on, or finishing)
  const out = calls.map((c, i) => `show-${calls.length === 1 ? 'one-' : i === calls.length - 1 ? 'and-' : i > 0 ? 'then-' : ''}${c.kind}-${t += c.points}`);
  if (t === 16) out.push('jim-dandy');
  return out;
}

export const YOU = 0, CPU = 1, TARGET = 121;
const name = p => p === YOU ? 'You' : 'Computer';
const must = ok => { if (!ok) throw new Error('Illegal move'); };

export class Game {
  constructor({ random = Math.random, log = () => {}, call = () => {} } = {}) {
    Object.assign(this, { random, log, call });
    this.score = [0, 0]; this.winner = -1; this.turn = 0; this.lastPlayer = 0;
    this.dealer = this.rand(2);
    this.deal();
  }
  rand(n) { return Math.floor(this.random() * n); }
  get count() { return this.pile.reduce((s, c) => s + value(c), 0); }
  get showOwner() { return this.showStep === 0 ? 1 - this.dealer : this.dealer; }

  award(p, points, reason) {
    if (points <= 0 || this.winner >= 0) return;
    this.score[p] = Math.min(TARGET, this.score[p] + points);
    this.log(`${name(p)}: ${reason} for ${points}`);
    if (this.score[p] >= TARGET) {
      this.winner = p; this.phase = 'gameover';
      this.log(p === YOU ? 'You win!' : 'Computer wins.');
    }
  }
  deal() {
    this.deck = [...DECK];
    for (let i = this.deck.length - 1; i > 0; i--) {
      const j = this.rand(i + 1);
      [this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]];
    }
    this.hands = [0, 1].map(() => this.deck.splice(0, 6).sort((a, b) => a.rank - b.rank || a.suit - b.suit));
    this.kept = [[], []]; this.played = [[], []]; this.crib = []; this.pile = [];
    this.saidGo = [false, false];
    this.starter = null; this.showStep = 0; this.showLines = [];
    this.phase = 'discard';
  }
  discard(p, a, b) {
    must(this.phase === 'discard' && this.hands[p].length === 6 && a !== b);
    must(this.hands[p].includes(a) && this.hands[p].includes(b));
    this.hands[p] = this.hands[p].filter(c => c !== a && c !== b);
    this.crib.push(a, b);
    this.kept[p] = [...this.hands[p]];
    if (this.crib.length === 4) this.phase = 'cut';
  }
  cut() {
    must(this.phase === 'cut');
    this.starter = this.deck[this.rand(this.deck.length)];
    this.phase = 'pegging';
    this.turn = 1 - this.dealer;
    this.log(`Starter card is ${show(this.starter)}`);
    if (this.starter.rank === 11) { this.call(this.dealer, ['heels'], false); this.award(this.dealer, 2, 'His heels'); }
  }
  canPlay(p) { return this.hands[p].some(c => value(c) + this.count <= 31); }
  play(c) {
    const p = this.turn;
    must(this.phase === 'pegging' && this.hands[p].includes(c) && value(c) + this.count <= 31);
    this.hands[p] = this.hands[p].filter(x => x !== c);
    this.played[p].push(c); this.pile.push(c);
    this.lastPlayer = p;
    this.log(`${name(p)} played ${show(c)}  (${this.count})`);
    const lines = scorePegging(this.pile);
    if (lines.length) {
      this.call(p, callsForPegging(lines), false);
      this.award(p, total(lines), lines.map(l => l.text).join(' + '));
    }
    if (this.phase === 'gameover') return;
    if (this.count === 31) { this.phase = 'sequenceover'; return; }
    if (this.hands[0].length + this.hands[1].length === 0) return this.endSequence();
    if (!this.saidGo[1 - p]) this.turn = 1 - p;
    else if (!this.canPlay(p)) this.endSequence();
  }
  endSequence() {
    const p = this.lastPlayer;
    this.turn = p; this.phase = 'sequenceover';
    const last = this.hands[0].length + this.hands[1].length === 0;
    this.call(p, [last ? 'last-card' : 'go-point'], false);
    this.award(p, 1, last ? 'Last card' : 'Go');
  }
  sayGo() {
    must(this.phase === 'pegging' && !this.canPlay(this.turn));
    this.log(this.turn === YOU ? 'You say "Go"' : 'Computer says "Go"');
    this.call(this.turn, ['go'], false);
    this.saidGo[this.turn] = true;
    if (this.canPlay(this.lastPlayer)) this.turn = this.lastPlayer;
    else this.endSequence();
  }
  nextSequence() {
    must(this.phase === 'sequenceover');
    this.pile = []; this.saidGo = [false, false];
    if (this.hands[0].length + this.hands[1].length === 0) { this.phase = 'peggingdone'; return; }
    this.phase = 'pegging';
    this.turn = this.hands[1 - this.lastPlayer].length ? 1 - this.lastPlayer : this.lastPlayer;
  }
  advance() {
    if (this.phase === 'peggingdone') { this.phase = 'show'; this.showStep = 0; this.scoreShow(); }
    else if (this.phase === 'show') { this.showStep++; this.scoreShow(); }
    else if (this.phase === 'dealover') { this.dealer = 1 - this.dealer; this.deal(); }
    else must(false);
  }
  scoreShow() {
    const crib = this.showStep === 2, p = this.showOwner;
    this.showLines = scoreHand(crib ? this.crib : this.kept[p], this.starter, crib);
    const what = crib ? 'Crib' : 'Hand', t = total(this.showLines);
    this.call(p, callsForShow(this.showLines), true);
    if (t === 0) this.log(`${name(p)}: ${what} scores nothing`);
    this.award(p, t, what);
    if (crib && this.phase !== 'gameover') this.phase = 'dealover';
  }
}

export function chooseDiscard(six, myCrib, random = Math.random) {
  const unseen = DECK.filter(c => !six.includes(c));
  let best = null, bestValue = -Infinity;
  for (let i = 0; i < 6; i++)
    for (let j = i + 1; j < 6; j++) {
      const keep = six.filter((_, k) => k !== i && k !== j);
      const hand = unseen.reduce((s, c) => s + total(scoreHand(keep, c, false)), 0) / unseen.length;
      let crib = 0;
      for (let n = 0; n < 500; n++) {
        const pick = [];
        while (pick.length < 3) { const c = unseen[Math.floor(random() * unseen.length)]; if (!pick.includes(c)) pick.push(c); }
        crib += total(scoreHand([six[i], six[j], pick[0], pick[1]], pick[2], true));
      }
      const v = hand + (myCrib ? 1 : -1) * crib / 500;
      if (v > bestValue) { bestValue = v; best = [six[i], six[j]]; }
    }
  return best;
}

export function choosePlay(g) {
  const me = g.turn, known = [...g.hands[me], ...g.played[0], ...g.played[1], g.starter];
  const unseen = DECK.filter(c => !known.includes(c)), opp = g.hands[1 - me].length;
  let best = null, bestValue = -Infinity;
  for (const c of g.hands[me]) {
    const count = g.count + value(c);
    if (count > 31) continue;
    const pile = [...g.pile, c];
    let v = total(scorePegging(pile));
    if (opp > 0 && count < 31) {
      let replies = 0;
      for (const u of unseen) if (value(u) + count <= 31) replies += total(scorePegging([...pile, u]));
      v -= replies / unseen.length * Math.min(opp, 3) * 0.9;
    }
    v += value(c) * 0.01;
    if (v > bestValue) { bestValue = v; best = c; }
  }
  return best;
}
