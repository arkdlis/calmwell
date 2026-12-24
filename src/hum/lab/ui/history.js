/* The pitch history: every stage of the engine over the last seconds, on a note grid.
   Store keeps slim copies of the readings; HistoryView draws a store on a canvas (the lab's big plot and
   the toy's small one share one store). */

import { C, fit, FONT } from './canvas.js';
import { noteName, pc } from '../../engine/notes.js';

export class Store {
  constructor(seconds = 14) { this.items = []; this.seconds = seconds; }
  push(r) {
    this.items.push({
      t: r.t, tEnd: r.tEnd, db: r.db, raw: r.raw ? r.raw.midi : null, clar: r.clarity, gate: r.gate,
      med: r.median ?? null, guard: r.guarded ?? null, oct: !!r.octaveHeld, held: !!r.held, sm: r.smooth ?? null,
      note: r.note ?? null, locked: !!r.locked, lockAt: r.lockAt, lockLatency: r.lockLatency, onset: r.onset, muted: !!r.muted
    });
    const cut = r.tEnd - this.seconds;
    if (this.items[0].tEnd < cut - 2) this.items.splice(0, this.items.findIndex(x => x.tEnd >= cut));
  }
  clear() { this.items.length = 0; }
}

export const SERIES = {
  raw: 'Raw pitch', rejected: 'Gated out', median: 'Median', smooth: 'Smoothed', note: 'Matched note', level: 'Level', marks: 'Onset → lock'
};

export class HistoryView {
  constructor(cv, store, { seconds = 6, compact = false } = {}) { Object.assign(this, { cv, store, seconds, compact }); }

  /* o: {lo, hi (MIDI), notes (highlighted), key, tolerance, floorDb, gateDb, show: {series: bool}} */
  draw(o) {
    const g = fit(this.cv), { w, h } = g, items = this.store.items, show = o.show || {};
    if (!w || !h) return;
    const L = 34, strip = this.compact || show.level === false ? 0 : 26, top = 6, ph = h - top - strip - 14;
    const now = items.length ? items[items.length - 1].tEnd : 0, t0 = now - this.seconds;
    const X = t => L + (t - t0) / this.seconds * (w - L - 4);
    const Y = m => top + (o.hi - m) / (o.hi - o.lo) * ph;
    const inView = m => m != null && m >= o.lo - .5 && m <= o.hi + .5;
    g.font = FONT; g.textBaseline = 'middle';

    // the note grid: scale notes stronger, names where there is room
    const step = ph / (o.hi - o.lo), scale = new Set((o.notes || []).map(pc));
    for (let m = Math.ceil(o.lo); m <= o.hi; m++) {
      const inScale = !scale.size || scale.has(pc(m)), y = Math.round(Y(m)) + .5;
      g.strokeStyle = inScale ? '#8a795c40' : '#8a795c18'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(L, y); g.lineTo(w, y); g.stroke();
      const label = inScale && (step >= 11 || pc(m) === o.key || (step >= 6 && pc(m) % 12 === 0));
      if (label) { g.fillStyle = pc(m) === o.key ? C.glow : C.rule; g.fillText(noteName(m), 2, y); }
    }
    // seconds
    g.fillStyle = C.rule;
    for (let s = Math.ceil(t0); s <= now; s++) {
      const x = X(s); g.fillRect(x, top + ph + 2, 1, 4);
    }
    g.fillText('−' + this.seconds + ' s', L, top + ph + 10);

    if (!items.length) return;
    const vis = items.filter(it => it.tEnd >= t0);

    // matched note band (± tolerance)
    if (show.note !== false) {
      const tol = (o.tolerance || 50) / 100;
      for (let i = 1; i < vis.length; i++) {
        const it = vis[i];
        if (it.note == null || !inView(it.note)) continue;
        g.fillStyle = it.locked ? '#9a935066' : '#9a935026';
        const x0 = X(vis[i - 1].t), x1 = X(it.t);
        g.fillRect(x0, Y(it.note + tol), x1 - x0 + .5, Y(it.note - tol) - Y(it.note + tol));
      }
    }
    // raw detections: bright when they pass the gate, faint when gated out
    if (show.raw !== false) for (const it of vis) {
      if (it.raw == null || !inView(it.raw)) continue;
      const ok = it.gate === 'voiced';
      if (!ok && show.rejected === false) continue;
      g.fillStyle = ok ? C.cream : C.rule;
      g.globalAlpha = ok ? .35 + .65 * Math.max(0, (it.clar - .5) * 2) : .3;
      g.fillRect(X(it.t) - 1, Y(it.raw) - 1, 2, 2);
    }
    g.globalAlpha = 1;
    // median
    if (show.median !== false) line(g, vis, it => it.med, X, Y, C.rose, 1, inView);
    // octave guard holding a jump back
    g.strokeStyle = C.plum; g.lineWidth = 1.5;
    for (const it of vis) if (it.oct && inView(it.guard)) { const x = X(it.t), y = Y(it.raw ?? it.guard); g.beginPath(); g.moveTo(x - 3, y - 3); g.lineTo(x + 3, y + 3); g.moveTo(x + 3, y - 3); g.lineTo(x - 3, y + 3); g.stroke(); }
    // smoothed pitch, dimmer while held over a dropout
    if (show.smooth !== false) {
      line(g, vis, it => it.held ? null : it.sm, X, Y, C.glow, 2, inView);
      g.globalAlpha = .4; line(g, vis, it => it.held ? it.sm : null, X, Y, C.glow, 2, inView); g.globalAlpha = 1;
    }
    // muted while a reference tone plays
    g.fillStyle = '#a8627f22';
    for (let i = 1; i < vis.length; i++) if (vis[i].muted) g.fillRect(X(vis[i - 1].t), top, X(vis[i].t) - X(vis[i - 1].t) + .5, ph);

    // onset and lock marks
    if (show.marks !== false && !this.compact) {
      const seen = new Set();
      for (const it of vis) {
        if (it.onset != null && !seen.has(it.onset) && it.onset >= t0) {
          seen.add(it.onset);
          const x = Math.round(X(it.onset)) + .5;   // when the sound started; pitch is drawn at each window's centre
          g.strokeStyle = C.ember; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(x, top); g.lineTo(x, top + ph); g.stroke(); g.setLineDash([]);
        }
        if (it.lockLatency != null) {
          const x = X(it.tEnd), y = top + 8;   // when the lock was known: the gap to the onset line is the latency
          g.fillStyle = C.glow; g.beginPath(); g.moveTo(x, y + 5); g.lineTo(x - 4, y - 2); g.lineTo(x + 4, y - 2); g.fill();
          g.fillText(Math.round(it.lockLatency * 1000) + ' ms', x + 6, y);
        }
      }
    }

    // level strip: dB, with the gate line
    if (strip) {
      const y0 = h - strip, dbY = db => y0 + strip - Math.max(0, Math.min(1, (db + 90) / 90)) * (strip - 2);
      for (let i = 1; i < vis.length; i++) {
        const it = vis[i];
        g.fillStyle = it.gate === 'voiced' ? '#cc4f21aa' : it.gate === 'unclear' ? '#c97b6b66' : '#8a795c55';
        const x0 = X(vis[i - 1].t), x1 = X(it.t), y = dbY(it.db);
        g.fillRect(x0, y, x1 - x0 + .5, y0 + strip - y);
      }
      const gy = Math.round(dbY(o.floorDb + o.gateDb)) + .5;
      g.strokeStyle = C.ink; g.globalAlpha = .5; g.beginPath(); g.moveTo(L, gy); g.lineTo(w, gy); g.stroke(); g.globalAlpha = 1;
      g.fillStyle = C.rule; g.fillText('level', 2, y0 + strip / 2);
    }
  }
}

function line(g, items, f, X, Y, color, width, inView) {
  g.strokeStyle = color; g.lineWidth = width; g.lineJoin = 'round';
  g.beginPath();
  let pen = false;
  for (const it of items) {
    const m = f(it);
    if (!inView(m)) { pen = false; continue; }
    const x = X(it.t), y = Y(m);
    if (pen) g.lineTo(x, y); else g.moveTo(x, y);
    pen = true;
  }
  g.stroke();
}
