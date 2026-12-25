/* Hum, the game: an endless flight along a sleeping valley. The parts: world.js (the valley, made ahead of the ship, and the
   solids), voice.js (calls, from the microphone or the button), render.js (the dithered picture), overlay.js (the sharp
   marks), sound.js. The ship flies along the valley by itself and the stick moves it across and up; its place is kept as
   (z along, off across, y up), so rings of sound and the aim follow the valley's bends too.
   A call sends a ring ahead as it starts, and speeds the ship up while it is held. What wakes moves the day toward night. */

import { Voice } from './voice.js';
import { World, FRIENDS, clamp, sm } from './world.js';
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
const SLOTS = [[17, 3, 8], [-17, 3, 8], [25, -3, 16], [-25, -3, 16], [0, 15, 22]];     // their places by the ship: across, up, ahead
const HARMONY = [2, 4, -3, 5, 7];       // what each place answers, in steps of the scale from your note
const NOTES = scaleNotes(2, 'pentatonic', 36, 100), OWN = [62, 64, 66, 69, 71, 74, 76, 78, 81];   // by hand, the note follows the height

const Hap = { on: true, ok: () => matchMedia('(pointer:coarse)').matches && 'vibrate' in navigator, go(p) { if (this.on && 'vibrate' in navigator) navigator.vibrate(p); } };
const R = new Renderer($('#gl'));
if (!R.gl) { $('#nogl').style.display = 'grid'; $('#intro').remove(); throw new Error('no WebGL2'); }
const O = new Overlay($('#over')), voice = new Voice(), say = Calmwell.line($('#line')), touch = matchMedia('(pointer:coarse)').matches;
const world = new World(1 + Math.floor(Math.random() * 1e6));
let snd = null;

const S = { fly: false, began: 0, z: 0, off: 0, vo: 0, y: 44, vy: 0, boost: 0, coast: 0, turn: 2, yaw: 0, props: [0, 1], cam: [0, 46], target: null, rings: [], ringAt: -9, mine: null, woke: 0, crew: [], echoes: [],
  sky: { phase: 'day', since: 0, n: 0, p: 0, aur: 0, notes: [], from: 0, to: 0, mix: 1 } };
const seen = {}, once = k => { if (seen[k]) return; seen[k] = true; say(tr(k + (voice.source !== 'hand' && k !== 'steer' ? '' : touch ? k === 'steer' ? '' : 'Hand' : 'Keys'))); };

/* ---------- calls ---------- */
const note = () => voice.midi != null ? nearest(voice.midi, NOTES) : OWN[clamp(Math.round((S.y - 14) / (CEIL - 18) * (OWN.length - 1)), 0, OWN.length - 1)];

function call(t) {
  if (t - S.ringAt < RING_GAP) return;
  S.ringAt = t; snd.call(); Hap.go(8);
  S.mine = { z: S.z + 12, off: S.off, y: S.y - 1, ko: S.vo * LEAN, ky: S.vy * LEAN, age: 0, midi: note(), target: S.target }; S.rings.push(S.mine);
  for (const c of S.crew) if (!c.leaving && c.near && t > c.busy) { const at = t + .34 + c.slot * .16; c.busy = at + .4; S.echoes.push({ c, at }); }
}
function wake(m, r, t) {
  m.awake = true; O.burst(t, m.x, m.y, m.at); snd.wake(m.kind, r.midi, clamp((S.off - m.off) / 40, -.7, .7)); Hap.go([10, 60, 14]);
  if (S.sky.phase !== 'night') { S.sky.n++; S.sky.notes.push(r.midi); if (S.sky.notes.length > DAY_N) S.sky.notes.shift(); }
  if (FRIENDS.includes(m.kind)) join(m, t);
  store.woken++; S.woke++; if (S.woke === 2) once('hold'); if (store.woken % 5 === 0) save();
}

/* ---------- companions ---------- */
function join(m, t) {
  const flying = S.crew.filter(c => !c.leaving); if (flying.length >= CREW) flying[0].leaving = true;      // the one that came first makes room
  const slot = SLOTS.findIndex((_, i) => !S.crew.some(c => !c.leaving && c.slot === i));
  S.crew.push({ kind: m.kind, slot, z: m.at, off: m.off, y: m.y, vo: 0, vy: 0, left: STAY[0] + Math.random() * (STAY[1] - STAY[0]), flap: Math.random() * 6, busy: t + 1.5, near: false, leaving: false, side: m.side });
}
/* they answer a little after the ship, each a few steps of the scale from it, with a small ring of their own */
function answer(t) {
  for (const { c } of S.echoes.filter(e => e.at <= t)) {
    if (c.leaving || !S.mine) continue;
    const midi = NOTES[clamp(NOTES.indexOf(nearest(S.mine.midi, NOTES)) + HARMONY[c.slot], 0, NOTES.length - 1)];
    snd.echo(c.kind, midi, (S.off - c.off) / 30); S.rings.push({ z: c.z + 4, off: c.off, y: c.y, ko: 0, ky: 0, age: 0, midi, target: null, small: true });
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
  snd?.hum(on && voice.midi == null, note());
  $('#call').classList.toggle('on', on);

  /* speed: up while a call is held, then a while longer */
  if (on && voice.held > HOLD_S) S.coast = Math.min(COAST_S, voice.held * 1.7); else S.coast = Math.max(0, S.coast - dt);
  const fast = S.coast > 0; S.boost += ((fast ? 1 : 0) - S.boost) * Math.min(1, dt * (fast ? 2.4 : .9));
  const spd = CRUISE + BOOST * S.boost; S.z += spd * dt;

  /* steering, softly held between the slopes, over the ground and off the walls of mills and towers */
  let ix = clamp(stick.x + (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0), -1, 1), iy = clamp(stick.y + (keys.has('u') ? 1 : 0) - (keys.has('d') ? 1 : 0), -1, 1);
  if (!S.fly) { ix = .35 * Math.sin(t * .21); iy = clamp((46 + 8 * Math.sin(t * .17) - S.y) * .06, -1, 1); }
  const k = Math.min(1, dt * EASE); S.vo += (-ix * ACROSS - S.vo) * k; S.vy += (iy * UP - S.vy) * k;
  let max = world.room(S.z), min = -max;
  const near = world.things(S.z - 80, S.z + 260);
  for (const m of near) if (m.wall && Math.abs(m.at - S.z - 12) < 42 && S.y < m.y + 16) { const w = Math.abs(m.off) - m.wall; if (m.side > 0) max = Math.min(max, w); else min = Math.max(min, -w); }
  if (S.off > max) { S.off += (max - S.off) * Math.min(1, dt * 2.5); S.vo = Math.min(S.vo, 0) + Math.max(S.vo, 0) * (1 - Math.min(1, dt * 6)); }
  if (S.off < min) { S.off += (min - S.off) * Math.min(1, dt * 2.5); S.vo = Math.max(S.vo, 0) + Math.min(S.vo, 0) * (1 - Math.min(1, dt * 6)); }
  let floor = 0; for (const a of [0, 18, 40]) floor = Math.max(floor, world.ground(world.cx(S.z + a) + S.off, S.z + a) + CLEAR);
  if (S.y < floor) { S.y += (floor - S.y) * Math.min(1, dt * 3.5); S.vy = Math.max(S.vy, S.vy * (1 - Math.min(1, dt * 6))); }
  if (S.y > CEIL) { S.y += (CEIL - S.y) * Math.min(1, dt * 2); S.vy = Math.min(S.vy, S.vy * (1 - Math.min(1, dt * 6))); }
  S.off += S.vo * dt; S.y += S.vy * dt; S.x = world.cx(S.z) + S.off;
  const way = Math.atan2(world.cx(S.z + 12) - world.cx(S.z - 2), 14);
  S.yaw += (way + S.vo * .012 - S.yaw) * Math.min(1, dt * 3);
  S.turn += (2.4 + 9 * S.boost - S.turn) * Math.min(1, dt * 2); S.props[0] += S.turn * dt; S.props[1] -= S.turn * dt; snd?.engine(S.turn, S.boost);

  /* the mark: the sleeping thing nearest the line of aim, wider the farther it is; it holds on to the one it has */
  let best = 1, target = null;
  if (S.fly) for (const m of near) {
    const d = m.at - S.z; if (m.awake || d < 22 || d > SEE || S.rings.some(r => r.target === m)) continue;
    const e = Math.hypot(m.off - S.off - S.vo * LEAN * d, (m.y - S.y - S.vy * LEAN * d) * .8) / (11 + .1 * d) - (m === S.target ? .2 : 0);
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
    for (const m of world.things(z0, r.z)) if (!m.awake && Math.hypot(m.off - r.off, m.y - r.y) < r.r + m.hit) wake(m, r, t);
  }
  S.rings = S.rings.filter(r => r.age < RING_S);

  for (const m of near) {
    m.glow += ((m.awake ? 1 : 0) - m.glow) * Math.min(1, dt * (m.kind === 'mill' ? 1.4 : 2.2));
    if (m.kind === 'mill') { m.spin += ((m.awake ? 1.1 : 0) - m.spin) * Math.min(1, dt * 1.2); m.angle += m.spin * dt * m.side; }
    else if (m.kind === 'bell') { m.spin += ((m.awake ? 1 : 0) - m.spin) * Math.min(1, dt * 2.5); m.angle += dt * 4.8; }
    else if (m.awake) m.rise = Math.min(60, (m.rise || 0) + dt * 6);
  }
  answer(t); for (const c of S.crew) fly(c, dt, t, spd);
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
    friends: S.crew.map(c => ({ kind: c.kind, x: world.cx(c.z) + c.off, y: c.y, z: c.z, flap: c.flap, yaw: Math.atan2(world.cx(c.z + 6) - world.cx(c.z - 6), 12) + c.vo * .02, roll: c.kind === 'kite' ? .15 * Math.sin(t * 1.7 + c.slot) : c.vo * .012 })),
    rings: S.rings.map(r => ({ x: world.cx(r.z) + r.off, y: r.y, z: r.z, r: r.r + (r.small ? .8 : 3.5), age: r.age, yaw: Math.atan2(world.cx(r.z + 6) - world.cx(r.z - 6), 12), a: (r.small ? .75 : 1) * (1 - sm(RING_S * .6, RING_S, r.age)) })),
    wind: S.z * .3 % 120, shown: S.fly ? Math.min(1, .7 + (now() - S.began) * .2) : .9, veil: S.fly ? Math.max(0, 1 - (now() - S.began)) : 1,
    ship: { x: S.x, y, z: S.z, yaw: S.yaw, pitch: S.vy * .016, roll: S.vo * .017 + .015 * Math.sin(t * .5), props: S.props } });
  if (!S.fly) return;
  const m = S.target, ahead = d => [world.cx(S.z + d) + S.off + S.vo * LEAN * d, y + S.vy * LEAN * d, S.z + d];
  O.draw(R, { t, sights: [[...ahead(50), 4], [...ahead(105), 4]], target: m && { x: m.x, y: m.y, at: m.at, r: m.kind === 'mill' ? 10 * m.size : 8 } });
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
