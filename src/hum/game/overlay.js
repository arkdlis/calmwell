/* What must read at a glance, drawn sharp over the dither: two streaks at the airship's sides that show the voice (their height is
   its pitch, at once; the ship follows slowly), marks at the height the next mill asks for, and a ring on each mill nearby. */

const SIDE = 13, LIFE = 6, INK = '237,226,190', GLOW = '255,226,150', DARK = '23,18,14';

export class Overlay {
  constructor(cv) { this.cv = cv; this.g = cv.getContext('2d'); this.trail = []; this.last = 0; }

  resize() { const d = Math.min(2, devicePixelRatio || 1); this.cv.width = innerWidth * d; this.cv.height = innerHeight * d; this.d = d; }

  /* one point of the voice: where the ship is, the height the pitch asks for, how steady it is */
  add(t, p) { if (t - this.last < .045) return; this.last = t; this.trail.push({ t, ...p }); while (this.trail.length && t - this.trail[0].t > LIFE) this.trail.shift(); }

  /* o: {t, ship, voice: {on, y, steady}, next: {mill, z, band, reach (0..1), ready, near} | null, rings: [{mill, z, a}]} */
  draw(R, o) {
    const g = this.g, { t, ship } = o; g.setTransform(this.d, 0, 0, this.d, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight); g.lineCap = 'butt'; g.lineJoin = 'round';
    /* light strokes over a wider dark one, so they read on bright land */
    const line = (color, a, w, path) => { for (const [c, k, ww] of [[DARK, a * .55, w + 2.4], [color, a, w]]) { g.strokeStyle = `rgba(${c},${k})`; g.lineWidth = ww; g.beginPath(); path(); g.stroke(); } };
    const T = this.trail;
    for (const s of [-1, 1]) for (let i = 1; i < T.length; i++) {
      const a = T[i - 1], b = T[i]; if (!a.on || !b.on) continue;
      const age = (t - b.t) / LIFE, w = age * age * 5;                    // the wind takes it slowly aside
      const p = R.project(a.x + s * SIDE + w, a.y + age, a.z), q = R.project(b.x + s * SIDE + w, b.y + age, b.z);
      if (!p || !q) continue;
      line(INK, (1 - age) ** 1.5 * (.25 + .65 * b.steady), Math.min(5, Math.max(1, q.k * .28 * (.6 + b.steady))), () => { g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); });
    }
    for (const s of [-1, 1]) {
      const p = R.project(ship.x + s * SIDE, o.voice.y, ship.z); if (!p) continue;
      const r = o.voice.on ? 3.5 + 1.5 * o.voice.steady : 2.5;
      for (const [c, a, k] of [[DARK, .5, r + 1.6], [GLOW, o.voice.on ? 1 : .55, r]]) { g.fillStyle = `rgba(${c},${a})`; g.beginPath(); g.arc(p.x, p.y, k, 0, 7); g.fill(); }
    }
    const n = o.next;
    if (n && n.near > 0) for (const s of [-1, 1]) {                         // the height to be at: a bracket on each side
      const x = ship.x + s * SIDE, a = R.project(x, n.mill.y + n.band, ship.z), b = R.project(x, n.mill.y - n.band, ship.z); if (!a || !b) continue;
      const out = Math.sign(a.x - R.project(ship.x, n.mill.y, ship.z).x) || 1, k = 9;
      const c = n.ready ? GLOW : INK, al = n.near * (n.ready ? 1 : .8), w = n.ready ? 2.6 : 1.6, X = a.x + out * 8;
      line(c, al, w, () => { g.moveTo(X - out * k, a.y); g.lineTo(X, a.y); g.lineTo(X, b.y); g.lineTo(X - out * k, b.y); });
      if (!n.reach && out === n.way) { const y = (a.y + b.y) / 2, q = X + out * 10; line(c, al, 2, () => { g.moveTo(q, y - 8); g.lineTo(q + out * 7, y); g.lineTo(q, y + 8); }); }
    }
    for (const { mill, z, a } of o.rings) {
      const p = R.project(mill.x, mill.y, z - 3); if (!p) continue;
      const r = Math.max(9, p.k * (mill.great ? 15 : 10.5));
      line(INK, .75 * a, 1.4, () => g.arc(p.x, p.y, r, 0, 7));
      if (mill.fill > 0) line(GLOW, a, 3.4, () => g.arc(p.x, p.y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * mill.fill));
    }
  }
}
