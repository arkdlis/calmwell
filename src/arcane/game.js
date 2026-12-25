/* Arcane: the page. Nights of four songs, the circle and its locks, ghost bars, the dealt hand, scoring (chips × mult × echo)
   with its log and the progression strip, questions and chains, the Moon as a second home, wishes as bonuses, unlocks, Arcs and their names,
   what happens on the water (rings, lanterns, a rain of light), teaching and the book; between songs the rewards (Minor Arcana, deck changes,
   enhancements) while a bed plays, and Midnight's twist on the fourth song.
   Rules in rules.js, the band in music.js, the water in water.js, the sharp layer in overlay.js.
   Times: the music's clock (audio time); "heard" is that minus the output latency, and everything seen follows it. */
(() => {
const $ = s => document.querySelector(s);
const R = Arcane.rules, M = Arcane.music, C = Arcane.water, O = Arcane.overlay;
const tr = Calmwell.i18n(Arcane.STRINGS);
const sayLine = Calmwell.line($('#line'), { html: true });
const say = (s, o) => sayLine(rich(s), o); say.clear = sayLine.clear; say.release = sayLine.release;
const save = Calmwell.load('arcane', { cards: null, rules: [], seen: [], best: 0, nights: 0, landings: 0, minors: [], untold: [], howSeen: 0 });
save.minors ||= []; save.untold ||= []; save.arcs ||= save.landings ? ['landing'] : [];
if (!save.cards) save.cards = ['lovers'].concat(save.open >= 2 ? ['star'] : [], save.open >= 4 ? ['chariot'] : []);   // players of the tutorial nights keep their cards
delete save.open; delete save.done;
if (save.seen.includes('bow') && !save.seen.includes('tension')) save.seen.push('tension');   // the bow's page is now Tension
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = x => x * x * (3 - 2 * x), TAU = Math.PI * 2;
const fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009');
const T0p = performance.now(), now = () => (performance.now() - T0p) / 1000;
const Hap = { on: true, lab: null, last: 0,
  ios: (() => { try { const i = document.createElement('input'); i.type = 'checkbox'; return !('vibrate' in navigator) && 'switch' in i; } catch (e) { return false; } })(),
  ok() { return matchMedia('(pointer:coarse)').matches && ('vibrate' in navigator || this.ios); },
  tap() { if (!this.lab) { const l = document.createElement('label'), i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); l.appendChild(i); l.style.display = 'none'; document.body.appendChild(l); this.lab = l; } this.lab.click(); },
  go(p, soft) { if (!this.on) return; const t = performance.now(); if (soft && t - this.last < 80) return; this.last = t; try {
    if ('vibrate' in navigator) { navigator.vibrate(p); return; }
    if (this.ios) { const a = [].concat(p); let at = 0; for (let k = 0; k < a.length; k += 2) { k ? setTimeout(() => this.tap(), at) : this.tap(); at += a[k] + (a[k + 1] || 0); } }
  } catch (e) {} }
};
const cv = $('#gl'), ov = $('#ov'), g2 = ov.getContext('2d'), probe = $('#probe'), hud = $('#hud'), intro = $('#intro'), handEl = $('#hand'), endEl = $('#end');
const minorEl = $('#minors'), rewardEl = $('#reward');
const wishEl = $('#wishes'), nameEl = $('#arcName'), scoreEl = $('#score'), logEl = $('#log'), stripEl = $('#strip');
Calmwell.menu($('#cog'), { app: 'arcane', hap: Hap, pixel: 'fine', onPixel: () => resize(), onToggle: v => v ? hold('menu') : release('menu') });
Calmwell.homeTitle($('#brand'));
const openBook = Calmwell.panel($('#bookB'), $('#book'), v => { if (v) { paintBook(); markSeen(); hold('book'); } else release('book'); });
if (!C.init(cv)) { $('#nogl').style.display = 'grid'; intro.remove(); cv.remove(); return; }

/* ---------- the night (four songs) and the song's state ---------- */
let night = null, N = null, playing = false, run = 0, waiting = false;   // waiting: a song's hand is dealt and the music waits for Ready
let slotEnh = [null, null, null, null], lastEff = null;
let slots, committed, ghost, phrase, chain, history, band, nextBand, lastTier, score, scoreShown, done, leftShown, wishes, hand, deck, discard, events;
let flights = [], pops = [], lanterns = [], ripples = [], drops = [], quarter = 0, famP = { home: 0, away: 0, pull: 0, colour: 0 }, nextAmb = 0, candN = 0, candPulse = 0, candFx = null, heldDisp = 0, finPending = null, finT = 0;
let flies = [], tally = null, scoreTo = 0, bump = 0, spent = 0, candFlies = [];   // points flying to the counter; an Arc being counted; the score counting up
let said = {}, idle = 0, placedPhrase = false, flare = 0, lit = 0, litShown = 0, stripDirty = true, uid = 0;
slots = [null, null, null, null]; committed = [null, null, null, null]; events = [];
const T = n => M.T0 + n * M.BAR;
const at = (t, fn) => events.push({ t, fn });

function reset() {
  slots = [null, null, null, null]; committed = [null, null, null, null]; ghost = [null, null, null, null];
  phrase = { eff: [], laid: [], tension: 0, chips: 0, bonus: {} }; chain = null; history = []; band = 0; nextBand = 0; lastTier = -1;
  slotEnh = [null, null, null, null]; lastEff = null;
  score = 0; scoreShown = 0; done = 0; leftShown = R.PHRASES;
  wishes = R.wishesFor(N.open, N.song, N.target);
  deck = shuffle(night.deck.filter(c => N.cards.includes(c.id)).map(c => ({ ...c }))); discard = []; hand = [];   // Midnight may leave the Lovers out
  for (let i = 0; i < N.hand; i++) draw(i);
  spent = 0; events = []; flights = []; pops = []; lanterns = []; drops = []; quarter = 0;
  candN = 0; candPulse = 0; candFx = null; heldDisp = 0; flies = []; tally = null; scoreTo = 0; bump = 0; finPending = null; finT = 0; idle = 0; placedPhrase = false; flare = 0; lit = 0; litShown = 0; stripDirty = true;
  logEl.innerHTML = ''; stripEl.innerHTML = '';
}

/* ---------- the deck and the hand: a played card is spent when its bar locks; when the gold slot locks, the phrase's spent cards are
   replaced from the deck, so hand and circle together always hold the hand's size ---------- */
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
function draw(i = 0) {   // i: its place in a deal, for the cards to come in one after another
  if (!deck.length) { deck = shuffle(discard); discard = []; }
  if (deck.length) { const c = deck.pop(); hand.push({ id: c.id, enh: c.enh, k: ++uid, fresh: true, deal: i }); }
}
const back = (id, enh) => { if (id && id !== 'sun') hand.push({ id, enh, k: ++uid, fresh: true }); };
const holds = id => !!night?.held.includes(id);   // a Minor Arcanum held this night

/* ---------- the circle: which bar each slot plays next, and whether it can still take a card ---------- */
const slotOf = n => (n + 3) & 3;                      // bar 0 is a gold bar holding the Sun, so the light starts at the top
function nextOcc(s) { const n0 = M.bars().length || 1; return n0 + ((s - slotOf(n0)) + 4) % 4; }
const lockAt = s => T(nextOcc(s)) - (N?.twist === 'early' ? 6 : 2) * M.SX;   // half a beat before its bar (Midnight: a beat earlier still)
const margin = () => .12 + (M.ac()?.outputLatency || 0);
const busy = s => { const c = committed[s]; return !!c && M.heard() < T(c.n + 1); };
const canPlace = s => s >= 0 && playing && !held() && (waiting || !busy(s) && lockAt(s) - M.heard() > margin());
const ahead = () => [0, 1, 2].filter(canPlace).sort((a, b) => nextOcc(a) - nextOcc(b));
const nextFree = () => ahead().find(s => !slots[s]) ?? -1;
/* where a tap goes: the Sun to an open, empty gold slot; the Moon (once it is a home) to the next free slot in the order
   they play, the gold slot included; anything else to the next free bar ahead of the light, or, with every bar ahead
   taken, onto the next one (the card there goes back to the hand) */
function tapSlot(id) {
  if (id === 'sun' && canPlace(3) && !slots[3]) return 3;
  if (id === 'moon' && N.moon) { const f = [0, 1, 2, 3].filter(canPlace).sort((a, b) => nextOcc(a) - nextOcc(b)).find(s => !slots[s]); if (f != null) return f; }
  const a = ahead(); return a.find(s => !slots[s]) ?? a[0] ?? -1;
}
/* the bars still to come, as they would sound now: laid cards, or ghosts (what the slot played last phrase;
   before any phrase, the chord before it) */
function upcoming(k) {
  const B = M.bars(), out = []; let prev = B[B.length - 1]?.card || 'sun';
  for (let n = B.length; out.length < k; n++) { const s = slotOf(n), c = slots[s], e = c || ghost[s] || prev; out.push({ n, card: e, ghost: !c }); prev = e; }
  return out;
}

/* the game's answer when a bar locks (music.js calls it half a beat before bar n) */
function commit(n) {
  const s = slotOf(n), voices = voiceList();
  if (n === 0) { committed[3] = { card: 'sun', eff: 'sun', n: 0 }; return { card: 'sun', h: 0, tension: 0, voices }; }
  if (finPending) { const k = finPending; finPending = null; at(T(n), () => songEnd(k)); return { card: 'sun', h: band, tension: 0, fin: true, voices }; }
  const prev = M.bars()[n - 1].card, card = slots[s], enh = card ? slotEnh[s] : null, gh = !card, eff = card || ghost[s] || prev;
  slots[s] = null; slotEnh[s] = null; committed[s] = { card, eff, n, ghost: gh, enh }; ghost[s] = eff; stripDirty = true;
  at(T(n), () => { famP[R.fam(eff)] = 1; const p = L.slots[s], y = p.y + L.mh / 2; if (card) { ripple(p.x, y, .8); ripple(p.x, y, .45, .22); } else ripple(p.x, y, .22); });   // the water answers the chord; a laid card rings it hard
  if (card && card !== 'sun') { discard.push({ id: card, enh }); spent++; }
  if (s === 3 && spent) { const k = spent; spent = 0; at(T(n) - 2 * M.SX, () => { for (let i = 0; i < k; i++) draw(i); paintHand(); }); }   // new cards as the gold slot locks
  if (s === 0) {
    if (phrase.eff.length === 4) lastEff = phrase.eff;
    band = nextBand; phrase = { eff: [], laid: [], tension: chain ? chain.tension : 0, chips: 0, bonus: {} };   // a question's tension carries on
    if (!placedPhrase && n > 4) { if (++idle >= 3) { idle = 0; at(T(n), () => sayOpening(true)); } } else idle = 0;
    placedPhrase = false;
    if (said.landed && !said.lock) { said.lock = 1; at(T(n), () => say(tr('say.lock'))); }
  }
  const out = { card: eff, h: gh ? 0 : band, tension: phrase.tension, end: null, voices, ghost: gh, enh };
  phrase.eff[s] = eff;
  if (card) {   // its points: its own, Gilded and the Wands
    const pts = R.cardPoints(card, enh, night.held, !!lastEff && !lastEff.includes(card)), c = pts.reduce((a, p) => a + p.v, 0);
    phrase.laid.push(card); phrase.chips += c;
    for (const p of pts) if (p.id) phrase.bonus[p.id] = (phrase.bonus[p.id] || 0) + p.v;
    const to = phrase.chips + (chain ? chain.chips : 0);
    at(T(n), () => fly(s, c, enh === 'gild' ? '#eda85c' : O.famCol(card), to));
  } else if (s < 3 && said.lock && !said.ghost && phrase.laid.length + (slots[3] ? 1 : 0) > 0) { said.ghost = 1; at(T(n), () => say(tr('say.ghost'))); }
  let up = false;
  if (card) {   // tension: a step forward, a reset, and an enhancement's own candle (on the gold slot too)
    if (s < 3) {
      const st = R.step(s === 0 && chain ? 'sun' : prev, eff);   // the answer to a question starts again from home
      if (st.k === 'up' && phrase.tension < R.CANDLES) { phrase.tension++; up = true; }
      else if (st.k === 'reset') {
        const had = phrase.tension; phrase.tension = holds('swords4') ? had >> 1 : 0;   // the Four of Swords keeps half lit
        const key = st.why === 'early' ? 'early' : prev === 'chariot' ? 'backChariot' : 'back';
        if (had > 0 && !said[key]) { said[key] = 1; at(T(n), () => say(tr('say.' + key))); }
      }
    }
    if (R.enhTension(enh) && phrase.tension < R.CANDLES) { phrase.tension++; up = true; }
  }
  if (s < 3) {
    out.tension = phrase.tension;
    const v = phrase.tension;
    at(T(n), () => { setCand(v); if (up) candPulse = 1; });
    return out;
  }
  out.tension = phrase.tension;
  if (up) { const v = phrase.tension; at(T(n), () => { setCand(v); candPulse = 1; }); }
  // the gold slot decides the phrase: an Arc on a home, a question on the Lovers, or unresolved
  done++;
  const echo = N.echo ? R.echoOf(history, phrase.eff) : 1;   // a chain is as fresh as its stalest phrase
  history.push(phrase.eff.join()); if (history.length > 4) history.shift();
  let kind = R.goldOf(phrase.eff, !!card, N), tooLong = false;
  const chainMax = R.CHAIN_MAX + (holds('swords8') ? 1 : 0);
  if (kind === 'question' && (chain ? chain.q : 0) + 1 >= chainMax) { kind = null; tooLong = true; }
  if (kind === 'question') {
    const c = chain || (chain = { q: 0, laid: [], chips: 0, echo: 1, golds: [], bonus: {} });
    c.q++; c.laid.push(...phrase.laid); c.chips += phrase.chips; c.echo = Math.min(c.echo, echo); c.tension = phrase.tension; c.golds.push(n);
    for (const k in phrase.bonus) c.bonus[k] = (c.bonus[k] || 0) + phrase.bonus[k];
    out.q = true; out.end = 'drop';                                   // the band holds its breath
    const q = c.q, ch = c.chips, v = c.tension; at(T(n), () => ask(q, ch, v));
  } else if (kind) {
    const c = chain; chain = null;
    let e = c ? Math.min(c.echo, echo) : echo, freed = false;
    if (e < 1 && holds('swordsP') && !N.freed) { e = 1; freed = N.freed = true; }   // the Page of Swords: the song's first echo is no echo
    const bonus0 = { ...(c ? c.bonus : {}) }; for (const k in phrase.bonus) bonus0[k] = (bonus0[k] || 0) + phrase.bonus[k];
    const A = R.score({ laid: (c ? c.laid : []).concat(phrase.laid), eff: phrase.eff, tension: phrase.tension, echo: e, q: c ? c.q : 0,
      chips: phrase.chips + (c ? c.chips : 0), minors: night.held, x: N.twist === 'moon2' && phrase.eff[3] === 'moon' ? 2 : 1 });
    A.golds = c ? c.golds : []; A.bonus = bonus0; A.freed = freed;
    out.arc = A.tier; out.dark = A.dark; out.end = A.tier > lastTier ? (lastTier < 0 && A.tier === 0 ? 'fill' : 'build') : A.tier < lastTier ? 'drop' : 'fill';
    nextBand = A.tier >= 2 ? 2 : A.tier; lastTier = A.tier;
    const got = wishes.filter(w => !w.got && R.grants(w, A));   // an Arc grants every wish it matches, once each
    for (const w of got) w.got = true;
    const bonus = got.reduce((a, w) => a + w.bonus, 0);
    score += A.total + bonus; out.score = A.total + bonus;
    at(T(n), () => land(A, got, bonus));
  } else {
    const c = chain; chain = null;
    const lost = phrase.chips + (c ? c.chips : 0), why = tooLong ? 'long' : card ? (R.HOMES.includes(card) ? 'held' : 'open') : 'empty';
    out.lost = true;
    at(T(n), () => noArc(lost, why, c ? c.golds : []));
  }
  if (score >= N.target) finPending = 'win'; else if (done >= R.PHRASES) finPending = 'tide';
  const d = done, keep = !!kind; at(T(n), () => { if (!keep) { setCand(0); heldDisp = 0; } leftShown = R.PHRASES - d; paintScore(); });   // an Arc's candles go out as it is counted
  return out;
}
const VOICES = ['crackle', 'shimmer', 'bell', 'glass', 'wood', 'hum'];
const voiceList = () => VOICES.slice(0, Math.floor(VOICES.length * Math.min(1, score / N.target)));

/* ---------- an Arc lands: its bow is drawn across the sky in the water, it is named and scored, rings run out over the water;
   granted wishes set lanterns adrift; a Great Arc rains light ---------- */
function land(A, got, bonus) {
  const side = Math.random() < .5 ? -1 : 1, x0 = L.cand.x, y0 = L.cand.y - L.cand.h * 1.6;
  const x1 = L.ring.x + side * L.ring.rx * (.2 + .3 * Math.random()), y1 = L.wide ? L.bar + (L.top - L.bar) * (.55 - .12 * Math.min(A.tier, 3)) : L.top - 14 - 10 * Math.min(A.tier, 3);   // over the ledger on a phone it would hide it
  const f = { x0, y0, cx: x0 + side * L.ring.rx * (1.05 + .12 * A.tier), cy: y1 + (y0 - y1) * .3, x1, y1, t0: now(), dur: 1.2 + .12 * A.tier, tier: A.tier, dark: A.dark };
  flights.push(f); if (flights.length > C.NA) flights.shift();
  ripple(L.ring.x, L.ring.y, 1 + .25 * Math.min(A.tier, 4)); ripple(L.ring.x, L.ring.y, .6, .35);
  if (A.tier >= 2) {   // a Great Arc rains light from its bow into the water
    const k = 6 + 3 * Math.min(A.tier - 2, 2);
    for (let i = 0; i < k; i++) { const [x, y] = O.qpt(f, (i + .5) / k); drops.push({ x: x + (Math.random() - .5) * 20, y: y + 10 + Math.random() * 30, t: f.t0 + f.dur + .3 + i * .14 + Math.random() * .1 }); }
    setTimeout(() => M.ac() && M.miracle('stars', M.bars()[M.bars().length - 1]?.card || 'sun', M.ac().currentTime + .05), (f.dur + .3) * 1000);
  }
  for (const g of A.golds) if (M.bars()[g]) M.bars()[g].answered = true;   // the chain's bracket closes
  flare = Math.max(flare, .35 + .18 * A.tier);
  showName(A);
  tally = { A, got, bonus, steps: tallyOf(A), t0: now() + .45, at: -1 };   // counted once the gold card's points have flown in
  tally.dt = clamp(1.1 / tally.steps.length, .1, .22);   // all of it within the bar the Arc lands on
  heldDisp = 0;
  // unlocks, kept for every later night
  if (A.figs.includes('landing')) save.landings++;
  for (const id of A.figs) if (!save.arcs.includes(id)) { save.arcs.push(id); paintBookB(); }   // the book's catalog of Arcs
  if (holds('pent9') && hand.length + slots.filter(c => c && c !== 'sun').length < N.hand + 2) { draw(); paintHand(); }   // the Nine of Pentacles
  checkUnlocks('arc', A);
  Calmwell.save('arcane', save);
  if (A.q && !said.answer) { said.answer = 1; say(tr('say.answer', { n: A.q * R.Q_MULT })); }
  else if (A.dark && !said.dark) { said.dark = 1; say(tr('say.dark')); }
  if (!said.landed) { said.landed = 1; if (N.teach) say(tr('say.land')); }
  else if (N.teach && !said.wish && wishes.length) { said.wish = 1; say(tr('say.wish')); }
}
const arcLabel = A => (A.fig ? tr('fig.' + A.fig.id) : tr('tier.' + A.tier)) + (A.q ? ' · ' + tr.n('log.chain', A.q + 1) : '');
/* the count of an Arc, step by step: its own power, each candle's +1, the questions, the Minor Arcana; then repetition and Midnight
   multiply, and the total. Each step: label, m (power so far), e / x (the multipliers shown so far), mul (this step's) */
function tallyOf(A) {
  const S = []; let m = A.fmult, e = 1, x = 1;
  S.push({ label: (A.fig ? tr('fig.' + A.fig.id) : tr('fig.none')) + ' ' + A.fmult, m, e, x });
  for (let i = 0; i < A.tension; i++) S.push({ label: tr('tension', { n: i + 1 }), m: ++m, e, x, candle: true });
  for (let i = 0; i < A.q; i++) { m += R.Q_MULT; S.push({ label: tr.n('log.q', i + 1, { m: (i + 1) * R.Q_MULT }), m, e, x }); }
  for (const p of A.plus) { m += p.v; S.push({ label: tr('minor.' + p.id) + ' +' + p.v, m, e, x, minor: true }); }
  if (A.freed) S.push({ label: tr('log.freed', { m: tr('minor.swordsP') }), m, e, x, minor: true });
  if (A.echo < 1) { e = A.echo; S.push({ label: tr('log.echo'), m, e, x, mul: e }); }
  if (A.x !== 1) { x = A.x; S.push({ label: tr('midnight'), m, e, x, mul: x }); }
  S.push({ label: '', m, e, x, total: A.total });
  return S;
}
/* one step of the count: its sound; a candle's flame flies into the power */
function tallyStep(T, i) {
  const st = T.steps[i]; T.at = i; T.bump = 1;
  if (st.total) { M.count(0, 'total'); flare = Math.max(flare, .3); return; }
  if (st.mul) M.count(st.mul, 'x'); else M.count(i, 'm');
  if (st.candle && candN > 0) { candFlies.push({ t: now(), from: candN - 1, n: candN, kind: 'fly', to: counterAt() }); candN--; }
}
/* the total arrives at the score: wishes are granted, lanterns set adrift */
function tallyDone(T) {
  const { A, got, bonus } = T;
  scoreTo += A.total + bonus; bump = 1;
  log([[fmt(A.total) + ' · ' + arcLabel(A) + ' · ' + fmt(A.chips) + ' × ' + A.mult + (A.echo < 1 ? ' × ' + A.echo : '') + (A.x !== 1 ? ' × ' + A.x : ''), 'sum']]);
  for (const w of got) log([[tr('log.wish', { w: plain(wishName(w)), n: w.bonus }), 'wl']]);
  let set = got.length;                                                            // a lantern for each wish, and each quarter of the way to the target
  while (quarter < 4 && scoreTo >= N.target * (quarter + 1) / 4) { quarter++; set++; }
  for (let i = 0; i < set; i++) setTimeout(spawnLantern, 200 + i * 450);
  if (got.length) {
    const t = now(); for (const w of got) w.gotAt = t;
    paintWishes();
    M.wake(M.bars()[M.bars().length - 1]?.card || 'sun', M.ac().currentTime + .1); Hap.go([10, 50, 14]);
  } else Hap.go(8);
  if (set) M.miracle('lanterns', M.bars()[M.bars().length - 1]?.card || 'sun', M.ac().currentTime + .3);
  if (A.echo < 1 && !said.echo) { said.echo = 1; say(tr('say.echo')); }
}
/* a laid card's points fly from its slot into the counter in the middle of the circle */
function fly(s, v, col, to) {
  const p = L.slots[s]; flies.push({ x0: p.x, y0: p.y - L.mh / 2 - 6, t0: now(), v, col, to, k: s });
}
const counterAt = () => ({ x: L.ring.x, y: L.ring.y - L.ring.ry * .3 });
/* the candles: put out with a wisp of smoke when tension resets (not when their flames have just lifted into an Arc) */
function setCand(v) {
  if (v < candN) candFx = { t: now(), from: v, n: candN, kind: 'smoke' };
  candN = v;
}
/* a question: no Arc yet; the points and the candles wait for the answer */
function ask(q, chips, tension) {
  log([[tr.n('log.ask', chips, { q })]]); pop(3, '?', O.famCol('lovers'), true);
  setCand(tension); heldDisp = chips;
  if (!said.ask) { said.ask = 1; say(tr('say.ask')); }
}
function noArc(lost, why, golds) {
  for (const g of golds) if (M.bars()[g]) M.bars()[g].broken = true;
  if (lost) { log([[tr.n('log.lost', lost), 'bad']]); const c = counterAt(); pops.push({ x: c.x, y: c.y, txt: '–' + lost, col: '#9a8f7a', big: true, t0: now() }); }
  if (why === 'long') { if (!said.long) { said.long = 1; say(tr('say.long', { n: R.CHAIN_MAX })); } }
  else if (golds.length && !said.broke) { said.broke = 1; say(tr('say.broke')); }
  else if (why === 'empty' && lost && !said.nogold) { said.nogold = 1; say(tr('say.nogold')); }
  else if (why === 'open' && !said.open) { said.open = 1; say(tr(N.questions ? 'say.openQ' : 'say.open')); }
}
/* unlocks, kept for every later night; cards join the deck and rules open from the next song */
const opened = id => save.cards.includes(id) || save.rules.includes(id);
function checkUnlocks(ev, A) { for (const u of R.UNLOCKS) if (!opened(u.id) && u.when(save, ev, A, N.open)) unlock(u); }
const nameOf = id => R.CARDS[id] ? tr('card.' + id) : tr('rule.' + id);
const nameRef = id => R.CARDS[id] ? `[[${id}]]` : tr('rule.' + id);   // a card's name as markup, drawn with its numeral (rich)
function unlock(u) {
  (u.card ? save.cards : save.rules).push(u.id); night.news.push(u.id); save.untold.push(u.id);   // told again as it joins (startSong)
  discover(u.id); say(tr(tr.has('say.unlock.' + u.id) ? 'say.unlock.' + u.id : u.card ? 'say.unlock' : 'say.unlockRule', { c: nameRef(u.id) }));
}

/* ---------- names in copy: [[id|text]] a card, [[@fig|text]] a named Arc, [[~fam|text]] a family's word (see i18n.js).
   rich() draws them in colour with their numerals; plain() leaves the bare words, for text-only places ---------- */
const NAMES = /\[\[([@~]?)(\w+)(?:\|(.*?))?\]\]/g;
function rich(s) {
  return String(s).replace(NAMES, (m, k, id, t) => {
    if (k === '~') return `<span class="nmc f-${id}">${t ?? id}</span>`;
    if (k === '@') return `<span class="nma">${t ?? tr('fig.' + id)}<i> (${R.FIGURES.find(f => f.id === id).num})</i></span>`;
    return `<span class="nmc f-${R.fam(id)}">${t ?? tr('card.' + id)}<i> (${R.CARDS[id].num})</i></span>`;
  });
}
function plain(s) { return String(s).replace(NAMES, (m, k, id, t) => (t ?? (k === '@' ? tr('fig.' + id) : k === '~' ? id : tr('card.' + id))).replace(/<[^>]+>/g, '')); }
function showName(A) {
  const tier = tr('tier.' + A.tier);
  nameEl.querySelector('b').textContent = A.fig ? tr('fig.' + A.fig.id) : tier;
  nameEl.querySelector('span').textContent = (A.fig ? A.fig.num + ' · ' + tier : A.laid.map(c => R.CARDS[c].num).join('–')) + ' · ' + tr('tension', { n: A.tension })
    + (A.q ? ' · ' + tr.n('log.chain', A.q + 1) : '');
  nameEl.className = ''; void nameEl.offsetWidth; nameEl.className = 'on t' + A.tier;
  clearTimeout(showName.h); showName.h = setTimeout(() => { nameEl.className = ''; }, Math.max(2600, M.BAR * 1000));
}

/* ---------- points: they pop up over the circle, and the log keeps the last few lines with their reasons ---------- */
function pop(s, txt, col, big) {   // over a slot; beside the gold one, whose top is the Arc's name's
  const p = L.slots[s]; pops.push(s === 3 ? { x: p.x + L.mw / 2 + 24, y: p.y, txt, col, big, t0: now() } : { x: p.x, y: p.y - L.mh / 2 - 8, txt, col, big, t0: now() });
}
function log(lines) {
  for (const [t, c] of lines) { const li = document.createElement('li'); li.textContent = t; if (c) li.className = c; logEl.append(li); }
  while (logEl.children.length > (+logEl.dataset.n || 7)) logEl.firstChild.remove();
}
function paintScore() {
  if (!N) return;
  scoreEl.querySelector('b').textContent = fmt(scoreShown);
  scoreEl.querySelector('.t').textContent = '/ ' + fmt(N.target);
  scoreEl.querySelector('.bar i').style.width = Math.min(100, scoreShown / N.target * 100) + '%';
  scoreEl.querySelector('.left').innerHTML = [...Array(R.PHRASES)].map((_, i) => `<i class="${i < leftShown ? 'on' : ''}"></i>`).join('');
  scoreEl.querySelector('.left').title = tr.n('left', leftShown);
  scoreEl.classList.toggle('won', scoreShown >= N.target);
}

/* ---------- the progression strip: the last two phrases and this one, four cells each, in step with the circle.
   A cell is a bar in its card's colour: the one playing raised and lit, those still to come outlined, ghosts dashed;
   a phrase that landed is underlined in gold with its score, an open question in dashed red ---------- */
let stripAt = -1;
const stripCell = (card, cls) => `<i class="f-${R.fam(card)} ${cls}"><b>${names ? R.CARDS[card].chord : R.CARDS[card].num}</b></i>`;
function paintStrip(cur) {
  const B = M.bars(), next = upcoming(4), start = cur - slotOf(cur) - 8, out = [];
  for (let p = 0; p < 3; p++) {
    const a = start + p * 4, end = a + 3, E = end <= cur ? B[end] : null, cells = [];
    for (let n = a; n <= end; n++) {
      const b = n < 1 ? null : B[n] || next.find(x => x.n === n);
      if (!b) { cells.push('<i class="none"></i>'); continue; }
      const cls = [n === cur ? 'cur' : n > cur ? 'next' : '', b.ghost ? 'g' : '', n === end ? 'gold' : '', n === end && n <= cur && (b.lost || b.broken) ? 'lost' : ''];
      cells.push(stripCell(b.card, cls.join(' ')));
    }
    const ph = ['ph', 'p' + p, E && (E.score != null || E.answered) ? 'arc' : E?.q && !E.broken ? 'q' : ''];
    const sc = E ? E.score != null ? `<em>${fmt(E.score)}</em>` : E.q ? '<em>?</em>' : '' : '';
    out.push(`<span class="${ph.join(' ')}">${cells.join('')}${sc}</span>`);
  }
  stripEl.innerHTML = out.join('');
}

/* ---------- the water: rings, lanterns, the rain of light ---------- */
function ripple(x, y, a, delay = 0) { ripples.push({ x, y, a, t: now() + delay }); if (ripples.length > 48) ripples.shift(); }
/* a lantern is set on the water between two slots and drifts out, slowing, and stays for the song */
function spawnLantern() {
  if (!N || !playing || lanterns.length >= 12) return;
  const a = (Math.floor(Math.random() * 4) + .5) * Math.PI / 2 + (Math.random() - .5) * .7, c = Math.cos(a), s = Math.sin(a);
  const x = L.ring.x + c * L.ring.rx * .98, y = L.ring.y + s * L.ring.ry * .98;
  lanterns.push({ x, y, vx: c * (10 + 8 * Math.random()), vy: s * (6 + 5 * Math.random()), seed: Math.random(), up: 0, born: now() });
  ripple(x, y, .45);
}
function stepWater(t, dt) {
  for (const l of lanterns) {
    const k = Math.exp(-dt * .35); l.vx *= k; l.vy *= k;
    l.vx += Math.sin(t * .3 + l.seed * 20) * dt * .8; l.vy += Math.cos(t * .23 + l.seed * 13) * dt * .5;   // a slow current
    l.x += l.vx * dt; l.y += l.vy * dt;
    const x0 = 18, x1 = L.W - 18, y0 = L.top - 10, y1 = L.stripTop - 16;
    if (l.x < x0 || l.x > x1) { l.vx = -l.vx * .5; l.x = clamp(l.x, x0, x1); }
    if (l.y < y0 || l.y > y1) { l.vy = -l.vy * .5; l.y = clamp(l.y, y0, y1); }
  }
  lanterns = lanterns.filter(l => !l.up || t - l.up < 5);
  if (t > nextAmb) {   // now and then a drop or a rising fish somewhere on the water
    nextAmb = t + 1.6 + Math.random() * 3.4;
    ripple(L.W * (.05 + .9 * Math.random()), L.top - 20 + (L.stripTop - L.top) * Math.random(), .14 + .1 * Math.random());
  }
  for (const d of drops) if (!d.hit && t >= d.t) { d.hit = 1; ripple(d.x, d.y, .32); }
  drops = drops.filter(d => t - d.t < 1);
  for (const k in famP) famP[k] = Math.max(0, famP[k] - dt * .45);
}

/* ---------- teaching ---------- */
function sayOpening(again) {
  if (N.teach && !said.placed) return say(tr('say.lovers'), { keep: true });
  if (N.teach && said.sunAsk && !said.sunDone) return say(tr('say.sun'), { keep: true });
  if (N.teach && waiting) return say(tr('say.readyNow'), { keep: true });
  if (again) say(tr(said.lock ? 'say.idle' : 'say.lock'));
}
function discover(id) {
  const d = $('#disc');
  d.innerHTML = cardHTML(id); d.hidden = false; d.classList.remove('out'); void d.offsetWidth; d.classList.add('in');
  setTimeout(() => { d.classList.add('out'); setTimeout(() => { d.hidden = true; d.classList.remove('in', 'out'); }, 900); }, 5200);
}

/* ---------- wishes: a row of tokens under the top bar; hover or tap one for its name and bonus ---------- */
function wishName(w) {
  if (w.k === 'fig') return `[[@${w.f}]]`;
  if (w.k === 'tier') return tr('wish.t' + w.t);
  if (w.k === 'has') return tr('wish.has', { c: `[[${w.c}]]` });
  if (w.k === 'chain') return tr('wish.chain');
  return tr('wish.diff', { n: w.n });
}
function wishPic(w) {
  const card = id => `<i class="f-${R.fam(id)}">${O.svg(id)}</i>`;
  if (w.k === 'fig') return R.FIGURES.find(f => f.id === w.f).seq.map(card).join('<em>›</em>');
  if (w.k === 'has') return card(w.c);
  if (w.k === 'diff') return `<u class="n">${w.n}≠</u>`;
  if (w.k === 'chain') return `${card('lovers')}<u class="n">?</u><em>›</em>${card('sun')}`;
  return `<svg class="tier" viewBox="0 0 28 18" aria-hidden="true"><path d="M3 15Q14 ${3 - 2 * w.t} 25 15"/></svg><u>${'•'.repeat(w.t + 1)}</u>`;
}
function paintWishes() {
  wishEl.innerHTML = ''; if (!N) return placeMinors();
  wishes.forEach(w => {
    const b = document.createElement('button'); b.className = 'wish' + (w.got ? ' done' : '') + (w.gotAt && now() - w.gotAt < 2 ? ' got' : '');
    b.setAttribute('aria-label', plain(wishName(w)) + ', +' + w.bonus);
    b.innerHTML = `<span class="pic">${wishPic(w)}</span><span class="nm">${rich(wishName(w))}</span><span class="bonus">+${w.bonus}</span><span class="tip">${rich(wishName(w))} · +${w.bonus}</span>`;
    b.onclick = () => { const was = b.classList.contains('open'); wishEl.querySelectorAll('.open').forEach(x => x.classList.remove('open')); if (!was) { b.classList.add('open'); clearTimeout(b.h); b.h = setTimeout(() => b.classList.remove('open'), 2800); } };
    wishEl.append(b);
  });
  placeMinors();
}

/* ---------- the hand ---------- */
let names = false;
const ENH_MARK = { sev: '7', sus: 'sus' };
const cardHTML = (id, enh) => { const c = R.CARDS[id] || { num: '' };
  return `${c.chips ? `<span class="pt">${c.chips + (enh === 'gild' ? R.GILD : 0)}</span>` : ''}<span class="num">${c.num}${ENH_MARK[enh] ? `<sup>${ENH_MARK[enh]}</sup>` : ''}</span>${O.svg(id)}<span class="nm">${nameOf(id)}</span>${names && c.chord ? `<span class="ch">${c.chord}</span>` : ''}`; };
function paintHand() {
  handEl.innerHTML = '';
  if (!N) return;
  hand.sort((a, b) => R.ORDER.indexOf(a.id) - R.ORDER.indexOf(b.id));
  for (const h of [...hand, { id: 'sun', k: 'sun' }]) {
    const b = document.createElement('button'); b.className = 'card f-' + R.fam(h.id) + (h.id === 'sun' ? ' sun' : '') + (h.fresh ? ' fresh' : '') + (h.enh ? ' e-' + h.enh : ''); b.dataset.k = h.k; b.dataset.id = h.id;
    b.innerHTML = cardHTML(h.id, h.enh); b.setAttribute('aria-label', tr('card.' + h.id) + (h.enh ? ', ' + tr('enh.' + h.enh) : '')); if (h.fresh && h.deal) b.style.animationDelay = h.deal * .09 + 's'; handEl.append(b); h.fresh = false; h.deal = 0;
  }
}
function shake(el) { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
function place(s, k, id) {
  if (!canPlace(s)) return false;
  let enh = null;
  if (k !== 'sun') { const i = hand.findIndex(h => String(h.k) === String(k)); if (i < 0) return false; enh = hand[i].enh; hand.splice(i, 1); }
  if (slots[s]) back(slots[s], slotEnh[s]);
  slots[s] = id; slotEnh[s] = enh; placedPhrase = true; stripDirty = true; M.tick1(id); Hap.go(8, true); paintHand();
  ripple(L.slots[s].x, L.slots[s].y + L.mh / 2, .5);
  if (N.teach && id !== 'sun' && !said.placed) { said.placed = 1; say.release(); if (!said.sunAsk) { said.sunAsk = 1; say(tr('say.sun'), { keep: true }); } }
  said.placed = 1;
  if (id === 'sun' && s === 3 && said.sunAsk && !said.sunDone) { said.sunDone = 1; say.release(); if (waiting) say(tr('say.readyNow'), { keep: true }); }
  return true;
}
/* tap, or drag onto a chosen slot; a short drag that lands on no slot counts as a tap (a finger slips) */
let drag = null;
handEl.addEventListener('pointerdown', e => {
  const el = e.target.closest('.card'); if (!el || !playing || held()) return;
  e.preventDefault(); drag = { el, id: el.dataset.id, k: el.dataset.k, x: e.clientX, y: e.clientY, on: false, pid: e.pointerId };
  el.setPointerCapture?.(e.pointerId);
});
addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.pid) return;
  if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 10) { drag.on = true; const d = $('#drag'), h = hand.find(x => String(x.k) === drag.k);
    d.className = 'card ghost f-' + R.fam(drag.id) + (h?.enh ? ' e-' + h.enh : ''); d.innerHTML = cardHTML(drag.id, h?.enh); d.hidden = false; drag.el.classList.add('lifted'); }
  if (drag.on) { const d = $('#drag'); d.style.transform = `translate(${e.clientX - d.offsetWidth / 2}px,${e.clientY - d.offsetHeight / 2}px)`; }
});
const endDrag = e => {
  if (!drag || e.pointerId !== drag.pid) return;
  const d = drag; drag = null; $('#drag').hidden = true; d.el.classList.remove('lifted');
  if (e.type !== 'pointerup' || !playing) return;
  const s = d.on ? hitSlot(e.clientX, e.clientY) : -1;
  if (s < 0 && d.on && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 40) return;
  if (!place(s >= 0 ? s : tapSlot(d.id), d.k, d.id)) shake(d.el);
};
addEventListener('pointerup', endDrag); addEventListener('pointercancel', endDrag);
function hitSlot(x, y) {
  let best = -1, bd = 1e9;
  L.slots.forEach((p, s) => { const d = Math.hypot((x - p.x) / L.mw, (y - p.y) / L.mh); if (d < bd) { bd = d; best = s; } });
  return bd < .9 ? best : -1;
}
/* tap a laid card to take it back into the hand; tap the water and it rings */
ov.addEventListener('pointerdown', e => {
  if (!N) return;
  const s = playing ? hitSlot(e.clientX, e.clientY) : -1;
  if (s >= 0 && slots[s] && canPlace(s)) { back(slots[s], slotEnh[s]); slots[s] = null; slotEnh[s] = null; stripDirty = true; Hap.go(6, true); paintHand(); ripple(L.slots[s].x, L.slots[s].y + L.mh / 2, .3); }
  else if (s < 0) { ripple(e.clientX, e.clientY, .55); Hap.go(4, true); }
});

/* ---------- layout ----------
   Top bar; under it the score and the ledger (left) and the wishes (right): beside the circle on wide screens, above it on narrow ones.
   The Arc's name over the circle; the circle on the water, the candles in its middle; the strip; the hand; the line. */
let L = { W: 0, H: 0 };
function safe() { const s = getComputedStyle(probe); return { t: parseFloat(s.paddingTop) || 0, r: parseFloat(s.paddingRight) || 0, b: parseFloat(s.paddingBottom) || 0, l: parseFloat(s.paddingLeft) || 0 }; }
function resize() {
  const W = innerWidth, H = innerHeight, sf = safe(), D = Calmwell.grid('fine').D;
  C.resize(W, H, D);
  const dc = Math.min(devicePixelRatio || 1, 2); ov.width = Math.round(W * dc); ov.height = Math.round(H * dc); g2.setTransform(ov.width / W, 0, 0, ov.height / H, 0, 0);
  // the hand: as large as fits, overlapping like a held fan when the row is too wide
  const n = (N ? N.hand + (holds('pent9') ? 2 : 0) : R.HAND) + 1, avail = W - sf.l - sf.r - 24, sunGap = 14, gap = 8, show = .55;
  let cw = clamp(H * .16, 72, 132) * .7, ovl = gap;
  if (n * cw + (n - 2) * gap + sunGap > avail) {
    ovl = (avail - n * cw - sunGap) / (n - 2);
    if (ovl < -cw * (1 - show)) { cw = (avail - sunGap) / (n - (n - 2) * (1 - show)); ovl = -cw * (1 - show); }
  }
  const ch = cw / .7, rs = document.documentElement.style;
  rs.setProperty('--ch', Math.round(ch) + 'px'); rs.setProperty('--cw', Math.round(cw) + 'px'); rs.setProperty('--ovl', Math.round(ovl) + 'px');
  const wide = W >= 700, bar = sf.t + 56, logLines = wide ? 7 : H < 720 ? 3 : 4;
  const handTop = H - sf.b - (W < 600 ? 84 : 66) - ch - 14, stripTop = handTop - 60;   // room for the line under the hand, and the strip's scores
  const nameTop = wide ? bar + 4 : bar + 70 + logLines * 16, top = nameTop + (wide ? 76 : 58), bottom = stripTop - 12;
  let mh = clamp(Math.min(W, H) * .11, 58, 92), mw = Math.round(mh * .7);
  const rx = Math.min(W / 2 - mw / 2 - 14, 300), room = bottom - top - 12;
  if (room - mh < rx * .6) { mh = clamp(room * .3, 46, mh); mw = Math.round(mh * .7); }   // a short screen: smaller cards, a flatter circle
  const ry = Math.max(30, Math.min((room - mh) / 2, rx * .72));
  const ring = { x: W / 2, y: (top + bottom) / 2, rx, ry };
  const slotsP = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([a, b]) => ({ x: ring.x + a * rx, y: ring.y + b * ry }));
  const cand = { x: W / 2, y: ring.y + ry * .42, w: Math.min(rx * .62, 170), h: clamp(ry * .26, 16, 36) };   // under the count
  // the water's camera, tilted so that the circle's squash is what it would be lying on the water
  const tanV = .55, ndy = (H / 2 - ring.y) / (H / 2), pitch = clamp(Math.asin(clamp(ry / rx, .2, .95)) + Math.atan(ndy * tanV), Math.atan(tanV) + .1, 1.3);
  L = { W, H, bar, top, wide, ring, mw, mh, slots: slotsP, cand, handTop, stripTop, pitch, tanV };
  stripEl.style.top = Math.round(stripTop) + 'px';
  nameEl.style.top = Math.round(nameTop) + 'px';
  $('#ready').style.top = Math.round(ring.y) + 'px';
  logEl.style.top = Math.round(bar + (wide ? 92 : 70)) + 'px'; logEl.dataset.n = logLines;
  while (logEl.children.length > logLines) logEl.firstChild.remove();
  stripDirty = true; placeMinors();
}

/* ---------- the count: points flying in, an Arc counted step by step, its total flying to the score ---------- */
const POW = '#ffb070';   // power: the candles' flames
function stepCount(tn, dt) {
  for (const f of flies) if (!f.done && tn - f.t0 >= .42) { f.done = true; if (f.k < 3) heldDisp = f.to; M.count(f.k, 'pt'); bump = Math.max(bump, .5); }   // the gold card's points join the Arc's count (or a question's, held)
  flies = flies.filter(f => tn - f.t0 < .5);
  const T = tally;
  if (T) {
    const last = T.steps.length - 1, when = i => T.t0 + i * T.dt + (i === last ? .12 : 0);
    while (T.at < last && tn >= when(T.at + 1)) tallyStep(T, T.at + 1);
    T.bump = Math.max(0, (T.bump || 0) - dt * 4);
    if (!T.flying && tn >= when(last) + .4) { T.flying = tn; const r = scoreEl.querySelector('b').getBoundingClientRect(); T.to = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
    if (T.flying && tn >= T.flying + .45) { tally = null; tallyDone(T); }
  }
  if (N && scoreShown < scoreTo) { scoreShown = Math.min(scoreTo, scoreShown + Math.max(1, (scoreTo - scoreShown) * dt * 5)); lit = Math.min(1, scoreShown / N.target); paintScore(); }
  bump = Math.max(0, bump - dt * 3);
  scoreEl.style.setProperty('--bump', bump.toFixed(3));
}
function drawCount(g, tn) {
  const c = counterAt(), T = tally;
  for (const f of flies) {   // +points on their way in
    const u = ease(Math.min(1, (tn - f.t0) / .42)), x = f.x0 + (c.x - f.x0) * u, y = f.y0 + (c.y - f.y0) * u - Math.sin(u * Math.PI) * 26;
    g.save(); g.globalAlpha = 1 - u * .3; O.text(g, '+' + f.v, x, y, 15, f.col, 400, 1); g.restore();
  }
  if (!T || T.at < 0) {   // the points held so far in this phrase (and a chain's), or an Arc's about to be counted
    const v = T ? T.A.chips : heldDisp;
    if (v > 0) O.text(g, fmt(v), c.x, c.y, 22 + 6 * bump, '#ffedc7', 300, 1);
    return;
  }
  const st = T.steps[T.at], b = T.bump || 0;
  if (T.flying) {   // the total, on its way to the score
    const u = ease(Math.min(1, (tn - T.flying) / .45)), x = c.x + (T.to.x - c.x) * u, y = c.y + (T.to.y - c.y) * u;
    g.save(); g.globalAlpha = 1 - u * u * .6; O.text(g, fmt(T.A.total), x, y, 32 - 12 * u, '#eda85c', 300, 1); g.restore(); return;
  }
  if (st.total) { O.text(g, '= ' + fmt(st.total), c.x, c.y, 30 + 10 * b, '#eda85c', 300, 1); return; }
  // points × power (× repetition × Midnight), and the step's reason under it
  const parts = [[fmt(T.A.chips), '#ffedc7'], [' × ', '#9a8f7a'], [String(st.m), POW]];
  if (st.e < 1) parts.push([' × ' + st.e, '#c98f7f']);
  if (st.x > 1) parts.push([' × ' + st.x, '#c9b6e4']);
  const size = 22, hot = st.mul ? parts.length - 1 : 2;
  g.save(); g.font = `300 ${size}px "IBM Plex Sans",sans-serif`; if ('letterSpacing' in g) g.letterSpacing = '1px';
  const ws = parts.map(([t]) => g.measureText(t).width), wide = ws.reduce((a, w) => a + w, 0);
  g.restore();
  let x = c.x - wide / 2;
  parts.forEach(([t, col], i) => { O.text(g, t, x + ws[i] / 2, c.y, size * (i === hot ? 1 + .35 * b : 1), col, 300, 1); x += ws[i]; });
  if (st.label) O.text(g, st.label, c.x, c.y - 24, 11, st.minor ? '#c9b6e4' : '#a89a84', 400, 1);
}

/* ---------- frame ---------- */
const U = { ring: new Float32Array(4), RP: new Float32Array(C.NR * 4), LP: new Float32Array(C.NL * 4), LC: new Float32Array(C.NL * 4),
  AR: new Float32Array(C.NA * 16), SL: new Float32Array(16), SS: new Float32Array(16), CD: new Float32Array(20), bands: new Float32Array(2) };
let shown = 0, last = now();
function frame() {
  M.tick();
  const tn = now(), dt = Math.min(.1, tn - last); last = tn;
  const th = M.heard(), active = !!N && intro.classList.contains('gone');
  if (active) {
    events.sort((a, b) => a.t - b.t); while (events.length && events[0].t <= th) events.shift().fn();
    candPulse = Math.max(0, candPulse - dt * 1.6);
  }
  if (active) stepCount(tn, dt);
  if (count && tn - count.t0 >= 3 * count.beat) { count = null; M.ac()?.resume(); paintPause(); }   // the count after a pause is over
  if (L.W) stepWater(tn, dt);
  litShown += (lit - litShown) * Math.min(1, dt * .8);
  flare = Math.max(0, flare - dt * .3);
  shown += ((active ? 1 : .55) - shown) * Math.min(1, dt * 1.2);
  const fin = finT && night?.won ? clamp((tn - finT) / 3, 0, 1) : 0, glow = 1 + .5 * flare + .4 * fin;
  const bf = active && M.T0 && !waiting ? (th - M.T0) / M.BAR : waiting ? 0 : 3, sweep = (((bf + 3) % 4 + 4) % 4) * Math.PI / 2;
  const V = active ? circleState(th, tn, sweep) : null;
  // lights on the water
  U.LP.fill(0); U.LC.fill(0); let li = 0;
  const light = (x, y, h, r, i, warm, cool, direct) => { if (li >= C.NL || i <= 0) return; U.LP.set([x, y, h, r], li * 4); U.LC.set([i, warm, cool, direct], li * 4); li++; };
  if (active) {
    light(L.ring.x + Math.cos(sweep) * L.ring.rx, L.ring.y + Math.sin(sweep) * L.ring.ry, 3, 6, .85, .25, 0, 1);   // the light going round
    V.slots.forEach((o, s) => {
      const p = L.slots[s];
      if (o.lit) light(p.x, p.y + L.mh / 2, 4, L.mw * .34, .5 * glow, .7, 0, .6);
      if (s === 3 && o.home) light(p.x, p.y + L.mh / 2, 2, L.mw * .35, .2, .9, 0, 0);
    });
    for (const l of lanterns) { const up = l.up ? Math.max(0, tn - l.up) : 0; light(l.x, l.y, 9 + Math.min(40, 26 * up * up), 12, .5 * lanternA(l, tn) * glow * Math.max(0, 1 - up / 1.6), .95, 0, 1); }   // a rising lantern's picture fades as it leaves the water
    for (const d of drops) { const u = tn - d.t; if (u >= 0 && u < .8) light(d.x, d.y, 2, 6, .7 * (1 - u / .8), .35, 0, 0); }
    if (tally || heldDisp) { const c = counterAt(); light(c.x, c.y + 14, 3, 16, (.25 + .35 * (tally?.bump || 0)) * glow, .8, 0, .6); }   // the counter's light on the water
  }
  // rings on the water
  U.RP.fill(0); ripples = ripples.filter(r => tn - r.t < 7);
  ripples.slice(-C.NR).forEach((r, i) => U.RP.set([r.x, r.y, r.t, r.a], i * 4));
  // Arcs: the bow drawn out from the candles, whole for a moment once it arrives, then fading
  U.AR.fill(0);
  flights = flights.filter(f => tn - f.t0 < f.dur + 3.8);
  flights.forEach((f, j) => {
    const u = clamp((tn - f.t0) / f.dur, 0, 1), head = ease(u), after = Math.max(0, tn - f.t0 - f.dur), len = .35 + .08 * f.tier;
    const close = ease(clamp(after / .6, 0, 1)), tail = Math.max(0, head - len) * (1 - close), wdt = 2.6 + 1.3 * Math.min(f.tier, 4);
    const alpha = clamp(u * 6, 0, 1) * (1 - clamp((after - 1.4) / 2.2, 0, 1)) * (.8 + .1 * Math.min(f.tier, 3)), m = wdt * 3 + 50;
    U.AR.set([f.x0, f.y0, f.cx, f.cy, f.x1, f.y1, tail, head, alpha, wdt, f.dark ? 1 : 0, 1 - close,
      Math.min(f.x0, f.cx, f.x1) - m, Math.min(f.y0, f.cy, f.y1) - m, Math.max(f.x0, f.cx, f.x1) + m, Math.max(f.y0, f.cy, f.y1) + m], j * 16);
  });
  // the cards' pictures in the water
  U.SL.fill(0); U.SS.fill(0);
  if (V) V.slots.forEach((o, s) => { if (!o.card) return; U.SL.set([o.x, o.y, L.mw, L.mh], s * 4); U.SS.set([1, o.lit ? 1 : 0, 0, 0], s * 4); });
  U.CD.fill(0);   // the candles: lit ones burn brighter on the Pull chords, the newest as it lights
  if (active) for (let i = 0; i < R.CANDLES; i++) { const [x, y] = O.candlePos(L.cand.x, L.cand.y, L.cand.w, i);
    U.CD.set([x, y + O.bob(tn, i), L.cand.h, i < candN ? (1 + .35 * famP.pull + (i === candN - 1 ? .5 * candPulse : 0)) * (1 + .3 * flare) : 0], i * 4); }
  U.ring.set([L.ring.x, L.ring.y, L.ring.rx, L.ring.ry]); U.bands.set([L.bar + (L.wide ? 90 : 60), L.handTop]);
  const song = night ? night.song - 1 : 0;
  C.draw({ time: tn, shown, pitch: L.pitch, tanV: L.tanV, dusk: active ? clamp(song / 3 * .8 + litShown * .08 + fin * .1, 0, 1) : 0,
    wind: Math.min(1, famP.away * .9), warm: Math.min(1, famP.home * .8 + (V?.slots[3].home ? .25 : 0) + flare * .5 + fin * .5),
    ring: U.ring, RP: U.RP, LP: U.LP, LC: U.LC, AR: U.AR, SL: U.SL, SS: U.SS, CD: U.CD, bands: U.bands });
  g2.clearRect(0, 0, L.W, L.H);
  if (active) {
    drawOverlay(tn, V);
    const cur = Math.max(0, Math.floor(bf)); if (playing && !waiting && (cur !== stripAt || stripDirty)) { stripAt = cur; stripDirty = false; paintStrip(cur); }
  }
  requestAnimationFrame(frame);
}
const lanternA = (l, t) => Math.min(1, (t - l.born) * 1.5) * (l.up ? 1 - clamp((t - l.up - 2.5) / 2.5, 0, 1) : 1);
/* what each slot shows: the card laid or playing, or the ghost an empty one will play */
function circleState(th, tn, sweep) {
  const mark = playing ? nextFree() : -1, next = playing ? upcoming(4) : [];
  const V = { ring: L.ring, mw: L.mw, mh: L.mh, sweep, names, t: tn, slots: [] };
  for (let s = 0; s < 4; s++) {
    const c = committed[s], held = busy(s) && !(c.n === 0 && slots[s]), on = held && th >= T(c.n);
    const o = { x: L.slots[s].x, y: L.slots[s].y, card: held ? c.card : slots[s], enh: held ? c.enh : slotEnh[s], lit: on && !!c.card };
    if (!o.card) o.ghost = held ? c.eff : next.find(x => slotOf(x.n) === s)?.card;
    if (!o.card && held) o.ghostLit = on;
    if (!held && playing && !waiting) o.closing = clamp(1 - (lockAt(s) - th - margin()) / .7, 0, 1);
    if (s === mark) o.mark = true;
    if (s === 3 && playing && !slots[3] && !held && canPlace(3)) { o.mark = true; o.markSun = true; }
    if (s === 3) o.home = R.HOMES.includes(slots[3]) || (R.HOMES.includes(c?.card) && held);
    V.slots.push(o);
  }
  return V;
}
function drawOverlay(tn, V) {
  const g = g2;
  for (const l of lanterns) { const up = l.up ? Math.max(0, tn - l.up) : 0; O.lantern(g, l.x, l.y, 26 * up * up, lanternA(l, tn), tn, l.seed); }
  O.circle(g, V);
  candFlies = candFlies.filter(f => tn - f.t < .5);
  O.candles(g, L.cand.x, L.cand.y, L.cand.w, L.cand.h, candN, candPulse, tn, candFx ? [candFx, ...candFlies] : candFlies);
  drawCount(g, tn);
  // points popping up over the slots
  for (const p of pops) { const u = (tn - p.t0) / 1.4; if (u < 1) { g.save(); g.globalAlpha = 1 - u * u; O.text(g, p.txt, p.x, p.y - 26 * ease(u), p.big ? 17 : 13, p.col, 400, 1); g.restore(); } }
  pops = pops.filter(p => tn - p.t0 < 1.4);
  // the counts: four beats before a song, three after a pause
  const th = M.heard(), into = (th - (M.T0 - M.BAR)) / (M.BAR / 4);
  const k = count ? 3 - Math.floor((tn - count.t0) / count.beat) : playing && !waiting && M.T0 && th < M.T0 && into >= 0 ? 4 - Math.floor(into) : 0;
  if (k > 0) { const f = count ? ((tn - count.t0) / count.beat) % 1 : into % 1; g.save(); g.globalAlpha = 1 - f * f * .8;
    O.text(g, String(k), L.ring.x, L.ring.y - L.ring.ry * .35, 56 + 14 * (1 - f), '#ffedc7', 300, 2); g.restore(); }
}

/* ---------- nights and songs ---------- */
/* the night's deck ({id, enh} cards), changed between songs; the Minor Arcana held */
function startNight() {
  night = { song: 1, total: 0, news: [], won: false, deck: R.deckOf(save.cards), held: [] };
  startSong();
}
function startSong() {
  const k = night.song, rules = save.rules.slice();
  for (const id of save.cards) if (!night.deck.some(c => c.id === id)) night.deck.push(...R.deckOf([id]).slice(0, 4));   // new cards join from the next song
  const twist = k === R.SONGS.length && rules.includes('midnight') ? pick(R.twistsFor(save.cards)) : null;   // Midnight
  const cards = save.cards.filter(c => twist !== 'nolovers' || c !== 'lovers');
  N = { song: k, target: R.targetOf(k, rules.includes('rewards')), bpm: R.SONGS[k - 1].bpm, cards, open: cards.concat(rules), echo: cards.includes('star'),
    moon: cards.includes('moon'), questions: rules.includes('questions'), teach: save.nights === 0 && k === 1 && cards.length === 1,
    twist, hand: R.HAND + (holds('pentA') ? 1 : 0) - (twist === 'small' ? 1 : 0) };
  reset(); const r = ++run; unhold();
  M.stop(); playing = true; waiting = true; readyEl.hidden = false; paintPause();   // the music waits for Ready; cards can be laid meanwhile
  intro.classList.add('gone'); hud.classList.add('on'); endEl.hidden = true; rewardEl.hidden = true; nameEl.className = '';
  for (const el of [handEl, wishEl, scoreEl, logEl, stripEl, minorEl]) el.classList.remove('off');
  paintCount(); resize(); paintHand(); paintWishes(); paintMinors(); paintScore(); night.won = false;
  M.init().then(() => {
    if (r !== run) return;
    const joined = save.untold.filter(id => tr.has('say.join.' + id)); save.untold = []; Calmwell.save('arcane', save);
    setTimeout(() => {
      if (r !== run || !playing) return;
      if (N.teach) return sayOpening();
      const q = [twist ? tr('say.midnight', { t: fmt(N.target), w: tr('twist.' + twist) }) : tr('say.song', { n: k, t: fmt(N.target) })];
      if (!save.toldReady) { save.toldReady = 1; q.push(tr('say.ready')); }
      for (const id of joined) q.push(tr('say.join.' + id));
      if (joined.includes('star')) save.toldTension = 1;
      else if (cards.includes('star') && !save.toldTension) { save.toldTension = 1; q.push(tr('say.tension')); }
      q.forEach((s, i) => setTimeout(() => { if (r === run && playing) say(s); }, i * 5500));
    }, 900);
  });
}
/* a song ends: on the Arc that reaches its target, or when its phrases run out (the tide comes in) */
function songEnd(kind) {
  playing = false; finT = now(); slots = [null, null, null, null]; unhold();
  if (kind === 'win') { for (const l of lanterns) l.up = finT + Math.random() * 1.2; ripple(L.ring.x, L.ring.y, 1.4); }   // the lanterns lift off the water
  for (const el of [handEl, wishEl]) el.classList.add('off');
  for (const el of [minorEl]) el.classList.add('off');
  if (tally) { const T = tally; tally = null; tallyDone(T); }   // the winning Arc's count is cut short
  night.total += score; scoreShown = scoreTo = score; paintScore(); night.won = kind === 'win';
  if (kind !== 'win') lit = 0;
  const r = run;
  if (kind === 'win' && night.song < R.SONGS.length) {
    say(tr('say.songDone', { n: night.song }));
    checkUnlocks('song'); Calmwell.save('arcane', save);
    setTimeout(() => { if (r !== run) return; if (opened('rewards')) showRewards(); else { night.song++; startSong(); } }, 4200);
  } else setTimeout(() => { if (r === run) showEnd(kind); }, 4200);
}

/* ---------- between songs: choose one of three rewards while the bed plays ---------- */
const pick = a => a[Math.random() * a.length | 0];
function bed() {   // the bed alone, round a plain I–IV–V–I (I–I–V–I before the Star)
  const seq = ['sun', save.cards.includes('star') ? 'star' : 'sun', 'lovers', 'sun'];
  committed = [null, null, null, null]; ghost = [null, null, null, null];
  M.start({ bpm: N.bpm, commit: n => ({ card: seq[n & 3], h: 0, tension: 0, voices: [] }) });
}
function showRewards() {
  bed(); stripEl.classList.add('off');
  const opts = R.rewardsFor(save.cards.concat(save.rules), night.deck, night.held);
  for (const o of opts) if (o.k === 'minor' && !save.minors.includes(o.id)) save.minors.push(o.id);   // the book keeps the Minor Arcana seen
  Calmwell.save('arcane', save); paintBookB();
  rewardEl.querySelector('h2').textContent = tr('reward.title', { n: night.song + 1 });
  rewardEl.querySelector('.sub').textContent = tr('reward.sub') + (save.toldDeck ? '' : ' ' + tr('reward.deckNote')); save.toldDeck = 1;
  const box = rewardEl.querySelector('.opts'); box.innerHTML = '';
  for (const o of opts) {
    const b = document.createElement('button'); b.className = 'opt';
    b.innerHTML = rewardHTML(o); b.onclick = () => choose(o); box.append(b);
  }
  rewardEl.hidden = false;
}
function rewardHTML(o) {
  if (o.k === 'minor') return minorHTML(o.id, true);
  const card = `<span class="card mini f-${R.fam(o.id)}${o.k === 'enh' ? ' e-' + o.e : ''}">${cardHTML(o.id, o.k === 'enh' ? o.e : null)}</span>`;
  const n = night.deck.filter(c => c.id === o.id).length;
  if (o.k === 'enh') return `${card}<span class="tx"><b>${tr('enh.' + o.e)}</b>${rich(tr('reward.enh', { c: `[[${o.id}]]`, e: tr('enh.' + o.e + '.d') }))}</span>`;
  return `${card}<span class="tx"><b>${rich(tr('reward.' + o.k, { c: `[[${o.id}]]` }))}</b>${tr('reward.deck', { n: n + (o.k === 'add' ? 2 : -2) })}</span>`;
}
function choose(o) {
  if (o.k === 'minor' && night.held.length >= R.MINOR_MAX) return letGo(o);
  if (o.k === 'minor') night.held.push(o.id);
  else if (o.k === 'add') night.deck.push({ id: o.id, enh: null }, { id: o.id, enh: null });
  else if (o.k === 'out') for (let i = 0; i < 2; i++) {   // plain ones first
    const j = night.deck.findIndex(c => c.id === o.id && !c.enh), k = j >= 0 ? j : night.deck.findIndex(c => c.id === o.id);
    night.deck.splice(k, 1);
  }
  else if (o.k === 'enh') pick(night.deck.filter(c => c.id === o.id && !c.enh)).enh = o.e;
  M.tick1('sun'); Hap.go(10);
  rewardEl.hidden = true; night.song++; startSong();
}
/* five held: let one go to make room, or keep them all */
function letGo(o) {
  const box = rewardEl.querySelector('.opts'); box.innerHTML = '';
  rewardEl.querySelector('.sub').textContent = tr('reward.full', { m: tr('minor.' + o.id) });
  for (const id of night.held) {
    const b = document.createElement('button'); b.className = 'opt'; b.innerHTML = minorHTML(id, true);
    b.onclick = () => { night.held[night.held.indexOf(id)] = o.id; rewardEl.hidden = true; night.song++; startSong(); }; box.append(b);
  }
  const k = document.createElement('button'); k.className = 'keep'; k.textContent = tr('reward.keep');
  k.onclick = () => { rewardEl.hidden = true; night.song++; startSong(); }; box.append(k);
}

/* ---------- the Minor Arcana held: tokens under the wishes; hover or tap one for its name and what it does ---------- */
const minorHTML = (id, full) => { const m = R.MINOR[id];
  return `<span class="suit s-${m.suit}">${O.svg(m.suit)}<u>${tr('minor.' + id + '.r')}</u></span>`
    + (full ? `<span class="tx"><b>${tr('minor.' + id)}</b>${rich(tr('minor.' + id + '.d'))}</span>` : `<span class="nm">${tr('minor.' + id)}</span><span class="tip">${tr('minor.' + id)} · ${rich(tr('minor.' + id + '.d'))}</span>`); };
function paintMinors() {
  minorEl.innerHTML = ''; if (!N) return;
  for (const id of night.held) {
    const b = document.createElement('button'), use = id === 'pent2' && !N.shuffled;
    b.className = 'minor' + (use ? ' use' : ''); b.innerHTML = minorHTML(id); b.setAttribute('aria-label', tr('minor.' + id) + ': ' + plain(tr('minor.' + id + '.d')));
    b.onclick = () => {
      if (use && playing && b.classList.contains('open')) return reshuffle();   // the first tap shows what it does, the second uses it
      const was = b.classList.contains('open'); minorEl.querySelectorAll('.open').forEach(x => x.classList.remove('open'));
      if (!was) { b.classList.add('open'); clearTimeout(b.h); b.h = setTimeout(() => b.classList.remove('open'), 3200); }
    };
    minorEl.append(b);
  }
  placeMinors();
}
/* the Two of Pentacles: once a song, the hand goes back into the deck and a new one is drawn */
function reshuffle() {
  const k = hand.length; N.shuffled = true;
  deck.push(...hand.map(h => ({ id: h.id, enh: h.enh }))); hand = []; shuffle(deck);
  for (let i = 0; i < k; i++) draw(i);
  M.tick1('star'); Hap.go([6, 30, 6]); paintHand(); paintMinors();
}
function placeMinors() { if (!wishEl.isConnected) return; const r = wishEl.getBoundingClientRect(); minorEl.style.top = Math.round((r.height ? r.bottom : r.top) + 8) + 'px'; }
function showEnd(kind) {
  if (kind === 'win') { save.nights++; checkUnlocks('night'); }
  const best = night.total > save.best; save.best = Math.max(save.best, night.total);
  Calmwell.save('arcane', save); paintBookB(); paintBest();
  for (const el of [scoreEl, logEl, stripEl, minorEl]) el.classList.add('off');
  $('#endTitle').textContent = tr(kind === 'win' ? 'end.done' : 'end.tide');
  $('#endTxt').innerHTML = rich([tr('end.score', { s: fmt(night.total) }) + (best ? ' · ' + tr('end.best') : ''),
    kind === 'win' ? '' : tr('end.reached', { n: night.song, m: R.SONGS.length }),
    night.news.length ? tr('end.new', { c: night.news.map(nameRef).join(', ') }) : ''].filter(Boolean).join('\n'));
  const w = $('#world'); w.hidden = kind !== 'win';
  w.innerHTML = `<div class="face back"></div><div class="face front">${O.svg('world')}<span class="nm">${tr('card.world')}</span></div>`;
  w.classList.remove('turn'); endEl.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => w.classList.add('turn')));
}
function toIntro() {
  M.stop(); run++; playing = false; unhold(); finT = 0; N = null; night = null; endEl.hidden = true; rewardEl.hidden = true; say.clear();
  intro.classList.remove('gone'); hud.classList.remove('on'); paintHand(); paintWishes(); paintMinors(); paintBest();
}
const paintCount = () => { if (N) scoreEl.querySelector('.song').textContent = N.twist ? tr('midnight') + ' · ' + plain(tr('twist.' + N.twist)) : tr('song', { n: N.song, m: R.SONGS.length }); };
const paintBest = () => { const el = $('#best'); el.hidden = !save.best; el.textContent = tr('best', { s: fmt(save.best) }); };
$('#again').onclick = () => { M.stop(); startNight(); };
$('#toNights').onclick = toIntro;
$('#go').onclick = () => save.howSeen ? startNight() : openHow(true);   // the first night starts after How to play
$('#names').onclick = () => { names = !names; $('#names').setAttribute('aria-pressed', String(names)); paintHand(); stripDirty = true; };

/* ---------- Ready, and pausing. Pause, the book, settings and How to play hold the game: the audio clock stops, and with it the
   circle, the locks and the band. When the last hold lets go, a count of three, then the music goes on where it stopped ---------- */
const readyEl = $('#ready'), pauseEl = $('#pause'), pauseB = $('#pauseB'), holdBy = new Set();
let count = null;
const held = () => holdBy.size > 0 || !!count;
function hold(by) {
  if (!playing || waiting) return;
  if (!held()) M.ac()?.suspend();
  holdBy.add(by); count = null; paintPause();
}
function release(by) {
  if (!holdBy.delete(by) || holdBy.size) return;
  count = { t0: now(), beat: 60 / N.bpm }; paintPause();
}
function unhold() {   // a song or night ends: nothing holds, and the audio runs again
  holdBy.clear(); count = null; waiting = false; readyEl.hidden = true;
  if (M.ac()?.state === 'suspended') M.ac().resume();
  if (!pauseEl.hidden) pauseEl.hidden = true;
  paintPause();
}
function paintPause() { pauseB.hidden = !playing || waiting; document.body.classList.toggle('held', held()); }
function ready() {
  if (!waiting || held()) return;
  waiting = false; readyEl.hidden = true; say.release(); paintPause();
  const r = run; M.init().then(() => { if (r === run && playing) M.start({ bpm: N.bpm, commit, countIn: true }); });
}
readyEl.onclick = ready;
const openPause = Calmwell.panel(pauseB, pauseEl, v => v ? hold('pause') : release('pause'));
pauseEl.querySelector('.p-resume').onclick = () => openPause(false);
pauseEl.querySelector('.p-book').onclick = () => { openBook(true); openPause(false); };
pauseEl.querySelector('.p-how').onclick = () => { openHow(false); openPause(false); };
pauseEl.querySelector('.p-leave').onclick = () => { holdBy.clear(); pauseEl.hidden = true; toIntro(); };
const anyOpen = () => [...document.querySelectorAll('.panel,.cw-menu')].some(el => !el.hidden);
addEventListener('keydown', e => {   // P or Space pauses; Space or Enter is Ready
  if (!playing || anyOpen() || e.repeat) return;
  if (waiting && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); return ready(); }
  if (!waiting && (e.key === ' ' || e.key === 'p' || e.key === 'P')) { e.preventDefault(); openPause(true); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden && playing && !waiting && !holdBy.size) openPause(true); });

/* ---------- the book ---------- */
const unlocked = p => !R.PAGE_OPEN[p] || opened(R.PAGE_OPEN[p]);
const seenKeys = () => R.PAGES.filter(unlocked).concat(save.arcs.map(a => 'arc:' + a));   // pages open, and Arcs found
function paintBookB() { $('#bookB').classList.toggle('new', seenKeys().some(p => !save.seen.includes(p))); }
function markSeen() { for (const p of seenKeys()) if (!save.seen.includes(p)) save.seen.push(p); Calmwell.save('arcane', save); paintBookB(); }
function paintBook() {
  const el = $('#pages'); el.innerHTML = '';
  el.append(arcsSection(), flowSection());
  const rules = document.createElement('h3'); rules.className = 'part'; rules.textContent = tr('book.rules'); el.append(rules);
  for (const p of R.PAGES) {
    const s = document.createElement('section'), on = unlocked(p);
    s.className = on ? (save.seen.includes(p) ? '' : 'fresh') : 'locked';
    s.innerHTML = `<h3>${tr('page.' + p)}</h3>` + (on ? `<p>${rich(tr('page.' + p + '.b'))}</p>` : `<p class="small">${rich(tr(tr.has('lock.' + p) ? 'lock.' + p : 'locked'))}</p>`);
    if (on && p === 'minor' && save.minors.length) s.innerHTML += `<ul class="minors">${R.MINORS.filter(m => save.minors.includes(m.id)).map(m => `<li>${minorHTML(m.id, true)}</li>`).join('')}</ul>`;   // the Minor Arcana seen
    el.append(s);
  }
}
/* the catalog of Arcs, as symbols: each Arc found as its cards in the strip's colours, toward the gold slot, with its name, numerals,
   what musicians call it, and its power. One not found yet shows only its home and a numeral hint, once its cards are open */
function arcsSection() {
  const sec = document.createElement('section'), open = f => f.seq.every(c => c === 'sun' || save.cards.includes(c)), fresh = id => !save.seen.includes('arc:' + id);
  const shown = R.FIGURES.filter(open), more = R.FIGURES.length - shown.length;
  sec.className = 'cat';
  sec.innerHTML = `<h3>${tr('book.arcs')}</h3><p class="small">${tr('book.arcsSub')} · ${tr('book.found', { n: save.arcs.length, m: R.FIGURES.length })}</p>`
    + shown.map(f => {
      const got = save.arcs.includes(f.id), last = f.seq.length - 1, parts = f.num.split('–');
      const cells = f.seq.map((c, i) => got || i === last ? stripCell(c, i === last ? 'gold' : '') : '<i class="hid">?</i>').join('');
      const name = got ? `<b>${tr('fig.' + f.id)}</b><small>${f.num} · ${tr('fignote.' + f.id)}</small>` : `<b class="unk">${tr('book.notYet')}</b><small>…–${parts[parts.length - 1]}</small>`;
      return `<div class="arc${got && fresh(f.id) ? ' fresh' : ''}${got ? '' : ' unk'}"><span class="strip">${cells}</span><span class="an">${name}</span><em>${tr('powerN', { n: f.mult })}</em></div>`;
    }).join('')
    + (more ? `<p class="small">${tr.n('book.more', more)}</p>` : '');
  return sec;
}
/* the families and the way tension flows round them; the grades */
function flowSection() {
  const sec = document.createElement('section'), bow = t => `<svg viewBox="0 0 28 18" aria-hidden="true"><path d="M3 15Q14 ${13 - 5 * t} 25 15"/></svg>`;
  sec.className = 'flow';
  sec.innerHTML = `<h3>${tr('book.flow')}</h3>${flowPic()}<h3>${tr('book.grades')}</h3><div class="grades">`
    + ['0–1', '2', '3–4', '5'].map((n, t) => `<span>${bow(t)}<b>${tr('tier.' + t)}</b><small>${tr('tension', { n })}</small></span>`).join('') + '</div>';
  return sec;
}
/* Home → Away → Pull (+1 each), Pull → Home lands; Home → Pull is one step too */
function flowPic() {
  const P = { home: [150, 34], away: [244, 128], pull: [56, 128] }, r = 28, c = [150, 98], L_ = k => tr('how.l.' + k);
  const arrow = (a, b, lb, bendOut, cls = '') => {
    const [ax, ay] = P[a], [bx, by] = P[b], mx = (ax + bx) / 2, my = (ay + by) / 2, ox = mx - c[0], oy = my - c[1], ol = Math.hypot(ox, oy) || 1;
    const qx = mx + ox / ol * bendOut, qy = my + oy / ol * bendOut;
    const u = (x, y, X, Y) => { const d = Math.hypot(X - x, Y - y); return [x + (X - x) / d * (r + 4), y + (Y - y) / d * (r + 4)]; };
    const [sx, sy] = u(ax, ay, qx, qy), [ex, ey] = u(bx, by, qx, qy), lx = .25 * sx + .5 * qx + .25 * ex, ly = .25 * sy + .5 * qy + .25 * ey;
    const tx = lx + (lx - c[0]) * (bendOut < 0 ? -.05 : .14), ty = ly + (ly - c[1]) * (bendOut < 0 ? -.05 : .14);
    return `<path class="${cls}" d="M${sx} ${sy}Q${qx} ${qy} ${ex} ${ey}" marker-end="url(#ah)"/><text x="${tx}" y="${ty + 4}" class="st ${cls}">${lb}</text>`;
  };
  let g = `<svg viewBox="0 0 300 176" class="hf" aria-hidden="true"><defs><marker id="ah" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1L7 4L1 7"/></marker></defs>`;
  g += arrow('home', 'away', '+1', 22) + arrow('away', 'pull', '+1', 26) + arrow('pull', 'home', L_('lands'), 22, 'land') + arrow('home', 'pull', '+1', -18, 'short');
  for (const [f, cards] of [['home', 'I · vi'], ['away', 'IV · ii'], ['pull', 'V']]) {
    const [x, y] = P[f];
    g += `<circle cx="${x}" cy="${y}" r="${r}" style="stroke:${O.FAM[f]}"/><text x="${x}" y="${y - 2}" class="fn" style="fill:${O.FAM[f]}">${L_(f)}</text><text x="${x}" y="${y + 13}" class="fc">${cards}</text>`;
  }
  return g + '</svg>';
}
tr.on(() => { paintHand(); paintWishes(); paintMinors(); paintBook(); paintCount(); paintScore(); paintBest(); if (!howEl.hidden) paintHow(); stripDirty = true; });

/* ---------- How to play: six still screens of the game, one idea each. Read before the first night (the last button plays);
   later it opens from the intro and closes like any panel ---------- */
const howEl = $('#how'), HOWS = [1, 2, 't', 3, 4, 5, 6], HOW = HOWS.length;   // 't': tension, between the gold slot and scoring
let howAt = 0, howFirst = false;
function openHow(first) { howFirst = first; howAt = 0; paintHow(); howEl.hidden = false; hold('how'); howEl.querySelector('.fwd').focus({ preventScroll: true }); }
function closeHow() { howEl.hidden = true; release('how'); }
$('#howB').onclick = () => openHow(false);
howEl.querySelector('.close').onclick = closeHow;
addEventListener('keydown', e => { if (howEl.hidden) return;
  if (e.key === 'Escape' && !howFirst) closeHow();
  if (e.key === 'ArrowRight' && howAt < HOW - 1) { howAt++; paintHow(); } if (e.key === 'ArrowLeft' && howAt > 0) { howAt--; paintHow(); } });
howEl.querySelector('.back').onclick = () => { if (howAt > 0) { howAt--; paintHow(); } };
howEl.querySelector('.fwd').onclick = () => {
  if (howAt < HOW - 1) { howAt++; return paintHow(); }
  closeHow(); if (howFirst) { save.howSeen = 1; Calmwell.save('arcane', save); startNight(); }
};
function paintHow() {
  const i = HOWS[howAt], last = howAt === HOW - 1;
  howEl.querySelector('.hs').innerHTML = `<div class="pic">${howPic(i)}</div><h3>${tr('how.' + i + '.t')}</h3><p>${rich(tr('how.' + i + '.b'))}</p>`;
  howEl.querySelector('.dots').innerHTML = [...Array(HOW)].map((_, k) => `<i class="${k === howAt ? 'on' : ''}"></i>`).join('');
  howEl.querySelector('.back').textContent = tr('how.prev'); howEl.querySelector('.back').style.visibility = howAt ? '' : 'hidden';
  howEl.querySelector('.fwd').textContent = last ? tr(howFirst ? 'how.play' : 'close') : tr('how.next');
  howEl.querySelector('.close').hidden = howFirst;
}
const mini = id => `<span class="card mini f-${R.fam(id)}">${cardHTML(id)}</span>`;
function howPic(i) {
  const L_ = k => tr('how.l.' + k);
  if (i === 1 || i === 2) {   // the circle: slots 1 to 3 from the right round to the left, the gold slot at the top, the light on its way
    const P = [[240, 86], [150, 136], [60, 86], [150, 36]], on = i === 1 ? ['lovers', 'lovers', null, 'sun'] : ['lovers', null, 'ghost', 'sun'];
    let g = '<svg viewBox="0 0 300 176" class="hc" aria-hidden="true"><ellipse cx="150" cy="86" rx="90" ry="50"/>';
    P.forEach(([x, y], k) => {
      const c = on[k], id = c === 'ghost' ? 'lovers' : c, col = id ? O.famCol(id) : '#6a5f55', w = 30, h = 42;
      g += `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="3" class="${k === 3 ? 'gold' : ''} ${!c || c === 'ghost' ? 'empty' : ''}" style="stroke:${col}"/>`;
      if (id) g += `<text x="${x}" y="${y + 6}" class="num${c === 'ghost' ? ' gh' : ''}" style="fill:${c === 'ghost' ? col : '#e6d8bb'}">${R.CARDS[id].num}</text>`;
      if (k < 3) g += `<text x="${x + [24, 26, -24][k]}" y="${y - 16}" class="n">${k + 1}</text>`;
    });
    const a = .6, lx = 150 + 90 * Math.cos(a), ly = 86 + 50 * Math.sin(a);
    g += `<circle cx="${lx}" cy="${ly}" r="9" class="glow"/><circle cx="${lx}" cy="${ly}" r="3.5" class="light"/>`;
    g += `<text x="${lx + 14}" y="${ly + 20}" class="lb st">${L_('light')}</text>`;
    g += `<text x="${174}" y="${30}" class="lb gold st">${L_('gold')}</text>`;
    if (i === 2) g += `<text x="${60}" y="${128}" class="lb">${L_('ghost')}</text>`;
    return g + '</svg>';
  }
  if (i === 't') {   // the families, and a phrase's steps: the Sun before it, three Lovers, the Sun again
    const st = [['sun', 'g', ''], ['lovers', '', '+1 · ' + L_('step')], ['lovers', '', '0 · ' + L_('same')], ['lovers', '', '0 · ' + L_('same')], ['sun', 'gold', L_('lands')]];
    return `<div class="ht">${flowPic()}<div class="hrow strip">${st.map(([c, k, lb]) => `<span>${stripCell(c, k)}<small>${lb}</small></span>`).join('')}</div></div>`;
  }
  if (i === 3) return `<div class="hx"><div class="row">${mini('lovers')}${mini('lovers')}${mini('lovers')}<span class="gap"></span>${mini('sun')}</div>
    <div class="an">${rich('[[@landing]]')}</div>
    <div class="calc"><span>${L_('pts')}</span><span>${tr('how.x.pts')}</span><span>${L_('power')}</span><span>${tr('how.x.power')}</span><span></span><b>${tr('how.x.total')}</b></div></div>`;
  if (i === 4) return `<div class="hm"><span class="song">${tr('song', { n: 1, m: 4 })}</span><span></span>
    <span class="row"><b>105</b><span class="t">/ 300</span></span><span class="lb">← ${L_('score')} / ${L_('target')}</span>
    <span class="bar"><i></i></span><span></span>
    <span class="left">${[...Array(8)].map((_, k) => `<i class="${k < 7 ? 'on' : ''}"></i>`).join('')}</span><span class="lb">← ${L_('left')}</span>
    <ol><li class="sum">105 · ${tr('fig.landing')} · 35 × 3</li></ol><span class="lb">← ${L_('log')}</span></div>`;
  if (i === 5) return `<div class="hw">${[{ k: 'fig', f: 'landing' }, { k: 'tier', t: 1 }].map(w => `<span class="wish"><span class="pic">${wishPic(w)}</span><span class="nm">${rich(wishName(w))}</span><span class="bonus">+50</span></span>`).join('')}</div>`;
  const ph = (cards, cls, lb, extra = '') => `<span class="ph ${cls}">${cards.map(([c, k]) => stripCell(c, k || '')).join('')}${extra}<span class="lb">${lb}</span></span>`;
  return `<div class="strip demo">${ph([['lovers'], ['lovers'], ['lovers'], ['sun', 'gold']], 'p0 arc', L_('past'), '<em>105</em>')}${ph([['star'], ['star'], ['lovers'], ['sun', 'gold']], 'p1 arc', L_('past'), '<em>140</em>')}${ph([['star'], ['chariot', 'cur'], ['lovers', 'next'], ['sun', 'next gold']], 'p2', L_('now') + ' · ' + L_('next'))}</div>`;
}
paintBookB(); paintBest();
resize(); addEventListener('resize', resize);
requestAnimationFrame(frame);
})();
