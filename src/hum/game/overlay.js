/* What must read at a glance, drawn sharp over the dither: two aiming squares ahead of the ship, a mark on what a call
   would reach, the bursts where they land, and two streaks behind the ship while it is fast. */

import { PROPS } from './world.js';

const LIFE = 1.6, INK = '237,226,190', GLOW = '255,226,150', DARK = '23,18,14', TAU = Math.PI * 2;

export class Overlay {
  constructor(cv) { this.cv = cv; this.g = cv.getContext('2d'); this.trail = []; this.bursts = []; this.last = 0; }

  resize() { const d = Math.min(2, devicePixelRatio || 1); this.cv.width = innerWidth * d; this.cv.height = innerHeight * d; this.d = d; }
  clear() { this.g.setTransform(1, 0, 0, 1, 0, 0); this.g.clearRect(0, 0, this.cv.width, this.cv.height); }

  add(t, p) { if (t - this.last < .03) return; this.last = t; this.trail.push({ t, ...p }); while (this.trail.length && t - this.trail[0].t > LIFE) this.trail.shift(); }
  burst(t, x, y, z, strong) { this.bursts.push({ t, x, y, z, strong }); }

  /* o: {t, on, sights: [[x, y, z, size]], target: {x, y, at, r} | null, pips: [[x, y, z]] (what a begun chain still needs), path: [[x, y, z], [x, y, z]] | null (where an echo would go)} */
  draw(R, o) {
    const g = this.g, t = o.t; this.clear(); g.setTransform(this.d, 0, 0, this.d, 0, 0); g.lineCap = 'butt'; g.lineJoin = 'round';
    /* light strokes over a wider dark one, so they read on bright land */
    const line = (color, a, w, path) => { for (const [c, k, ww] of [[DARK, a * .5, w + 2.2], [color, a, w]]) { g.strokeStyle = `rgba(${c},${k})`; g.lineWidth = ww; g.beginPath(); path(); g.stroke(); } };
    const T = this.trail;
    for (const [px, py] of PROPS) for (let i = 1; i < T.length; i++) {
      const a = T[i - 1], b = T[i]; if (b.a < .05) continue;
      const p = R.project(a.x + px, a.y + py, a.z), q = R.project(b.x + px, b.y + py, b.z); if (!p || !q) continue;
      line(INK, (1 - (t - b.t) / LIFE) ** 1.5 * .55 * b.a, Math.min(3.5, Math.max(1, q.k * .16)), () => { g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); });
    }
    for (const [i, [x, y, z, s]] of o.sights.entries()) {
      const p = R.project(x, y, z); if (!p) continue;
      const r = Math.max(7, p.k * s), c = r * .45;
      line(o.target ? GLOW : INK, i ? .85 : .6, 1.5, () => { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.moveTo(p.x + a * r, p.y + b * (r - c)); g.lineTo(p.x + a * r, p.y + b * r); g.lineTo(p.x + a * (r - c), p.y + b * r); } });
    }
    for (const [x, y, z] of o.pips) { const p = R.project(x, y, z); if (p) line(GLOW, .75, 1.5, () => { const r = 5; g.moveTo(p.x, p.y - r); g.lineTo(p.x + r, p.y); g.lineTo(p.x, p.y + r); g.lineTo(p.x - r, p.y); g.closePath(); }); }
    if (o.path) { const [p, q] = o.path.map(a => R.project(...a)); if (p && q) { g.setLineDash([5, 7]); line(GLOW, .8, 1.5, () => { g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); }); g.setLineDash([]); } }
    const m = o.target, tp = m && R.project(m.x, m.y, m.at);
    if (tp) { const r = Math.max(13, tp.k * m.r), a = t * .5; line(GLOW, 1, 2.2, () => { for (let k = 0; k < 4; k++) { const b = a + k * TAU / 4; g.moveTo(tp.x + Math.cos(b) * r, tp.y + Math.sin(b) * r); g.arc(tp.x, tp.y, r, b, b + .95); } }); }
    this.bursts = this.bursts.filter(b => t - b.t < 1.3);
    for (const b of this.bursts) {
      const p = R.project(b.x, b.y, b.z), k = (t - b.t) / 1.3; if (!p) continue;
      for (const d of b.strong ? [0, .15, .3] : [0]) if (k > d) line(GLOW, (1 - k) * (b.strong ? .9 : .55), b.strong ? 2 : 1.2, () => g.arc(p.x, p.y, Math.max(1, Math.min(R.H * .2, p.k * (b.strong ? 28 : 15)) * Math.sqrt(k - d)), 0, TAU));
    }
  }
}
