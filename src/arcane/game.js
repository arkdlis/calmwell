/* Arcane: the page. Nights, the circle and its locks, the hand, wonders and their wishes, light, miracles, teaching,
   the book and the finale. Rules in rules.js, the band in music.js, the court in court.js, the sharp layer in overlay.js.
   Times: the music's clock (audio time); "heard" is that minus the output latency, and everything seen follows it. */
(() => {
const $ = s => document.querySelector(s);
const R = Arcane.rules, M = Arcane.music, C = Arcane.court, O = Arcane.overlay;
const tr = Calmwell.i18n(Arcane.STRINGS);
const say = Calmwell.line($('#line'));
const save = Calmwell.load('arcane', { done: [], stars: {}, seen: [], open: 1 });
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = x => x * x * (3 - 2 * x), TAU = Math.PI * 2;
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
Calmwell.menu($('#cog'), { app: 'arcane', hap: Hap, pixel: 'fine', onPixel: () => resize() });
Calmwell.homeTitle($('#brand'));
Calmwell.panel($('#howB'), $('#how'));
Calmwell.panel($('#bookB'), $('#book'), v => { if (v) { paintBook(); markSeen(); } });
if (!C.init(cv)) { $('#nogl').style.display = 'grid'; intro.remove(); cv.remove(); return; }

/* ---------- night state ---------- */
let N = null, playing = false, ended = false;
let slots, auto, committed, phrase, band, nextBand, lastTier, wonders, aim, glow, glowShown, events, flights, song, nightArcs;
let mir, glints, bowN, bowPulse, finPending, finT, said, idle, placedPhrase;
const T = n => M.T0 + n * M.BAR;
const at = (t, fn) => events.push({ t, fn });
const sleeping = () => wonders.filter(w => !w.awake);
const firstSleeping = () => wonders.findIndex(w => !w.awake);
const woken = () => wonders.filter(w => w.awake).length;

N = R.NIGHTS[0]; reset(); N = null;
function reset() {
  slots = [null, null, null, null]; auto = [false, false, false, false]; committed = [null, null, null, null];
  phrase = { eff: [], notches: 0 }; band = 0; nextBand = 0; lastTier = -1;
  wonders = N.wonders.map(w => ({ ...w, times: w.times || 1, need: w.times || 1, awake: false, byWish: false, wakeT: 0, sc: R.WONDERS[w.w].sc }));
  aim = -1; glow = 0; glowShown = 0; events = []; flights = []; song = []; nightArcs = [];
  mir = { queue: [], cur: null, n: 0 }; glints = []; bowN = 0; bowPulse = 0; finPending = false; finT = 0; said = {}; idle = 0; placedPhrase = false;
}

/* ---------- the circle: which bar each slot plays next, and whether it can still take a card ---------- */
const slotOf = n => (n + 3) & 3;                      // bar 0 is a gold bar holding the Sun, so the light starts at the top
function nextOcc(s) { const n0 = M.bars().length; return n0 + ((s - slotOf(n0)) + 4) % 4; }
const lockAt = s => T(nextOcc(s)) - 2 * M.SX;          // half a beat before its bar
const margin = () => .3 + (M.ac()?.outputLatency || 0);
const busy = s => { const c = committed[s]; return !!c && M.heard() < T(c.n + 1); };
const canPlace = s => playing && !busy(s) && lockAt(s) - M.heard() > margin();
function nextFree() {
  let best = -1, bn = 1e9;
  for (let s = 0; s < 3; s++) if (!slots[s] && canPlace(s)) { const n = nextOcc(s); if (n < bn) { bn = n; best = s; } }
  return best;
}

/* the game's answer when a bar locks (music.js calls it half a beat before bar n) */
function commit(n) {
  const s = slotOf(n), voices = voiceList();
  if (n === 0) { committed[3] = { card: 'sun', eff: 'sun', n: 0 }; return { card: 'sun', h: 0, notches: 0, voices }; }
  if (finPending) { finPending = false; at(T(n), finale); return { card: 'sun', h: band, notches: 0, fin: true, voices }; }
  const prev = M.bars()[n - 1].card, card = slots[s], eff = card || prev;
  slots[s] = null; auto[s] = false; committed[s] = { card, eff, n };
  if (s === 0) {
    band = nextBand; phrase = { eff: [], notches: 0 };
    if (!placedPhrase && n > 4) { if (++idle >= 3) { idle = 0; at(T(n), () => sayOpening(true)); } } else idle = 0;
    placedPhrase = false;
    if (said.firstWake && !said.lock && N.n === 1) { said.lock = 1; at(T(n), () => say(tr('say.n1.lock'))); }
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
    song.push({ card: eff });
    return out;
  }
  // the gold slot decides the phrase
  const notches = phrase.notches;
  if (card === 'sun' && phrase.eff[2] !== 'sun') {
    const tier = R.tierOf(notches), A = { notches, tier, light: Math.max(1, notches), figs: R.figures(phrase.eff), cards: phrase.eff.slice() };
    out.arc = tier; out.end = tier > lastTier ? (lastTier < 0 && tier === 0 ? 'fill' : 'build') : tier < lastTier ? 'drop' : 'fill';
    nextBand = tier >= 2 ? 2 : tier; lastTier = tier;
    const tgt = target(A);
    nightArcs.push(A); song.push({ card: eff, arc: tier });
    at(T(n), () => launch(A, tgt));
  } else {
    song.push({ card: eff });
    if (N.n > 1 && card !== 'sun' && !said.open) { said.open = 1; at(T(n), () => say(tr('say.open'))); }
  }
  at(T(n), () => { bowN = 0; });
  return out;
}
const VOICE = { brazierL: 'crackle', brazierC: 'crackle', brazierR: 'crackle', braziers: 'crackle', fountain: 'shimmer', statues: 'hum', obelisk: 'bell', urns: 'wood', lanterns: 'glass' };
const voiceList = () => [...new Set(wonders.filter(w => w.awake).map(w => VOICE[w.w]))];

/* ---------- Arcs, wishes, light ---------- */
function target(A) {
  const c = wonders.map((w, i) => i).filter(i => !wonders[i].awake && R.grants(wonders[i].wish, A));
  if (!c.length) return -1;
  return c.includes(aim) ? aim : c[0];
}
function launch(A, tgt) {
  const b = L.bow, flight = 1.5 + .15 * A.tier;
  let x1, y1, fade = false;
  if (tgt >= 0) [x1, y1] = wpos(tgt);
  else if (N.light && firstSleeping() >= 0) { const k = firstSleeping(), [wx, wy] = wworld(k); x1 = L.cx + wx * L.S; y1 = L.hy - wy * L.S * glowFill(); }
  else { x1 = L.cx + (Math.random() - .5) * L.S * .6; y1 = L.hy - L.S * (.7 + .1 * A.tier); fade = true; }
  const top = Math.max(L.top + 10, Math.min(b.y, y1) - (50 + 45 * A.tier));
  flights.push({ x0: b.x, y0: b.y, cx: (b.x + x1) / 2, cy: top, x1, y1, t0: now(), dur: flight, tier: A.tier, fade, done: false });
  if (N.n === 1 && !said.land) { said.land = 1; say(tr('say.n1.land')); }
  if (N.n === 2 && !said.wish && said.arcs) { said.wish = 1; say(tr('say.n2.wish')); }
  if (N.n === 3 && !said.light && said.arcs) { said.light = 1; say(tr('say.n3.light')); }
  if (N.n === 3 && !said.aim && said.arcs >= 3 && sleeping().length > 1) { said.aim = 1; say(tr('say.aim')); }
  said.arcs = (said.arcs || 0) + 1;
  setTimeout(() => arrive(A, tgt), flight * 1000);
}
function arrive(A, tgt) {
  if (ended || !playing) return;
  if (tgt >= 0 && !wonders[tgt].awake) { const w = wonders[tgt]; w.need--; if (w.need <= 0) wake(tgt, true); else Hap.go(8); }
  if (aim === tgt) aim = -1;
  if (N.light) { glow += A.light;
    while (glow >= R.LIGHT) { const k = firstSleeping(); if (k < 0) { glow = 0; break; } glow -= R.LIGHT; wake(k, false); } }
  if (A.tier >= 2) mir.queue.push(1);
}
function wake(k, byWish) {
  const w = wonders[k]; if (w.awake) return;
  w.awake = true; w.byWish = byWish; w.wakeT = now(); w.need = 0;
  const cur = M.bars()[M.bars().length - 1]?.card || 'sun';
  M.wake(cur, M.ac().currentTime + .05); Hap.go([10, 50, 14]);
  mir.queue.push(1); said.firstWake = 1;
  if (aim === k) aim = -1;
  if (!sleeping().length) finPending = true;
}
const glowFill = () => clamp(glowShown / R.LIGHT, 0, 1);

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
  d.innerHTML = cardHTML(id, true); d.hidden = false; d.classList.remove('out'); void d.offsetWidth; d.classList.add('in');
  setTimeout(() => { d.classList.add('out'); setTimeout(() => { d.hidden = true; d.classList.remove('in', 'out'); }, 900); }, 5200);
}

/* ---------- the hand ---------- */
let names = false;
const cardHTML = (id, big) => { const c = R.CARDS[id] || { num: '' };
  return `<span class="num">${c.num}</span>${O.svg(id)}<span class="nm">${tr('card.' + id)}</span>${names && c.chord ? `<span class="ch">${c.chord}</span>` : ''}`; };
function paintHand() {
  handEl.innerHTML = '';
  if (!N) return;
  for (const id of [...N.cards, 'sun']) {
    const b = document.createElement('button'); b.className = 'card f-' + R.fam(id) + (id === 'sun' ? ' sun' : ''); b.dataset.id = id;
    b.innerHTML = cardHTML(id); b.setAttribute('aria-label', tr('card.' + id)); handEl.append(b);
  }
}
function shake(el) { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
function place(s, id) {
  slots[s] = id; auto[s] = false; placedPhrase = true; M.tick1(id); Hap.go(8, true);
  if (N.n === 1 && id === 'lovers' && !said.placed) say.release();
  said.placed = 1;
  if (id === 'sun' && said.sunAsk && !said.sunDone) { said.sunDone = 1; say.release(); }
}
function tapCard(id, el) {
  if (!playing) return;
  if (id === 'sun') { if (slots[3] === 'sun' && !auto[3]) return shake(el); if (!canPlace(3)) return shake(el); auto[3] = false; return place(3, 'sun'); }
  const s = nextFree(); if (s < 0) { shake(el); if (!said.full) { said.full = 1; say(tr('say.full')); } return; }
  place(s, id);
}
/* tap, or drag onto a chosen slot */
let drag = null;
handEl.addEventListener('pointerdown', e => {
  const el = e.target.closest('.card'); if (!el || !playing) return;
  e.preventDefault(); drag = { el, id: el.dataset.id, x: e.clientX, y: e.clientY, on: false, pid: e.pointerId };
  el.setPointerCapture?.(e.pointerId);
});
addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.pid) return;
  if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 10) { drag.on = true; const d = $('#drag'); d.className = 'card ghost f-' + R.fam(drag.id); d.innerHTML = cardHTML(drag.id); d.hidden = false; }
  if (drag.on) { const d = $('#drag'); d.style.transform = `translate(${e.clientX - d.offsetWidth / 2}px,${e.clientY - d.offsetHeight / 2}px)`; drag.over = hitSlot(e.clientX, e.clientY); }
});
const endDrag = e => {
  if (!drag || e.pointerId !== drag.pid) return;
  const d = drag; drag = null; $('#drag').hidden = true;
  if (!d.on) { if (e.type === 'pointerup') tapCard(d.id, d.el); return; }
  const s = hitSlot(e.clientX, e.clientY);
  if (s < 0) return;
  if (!canPlace(s)) return shake(d.el);
  place(s, d.id);
};
addEventListener('pointerup', endDrag); addEventListener('pointercancel', endDrag);
function hitSlot(x, y) {
  let best = -1, bd = 1e9;
  L.slots.forEach((p, s) => { const d = Math.hypot((x - p.x) / L.mw, (y - p.y) / L.mh); if (d < bd) { bd = d; best = s; } });
  return bd < .9 ? best : -1;
}
/* the overlay: tap a laid card to take it back, tap a wonder to aim the next Arc at it */
ov.addEventListener('pointerdown', e => {
  if (!playing) return;
  const s = hitSlot(e.clientX, e.clientY);
  if (s >= 0) { if (slots[s] && canPlace(s)) { slots[s] = null; auto[s] = false; Hap.go(6, true); } return; }
  let best = -1, bd = 34;
  wonders.forEach((w, i) => { if (w.awake) return; const [x, y] = sigilPos(i), d = Math.hypot(e.clientX - x, e.clientY - y); if (d < bd) { bd = d; best = i; } });
  if (best >= 0) { aim = aim === best ? -1 : best; Hap.go(6, true); }
});

/* ---------- layout ---------- */
let L = { W: 0, H: 0 };
function safe() { const s = getComputedStyle(probe); return { t: parseFloat(s.paddingTop) || 0, r: parseFloat(s.paddingRight) || 0, b: parseFloat(s.paddingBottom) || 0, l: parseFloat(s.paddingLeft) || 0 }; }
function resize() {
  const W = innerWidth, H = innerHeight, sf = safe(), D = Calmwell.grid('fine').D;
  C.resize(W, H, D);
  const dc = Math.min(devicePixelRatio || 1, 2); ov.width = Math.round(W * dc); ov.height = Math.round(H * dc); g2.setTransform(ov.width / W, 0, 0, ov.height / H, 0, 0);
  const top = sf.t + 56, ch = clamp(Math.min(H * .14, (W - sf.l - sf.r - 40) / 5 / .7), 60, 108), cw = Math.round(ch * .7);
  handEl.style.setProperty('--ch', Math.round(ch) + 'px'); handEl.style.setProperty('--cw', cw + 'px');
  const handTop = H - sf.b - 36 - ch - 14;
  const tall = H > W * 1.25, hy = top + (handTop - top) * (tall ? .36 : .4), S = Math.min(W / (tall ? 2.05 : 2.5), (hy - top) / .62);
  const span = handTop - hy, ry = clamp(span * .26, 40, 96), rx = Math.min(W * .34, 230, Math.max(span, ry * 2.2));
  const ring = { x: W / 2, y: hy + span * .55, rx, ry }, mh = clamp(ry * .78, 38, 70), mw = Math.round(mh * .7);
  const slotsP = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([a, b]) => ({ x: ring.x + a * rx, y: ring.y + b * ry }));
  const fh = ry * .8, feet = ring.y + ry * .22;
  L = { W, H, top, hy, S, cx: W / 2, ring, mw, mh, slots: slotsP, app: { x: W / 2, y: feet, h: fh }, bow: { x: W / 2, y: feet - fh * .4, w: Math.min(rx * .45, fh * .95) }, handTop };
}
const wworld = k => { const w = wonders[k], sc = w.sc.length === 3 ? 1 : 0; return C.WC[w.sc[sc]]; };
const wpos = k => { const [x, y] = wworld(k); return [L.cx + x * L.S, L.hy - y * L.S]; };
const sigilPos = k => { const [x, y] = wpos(k), w = wonders[k].w; return [x, Math.max(L.top + 16, y - (w === 'obelisk' ? 22 : w === 'statues' ? L.S * .22 : 30))]; };

/* ---------- frame ---------- */
const U = { wake: new Float32Array(8), L: new Float32Array(32), LC: new Float32Array(24), ring: new Float32Array(4), glo: new Float32Array(4), app: new Float32Array(3) };
let shown = 0, last = now();
function frame() {
  M.tick();
  const tn = now(), dt = Math.min(.1, tn - last); last = tn;
  const th = M.heard(), active = !!N && intro.classList.contains('gone');
  if (active) {
    events.sort((a, b) => a.t - b.t); while (events.length && events[0].t <= th) events.shift().fn();
    // night one: the Sun waits on the gold slot until two braziers are awake; then the player lays it
    if (playing && N.autoSun) {
      if (woken() < N.autoSun) { if (!slots[3] && canPlace(3)) { slots[3] = 'sun'; auto[3] = true; } }
      else if (!said.sunAsk && !slots[3] && canPlace(3)) { said.sunAsk = 1; say(tr('say.n1.sun'), { keep: true }); }
    }
    stepMiracles(tn);
    glowShown += (glow - glowShown) * Math.min(1, dt * 1.5);
    bowPulse = Math.max(0, bowPulse - dt * 1.6);
  }
  shown += ((active ? 1 : .55) - shown) * Math.min(1, dt * 1.2);
  // wonders' light
  U.wake.fill(0);
  if (active) wonders.forEach(w => { if (!w.awake) return; const k = ease(clamp((tn - w.wakeT) / 1.6, 0, 1));
    for (const i of w.sc) U.wake[i] = Math.max(U.wake[i], k * (i < 3 ? .85 + .15 * Math.sin(tn * 9 + i * 2) * Math.sin(tn * 5.3 + i) : 1)); });
  const lan = active ? wonders.find(w => w.w === 'lanterns' && w.awake) : null;
  // screen lights: the bow, Arcs, miracles
  U.L.fill(0); let li = 0;
  const light = (x, y, r, i, c) => { if (li >= 8) return; U.L.set([x, y, r, i], li * 4); U.LC.set(c, li * 3); li++; };
  if (active && N.bow && bowN > 0) light(L.bow.x, L.bow.y, 30 + 8 * bowN, .12 * bowN, [.95, .62, .34]);
  for (const f of flights) { const u = clamp((tn - f.t0) / f.dur, 0, 1); if (u < 1) { const p = O.qpt(f, ease(u)); light(p[0], p[1], 14 + 6 * f.tier, .6 + .2 * f.tier, [1, .9, .7]); } }
  if (mir.cur) for (const it of mir.cur.items) { const p = mirPos(it, tn - mir.cur.t0); if (p && p.a > 0) light(p.x, p.y, mir.cur.kind === 'stars' ? 10 : 16, .5 * p.a, [1, .8, .55]); }
  const bf = active && M.T0 ? (th - M.T0) / M.BAR : 3;
  const fin = finT ? clamp((tn - finT) / 4, 0, 1) : 0;
  U.ring.set([L.ring.x, L.ring.y, L.ring.rx, L.ring.ry]); U.app.set([L.app.x, L.app.y, L.app.h]);
  const gk = active && N.light ? firstSleeping() : -1;
  if (gk >= 0) { const [wx, wy] = wworld(gk); U.glo.set([wx, wy, glowFill(), 1]); } else U.glo.fill(0);
  C.draw({ time: tn, shown, hy: L.hy, S: L.S, cx: L.cx, dusk: active ? clamp(woken() / Math.max(1, wonders.length) * .75 + fin * .25, 0, 1) : 0,
    lift: lan ? .1 * ease(clamp((tn - lan.wakeT) / 8, 0, 1)) + .01 * Math.sin(tn) : 0, ocul: fin, sweep: (((bf + 3) % 4 + 4) % 4) * Math.PI / 2,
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
  // wonders' sigils
  wonders.forEach((w, i) => { const a = w.awake ? 1 - clamp((tn - w.wakeT) / 1.2, 0, 1) : 1; if (a <= 0) return;
    const [x, y] = sigilPos(i); O.sigil(g, w, x, y, { alpha: a, aim: aim === i, names, label: tr('w.' + w.w) }); });
  // the glints falling stars left in the water
  for (const p of glints) { const a = .35 + .3 * Math.sin(tn * 2 + p.x); g.fillStyle = `rgba(255,237,199,${a})`; g.fillRect(p.x - 1, p.y, 2, 1); }
  // the circle
  const mark = playing ? nextFree() : -1, V = { ring: L.ring, mw: L.mw, mh: L.mh, sweep: (((bf + 3) % 4 + 4) % 4) * Math.PI / 2, names, t: tn, slots: [] };
  for (let s = 0; s < 4; s++) {
    const c = committed[s], held = busy(s), lit = held && th >= T(c.n);
    const o = { x: L.slots[s].x, y: L.slots[s].y, card: held ? c.card : slots[s], lit: lit && !!c.card, held: held && !c.card ? c.eff : null, auto: !held && auto[s] };
    if (!held && playing) o.closing = clamp(1 - (lockAt(s) - th - margin()) / .7, 0, 1);
    if (s === mark && !slots[s]) o.mark = true;
    if (s === 3 && playing && !slots[3] && !held && canPlace(3)) { o.mark = true; o.markSun = true; }
    V.slots.push(o);
  }
  O.circle(g, V);
  if (N.bow) O.bow(g, L.bow.x, L.bow.y, L.bow.w, bowN, bowPulse);
  // Arcs in flight
  for (const f of flights) { const u = clamp((tn - f.t0) / f.dur, 0, 1), fd = clamp((tn - f.t0 - f.dur) / .8, 0, 1); if (fd < 1) O.arc(g, f, ease(u), f.fade ? Math.max(fd, u > .8 ? (u - .8) * 4 : 0) : fd); }
  flights = flights.filter(f => tn - f.t0 < f.dur + .8);
  // miracles
  if (mir.cur) for (const it of mir.cur.items) { const p = mirPos(it, tn - mir.cur.t0); if (!p) continue;
    if (mir.cur.kind === 'stars') O.streak(g, p.tx, p.ty, p.x, p.y, .9); else O.lantern(g, p.x, p.y, p.a); }
  // the finale's mosaic on the water
  if (finT) { const k = clamp((tn - finT - .8) / 3, 0, 1), top = L.hy + 14;
    g.save(); g.globalAlpha = .9; O.mosaic(g, nightArcs, { x: L.W * .1, y: top, w: L.W * .8, h: (L.ring.y - L.ring.ry - top) - 8 }, k); g.restore(); }
}

/* ---------- nights ---------- */
function startNight(k) {
  N = R.NIGHTS[k - 1]; reset();
  save.open = Math.max(save.open, N.n); Calmwell.save('arcane', save); paintBookB();
  intro.classList.add('gone'); hud.classList.add('on'); endEl.hidden = true;
  $('#count').textContent = tr('night', { n: N.n }) + ' · ' + tr('night.' + N.id);
  paintHand(); ended = false; handEl.classList.remove('off');
  M.init().then(() => {
    M.start({ bpm: N.bpm, commit }); playing = true;
    if (N.n === 2) discover('star'); if (N.n === 4) discover('chariot');
    setTimeout(() => { if (N.n === k && playing) sayOpening(); }, 900);
  });
}
function finale() {
  ended = true; playing = false; finT = now(); slots = [null, null, null, null]; aim = -1; handEl.classList.add('off');
  say(tr('night.' + N.id));
  const seq = song.slice(-36);
  setTimeout(() => { if (finT && N) M.replay(seq, showEnd); }, 3600);
}
function showEnd() {
  const stars = wonders.filter(w => w.byWish).length;
  if (!save.done.includes(N.n)) save.done.push(N.n);
  if (N.stars) save.stars[N.n] = Math.max(save.stars[N.n] || 0, stars);
  const nx = R.NIGHTS[N.n]; if (nx) save.open = Math.max(save.open, nx.n);
  Calmwell.save('arcane', save); paintNights(); paintBookB();
  $('#endTitle').textContent = tr('night.' + N.id);
  $('#endTxt').textContent = nx ? tr('end.opens', { n: nx.n }) : tr('end.last');
  $('#endStars').textContent = N.stars ? (stars ? tr.n('end.stars', stars) : tr('end.nostars')) : '';
  $('#next').hidden = !nx;
  const w = $('#world'); w.innerHTML = `<div class="face back"></div><div class="face front">${O.svg('world')}<span class="nm">${tr('card.world')}</span></div>`;
  w.classList.remove('turn'); endEl.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => w.classList.add('turn')));
}
function toIntro() { M.stop(); playing = false; ended = true; finT = 0; N = null; endEl.hidden = true; say.clear(); intro.classList.remove('gone'); hud.classList.remove('on'); paintHand(); }
$('#again').onclick = () => { M.stop(); startNight(N.n); };
$('#next').onclick = () => { M.stop(); startNight(N.n + 1); };
$('#toNights').onclick = toIntro;
$('#go').onclick = () => { const k = R.NIGHTS.find(n => !save.done.includes(n.n) && n.n <= save.open) || R.NIGHTS[Math.min(save.open, R.NIGHTS.length) - 1]; startNight(k.n); };
function paintNights() {
  const el = $('#nightsL'); el.innerHTML = '';
  if (!save.done.length) { el.hidden = true; return; } el.hidden = false;
  for (const n of R.NIGHTS) {
    const b = document.createElement('button'), st = save.stars[n.n] || 0;
    b.textContent = `${n.n} · ${tr('night.' + n.id)}${st ? ' ' + '✦'.repeat(st) : ''}`;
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
tr.on(() => { paintNights(); paintHand(); paintBook(); if (N) $('#count').textContent = tr('night', { n: N.n }) + ' · ' + tr('night.' + N.id); });
paintNights(); paintBookB();
resize(); addEventListener('resize', resize);
requestAnimationFrame(frame);
})();
