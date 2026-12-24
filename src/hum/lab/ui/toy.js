/* The Toy: a row of the notes of a key and scale within the player's range, and a mote that rides the
   pitch along it. Scale mode lights the note being sung; Target mode asks for one note and measures how it is
   found (no timing). Range comes from "Find my range" (room, lowest, highest) or the − and + buttons. */

import { scaleNotes, noteName, NAMES, fmtCents, pc, centsOff, midiToHz } from '../../engine/notes.js';
import { HoldCatcher } from '../../engine/range.js';
import { TargetTrial } from '../../engine/target.js';
import { tone } from '../../engine/tone.js';
import { HistoryView } from './history.js';
import { controls, kv } from './controls.js';
import { fit, C, FONT } from './canvas.js';

const $ = s => document.querySelector(s);
const SCALE_NAMES = { pentatonic: 'Major pentatonic', minorPentatonic: 'Minor pentatonic', major: 'Major', minor: 'Minor', chromatic: 'Chromatic' };

export class Toy {
  constructor(app) {
    this.app = app;
    const t = app.toy;
    this.hist = new HistoryView($('#hist2'), app.store, { seconds: 5, compact: true });
    this.heat = new Map(); this.trial = null; this.target = null; this.drone = null; this.hit = null; this.cal = null;
    this.attempts = app.attempts = [];
    this.tState = { cents: null, inTol: false, progress: 0 };

    $('#key').innerHTML = NAMES.map((n, i) => `<option value="${i}">${n}</option>`).join('');
    $('#scale').innerHTML = Object.entries(SCALE_NAMES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
    $('#key').value = t.key; $('#scale').value = t.scale;
    $('#key').onchange = e => { t.key = +e.target.value; this.changed(); };
    $('#scale').onchange = e => { t.scale = e.target.value; this.changed(); };
    for (const b of document.querySelectorAll('#mode button')) b.onclick = () => this.setMode(b.dataset.mode);
    for (const b of document.querySelectorAll('.nudge')) b.onclick = () => {
      const d = +b.dataset.d;
      if (b.dataset.r === 'lo') t.lo = Math.min(t.hi - 3, Math.max(28, t.lo + d)); else t.hi = Math.max(t.lo + 3, Math.min(96, t.hi + d));
      this.changed();
    };
    $('#calib').onclick = () => this.calibrate();
    $('#calAgain').onclick = () => this.calibrate();
    $('#calSkip').onclick = () => this.calStep(this.cal?.step === 'room' ? 'low' : this.cal?.step === 'low' ? 'high' : 'done');
    $('#calDone').onclick = () => this.calClose();

    controls($('#cfgTarget'), [
      { k: 'holdMs', label: 'Hold for', type: 'range', min: 200, max: 2000, step: 100, fmt: v => (v / 1000).toFixed(1) + ' s' },
      { k: 'fold', label: 'Any octave counts', type: 'check' },
      { k: 'auto', label: 'Next after a hit', type: 'check' },
      { k: 'listen', label: 'Listen while the tone plays', type: 'check', title: 'Off: readings are ignored while the reference plays, so the speaker can\'t answer for you. On: tests the leak.' }
    ], t, () => { app.persist(); if (this.target != null) this.setTarget(this.target, false); });
    $('#tPlay').onclick = () => this.playRef();
    $('#tDrone').onclick = () => this.toggleDrone();
    $('#tNext').onclick = () => this.next();

    app.listeners.add(r => this.feed(r));
    this.setMode(t.mode);
    this.build();
  }

  notes() { const t = this.app.toy; return scaleNotes(t.key, t.scale, t.lo, t.hi); }

  /* the key's root nearest the middle of the range */
  home(ns) {
    const t = this.app.toy, mid = (t.lo + t.hi) / 2, roots = ns.filter(m => pc(m) === t.key);
    return (roots.length ? roots : ns).reduce((a, b) => Math.abs(b - mid) < Math.abs(a - mid) ? b : a, ns[0]);
  }

  changed() {
    this.app.setNotes(); this.app.persist(); this.build();
    if (this.target != null && !this.notes().includes(this.target)) this.next(false);
  }

  setMode(m) {
    this.app.toy.mode = m; this.app.persist();
    for (const b of document.querySelectorAll('#mode button')) b.setAttribute('aria-pressed', b.dataset.mode === m);
    $('#scaleInfo').hidden = m !== 'scale'; $('#targetBox').hidden = m !== 'target';
    if (m === 'target' && this.target == null) this.next(false);
    if (m !== 'target') this.stopDrone();
    this.build();
  }

  build() {
    const t = this.app.toy, ns = this.ns = this.notes(), home = this.home(ns), box = $('#cells');
    $('#rLo').textContent = noteName(t.lo); $('#rHi').textContent = noteName(t.hi);
    box.innerHTML = '';
    this.cells = new Map();
    for (const m of ns) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'cell' + (m === home ? ' home' : '') + (t.mode === 'target' && m === this.target ? ' target' : '');
      b.innerHTML = `<i></i><b>${NAMES[pc(m)]}</b><small>${Math.floor(m / 12) - 1}</small>`;
      b.onclick = () => t.mode === 'target' ? this.setTarget(m, true) : this.play(m, .8);
      box.append(b); this.cells.set(m, b);
    }
    box.style.setProperty('--n', ns.length);
  }

  /* x of a pitch along the row, as a fraction: notes sit at cell centres, pitches between them in proportion */
  pos(m) {
    const ns = this.ns, n = ns.length;
    if (!n) return .5;
    const at = i => (i + .5) / n;
    if (n === 1) return Math.max(0, Math.min(1, at(0) + (m - ns[0]) / 12));
    let i = 0;
    while (i < n - 2 && m > ns[i + 1]) i++;
    const f = (m - ns[i]) / (ns[i + 1] - ns[i]);
    return at(i + f);
  }

  /* ---------- sound ---------- */
  play(m, dur = 1) {
    const live = this.app.live;
    if (!live.ac) return null;
    const v = tone(live.ac, live.out.effects, m, { dur });
    if (!this.app.toy.listen) this.app.muteUntil = Math.max(this.app.muteUntil, v.end + .15);
    return v;
  }

  playRef() {
    if (this.target == null) return;
    const v = this.play(this.target, 1);
    if (v && this.trial && !this.trial.result) this.trial.start(this.app.toy.listen ? this.app.live.ac.currentTime : v.end + .15);
  }

  toggleDrone() {
    if (this.drone) return this.stopDrone();
    const live = this.app.live;
    if (!live.ac || this.target == null) return;
    this.drone = tone(live.ac, live.out.effects, this.target, { dur: Infinity, level: .05 });
    $('#tDrone').setAttribute('aria-pressed', 'true');
  }

  stopDrone() { if (this.drone) { this.drone.stop(); this.drone = null; } $('#tDrone').setAttribute('aria-pressed', 'false'); }

  /* ---------- target ---------- */
  setTarget(m, play) {
    const t = this.app.toy, cfg = this.app.cfg, droning = !!this.drone;
    this.stopDrone();
    this.target = m; this.hit = null;
    this.trial = new TargetTrial({ note: m, tolerance: cfg.tolerance, holdMs: t.holdMs, fold: t.fold });
    this.trial.start(this.app.live.ac?.currentTime ?? 0);
    for (const [n, b] of this.cells || []) b.classList.toggle('target', n === m);
    if (droning) this.toggleDrone();
    else if (play) this.playRef();
  }

  next(play = true) {
    const ns = this.notes().filter(m => m !== this.target);
    if (!ns.length) return;
    this.setTarget(ns[Math.floor(Math.random() * ns.length)], play && this.app.running);
  }

  feed(r) {
    if (this.cal) this.calFeed(r);
    if (r.locked && r.note != null) this.heat.set(r.note, 1);
    if (!this.trial || (r.muted && !this.app.toy.listen)) return;
    const s = this.tState = this.trial.feed(r);
    if (s.result) {
      this.hit = { ...s.result, at: performance.now() };
      this.attempts.unshift(s.result); this.attempts.length = Math.min(this.attempts.length, 50);
      this.renderAttempts();
      if (this.app.toy.auto) setTimeout(() => { if (this.hit && this.hit.note === this.target) this.next(); }, 1300);
    }
  }

  renderAttempts() {
    const a = this.attempts, f = x => Number.isFinite(x) ? x.toFixed(0) : '–', s = x => Number.isFinite(x) ? (x / 1000).toFixed(1) + ' s' : '–';
    const mean = k => a.reduce((x, y) => x + (Number.isFinite(y[k]) ? y[k] : 0), 0) / a.length;
    $('#attempts').innerHTML = !a.length ? '' :
      `<tr><th>Note</th><th title="from the target (or the end of its tone) to holding it">found in</th><th title="from your first sound">from sound</th><th>mean</th><th>σ</th></tr>` +
      `<tr class="avg"><td>avg of ${a.length}</td><td>${s(mean('findMs'))}</td><td>${s(mean('fromSoundMs'))}</td><td>${f(a.reduce((x, y) => x + Math.abs(y.mean), 0) / a.length)}¢ off</td><td>${f(mean('sigma'))}¢</td></tr>` +
      a.slice(0, 8).map(r => `<tr><td>${noteName(r.note)}${r.sung !== r.note ? ' (' + noteName(r.sung) + ')' : ''}</td><td>${s(r.findMs)}</td><td>${s(r.fromSoundMs)}</td><td>${fmtCents(r.mean)}</td><td>${f(r.sigma)}¢</td></tr>`).join('');
  }

  /* ---------- range ---------- */
  calibrate() {
    if (!this.app.running) { $('#calSheet').hidden = false; this.cal = { step: 'off' }; this.calShow('Start the input first', 'Use Start at the top, then try again.', 0, ''); return; }
    $('#calSheet').hidden = false;
    this.calStep('room');
  }

  calStep(step) {
    const t = this.app.toy;
    this.cal = { step, t0: this.app.last?.tEnd ?? 0, dbs: [], catcher: new HoldCatcher({ holdMs: 1200, spread: 60 }) };
    $('#calDone').hidden = step !== 'done'; $('#calSkip').hidden = step === 'done' || step === 'off';
    if (step === 'room') this.calShow('Quiet, please', 'Measuring the room for a moment.', 0, '');
    if (step === 'low') this.calShow('Your lowest note', 'Hum the lowest note you can hold comfortably, and hold it.', 0, '–');
    if (step === 'high') this.calShow('Your highest note', 'Now the highest note you can hold comfortably.', 0, '–');
    if (step === 'done') {
      t.calibrated = true; this.changed();
      this.calShow('Your range', `${noteName(t.lo)} to ${noteName(t.hi)}: ${t.hi - t.lo} semitones, ${this.notes().length} notes of the scale. − and + adjust it any time.`, 1, `${noteName(t.lo)}–${noteName(t.hi)}`);
      this.cal = null;
    }
  }

  calShow(title, text, p, note) { $('#calTitle').textContent = title; $('#calText').textContent = text; $('#calBar').style.width = p * 100 + '%'; $('#calNote').textContent = note; }

  calFeed(r) {
    const c = this.cal, t = this.app.toy, cfg = this.app.cfg;
    if (c.step === 'room') {
      c.dbs.push(r.db);
      const p = (r.tEnd - c.t0) / 1.5;
      $('#calBar').style.width = Math.min(1, p) * 100 + '%';
      if (p >= 1) {
        const s = c.dbs.sort((a, b) => a - b);
        cfg.floorDb = Math.round(s[Math.floor(s.length * .9)]);
        this.app.persist();
        this.calStep('low');
      }
      return;
    }
    if (c.step !== 'low' && c.step !== 'high') return;
    const s = c.catcher.feed(r);
    $('#calBar').style.width = s.progress * 100 + '%';
    $('#calNote').textContent = s.midi != null ? `${noteName(s.midi)} ${fmtCents((s.midi - Math.round(s.midi)) * 100)}` : '–';
    if (s.done != null) {
      const m = Math.round(s.done);
      if (c.step === 'low') { t.lo = m; if (t.hi < m + 3) t.hi = m + 12; this.calStep('high'); }
      else { t.hi = Math.max(m, t.lo + 3); this.calStep('done'); }
    }
  }

  calClose() { $('#calSheet').hidden = true; this.cal = null; }

  /* ---------- picture ---------- */
  draw() {
    const app = this.app, r = app.last, t = app.toy, cfg = app.cfg;
    this.hist.draw({ lo: t.lo - 3, hi: t.hi + 3, notes: cfg.notes, key: t.key, tolerance: cfg.tolerance, floorDb: cfg.floorDb, gateDb: cfg.gateDb, show: { marks: false } });
    const mote = $('#mote'), raw = $('#moteRaw');
    mote.hidden = !(r && r.smooth != null);
    raw.hidden = !(r && r.raw && r.gate === 'voiced');
    if (r && r.smooth != null) { mote.style.left = this.pos(r.smooth) * 100 + '%'; mote.className = r.locked ? 'lock' : r.inTol ? 'in' : ''; }
    if (r && r.raw) raw.style.left = this.pos(r.raw.midi) * 100 + '%';
    for (const [m, b] of this.cells) {
      const on = r && r.note === m && r.smooth != null;
      const close = on ? Math.max(0, 1 - Math.abs(r.cents) / (cfg.tolerance * 2)) : 0;
      const h = (this.heat.get(m) || 0) * .985;
      this.heat.set(m, h);
      b.style.setProperty('--on', close.toFixed(2)); b.style.setProperty('--heat', h.toFixed(2));
      b.classList.toggle('on', !!on); b.classList.toggle('lock', !!(on && r.locked));
    }
    if (t.mode === 'scale') this.drawScale(r); else this.drawTarget(r);
  }

  drawScale(r) {
    const has = r && r.note != null && r.smooth != null;
    $('#sNote').textContent = has ? noteName(r.note) : '–';
    $('#sCents').textContent = has ? fmtCents(r.cents) : '';
    $('#sCents').className = has && r.locked ? 'lock' : has && r.inTol ? 'in' : '';
    const dl = $('#sDetail'); dl.innerHTML = '';
    if (!has) { kv(dl, 'Listening', r && r.gate === 'unclear' ? 'sound, but no clear pitch' : 'hum or sing a note'); return; }
    kv(dl, 'Pitch', `${midiToHz(r.smooth).toFixed(1)} Hz${this.ns.includes(r.note) ? '' : ' · outside the row'}`);
    kv(dl, 'Steadiness σ', r.sigma != null ? r.sigma.toFixed(0) + '¢' : '–');
    kv(dl, 'In tune for', r.noteMs ? (r.noteMs / 1000).toFixed(1) + ' s' : '–');
    kv(dl, 'Clarity', r.clarity.toFixed(2));
  }

  drawTarget(r) {
    const s = this.tState, t = this.app.toy, cfg = this.app.cfg, ac = this.app.live.ac;
    $('#tNote').textContent = this.target != null ? noteName(this.target) : '–';
    $('#hold').style.width = (this.hit ? 1 : s.progress) * 100 + '%';
    let say;
    if (this.hit && performance.now() - this.hit.at < 2500) say = `Found in ${(this.hit.findMs / 1000).toFixed(1)} s · mean ${fmtCents(this.hit.mean)} · σ ${this.hit.sigma.toFixed(0)}¢`;
    else if (!this.app.running) say = 'Start the input to play';
    else if (ac && ac.currentTime < this.app.muteUntil && !t.listen) say = 'Listen…';
    else if (s.inTol) say = 'In tune: hold it';
    else if (s.cents != null && !t.fold && Math.abs(Math.abs(s.cents) - 1200) < 100) say = s.cents > 0 ? 'An octave high' : 'An octave low';
    else if (s.cents != null) say = s.cents > 0 ? 'Lower' : 'Higher';
    else say = 'Hum the note';
    $('#tSay').textContent = say;
    this.drawGauge(r, s, cfg.tolerance);
  }

  /* cents from the target: ±150 shown, the tolerance band, the smoothed needle and a raw tick */
  drawGauge(r, s, tol) {
    const g = fit($('#gauge')), { w, h } = g, span = 150, X = c => w / 2 + Math.max(-1, Math.min(1, c / span)) * (w / 2 - 20);
    g.fillStyle = '#9a935033'; g.fillRect(X(-tol), 4, X(tol) - X(-tol), h - 18);
    g.strokeStyle = C.rule; g.lineWidth = 1; g.font = FONT; g.fillStyle = C.rule; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    for (const c of [-150, -100, -50, 0, 50, 100, 150]) { const x = Math.round(X(c)) + .5; g.beginPath(); g.moveTo(x, h - 16); g.lineTo(x, h - (c ? 12 : 8)); g.stroke(); g.fillText(c ? (c > 0 ? '+' : '−') + Math.abs(c) : '0', x, h - 1); }
    if (r && r.raw && r.gate === 'voiced' && this.target != null) {
      const c = centsOff(r.raw.midi, this.target, this.app.toy.fold);
      g.fillStyle = C.cream; g.globalAlpha = .5; g.fillRect(X(c) - 1, 10, 2, h - 30); g.globalAlpha = 1;
    }
    if (s.cents != null) {
      const x = X(s.cents), off = Math.abs(s.cents) > span;
      g.fillStyle = s.inTol ? C.glow : C.ember; g.fillRect(x - 2, 4, 4, h - 18);
      if (off) { g.textAlign = s.cents > 0 ? 'right' : 'left'; g.fillText(fmtCents(s.cents), s.cents > 0 ? w - 26 : 26, 16); }
    }
  }
}
