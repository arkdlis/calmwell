/* Hum, the game: the flight, the mills and the shell. The parts: voice.js (what is heard), routes.js (where mills stand),
   world.js (the valley and the solids), render.js (the dithered picture), overlay.js (the sharp marks), sound.js.
   The airship always drifts along the route. The pitch, within the player's own range, sets the height it slowly makes for;
   a steady sound turns the propellers, adds speed, and fills the ring of a mill the ship is level with. */

import { Voice } from './voice.js';
import { makeRoute, FIXED, Y } from './routes.js';
import { World, clamp, sm } from './world.js';
import { Renderer } from './render.js';
import { Overlay } from './overlay.js';
import { Sound } from './sound.js';
import { TEXT } from './text.js';
import { HoldCatcher } from '../engine/range.js';
import { noteName } from '../engine/notes.js';
import { splitSave } from '../engine/saves.js';

const $ = s => document.querySelector(s), now = () => performance.now() / 1000;
const tr = Calmwell.i18n(TEXT);
splitSave();
const store = Calmwell.load('hum', { route: 1, range: null, phones: false, best: 0 });
const save = () => Calmwell.save('hum', store);

/* ---------- feel, to tune by playing ---------- */
const DRIFT = 5, LIFT = 4.5;            // metres a second: always, and added by a steady voice
const PULL = 1.5, VY = 13;              // how fast the ship makes for the voice's height, and its fastest climb
const STEER = 11, WIDE = 32;            // sideways speed, and how far from the middle it can go
const REACH = 36;                       // how near a mill has to be, sideways
const FROM = 85, PAST = -12;            // the stretch of the route where a mill can be woken: metres before and after it
const FREE_S = 25;                      // seconds of sound that end route 1
const HAND = { lo: 50, hi: 69 };        // the range when flying by hand

const Hap = { on: true, ok: () => matchMedia('(pointer:coarse)').matches && 'vibrate' in navigator, go(p) { if (this.on && 'vibrate' in navigator) navigator.vibrate(p); } };
const R = new Renderer($('#gl'));
if (!R.gl) { $('#nogl').style.display = 'grid'; $('#intro').remove(); throw new Error('no WebGL2'); }
const O = new Overlay($('#over')), voice = new Voice(), say = Calmwell.line($('#line'));
let snd = null, route, world;

const S = { phase: 'intro', t0: 0, z: 0, off: 0, offV: 0, y: 40, vy: 0, ty: 40, vty: 40, spd: DRIFT, yaw: 0, turn: .3, props: [0, 1], day: [1, 0, 1, .95], aur: 0, mist: .5, top: 26,
  look: 0, free: 0, rest: 0, ringAt: 0, ringN: 0, was: false, cal: null, room: null, focus: null };
const seen = {}, once = k => { if (!seen[k]) { seen[k] = true; say(tr(k)); } };
const byHand = () => voice.source === 'toy';
const range = () => byHand() ? HAND : S.cal?.range || store.range || HAND;

function setRoute(n) {
  store.route = n; route = makeRoute(n, range()); world = new World(route); R.setWorld(world); O.trail = [];
  Object.assign(S, { z: S.z % route.len, free: 0, focus: null, ringN: 0 });
  if (S.phase !== 'intro') S.z = 0;
  count(); paintRoutes();
}
const awake = () => route.mills.filter(m => m.awake).length;
const progress = () => route.mills.length ? awake() / route.mills.length : clamp(S.free / FREE_S, 0, 1);
function count() { $('#cnt').textContent = route?.mills.length ? tr('count', { n: awake(), of: route.mills.length }) : ''; }

/* ---------- phases: intro, room (quiet), low, high, fly, end ---------- */
function acts(...list) {
  $('#acts2').replaceChildren(...list.map(([key, fn, primary]) => { const b = document.createElement('button'); b.textContent = tr(key); if (primary) b.className = 'primary'; b.onclick = fn; return b; }));
}
function setPhase(p) {
  if (p !== 'end') O.trail = [];
  S.phase = p; S.t0 = now(); $('#hold').classList.toggle('on', p === 'low' || p === 'high');
  const line = (k) => say(tr(k), { keep: true });
  if (p === 'room') { S.room = []; line('room'); acts(); }
  if (p === 'low') { S.cal = { first: null, range: null, catcher: new HoldCatcher({ holdMs: 1100, spread: 90 }) }; line('low'); acts(['skip', skipRange]); }
  if (p === 'high') { S.cal.catcher = new HoldCatcher({ holdMs: 1100, spread: 90 }); line('high'); acts(['skip', skipRange]); }
  if (p === 'fly') { acts(); say(tr(byHand() ? 'freeHand' : route.mills.length ? 'start' : 'fit')); }
  if (p === 'end') { say(tr(route.mills.length ? 'end' : 'end1'), { keep: true }); snd?.finale(route.mills.length ? route.mills.map(m => m.midi) : [62, 69, 74]); }
}
function takeRange(lo, hi) {
  if (hi < lo) [lo, hi] = [hi, lo];
  if (hi - lo < 7) { const c = (hi + lo) / 2; lo = c - 3.5; hi = c + 3.5; }          // room for a few heights, still close to what was sung
  S.cal = null; store.range = { lo, hi }; save(); setRoute(store.route); setPhase('fly'); paintVoice();
}
/* without two notes: an ordinary range around whatever was heard */
function skipRange() { const c = S.cal, lo = c?.range?.lo ?? (c?.first != null ? c.first - 4 : 48); takeRange(lo, lo + 14); }

voice.listeners.add(r => {
  if (S.phase === 'room') {
    S.room.push(r.db);
    if (now() - S.t0 > 1.8 && S.room.length > 60) {
      const a = S.room.sort((x, y) => x - y); voice.cfg.floorDb = clamp(a[Math.floor(a.length * .4)] + 2, -78, -38);
      setPhase(S.after || 'low'); S.after = null;
    }
    return;
  }
  if (S.phase !== 'low' && S.phase !== 'high') return;
  const c = S.cal; if (voice.on && c.first == null) c.first = voice.midi;
  if (now() - S.t0 < 1) return;                                                       // time to read, and to stop the last note
  const h = c.catcher.feed(voice.on ? r : { tEnd: r.tEnd, voiced: false, smooth: null });
  $('#hold i').style.transform = `scaleX(${h.progress})`;
  if (h.done == null) return;
  Hap.go(12); $('#hold i').style.transform = 'scaleX(0)';
  if (S.phase === 'low') { c.range = { lo: h.done, hi: h.done + 14 }; snd.chime(h.done, .05); setPhase('high'); }
  else if (h.done - c.range.lo < 4 && !c.retried) { c.retried = true; setPhase('high'); say(tr('higher'), { keep: true }); }
  else { snd.chime(h.done, .05); takeRange(c.range.lo, h.done); }
});
voice.onLost = () => { voice.hand(); S.cal = null; setRoute(store.route); setPhase('fly'); say(tr('lost')); paintVoice(); };

let starting = false;
async function begin(source) {
  if (starting) return; starting = true; $('#err').hidden = true;
  try {
    const ac = await voice.open();
    if (source === 'mic') await voice.mic({ headphones: store.phones }); else if (source === 'test') voice.test({ midi: 55, voice: 'hum' }); else voice.hand();
    if (!snd) snd = new Sound(ac, voice.live.out, m => voice.expect(m));
  } catch (e) {
    console.warn(e); $('#err').hidden = false; $('#err').textContent = e.name === 'NotAllowedError' ? tr('denied') : tr('noAudio', { e: e.message || e.name });
    starting = false; return;
  }
  starting = false;
  $('#intro').classList.add('gone'); $('#hud').classList.add('on'); S.began = now(); S.phase = 'fly'; keepAwake();
  setRoute(store.route); save(); paintVoice();
  if (byHand()) setPhase('fly');
  else { S.after = store.range && route.mills.length ? 'fly' : 'low'; setPhase('room'); }
}

function next() { acts(); say.clear(); setRoute(store.route + 1); save(); O.trail = []; S.began = now() - .6; S.aur = 0; S.day = [1, 0, 1, .95]; setPhase('fly'); }

/* ---------- the flight ---------- */
const keys = new Set(), stick = { id: null, x0: 0, y0: 0, x: 0, midi: 0 };

function wake(m) {
  m.awake = true; m.fill = 1; snd.wake(m.midi, (S.x - m.x) / 40, m.great); Hap.go([10, 60, 14]); count(); save();
  if (awake() === route.mills.length) setTimeout(() => { if (S.phase === 'fly' && awake() === route.mills.length) setPhase('end'); }, 2200);
  else once('woke');
}

function step(dt, t) {
  const fly = S.phase === 'fly' || S.phase === 'end', rg = range(), hand = byHand();
  if (hand) {
    const ud = (keys.has('u') ? 1 : 0) - (keys.has('d') ? 1 : 0);
    voice.toy.midi = clamp(voice.toy.midi + ud * dt * (rg.hi - rg.lo) / 3.5, rg.lo - 1, rg.hi + 1);
    voice.toy.on = stick.id !== null || ud !== 0 || keys.has('s');
    snd?.hum(voice.toy.on, voice.toy.midi);
  }
  voice.update(dt);
  const on = voice.on && S.phase !== 'intro' && S.phase !== 'room', steady = on ? voice.steady : 0;
  if (on && voice.held > store.best && !hand) store.best = Math.round(voice.held * 10) / 10;

  /* which mills are near */
  let f = null, fd = 1e9;
  for (const m of route.mills) {
    const d = m.dz = world.dz(m.at, S.z);
    if (d > 110) { m.passed = m.hinted = false; }
    if (d < PAST - 2 && d > -60 && !m.passed) { m.passed = true; if (!m.awake && fly) { m.passes++; once('again1'); } }
    if (!m.awake && d > PAST && d < 150 && d < fd) { f = m; fd = d; }
  }
  S.focus = f = fly ? f : null;
  const bandOf = m => route.band * (m.passes >= 2 ? 1.5 : 1);

  /* height: slowly toward the voice; it keeps its height in silence */
  if (on) {
    const h = S.cal && !S.cal.range ? .22 + (voice.midi - (S.cal.first ?? voice.midi)) / 16 : (voice.midi - rg.lo) / (rg.hi - rg.lo);
    S.vty = Y(clamp(h, -.08, 1.08)); S.ty = S.vty;
    if (f && f.passes >= 3 && fd < FROM) S.ty += (f.y - S.ty) * .5;                    // after three passes the ship is drawn to the mill
  } else { if (S.was) S.ty = S.y + S.vy * .5; S.vty = S.y; }
  if (S.phase === 'intro') S.ty = 48 + 6 * Math.sin(t * .12);
  let floor = 0; for (const a of [0, 15, 30]) floor = Math.max(floor, world.ground(world.cx(S.z + a) + S.off, S.z + a) + 11);
  const ty = Math.max(S.ty, floor);
  S.vy += ((ty - S.y) * PULL * PULL - S.vy * PULL * 2) * dt; S.vy = clamp(S.vy, -VY, VY); S.y += S.vy * dt; S.was = on;

  /* along and across */
  const near = f && fd < FROM;
  S.spd += ((DRIFT + LIFT * steady) * (near ? .72 : 1) - S.spd) * Math.min(1, dt * .8); S.z += S.spd * dt;
  const ix = S.phase === 'intro' ? 0 : clamp(stick.x + (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0), -1, 1);
  let max = WIDE, min = -WIDE;                                                         // and clear of a mill beside it
  for (const m of route.mills) if (Math.abs(m.dz) < 45) { const k = Math.abs(m.off) - 18 * (m.great ? 1.3 : 1); if (m.side > 0) max = Math.min(max, k); else min = Math.max(min, -k); }
  S.offV += (-ix * STEER - S.offV) * Math.min(1, dt * 1.8); S.off += S.offV * dt;
  if (S.off > max) S.off += (max - S.off) * Math.min(1, dt * 1.5); if (S.off < min) S.off += (min - S.off) * Math.min(1, dt * 1.5);
  S.x = world.cx(S.z) + S.off;
  const way = Math.atan2(world.cx(S.z + 12) - world.cx(S.z - 2), 14);
  S.yaw += (way + S.offV * .025 - S.yaw) * Math.min(1, dt * 1.2);

  /* propellers: even on a steady note, stuttering on a wobble, idle in silence */
  const stutter = on ? 1 - (1 - steady) * (.5 + .5 * Math.sin(t * 9 + Math.sin(t * 5.3) * 2)) * .8 : 1;
  S.turn += (((on ? 1.2 + 4.2 * steady : .3) * stutter) - S.turn) * Math.min(1, dt * (on ? 2.5 : .9));
  S.props[0] += S.turn * dt; S.props[1] -= S.turn * dt; snd?.props(S.turn, steady);

  /* mills */
  for (const m of route.mills) {
    m.lit = false;
    if (!m.awake && fly && m.dz > PAST && m.dz < FROM) {
      const reach = Math.abs(m.off - S.off) < REACH, level = Math.abs(S.y - m.y) < bandOf(m);
      m.lit = reach && level;
      if (m === f) {
        if (!m.hinted) { m.hinted = true; if (m.passes && !on) snd?.chime(m.midi, .045, (S.x - m.x) / 40); once(route.n === FIXED ? (hand ? 'slideHand' : 'slide') : hand ? 'millHand' : 'mill'); }
        if (!reach && fd < 55 && level) once('steer');
        if (m.hold > 5 && m.fill > .2) once('long');
      }
      if (m.lit && on && steady > .25) { m.fill = Math.min(1, m.fill + dt * (.35 + .65 * steady) / m.hold); if (m.fill >= 1) wake(m); }
    }
    m.glow += ((m.awake ? 1 : m.lit && on ? .3 * steady : 0) - m.glow) * Math.min(1, dt * .9);
    m.spin += ((m.awake ? .85 : m.lit && on ? .5 * steady * m.fill : 0) - m.spin) * Math.min(1, dt * .8);
    m.angle += m.spin * dt * m.side;
  }
  if (!route.mills.length && S.phase === 'fly') { if (on) S.free += dt; if (S.free >= FREE_S && !on) setPhase('end'); }

  /* in a rest, the woken mills play on by themselves */
  S.rest = on ? 0 : S.rest + dt;
  if (fly && S.rest > 1.2 && t > S.ringAt && snd && now() - S.t0 > 4) {
    const w = route.mills.filter(m => m.awake); S.ringAt = t + 1.25;
    if (w.length && Math.random() < .7) { const m = w[S.ringN++ % w.length]; snd.chime(m.midi, .02, (S.x - m.x) / 60); }
  }
  if (S.phase === 'end' && now() - S.t0 > 6 && !$('#acts2').firstChild && !S.stay) acts(['next', () => { S.stay = false; next(); }, true], ['stay', () => { S.stay = true; acts(['next', () => { S.stay = false; next(); }]); say.clear(); }]);

  /* light, mist, aurora */
  const p = progress(), end = S.phase === 'end', to = end ? [.12, .85, .55, .5] : [1 - .5 * p, .32 * p, 1, .95 - .2 * p];
  for (let i = 0; i < 4; i++) S.day[i] += (to[i] - S.day[i]) * Math.min(1, dt * .25);
  S.aur += ((end ? 1 : 0) - S.aur) * Math.min(1, dt * .22);
  S.mist += ((end ? .3 : on ? .95 - .65 * steady : .62) - S.mist) * Math.min(1, dt * .5); S.top += (30 - 12 * p + (on ? 5 - 10 * steady : 0) - S.top) * Math.min(1, dt * .4);
  if (S.phase !== 'intro') O.add(t, { x: S.x, y: S.vty, z: S.z, on, steady });
}

function view(t) {
  const tall = innerHeight > innerWidth, fov = (tall ? 62 : 50) * Math.PI / 180, dist = tall ? 76 : 48, roam = tall ? .5 : 1;
  const f = S.focus, side = f && f.dz < 120 ? f.side * (1 - sm(0, 25, -f.dz)) : 0;
  S.look += (side - S.look) * .012;
  const a = S.yaw + roam * (.3 * Math.sin(t * .043) + .12 * Math.sin(t * .11 + 1)) + S.look * .2, e = .13 + .11 * Math.sin(t * .057 + .5);
  const y = S.y + .5 * Math.sin(t * .7), eye = [S.x - Math.sin(a) * Math.cos(e) * dist, y + Math.sin(e) * dist, S.z - Math.cos(a) * Math.cos(e) * dist];
  eye[1] = Math.max(eye[1], world.ground(eye[0], eye[2]) + 6);
  S.eyeY = S.eyeY == null ? eye[1] : S.eyeY + (eye[1] - S.eyeY) * .08; eye[1] = Math.max(S.eyeY, world.ground(eye[0], eye[2]) + 4);
  const at = [S.x + Math.sin(S.yaw) * 24 + S.look * (tall ? 3 : 7), y + (tall ? -4 : 0), S.z + Math.cos(S.yaw) * 24], intro = S.phase === 'intro';
  R.draw({ t, eye, at, fov, day: S.day, aur: S.aur, mist: [S.mist, S.top], lamp: .3 + .7 * voice.steady, wind: S.z * .3, shown: intro ? .9 : Math.min(1, .7 + (now() - S.began) * .2), veil: intro ? 1 : Math.max(0, 1 - (now() - S.began)),
    ship: { x: S.x, y, z: S.z, yaw: S.yaw, pitch: S.vy * .018, roll: S.offV * .012 + .015 * Math.sin(t * .5), props: S.props } });
  if (intro) return;
  const fly = S.phase === 'fly', rings = fly ? route.mills.filter(m => !m.awake && m.dz > -20 && m.dz < 190).map(m => ({ mill: m, z: S.z + m.dz, a: 1 - sm(130, 190, m.dz) })) : [];
  O.draw(R, { t, ship: { x: S.x, y, z: S.z }, voice: { on: voice.on, y: S.vty, steady: voice.steady }, rings,
    next: f && fly ? { mill: f, band: route.band * (f.passes >= 2 ? 1.5 : 1), near: (1 - sm(95, 130, f.dz)) * (1 - sm(5, 14, -f.dz)), reach: Math.abs(f.off - S.off) < REACH, ready: f.lit, way: f.off > S.off ? -1 : 1 } : null });
}

/* ---------- input: drag anywhere to steer (and, by hand, to fly); arrows or WASD ---------- */
const cv = $('#gl'), stEl = $('#stick'), nub = $('#nub'), stickR = () => Math.min(innerWidth, innerHeight) * .18;
function moveStick(e) {
  const r = stickR(), dx = clamp(e.clientX - stick.x0, -r, r), hand = byHand(), rg = range(); stick.x = dx / r;
  if (hand) voice.toy.midi = clamp(stick.midi - (e.clientY - stick.y0) / (innerHeight * .42) * (rg.hi - rg.lo), rg.lo - 1, rg.hi + 1);
  stEl.className = hand ? 'both' : ''; const y = hand ? e.clientY : stick.y0;
  Object.assign(stEl.style, { width: 2 * r + 'px', height: hand ? 2 * r + 'px' : '', transform: `translate(${stick.x0 - r}px,${stick.y0 - (hand ? r : 0)}px)` });
  nub.style.transform = `translate(${stick.x0 + dx}px,${hand ? clamp(y, stick.y0 - r, stick.y0 + r) : y}px)`;
}
cv.addEventListener('pointerdown', e => {
  const ac = voice.ac; if (ac && ac.state !== 'running') ac.resume();
  if (S.phase === 'intro' || stick.id !== null) return;
  Object.assign(stick, { id: e.pointerId, x0: e.clientX, y0: e.clientY, midi: voice.toy.midi }); try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  moveStick(e); document.body.classList.add('steer');
});
cv.addEventListener('pointermove', e => { if (e.pointerId === stick.id) moveStick(e); });
const release = e => { if (e.pointerId !== stick.id) return; stick.id = null; stick.x = 0; document.body.classList.remove('steer'); };
cv.addEventListener('pointerup', release); cv.addEventListener('pointercancel', release); cv.addEventListener('contextmenu', e => e.preventDefault());
const KEY = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', Space: 's' };
addEventListener('keydown', e => { const k = KEY[e.code]; if (!k || S.phase === 'intro' || (k === 's' && e.target.closest?.('button'))) return; keys.add(k); e.preventDefault(); });
addEventListener('keyup', e => { const k = KEY[e.code]; if (k) keys.delete(k); });
addEventListener('blur', () => keys.clear());

/* ---------- shell ---------- */
function paintRoutes() {
  const shown = Math.max(FIXED + 1, store.route);
  $('#routes').replaceChildren(...Array.from({ length: shown }, (_, i) => { const b = document.createElement('button'); b.textContent = i + 1; b.setAttribute('aria-pressed', String(i + 1 === store.route)); b.onclick = () => setRoute(i + 1); return b; }));
  $('#routeName').textContent = tr('route', { n: store.route, name: tr.list('names')[Math.min(store.route, FIXED + 1) - 1] });
}
function paintVoice() {
  const hand = byHand(), g = store.range;
  $('#howL').innerHTML = tr.list(hand ? 'howHand' : 'how').map(s => `<li>${s}</li>`).join('');
  $('#rangeT').hidden = $('#again').hidden = $('#phones').hidden = $('#phonesT').hidden = hand;
  $('#rangeT').textContent = g ? tr('range', { lo: noteName(g.lo), hi: noteName(g.hi) }) : tr('noRange');
  $('#phones').textContent = tr(store.phones ? 'phonesOn' : 'phonesOff'); $('#phones').setAttribute('aria-pressed', String(!!store.phones));
}
const paint = () => { paintRoutes(); paintVoice(); count(); $('#stats').textContent = store.best ? tr('stats', { s: store.best.toLocaleString(Calmwell.settings.lang) }) : ''; };
const openVoice = Calmwell.panel($('#voiceB'), $('#voiceP'), o => { if (o) paintVoice(); });
$('#again').onclick = () => { openVoice(false); S.after = 'low'; setPhase('room'); };
$('#phones').onclick = async () => {
  store.phones = !store.phones; save(); paintVoice();
  if (voice.source !== 'mic') return;
  try { await voice.mic({ headphones: store.phones }); if (S.phase === 'fly') { S.after = 'fly'; setPhase('room'); } } catch (e) { console.warn(e); voice.onLost(); }
};
$('#go').onclick = () => begin('mic'); $('#goHand').onclick = () => begin('hand');
function layout() { R.resize(); O.resize(); }
Calmwell.menu($('#cog'), { app: 'hum', hap: Hap, pixel: 'medium', onPixel: layout });
Calmwell.homeTitle($('#brand'), save);
tr.on(paint);

/* the hands are free, so the screen would go dark by itself */
async function keepAwake() { try { await navigator.wakeLock?.request('screen'); } catch (e) {} }
document.addEventListener('visibilitychange', () => {
  const ac = voice.ac; if (document.hidden) { save(); ac?.suspend(); } else if (ac) { ac.resume(); keepAwake(); }
});

setRoute(Math.max(1, store.route | 0)); paint(); layout(); addEventListener('resize', layout);
let last = now();
(function frame() { const t = now(), dt = Math.min(.05, t - last); last = t; step(dt, t); view(t); requestAnimationFrame(frame); })();
if (location.hash === '#debug') window.__hum = { S, voice, store, begin, setRoute, setPhase, step, get route() { return route; }, get world() { return world; } };
