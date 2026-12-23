/* Arcane: the page. Nights, the circle and its locks, the dealt hand, wishes, Arcs and their names, miracles, teaching,
   the book and the finale. Rules in rules.js, the band in music.js, the court in court.js, the sharp layer in overlay.js.
   Times: the music's clock (audio time); "heard" is that minus the output latency, and everything seen follows it. */
(() => {
const $ = s => document.querySelector(s);
const R = Arcane.rules, M = Arcane.music, C = Arcane.court, O = Arcane.overlay;
const tr = Calmwell.i18n(Arcane.STRINGS);
const say = Calmwell.line($('#line'));
const save = Calmwell.load('arcane', { done: [], seen: [], open: 1 });
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = x => x * x * (3 - 2 * x);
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
const wishEl = $('#wishes'), nameEl = $('#arcName');
Calmwell.menu($('#cog'), { app: 'arcane', hap: Hap, pixel: 'fine', onPixel: () => resize() });
Calmwell.homeTitle($('#brand'));
Calmwell.panel($('#howB'), $('#how'));
Calmwell.panel($('#bookB'), $('#book'), v => { if (v) { paintBook(); markSeen(); } });
if (!C.init(cv)) { $('#nogl').style.display = 'grid'; intro.remove(); cv.remove(); return; }

/* ---------- night state ---------- */
let N = null, playing = false, ended = false;
let slots, auto, committed, phrase, band, nextBand, lastTier, wishes, hand, deck, discard, events, flights;
let mir, glints, bowN, bowPulse, finPending, finT, said, idle, placedPhrase, flare, lit, litShown, uid = 0;
const T = n => M.T0 + n * M.BAR;
const at = (t, fn) => events.push({ t, fn });
const total = () => wishes.reduce((a, w) => a + w.n, 0);
const granted = () => wishes.reduce((a, w) => a + w.n - w.left, 0);
const open = () => wishes.some(w => w.left > 0);

N = R.NIGHTS[0]; reset(); N = null;
function reset() {
  slots = [null, null, null, null]; auto = [false, false, false, false]; committed = [null, null, null, null];
  phrase = { eff: [], notches: 0 }; band = 0; nextBand = 0; lastTier = -1;
  wishes = N.wishes.map(w => ({ ...w, n: w.n || 1, left: w.n || 1, gotAt: 0 }));
  deck = shuffle(Object.entries(N.deck).flatMap(([id, k]) => Array(k).fill(id))); discard = []; hand = [];
  for (let i = 0; i < N.hand; i++) draw();
  events = []; flights = []; mir = { queue: [], cur: null, n: 0 }; glints = [];
  bowN = 0; bowPulse = 0; finPending = false; finT = 0; said = {}; idle = 0; placedPhrase = false; flare = 0; lit = 0; litShown = 0;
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
/* where a tap goes: the Sun to an open gold slot; anything else to the next free bar ahead of the light,
   or, with every bar ahead taken, onto the next one (the card there goes back to the hand) */
function tapSlot(id) {
  if (id === 'sun' && canPlace(3) && (!slots[3] || auto[3])) return 3;
  const a = ahead(); return a.find(s => !slots[s]) ?? a[0] ?? -1;
}

/* the game's answer when a bar locks (music.js calls it half a beat before bar n) */
function commit(n) {
  const s = slotOf(n), voices = voiceList();
  if (n === 0) { committed[3] = { card: 'sun', eff: 'sun', n: 0 }; return { card: 'sun', h: 0, notches: 0, voices }; }
  if (finPending) { finPending = false; at(T(n), finale); return { card: 'sun', h: band, notches: 0, fin: true, voices }; }
  const prev = M.bars()[n - 1].card, card = slots[s], eff = card || prev;
  slots[s] = null; auto[s] = false; committed[s] = { card, eff, n };
  if (card && card !== 'sun') { discard.push(card); at(T(n), () => { draw(); paintHand(); }); }
  if (s === 0) {
    band = nextBand; phrase = { eff: [], notches: 0 };
    if (!placedPhrase && n > 4) { if (++idle >= 3) { idle = 0; at(T(n), () => sayOpening(true)); } } else idle = 0;
    placedPhrase = false;
    if (said.firstGrant && !said.lock && N.n === 1) { said.lock = 1; at(T(n), () => say(tr('say.n1.lock'))); }
  }
  const out = { card: eff, h: band, notches: phrase.notches, end: null, voices };
  phrase.eff[s] = eff;
  if (s < 3) {
    const st = R.step(prev, eff);
    if (st.k === 'notch') phrase.notches++;
    else if (st.k === 'slack') {
      const had = phrase.notches; phrase.notches = 0;
      if (N.bow && had > 0 && !said[st.why]) { said[st.why] = 1; at(T(n), () => say(tr(st.why === 'early' ? 'say.early' : 'say.back'))); }
    }
    out.notches = phrase.notches;
    const v = phrase.notches, up = st.k === 'notch';
    at(T(n), () => { bowN = v; if (up) bowPulse = 1; });
    return out;
  }
  // the gold slot decides the phrase
  const notches = phrase.notches;
  if (card === 'sun' && phrase.eff[2] !== 'sun') {
    const tier = R.tierOf(notches), A = { notches, tier, figs: R.figures(phrase.eff), cards: phrase.eff.slice() };
    out.arc = tier; out.end = tier > lastTier ? (lastTier < 0 && tier === 0 ? 'fill' : 'build') : tier < lastTier ? 'drop' : 'fill';
    nextBand = tier >= 2 ? 2 : tier; lastTier = tier;
    const got = wishes.filter(w => w.left > 0 && R.grants(w, A));   // an Arc grants every wish it matches, once each
    for (const w of got) w.left--;
    if (!open()) finPending = true;
    at(T(n), () => land(A, got));
  } else if (N.n > 1 && card !== 'sun' && !said.open) { said.open = 1; at(T(n), () => say(tr('say.open'))); }
  at(T(n), () => { bowN = 0; });
  return out;
}
const VOICES = ['crackle', 'shimmer', 'bell', 'glass', 'wood', 'hum'];
const voiceList = () => VOICES.slice(0, Math.min(VOICES.length, granted()));

/* ---------- an Arc lands: it flies, it is named, the court flares; matching wishes are granted ---------- */
function land(A, got) {
  const b = L.bow, x1 = L.cx + (Math.random() - .5) * L.S * .7, y1 = L.top + (L.hy - L.top) * (.35 - .08 * A.tier);
  flights.push({ x0: b.x, y0: b.y, cx: (b.x + x1) / 2, cy: Math.max(L.top, y1 - 40 - 30 * A.tier), x1, y1, t0: now(), dur: 1.3 + .12 * A.tier, tier: A.tier });
  flare = Math.max(flare, .35 + .18 * A.tier);
  showName(A);
  if (got.length) {
    const t = now(); for (const w of got) w.gotAt = t;
    paintWishes(); lit = granted() / total();
    M.wake(M.bars()[M.bars().length - 1]?.card || 'sun', M.ac().currentTime + .35); Hap.go([10, 50, 14]);
    for (const _ of got) mir.queue.push(1);
    said.firstGrant = 1;
  } else Hap.go(8);
  if (A.tier >= 2) mir.queue.push(1);
  if (N.n === 1 && !said.land) { said.land = 1; say(tr('say.n1.land')); }
  if (N.n === 2 && !said.wish && said.arcs) { said.wish = 1; say(tr('say.n2.wish')); }
  said.arcs = (said.arcs || 0) + 1;
}
const longest = figs => figs.map(id => R.FIGURES.find(f => f.id === id)).sort((a, b) => b.seq.length - a.seq.length)[0];
function showName(A) {
  const f = longest(A.figs), tier = tr('tier.' + A.tier);
  nameEl.querySelector('b').textContent = f ? tr('fig.' + f.id) : N.bow ? tier : tr('arc');
  nameEl.querySelector('span').textContent = f ? f.num + (N.bow ? ' · ' + tier : '') : A.cards.map(c => R.CARDS[c].num).join('–');
  nameEl.className = ''; void nameEl.offsetWidth; nameEl.className = 'on t' + A.tier;
  clearTimeout(showName.h); showName.h = setTimeout(() => { nameEl.className = ''; }, Math.max(2600, M.BAR * 1000));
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
  const k = { 1: 'say.n1.lovers', 2: 'say.n2.star', 3: 'say.n3.bow', 4: 'say.n4.chariot' }[N.n];
  if (N.n === 1 && said.sunAsk && !said.sunDone) return say(tr('say.n1.sun'), { keep: true });
  if (N.n === 1 && (said.placed || again && said.land)) { if (again) say(tr('say.n1.lock')); return; }
  say(tr(k), { keep: N.n === 1 && !said.placed });
}
function discover(id) {
  const d = $('#disc');
  d.innerHTML = cardHTML(id); d.hidden = false; d.classList.remove('out'); void d.offsetWidth; d.classList.add('in');
  setTimeout(() => { d.classList.add('out'); setTimeout(() => { d.hidden = true; d.classList.remove('in', 'out'); }, 900); }, 5200);
}

/* ---------- wishes: a row of tokens under the top bar; hover or tap one for its name ---------- */
const wishName = w => w.k === 'fig' ? tr('fig.' + w.f) + ' · ' + R.FIGURES.find(f => f.id === w.f).num : tr('wish.t' + w.t);
function wishPic(w) {
  if (w.k === 'fig') return R.FIGURES.find(f => f.id === w.f).seq.map(id => `<i class="f-${R.fam(id)}">${O.svg(id)}</i>`).join('<em>›</em>');
  return `<svg class="tier" viewBox="0 0 28 18" aria-hidden="true"><path d="M3 15Q14 ${3 - 2 * w.t} 25 15"/></svg><u>${'•'.repeat(w.t + 1)}</u>`;
}
function paintWishes() {
  wishEl.innerHTML = ''; if (!N) return;
  wishes.forEach(w => {
    const b = document.createElement('button'); b.className = 'wish' + (w.left ? '' : ' done') + (w.gotAt && now() - w.gotAt < 2 ? ' got' : '');
    b.setAttribute('aria-label', wishName(w));
    b.innerHTML = `<span class="pic">${wishPic(w)}</span>` + (w.n > 1 ? `<span class="pips">${[...Array(w.n)].map((_, i) => `<i class="${i < w.n - w.left ? 'on' : ''}"></i>`).join('')}</span>` : '') + `<span class="tip">${wishName(w)}</span>`;
    b.onclick = () => { const was = b.classList.contains('open'); wishEl.querySelectorAll('.open').forEach(x => x.classList.remove('open')); if (!was) { b.classList.add('open'); clearTimeout(b.h); b.h = setTimeout(() => b.classList.remove('open'), 2800); } };
    wishEl.append(b);
  });
}

/* ---------- the hand ---------- */
let names = false;
const cardHTML = id => { const c = R.CARDS[id] || { num: '' };
  return `<span class="num">${c.num}</span>${O.svg(id)}<span class="nm">${tr('card.' + id)}</span>${names && c.chord ? `<span class="ch">${c.chord}</span>` : ''}`; };
const order = id => N.cards.indexOf(id);
function paintHand() {
  handEl.innerHTML = '';
  if (!N) return;
  hand.sort((a, b) => order(a.id) - order(b.id));
  for (const h of [...hand, { id: 'sun', k: 'sun' }]) {
    const b = document.createElement('button'); b.className = 'card f-' + R.fam(h.id) + (h.id === 'sun' ? ' sun' : '') + (h.fresh ? ' fresh' : ''); b.dataset.k = h.k; b.dataset.id = h.id;
    b.innerHTML = cardHTML(h.id); b.setAttribute('aria-label', tr('card.' + h.id)); handEl.append(b); h.fresh = false;
  }
}
function shake(el) { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
function place(s, k, id) {
  if (!canPlace(s)) return false;
  if (k !== 'sun') { const i = hand.findIndex(h => String(h.k) === String(k)); if (i < 0) return false; hand.splice(i, 1); }
  if (slots[s] && !auto[s]) back(slots[s]);
  slots[s] = id; auto[s] = false; placedPhrase = true; M.tick1(id); Hap.go(8, true); paintHand();
  if (N.n === 1 && id === 'lovers' && !said.placed) say.release();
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
  if (s >= 0 && slots[s] && !auto[s] && canPlace(s)) { back(slots[s]); slots[s] = null; Hap.go(6, true); paintHand(); }
});

/* ---------- layout ---------- */
let L = { W: 0, H: 0 };
function safe() { const s = getComputedStyle(probe); return { t: parseFloat(s.paddingTop) || 0, r: parseFloat(s.paddingRight) || 0, b: parseFloat(s.paddingBottom) || 0, l: parseFloat(s.paddingLeft) || 0 }; }
function resize() {
  const W = innerWidth, H = innerHeight, sf = safe(), D = Calmwell.grid('fine').D;
  C.resize(W, H, D);
  const dc = Math.min(devicePixelRatio || 1, 2); ov.width = Math.round(W * dc); ov.height = Math.round(H * dc); g2.setTransform(ov.width / W, 0, 0, ov.height / H, 0, 0);
  // the hand: as large as fits, overlapping like a held fan when the row is too wide
  const n = (N ? N.hand : 5) + 1, avail = W - sf.l - sf.r - 24, sunGap = 14, gap = 8, show = .55;
  let cw = clamp(H * .17, 72, 140) * .7, ovl = gap;
  if (n * cw + (n - 2) * gap + sunGap > avail) {
    ovl = (avail - n * cw - sunGap) / (n - 2);
    if (ovl < -cw * (1 - show)) { cw = (avail - sunGap) / (n - (n - 2) * (1 - show)); ovl = -cw * (1 - show); }
  }
  const ch = cw / .7, rs = document.documentElement.style;
  rs.setProperty('--ch', Math.round(ch) + 'px'); rs.setProperty('--cw', Math.round(cw) + 'px'); rs.setProperty('--ovl', Math.round(ovl) + 'px');
  const top = sf.t + 56 + (H > 520 ? 44 : 0), handTop = H - sf.b - (W < 600 ? 56 : 36) - ch - 14;
  const tall = H > W * 1.25, hy = top + (handTop - top) * (tall ? .36 : .4), S = Math.min(W / (tall ? 2.05 : 2.5), (hy - top) / .62);
  const span = handTop - hy, ry = clamp(span * .26, 40, 96), rx = Math.min(W * .34, 230, Math.max(span, ry * 2.2));
  const ring = { x: W / 2, y: hy + span * .55, rx, ry }, mh = clamp(ry * .78, 38, 70), mw = Math.round(mh * .7);
  const slotsP = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([a, b]) => ({ x: ring.x + a * rx, y: ring.y + b * ry }));
  const fh = ry * .8, feet = ring.y + ry * .22;
  L = { W, H, top, hy, S, cx: W / 2, ring, mw, mh, slots: slotsP, app: { x: W / 2, y: feet, h: fh }, bow: { x: W / 2, y: feet - fh * .4, w: Math.min(rx * .45, fh * .95) }, handTop };
  nameEl.style.top = Math.round(top + (hy - top) * .3) + 'px';
}

/* ---------- frame ---------- */
const U = { wake: new Float32Array(8), L: new Float32Array(32), LC: new Float32Array(24), ring: new Float32Array(4), glo: new Float32Array(4), app: new Float32Array(3) };
const LIGHTS = [1, 0, 2, 3, 6, 5, 4, 7];   // the order the court lights up in as wishes are granted
let shown = 0, last = now();
function frame() {
  M.tick();
  const tn = now(), dt = Math.min(.1, tn - last); last = tn;
  const th = M.heard(), active = !!N && intro.classList.contains('gone');
  if (active) {
    events.sort((a, b) => a.t - b.t); while (events.length && events[0].t <= th) events.shift().fn();
    // night one: the Sun waits on the gold slot until two Landings are granted; then the player lays it
    if (playing && N.autoSun) {
      if (granted() < N.autoSun) { if (!slots[3] && canPlace(3)) { slots[3] = 'sun'; auto[3] = true; } }
      else if (!said.sunAsk && !slots[3] && canPlace(3)) { said.sunAsk = 1; say(tr('say.n1.sun'), { keep: true }); }
    }
    stepMiracles(tn);
    bowPulse = Math.max(0, bowPulse - dt * 1.6);
  }
  litShown += (lit - litShown) * Math.min(1, dt * .8);
  flare = Math.max(0, flare - dt * .25);
  shown += ((active ? 1 : .55) - shown) * Math.min(1, dt * 1.2);
  const fin = finT ? clamp((tn - finT) / 4, 0, 1) : 0;
  // the court's lights: lit in turn as wishes are granted, and all flaring a little with each Arc
  U.wake.fill(0);
  if (active) LIGHTS.forEach((i, k) => { const v = Math.max(ease(clamp(litShown * 8 - k, 0, 1)), flare * .7, fin);
    U.wake[i] = v * (i < 3 ? .85 + .15 * Math.sin(tn * 9 + i * 2) * Math.sin(tn * 5.3 + i) : 1); });
  // screen lights: the bow, Arcs, miracles
  U.L.fill(0); let li = 0;
  const light = (x, y, r, i, c) => { if (li >= 8) return; U.L.set([x, y, r, i], li * 4); U.LC.set(c, li * 3); li++; };
  if (active && N.bow && bowN > 0) light(L.bow.x, L.bow.y, 30 + 8 * bowN, .12 * bowN, [.95, .62, .34]);
  for (const f of flights) { const u = clamp((tn - f.t0) / f.dur, 0, 1); if (u < 1) { const p = O.qpt(f, ease(u)); light(p[0], p[1], 14 + 6 * f.tier, .6 + .2 * f.tier, [1, .9, .7]); } }
  if (mir.cur) for (const it of mir.cur.items) { const p = mirPos(it, tn - mir.cur.t0); if (p && p.a > 0) light(p.x, p.y, mir.cur.kind === 'stars' ? 10 : 16, .5 * p.a, [1, .8, .55]); }
  const bf = active && M.T0 ? (th - M.T0) / M.BAR : 3;
  U.ring.set([L.ring.x, L.ring.y, L.ring.rx, L.ring.ry]); U.app.set([L.app.x, L.app.y, L.app.h]);
  C.draw({ time: tn, shown, hy: L.hy, S: L.S, cx: L.cx, dusk: active ? clamp(litShown * .75 + fin * .25, 0, 1) : 0,
    lift: active ? .1 * ease(clamp(litShown * 8 - 4, 0, 1)) + .01 * Math.sin(tn) : 0, ocul: fin, sweep: (((bf + 3) % 4 + 4) % 4) * Math.PI / 2,
    gold: active && (slots[3] === 'sun' || (committed[3]?.card === 'sun' && busy(3))) ? 1 : 0, ring: U.ring, glo: U.glo, wake: U.wake, L: U.L, LC: U.LC, app: U.app });
  g2.clearRect(0, 0, L.W, L.H);
  if (active) drawOverlay(tn, th, bf);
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
  // the circle
  const mark = playing ? nextFree() : -1, V = { ring: L.ring, mw: L.mw, mh: L.mh, sweep: (((bf + 3) % 4 + 4) % 4) * Math.PI / 2, names, t: tn, slots: [] };
  for (let s = 0; s < 4; s++) {
    const c = committed[s], held = busy(s), on = held && th >= T(c.n);
    const o = { x: L.slots[s].x, y: L.slots[s].y, card: held ? c.card : slots[s], lit: on && !!c.card, held: held && !c.card ? c.eff : null, auto: !held && auto[s] };
    if (!held && playing) o.closing = clamp(1 - (lockAt(s) - th - margin()) / .7, 0, 1);
    if (s === mark) o.mark = true;
    if (s === 3 && playing && (!slots[3] || auto[3]) && !held && canPlace(3)) { o.mark = true; o.markSun = true; }
    V.slots.push(o);
  }
  O.circle(g, V);
  if (N.bow) O.bow(g, L.bow.x, L.bow.y, L.bow.w, bowN, bowPulse);
  // Arcs in flight: up from the bow into the sky, fading as they arrive
  for (const f of flights) { const u = clamp((tn - f.t0) / f.dur, 0, 1), fd = clamp((tn - f.t0 - f.dur) / .8, 0, 1); if (fd < 1) O.arc(g, f, ease(u), Math.max(fd, u > .8 ? (u - .8) * 4 : 0)); }
  flights = flights.filter(f => tn - f.t0 < f.dur + .8);
  // miracles
  if (mir.cur) for (const it of mir.cur.items) { const p = mirPos(it, tn - mir.cur.t0); if (!p) continue;
    if (mir.cur.kind === 'stars') O.streak(g, p.tx, p.ty, p.x, p.y, .9); else O.lantern(g, p.x, p.y, p.a); }
}

/* ---------- nights ---------- */
function startNight(k) {
  N = R.NIGHTS[k - 1]; reset();
  save.open = Math.max(save.open, N.n); Calmwell.save('arcane', save); paintBookB();
  intro.classList.add('gone'); hud.classList.add('on'); endEl.hidden = true; nameEl.className = '';
  $('#count').textContent = tr('night', { n: N.n }) + ' · ' + tr('night.' + N.id);
  resize(); paintHand(); paintWishes(); ended = false; handEl.classList.remove('off'); wishEl.classList.remove('off');
  M.init().then(() => {
    M.start({ bpm: N.bpm, commit }); playing = true;
    if (N.n === 2) discover('star'); if (N.n === 4) discover('chariot');
    setTimeout(() => { if (N && N.n === k && playing) sayOpening(); }, 900);
  });
}
/* the finale: the music lands on its own, the court lights up fully, the World turns over */
function finale() {
  ended = true; playing = false; finT = now(); slots = [null, null, null, null]; handEl.classList.add('off'); wishEl.classList.add('off');
  say(tr('night.' + N.id));
  const n = N.n; setTimeout(() => { if (finT && N && N.n === n) showEnd(); }, 4200);
}
function showEnd() {
  if (!save.done.includes(N.n)) save.done.push(N.n);
  const nx = R.NIGHTS[N.n]; if (nx) save.open = Math.max(save.open, nx.n);
  Calmwell.save('arcane', save); paintNights(); paintBookB();
  $('#endTitle').textContent = tr('night.' + N.id);
  $('#endTxt').textContent = nx ? tr('end.opens', { n: nx.n }) : tr('end.last');
  $('#next').hidden = !nx;
  const w = $('#world'); w.innerHTML = `<div class="face back"></div><div class="face front">${O.svg('world')}<span class="nm">${tr('card.world')}</span></div>`;
  w.classList.remove('turn'); endEl.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => w.classList.add('turn')));
}
function toIntro() { M.stop(); playing = false; ended = true; finT = 0; N = null; endEl.hidden = true; say.clear(); intro.classList.remove('gone'); hud.classList.remove('on'); paintHand(); paintWishes(); }
$('#again').onclick = () => { M.stop(); startNight(N.n); };
$('#next').onclick = () => { M.stop(); startNight(N.n + 1); };
$('#toNights').onclick = toIntro;
$('#go').onclick = () => { const k = R.NIGHTS.find(n => !save.done.includes(n.n) && n.n <= save.open) || R.NIGHTS[Math.min(save.open, R.NIGHTS.length) - 1]; startNight(k.n); };
function paintNights() {
  const el = $('#nightsL'); el.innerHTML = '';
  if (!save.done.length) { el.hidden = true; return; } el.hidden = false;
  for (const n of R.NIGHTS) {
    const b = document.createElement('button');
    b.textContent = `${n.n} · ${tr('night.' + n.id)}`;
    b.classList.toggle('done', save.done.includes(n.n)); b.disabled = n.n > save.open; b.onclick = () => startNight(n.n); el.append(b);
  }
}
$('#names').onclick = () => { names = !names; $('#names').setAttribute('aria-pressed', String(names)); paintHand(); };

/* ---------- the book ---------- */
const unlocked = p => R.pageNight(p) <= save.open;
function paintBookB() { $('#bookB').classList.toggle('new', R.PAGES.some(p => unlocked(p) && !save.seen.includes(p))); }
function markSeen() { for (const p of R.PAGES) if (unlocked(p) && !save.seen.includes(p)) save.seen.push(p); Calmwell.save('arcane', save); paintBookB(); }
function paintBook() {
  const el = $('#pages'); el.innerHTML = '';
  for (const p of R.PAGES) {
    const s = document.createElement('section'), on = unlocked(p);
    s.className = on ? (save.seen.includes(p) ? '' : 'fresh') : 'locked';
    s.innerHTML = `<h3>${tr('page.' + p)}</h3>` + (on ? `<p>${tr('page.' + p + '.b')}</p>` : `<p class="small">${tr('locked', { n: R.pageNight(p) })}</p>`);
    el.append(s);
  }
}
tr.on(() => { paintNights(); paintHand(); paintWishes(); paintBook(); if (N) $('#count').textContent = tr('night', { n: N.n }) + ' · ' + tr('night.' + N.id); });
paintNights(); paintBookB();
resize(); addEventListener('resize', resize);
requestAnimationFrame(frame);
})();
