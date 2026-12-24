/* Catches a held note, for finding the player's range: feed it readings, and once the pitch has stayed voiced
   and within ±spread cents of its running median for holdMs, it gives that median.

   const c = new HoldCatcher({holdMs, spread});
   c.feed(reading) -> {progress (0-1), midi (the median so far, or null), done (MIDI number, or null)} */

export class HoldCatcher {
  constructor({ holdMs = 1200, spread = 60, gapMs = 250 } = {}) {
    Object.assign(this, { holdMs, spread, gapMs });
    this.pts = []; this.last = -1; this.done = null;
  }

  feed(r) {
    if (this.done != null) return { progress: 1, midi: this.done, done: this.done };
    const t = r.tEnd;
    if (r.voiced && r.smooth != null) {
      const m = this.median();
      if (m != null && Math.abs(r.smooth - m) * 100 > this.spread) this.pts = [];
      this.pts.push([t, r.smooth]); this.last = t;
    } else if (this.last >= 0 && t - this.last > this.gapMs / 1000) this.pts = [];
    const p = this.pts.length > 1 ? (this.pts[this.pts.length - 1][0] - this.pts[0][0]) * 1000 / this.holdMs : 0;
    if (p >= 1) this.done = this.median();
    return { progress: Math.min(1, p), midi: this.median(), done: this.done };
  }

  median() {
    if (!this.pts.length) return null;
    const s = this.pts.map(p => p[1]).sort((a, b) => a - b);
    return s[s.length >> 1];
  }
}
