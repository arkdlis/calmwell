/* Loom Jam: you composed the backing, now play over it on a real instrument. One chart scrolls right to left past a fixed
   now line: bar numbers, chords, then one part's notes as bricks on the rows of the song's scale (a brick is as long as the
   engine plays the note). A wide left bar names the rows and says what to play now: the current chord's notes lit (the root
   more), the next chord's notes outlined in a cool colour over the last two beats before it, and a diamond on the note to land
   on (the next chord's third, or its root when it has none).
   Controls: the part (Lead, Chords, Arp, Bass), "I'll play it" (silences that part while in Jam), Key and My instrument (one
   popup, in the page), and every instrument's patterns. Names are written for My instrument; the sound never changes.
   Built by the page: Loom.jamView(ctx) -> {measure, poll, light, draw, hide}. */
window.Loom = window.Loom || {};
Loom.jamView = ctx => {
const { E, tr, $, clamp, HUE, CREAM, INK, rgba, toneK, text, say, Hap, tname, rect, ORDER, g2, lx, M, ui } = ctx;
const TH = Loom.theory, PARTS = [4, 2, 3, 1], COOL = '#8fb4c8', DARK = '#1b0f18';
const DEF = { 4: [62, 76], 2: [55, 74], 3: [67, 86], 1: [36, 55] };   // rows when the part is silent
const m12 = x => ((x % 12) + 12) % 12;
if (!PARTS.includes(ui.part)) ui.part = 4;
let C = null, G = null;

/* ---------- controls ---------- */
for (const i of ORDER) {
  const g = document.createElement('div'); g.className = 'jg';
  const n = document.createElement('span'); n.className = 'nm'; n.dataset.t = 'tr.' + i;
  const sl = document.createElement('div'); sl.className = 'slots'; sl.append(...ctx.slotBtns(i));
  g.append(n, sl); $('#jPats').append(g);
}
$('#jPartB').onclick = () => ctx.popMenu($('#jPartB'), PARTS.map(tname), PARTS.indexOf(ui.part), k => {
  ui.part = PARTS[k]; ctx.saveUi(); M.apply(); Hap.go(5); });
$('#jPlayB').onclick = () => { M.iplay = !M.iplay; M.apply(); Hap.go(5); say(tr(M.iplay ? 'iplayOn' : 'iplayOff', { t: tname(ui.part) })); };
$('#jPatB').onclick = () => { $('#jam').classList.toggle('pats'); Hap.go(4); };
function poll() {
  const p = $('#jPartB'), t = tname(ui.part); if (p.textContent !== t) p.textContent = t;
  const b = $('#jPlayB'), v = String(M.iplay); if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v);
  const q = String($('#jam').classList.contains('pats')); if ($('#jPatB').getAttribute('aria-pressed') !== q) $('#jPatB').setAttribute('aria-pressed', q);
}
function measure() { C = rect($('#jChart')); }
function hide() { $('#jam').classList.remove('pats'); }

/* ---------- the model for this frame: geometry, rows, notes, chords ---------- */
function build() {
  if (!C || C.w < 40 || C.h < 60) return null;
  const s = E.song, S = s.metre * 4, mood = s.mood, key = s.key, ins = ctx.inst(), part = ui.part, c = E.clock();
  const a = E.playing ? c.abs : 0;
  const LB = clamp(C.w * .2, 84, 230), HH = clamp(C.h * .17, C.h < 260 ? 40 : 54, 96), gx = C.x + LB, gw = C.w - LB, top = C.y, bot = C.y + C.h, ny = top + HH;
  const bars = clamp(gw / 300, 1.5, 4), pps = gw * .88 / (bars * S), nowX = gx + gw * .1, X = k => nowX + (k - a) * pps;
  const a0 = a - (nowX - gx) / pps - 1, a1 = a + (gx + gw - nowX) / pps + 1;
  const ch = E.chart(part, a0, Math.max(a1, a + 16 * S));
  /* rows: every scale note from the lowest to the highest note coming, one more each side, at least eight */
  const pcs = new Set(TH.scale(mood).map(iv => m12(7 + key + iv)));
  let lo = Infinity, hi = -Infinity; for (const n of ch.notes) for (const m of n.m) { if (m < lo) lo = m; if (m > hi) hi = m; }
  if (lo > hi) { lo = DEF[part][0] + key; hi = DEF[part][1] + key; }
  const ext = (m, d) => { do m += d; while (!pcs.has(m12(m))); return m; };
  const R = []; for (let m = lo; m <= hi; m++) if (pcs.has(m12(m))) R.push(m);
  if (!R.length) R.push(ext(lo, 1));
  R.unshift(ext(R[0], -1)); R.push(ext(R[R.length - 1], 1));
  while (R.length < 8) R.length % 2 ? R.push(ext(R[R.length - 1], 1)) : R.unshift(ext(R[0], -1));
  const idx = new Map(R.map((m, k) => [m, k])), rh = (bot - ny) / R.length, rowY = k => bot - (k + 1) * rh;
  /* the chord now and the next one */
  const cc = ch.chords.find(x => x.s <= a && a < x.e) || { s: a, e: a1, pad: E.chord() };
  const nc = ch.chords.find(x => x.s > a && x.pad !== cc.pad) || null;
  const la = nc ? clamp(1 - (nc.s - a) / 8, 0, 1) : 0;   // over the last two beats before the change
  const cp = TH.chordPcs(mood, cc.pad, key), np = nc ? TH.chordPcs(mood, nc.pad, key) : null;
  /* the note to land on: in the octave nearest what the part is playing now */
  let ref = R[R.length >> 1];
  for (const n of ch.notes) { if (n.s > a) break; ref = n.m[0]; }
  let land = -1; if (np) { let bd = 1e9; R.forEach((m, k) => { if (m12(m) === np.land && Math.abs(m - ref) < bd) { bd = Math.abs(m - ref); land = k; } }); }
  return { S, mood, key, ins, part, a, LB, HH, gx, gw, top, bot, ny, pps, nowX, X, a0, a1, ch, R, idx, rh, rowY, cc, nc, la, cp, np, land };
}

/* ---------- light layer: a dark sheet under the chart so it reads; the chord's rows glow in the left bar ---------- */
function light() {
  G = build(); if (!G) return;
  const { gx, gw, top, bot, LB, R, rh, rowY, cp } = G;
  lx.fillStyle = 'rgba(24,15,12,.82)'; lx.fillRect(C.x, top, LB - 4, bot - top);
  lx.fillStyle = 'rgba(18,11,10,.72)'; lx.fillRect(gx, top, gw, bot - top);
  const g = lx.createLinearGradient(G.nowX - 40, 0, G.nowX + 120, 0); g.addColorStop(0, 'rgba(204,79,33,0)'); g.addColorStop(.25, 'rgba(204,79,33,.16)'); g.addColorStop(1, 'rgba(204,79,33,0)');
  lx.fillStyle = g; lx.fillRect(G.nowX - 40, top, 160, bot - top);
  R.forEach((m, k) => { const pc = m12(m); if (!cp.pcs.includes(pc)) return;
    lx.fillStyle = rgba(HUE.glow, pc === cp.root ? .42 : .24); lx.fillRect(C.x, rowY(k) + 1, LB - 4, rh - 2); });
}

/* ---------- sharp layer ---------- */
function draw() {
  if (!G) return;
  const { S, mood, key, ins, part, a, LB, HH, gx, gw, top, bot, ny, X, a0, a1, ch, R, idx, rh, rowY, cc, nc, la, cp, np, land } = G;
  const name = m => TH.noteName(mood, m, key, ins, false), cname = p => TH.chordName(mood, p, key, ins);
  g2.lineCap = 'butt';
  /* the left bar: the chord now (or the count-in), the next; one row per scale note */
  const lx0 = C.x, fh = clamp(Math.min(HH * .42, LB * .2), 15, 40);
  if (a < 0 && E.playing) text(String(Math.floor((a + S) / 4) + 1), lx0 + LB / 2, top + HH * .45, fh * 1.3, CREAM, 'center', .04);
  else {
    text(cname(cc.pad), lx0 + LB / 2, top + HH * .4, fh, CREAM, 'center', .04);
    if (nc) text(tr('nextC', { c: cname(nc.pad) }), lx0 + LB / 2, top + HH * .4 + fh * .5 + 9, clamp(fh * .42, 10, 15), rgba(la > 0 ? COOL : INK, .55 + .45 * la), 'center', .08);
  }
  const fs = clamp(rh * .52, 10, 26), lxL = lx0 + LB * .36, lxI = lx0 + LB * .68, lxD = lx0 + LB * .86;
  R.forEach((m, k) => {
    const y = rowY(k), cy = y + rh / 2, pc = m12(m), inC = cp.pcs.includes(pc), root = pc === cp.root;
    text(name(m), lxL, cy, fs, inC ? CREAM : rgba(INK, .5), 'center', .04);
    if (inC) { g2.beginPath(); g2.arc(lxI, cy, Math.min(rh * .2, 6) * (root ? 1.25 : 1), 0, Math.PI * 2); g2.fillStyle = rgba(root ? CREAM : HUE.glow, .9); g2.fill(); }
    if (np && la > 0 && np.pcs.includes(pc)) {   // coming in the next chord: a thin cool outline, never a fill
      g2.strokeStyle = rgba(COOL, .85 * la); g2.lineWidth = 1.2; g2.strokeRect(Math.round(lx0) + 2.5, Math.round(y) + 1.5, Math.round(LB - 9), Math.round(rh) - 3);
      g2.beginPath(); g2.arc(lxI, cy, Math.min(rh * .2, 6) + 3, 0, Math.PI * 2); g2.stroke(); }
    if (k === land) { const d = Math.min(rh * .26, 8); g2.beginPath(); g2.moveTo(lxD, cy - d); g2.lineTo(lxD + d, cy); g2.lineTo(lxD, cy + d); g2.lineTo(lxD - d, cy); g2.closePath();
      g2.fillStyle = rgba(COOL, .35 + .6 * la); g2.fill(); }
  });
  g2.fillStyle = rgba(INK, .18); g2.fillRect(gx - 2, top, 1, bot - top);
  /* the chart */
  g2.save(); g2.beginPath(); g2.rect(gx, top, gw, bot - top); g2.clip();
  for (let k = 0; k <= R.length; k++) { g2.fillStyle = rgba(INK, .06); g2.fillRect(gx, Math.round(bot - k * rh), gw, 1); }
  g2.fillStyle = rgba(INK, .14); g2.fillRect(gx, Math.round(ny), gw, 1);
  const gr = E.grid();
  for (let k = gr.bS + Math.ceil((a0 - gr.bS) / 4) * 4; k <= a1; k += 4) {
    const x = Math.round(X(k)), bar = ((k - gr.bS) % S + S) % S === 0;
    if (bar) { g2.fillStyle = rgba(INK, .34); g2.fillRect(x, top, 1, bot - top);
      const n = gr.bN + Math.round((k - gr.bS) / S) + 1; if (n >= 1) text(String(n), x + 6, top + HH * .17, 11, rgba(INK, .6), 'left', .1); }
    else { g2.fillStyle = rgba(INK, .08); g2.fillRect(x, ny, 1, bot - ny); }
  }
  /* chords: a tick where each starts, its name; the one sounding bright */
  const cf = clamp(HH * .25, 12, 18), cy = top + HH * .66;
  for (const c of ch.chords) { const x0 = Math.max(X(c.s), gx), x1 = X(c.e); if (x1 <= gx || x0 > gx + gw) continue;
    const now = c === cc || (c.s <= a && a < c.e);
    if (c.s > a0) { g2.fillStyle = now ? rgba(HUE.glow, .9) : rgba(INK, .4); g2.fillRect(Math.round(X(c.s)), top + HH * .4, 2, HH * .55); }
    const nmC = cname(c.pad); if (x0 === gx && x1 - gx < nmC.length * cf * .62 + 14) continue;   // a chord leaving on the left: no room for its name
    text(nmC, x0 + 7, cy, cf, now ? CREAM : rgba(c === nc ? COOL : INK, c === nc ? .5 + .5 * la : .62), 'left', .04); }
  /* the notes as bricks, named when there is room */
  const bf = clamp(rh * .45, 9, 15), pad = Math.max(1, Math.min(4, rh * .1));
  for (const n of ch.notes) { const x0 = X(n.s), x1 = X(n.e); if (x1 < gx || x0 > gx + gw) continue;
    const now = n.s <= a && a < n.e, past = n.e <= a, w = Math.max(3, x1 - x0 - 2);
    for (const m of n.m) { const k = idx.get(m); if (k == null) continue; const y = rowY(k) + pad, h = rh - 2 * pad;
      g2.fillStyle = now ? rgba(CREAM, .95) : past ? toneK(part, .28) : toneK(part, .8, 1.25); g2.fillRect(x0 + 1, y, w, h);
      if (w >= Math.max(16, bf * 1.5) && h >= 11) text(name(m), x0 + 5, y + h / 2, bf, past ? rgba(INK, .45) : rgba(DARK, .9), 'left', .02); }
  }
  /* now */
  g2.fillStyle = rgba(CREAM, E.playing ? .9 : .45); g2.fillRect(Math.round(G.nowX) - 1, top, 2, bot - top);
  g2.restore();
}
return { measure, poll, light, draw, hide };
};
