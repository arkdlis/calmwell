/* Loom Mix: playing the song. Five strips (one per instrument) under their names and patterns; a page switch turns every strip
   into a Level fader, a Tone control or a punch-in touch strip (FX). Three master dials (Room, Echo, Tilt) sit
   beside them. Nothing here edits patterns. Level, Tone and the dials are the song's (saved, undoable); mutes and punch-ins
   are performance (never saved).
   Punch-ins: each strip has its own effect, picked from the button under it (the row of effects sets all five); hold a strip; the finger's height is the amount, letting go returns to rest. Several fingers at
   once; a touch keeps the effect it started with. Stutter chops on the transport's grid (1/4, 1/8, 1/16 by height), starting
   and stopping on a slice line; the others answer at once.
   Built by the page: Loom.mixView(ctx) -> {measure, poll, light, draw, hide}. */
window.Loom = window.Loom || {};
Loom.mixView = ctx => {
const { E, tr, $, $$, clamp, TAU, pnow, still, HUE, CREAM, INK, rgba, toneK, text, arc, dot, say, Hap, tname, rect, ORDER, act, g2, lx, M } = ctx;
const SN = () => Loom.sound;
const FX = ['muffle', 'echo', 'space', 'stutter'];
let page = 'level', SR = [], DR = {};
const fxOf = ['muffle', 'muffle', 'muffle', 'muffle', 'muffle'];   // each strip's effect: performance, never saved
const fxAll = () => fxOf.every(f => f === fxOf[0]) ? fxOf[0] : null;
const cols = [];

/* ---------- the five columns: name (tap mutes, hold solos), patterns, strip, and in FX the strip's effect ---------- */
for (const i of ORDER) {
  const c = document.createElement('div'); c.className = 'mcol';
  const nm = document.createElement('button'); nm.className = 'nm'; nm.dataset.t = 'tr.' + i;
  const sl = document.createElement('div'); sl.className = 'slots'; sl.append(...ctx.slotBtns(i));
  const st = document.createElement('div'); st.className = 'strip';
  const fb = document.createElement('button'); fb.className = 'fxc'; fb.setAttribute('aria-haspopup', 'true'); fb.append(document.createElement('span'));
  fb.onclick = () => ctx.popMenu(fb, FX.map(f => tr('fx.' + f)), FX.indexOf(fxOf[i]), k => { fxOf[i] = FX[k]; Hap.go(5); poll(); say(tr('fxSay.' + FX[k])); });
  c.append(nm, sl, st, fb); $('#mCols').append(c); cols[i] = { c, nm, st, fb };
  let hold = null;
  nm.addEventListener('pointerdown', e => { e.preventDefault(); nm.classList.add('hold');
    hold = setTimeout(() => { hold = 0; nm.classList.remove('hold'); M.solo = M.solo === i ? -1 : i; M.apply(); Hap.go([6, 40, 6]);
      say(M.solo >= 0 ? tr('soloOn', { t: tname(i) }) : tr('soloOff')); }, 450); });
  const up = e => { nm.classList.remove('hold'); if (hold == null) return; const was = hold; hold = null; if (!was) return; clearTimeout(was);
    if (e.type !== 'pointerup') return;
    M.mute[i] = M.mute[i] ? 0 : 1; M.apply(); Hap.go(5); say(tr(M.mute[i] ? 'mMuted' : 'mBack', { t: tname(i) })); };
  nm.addEventListener('pointerup', up); nm.addEventListener('pointercancel', up); nm.addEventListener('pointerleave', up);
  nm.addEventListener('contextmenu', e => e.preventDefault());
  stripInput(st, i);
}
for (const b of $$('#mPages button')) b.onclick = () => { page = b.dataset.p; endAll(); Hap.go(5); poll(true); if (page === 'fx') say(tr(fxAll() ? 'fxSay.' + fxAll() : 'fxSay.mixed')); };
for (const b of $$('#mFx button')) b.onclick = () => { fxOf.fill(b.dataset.fx); Hap.go(5); poll(); say(tr('fxSay.' + b.dataset.fx)); };
/* the master dials */
const song = () => E.song;
ctx.dialInput($('#dRoom'), () => song().room, v => E.setRoom(v), 'room');
ctx.dialInput($('#dEcho'), () => song().echo, v => E.setEcho(v), 'echo');
ctx.dialInput($('#dTilt'), () => song().tilt, v => E.setTilt(v), 'tilt', true);

/* ---------- strips: drag for Level and Tone; hold for FX ---------- */
const touches = new Map();          // pointer -> touch
const active = [0, 1, 2, 3, 4].map(() => ({}));   // per track, per effect: the touch that sets it now
const amtAt = (y, r) => clamp(1 - (y - r.y) / r.h, 0, 1);
function stripInput(el, i) {
  el.addEventListener('pointerdown', e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (_) {}
    const r = SR[i]; if (!r) return;
    if (page === 'fx') { const t = { i, fx: fxOf[i], amt: amtAt(e.clientY, r), y: e.clientY, x: e.clientX, t0: pnow(), live: true, lastE: -9 };
      touches.set(e.pointerId, t); active[i][t.fx] = t; fxOn(t); Hap.go(4); return; }
    const key = page === 'level' ? 'level' : 'knob';
    touches.set(e.pointerId, { i, key, y0: e.clientY, v0: song().tracks[i][key], h: Math.max(r.h, 120), end: E.gesture(key, i) }); });
  el.addEventListener('pointermove', e => { const t = touches.get(e.pointerId); if (!t) return;
    if (t.fx) { t.amt = amtAt(e.clientY, SR[t.i]); t.y = e.clientY; t.x = e.clientX; if (active[t.i][t.fx] === t) fxOn(t); return; }
    const v = clamp(t.v0 - (e.clientY - t.y0) / t.h, 0, 1); if (t.key === 'level') E.setLevel(t.i, v); else E.setKnob(t.i, v); });
  const up = e => { const t = touches.get(e.pointerId); if (!t) return; touches.delete(e.pointerId); finish(t); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
}
function finish(t) {
  if (!t.fx) { t.end(); return; }
  t.live = false; t.t1 = pnow();
  if (active[t.i][t.fx] !== t) return;
  // another finger still holding this effect on this track takes over; else back to rest
  let other = null; for (const u of touches.values()) if (u.fx === t.fx && u.i === t.i) other = u;
  active[t.i][t.fx] = other; if (other) fxOn(other); else fxOff(t.i, t.fx);
}
function endAll() { for (const t of touches.values()) finish(t); touches.clear(); }
const rateOf = a => a < .34 ? 4 : a < .67 ? 2 : 1;   // Stutter: a slice every 4, 2 or 1 steps (1/4, 1/8, 1/16)
const stut = [null, null, null, null, null];
function fxOn(t) {
  const a = Math.max(.04, t.amt);
  if (t.fx === 'muffle') { SN().fx(t.i, 'muffle', Math.max(.04, 1 - t.amt)); return; }   // low on the strip closes it in, high lets it through
  if (t.fx !== 'stutter') { SN().fx(t.i, t.fx, a); return; }
  const want = rateOf(a), s = stut[t.i];
  if (s && !s.stop) { s.want = want; return; }
  if (!E.playing) return;
  const g = E.grid(), k = g.bS + Math.ceil((g.now + .4 - g.bS) / want) * want;   // from the next slice line
  stut[t.i] = { k, rate: want, want, stop: false };
}
function fxOff(i, fx) {
  if (fx !== 'stutter') { SN().fx(i, fx, 0); return; }
  const s = stut[i]; if (s) s.stop = true;
}
/* Stutter's gates, scheduled a little ahead of the audio clock each frame; a rate change waits for a line it shares */
function stutTick() {
  const ac = SN().ac; if (!ac) return;
  for (let i = 0; i < 5; i++) { const s = stut[i]; if (!s) continue;
    if (!E.playing) { SN().ungate(i); stut[i] = null; continue; }
    const g = E.grid();
    while (E.stepTime(s.k) < ac.currentTime + .15) {
      const t = E.stepTime(s.k);
      if (s.stop) { SN().gate(i, t, true); stut[i] = null; break; }
      if (s.want !== s.rate && ((s.k - g.bS) % s.want + s.want) % s.want === 0) s.rate = s.want;
      SN().gate(i, t, true); SN().gate(i, E.stepTime(s.k + s.rate / 2), false); s.k += s.rate;
    }
  }
}

/* ---------- layout ---------- */
function measure() {
  SR = []; for (let i = 0; i < 5; i++) SR[i] = rect(cols[i].st);
  DR = { room: rect($('#dRoom')), echo: rect($('#dEcho')), tilt: rect($('#dTilt')) };
}
function poll(force) {
  $('#mix').classList.toggle('fx', page === 'fx');
  for (const b of $$('#mPages button')) { const v = String(b.dataset.p === page); if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v); }
  const all = fxAll();
  for (const b of $$('#mFx button')) { const v = String(b.dataset.fx === all); if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v); }
  for (let i = 0; i < 5; i++) { const nm = cols[i].nm, cls = 'nm' + (M.mute[i] ? ' mute' : '') + (M.solo === i ? ' solo' : '') + (nm.classList.contains('hold') ? ' hold' : '');
    if (nm.className !== cls) nm.className = cls;
    const lab = tr('fx.' + fxOf[i]), fb = cols[i].fb; if (fb.firstChild.textContent !== lab) { fb.firstChild.textContent = lab; fb.setAttribute('aria-label', tname(i) + ': ' + lab); } }
  stutTick();
  if (force) measure();
}
function hide() { endAll(); for (let i = 0; i < 5; i++) { for (const f of FX) if (f !== 'stutter') SN().fx && SN().fx(i, f, 0); if (stut[i]) { SN().ungate(i); stut[i] = null; } } }

/* ---------- drawing: the light layer (fire-lit strips, fog, space dust, stutter slices) and the sharp layer ---------- */
const trails = [];   // echo copies and space dust, living on after the finger lifts
function spawn(t, now, dt) {
  const r = SR[t.i]; if (!r) return;
  const live = t.live, age = live ? 0 : now - t.t1;
  if (t.fx === 'echo') {   // a copy of the touch every echo repeat; after release a few fading repeats (the tail)
    const per = SN().beat ? SN().beat() : .5, n = Math.floor(((live ? now : t.t1) - t.t0) / per), tail = live ? 0 : Math.floor(age / per);
    const k = n + tail; if (k > t.lastE && (live || tail <= 5)) { t.lastE = k; trails.push({ kind: 'echo', i: t.i, x: t.x - r.x, y: t.y - r.y, t0: now, a: (live ? 1 : Math.pow(.6, tail)) * (.4 + .6 * t.amt) }); }
  } else if (t.fx === 'space' && live) {
    let n = dt * (8 + 40 * t.amt); while (n > 0) { if (Math.random() < n) { const a = Math.random() * TAU, v = 8 + 30 * Math.random();
      trails.push({ kind: 'dust', i: t.i, x: t.x - r.x, y: t.y - r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, t0: now, life: 1.6 + 2.2 * t.amt * Math.random() }); } n--; }
  }
}
let lastT = pnow();
function light(now, lv, dt) {
  dt = clamp(now - lastT, 0, .05); lastT = now;
  for (const t of touches.values()) recent.add(t);
  for (const t of recent) spawn(t, now, dt);
  for (let i = 0; i < 5; i++) { const r = SR[i]; if (!r || r.w < 2) continue;
    const m = M.muted(i), a = act[i];
    lx.fillStyle = 'rgba(38,22,17,.9)'; lx.fillRect(r.x, r.y, r.w, r.h);
    lx.fillStyle = ctx.lightGrad(r, 1, HUE.ember, (m ? .03 : .08 + .2 * lv) + .1 * Math.min(1, a), 0); lx.fillRect(r.x, r.y, r.w, r.h);
    if (page === 'level' || page === 'tone') {   // the value as a warm column (level) or a lit band of ticks' glow (tone)
      const v = page === 'level' ? song().tracks[i].level : song().tracks[i].knob, h = r.h * v;
      lx.fillStyle = toneK(i, m ? .08 : .16 + .14 * Math.min(1, a), 1.3); lx.fillRect(r.x, r.y + r.h - h, r.w, h);
    }
    if (page !== 'fx') continue;
    lx.save(); lx.beginPath(); lx.rect(r.x, r.y, r.w, r.h); lx.clip();
    const mu = active[i].muffle, st = stut[i];
    if (mu) {   // fog filling down from the top to the finger: the lower the finger, the more of the strip is fogged; slow drifting blobs in it
      const depth = r.h * Math.max(.06, 1 - mu.amt), g = lx.createLinearGradient(0, r.y, 0, r.y + depth);
      g.addColorStop(0, 'rgba(120,104,96,.75)'); g.addColorStop(.75, 'rgba(96,82,76,.5)'); g.addColorStop(1, 'rgba(80,70,66,0)');
      lx.fillStyle = g; lx.fillRect(r.x, r.y, r.w, depth);
      for (let k = 0; k < 4; k++) { const bx = r.x + r.w * (.5 + .45 * Math.sin(now * (.3 + k * .13) + k * 2)), by = r.y + depth * (.2 + .2 * k), br = r.w * (.35 + .1 * k);
        const rg = lx.createRadialGradient(bx, by, 0, bx, by, br); rg.addColorStop(0, 'rgba(150,132,120,.35)'); rg.addColorStop(1, 'rgba(150,132,120,0)');
        lx.fillStyle = rg; lx.fillRect(r.x, r.y, r.w, depth); }
    }
    if (st && E.playing) {   // the strip cut into slices; the one the gate is in, lit while it is open
      const c = E.clock(), n = 16 / st.rate, rel = c.step, idx = Math.floor(rel / st.rate) % n, open = (rel % st.rate) < st.rate / 2, sh = r.h / n;
      lx.fillStyle = toneK(i, open ? .55 : .12, 1.4); lx.fillRect(r.x, r.y + idx * sh, r.w, sh);
    }
    lx.restore();
  }
  // space dust: soft squares spreading and fading, on the dither grid
  const D = ctx.D;
  for (let k = trails.length - 1; k >= 0; k--) { const p = trails[k], age = now - p.t0, r = SR[p.i];
    if (p.kind !== 'dust') continue;
    if (!r || age > p.life) { trails.splice(k, 1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .985; p.vy *= .985;
    const f = age / p.life, sz = D * (1 + Math.floor(f * 3)), x = r.x + p.x, y = r.y + p.y;
    if (x < r.x || x > r.x + r.w || y < r.y || y > r.y + r.h) continue;
    lx.fillStyle = rgba(f < .3 ? HUE.cream : HUE.glow, (1 - f) * .7); lx.fillRect(Math.floor(x / D) * D, Math.floor(y / D) * D, sz, sz);
  }
}
const recent = new Set();   // touches let go, kept a few seconds for their tails
function draw(now, c) {
  for (const t of touches.values()) recent.add(t);
  for (const t of recent) if (!t.live && now - t.t1 > 4) recent.delete(t);
  const s = song();
  ctx.drawDial(DR.room, s.room); ctx.drawDial(DR.echo, s.echo); ctx.drawDial(DR.tilt, s.tilt, true);
  g2.lineCap = 'butt';
  for (let i = 0; i < 5; i++) { const r = SR[i]; if (!r || r.w < 2) continue;
    const m = M.muted(i), al = m ? .4 : 1;
    g2.strokeStyle = rgba(INK, .22 * al); g2.lineWidth = 1; g2.strokeRect(Math.round(r.x) + .5, Math.round(r.y) + .5, Math.round(r.w) - 1, Math.round(r.h) - 1);
    const fs = ctx.phone ? 9 : 10;
    if (page === 'level') {
      const v = s.tracks[i].level, y = r.y + r.h * (1 - v);
      g2.fillStyle = rgba(CREAM, .9 * al); g2.fillRect(r.x + 4, y - 1.5, r.w - 8, 3);
      const u = r.y + r.h * (1 - .8); g2.fillStyle = rgba(INK, .35); g2.fillRect(r.x, u, 5, 1); g2.fillRect(r.x + r.w - 5, u, 5, 1);   // unity
      text(Math.round(v * 100) + '', r.x + r.w / 2, r.y + r.h - 10, fs, rgba(INK, .6 * al), 'center', .08);
    } else if (page === 'tone') {
      const v = s.tracks[i].knob, n = 16;
      for (let k = 0; k <= n; k++) { const y = r.y + r.h - 6 - (r.h - 26) * k / n, on = k / n <= v + 1e-6, w = (k % 4 ? .28 : .5) * r.w;
        g2.fillStyle = on ? toneK(i, .85 * al, 1.3) : rgba(INK, .18); g2.fillRect(r.x + (r.w - w) / 2, y, w, k % 4 ? 1 : 2); }
      const y = r.y + r.h - 6 - (r.h - 26) * v; g2.fillStyle = rgba(CREAM, .9 * al); g2.fillRect(r.x + 4, y - 1.5, r.w - 8, 3);
      text(tr('knob.' + i), r.x + r.w / 2, r.y + 10, fs, rgba(INK, .6 * al), 'center', .08);
    } else drawFx(i, r, now, al, fs);
  }
}
function drawFx(i, r, now, al, fs) {
  g2.save(); g2.beginPath(); g2.rect(r.x, r.y, r.w, r.h); g2.clip();
  // echo copies: rings drifting up from where the finger was, fading
  for (let k = trails.length - 1; k >= 0; k--) { const p = trails[k]; if (p.kind !== 'echo' || p.i !== i) continue;
    const age = now - p.t0; if (age > 1.8) { trails.splice(k, 1); continue; }
    const q = age / 1.8; arc(r.x + p.x, r.y + p.y - age * 42, 5 + q * 18, 0, TAU, 1.3, rgba(CREAM, p.a * (1 - q) * .8 * al)); }
  // where each finger is: a line across, with the effect's mark
  for (const t of recent) { if (!t.live || t.i !== i) continue;
    const y = clamp(t.y, r.y, r.y + r.h); g2.fillStyle = rgba(CREAM, .85); g2.fillRect(r.x, y - .75, r.w, 1.5);
    if (t.fx === 'stutter') { const n = 16 / rateOf(t.amt); for (let k = 1; k < n; k++) { g2.fillStyle = rgba(INK, .35); g2.fillRect(r.x, r.y + r.h * k / n, r.w, 1); }
      text('1/' + (16 / rateOf(t.amt) * 1), r.x + r.w / 2, y - 12, fs, rgba(CREAM, .9), 'center', .06); }
    else if (t.fx === 'muffle') { g2.beginPath(); for (let x = 0; x <= r.w; x += 3) { const yy = r.y + r.h * Math.max(.06, 1 - t.amt) + Math.sin(x * .15 + now * 2) * 2; x ? g2.lineTo(r.x + x, yy) : g2.moveTo(r.x, yy); }
      g2.strokeStyle = rgba(INK, .5); g2.lineWidth = 1; g2.stroke(); }
    else dot(t.x, y, 3.5, CREAM);
  }
  g2.restore();
}
return { measure, poll, light, draw, hide };
};
