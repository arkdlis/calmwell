/* How even a held sound is, 0 to 1: the pitch over the last `win` seconds against a straight line through it.
   A slow, even slide counts as steady, a wobble doesn't; vibrato costs a little, a fast sweep more.

   const s = new Steadiness();
   s.feed(t, midi) -> value (also s.value); s.reset() when the sound stops */

const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export class Steadiness {
  constructor({ win = .8, warm = .3, good = 18, bad = 85 } = {}) { Object.assign(this, { win, warm, good, bad }); this.reset(); }

  reset() { this.pts = []; this.value = 0; this.cents = 0; this.slope = 0; }

  feed(t, m) {
    const P = this.pts;
    P.push([t, m]);
    while (P[0][0] < t - this.win) P.shift();
    const span = t - P[0][0], n = P.length;
    if (n < 6) return this.value;
    let st = 0, sy = 0;
    for (const [a, b] of P) { st += a - t; sy += b; }
    const mt = st / n, my = sy / n;
    let tt = 0, ty = 0;
    for (const [a, b] of P) { tt += (a - t - mt) ** 2; ty += (a - t - mt) * (b - my); }
    const k = tt > 0 ? ty / tt : 0;
    let e = 0;
    for (const [a, b] of P) e += (b - my - k * (a - t - mt)) ** 2;
    this.cents = Math.sqrt(e / n) * 100; this.slope = k;   // semitones a second
    this.value = Math.min(1, span / this.warm) * (1 - sm(this.good, this.bad, this.cents)) * (1 - .6 * sm(4, 10, Math.abs(k)));
    return this.value;
  }
}
