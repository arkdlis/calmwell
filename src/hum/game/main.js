/* Hum, the game: an endless flight along a sleeping valley. The parts: world.js (the valley, made ahead of the ship, and the
   solids), voice.js (calls, from the microphone or the button), render.js (the dithered picture), overlay.js (the sharp
   marks), sound.js. The ship flies along the valley by itself and the stick moves it across and up; its place is kept as
   (z along, off across, y up), so rings of sound and the aim follow the valley's bends too.
   A call sends a ring ahead as it starts, and speeds the ship up while it is held. What wakes moves the day toward night. */

import { Voice } from './voice.js';
import { World, FRIENDS, clamp, sm, lampAt } from './world.js';
import { Renderer, DAYS } from './render.js';
import { Overlay } from './overlay.js';
import { Sound } from './sound.js';
import { TEXT } from './text.js';
import { nearest, scaleNotes } from '../engine/notes.js';
import { splitSave } from '../engine/saves.js';

const $ = s => document.querySelector(s), now = () => performance.now() / 1000;
const tr = Calmwell.i18n(TEXT);
splitSave();
const old = Calmwell.load('hum', {}), store = { woken: old.woken || 0, phones: !!old.phones };
const save = () => Calmwell.save('hum', store);

/* ---------- feel, to tune by playing ---------- */
const CRUISE = 19, BOOST = 25;          // metres a second: always, and added at full boost
const HOLD_S = .25, COAST_S = 2.5;      // a call this long starts to speed the ship up; the longest it coasts at speed afterwards
const ACROSS = 27, UP = 19, EASE = 3.2; // steering: top speeds, and how quickly it gets there
const CLEAR = 10, CEIL = 82;            // lowest above the ground, and highest above the river
const RING_V = 95, RING_S = 2.2, RING_GAP = .3;   // a ring's speed over the ship's, how long it lasts, the least time between two
const SEE = 185;                        // how far ahead a thing can be marked
const LEAN = .011;                      // how much steering turns the aim
const DAY_N = 28;                       // things woken from morning to night
const NIGHT_S = 46, DAWN_S = 26;
const DAY = [.92, .08, 1, .93], NIGHT = [.16, .86, .5, .5];           // [sunlight, dusk, glow, sky]
const STAY = [70, 120], CREW = 5;       // seconds a companion comes along, and how many at once
const LAMPS = 8, GLOW_S = 1.5;           // lanterns the ship can carry, and seconds of a held call that one of them lights
const SLOTS = [[17, 3, 8], [-17, 3, 8], [25, -3, 16], [-25, -3, 16], [0, 15, 22]];     // their places by the ship: across, up, ahead
const HARMONY = [2, 4, -3, 5, 7];       // what each place answers, in steps of the scale from your note
const NOTES = scaleNotes(2, 'pentatonic', 36, 100), OWN = [62, 64, 66, 69, 71, 74, 76, 78, 81];   // by hand, the note follows the height

const Hap = { on: true, ok: () => matchMedia('(pointer:coarse)').matches && 'vibrate' in navigator, go(p) { if (this.on && 'vibrate' in navigator) navigator.vibrate(p); } };
const R = new Renderer($('#gl'));
if (!R.gl) { $('#nogl').style.display = 'grid'; $('#intro').remove(); throw new Error('no WebGL2'); }
const O = new Overlay($('#over')), voice = new Voice(), say = Calmwell.line($('#line')), touch = matchMedia('(pointer:coarse)').matches;
const world = new World(1 + Math.floor(Math.random() * 1e6));
let snd = null;

const S = { fly: false, began: 0, z: 0, off: 0, vo: 0, y: 44, vy: 0, boost: 0, coast: 0, turn: 2, yaw: 0, props: [0, 1], cam: [0, 46], target: null, rings: [], ringAt: -9, mine: null, woke: 0, crew: [], echoes: [], soon: [], chain: null, lights: [], birds: [], lamps: [], flare: 0, burnt: 0,
  sky: { phase: 'day', since: 0, n: 0, p: 0, aur: 0, notes: [], from: 0, to: 0, mix: 1 } };
const seen = {}, once = k => { if (seen[k]) return; seen[k] = true; say(tr(k + (voice.source !== 'hand' && k !== 'steer' ? '' : touch ? k === 'steer' ? '' : 'Hand' : 'Keys'))); };

const tell = k => { if (!seen[k]) { seen[k] = true; say(tr(k)); } };

/* ---------- calls ---------- */
const note = () => voice.midi != null ? nearest(voice.midi, NOTES) : OWN[clamp(Math.round((S.y - 14) / (CEIL - 18) * (OWN.length - 1)), 0, OWN.length - 1)];

function call(t) {
  if (t - S.ringAt < RING_GAP) return;
  const strong = spend(t); S.ringAt = t; if (strong) snd.shine(note()); else snd.call(voice.midi == null ? note() : null); Hap.go(strong ? [8, 30, 20] : 8);
  S.mine = { z: S.z + 12, off: S.off, y: S.y - 1, ko: S.vo * LEAN, ky: S.vy * LEAN, age: 0, midi: note(), target: S.target, strong }; S.rings.push(S.mine);
  const free = S.crew.filter(c => !c.leaving && c.near && t > c.busy).sort((a, b) => (a.sang || 0) - (b.sang || 0));      // all send a ring; two at a time are heard, in turn
  free.forEach((c, i) => { const at = t + .34 + i * .24, loud = i < 2; c.busy = at + .4; if (loud) c.sang = t; S.echoes.push({ c, at, loud }); });
}
function wake(m, r, t) {
  if (m.kind === 'stone') return bounce(m, r, t);
  if (m.kind === 'sheep') return drive(m, r, t);
  if (m.chain) return light(m, r, t);
  m.awake = true; O.burst(t, m.x, m.y, m.at, r.strong); snd.wake(m.kind, r.midi, clamp((S.off - m.off) / 40, -.7, .7)); Hap.go([10, 60, 14]);
  if (S.sky.phase !== 'night') { S.sky.n++; S.sky.notes.push(r.midi); if (S.sky.notes.length > DAY_N) S.sky.notes.shift(); }
  if (FRIENDS.includes(m.kind)) join(m, t);
  store.woken++; S.woke++; if (S.woke === 2) once('hold'); if (store.woken % 5 === 0) save();
}

/* ---------- chains, and what belongs to one kind of stretch ---------- */
const pan = m => clamp((S.off - m.off) / 40, -.7, .7), later = (at, go) => S.soon.push({ at, go });
/* one more knot of a chain: everything in it wakes, and its note is a step above the last. The player has to find every knot */
function light(m, r, t) {
  const c = m.chain; m.awake = true; O.burst(t, m.x, m.y, m.at, r.strong); if (c.hit.has(m.knot)) return;
  c.hit.add(m.knot); S.chain = c; c.root ??= r.midi; snd.link(c.kind, c.root, c.got++, pan(m)); Hap.go([10, 60, 14]);
  world.things(m.at - 60, m.at + 60).filter(o => o.chain === c && o.knot === m.knot && !o.awake).forEach((o, i) => later(t + .14 * (i + 1), t => { if (!o.awake) { o.awake = true; O.burst(t, o.x, o.y, o.at); } }));
  if (S.sky.phase !== 'night') { S.sky.n += .5; S.sky.notes.push(r.midi); if (S.sky.notes.length > DAY_N) S.sky.notes.shift(); }
  store.woken++; S.woke++;
  if (c.got === c.knots) later(t + .55, t => finish(m, t)); else tell('chain');
}
/* the whole chain is lit: a chord, a push of speed, and a wave of light down the valley that wakes what sleeps along the way */
function finish(m, t) {
  S.chain = null; snd.finish(); Hap.go([20, 50, 20, 50, 40]); S.coast = COAST_S; save();
  const z0 = Math.max(m.at, S.z + 45);
  for (let k = 0; k < 11; k++) later(t + k * .16, t => {
    const z = z0 + k * 30, off = (k % 2 ? 1 : -1) * world.room(z) * .75, x = world.cx(z) + off, y = world.ground(x, z) + 6;
    O.burst(t, x, y, z); for (let i = 0; i < 3; i++) S.lights.push({ x: x + (i - 1) * 6, y: y + i * 2, z: z + i * 4, t, v: 7 + 2 * i });
    for (const o of world.things(z - 15, z + 15)) if (!o.awake && !o.chain && !o.still && !o.to && !FRIENDS.includes(o.kind)) { o.awake = true; O.burst(t, o.x, o.y, o.at); }
  });
  if (m.kind === 'beacon' || m.kind === 'sheep') for (let i = 0; i < 4; i++) S.birds.push({ z: z0 + 20 + i * 16, off: (i % 2 ? 1 : -1) * (14 + 9 * i), t, i });
}
/* an echo stone throws the ring across the gorge to its chimes */
function bounce(m, r, t) { m.awake = true; O.burst(t, m.x, m.y, m.at); snd.bounce(r.midi, pan(m)); Hap.go(10); S.rings.push({ z: m.at, off: m.off, y: m.y, ko: 0, ky: 0, age: .3, midi: r.midi, target: m.to, strong: r.strong }); }
/* sheep trot on ahead at each call, until they are in their fold */
function drive(m, r, t) {
  if (m.by === r) return; m.by = r; m.run = 2.3; m.chain.root ??= r.midi; O.burst(t, m.x, m.y, m.at); snd.link('sheep', m.chain.root, m.calls++, pan(m)); Hap.go(12);
  tell('sheep');
}
function trot(m, dt, t) {
  m.run = Math.max(0, m.run - dt); m.v += ((m.run && !m.awake ? 40 : 0) - m.v) * Math.min(1, dt * 2.5); m.at = Math.min(m.fold.at, m.at + m.v * dt);
  m.x = world.cx(m.at) + m.off; m.foot = world.ground(m.x, m.at); m.y = m.foot + 2;
  for (const s of m.flock) s.y = world.ground(m.x + s.dx, m.at + s.dz);
  if (!m.awake && m.at > m.fold.at - 3) { m.fold.awake = true; light(m, m.by, t); }
}

/* ---------- lanterns the ship flies through: they come along in the air around it, and light up its calls and its speed.
   Only for the eye and ear: a bright call reaches no farther, and speed is the same ---------- */
const carried = () => S.lamps.filter(l => l.out == null);
function gather(m, t) {
  for (let i = 0; i < 5; i++) {
    if (m.taken?.[i] || m.rung?.[i]) continue;
    const [x, y, z] = lampAt(m, i, t); if (Math.abs(z - S.z) > 9 || Math.hypot((x - S.x) / 12, (y - S.y + 2) / 13) > 1) continue;
    const n = carried().length; snd.chime(n, clamp((S.x - x) / 12, -.6, .6)); Hap.go(8);
    if (n >= LAMPS) { (m.rung ||= [])[i] = true; continue; }                                 // enough already: it only chimes
    (m.taken ||= [])[i] = true; if (m.taken.filter(Boolean).length === 5) m.still = true;
    S.lamps.push({ off: x - world.cx(z), y, d: z - S.z, vo: S.vo * .4, vy: 0, vd: 0, out: null }); tell('lanterns');
  }
}
/* uses one up -> was there one */
function spend(t) { const l = carried()[0]; if (!l) return false; l.out = t; return true; }
function drift(dt, t) {
  S.lamps = S.lamps.filter(l => l.out == null || t - l.out < .45);
  const on = carried(), tall = innerHeight > innerWidth ? .8 : 1;
  for (const l of S.lamps) {                                                                // a loose, slowly turning ring, swept back by speed
    const i = on.indexOf(l), a = i / Math.max(1, on.length) * Math.PI * 2 + t * .35, w = i < 0 ? 0 : 1;
    const to = [S.off + w * Math.cos(a) * 14 * tall, S.y - 1 + w * (Math.sin(a) * 10 + Math.sin(t * 1.3 + i * 2)), w * (5 - 11 * S.boost + 3 * Math.sin(a * 2 + t * .5))], k = w ? 9 : 40;
    for (const [p, v, q] of [['off', 'vo', to[0]], ['y', 'vy', to[1]], ['d', 'vd', to[2]]]) { l[v] += ((q - l[p]) * k - l[v] * (w ? 4 : 9)) * dt; l[p] += l[v] * dt; }
  }
}

/* ---------- companions ---------- */
function join(m, t) {
  const flying = S.crew.filter(c => !c.leaving); if (flying.length >= CREW) flying[0].leaving = true;      // the one that came first makes room
  const slot = SLOTS.findIndex((_, i) => !S.crew.some(c => !c.leaving && c.slot === i));
  S.crew.push({ kind: m.kind, slot, z: m.at, off: m.off, y: m.y, vo: 0, vy: 0, left: STAY[0] + Math.random() * (STAY[1] - STAY[0]), flap: Math.random() * 6, busy: t + 1.5, near: false, leaving: false, side: m.side });
}
/* they answer a little after the ship, each a few steps of the scale from it, with a small ring of their own */
function answer(t) {
  for (const { c, loud } of S.echoes.filter(e => e.at <= t)) {
    if (c.leaving || !S.mine) continue;
    const midi = NOTES[clamp(NOTES.indexOf(nearest(S.mine.midi, NOTES)) + HARMONY[c.slot], 0, NOTES.length - 1)];
    if (loud) snd.echo(c.kind, midi, (S.off - c.off) / 30); S.rings.push({ z: c.z + 4, off: c.off, y: c.y, ko: 0, ky: 0, age: 0, midi, target: null, small: true });
  }
  S.echoes = S.echoes.filter(e => e.at > t);
}
function fly(c, dt, t, spd) {
  const [a, u, d] = SLOTS[c.slot], tall = innerHeight > innerWidth ? .68 : 1;
  if (S.sky.phase !== 'night' && c.near) c.left -= dt;                                    // nobody goes home under the aurora
  if (c.left < 0) c.leaving = true;
  let off = S.off + a * tall + Math.sin(t * .6 + c.slot * 2) * 1.5, y = S.y + u + Math.sin(t * .8 + c.slot) * 1.3, rel = (S.z + d - c.z) * 1.3;
  if (c.leaving) {                                                                       // to a roost on the slope, or up and away
    c.said ||= (snd.echo(c.kind, 74, (S.off - c.off) / 30, 0, .7), true);
    rel = -spd * .45; off = c.kind === 'balloon' ? c.off : c.side * (world.room(c.z) + 30); y = c.kind === 'balloon' ? c.y + 14 : world.ground(world.cx(c.z) + c.off, c.z) + 5;
  } else c.side = a ? Math.sign(a) : c.side;
  rel = clamp(rel, -spd * .75, 34); c.z += (spd + rel) * dt;
  const k = Math.min(1, dt * 2.2); c.vo += (clamp((off - c.off) * 1.4, -24, 24) - c.vo) * k; c.vy += (clamp((y - c.y) * 1.4, -15, 15) - c.vy) * k;
  c.off += c.vo * dt; c.y = Math.max(c.y + c.vy * dt, world.ground(world.cx(c.z) + c.off, c.z) + 4);
  c.near ||= Math.abs(S.z + d - c.z) < 14 && Math.abs(off - c.off) < 14;
  c.flap += dt * (6 + 3 * S.boost + clamp(c.vy, 0, 8) * .4);
}

/* ---------- the sky: day until enough is awake, a night with the aurora, a dawn in new colours ---------- */
function turnSky(dt) {
  const K = S.sky; K.since += dt;
  const go = p => { K.phase = p; K.since = 0; };
  if (K.phase === 'day') {
    K.p += (Math.min(1, K.n / DAY_N) - K.p) * Math.min(1, dt * .35);
    if (K.n >= DAY_N && K.p > .97) { go('night'); snd?.night(K.notes); if (!seen.aurora) { seen.aurora = true; say(tr('aurora')); } }
  } else if (K.phase === 'night') {
    K.p += (1 - K.p) * Math.min(1, dt);
    if (K.since > NIGHT_S) { go('dawn'); K.n = 0; K.notes = []; K.from = K.to; K.to = (K.to + 1) % DAYS.length; K.mix = 0; snd?.dawn(); }
  } else {
    K.p = 1 - sm(0, DAWN_S, K.since); K.mix = sm(0, DAWN_S * .6, K.since);
    if (K.since > DAWN_S) go('day');
  }
  K.aur += ((K.phase === 'night' ? 1 : 0) - K.aur) * Math.min(1, dt * .3);
}
/* a note of the night's song: something awake ahead rings with it */
function song() {
  const a = world.things(S.z + 25, S.z + 280).filter(m => m.awake && !FRIENDS.includes(m.kind)), c = S.crew.filter(c => c.near), t = now();
  if (a.length && (Math.random() < .6 || !c.length)) { const m = a[Math.floor(Math.random() * a.length)]; O.burst(t, m.x, m.y, m.at); }
  else if (c.length) { const f = c[Math.floor(Math.random() * c.length)]; O.burst(t, world.cx(f.z) + f.off, f.y, f.z); }
}

/* ---------- the flight ---------- */
const keys = new Set(), stick = { id: null, x0: 0, y0: 0, x: 0, y: 0 };

function step(dt, t) {
  const started = voice.update(dt), on = S.fly && voice.on;
  if (S.fly && started) call(t);
  const fresh = S.mine; if (fresh && on && voice.midi != null && fresh.age < .2) fresh.midi = note();   // a voice finds its pitch a moment after it starts
  snd?.hold(on && voice.midi == null && voice.held > .18, S.mine?.midi);
  $('#call').classList.toggle('on', on);

  /* speed: up while a call is held, then a while longer */
  if (on && voice.held > HOLD_S) S.coast = Math.min(COAST_S, voice.held * 1.7); else S.coast = Math.max(0, S.coast - dt);
  const fast = S.coast > 0; S.boost += ((fast ? 1 : 0) - S.boost) * Math.min(1, dt * (fast ? 2.4 : .9));
  /* a held call burns a lantern now and then, and the ship itself shines */
  S.burnt = Math.max(0, S.burnt - dt);
  if (S.fly && on && voice.held > HOLD_S + .15 && !S.burnt && spend(t)) { S.burnt = GLOW_S; snd.glow(S.mine?.midi ?? note()); Hap.go(16); }
  S.flare += ((S.burnt ? 1 : 0) - S.flare) * Math.min(1, dt * (S.burnt ? 5 : 1.3));
  const spd = CRUISE + BOOST * S.boost; S.z += spd * dt;

  /* steering, softly held between the slopes, over the ground and off the walls of mills and towers */
  let ix = clamp(stick.x + (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0), -1, 1), iy = clamp(stick.y + (keys.has('u') ? 1 : 0) - (keys.has('d') ? 1 : 0), -1, 1);
  if (!S.fly) { ix = .35 * Math.sin(t * .21); iy = clamp((46 + 8 * Math.sin(t * .17) - S.y) * .06, -1, 1); }
  const k = Math.min(1, dt * EASE); S.vo += (-ix * ACROSS - S.vo) * k; S.vy += (iy * UP - S.vy) * k;
  let max = world.room(S.z), min = -max;
  const near = world.things(S.z - 80, S.z + 380);
  for (const m of near) if (m.wall && Math.abs(m.at - S.z - 12) < 42 && S.y < m.y + 16) { const w = Math.abs(m.off) - m.wall; if (m.side > 0) max = Math.min(max, w); else min = Math.max(min, -w); }
  if (S.off > max) { S.off += (max - S.off) * Math.min(1, dt * 2.5); S.vo = Math.min(S.vo, 0) + Math.max(S.vo, 0) * (1 - Math.min(1, dt * 6)); }
  if (S.off < min) { S.off += (min - S.off) * Math.min(1, dt * 2.5); S.vo = Math.max(S.vo, 0) + Math.min(S.vo, 0) * (1 - Math.min(1, dt * 6)); }
  let floor = 0; for (const a of [0, 18, 40]) floor = Math.max(floor, world.ground(world.cx(S.z + a) + S.off, S.z + a) + CLEAR);
  for (const m of near) if (m.over && Math.abs(m.at - S.z - 14) < 40) floor = Math.max(floor, m.over + CLEAR);      // over a bridge
  if (S.y < floor) { S.y += (floor - S.y) * Math.min(1, dt * 3.5); S.vy = Math.max(S.vy, S.vy * (1 - Math.min(1, dt * 6))); }
  if (S.y > CEIL) { S.y += (CEIL - S.y) * Math.min(1, dt * 2); S.vy = Math.min(S.vy, S.vy * (1 - Math.min(1, dt * 6))); }
  S.off += S.vo * dt; S.y += S.vy * dt; S.x = world.cx(S.z) + S.off;
  const way = Math.atan2(world.cx(S.z + 12) - world.cx(S.z - 2), 14);
  S.yaw += (way + S.vo * .012 - S.yaw) * Math.min(1, dt * 3);
  S.turn += (2.4 + 9 * S.boost - S.turn) * Math.min(1, dt * 2); S.props[0] += S.turn * dt; S.props[1] -= S.turn * dt; snd?.engine(S.turn, S.boost);

  /* the mark: the sleeping thing nearest the line of aim, wider the farther it is; it holds on to the one it has */
  let best = 1, target = null;
  if (S.fly) for (const m of near) {
    const d = m.at - S.z; if (m.awake || m.still || m.shy || d < 22 || d > SEE || S.rings.some(r => r.target === m)) continue;
    const e = Math.hypot(m.off - S.off - S.vo * LEAN * d, (m.y - S.y - S.vy * LEAN * d) * .8) / (11 + .1 * d) - (m === S.target ? .2 : 0) - (m.chain || m.to ? .12 : 0);
    if (e < best) { best = e; target = m; }
  }
  if (target && !S.target && t - S.began > 5) once('aim');
  S.target = target;

  /* rings: straight ahead, or home to what was marked; they wake whatever they pass over */
  for (const r of S.rings) {
    const z0 = r.z, dz = (spd + RING_V) * dt; r.age += dt; r.z += dz;
    if (r.target && !r.target.awake) { const q = clamp(dz / Math.max(dz, r.target.at - z0), 0, 1); r.off += (r.target.off - r.off) * q; r.y += (r.target.y - r.y) * q; }
    else { r.off += r.ko * dz; r.y += r.ky * dz; }
    r.r = r.small ? 2 + 3 * r.age : 4 + 5 * r.age;
    for (const m of world.things(z0, r.z)) if (!m.awake && !m.still && (!m.shy || r.target === m) && Math.hypot(m.off - r.off, m.y - r.y) < r.r + m.hit) wake(m, r, t);
  }
  S.rings = S.rings.filter(r => r.age < RING_S);

  const due = S.soon.filter(e => e.at <= t); S.soon = S.soon.filter(e => e.at > t); for (const e of due) e.go(t);
  S.lights = S.lights.filter(l => t - l.t < 9); S.birds = S.birds.filter(b => t - b.t < 9);
  for (const m of near) {
    if (m.kind === 'sheep') trot(m, dt, t);
    if (S.fly && m.kind === 'lanterns' && Math.abs(m.at - S.z) < 32) gather(m, t);
    m.glow += ((m.awake ? 1 : 0) - m.glow) * Math.min(1, dt * (m.kind === 'mill' ? 1.4 : 2.2));
    if (m.kind === 'mill') { m.spin += ((m.awake ? 1.1 : 0) - m.spin) * Math.min(1, dt * 1.2); m.angle += m.spin * dt * m.side; }
    else if (m.kind === 'bell') { m.spin += ((m.awake ? 1 : 0) - m.spin) * Math.min(1, dt * 2.5); m.angle += dt * 4.8; }
    else if (m.awake && m.at < S.z - 25) m.rise = Math.min(60, (m.rise || 0) + dt * 6);
  }
  drift(dt, t); answer(t); for (const c of S.crew) fly(c, dt, t, spd);
  S.crew = S.crew.filter(c => !c.leaving || (c.z > S.z - 90 && c.y < 150));
  turnSky(dt);
  world.forget(S.z);
  if (S.fly) O.add(t, { x: S.x, y: S.y, z: S.z, a: S.boost });
}

/* the camera hangs behind and follows only part of the way, so the ship moves about the picture */
function view(t, dt) {
  const tall = innerHeight > innerWidth, fov = ((tall ? 64 : 50) + 9 * S.boost) * Math.PI / 180, dist = (tall ? 74 : 50) - 5 * S.boost, q = Math.min(1, dt * 2.6);
  S.cam[0] += (S.off * (tall ? .84 : .66) - S.cam[0]) * q; S.cam[1] += (40 + (S.y - 40) * .72 - S.cam[1]) * q;
  const y = S.y + .4 * Math.sin(t * .8), z = S.z - dist, eye = [world.cx(z) + S.cam[0], S.cam[1] + 9, z];
  eye[1] = Math.max(eye[1], world.ground(eye[0], z) + 6);
  const at = [world.cx(S.z + 50) + S.cam[0], S.cam[1] - (tall ? 6 : 1), S.z + 50];
  R.stream(world, S.z);
  const K = S.sky;
  R.draw({ t, eye, at, fov, day: DAY.map((a, i) => a + (NIGHT[i] - a) * K.p), sun: .1 - .17 * K.p, days: [K.from, K.to, K.mix], aur: K.aur, mist: [.6 - .25 * K.p, 24], lamp: .3 + .7 * Math.max(S.boost, K.p),
    lights: S.lights.map(l => { const a = t - l.t; return { x: l.x + Math.sin(a + l.v) * 1.5, y: l.y + l.v * a, z: l.z, s: .9 * sm(0, .5, a) * (1 - sm(7, 9, a)) }; })
      .concat(S.lamps.map(l => ({ x: world.cx(S.z + l.d) + l.off, y: l.y, z: S.z + l.d, s: .85 * (l.out == null ? 1 : Math.max(0, 1 - (t - l.out) / .45)) }))), flare: S.flare,
    glows: [[S.x, S.y - 5, S.z + 4, .2 * carried().length / LAMPS + 1.1 * S.flare], ...S.rings.filter(r => r.strong).slice(-3).map(r => [world.cx(r.z) + r.off, r.y, r.z, 1.2 * sm(0, .12, r.age) * (1 - sm(RING_S * .5, RING_S, r.age))])],
    friends: S.crew.map(c => ({ kind: c.kind, x: world.cx(c.z) + c.off, y: c.y, z: c.z, flap: c.flap, yaw: Math.atan2(world.cx(c.z + 6) - world.cx(c.z - 6), 12) + c.vo * .02, roll: c.kind === 'kite' ? .15 * Math.sin(t * 1.7 + c.slot) : c.vo * .012 }))
      .concat(S.birds.map(b => { const a = t - b.t, z = b.z + 36 * a; return { kind: 'geese', x: world.cx(z) + b.off + 6 * Math.sin(a * .7 + b.i), y: world.ground(world.cx(z) + b.off, z) + 8 + 8 * a, z, flap: t * 9 + b.i, yaw: 0, roll: 0 }; })),
    rings: S.rings.map(r => ({ x: world.cx(r.z) + r.off, y: r.y, z: r.z, r: r.strong ? r.r + 3.5 : r.small ? r.r * .8 : 2.5 + r.r * .6, strong: r.strong, age: r.age, yaw: Math.atan2(world.cx(r.z + 6) - world.cx(r.z - 6), 12), a: (r.strong ? 1 : r.small ? .5 : .82) * (1 - sm(RING_S * .6, RING_S, r.age)) })),
    wind: S.z * .3 % 120, shown: S.fly ? Math.min(1, .7 + (now() - S.began) * .2) : .9, veil: S.fly ? Math.max(0, 1 - (now() - S.began)) : 1,
    ship: { x: S.x, y, z: S.z, yaw: S.yaw, pitch: S.vy * .016, roll: S.vo * .017 + .015 * Math.sin(t * .5), props: S.props } });
  if (!S.fly) return;
  const m = S.target, ahead = d => [world.cx(S.z + d) + S.off + S.vo * LEAN * d, y + S.vy * LEAN * d, S.z + d];
  const knots = new Set(), pips = world.things(S.z + 15, S.z + 420).filter(o => o !== m && (o.chain && o.chain === S.chain && !o.awake && !knots.has(o.knot) && knots.add(o.knot) || o.kind === 'fold' && !o.awake && m?.fold === o)).map(o => [o.x, o.y + 6, o.at]);
  O.draw(R, { t, pips, path: m?.to ? [[m.x, m.y, m.at], [m.to.x, m.to.y, m.to.at]] : null, sights: [[...ahead(50), 4], [...ahead(105), 4]], target: m && { x: m.x, y: m.y, at: m.at, r: m.kind === 'mill' ? 10 * m.size : 8 } });
}

/* ---------- input: drag anywhere to steer; the button or Space to call ---------- */
const cv = $('#gl'), stEl = $('#stick'), nub = $('#nub'), callB = $('#call');
function moveStick(e) {
  const r = Math.min(80, Math.min(innerWidth, innerHeight) * .17); let dx = e.clientX - stick.x0, dy = e.clientY - stick.y0; const l = Math.hypot(dx, dy);
  if (l > r) { stick.x0 += dx * (1 - r / l); stick.y0 += dy * (1 - r / l); dx *= r / l; dy *= r / l; }      // the stick comes along with a finger that goes past its edge
  const dead = v => Math.sign(v) * Math.max(0, Math.abs(v) - .08) / .92; stick.x = dead(dx / r); stick.y = -dead(dy / r);
  Object.assign(stEl.style, { width: 2 * r + 'px', height: 2 * r + 'px', transform: `translate(${stick.x0 - r}px,${stick.y0 - r}px)` });
  nub.style.transform = `translate(${stick.x0 + dx}px,${stick.y0 + dy}px)`;
}
cv.addEventListener('pointerdown', e => {
  const ac = voice.ac; if (ac && ac.state !== 'running') ac.resume();
  if (!S.fly || stick.id !== null) return;
  Object.assign(stick, { id: e.pointerId, x0: e.clientX, y0: e.clientY }); try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  moveStick(e); document.body.classList.add('steer');
});
cv.addEventListener('pointermove', e => { if (e.pointerId === stick.id) moveStick(e); });
const release = e => { if (e.pointerId !== stick.id) return; stick.id = null; stick.x = stick.y = 0; document.body.classList.remove('steer'); };
cv.addEventListener('pointerup', release); cv.addEventListener('pointercancel', release);
callB.addEventListener('pointerdown', e => { e.preventDefault(); try { callB.setPointerCapture(e.pointerId); } catch (_) {} voice.press(true); });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) callB.addEventListener(n, () => voice.press(false));
for (const el of [cv, callB]) el.addEventListener('contextmenu', e => e.preventDefault());
/* steering and calling run on pointer events, so the browser's own touch gestures (iPad double-tap zoom) can go */
for (const el of [cv, callB]) el.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
const KEY = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', Space: 's' };
addEventListener('keydown', e => {
  const k = KEY[e.code]; if (!k || !S.fly || e.target.closest?.('.panel,.cw-menu')) return;
  e.preventDefault(); if (e.repeat) return; if (k === 's') voice.press(true); else keys.add(k);
});
addEventListener('keyup', e => { const k = KEY[e.code]; if (k === 's') voice.press(false); else if (k) keys.delete(k); });
addEventListener('blur', () => { keys.clear(); voice.press(false); });

/* ---------- shell ---------- */
let busy = false;
/* 'mic', 'hand' or 'test' -> did it work; throws nothing, returns the error */
async function listen(source) {
  if (busy) return; busy = true;
  try {
    const ac = await voice.open();
    if (source === 'mic') await voice.mic(store.phones); else if (source === 'test') voice.test({ midi: 55, voice: 'hum' }); else voice.hand();
    if (!snd) { snd = new Sound(ac, voice.live.out); snd.onSong = song; }
  } catch (e) { console.warn(e); if (voice.ac) voice.hand(); snd?.setSafe(false); busy = false; paint(); return e; }
  snd.setSafe(voice.safe); busy = false; paint();
}
async function begin(source) {
  if (busy || S.fly) return; $('#err').hidden = true;
  const e = await listen(source);
  if (e) { $('#err').hidden = false; $('#err').textContent = e.name === 'NotAllowedError' ? tr('denied') : tr('noAudio', { e: e.message || e.name }); return; }
  document.activeElement?.blur(); $('#intro').classList.add('gone'); $('#hud').classList.add('on'); document.body.classList.add('flying');
  S.fly = true; S.began = now(); once('steer'); keepAwake();
}
voice.onLost = () => { voice.hand(); snd?.setSafe(false); say(tr('lost')); paint(); };
function paint() {
  const mic = voice.source !== 'hand';
  $('#howL').innerHTML = tr.list('rules').map(s => `<li>${s}</li>`).join('');
  $('#mic').textContent = tr(mic ? 'micOn' : 'micOff'); $('#mic').setAttribute('aria-pressed', String(mic));
  const title = tr(S.fly ? 'controls' : 'how'); $('#howT').textContent = title; $('#howP').setAttribute('aria-label', title);
  $('#mic').hidden = !S.fly; $('#phones').hidden = $('#phonesT').hidden = !S.fly || !mic; $('#phones').textContent = tr(store.phones ? 'phonesOn' : 'phonesOff'); $('#phones').setAttribute('aria-pressed', String(store.phones));
  $('#stats').textContent = store.woken ? tr('stats', { n: store.woken.toLocaleString(Calmwell.settings.lang) }) : '';
}
const sheet = Calmwell.panel($('#howB'), $('#howP'), o => { if (o) paint(); });
$('#howGo').onclick = () => sheet(true);
$('#mic').onclick = async () => { const e = await listen(voice.source === 'hand' ? 'mic' : 'hand'); if (e) say(e.name === 'NotAllowedError' ? tr('denied') : tr('noAudio', { e: e.message || e.name })); };
$('#phones').onclick = () => { store.phones = !store.phones; save(); listen(voice.source); };
$('#go').onclick = () => begin('mic'); $('#goHand').onclick = () => begin('hand');
function layout() { R.resize(); O.resize(); }
Calmwell.menu($('#cog'), { app: 'hum', hap: Hap, pixel: 'medium', onPixel: layout });
Calmwell.homeTitle($('#brand'), save);
tr.on(paint);

/* a flight by voice barely touches the screen, so it would go dark by itself */
async function keepAwake() { try { await navigator.wakeLock?.request('screen'); } catch (e) {} }
document.addEventListener('visibilitychange', () => {
  const ac = voice.ac; if (document.hidden) { save(); ac?.suspend(); } else if (ac) { ac.resume(); keepAwake(); }
});
addEventListener('pagehide', save);

paint(); layout(); addEventListener('resize', layout); R.stream(world, S.z, true);
let last = now();
(function frame() { const t = now(), dt = Math.min(.05, t - last); last = t; step(dt, t); view(t, dt); requestAnimationFrame(frame); })();
if (location.hash === '#debug') window.__hum = { S, O, R, voice, store, world, begin, step, get snd() { return snd; } };
