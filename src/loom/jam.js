/* Loom Jam: you composed the backing, now play over it on a real instrument. One chart scrolls right to left past a fixed
   now line: bar numbers, chords, then one part's notes as bricks on the rows of the song's scale (a brick is as long as the
   engine plays the note). Colour is time: warm light on a row is a note of the chord now (the root brighter), cool light is
   the next chord, coming. In the chart each chord lights its rows for as long as it lasts; in the wide left bar, which names
   the rows, the cool light flows in over the last two beats. An orb marks the note to land on (the next chord's third, or its
   root when it has none), in every octave: it rides in with the change, a ring closes on it, and it ripples as it arrives.
   Wide screens scroll right to left past keys on the left; tall ones let the notes fall onto keys at the bottom, like a
   piano roll. The keys play the part's sound (slide for the next one), also while "I'll play it" silences the part.
   The patterns of all five sit in a drawer at the bottom, opened by Patterns.
   Controls: the part (Lead, Chords, Arp, Bass), "I'll play it" (silences that part while in Jam), Keep, Fresh and Undo for
   what the keys played (by I'll play it; in portrait, in the gutter left of the keys) (Keep joins it to the part's slot; with "I'll play it" it replaces the slot), Key and My instrument (one
   popup, in the page), How (also in the page), and every instrument's patterns. Names are written for My instrument; the
   sound never changes.
   Built by the page: Loom.jamView(ctx) -> {measure, poll, light, draw, hide}. */
window.Loom = window.Loom || {};
Loom.jamView = ctx => {
const { E, tr, $, clamp, HUE, CREAM, INK, rgba, toneK, text, say, Hap, tname, rect, ORDER, g2, lx, M, ui } = ctx;
const TH = Loom.theory, PARTS = [4, 2, 3, 1], COOL = '#8fb4c8', PALE = '#e6f5ff', DARK = '#1b0f18', RIPPLE = .9;
const DEF = { 4: [62, 76], 2: [55, 74], 3: [67, 86], 1: [36, 55] };   // rows when the part is silent
const m12 = x => ((x % 12) + 12) % 12;
if (!PARTS.includes(ui.part)) ui.part = 4;
let C = null, G = null, lastChord = null, ripples = [];
const VERT = matchMedia('(max-aspect-ratio:23/20)'), presses = new Map(), ptrs = new Map();

/* ---------- controls ---------- */
for (const i of ORDER) {
  const g = document.createElement('div'); g.className = 'jg';
  const n = document.createElement('span'); n.className = 'nm'; n.dataset.t = 'tr.' + i;
  const sl = document.createElement('div'); sl.className = 'slots'; sl.append(...ctx.slotBtns(i));
  g.append(n, sl); $('#jPats').append(g);
}
$('#jPartB').onclick = () => ctx.popMenu($('#jPartB'), PARTS.map(tname), PARTS.indexOf(ui.part), k => {
  E.forget(ui.part); ui.part = PARTS[k]; ctx.saveUi(); M.apply(); Hap.go(5); });
/* Keep what the keys played into the part's slot: joined to it, or (I'll play it) in its place, as the part was yours alone */
$('#jKeepB').onclick = () => { if (!E.playing) { Hap.go(4); say(tr('keepPlay')); return; }
  const r = E.keep(ui.part, { replace: M.iplay }); Hap.go(r ? [8, 50, 12] : 4); if (!r) say(tr('keptNone')); };
$('#jFreshB').onclick = () => { E.forget(ui.part); Hap.go(5); say(tr('freshSaid')); };
$('#jUndoB').onclick = () => ctx.doUndo();
$('#jPlayB').onclick = () => { M.iplay = !M.iplay; M.apply(); Hap.go(5); say(tr(M.iplay ? 'iplayOn' : 'iplayOff', { t: tname(ui.part) })); };
$('#jPatB').onclick = () => { $('#jam').classList.toggle('pats'); Hap.go(4); };
/* the drawer closes on a tap anywhere else (the keys still play) */
addEventListener('pointerdown', e => { if ($('#jam').classList.contains('pats') && !e.target.closest('#jPats,#jPatB')) $('#jam').classList.remove('pats'); }, true);
function poll() {
  const p = $('#jPartB'), t = tname(ui.part); if (p.textContent !== t) p.textContent = t;
  const b = $('#jPlayB'), v = String(M.iplay); if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v);
  const k = $('#jKeepB'), inv = E.playing && E.take(ui.part).notes.length > 0; if (k.classList.contains('inv') !== inv) k.classList.toggle('inv', inv);
  const u = $('#jUndoB'), can = E.canUndo(); if (u.disabled === can) u.disabled = !can;
  const q = String($('#jam').classList.contains('pats')); if ($('#jPatB').getAttribute('aria-pressed') !== q) $('#jPatB').setAttribute('aria-pressed', q);
}
function measure() { C = rect($('#jChart')); }
function hide() { $('#jam').classList.remove('pats'); lastChord = null; ripples = []; }

/* ---------- the model for this frame. Two layouts, one vocabulary: lanes (one per scale note, low to high) and time.
   Wide: lanes are rows, time runs left to right, the keys are the left bar. Tall: lanes are columns, time runs up,
   the keys sit at the bottom ---------- */
function build() {
  if (!C || C.w < 40 || C.h < 60) return null;
  const s = E.song, S = s.metre * 4, mood = s.mood, key = s.key, ins = ctx.inst(), part = ui.part, c = E.clock();
  const a = E.playing ? c.abs : 0, V = VERT.matches;
  let head, keys, area, gx, gw, ly, lh, L, nowP;
  if (!V) {
    const LB = clamp(C.w * .2, 84, 230), HH = clamp(C.h * .17, C.h < 260 ? 40 : 54, 96);
    head = { x: C.x, y: C.y, w: LB - 4, h: HH }; keys = { x: C.x, y: C.y + HH, w: LB - 4, h: C.h - HH };
    gx = C.x + LB; gw = C.w - LB; area = { x: gx, y: C.y, w: gw, h: C.h }; ly = C.y + HH; lh = C.h - HH; L = gw; nowP = gx + gw * .1;
  } else {
    const HH = clamp(C.h * .1, 44, 72), KH = clamp(C.h * .15, 64, 120), GL = clamp(C.w * .17, 52, 96);
    head = { x: C.x, y: C.y, w: C.w, h: HH }; area = { x: C.x, y: C.y + HH, w: C.w, h: C.h - HH - KH };
    gx = C.x + GL; gw = C.w - GL; keys = { x: gx, y: C.y + C.h - KH, w: gw, h: KH }; ly = area.y; lh = area.h; L = area.h; nowP = area.y + area.h * .9;
  }
  const bars = clamp(L / 300, 1.5, 4), pps = L * .88 / (bars * S);
  const T = V ? t => nowP - (t - a) * pps : t => nowP + (t - a) * pps;
  const e0 = a - L * .1 / pps, e1 = a + L * .9 / pps, a0 = e0 - 1, a1 = e1 + 1;
  const ch = E.chart(part, a0, Math.max(a1, a + 16 * S));
  /* lanes: every scale note from the lowest to the highest note coming, one more each side, at least eight */
  const pcs = new Set(TH.scale(mood).map(iv => m12(7 + key + iv)));
  let lo = Infinity, hi = -Infinity; for (const n of ch.notes) for (const m of n.m) { if (m < lo) lo = m; if (m > hi) hi = m; }
  if (lo > hi) { lo = DEF[part][0] + key; hi = DEF[part][1] + key; }
  const ext = (m, d) => { do m += d; while (!pcs.has(m12(m))); return m; };
  const R = []; for (let m = lo; m <= hi; m++) if (pcs.has(m12(m))) R.push(m);
  if (!R.length) R.push(ext(lo, 1));
  R.unshift(ext(R[0], -1)); R.push(ext(R[R.length - 1], 1));
  while (R.length < 8) R.length % 2 ? R.push(ext(R[R.length - 1], 1)) : R.unshift(ext(R[0], -1));
  const idx = new Map(R.map((m, k) => [m, k])), lw = (V ? gw : lh) / R.length;
  /* lane k between two times; a point in a lane; a key */
  const span = V ? (k, t0, t1) => ({ x: gx + k * lw, y: T(t1), w: lw, h: T(t0) - T(t1) })
                 : (k, t0, t1) => ({ x: T(t0), y: ly + lh - (k + 1) * lw, w: T(t1) - T(t0), h: lw });
  const pt = V ? (k, t) => ({ x: gx + (k + .5) * lw, y: T(t) }) : (k, t) => ({ x: T(t), y: ly + lh - (k + .5) * lw });
  const keyR = V ? k => ({ x: gx + k * lw + 1, y: keys.y + 3, w: lw - 2, h: keys.h - 5 })
                 : k => ({ x: keys.x + 2, y: ly + lh - (k + 1) * lw + 1, w: keys.w - 4, h: lw - 2 });
  /* the chord now and the next one */
  const cc = ch.chords.find(x => x.s <= a && a < x.e) || ch.chords.find(x => x.s > a) || { s: a, e: a1, pad: E.chord() };   // in the count-in: the first one
  const nc = ch.chords.find(x => x.s > a && x.s > cc.s && x.pad !== cc.pad) || null;
  const la = nc ? clamp(1 - (nc.s - a) / 8, 0, 1) : 0;   // over the last two beats before the change
  const cp = TH.chordPcs(mood, cc.pad, key), np = nc ? TH.chordPcs(mood, nc.pad, key) : null;
  return { V, S, mood, key, ins, part, a, head, keys, area, gx, gw, ly, lh, L, nowP, pps, T, e0, e1, a0, a1, ch, R, idx, lw, span, pt, keyR, cc, nc, la, cp, np };
}

/* ---------- light layer: a dark sheet under the chart so it reads, warmer at the now line ---------- */
/* portrait: Keep, Fresh and Undo stand in the gutter left of the keys, below the now line */
let placed = '';
function place() {
  const el = $('#jKeep'), at = G && G.V ? [G.area.x, G.nowP + 8, G.gx - G.area.x - 6, G.keys.y + G.keys.h - G.nowP - 10].map(Math.round) : null, k = String(at);
  if (k === placed) return; placed = k;
  if (at) Object.assign(el.style, { left: at[0] + 'px', top: at[1] + 'px', width: at[2] + 'px', height: at[3] + 'px' });
  else el.removeAttribute('style');
}
function light() {
  G = build(); place(); if (!G) return;
  const { V, head, keys, area, nowP } = G;
  lx.fillStyle = 'rgba(24,15,12,.82)'; lx.fillRect(keys.x, keys.y, keys.w, keys.h); if (!V) lx.fillRect(head.x, head.y, head.w, head.h);
  lx.fillStyle = 'rgba(18,11,10,.72)'; lx.fillRect(area.x, area.y, area.w, area.h);
  const g = V ? lx.createLinearGradient(0, nowP + 40, 0, nowP - 120) : lx.createLinearGradient(nowP - 40, 0, nowP + 120, 0);
  g.addColorStop(0, 'rgba(204,79,33,0)'); g.addColorStop(.25, 'rgba(204,79,33,.16)'); g.addColorStop(1, 'rgba(204,79,33,0)');
  lx.fillStyle = g; if (V) lx.fillRect(area.x, nowP - 120, area.w, 160); else lx.fillRect(nowP - 40, area.y, 160, area.h);
}

/* light along time: from the earlier end (left, or bottom when tall) to the later one */
function glowT(r, col, from, to) {
  if (r.w <= 0 || r.h <= 0) return;
  const g = G.V ? g2.createLinearGradient(0, r.y + r.h, 0, r.y) : g2.createLinearGradient(r.x, 0, r.x + r.w, 0);
  g.addColorStop(0, rgba(col, from)); g.addColorStop(1, rgba(col, to));
  g2.fillStyle = g; g2.beginPath(); g2.roundRect(r.x, r.y, r.w, r.h, Math.min(5, r.h / 3, r.w / 3)); g2.fill();
}
/* the part of a key nearest the chart, a fraction f of it */
const chartSide = (r, f) => G.V ? { x: r.x, y: r.y, w: r.w, h: r.h * f } : { x: r.x + r.w * (1 - f), y: r.y, w: r.w * f, h: r.h };
const inset = (r, a, b) => G.V ? { x: r.x + a, y: r.y + b, w: r.w - 2 * a, h: r.h - 2 * b } : { x: r.x + b, y: r.y + a, w: r.w - 2 * b, h: r.h - 2 * a };
const ring = (x, y, r, alpha, w) => { g2.strokeStyle = rgba(PALE, alpha); g2.lineWidth = w; g2.beginPath(); g2.arc(x, y, r, 0, Math.PI * 2); g2.stroke(); };
/* the note to land on: a pale core in a cool halo */
function orb(x, y, r, alpha) {
  const g = g2.createRadialGradient(x, y, 0, x, y, r * 3.2);
  g.addColorStop(0, rgba(PALE, alpha)); g.addColorStop(.3, rgba(COOL, .6 * alpha)); g.addColorStop(1, rgba(COOL, 0));
  g2.fillStyle = g; g2.beginPath(); g2.arc(x, y, r * 3.2, 0, Math.PI * 2); g2.fill();
  g2.fillStyle = rgba(PALE, alpha); g2.beginPath(); g2.arc(x, y, r * .85, 0, Math.PI * 2); g2.fill();
}
/* a line across the lanes at a time (and across the gutter, when tall) */
function across(t, col, w = 1, from) {
  const p = Math.round(G.T(t)); g2.fillStyle = col;
  if (G.V) g2.fillRect(from ?? G.gx, p, G.gx + G.gw - (from ?? G.gx), w); else g2.fillRect(p, from ?? G.ly, w, G.ly + G.lh - (from ?? G.ly));
}

/* ---------- the keys: tap or slide to hear the part's sound ---------- */
function keyAt(x, y) {
  if (!G) return null;
  for (let k = 0; k < G.R.length; k++) { const r = G.keyR(k); if (x >= r.x - 1 && x < r.x + r.w + 1 && y >= r.y - 1 && y < r.y + r.h + 1) return G.R[k]; }
  return null;
}
function sound(m) {
  const sn = Loom.sound; if (!sn || !sn.ac) return;
  if (sn.ac.state === 'suspended') sn.ac.resume();
  const part = ui.part, beat = 60 / E.song.bpm;
  sn.play(part, part === 2 ? [m] : m, sn.ac.currentTime + .005, { dur: beat * (part === 2 ? 2 : 1) });
  presses.set(m, -1); Hap.go(4); E.capture(part, m);
}
{ const el = $('#jChart');
  el.addEventListener('pointerdown', e => { const m = keyAt(e.clientX, e.clientY); if (m == null) return;
    e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (_) {} ptrs.set(e.pointerId, m); sound(m); });
  el.addEventListener('pointermove', e => { if (!ptrs.has(e.pointerId)) return; const m = keyAt(e.clientX, e.clientY);
    if (m != null && m !== ptrs.get(e.pointerId)) { ptrs.set(e.pointerId, m); sound(m); } });
  const up = e => ptrs.delete(e.pointerId); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); }

/* ---------- sharp layer ---------- */
function draw(t) {
  if (!G) return;
  const { V, S, mood, key, ins, part, a, head, keys, area, gx, gw, ly, lh, L, nowP, pps, T, e0, e1, a0, a1, ch, R, idx, lw, span, pt, keyR, cc, nc, la, cp, np } = G;
  const name = m => TH.noteName(mood, m, key, ins, false), cname = p => TH.chordName(mood, p, key, ins);
  g2.lineCap = 'butt';
  /* the head: the chord now (or the count-in), the next */
  const fh = V ? clamp(head.h * .46, 16, 30) : clamp(Math.min(head.h * .42, head.w * .2), 15, 40);
  const hx = V ? head.x + 6 : head.x + head.w / 2, hy = head.y + head.h * (V ? .48 : .4), al = V ? 'left' : 'center';
  if (a < 0 && E.playing) text(String(Math.floor((a + S) / 4) + 1), hx, head.y + head.h * .45, fh * 1.3, CREAM, al, .04);
  else {
    text(cname(cc.pad), hx, hy, fh, CREAM, al, .04);
    if (nc) { const nf = clamp(fh * .45, 10, 15), col = rgba(la > 0 ? COOL : INK, .55 + .45 * la);
      if (V) text(tr('nextC', { c: cname(nc.pad) }), head.x + head.w - 6, hy, nf, col, 'right', .08);
      else text(tr('nextC', { c: cname(nc.pad) }), hx, hy + fh * .5 + 9, nf, col, 'center', .08); }
  }
  /* the keys: the chord now lit warm (the root brightest), the next one flowing in cool, the orb on the note to land on */
  const fs = V ? clamp(Math.min(lw * .42, keys.h * .26), 10, 22) : clamp(lw * .52, 10, 26), orbR = clamp(lw * .2, 3, 7), flow = la * la * (3 - 2 * la);
  R.forEach((m, k) => {
    const r = keyR(k), pc = m12(m), inC = cp.pcs.includes(pc), root = pc === cp.root, coming = np && np.pcs.includes(pc);
    if (V) { g2.fillStyle = rgba(INK, .05); g2.beginPath(); g2.roundRect(r.x, r.y, r.w, r.h, 4); g2.fill(); }
    if (inC) { glowT(r, HUE.glow, root ? .3 : .1, root ? .72 : .36);
      g2.fillStyle = rgba(CREAM, .95); if (root) { if (V) g2.fillRect(r.x + 2, r.y + r.h - 3, r.w - 4, 3); else g2.fillRect(r.x, r.y + 1, 3, r.h - 2); } }
    if (coming && flow > 0) glowT(chartSide(r, flow), COOL, (inC ? .25 : .2) + .45 * flow, 0);   // also over a note that stays: it is in both
    let p = presses.get(m); if (p === -1) presses.set(m, p = t);
    if (p != null) { const f = (t - p) / .6; if (f >= 1) presses.delete(m); else glowT(r, CREAM, .55 * (1 - f) * (1 - f), .2 * (1 - f)); }
    const tc = inC ? CREAM : rgba(coming && flow > 0 ? PALE : INK, .5 + (coming ? .4 * flow : 0));
    if (V) text(name(m), r.x + r.w / 2, r.y + r.h * .68, fs, tc, 'center', 0);
    else text(name(m), r.x + r.w * .45, r.y + r.h / 2, fs, tc, 'center', .04);
    if (np && pc === np.land) { if (V) orb(r.x + r.w / 2, r.y + r.h * .26, orbR, .3 + .7 * la); else orb(r.x + r.w * .82, r.y + r.h / 2, orbR, .3 + .7 * la); }
  });
  g2.fillStyle = rgba(INK, .18); if (V) g2.fillRect(gx - 2, area.y, 1, area.h); else g2.fillRect(gx - 2, area.y, 1, area.h);
  /* the chart */
  g2.save(); g2.beginPath(); g2.rect(area.x, area.y, area.w, area.h); g2.clip();
  for (let k = 0; k <= R.length; k++) { g2.fillStyle = rgba(INK, .06); if (V) g2.fillRect(Math.round(gx + k * lw), ly, 1, lh); else g2.fillRect(gx, Math.round(ly + lh - k * lw), gw, 1); }
  if (!V) { g2.fillStyle = rgba(INK, .14); g2.fillRect(gx, Math.round(ly), gw, 1); }
  /* each chord lights its lanes for as long as it lasts: warm now, cool while coming */
  for (const c of ch.chords) {
    if (c.e <= a) continue; const s0 = Math.max(c.s, e0), s1 = Math.min(c.e, e1); if (s1 <= s0) continue;
    const on = c === cc && c.s <= a, soon = c === nc ? la : 0, p = TH.chordPcs(mood, c.pad, key), al2 = on ? .26 : .13 + .15 * soon;
    const d = 1.5 / pps;
    R.forEach((m, k) => { const pc = m12(m); if (!p.pcs.includes(pc)) return; const f = pc === p.root ? 1.6 : 1;
      glowT(inset(span(k, s0 + d, s1 - d), 1, 0), on ? HUE.glow : COOL, al2 * f, al2 * f * .25); });
  }
  /* bars and beats; bar numbers */
  const gr = E.grid(), lp = E.loop(part);
  for (let k = gr.bS + Math.ceil((a0 - gr.bS) / 4) * 4; k <= a1; k += 4) {
    const bar = ((k - gr.bS) % S + S) % S === 0, n = (((Math.round((k - lp.O) / S)) % lp.N) + lp.N) % lp.N + 1;   // the bar of the part's loop
    if (bar) { across(k, rgba(INK, .34), 1, V ? area.x : area.y);
      if (k >= 0) { if (V) text(String(n), gx + gw - 5, T(k) - 8, 11, rgba(INK, .6), 'right', .1); else text(String(n), T(k) + 6, area.y + (ly - area.y) * .17, 11, rgba(INK, .6), 'left', .1); } }
    else across(k, rgba(INK, .08));
  }
  /* chords: a tick where each starts and its name, in the head row (wide) or the gutter (tall); the one sounding bright */
  for (const c of ch.chords) {
    if (c.e <= a0 || c.s > a1) continue;
    const now = c === cc && c.s <= a, col = now ? CREAM : rgba(c === nc ? COOL : INK, c === nc ? .5 + .5 * la : .62), nmC = cname(c.pad);
    const tick = now ? rgba(HUE.glow, .9) : rgba(INK, .4);
    if (!V) {
      const hh = ly - area.y, cf = clamp(hh * .25, 12, 18), x0 = Math.max(T(c.s), gx), x1 = T(c.e);
      if (c.s > a0) { g2.fillStyle = tick; g2.fillRect(Math.round(T(c.s)), area.y + hh * .4, 2, hh * .55); }
      if (x0 === gx && x1 - gx < nmC.length * cf * .62 + 14) continue;   // a chord leaving on the left: no room for its name
      text(nmC, x0 + 7, area.y + hh * .66, cf, col, 'left', .04);
    } else {
      const GL = gx - area.x, cf = clamp((GL - 10) / (nmC.length * .6), 9, 15), yb = Math.min(T(c.s), nowP), ye = T(c.e);
      if (c.s > a0 && T(c.s) < nowP) { g2.fillStyle = tick; g2.fillRect(area.x, Math.round(T(c.s)) - 1, GL - 4, 2); }
      if (yb - ye < cf * 1.6 + 6) continue;   // a chord leaving at the bottom: no room for its name
      text(nmC, area.x + 4, yb - cf * .8 - 4, cf, col, 'left', 0);
    }
  }
  /* the notes as bricks, named when there is room. Past the now line a brick burns out: lit at the line, fading to nothing */
  const bf = clamp((V ? Math.min(lw * .45, 15) : lw * .45), 9, 15), pad = Math.max(1, Math.min(4, lw * .1));
  const fade = (V ? area.y + area.h - nowP : nowP - gx) * .95;
  const burn = V ? g2.createLinearGradient(0, nowP, 0, nowP + fade) : g2.createLinearGradient(nowP, 0, nowP - fade, 0);
  burn.addColorStop(0, rgba(CREAM, .95)); burn.addColorStop(.3, toneK(part, .45, 1.25)); burn.addColorStop(1, toneK(part, 0));
  /* a brick split at the line: the part still coming, the part gone */
  const ahead = r => V ? { x: r.x, y: r.y, w: r.w, h: Math.min(r.y + r.h, nowP) - r.y } : { x: Math.max(r.x, nowP), y: r.y, w: r.x + r.w - Math.max(r.x, nowP), h: r.h };
  const gone = r => V ? { x: r.x, y: Math.max(r.y, nowP), w: r.w, h: r.y + r.h - Math.max(r.y, nowP) } : { x: r.x, y: r.y, w: Math.min(r.x + r.w, nowP) - r.x, h: r.h };
  const sparks = [];
  g2.save(); g2.beginPath(); g2.rect(gx, ly, gw, lh); g2.clip();
  for (const n of ch.notes) { if (n.e < a0 || n.s > a1) continue;
    const now = n.s <= a && a < n.e;
    for (const m of n.m) { const k = idx.get(m); if (k == null) continue;
      const r = inset(span(k, n.s, n.e), pad, 1); if (V) { if (r.h < 3) { r.y -= (3 - r.h) / 2; r.h = 3; } } else if (r.w < 3) r.w = 3;
      const f = ahead(r), p = gone(r);
      if (p.w > 0 && p.h > 0) { g2.fillStyle = burn; g2.fillRect(p.x, p.y, p.w, p.h); }
      if (f.w <= 0 || f.h <= 0) continue;
      g2.fillStyle = now ? rgba(CREAM, .95) : toneK(part, .8, 1.25); g2.fillRect(f.x, f.y, f.w, f.h);
      if (now && E.playing) sparks.push(V ? [f.x + f.w / 2, nowP, f.w] : [nowP, f.y + f.h / 2, f.h]);
      const tc = rgba(DARK, .9);
      if (V) { if (f.w >= bf * 1.1 && f.h >= bf + 6) text(name(m), f.x + f.w / 2, f.y + f.h - bf * .5 - 4, bf, tc, 'center', 0); }
      else if (f.w >= Math.max(16, bf * 1.5) && f.h >= 11) text(name(m), f.x + 4, f.y + f.h / 2, bf, tc, 'left', .02); }
  }
  g2.restore();
  /* where to land: an orb at each change of chord, riding in; a ring closes on the next one */
  let prev = null;
  for (const c of ch.chords) {
    const changed = prev !== null && c.pad !== prev; prev = c.pad;
    if (!changed || c.s <= a || c.s > a1) continue;
    const land = TH.chordPcs(mood, c.pad, key).land, next = c === nc, tt = c.s - (orbR + 3) / pps;
    R.forEach((m, k) => { if (m12(m) !== land) return; const q = pt(k, tt);
      orb(q.x, q.y, orbR, next ? .65 + .35 * la : .45);
      if (next && la > 0) ring(q.x, q.y, orbR * (1.4 + 4 * (1 - la)), .8 * la, 1.5); });
  }
  /* it ripples as it arrives; a key you play sends a spark up its lane */
  if (!E.playing) { lastChord = null; ripples = []; }
  else if (a >= 0) {
    if (lastChord !== null && cc.pad !== lastChord && !ctx.still) ripples.push({ t, pc: cp.land });
    lastChord = cc.pad;
  }
  ripples = ripples.filter(r => t - r.t < RIPPLE);
  for (const r of ripples) { const f = (t - r.t) / RIPPLE, al3 = (1 - f) * (1 - f);
    R.forEach((m, k) => { if (m12(m) !== r.pc) return; const q = pt(k, a);
      glowT(inset(span(k, a, a + L * .6 * Math.sqrt(f) / pps), 1, 0), COOL, .5 * al3, 0);
      for (const d of [0, .18]) { const u = f - d; if (u > 0) ring(q.x, q.y, orbR + 46 * (1 - (1 - u) * (1 - u)), al3, 2); } });
  }
  for (const [m, p] of presses) { const k = idx.get(m); if (k == null || p < 0) continue; const f = (t - p) / .6; if (f >= 1) continue;
    glowT(inset(span(k, a, a + L * .35 * Math.sqrt(f) / pps), 1, 0), CREAM, .45 * (1 - f), 0); }
  /* now */
  g2.fillStyle = rgba(CREAM, E.playing ? .9 : .45);
  if (V) g2.fillRect(gx, Math.round(nowP) - 1, gw, 2); else g2.fillRect(Math.round(nowP) - 1, area.y, 2, area.h);
  /* where a sounding note meets the line, it glows */
  for (const [x, y, s] of sparks) { const rr = s * .9 + 6, g = g2.createRadialGradient(x, y, 0, x, y, rr);
    g.addColorStop(0, rgba(CREAM, .75)); g.addColorStop(.4, rgba(HUE.glow, .35)); g.addColorStop(1, rgba(HUE.glow, 0));
    g2.fillStyle = g; g2.beginPath(); g2.arc(x, y, rr, 0, Math.PI * 2); g2.fill(); }
  g2.restore();
}
return { measure, poll, light, draw, hide };
};
