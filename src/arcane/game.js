/* Arcane: the page. Nights of four songs, the circle and its locks, ghost bars, the dealt hand, scoring (chips × mult × echo)
   with its log and the progression strip, questions and chains, the Moon as a second home, wishes as bonuses, unlocks, Arcs and their names, miracles, teaching and the book.
   Rules in rules.js, the band in music.js, the court in court.js, the sharp layer in overlay.js.
   Times: the music's clock (audio time); "heard" is that minus the output latency, and everything seen follows it. */
(() => {
const $ = s => document.querySelector(s);
const R = Arcane.rules, M = Arcane.music, C = Arcane.court, O = Arcane.overlay;
const tr = Calmwell.i18n(Arcane.STRINGS);
const say = Calmwell.line($('#line'));
const save = Calmwell.load('arcane', { cards: null, rules: [], seen: [], best: 0, nights: 0, landings: 0 });
if (!save.cards) save.cards = ['lovers'].concat(save.open >= 2 ? ['star'] : [], save.open >= 4 ? ['chariot'] : []);   // players of the tutorial nights keep their cards
delete save.open; delete save.done;
if (save.seen.includes('bow') && !save.seen.includes('tension')) save.seen.push('tension');   // the bow's page is now Tension
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = x => x * x * (3 - 2 * x);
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
const wishEl = $('#wishes'), nameEl = $('#arcName'), scoreEl = $('#score'), logEl = $('#log'), stripEl = $('#strip');
Calmwell.menu($('#cog'), { app: 'arcane', hap: Hap, pixel: 'fine', onPixel: () => resize() });
Calmwell.homeTitle($('#brand'));
Calmwell.panel($('#howB'), $('#how'));
Calmwell.panel($('#bookB'), $('#book'), v => { if (v) { paintBook(); markSeen(); } });
if (!C.init(cv)) { $('#nogl').style.display = 'grid'; intro.remove(); cv.remove(); return; }

/* ---------- the night (four songs) and the song's state ---------- */
let night = null, N = null, playing = false, run = 0;
let slots, committed, ghost, phrase, chain, history, band, nextBand, lastTier, score, scoreShown, done, leftShown, wishes, hand, deck, discard, events;
let flights = [], pops = [], mir = { queue: [], cur: null, n: 0 }, glints = [], candN = 0, candPulse = 0, candFx = null, heldShown = 0, finPending = null, finT = 0;
let said = {}, idle = 0, placedPhrase = false, flare = 0, lit = 0, litShown = 0, stripDirty = true, uid = 0;
slots = [null, null, null, null]; committed = [null, null, null, null]; events = [];
const T = n => M.T0 + n * M.BAR;
const at = (t, fn) => events.push({ t, fn });

function reset() {
  slots = [null, null, null, null]; committed = [null, null, null, null]; ghost = [null, null, null, null];
  phrase = { eff: [], laid: [], tension: 0, chips: 0 }; chain = null; history = []; band = 0; nextBand = 0; lastTier = -1;
  score = 0; scoreShown = 0; done = 0; leftShown = R.PHRASES;
  wishes = R.wishesFor(N.open, N.song);
  deck = shuffle(R.deckOf(N.cards)); discard = []; hand = [];
  for (let i = 0; i < R.HAND; i++) draw();
  events = []; flights = []; pops = []; mir = { queue: [], cur: null, n: 0 }; glints = [];
  candN = 0; candPulse = 0; candFx = null; heldShown = 0; finPending = null; finT = 0; idle = 0; placedPhrase = false; flare = 0; lit = 0; litShown = 0; stripDirty = true;
  logEl.innerHTML = '';
}

/* ---------- the deck and the hand: a played card is spent when its bar locks, and a new one is drawn as it plays ---------- */
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
function draw() {
  if (!deck.length) { deck = shuffle(discard); discard = []; }
  if (deck.length) hand.push({ id: deck.pop(), k: ++uid, fresh: true });
}
const back = id => { if (id && id !== 'sun') hand.push({ id, k: ++uid, fresh: true }); };

/* ---------- the circle: which bar each slot plays next, and whether it can still take a card ---------- */
const slotOf = n => (n + 3) & 3;                      // bar 0 is a gold bar holding the Sun, so the light starts at the top
function nextOcc(s) { const n0 = M.bars().length; return n0 + ((s - slotOf(n0)) + 4) % 4; }
const lockAt = s => T(nextOcc(s)) - 2 * M.SX;          // half a beat before its bar
const margin = () => .12 + (M.ac()?.outputLatency || 0);
const busy = s => { const c = committed[s]; return !!c && M.heard() < T(c.n + 1); };
const canPlace = s => s >= 0 && playing && !busy(s) && lockAt(s) - M.heard() > margin();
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
  const prev = M.bars()[n - 1].card, card = slots[s], gh = !card, eff = card || ghost[s] || prev;
  slots[s] = null; committed[s] = { card, eff, n, ghost: gh }; ghost[s] = eff; stripDirty = true;
  if (card && card !== 'sun') { discard.push(card); at(T(n), () => { draw(); paintHand(); }); }
  if (s === 0) {
    band = nextBand; phrase = { eff: [], laid: [], tension: chain ? chain.tension : 0, chips: 0 };   // a question's tension carries on
    if (!placedPhrase && n > 4) { if (++idle >= 3) { idle = 0; at(T(n), () => sayOpening(true)); } } else idle = 0;
    placedPhrase = false;
    if (said.landed && !said.lock) { said.lock = 1; at(T(n), () => say(tr('say.lock'))); }
  }
  const out = { card: eff, h: gh ? 0 : band, tension: phrase.tension, end: null, voices, ghost: gh };
  phrase.eff[s] = eff;
  if (card) {
    phrase.laid.push(card); phrase.chips += R.CARDS[card].chips;
    const c = R.CARDS[card].chips; at(T(n), () => pop(s, '+' + c, O.famCol(card)));
  } else if (s < 3 && said.lock && !said.ghost && phrase.laid.length + (slots[3] ? 1 : 0) > 0) { said.ghost = 1; at(T(n), () => say(tr('say.ghost'))); }
  if (s < 3) {
    let up = false;
    if (card) {
      const st = R.step(s === 0 && chain ? 'sun' : prev, eff);   // the answer to a question starts again from home
      if (st.k === 'up' && phrase.tension < R.CANDLES) { phrase.tension++; up = true; }
      else if (st.k === 'reset') {
        const had = phrase.tension; phrase.tension = 0;
        if (had > 0 && !said[st.why]) { said[st.why] = 1; at(T(n), () => say(tr(st.why === 'early' ? 'say.early' : 'say.back'))); }
      }
    }
    out.tension = phrase.tension;
    const v = phrase.tension, ch = phrase.chips + (chain ? chain.chips : 0);
    at(T(n), () => { setCand(v); heldShown = ch; if (up) candPulse = 1; });
    return out;
  }
  // the gold slot decides the phrase: an Arc on a home, a question on the Lovers, or unresolved
  done++;
  const echo = N.echo ? R.echoOf(history, phrase.eff) : 1;   // a chain is as fresh as its stalest phrase
  history.push(phrase.eff.join()); if (history.length > 4) history.shift();
  let kind = R.goldOf(phrase.eff, !!card, N), tooLong = false;
  if (kind === 'question' && (chain ? chain.q : 0) + 1 >= R.CHAIN_MAX) { kind = null; tooLong = true; }
  if (kind === 'question') {
    const c = chain || (chain = { q: 0, laid: [], chips: 0, echo: 1, golds: [] });
    c.q++; c.laid.push(...phrase.laid); c.chips += phrase.chips; c.echo = Math.min(c.echo, echo); c.tension = phrase.tension; c.golds.push(n);
    out.q = true; out.end = 'drop';                                   // the band holds its breath
    const q = c.q, ch = c.chips, v = c.tension; at(T(n), () => ask(q, ch, v));
  } else if (kind) {
    const c = chain; chain = null;
    const A = R.score({ laid: (c ? c.laid : []).concat(phrase.laid), eff: phrase.eff, tension: phrase.tension, echo: c ? Math.min(c.echo, echo) : echo, q: c ? c.q : 0 });
    A.golds = c ? c.golds : [];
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
  const d = done, q = kind === 'question'; at(T(n), () => { if (!q) { setCand(0); heldShown = 0; } leftShown = R.PHRASES - d; paintScore(); });
  return out;
}
const VOICES = ['crackle', 'shimmer', 'bell', 'glass', 'wood', 'hum'];
const voiceList = () => VOICES.slice(0, Math.floor(VOICES.length * Math.min(1, score / N.target)));

/* ---------- an Arc lands: it flies, it is named and scored, the court flares; matching wishes add their bonus ---------- */
function land(A, got, bonus) {
  candFx = { t: now(), from: 0, n: candN, kind: 'fly' };   // the flames lift into the Arc
  const b = { x: L.cand.x, y: L.cand.y - L.cand.w * .16 - 14 }, x1 = L.cx + (Math.random() - .5) * L.S * .7, y1 = L.top + (L.hy - L.top) * (.35 - .08 * A.tier);
  flights.push({ x0: b.x, y0: b.y, cx: (b.x + x1) / 2, cy: Math.max(L.top, y1 - 40 - 30 * A.tier), x1, y1, t0: now(), dur: 1.3 + .12 * A.tier, tier: A.tier, dark: A.dark });
  for (const g of A.golds) if (M.bars()[g]) M.bars()[g].answered = true;   // the chain's bracket closes
  flare = Math.max(flare, .35 + .18 * A.tier);
  showName(A);
  pop(3, '×' + A.mult, '#ffedc7', true);
  const lines = [[tr.n('log.chips', A.chips) + ' · ' + (A.q ? tr('log.chain', { n: A.q + 1 }) : A.laid.map(c => R.CARDS[c].num).join(' '))],
    ['×' + A.mult + ' · ' + (A.fig ? tr('fig.' + A.fig.id) + ' ' + A.fmult : tr('fig.none')) + (A.tension ? ' + ' + tr('tension', { n: A.tension }) : '')
      + (A.q ? ' + ' + tr.n('log.q', A.q, { m: A.q * R.Q_MULT }) : '')]];
  if (A.echo < 1) lines.push(['×' + A.echo + ' · ' + tr('log.echo'), 'bad']);
  lines.push(['= ' + fmt(A.total), 'sum']);
  for (const w of got) lines.push([tr('log.wish', { w: wishName(w), n: w.bonus }), 'wl']);
  log(lines);
  scoreShown += A.total + bonus; lit = Math.min(1, scoreShown / N.target); paintScore();
  if (got.length) {
    const t = now(); for (const w of got) w.gotAt = t;
    paintWishes();
    M.wake(M.bars()[M.bars().length - 1]?.card || 'sun', M.ac().currentTime + .35); Hap.go([10, 50, 14]);
    for (const _ of got) mir.queue.push(1);
  } else Hap.go(8);
  if (A.tier >= 2) mir.queue.push(1);
  if (A.echo < 1 && !said.echo) { said.echo = 1; say(tr('say.echo')); }
  // unlocks, kept for every later night
  if (A.figs.includes('landing')) save.landings++;
  checkUnlocks('arc', A);
  Calmwell.save('arcane', save);
  if (A.q && !said.answer) { said.answer = 1; say(tr('say.answer', { n: A.q * R.Q_MULT })); }
  else if (A.dark && !said.dark) { said.dark = 1; say(tr('say.dark')); }
  if (!said.landed) { said.landed = 1; if (N.teach) say(tr('say.land')); }
  else if (N.teach && !said.wish && wishes.length) { said.wish = 1; say(tr('say.wish')); }
}
/* the candles: put out with a wisp of smoke when tension resets (not when their flames have just lifted into an Arc) */
function setCand(v) {
  if (v < candN && !(candFx?.kind === 'fly' && now() - candFx.t < .2)) candFx = { t: now(), from: v, n: candN, kind: 'smoke' };
  candN = v;
}
/* a question: no Arc yet; the points and the candles wait for the answer */
function ask(q, chips, tension) {
  log([[tr.n('log.ask', chips, { q })]]); pop(3, '?', O.famCol('lovers'), true);
  setCand(tension); heldShown = chips;
  if (!said.ask) { said.ask = 1; say(tr('say.ask')); }
}
function noArc(lost, why, golds) {
  for (const g of golds) if (M.bars()[g]) M.bars()[g].broken = true;
  if (lost) { log([[tr.n('log.lost', lost), 'bad']]); pop(3, '–' + lost, '#9a8f7a'); }
  if (why === 'long') { if (!said.long) { said.long = 1; say(tr('say.long', { n: R.CHAIN_MAX })); } }
  else if (golds.length && !said.broke) { said.broke = 1; say(tr('say.broke')); }
  else if (why === 'empty' && lost && !said.nogold) { said.nogold = 1; say(tr('say.nogold')); }
  else if (why === 'open' && !said.open) { said.open = 1; say(tr(N.questions ? 'say.openQ' : 'say.open')); }
}
/* unlocks, kept for every later night; cards join the deck and rules open from the next song */
const opened = id => save.cards.includes(id) || save.rules.includes(id);
function checkUnlocks(ev, A) { for (const u of R.UNLOCKS) if (!opened(u.id) && u.when(save, ev, A, N.open)) unlock(u); }
const nameOf = id => R.CARDS[id] ? tr('card.' + id) : tr('rule.' + id);
function unlock(u) {
  (u.card ? save.cards : save.rules).push(u.id); night.news.push(u.id);
  discover(u.id); say(tr(u.card ? 'say.unlock' : 'say.unlockRule', { c: nameOf(u.id) }));
}
function showName(A) {
  const tier = tr('tier.' + A.tier);
  nameEl.querySelector('b').textContent = A.fig ? tr('fig.' + A.fig.id) : tier;
  nameEl.querySelector('span').textContent = (A.fig ? A.fig.num + ' · ' + tier : A.laid.map(c => R.CARDS[c].num).join('–'))
    + (A.q ? ' · ' + tr('log.chain', { n: A.q + 1 }) : '') + ' · ' + fmt(A.total);
  nameEl.className = ''; void nameEl.offsetWidth; nameEl.className = 'on t' + A.tier;
  clearTimeout(showName.h); showName.h = setTimeout(() => { nameEl.className = ''; }, Math.max(2600, M.BAR * 1000));
}

/* ---------- points: they pop up over the circle, and the log keeps the last few lines with their reasons ---------- */
function pop(s, txt, col, big) { const p = L.slots[s]; pops.push({ x: p.x, y: p.y - L.mh / 2 - 8, txt, col, big, t0: now() }); }
function log(lines) {
  for (const [t, c] of lines) { const li = document.createElement('li'); li.textContent = t; if (c) li.className = c; logEl.append(li); }
  while (logEl.children.length > 7) logEl.firstChild.remove();
}
function paintScore() {
  if (!N) return;
  scoreEl.querySelector('b').textContent = fmt(scoreShown);
  scoreEl.querySelector('.t').textContent = '/ ' + fmt(N.target);
  scoreEl.querySelector('.left').innerHTML = [...Array(R.PHRASES)].map((_, i) => `<i class="${i < leftShown ? 'on' : ''}"></i>`).join('');
  scoreEl.querySelector('.left').title = tr.n('left', leftShown);
  scoreEl.classList.toggle('won', scoreShown >= N.target);
}

/* ---------- the progression strip: the last eight bars, the current one, the next three ---------- */
let stripAt = -1;
function paintStrip(cur) {
  const B = M.bars(), next = upcoming(4), cells = [];
  for (let n = cur - 8; n <= cur + 3; n++) {
    if (n < 1) { cells.push('<i class="none"></i>'); continue; }
    const b = B[n] || next.find(x => x.n === n); if (!b) { cells.push('<i class="none"></i>'); continue; }
    const gold = slotOf(n) === 3, end = n + 3 - slotOf(n), E = end <= cur ? B[end] : null, cls = ['f-' + R.fam(b.card)];
    if (b.ghost) cls.push('g'); if (n === cur) cls.push('cur'); if (n > cur) cls.push('next'); if (gold) cls.push('gold');
    if (E && (E.score != null || E.answered)) cls.push('arc');
    else if (E?.q && !E.broken) cls.push('q');                     // a chain's bracket stays open until it lands or breaks
    if (gold && (b.lost || b.broken) && n <= cur) cls.push('lost');
    const sc = !gold || n > cur ? '' : b.score != null ? `<em>${fmt(b.score)}</em>` : b.q ? '<em>?</em>' : '';
    cells.push(`<i class="${cls.join(' ')}"><b>${names ? R.CARDS[b.card].chord : R.CARDS[b.card].num}</b>${sc}</i>`);
  }
  stripEl.innerHTML = cells.join('');
}

/* ---------- miracles: falling stars and lanterns, one at a time, in turn ---------- */
function stepMiracles(t) {
  if (!mir.cur && mir.queue.length && !finT) {
    mir.queue.shift(); const kind = mir.n++ % 2 ? 'lanterns' : 'stars';
    const items = [...Array(kind === 'stars' ? 5 : 6)].map((_, i) => ({
      d: i * (kind === 'stars' ? .55 : .35) + Math.random() * .3,
      x: kind === 'stars' ? L.cx + (Math.random() - .6) * L.W * .9 : L.cx + (Math.random() - .5) * L.W * .8,
      y: kind === 'stars' ? L.top + Math.random() * (L.hy - L.top) * .4 : L.hy + 10 + Math.random() * 40,
      vx: (.5 + Math.random() * .5) * L.S * .9, vy: L.S * (1.1 + Math.random() * .4), land: L.hy + 8 + Math.random() * (L.ring.y - L.ring.ry - L.hy - 10) }));
    mir.cur = { kind, t0: t, items, dur: kind === 'stars' ? 4.5 : 7 };
    M.miracle(kind, M.bars()[M.bars().length - 1]?.card || 'sun', M.ac().currentTime + .05);
  }
  if (mir.cur && t - mir.cur.t0 > mir.cur.dur) mir.cur = null;
}

/* ---------- teaching ---------- */
function sayOpening(again) {
  if (N.teach && !said.placed) return say(tr('say.lovers'), { keep: true });
  if (N.teach && said.sunAsk && !said.sunDone) return say(tr('say.sun'), { keep: true });
  if (again) say(tr(said.lock ? 'say.idle' : 'say.lock'));
}
function discover(id) {
  const d = $('#disc');
  d.innerHTML = cardHTML(id); d.hidden = false; d.classList.remove('out'); void d.offsetWidth; d.classList.add('in');
  setTimeout(() => { d.classList.add('out'); setTimeout(() => { d.hidden = true; d.classList.remove('in', 'out'); }, 900); }, 5200);
}

/* ---------- wishes: a row of tokens under the top bar; hover or tap one for its name and bonus ---------- */
function wishName(w) {
  if (w.k === 'fig') return tr('fig.' + w.f) + ' · ' + R.FIGURES.find(f => f.id === w.f).num;
  if (w.k === 'tier') return tr('wish.t' + w.t);
  if (w.k === 'has') return tr('wish.has', { c: tr('card.' + w.c) });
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
  wishEl.innerHTML = ''; if (!N) return;
  wishes.forEach(w => {
    const b = document.createElement('button'); b.className = 'wish' + (w.got ? ' done' : '') + (w.gotAt && now() - w.gotAt < 2 ? ' got' : '');
    b.setAttribute('aria-label', wishName(w) + ', +' + w.bonus);
    b.innerHTML = `<span class="pic">${wishPic(w)}</span><span class="bonus">+${w.bonus}</span><span class="tip">${wishName(w)} · +${w.bonus}</span>`;
    b.onclick = () => { const was = b.classList.contains('open'); wishEl.querySelectorAll('.open').forEach(x => x.classList.remove('open')); if (!was) { b.classList.add('open'); clearTimeout(b.h); b.h = setTimeout(() => b.classList.remove('open'), 2800); } };
    wishEl.append(b);
  });
}

/* ---------- the hand ---------- */
let names = false;
const cardHTML = id => { const c = R.CARDS[id] || { num: '' };
  return `${c.chips ? `<span class="pt">${c.chips}</span>` : ''}<span class="num">${c.num}</span>${O.svg(id)}<span class="nm">${nameOf(id)}</span>${names && c.chord ? `<span class="ch">${c.chord}</span>` : ''}`; };
function paintHand() {
  handEl.innerHTML = '';
  if (!N) return;
  hand.sort((a, b) => R.ORDER.indexOf(a.id) - R.ORDER.indexOf(b.id));
  for (const h of [...hand, { id: 'sun', k: 'sun' }]) {
    const b = document.createElement('button'); b.className = 'card f-' + R.fam(h.id) + (h.id === 'sun' ? ' sun' : '') + (h.fresh ? ' fresh' : ''); b.dataset.k = h.k; b.dataset.id = h.id;
    b.innerHTML = cardHTML(h.id); b.setAttribute('aria-label', tr('card.' + h.id)); handEl.append(b); h.fresh = false;
  }
}
function shake(el) { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
function place(s, k, id) {
  if (!canPlace(s)) return false;
  if (k !== 'sun') { const i = hand.findIndex(h => String(h.k) === String(k)); if (i < 0) return false; hand.splice(i, 1); }
  if (slots[s]) back(slots[s]);
  slots[s] = id; placedPhrase = true; stripDirty = true; M.tick1(id); Hap.go(8, true); paintHand();
  if (N.teach && id !== 'sun' && !said.placed) { said.placed = 1; say.release(); if (!said.sunAsk) { said.sunAsk = 1; say(tr('say.sun'), { keep: true }); } }
  said.placed = 1;
  if (id === 'sun' && s === 3 && said.sunAsk && !said.sunDone) { said.sunDone = 1; say.release(); }
  return true;
}
/* tap, or drag onto a chosen slot; a short drag that lands on no slot counts as a tap (a finger slips) */
let drag = null;
handEl.addEventListener('pointerdown', e => {
  const el = e.target.closest('.card'); if (!el || !playing) return;
  e.preventDefault(); drag = { el, id: el.dataset.id, k: el.dataset.k, x: e.clientX, y: e.clientY, on: false, pid: e.pointerId };
  el.setPointerCapture?.(e.pointerId);
});
addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.pid) return;
  if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 10) { drag.on = true; const d = $('#drag'); d.className = 'card ghost f-' + R.fam(drag.id); d.innerHTML = cardHTML(drag.id); d.hidden = false; drag.el.classList.add('lifted'); }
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
/* tap a laid card to take it back into the hand */
ov.addEventListener('pointerdown', e => {
  if (!playing) return;
  const s = hitSlot(e.clientX, e.clientY);
  if (s >= 0 && slots[s] && canPlace(s)) { back(slots[s]); slots[s] = null; stripDirty = true; Hap.go(6, true); paintHand(); }
});

/* ---------- layout ---------- */
let L = { W: 0, H: 0 };
function safe() { const s = getComputedStyle(probe); return { t: parseFloat(s.paddingTop) || 0, r: parseFloat(s.paddingRight) || 0, b: parseFloat(s.paddingBottom) || 0, l: parseFloat(s.paddingLeft) || 0 }; }
function resize() {
  const W = innerWidth, H = innerHeight, sf = safe(), D = Calmwell.grid('fine').D;
  C.resize(W, H, D);
  const dc = Math.min(devicePixelRatio || 1, 2); ov.width = Math.round(W * dc); ov.height = Math.round(H * dc); g2.setTransform(ov.width / W, 0, 0, ov.height / H, 0, 0);
  // the hand: as large as fits, overlapping like a held fan when the row is too wide
  const n = R.HAND + 1, avail = W - sf.l - sf.r - 24, sunGap = 14, gap = 8, show = .55;
  let cw = clamp(H * .16, 72, 132) * .7, ovl = gap;
  if (n * cw + (n - 2) * gap + sunGap > avail) {
    ovl = (avail - n * cw - sunGap) / (n - 2);
    if (ovl < -cw * (1 - show)) { cw = (avail - sunGap) / (n - (n - 2) * (1 - show)); ovl = -cw * (1 - show); }
  }
  const ch = cw / .7, rs = document.documentElement.style;
  rs.setProperty('--ch', Math.round(ch) + 'px'); rs.setProperty('--cw', Math.round(cw) + 'px'); rs.setProperty('--ovl', Math.round(ovl) + 'px');
  const top = sf.t + 56 + (H > 520 ? 44 : 0), handTop = H - sf.b - (W < 600 ? 56 : 36) - ch - 14;
  const stripH = 30, stripTop = handTop - stripH - 4, base = stripTop - 6;
  stripEl.style.top = Math.round(stripTop) + 'px';
  const tall = H > W * 1.25, hy = top + (base - top) * (tall ? .36 : .4), S = Math.min(W / (tall ? 2.05 : 2.5), (hy - top) / .62);
  const span = base - hy, ry = clamp(span * .26, 40, 96), rx = Math.min(W * .34, 230, Math.max(span, ry * 2.2));
  const ring = { x: W / 2, y: hy + span * .55, rx, ry }, mh = clamp(ry * .78, 38, 70), mw = Math.round(mh * .7);
  const slotsP = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([a, b]) => ({ x: ring.x + a * rx, y: ring.y + b * ry }));
  const fh = ry * .8, feet = ring.y + ry * .22;
  L = { W, H, top, hy, S, cx: W / 2, ring, mw, mh, slots: slotsP, app: { x: W / 2, y: feet, h: fh }, cand: { x: W / 2, y: feet - fh * .05, w: Math.min(rx * .62, fh * 1.5) }, handTop };
  nameEl.style.top = Math.round(top + (hy - top) * (W < 600 ? .6 : .3)) + 'px';   // on phones, below the log
  stripDirty = true;
}

/* ---------- frame ---------- */
const U = { wake: new Float32Array(8), L: new Float32Array(32), LC: new Float32Array(24), ring: new Float32Array(4), glo: new Float32Array(4), app: new Float32Array(3) };
const LIGHTS = [1, 0, 2, 3, 6, 5, 4, 7];   // the order the court lights up in as the score climbs
let shown = 0, last = now();
function frame() {
  M.tick();
  const tn = now(), dt = Math.min(.1, tn - last); last = tn;
  const th = M.heard(), active = !!N && intro.classList.contains('gone');
  if (active) {
    events.sort((a, b) => a.t - b.t); while (events.length && events[0].t <= th) events.shift().fn();
    stepMiracles(tn);
    candPulse = Math.max(0, candPulse - dt * 1.6);
  }
  litShown += (lit - litShown) * Math.min(1, dt * .8);
  flare = Math.max(0, flare - dt * .25);
  shown += ((active ? 1 : .55) - shown) * Math.min(1, dt * 1.2);
  const fin = finT && night?.won ? clamp((tn - finT) / 4, 0, 1) : 0;
  // the court's lights: lit in turn as the score climbs toward the target, and all flaring a little with each Arc
  U.wake.fill(0);
  if (active) LIGHTS.forEach((i, k) => { const v = Math.max(ease(clamp(litShown * 8 - k, 0, 1)), flare * .7, fin);
    U.wake[i] = v * (i < 3 ? .85 + .15 * Math.sin(tn * 9 + i * 2) * Math.sin(tn * 5.3 + i) : 1); });
  // screen lights: the candles, Arcs, miracles
  U.L.fill(0); let li = 0;
  const light = (x, y, r, i, c) => { if (li >= 8) return; U.L.set([x, y, r, i], li * 4); U.LC.set(c, li * 3); li++; };
  if (active && candN > 0) light(L.cand.x, L.cand.y - L.cand.w * .12, 26 + 7 * candN, .1 * candN, [.95, .62, .34]);
  for (const f of flights) { const u = clamp((tn - f.t0) / f.dur, 0, 1); if (u < 1) { const p = O.qpt(f, ease(u)); light(p[0], p[1], 14 + 6 * f.tier, .6 + .2 * f.tier, [1, .9, .7]); } }
  if (mir.cur) for (const it of mir.cur.items) { const p = mirPos(it, tn - mir.cur.t0); if (p && p.a > 0) light(p.x, p.y, mir.cur.kind === 'stars' ? 10 : 16, .5 * p.a, [1, .8, .55]); }
  const bf = active && M.T0 ? (th - M.T0) / M.BAR : 3;
  U.ring.set([L.ring.x, L.ring.y, L.ring.rx, L.ring.ry]); U.app.set([L.app.x, L.app.y, L.app.h]);
  const song = night ? night.song - 1 : 0;
  C.draw({ time: tn, shown, hy: L.hy, S: L.S, cx: L.cx, dusk: active ? clamp((song + litShown) / 4 * .9 + fin * .1, 0, 1) : 0,
    lift: active ? .1 * ease(clamp(litShown * 8 - 4, 0, 1)) + .01 * Math.sin(tn) : 0, ocul: fin, sweep: (((bf + 3) % 4 + 4) % 4) * Math.PI / 2,
    gold: active && (R.HOMES.includes(slots[3]) || (R.HOMES.includes(committed[3]?.card) && busy(3))) ? 1 : 0, ring: U.ring, glo: U.glo, wake: U.wake, L: U.L, LC: U.LC, app: U.app });
  g2.clearRect(0, 0, L.W, L.H);
  if (active) {
    drawOverlay(tn, th, bf);
    const cur = Math.max(0, Math.floor(bf)); if (playing && (cur !== stripAt || stripDirty)) { stripAt = cur; stripDirty = false; paintStrip(cur); }
  }
  requestAnimationFrame(frame);
}
function mirPos(it, t) {
  t -= it.d; if (t < 0) return null;
  if (mir.cur.kind === 'stars') { const y = it.y + it.vy * t; if (y > it.land) { if (!it.landed) { it.landed = 1; glints.push({ x: it.x + it.vx * (it.land - it.y) / it.vy, y: it.land, t: now() }); } return null; }
    return { x: it.x + it.vx * t, y, a: 1, tx: it.x + it.vx * (t - .12), ty: it.y + it.vy * (t - .12) }; }
  const y = it.y - L.S * .18 * t - 4 * t * t, a = clamp(1 - (it.y - y) / (it.y - L.top + 10), 0, 1);
  return { x: it.x + Math.sin(t * 1.3 + it.d * 5) * 6, y, a };
}
function drawOverlay(tn, th, bf) {
  const g = g2;
  // the glints falling stars left in the water
  for (const p of glints) { const a = .35 + .3 * Math.sin(tn * 2 + p.x); g.fillStyle = `rgba(255,237,199,${a})`; g.fillRect(p.x - 1, p.y, 2, 1); }
  // the circle; an empty slot shows the ghost it will play
  const mark = playing ? nextFree() : -1, next = playing ? upcoming(4) : [];
  const V = { ring: L.ring, mw: L.mw, mh: L.mh, sweep: (((bf + 3) % 4 + 4) % 4) * Math.PI / 2, names, t: tn, slots: [] };
  for (let s = 0; s < 4; s++) {
    const c = committed[s], held = busy(s), on = held && th >= T(c.n);
    const o = { x: L.slots[s].x, y: L.slots[s].y, card: held ? c.card : slots[s], lit: on && !!c.card };
    if (!o.card) o.ghost = held ? c.eff : next.find(x => slotOf(x.n) === s)?.card;
    if (!o.card && held) o.ghostLit = on;
    if (!held && playing) o.closing = clamp(1 - (lockAt(s) - th - margin()) / .7, 0, 1);
    if (s === mark) o.mark = true;
    if (s === 3 && playing && !slots[3] && !held && canPlace(3)) { o.mark = true; o.markSun = true; }
    V.slots.push(o);
  }
  O.circle(g, V);
  O.candles(g, L.cand.x, L.cand.y, L.cand.w, candN, candPulse, tn, candFx);
  if (heldShown > 0) O.text(g, String(heldShown), L.cand.x, L.cand.y + 12, 12, '#ffedc7', 400, 1);   // the points held so far
  // Arcs in flight: up from the candles into the sky, fading as they arrive
  for (const f of flights) { const u = clamp((tn - f.t0) / f.dur, 0, 1), fd = clamp((tn - f.t0 - f.dur) / .8, 0, 1); if (fd < 1) O.arc(g, f, ease(u), Math.max(fd, u > .8 ? (u - .8) * 4 : 0)); }
  flights = flights.filter(f => tn - f.t0 < f.dur + .8);
  // points popping up over the slots
  for (const p of pops) { const u = (tn - p.t0) / 1.4; if (u < 1) { g.save(); g.globalAlpha = 1 - u * u; O.text(g, p.txt, p.x, p.y - 26 * ease(u), p.big ? 17 : 13, p.col, 400, 1); g.restore(); } }
  pops = pops.filter(p => tn - p.t0 < 1.4);
  // miracles
  if (mir.cur) for (const it of mir.cur.items) { const p = mirPos(it, tn - mir.cur.t0); if (!p) continue;
    if (mir.cur.kind === 'stars') O.streak(g, p.tx, p.ty, p.x, p.y, .9); else O.lantern(g, p.x, p.y, p.a); }
}

/* ---------- nights and songs ---------- */
function startNight() {
  night = { song: 1, total: 0, news: [], won: false };
  startSong();
}
function startSong() {
  const k = night.song, cards = save.cards.slice(), rules = save.rules.slice();
  N = { song: k, target: R.SONGS[k - 1].target, bpm: R.SONGS[k - 1].bpm, cards, open: cards.concat(rules), echo: cards.includes('star'),
    moon: cards.includes('moon'), questions: rules.includes('questions'), teach: save.nights === 0 && k === 1 && cards.length === 1 };
  reset(); const r = ++run;
  intro.classList.add('gone'); hud.classList.add('on'); endEl.hidden = true; nameEl.className = '';
  for (const el of [handEl, wishEl, scoreEl, logEl, stripEl]) el.classList.remove('off');
  paintCount(); resize(); paintHand(); paintWishes(); paintScore(); night.won = false;
  M.init().then(() => {
    if (r !== run) return;
    M.start({ bpm: N.bpm, commit }); playing = true;
    const joined = night.news.filter(id => !night.told?.includes(id)); night.told = night.news.slice();
    setTimeout(() => {
      if (r !== run || !playing) return;
      if (N.teach) return sayOpening();
      say(tr('say.song', { n: k, t: fmt(N.target) }));
      if (joined.length) setTimeout(() => { if (r === run && playing) say(tr('say.join.' + joined[joined.length - 1])); }, 4500);
      else if (k === 1 && cards.includes('star') && !save.toldTension) { save.toldTension = 1; setTimeout(() => { if (r === run && playing) say(tr('say.tension')); }, 4500); }
    }, 900);
  });
}
/* a song ends: on the Arc that reaches its target, or when its phrases run out (the tide comes in) */
function songEnd(kind) {
  playing = false; finT = now(); slots = [null, null, null, null];
  for (const el of [handEl, wishEl]) el.classList.add('off');
  night.total += scoreShown; night.won = kind === 'win';
  if (kind !== 'win') lit = 0;
  const r = run;
  if (kind === 'win' && night.song < R.SONGS.length) {
    say(tr('say.songDone', { n: night.song }));
    setTimeout(() => { if (r === run) { night.song++; startSong(); } }, 4200);
  } else setTimeout(() => { if (r === run) showEnd(kind); }, 4200);
}
function showEnd(kind) {
  if (kind === 'win') { save.nights++; checkUnlocks('night'); }
  const best = night.total > save.best; save.best = Math.max(save.best, night.total);
  Calmwell.save('arcane', save); paintBookB(); paintBest();
  for (const el of [scoreEl, logEl, stripEl]) el.classList.add('off');
  $('#endTitle').textContent = tr(kind === 'win' ? 'end.done' : 'end.tide');
  $('#endTxt').textContent = [tr('end.score', { s: fmt(night.total) }) + (best ? ' · ' + tr('end.best') : ''),
    kind === 'win' ? '' : tr('end.reached', { n: night.song, m: R.SONGS.length }),
    night.news.length ? tr('end.new', { c: night.news.map(nameOf).join(', ') }) : ''].filter(Boolean).join('\n');
  const w = $('#world'); w.hidden = kind !== 'win';
  w.innerHTML = `<div class="face back"></div><div class="face front">${O.svg('world')}<span class="nm">${tr('card.world')}</span></div>`;
  w.classList.remove('turn'); endEl.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => w.classList.add('turn')));
}
function toIntro() {
  M.stop(); run++; playing = false; finT = 0; N = null; night = null; endEl.hidden = true; say.clear();
  intro.classList.remove('gone'); hud.classList.remove('on'); paintHand(); paintWishes(); paintBest();
}
const paintCount = () => { if (N) $('#count').textContent = tr('song', { n: N.song, m: R.SONGS.length }); };
const paintBest = () => { const el = $('#best'); el.hidden = !save.best; el.textContent = tr('best', { s: fmt(save.best) }); };
$('#again').onclick = () => { M.stop(); startNight(); };
$('#toNights').onclick = toIntro;
$('#go').onclick = startNight;
$('#names').onclick = () => { names = !names; $('#names').setAttribute('aria-pressed', String(names)); paintHand(); stripDirty = true; };

/* ---------- the book ---------- */
const unlocked = p => !R.PAGE_OPEN[p] || opened(R.PAGE_OPEN[p]);
function paintBookB() { $('#bookB').classList.toggle('new', R.PAGES.some(p => unlocked(p) && !save.seen.includes(p))); }
function markSeen() { for (const p of R.PAGES) if (unlocked(p) && !save.seen.includes(p)) save.seen.push(p); Calmwell.save('arcane', save); paintBookB(); }
function paintBook() {
  const el = $('#pages'); el.innerHTML = '';
  for (const p of R.PAGES) {
    const s = document.createElement('section'), on = unlocked(p);
    s.className = on ? (save.seen.includes(p) ? '' : 'fresh') : 'locked';
    s.innerHTML = `<h3>${tr('page.' + p)}</h3>` + (on ? `<p>${tr('page.' + p + '.b')}</p>` : `<p class="small">${tr('locked')}</p>`);
    el.append(s);
  }
}
tr.on(() => { paintHand(); paintWishes(); paintBook(); paintCount(); paintScore(); paintBest(); stripDirty = true; });
paintBookB(); paintBest();
resize(); addEventListener('resize', resize);
requestAnimationFrame(frame);
})();
