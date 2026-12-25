/* The endless valley: made piece by piece ahead of the ship from a seed, along z and centred on cx(z), with a river, slopes
   up to the crests, and things asleep in it (mills, bell towers, lanterns, flower fields). It passes through stretches of
   different character. off = x - cx(z): where you are across it; looking along the valley, positive off is to the left.
   Vertices are [position, normal, material]. */

export const MAT = { land: 0, white: 1, wood: 2, leaf: 3, canvas: 4, brass: 5, lamp: 6, stripe: 7, petal: 8, call: 9 };
const TAU = Math.PI * 2;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const mul32 = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const HUB = 12, BELL = 16;      // a mill's hub and a tower's bell above the foot
export const CHUNK = 110;              // metres in one piece of land
const CELL = 72, STRETCH = 480;        // metres for each sleeping thing, and for each stretch
const slope = d => 2.5 + 64 * sm(16, 86, d);

/* tight: how much narrower the valley is; the rest: how often each thing stands there (flowers take the rest); houses in a piece of land */
const STRETCHES = {
  fields:  { tight: .85, mill: .25, bell: .05, lanterns: .2, geese: .13, kite: .1, balloon: .05, houses: .5 },
  ridge:   { tight: 1.05, mill: .6, bell: 0, lanterns: .12, geese: 0, kite: .16, balloon: .05, houses: .3 },
  gorge:   { tight: 1.5, mill: .22, bell: 0, lanterns: .48, geese: .14, kite: 0, balloon: .1, houses: 0 },
  village: { tight: .85, mill: .15, bell: .35, lanterns: .2, geese: .05, kite: .05, balloon: .1, houses: 6 }
};
export const FRIENDS = ['geese', 'kite', 'balloon'];      // these come along when woken
const NAMES = Object.keys(STRETCHES);

/* where lantern i of a group hangs: five in a loose, drifting line along the valley */
export const lampAt = (m, i, t) => [m.x + 5 * Math.sin(i * 1.1 + m.i) + Math.sin(t * .5 + i) * .6, m.y + (i - 2) * 1.5 + (m.rise || 0) * (.6 + .18 * i) + Math.sin(t * .7 + i * 2.4) * .5, m.at + (i - 2) * 10];

export class World {
  constructor(seed) { this.seed = seed; this.a = seed % 97; this.cells = new Map(); this.sets = new Map(); }

  cx(z) { return 26 * Math.sin(z / 143 + this.a) + 6 * Math.sin(z / 52 + this.a * 2) + 20 * Math.sin(z / 340 + this.a * .7); }
  rx(z) { return this.cx(z) + 7 * Math.sin(z / 24 + this.a); }

  /* every four stretches hold each kind once, in a new order; the flight starts in open fields */
  stretch(s) {
    if (s <= 0) return STRETCHES.fields;
    const rng = mul32(this.seed + (s >> 2) * 911), order = NAMES.slice();
    for (let i = 3; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    return STRETCHES[order[s & 3]];
  }
  tight(z) { const s = Math.floor(z / STRETCH), a = this.stretch(s - 1).tight; return a + (this.stretch(s).tight - a) * sm(0, .3, z / STRETCH - s); }
  room(z) { return 44 / this.tight(z); }       // how far from the middle the ship can go

  /* value noise */
  n(x, z, f) {
    const u = x * f, v = z * f, i = Math.floor(u), j = Math.floor(v); let fx = u - i, fy = v - j; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const s = this.seed * 7 + Math.round(f * 1e4);
    const h = (a, b) => { let k = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + s) | 0; k = Math.imul(k ^ (k >>> 13), 1274126177); k ^= k >>> 16; return (k >>> 0) / 4294967296; };
    const a = h(i, j), b = h(i + 1, j), c = h(i, j + 1), d = h(i + 1, j + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }

  /* the land without the knolls under things */
  base(x, z, tight = this.tight(z)) {
    const off = x - this.cx(z), d = Math.abs(off), k = d * tight;
    const wide = k * (.82 + .36 * this.n(off > 0 ? 3 : 90, z, .006));
    let h = 2.5 + (slope(wide) - 2.5) * (.62 + .5 * this.n(off > 0 ? 40 : 170, z, .008));
    h *= 1 - .45 * sm(95, 230, d) * this.n(x, z, .009);      // past the crests the land falls and rolls away
    return h + (this.n(x, z, .03) - .5) * (3 + 7 * sm(20, 80, d)) + (this.n(x, z, .1) - .5) * 1.6;
  }
  ground(x, z, tight) {
    let h = this.base(x, z, tight); const off = x - this.cx(z), c = Math.floor(z / CELL);
    for (let i = c - 1; i <= c + 1; i++) {
      const t = this.thing(i); if (!t || !t.flat) continue;
      h += (t.foot - h) * sm(t.flat * 2.4 + 17, t.flat, Math.hypot(off - t.off, z - t.at));
    }
    return h - (h + 1.6) * (1 - sm(4, 11, Math.abs(x - this.rx(z))));
  }

  /* the sleeping thing of cell i, or null. y: the height to aim at; foot: where it stands; flat: radius of level ground under it;
     hit: how close a ring must pass; wall: how close the ship may come sideways */
  thing(i) {
    if (this.cells.has(i)) return this.cells.get(i);
    let t = null;
    if (i >= 2) {
      const rng = mul32(this.seed * 31 + i * 7919), at = i * CELL + (rng() - .5) * 28, st = this.stretch(Math.floor(at / STRETCH)), k = this.tight(at), side = rng() < .5 ? 1 : -1;
      let p = rng(), kind = 'flowers'; for (const n of ['mill', 'bell', 'lanterns', ...FRIENDS]) { p -= st[n]; if (p < 0) { kind = n; break; } }
      t = { kind, i, at, side, size: 1, glow: 0, spin: 0, angle: rng() * 6, awake: false, hit: 6, wall: 0, flat: 0 };
      if (kind === 'mill') {
        t.size = rng() < .15 ? 1.5 : 1; t.foot = 8 + rng() * 34;
        let a = 28, b = 84; for (let n = 0; n < 16; n++) { const c = (a + b) / 2; if (slope(c) < t.foot) a = c; else b = c; }     // where the slope reaches that height by itself
        t.off = side * Math.max(25, Math.min(62, a) / k); t.y = t.foot + HUB * t.size; t.flat = 7 * t.size; t.wall = 18 * t.size;
      } else if (kind === 'bell') { t.foot = 7 + rng() * 7; t.off = side * (27 + rng() * 9); t.y = t.foot + BELL; t.flat = 8; t.wall = 16; }
      else if (kind === 'lanterns') { t.off = side * rng() * 26 / k; t.foot = t.y = Math.max(28 + rng() * 32, this.base(this.cx(at) + t.off, at, k) + 18); t.hit = 8; }
      else if (kind === 'geese') { t.off = side * (20 + rng() * 5); t.foot = Math.max(2.5, this.base(this.cx(at) + t.off, at, k)); t.y = t.foot + 3; t.flat = 7; t.hit = 10; }
      else if (FRIENDS.includes(kind)) { t.off = side * (22 + rng() * 14) / Math.max(1, k); t.foot = this.base(this.cx(at) + t.off, at, k); t.y = t.foot + (kind === 'kite' ? 17 : 12); t.hit = 8; }     // on a line from the ground
      else { t.off = side * Math.max(21, (22 + rng() * 14) / Math.max(1, k)); t.foot = Math.max(3, this.base(this.cx(at) + t.off, at, k)); t.y = t.foot + 3; t.flat = 13; t.hit = 11; }
      t.x = this.cx(at) + t.off;
    }
    this.cells.set(i, t); return t;
  }
  things(from, to) { const out = []; for (let i = Math.floor(from / CELL); i <= Math.ceil(to / CELL); i++) { const t = this.thing(i); if (t && t.at > from && t.at < to) out.push(t); }
    for (let s = Math.max(1, Math.floor(from / STRETCH) - 1); s <= Math.floor(to / STRETCH); s++) for (const t of this.set(s)) if (t.at > from && t.at < to) out.push(t);
    return out; }

  /* what only this kind of stretch has: beacons on a ridge, houses and a bridge in a village, echo stones and chimes in a gorge,
     sheep and their fold in the fields. chain: {kind, knots, got, hit}, shared by its members; those of one knot stand close
     together and wake at one call. still: can't be woken; shy: only an echo reaches it; girth: keeps trees away */
  set(s) {
    if (this.sets.has(s)) return this.sets.get(s);
    const out = [], rng = mul32(this.seed * 17 + s * 4801), z0 = s * STRETCH, st = this.stretch(s); this.sets.set(s, out);
    let side = rng() < .5 ? 1 : -1;
    const chain = (kind, knots) => ({ kind, knots, got: 0, hit: new Set(), root: null });
    const clash = (at, off) => { const c = Math.floor(at / CELL); return [c - 1, c, c + 1].some(i => { const t = this.thing(i); return t && t.kind !== 'lanterns' && Math.abs(t.at - at) < 27 && Math.abs(t.off - off) < 25; }); };
    const spot = (at, off) => at + ([0, 16, -16, 28, -28].find(d => !clash(at + d, off)) ?? 0);
    const put = (kind, at, off, up, more) => {
      const x = this.cx(at) + off, foot = more.foot ?? this.ground(x, at);
      const t = { kind, i: s * 100 + out.length, at, off, x, side: off < 0 ? -1 : 1, foot, y: foot + up, size: 1, glow: 0, spin: 0, angle: 0, awake: false, hit: 7, wall: 0, flat: 0, girth: 8, ...more }; out.push(t); return t;
    };
    if (st === STRETCHES.ridge) {
      const c = chain('beacon', 5);
      [1, 2, 1, 2, 3].forEach((n, knot) => { const off = side * (38 + rng() * 6), at = spot(z0 + 50 + knot * 86, off); for (let i = 0; i < n; i++) put('beacon', at + i * 11, off + side * i * 3, 9, { chain: c, knot }); side = -side; });
    } else if (st === STRETCHES.village) {
      const c = chain('house', 5);
      for (let knot = 0; knot < 4; knot++) { const off = side * (25 + rng() * 5), at = spot(z0 + 50 + knot * 84, off); for (let i = 0; i < 3; i++) put('house', at + i * 11, off + side * (i % 2) * 9, 4, { chain: c, knot, size: .9 + rng() * .3 }); side = -side; }
      const at = z0 + 404; put('bridge', at, this.rx(at) - this.cx(at), 11, { chain: c, knot: 4, foot: 0, over: 13, hit: 12, girth: 26 });
    } else if (st === STRETCHES.gorge) {
      const c = chain('chimes', 3);
      for (let knot = 0; knot < 3; knot++) {
        const off = side * 26, at = spot(z0 + 75 + knot * 125, off), chimes = put('chimes', at + 55, -side * (35 + rng() * 5), 8, { chain: c, knot, shy: true });
        put('stone', at, off, 8, { to: chimes }); side = -side;
      }
    } else {
      const hard = d => [90, 150, 210, 270, 330].filter(z => clash(z0 + z, d * 23)).length; if (hard(-side) < hard(side)) side = -side;
      const fold = put('fold', spot(z0 + 330, side * 23), side * 23, 3, { still: true, girth: 15 });
      put('sheep', z0 + 80, side * 23, 2, { chain: chain('sheep', 1), knot: 0, fold, hit: 9, girth: 0, run: 0, v: 0, calls: 0,
        flock: Array.from({ length: 6 }, (_, i) => ({ dx: Math.cos(i * 2.4) * (2 + i), dz: Math.sin(i * 2.4) * (2 + i), y: 0, turn: rng() * 6 })) });
    }
    return out;
  }
  forget(z) { for (const i of this.cells.keys()) if (i * CELL < z - 300) this.cells.delete(i); for (const s of this.sets.keys()) if ((s + 2) * STRETCH < z - 300) this.sets.delete(s); }

  /* one piece of land, z from its own start: {v: land and what stands on it, i, w: water}. A generator, so it can be spread over frames */
  *make(k) {
    const NZ = 17, SZ = CHUNK / NZ, NX = 78, SX = 6.6, z0 = k * CHUNK, V = [], I = [], H = [], row = NX + 3;
    for (let j = -1; j <= NZ + 1; j++) { const z = z0 + j * SZ, c = this.cx(z), t = this.tight(z); for (let i = -1; i <= NX + 1; i++) H.push(this.ground(c + (i - NX / 2) * SX, z, t)); yield; }
    for (let j = 0; j <= NZ; j++) {
      const z = z0 + j * SZ, c = this.cx(z), bend = (this.cx(z + SZ) - this.cx(z - SZ)) / (2 * SZ);
      for (let i = 0; i <= NX; i++) {
        const q = (j + 1) * row + i + 1, hx = (H[q + 1] - H[q - 1]) / (2 * SX), hz = (H[q + row] - H[q - row]) / (2 * SZ) - hx * bend, l = Math.hypot(hx, 1, hz);
        V.push(c + (i - NX / 2) * SX, H[q], j * SZ, -hx / l, 1 / l, -hz / l, MAT.land);
        if (i < NX && j < NZ) { const a = j * (NX + 1) + i, b = a + NX + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
      }
    }
    yield;
    const W = [];
    for (let j = 0; j < NZ; j++) {
      const p = z => [this.rx(z0 + z) - 13, .2, z, 0, 1, 0, 0], q = z => [this.rx(z0 + z) + 13, .2, z, 0, 1, 0, 0], a = j * SZ, b = a + SZ;
      W.push(...p(a), ...q(a), ...p(b), ...q(a), ...q(b), ...p(b));
    }
    const T = new Shape(), rng = mul32(this.seed + k * 6151), near = this.things(z0 - 60, z0 + CHUNK + 60).filter(t => t.flat || t.girth);
    const free = (x, z, r) => !near.some(t => Math.hypot(x - t.x, z - t.at) < r + (t.flat || t.girth) - 7);
    for (let i = 0; i < 26; i++) {
      const lz = rng() * CHUNK, z = z0 + lz, off = (rng() < .5 ? -1 : 1) * (18 + 120 * rng()), x = this.cx(z) + off;
      if (!free(x, z, 15)) continue;
      const y = this.ground(x, z) - .5, s = .7 + rng() * .8;
      if (this.n(x, z, .02) > .52) T.cone(x, y, lz, 1.3 * s, 9 * s, 6, MAT.leaf);
      else { T.cone(x, y, lz, .35, 2 * s, 4, MAT.wood); T.blob(x, y + 2.6 * s, lz, 2.3 * s, 1.6 * s, MAT.leaf); }
    }
    yield;
    for (let i = 0; i < 2; i++) {                            // old field walls, down the slope
      const lz = rng() * CHUNK, side = rng() < .5 ? -1 : 1, o = 24 + rng() * 30;
      for (let j = 0; j < 7; j++) { const l = lz + j * 1.2, z = z0 + l, x = this.cx(z) + side * (o + j * 4.4); if (rng() < .15 || !free(x, z, 11)) continue; T.box(x, this.ground(x, z) + .3, l, 4.6, 1.7, .9, side * -.27, 0, MAT.white * .5 + 1); }
    }
    const homes = this.stretch(Math.floor((z0 + CHUNK / 2) / STRETCH)).houses;
    for (let i = 0; i < Math.floor(homes + rng()); i++) {
      const lz = rng() * CHUNK, z = z0 + lz, x = this.cx(z) + (rng() < .5 ? -1 : 1) * (19 + rng() * (homes > 1 ? 32 : 12)), a = rng() * 3, s = .85 + rng() * .4;
      if (free(x, z, 17)) { const y = this.ground(x, z); T.box(x, y + 1.4 * s, lz, 7 * s, 5 * s, 4.6 * s, a, 0, MAT.white); T.roof(x, y + 3.9 * s, lz, 7.6 * s, 2.2 * s, 5.2 * s, a, MAT.wood); }
    }
    const base = V.length / 7;
    for (const v of T.v) V.push(v);
    for (let i = 0; i < T.v.length / 7; i++) I.push(base + i);
    return { v: new Float32Array(V), i: new Uint16Array(I), w: new Float32Array(W) };
  }
}

/* ---------- simple solids, flat-shaded ---------- */
export class Shape {
  constructor() { this.v = []; }

  tri(a, b, c, mat) {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1;
    for (const p of [a, b, c]) this.v.push(p[0], p[1], p[2], n[0] / l, n[1] / l, n[2] / l, mat);
  }
  quad(a, b, c, d, mat) { this.tri(a, b, c, mat); this.tri(a, c, d, mat); }

  box(x, y, z, sx, sy, sz, ry = 0, rz = 0, mat = 0) {
    const c = Math.cos(rz), s = Math.sin(rz), C = Math.cos(ry), S = Math.sin(ry);
    const P = (a, b, d) => { const X = a * sx / 2, Yy = b * sy / 2, Z = d * sz / 2, x1 = X * c - Yy * s, y1 = X * s + Yy * c; return [x + x1 * C + Z * S, y + y1, z - x1 * S + Z * C]; };
    for (const q of [[[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]], [[-1, -1, 1], [-1, 1, 1], [-1, 1, -1], [-1, -1, -1]], [[-1, 1, -1], [-1, 1, 1], [1, 1, 1], [1, 1, -1]],
      [[-1, -1, 1], [-1, -1, -1], [1, -1, -1], [1, -1, 1]], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]]])
      this.quad(...q.map(p => P(...p)), mat);
  }

  /* a thin bar between two points */
  bar(a, b, w, mat) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), up = Math.abs(d[1]) > .9 * l ? [1, 0, 0] : [0, 1, 0];
    const cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
    let r = cr(d, up); const rl = Math.hypot(...r); r = r.map(v => v / rl * w / 2); let u = cr(r, d); const ul = Math.hypot(...u); u = u.map(v => v / ul * w / 2);
    const c = [[1, 1], [-1, 1], [-1, -1], [1, -1]], at = (p, [i, j]) => [0, 1, 2].map(k => p[k] + r[k] * i + u[k] * j);
    for (let i = 0; i < 4; i++) { const e = c[i], f = c[(i + 1) % 4]; this.quad(at(a, e), at(a, f), at(b, f), at(b, e), mat); }
  }

  /* rings of [height, radius] around y (axis 'y') or z (axis 'z') */
  lathe(x, y, z, prof, seg, mat, { axis = 'y', turn = 0 } = {}) {
    const P = ([h, r], i) => { const a = (i + turn) / seg * TAU, c = Math.cos(a) * r, s = Math.sin(a) * r; return axis === 'y' ? [x + c, y + h, z + s] : [x + c, y + s, z + h]; };
    for (let k = 0; k < prof.length - 1; k++) for (let i = 0; i < seg; i++)
      this.quad(P(prof[k], i), P(prof[k], i + 1), P(prof[k + 1], i + 1), P(prof[k + 1], i), typeof mat === 'function' ? mat(i, k) : mat);
  }
  cone(x, y, z, r, h, seg, mat) { this.lathe(x, y, z, [[0, r * .7], [h * .22, r], [h, .02]], seg, mat); }
  blob(x, y, z, r, h, mat) { this.lathe(x, y, z, [[-h, r * .4], [-h * .2, r], [h * .6, r * .75], [h, .05]], 7, mat); }
  roof(x, y, z, sx, h, sz, ry, mat) {
    const C = Math.cos(ry), S = Math.sin(ry), P = (a, b, d) => [x + a * C + d * S, y + b, z - a * S + d * C], X = sx / 2, Z = sz / 2;
    this.quad(P(-X, 0, -Z), P(X, 0, -Z), P(X, h, 0), P(-X, h, 0), mat); this.quad(P(-X, 0, Z), P(X, 0, Z), P(X, h, 0), P(-X, h, 0), mat);
    this.tri(P(-X, 0, -Z), P(-X, 0, Z), P(-X, h, 0), mat); this.tri(P(X, 0, -Z), P(X, 0, Z), P(X, h, 0), mat);
  }
}

/* a windmill, foot at the origin, facing -z (toward you as you come): a whitewashed tower and a wooden cap; the sails turn apart */
export function millShape() {
  const S = new Shape();
  S.lathe(0, 0, 0, [[-9, 3.9], [0, 3.4], [HUB - 1.6, 2.3]], 8, MAT.white, { turn: .5 });
  S.lathe(0, HUB - 1.6, 0, [[0, 2.75], [.7, 2.7], [2.6, 1.7], [4, .05]], 8, MAT.wood, { turn: .5 });
  S.bar([0, HUB, 1], [0, HUB, -3.5], .7, MAT.wood);
  S.box(0, 1.2, -3.15, 1.3, 2.6, .5, 0, 0, MAT.wood); S.box(0, 6.6, -2.65, .8, 1.2, .5, 0, 0, MAT.wood);
  return new Float32Array(S.v);
}
export function sailShape() {
  const S = new Shape();
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), p = (r, w, z = 0) => [r * c - w * s, r * s + w * c, z];
    S.bar(p(0, 0), p(8.6, 0), .34, MAT.wood);
    S.quad(p(2, .1, -.1), p(8.4, .1, -.1), p(8.4, 1.9, .25), p(2, 1.9, .25), MAT.canvas);
    for (const r of [2, 4.1, 6.2, 8.4]) S.bar(p(r, 0, -.15), p(r, 2, .2), .2, MAT.wood);
  }
  S.box(0, 0, -.2, 1, 1, .7, 0, .78, MAT.wood);
  return new Float32Array(S.v);
}

/* a whitewashed bell tower with an open belfry; its bell hangs at BELL and swings apart */
export function towerShape() {
  const S = new Shape();
  S.box(0, 3, 0, 5, 18, 5, 0, 0, MAT.white); S.box(0, 12.2, 0, 5.8, .6, 5.8, 0, 0, MAT.wood);
  for (const x of [-2.2, 2.2]) for (const z of [-2.2, 2.2]) S.box(x, 15.2, z, .9, 5.6, .9, 0, 0, MAT.white);
  S.box(0, 18.2, 0, 5.8, .6, 5.8, 0, 0, MAT.wood); S.lathe(0, 18.5, 0, [[0, 4], [3.6, .05]], 4, MAT.wood, { turn: .5 });
  S.box(0, 3, -2.6, 1, 1.8, .2, 0, 0, MAT.wood); S.box(0, 8.5, -2.6, 1, 1.8, .2, 0, 0, MAT.wood);
  return new Float32Array(S.v);
}
export function bellShape() {                              // hung from the origin
  const S = new Shape();
  S.lathe(0, -3, 0, [[0, 1.75], [.5, 1.35], [1.7, 1], [2.5, .7], [3, .1]], 10, MAT.brass);
  return new Float32Array(S.v);
}
export function lanternShape() {
  const S = new Shape();
  S.lathe(0, 0, 0, [[-1.7, .8], [-.9, 1.5], [.9, 1.5], [1.7, .8]], 8, MAT.lamp);
  S.lathe(0, 1.6, 0, [[0, .95], [.5, .3]], 8, MAT.wood); S.lathe(0, -2, 0, [[0, .5], [.4, .9]], 8, MAT.wood);
  return new Float32Array(S.v);
}
/* a round patch of flowers, full grown; the game draws it small while it sleeps */
export function flowersShape() {
  const S = new Shape(), rng = mul32(5);
  for (let i = 0; i < 90; i++) {
    const a = rng() * TAU, r = 13 * Math.sqrt(rng()), x = Math.cos(a) * r, z = Math.sin(a) * r, h = 1.4 + rng() * 1.5, w = .55 + rng() * .5;
    S.quad([x - .1, -.4, z], [x + .1, -.4, z], [x + .1, h, z], [x - .1, h, z], MAT.leaf);
    S.quad([x - w, h + .15, z], [x, h - .1, z - w], [x + w, h + .15, z], [x, h + .5, z + w], MAT.petal);
    S.quad([x - w, h, z], [x + w, h, z], [x + w * .6, h + w * 1.1, z + .2], [x - w * .6, h + w * 1.1, z + .2], MAT.petal);
  }
  return new Float32Array(S.v);
}

/* ---------- what belongs to one kind of stretch ---------- */
export function beaconShape() {                            // a cairn with an iron basket on top; its fire is apart
  const S = new Shape();
  S.lathe(0, 0, 0, [[-4, 3.2], [0, 2.7], [5.4, 1.7], [5.9, 2.1], [6.4, 2.1]], 7, MAT.white * .5 + 1);
  S.lathe(0, 6.4, 0, [[0, .9], [1.5, 1.9]], 7, MAT.wood);
  return new Float32Array(S.v);
}
export const flameShape = () => { const S = new Shape(); S.lathe(0, 0, 0, [[0, 1.1], [1.3, 1.7], [3.2, .9], [5.6, .04]], 6, MAT.lamp); return new Float32Array(S.v); };
export function houseShape() {                             // its windows are lamps, dark until woken
  const S = new Shape(), win = (x, y, z, w, d) => S.box(x, y, z, w, 1.5, d, 0, 0, MAT.lamp);
  S.box(0, 1.6, 0, 7, 6.4, 5.4, 0, 0, MAT.white); S.roof(0, 4.8, 0, 7.8, 2.6, 6.2, 0, MAT.wood); S.box(2, 6.6, .8, .9, 2.6, .9, 0, 0, MAT.white);
  for (const x of [-2, 2]) { win(x, 2.9, -2.7, 1.3, .3); win(x * 1.76, 2.9, 0, .3, 1.4); }
  S.box(0, 1.2, -2.7, 1.2, 2.4, .25, 0, 0, MAT.wood);
  return new Float32Array(S.v);
}
export function bridgeShape() {                            // over the river, x across the valley, with five lamps on it
  const S = new Shape(), N = 14, W = 27, up = x => 4 + 5 * Math.cos(x / W * 1.4), arch = x => Math.abs(x) < 13 ? 6.4 * Math.sqrt(1 - (x / 13) ** 2) : -4, st = MAT.white * .5 + 1;
  for (let i = 0; i < N; i++) {
    const a = (i / N * 2 - 1) * W, b = ((i + 1) / N * 2 - 1) * W, p = (x, y, z) => [x, y, z], A = Math.min(arch(a), up(a) - 1), B = Math.min(arch(b), up(b) - 1);
    for (const z of [-2.4, 2.4]) S.quad(p(a, A, z), p(b, B, z), p(b, up(b) + 1, z), p(a, up(a) + 1, z), st);
    S.quad(p(a, up(a), -2.4), p(b, up(b), -2.4), p(b, up(b), 2.4), p(a, up(a), 2.4), st); S.quad(p(a, A, -2.4), p(b, B, -2.4), p(b, B, 2.4), p(a, A, 2.4), st);
  }
  for (const x of [-20, -10, 0, 10, 20]) { S.box(x, up(x) + 2, -2.4, .4, 3, .4, 0, 0, MAT.wood); S.blob(x, up(x) + 4.1, -2.4, 1, .9, MAT.lamp); }
  return new Float32Array(S.v);
}
export function stoneShape() {                             // a standing slab with a pale hollow dish that throws a call across the gorge
  const S = new Shape();
  S.box(0, 5, 1, 9, 19, 2.6, 0, 0, MAT.white * .5 + 1);
  S.lathe(0, 8, -.6, [[.1, .1], [-.3, 2], [-1.3, 3.7], [-1.5, 4.1], [-.2, 4.2]], 12, MAT.white, { axis: 'z' });
  return new Float32Array(S.v);
}
export function chimesShape() {                            // brass pipes on an arm held out over the gorge (toward -x)
  const S = new Shape();
  S.bar([1, -4, 0], [1, 13, 0], .9, MAT.wood); S.bar([2, 12, 0], [-9, 12, 0], .7, MAT.wood); S.bar([1, 7, 0], [-4, 12, 0], .5, MAT.wood);
  for (let i = 0; i < 5; i++) { const x = -.8 - i * 1.8, l = 7.5 - i; S.bar([x, 12, 0], [x, 11, 0], .15, MAT.wood); S.lathe(x, 11 - l, 0, [[0, .55], [l, .55]], 6, MAT.brass); }
  return new Float32Array(S.v);
}
export function foldShape() {                              // a round field wall, open toward you
  const S = new Shape();
  for (let i = 1; i < 16; i++) { const a = i / 16 * TAU - Math.PI / 2; S.box(Math.cos(a) * 11, .6, Math.sin(a) * 11, 4.7, 3.4, 1.1, -a + Math.PI / 2, 0, MAT.white * .5 + 1); }
  return new Float32Array(S.v);
}
export function sheepShape() {                             // nose toward +z, twice life size so it reads
  const S = new Shape();
  S.lathe(0, 2.1, 0, [[-2, .5], [-1.4, 1.3], [.8, 1.35], [1.7, .6]], 7, MAT.white, { axis: 'z' }); S.box(0, 2.7, 2.1, .8, .9, 1.3, 0, 0, MAT.wood);
  for (const x of [-.7, .7]) for (const z of [-1.1, 1]) S.box(x, .5, z, .35, 1.6, .35, 0, 0, MAT.wood);
  return new Float32Array(S.v);
}

/* ---------- companions, nose toward +z ---------- */
export function gooseShape() {
  const S = new Shape();
  S.lathe(0, 0, 0, [[-1.9, .1], [-1, .5], [.3, .6], [1.1, .28], [2.5, .2], [2.6, .32], [3.1, .28], [3.6, .04]], 6, MAT.white, { axis: 'z' });
  S.quad([-.5, .1, -1.4], [.5, .1, -1.4], [.7, .1, -2.7], [-.7, .1, -2.7], MAT.wood);
  return new Float32Array(S.v);
}
export function wingShape() {                              // the left one, hinged at the origin; the other is its mirror
  const S = new Shape();
  S.quad([0, 0, .9], [0, 0, -.8], [2, .1, -.9], [2, .1, .8], MAT.white); S.quad([2, .1, .8], [2, .1, -.9], [4, 0, -1.5], [3.7, 0, -.1], MAT.wood);
  return new Float32Array(S.v);
}
export function kiteShape() {
  const S = new Shape(), q = [[0, 3.4, 0], [2.3, .7, .3], [0, -3.4, 0], [-2.3, .7, .3]], c = [0, .7, -.35];
  q.forEach((p, i) => S.tri(p, q[(i + 1) % 4], c, i % 2 ? MAT.stripe : MAT.canvas));
  S.bar(q[0], q[2], .18, MAT.wood); S.bar(q[1], q[3], .18, MAT.wood);
  for (let i = 0; i < 4; i++) { const y = -4.3 - i * 1.4, x = i % 2 ? .35 : -.35; S.bar([i ? -x : 0, y + 1.2, 0], [x, y, 0], .1, MAT.wood); S.tri([x - .7, y + .3, 0], [x - .7, y - .3, 0], [x, y, 0], MAT.canvas); S.tri([x + .7, y + .3, 0], [x + .7, y - .3, 0], [x, y, 0], MAT.canvas); }
  return new Float32Array(S.v);
}
export function balloonShape() {
  const S = new Shape();
  S.lathe(0, 0, 0, [[-3, .7], [-1.6, 1.9], [.3, 2.7], [2, 2.2], [3, .9], [3.2, .05]], 10, i => i % 2 ? MAT.canvas : MAT.stripe);
  for (const x of [-.6, .6]) for (const z of [-.6, .6]) S.bar([x, -4.4, z], [x * 1.1, -2.9, z * 1.1], .1, MAT.wood);
  S.box(0, -4.9, 0, 1.5, 1.1, 1.5, 0, 0, MAT.wood); S.lathe(0, -4.2, 0, [[0, .3], [.5, .35], [1, .05]], 6, MAT.lamp);
  return new Float32Array(S.v);
}
export const lineShape = () => { const S = new Shape(); S.bar([0, 0, 0], [0, 1, 0], .16, MAT.wood); return new Float32Array(S.v); };     // a mooring line, a metre long

/* a call on its way: a ring of radius 1 around z, rippled front to back so it shows its depth as it turns */
export function callShape(w = .08) {                       // w: how thick
  const S = new Shape(), N = 40, M = 6, TAU = Math.PI * 2;
  const P = (i, j) => { const a = i / N * TAU, b = j / M * TAU, r = 1 + w * Math.cos(b); return [Math.cos(a) * r, Math.sin(a) * r, 1.75 * w * Math.sin(a * 5) + w * Math.sin(b)]; };
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) S.quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), MAT.call);
  return new Float32Array(S.v);
}

/* the airship, nose toward +z, origin at the middle of the envelope: canvas in gores, brass bands and nose, a wooden
   gondola on ropes, and booms for the two big propellers (at PROPS), which turn apart */
export const PROPS = [[8.4, -4.6, -2.5], [-8.4, -4.6, -2.5]];
export function shipShape() {
  const S = new Shape(), R = 5.3, prof = [], r = z => R * Math.pow(Math.max(0, 1 - (z < 0 ? (z / 11.5) ** 2 : (z / 9.5) ** 2)), .58);
  for (let i = 0; i <= 12; i++) { const z = -11.5 + 21 * i / 12; prof.push([z, Math.max(.05, r(z))]); }
  S.lathe(0, 0, 0, prof, 16, i => i % 2 ? MAT.canvas : MAT.stripe, { axis: 'z' });
  for (const z of [-6.4, 0, 5.4]) S.lathe(0, 0, 0, [[z - .28, r(z) + .14], [z + .28, r(z) + .14]], 16, MAT.brass, { axis: 'z' });
  S.lathe(0, 0, 0, [[8.2, r(8.2) + .16], [9.1, r(9.1) + .16], [10.3, .05]], 10, MAT.brass, { axis: 'z' });
  for (const a of [Math.PI / 2, 0, Math.PI, -Math.PI / 2]) {          // fins at the tail
    const c = Math.cos(a), s = Math.sin(a), p = (q, z) => [c * q, s * q, z];
    S.quad(p(1.2, -11.2), p(3.4, -7.2), p(6.1, -9.8), p(5.8, -13), MAT.stripe); S.bar(p(5.8, -13), p(6.1, -9.8), .25, MAT.brass);
  }
  const y = -8;                                                       // the gondola
  S.box(0, y, 0, 2.7, 1.5, 7, 0, 0, MAT.wood); S.box(0, y - .95, -.2, 1.7, .7, 5.6, 0, 0, MAT.wood);
  S.quad([-1.35, y + .75, 3.5], [1.35, y + .75, 3.5], [0, y + .9, 5.4], [0, y + .9, 5.4], MAT.wood);
  S.quad([-1.35, y - .75, 3.5], [-1.35, y + .75, 3.5], [0, y + .9, 5.4], [0, y - .2, 4.6], MAT.wood); S.quad([1.35, y - .75, 3.5], [1.35, y + .75, 3.5], [0, y + .9, 5.4], [0, y - .2, 4.6], MAT.wood);
  for (const x of [-1.4, 1.4]) S.bar([x, y + .85, -3.5], [x, y + .85, 3.5], .26, MAT.brass);
  S.lathe(0, y + .7, -1.4, [[0, .75], [1.5, .75], [1.9, .3], [2.7, .3]], 8, MAT.brass);
  S.box(0, y + .1, -3.62, 1.1, .8, .2, 0, 0, MAT.lamp);
  for (const x of [-1, 1]) for (const z of [-3.2, 0, 3.2]) S.bar([x * 1.3, y + .8, z], [x * 3.2, -3.9, z * 1.5], .16, MAT.wood);
  for (const p of PROPS) { S.bar([Math.sign(p[0]) * 1.2, y + .5, -1], [p[0], p[1], p[2] + 1], .42, MAT.brass); S.bar([Math.sign(p[0]) * 3.6, -3.6, -1.6], [p[0], p[1], p[2] + 1], .3, MAT.brass);
    S.lathe(p[0], p[1], p[2], [[-.2, .7], [2, .75], [2.8, .1]], 8, MAT.brass, { axis: 'z' }); }
  return new Float32Array(S.v);
}
export function propShape() {
  const S = new Shape();
  for (let k = 0; k < 3; k++) {
    const a = k * TAU / 3, c = Math.cos(a), s = Math.sin(a), p = (r, w, z) => [r * c - w * s, r * s + w * c, z];
    S.quad(p(.4, -.3, .15), p(.4, .3, -.15), p(2.4, .85, -.4), p(2.4, -.55, .3), MAT.brass);
    S.quad(p(2.4, -.55, .3), p(2.4, .85, -.4), p(4.3, .5, -.25), p(4.3, -.2, .1), MAT.brass);
  }
  S.lathe(0, 0, 0, [[-1, .05], [-.5, .5], [.3, .6]], 8, MAT.brass, { axis: 'z' });
  return new Float32Array(S.v);
}
