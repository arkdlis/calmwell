/* The valley of one route: a closed loop along z (everything repeats every `len` metres), centred on cx(z), with a river,
   slopes up to the crests, a knoll under each mill, and trees, walls and houses. off = x - cx(z): where you are across it.
   Looking along the route, positive off is to the left. Vertices are [position, normal, material]. */

import { mul32 } from './routes.js';

export const MAT = { land: 0, white: 1, wood: 2, leaf: 3, canvas: 4, brass: 5, lamp: 6, stripe: 7 };
const TAU = Math.PI * 2;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const HUB = 12;     // a mill's hub above its foot; the great mill's is 1.5 times that
export const scaleOf = m => m.great ? 1.5 : 1;
const slope = d => 2.5 + 64 * sm(16, 86, d);

export class World {
  constructor(route) {
    this.len = route.len; this.mills = route.mills;
    this.seed = route.n * 101 + 7; this.a = route.n * 1.7;
    for (const m of this.mills) {
      m.foot = Math.max(3, m.y - HUB * scaleOf(m));
      let a = 28, b = 84;                                   // where the slope reaches that height by itself
      for (let i = 0; i < 20; i++) { const c = (a + b) / 2; if (slope(c) < m.foot) a = c; else b = c; }
      m.off = m.side * Math.min(62, a); m.x = this.cx(m.at) + m.off;
    }
  }

  cx(z) { const q = z / this.len * TAU, k = this.len / 900; return k * (26 * Math.sin(q + this.a) + 7 * Math.sin(3 * q + this.a * 2)); }
  rx(z) { return this.cx(z) + 7 * Math.sin(z / this.len * TAU * 6 + this.a); }
  dz(a, b) { const L = this.len; return ((a - b) % L + L * 1.5) % L - L / 2; }   // the short way round from b to a

  /* value noise that repeats with the loop */
  n(x, z, f) {
    const cells = Math.max(1, Math.round(this.len * f)), u = x * f, v = ((z / this.len) % 1 + 1) % 1 * cells;
    const i = Math.floor(u), j = Math.floor(v); let fx = u - i, fy = v - j; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const h = (a, b) => { let k = (Math.imul(a, 374761393) + Math.imul(b % cells, 668265263) + this.seed * 7 + Math.round(f * 1e4)) | 0; k = Math.imul(k ^ (k >>> 13), 1274126177); k ^= k >>> 16; return (k >>> 0) / 4294967296; };
    const a = h(i, j), b = h(i + 1, j), c = h(i, j + 1), d = h(i + 1, j + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }

  ground(x, z) {
    const off = x - this.cx(z), d = Math.abs(off);
    const wide = d * (.82 + .36 * this.n(off > 0 ? 3 : 90, z, .006));
    let h = 2.5 + (slope(wide) - 2.5) * (.62 + .5 * this.n(off > 0 ? 40 : 170, z, .008));
    h *= 1 - .45 * sm(95, 230, d) * this.n(x, z, .009);      // past the crests the land falls and rolls away
    h += (this.n(x, z, .03) - .5) * (3 + 7 * sm(20, 80, d)) + (this.n(x, z, .1) - .5) * 1.6;
    for (const m of this.mills) {
      const dz = this.dz(z, m.at); if (dz > 40 || dz < -40) continue;
      const r = Math.hypot(off - m.off, dz), s = scaleOf(m); h += (m.foot - h) * sm(34 * s, 7 * s, r);
    }
    const r = Math.abs(x - this.rx(z));
    return h - (h + 1.6) * (1 - sm(4, 11, r));
  }

  /* one lap in pieces: [{z, v: land and things on it, i, w: water}] */
  build() {
    const N = Math.round(this.len / 110), CL = this.len / N, NZ = 17, SZ = CL / NZ, NX = 78, SX = 6.6, out = [];
    const rng = mul32(this.seed);
    for (let k = 0; k < N; k++) {
      const V = [], I = [];
      for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
        const z = k * CL + j * SZ, x = this.cx(z) + (i - NX / 2) * SX, e = 3;
        const ax = this.ground(x - e, z) - this.ground(x + e, z), az = this.ground(x, z - e) - this.ground(x, z + e), l = Math.hypot(ax, 2 * e, az);
        V.push(x, this.ground(x, z), z, ax / l, 2 * e / l, az / l, MAT.land);
        if (i < NX && j < NZ) { const a = j * (NX + 1) + i, b = a + NX + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
      }
      const W = [];
      for (let j = 0; j < NZ; j++) {
        const p = z => [this.rx(z) - 13, .2, z, 0, 1, 0, 0], q = z => [this.rx(z) + 13, .2, z, 0, 1, 0, 0], a = k * CL + j * SZ, b = a + SZ;
        W.push(...p(a), ...q(a), ...p(b), ...q(a), ...q(b), ...p(b));
      }
      const T = new Shape();
      const free = (x, z, r) => !this.mills.some(m => Math.hypot(x - this.cx(z) - m.off, this.dz(z, m.at)) < r);
      for (let i = 0; i < 26; i++) {
        const z = (k + rng()) * CL, off = (rng() < .5 ? -1 : 1) * (18 + 120 * rng()), x = this.cx(z) + off;
        if (!free(x, z, 15)) continue;
        const y = this.ground(x, z) - .5, s = .7 + rng() * .8;
        if (this.n(x, z, .02) > .52) T.cone(x, y, z, 1.3 * s, 9 * s, 6, MAT.leaf);
        else { T.cone(x, y, z, .35, 2 * s, 4, MAT.wood); T.blob(x, y + 2.6 * s, z, 2.3 * s, 1.6 * s, MAT.leaf); }
      }
      for (let i = 0; i < 2; i++) {                          // old field walls, down the slope
        const z = (k + rng()) * CL, side = rng() < .5 ? -1 : 1, o = 24 + rng() * 30;
        for (let j = 0; j < 7; j++) { const zz = z + j * 1.2, x = this.cx(zz) + side * (o + j * 4.4); if (rng() < .15 || !free(x, zz, 11)) continue; T.box(x, this.ground(x, zz) + .3, zz, 4.6, 1.7, .9, side * -.27, 0, MAT.white * .5 + 1); }
      }
      if (rng() < .5) {
        const z = (k + .2 + rng() * .6) * CL, x = this.cx(z) + (rng() < .5 ? -1 : 1) * (19 + rng() * 12), a = rng() * 3;
        if (free(x, z, 20)) { const y = this.ground(x, z); T.box(x, y + 1.4, z, 7, 5, 4.6, a, 0, MAT.white); T.roof(x, y + 3.9, z, 7.6, 2.2, 5.2, a, MAT.wood); }
      }
      const base = V.length / 7, extra = T.v;
      for (let i = 0; i < extra.length; i++) V.push(extra[i]);
      for (let i = 0; i < extra.length / 7; i++) I.push(base + i);
      out.push({ z: k * CL, len: CL, v: new Float32Array(V), i: new Uint16Array(I), w: new Float32Array(W) });
    }
    return out;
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
