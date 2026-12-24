/* The Lab view: the pitch history, the detector's window, the current reading, timing, input and engine
   settings, and the tests (room floor, loopback, bench, report). */

import { DEFAULTS } from '../../engine/analyser.js';
import { VOICES } from '../../engine/synth.js';
import { hzToMidi, midiToHz, noteName, fmtCents } from '../../engine/notes.js';
import { loopback } from '../../engine/loopback.js';
import { precision, latency } from '../../engine/bench.js';
import { HistoryView, SERIES } from './history.js';
import { drawScope } from './scope.js';
import { controls, kv, esc } from './controls.js';

const $ = s => document.querySelector(s);
const ms = (n, d = 0) => Number.isFinite(n) ? n.toFixed(d) + ' ms' : '–';
const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN;
const med = a => { if (!a.length) return NaN; const s = a.slice().sort((x, y) => x - y); return s[s.length >> 1]; };
const hzNote = hz => `${hz.toFixed(1)} Hz · ${noteName(hzToMidi(hz))} ${fmtCents((hzToMidi(hz) - Math.round(hzToMidi(hz))) * 100)}`;

export class Lab {
  constructor(app) {
    this.app = app;
    const sr = () => app.an?.sr || 48000, cfg = app.cfg;
    this.hist = new HistoryView($('#hist'), app.store, { seconds: 6 });
    this.show = Object.fromEntries(Object.keys(SERIES).map(k => [k, true]));
    for (const [k, label] of Object.entries(SERIES)) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'key k-' + k; b.textContent = label;
      b.setAttribute('aria-pressed', 'true');
      b.onclick = () => { this.show[k] = !this.show[k]; b.setAttribute('aria-pressed', this.show[k]); };
      $('#legend').append(b);
    }

    // engine settings
    const save = () => app.persist();
    const hopMs = v => (v / sr() * 1000).toFixed(1) + ' ms';
    this.refreshDet = controls($('#cfgDet'), [
      { k: 'method', label: 'Method', type: 'select', options: [['mpm', 'MPM'], ['yin', 'YIN']], title: 'MPM: McLeod pitch method (NSDF). YIN: cumulative mean normalized difference.' },
      { k: 'win', label: 'Window', type: 'select', options: [[1024, '1024'], [2048, '2048'], [4096, '4096']], fmt: hopMs, title: 'Samples per analysis. Longer: steadier and lower notes, but later.' },
      { k: 'hop', label: 'Hop', type: 'select', options: [[128, '128'], [256, '256'], [512, '512'], [1024, '1024']], fmt: hopMs, title: 'How often a window is analysed.' },
      { k: 'minHz', label: 'Lowest', type: 'range', min: 40, max: 200, step: 5, fmt: v => `${v} Hz · ${noteName(hzToMidi(v))}` },
      { k: 'maxHz', label: 'Highest', type: 'range', min: 300, max: 2500, step: 50, fmt: v => `${v} Hz · ${noteName(hzToMidi(v))}` },
      { k: 'mpmK', label: 'Peak k', type: 'range', min: .7, max: 1, step: .01, when: c => c.method === 'mpm', title: 'Takes the first peak at least k × the highest. Lower: fewer octave-down errors, more octave-up ones.' },
      { k: 'yinThr', label: 'Threshold', type: 'range', min: .05, max: .5, step: .01, when: c => c.method === 'yin', title: 'Takes the first dip under this.' }
    ], cfg, save);
    this.refreshTrack = controls($('#cfgTrack'), [
      { k: 'clarityMin', label: 'Clarity gate', type: 'range', min: .5, max: 1, step: .01, title: 'Readings less periodic than this are ignored (breath, consonants, noise).' },
      { k: 'gateDb', label: 'Level gate', type: 'range', min: 0, max: 40, step: 1, fmt: (v, c) => `+${v} dB → ${(c.floorDb + v).toFixed(0)} dB` },
      { k: 'floorDb', label: 'Room floor', type: 'range', min: -100, max: -20, step: 1, fmt: v => v + ' dB', title: 'Set by Measure room.' },
      { k: 'median', label: 'Median', type: 'select', options: [[1, 'off'], [3, '3'], [5, '5'], [7, '7'], [9, '9']], fmt: (v, c) => '≈' + ((v - 1) / 2 * c.hop / sr() * 1000).toFixed(0) + ' ms' },
      { k: 'octaveMs', label: 'Octave guard', type: 'range', min: 0, max: 200, step: 10, fmt: v => v ? v + ' ms' : 'off', title: 'A jump of exactly an octave counts only after lasting this long.' },
      { k: 'holdMs', label: 'Hold', type: 'range', min: 0, max: 500, step: 10, fmt: v => v + ' ms', title: 'Keeps the last pitch this long when the sound drops out.' },
      { k: 'smooth', label: 'Smoothing', type: 'select', options: [['none', 'None'], ['ema', 'Average (EMA)'], ['euro', 'One Euro']] },
      { k: 'emaMs', label: 'Time constant', type: 'range', min: 5, max: 300, step: 5, fmt: v => v + ' ms', when: c => c.smooth === 'ema' },
      { k: 'euroMin', label: 'Min cutoff', type: 'range', min: .1, max: 10, step: .1, fmt: v => v + ' Hz', when: c => c.smooth === 'euro', title: 'Smoothing while the pitch is steady (lower: smoother, later).' },
      { k: 'euroBeta', label: 'Speed', type: 'range', min: 0, max: 3, step: .05, when: c => c.smooth === 'euro', title: 'How much faster the filter follows a moving pitch.' },
      { k: 'snapSt', label: 'Snap jumps', type: 'range', min: 0, max: 12, step: .5, fmt: v => v ? `> ${v} st` : 'off', when: c => c.smooth !== 'none', title: 'A jump bigger than this skips the smoothing.' },
      { k: 'tolerance', label: 'Tolerance', type: 'range', min: 5, max: 100, step: 5, fmt: v => '±' + v + '¢' },
      { k: 'hysteresis', label: 'Hysteresis', type: 'range', min: 0, max: 50, step: 1, fmt: v => v + '¢', title: 'How much closer another note has to be before the match changes.' },
      { k: 'lockMs', label: 'Lock after', type: 'range', min: 0, max: 400, step: 10, fmt: v => v + ' ms', title: 'In tolerance this long counts as a locked note.' }
    ], cfg, save);
    $('#defaults').onclick = () => {
      const keep = { floorDb: cfg.floorDb, notes: cfg.notes };
      Object.assign(cfg, DEFAULTS, keep);
      this.refreshDet(); this.refreshTrack(); save();
    };

    // input
    for (const b of document.querySelectorAll('#source button')) b.onclick = () => app.start(b.dataset.src).catch(e => this.note('#roomOut', e.message));
    const restartMic = () => { save(); if (app.running && app.input.source === 'mic') app.start('mic').catch(e => console.error(e)); };
    const dev = document.createElement('label'); dev.className = 'ctl ctl-select';
    dev.innerHTML = '<span>Device</span><select id="device"><option value="">Default</option></select><output></output>';
    $('#micBox').append(dev);
    $('#device').onchange = e => { app.input.deviceId = e.target.value; restartMic(); };
    this.refreshMic = controls($('#micBox'), [
      { k: 'ec', label: 'Echo cancellation', type: 'check' },
      { k: 'ns', label: 'Noise suppression', type: 'check' },
      { k: 'agc', label: 'Auto gain', type: 'check' },
      { k: 'hint', label: 'Latency hint', type: 'select', options: [['interactive', 'Interactive'], ['balanced', 'Balanced'], ['playback', 'Playback']], title: 'The context\'s buffer: smaller is earlier, larger is safer on phones.' }
    ], app.input, k => { if (k === 'hint') { save(); if (app.running) app.start().catch(e => console.error(e)); } else restartMic(); });
    this.refreshTest = controls($('#testBox'), [
      { k: 'voice', label: 'Voice', type: 'select', options: Object.entries(VOICES).map(([k, v]) => [k, v.label]) },
      { k: 'midi', label: 'Pitch', type: 'range', min: 36, max: 88, step: .05, fmt: v => `${noteName(v)} ${fmtCents((v - Math.round(v)) * 100)} · ${midiToHz(v).toFixed(1)} Hz` },
      { k: 'vibCents', label: 'Vibrato', type: 'range', min: 0, max: 100, step: 5, fmt: v => '±' + v + '¢' },
      { k: 'vibHz', label: 'Vibrato rate', type: 'range', min: 3, max: 8, step: .5, fmt: v => v + ' Hz', when: t => t.vibCents > 0 },
      { k: 'noise', label: 'Room noise', type: 'range', min: 0, max: .2, step: .005, fmt: v => v ? (20 * Math.log10(v / Math.sqrt(3))).toFixed(0) + ' dB' : 'off' },
      { k: 'pulse', label: 'Pulse on and off', type: 'check', title: 'Starts and stops the tone, for onset timing.' },
      { k: 'monitor', label: 'Hear it', type: 'check' }
    ], app.input.test, (k, v) => { app.live.setTest({ [k]: v }); save(); });

    // tests
    $('#room').onclick = () => this.measureRoom();
    $('#loop').onclick = () => this.runLoopback();
    $('#bench').onclick = () => this.runBench();
    $('#report').onclick = () => this.copyReport();
    const snr = document.createElement('select'); snr.id = 'benchSnr';
    for (const [v, l] of [['', 'clean'], ['30', '30 dB SNR'], ['20', '20 dB SNR'], ['10', '10 dB SNR']]) { const o = document.createElement('option'); o.value = v; o.textContent = l; snr.append(o); }
    $('#bench').after(snr);
    this.tick = 0;
  }

  note(sel, text) { $(sel).textContent = text; }

  /* after a (re)start: the source buttons, the device list, what the browser applied */
  async refreshInput() {
    const app = this.app, src = app.input.source;
    for (const b of document.querySelectorAll('#source button')) b.setAttribute('aria-pressed', app.running && b.dataset.src === src);
    this.refreshDet(); this.refreshTrack();   // values shown in ms depend on the sample rate
    $('#micBox').hidden = src !== 'mic'; $('#testBox').hidden = src !== 'test';
    const a = app.applied, req = app.input, dl = $('#applied');
    dl.innerHTML = '';
    if (src === 'mic' && a) {
      const flag = (k, r) => a[k] === undefined ? 'not reported' : (a[k] ? 'on' : 'off') + (a[k] !== r ? ' ⚠ asked ' + (r ? 'on' : 'off') : '');
      kv(dl, 'Device', a.label || '–');
      kv(dl, 'Echo cancellation', flag('echoCancellation', req.ec));
      kv(dl, 'Noise suppression', flag('noiseSuppression', req.ns));
      kv(dl, 'Auto gain', flag('autoGainControl', req.agc));
      if (a.voiceIsolation !== undefined) kv(dl, 'Voice isolation', a.voiceIsolation ? 'on' : 'off');
      kv(dl, 'Mic sample rate', a.sampleRate ? a.sampleRate + ' Hz' : '–');
      kv(dl, 'Channels', a.channelCount ?? '–');
    }
    try {
      if (app.running && src === 'mic') {
        const sel = $('#device'), list = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audioinput');
        sel.innerHTML = '<option value="">Default</option>' + list.map(d => `<option value="${d.deviceId}">${esc(d.label || 'Microphone')}</option>`).join('');
        sel.value = app.input.deviceId;
      }
    } catch (e) {}
  }

  async measureRoom() {
    const app = this.app;
    if (!app.running) return this.note('#roomOut', 'Start the input first.');
    this.note('#roomOut', 'Measuring… stay quiet.');
    const dbs = [], off = r => dbs.push(r.db);
    app.listeners.add(off);
    await new Promise(r => setTimeout(r, 2000));
    app.listeners.delete(off);
    const s = dbs.sort((a, b) => a - b), floor = s[Math.floor(s.length * .9)];   // a loud moment shouldn't set it, the usual level should
    app.cfg.floorDb = Math.round(floor);
    this.refreshTrack(); app.persist();
    this.note('#roomOut', `Room ${app.cfg.floorDb} dB (quietest ${s[0].toFixed(0)} dB). Gate at ${app.cfg.floorDb + app.cfg.gateDb} dB.`);
    return app.cfg.floorDb;
  }

  async runLoopback() {
    const app = this.app;
    if (!app.running) return this.note('#loopOut', 'Start the input first.');
    this.note('#loopOut', 'Beeping…');
    const r = app.stats.loop = await loopback(app.live, { trials: 5 });
    const heard = r.trials.filter(Boolean);
    this.note('#loopOut', heard.length
      ? `Round trip ${ms(r.median)} (${r.trials.map(t => t ? t.ms.toFixed(0) : '–').join(', ')}); heard at ${med(heard.map(t => t.db)).toFixed(0)} dB. The context claims ${ms(r.output)} for output, which leaves ≈${ms(r.median - r.output)} for input.`
      : 'The microphone did not hear the beeps: speaker off or too quiet, or echo cancellation removed them.');
  }

  async runBench() {
    const app = this.app, out = $('#benchRes'), snr = $('#benchSnr').value ? +$('#benchSnr').value : null;
    const cfg = { ...app.cfg }, sr = app.an?.sr || 48000, rows = [];
    this.note('#benchOut', 'Running…');
    out.innerHTML = '';
    for (const v of Object.keys(VOICES)) {
      await new Promise(r => setTimeout(r, 0));
      rows.push(...precision(cfg, { voices: [v], from: 40, to: 84, step: 3, snr, sr }));
    }
    await new Promise(r => setTimeout(r, 0));
    const lat = latency(cfg, { sr });
    const pct = x => (x * 100).toFixed(1) + '%', c = x => Number.isFinite(x) ? x.toFixed(1) + '¢' : '–';
    out.innerHTML = `<table class="bench"><tr><th>Voice</th><th title="median |error| of raw detections">raw</th><th title="95th percentile">p95</th><th title="after the tracker">out</th><th title="raw readings more than 3 semitones off (octave errors)">gross raw</th><th title="after the tracker">gross out</th><th title="frames the gate dropped">gated</th></tr>` +
      rows.map(r => `<tr><td>${esc(r.label)}</td><td>${c(r.rawMedian)}</td><td>${c(r.rawP95)}</td><td>${c(r.outMedian)}</td><td>${pct(r.grossRaw)}</td><td>${pct(r.grossOut)}</td><td>${pct(r.gated)}</td></tr>`).join('') +
      `</table><table class="bench"><tr><th>Delay</th><th title="the gate opens">voiced</th><th title="first frame in tolerance">match</th><th title="held for Lock after">lock</th></tr>` +
      lat.map(r => `<tr><td>${r.name}</td><td>${ms(r.voiced)}</td><td>${ms(r.match)}</td><td>${ms(r.lock)}</td></tr>`).join('') + '</table>';
    app.stats.bench = { snr, rows, latency: lat };
    this.note('#benchOut', `CPU ${(avg(rows.map(r => r.msPerFrame))).toFixed(2)} ms a frame on this device. Pitches E2 to C6, hum voice for the delays.`);
  }

  copyReport() {
    const app = this.app, { notes, ...cfg } = app.cfg, st = app.stats;
    const rep = {
      when: new Date().toISOString(), ua: navigator.userAgent, context: app.live.info(), input: app.input, cfg,
      timing: { procMs: avg(st.proc), deliveryMs: avg(st.lag), onsetToLockMs: st.locks }, loopback: st.loop, bench: st.bench,
      toy: { range: [app.toy.lo, app.toy.hi], attempts: app.attempts || [] }
    };
    const text = JSON.stringify(rep, null, 1);
    navigator.clipboard?.writeText(text).then(() => this.note('#reportOut', 'Copied.'), () => { console.log(text); this.note('#reportOut', 'Could not copy: printed to the console.'); });
  }

  draw() {
    const app = this.app, r = app.last, cfg = app.cfg, t = app.toy;
    this.hist.draw({ lo: t.lo - 5, hi: t.hi + 5, notes: cfg.notes, key: t.key, tolerance: cfg.tolerance, floorDb: cfg.floorDb, gateDb: cfg.gateDb, show: this.show });
    drawScope($('#scope'), app.an, r);
    if (++this.tick % 6) return;   // text at ~10 Hz
    this.drawNow(r); this.drawTiming();
  }

  drawNow(r) {
    const cfg = this.app.cfg;
    $('#gate').textContent = !r ? '' : r.held ? 'held' : r.gate;
    $('#gate').className = 'tag ' + (r ? (r.held ? 'held' : r.gate) : '');
    $('#nNote').textContent = r && r.note != null ? noteName(r.note) : '–';
    $('#nCents').textContent = r && r.note != null ? fmtCents(r.cents) : '';
    $('#nCents').className = r && r.locked ? 'lock' : r && r.inTol ? 'in' : '';
    const dl = $('#nDetail'); dl.innerHTML = '';
    if (r) {
      kv(dl, 'Raw', r.raw ? hzNote(r.raw.hz) : '–');
      kv(dl, 'Smoothed', r.smooth != null ? hzNote(midiToHz(r.smooth)) : '–');
      kv(dl, 'Steadiness σ', r.sigma != null && r.smooth != null ? r.sigma.toFixed(1) + '¢ over 300 ms' : '–');
      kv(dl, 'In tune for', r.noteMs ? (r.noteMs / 1000).toFixed(1) + ' s' + (r.locked ? ' · locked' : '') : '–');
      kv(dl, 'Octave guard', r.octaveHeld ? 'holding a jump' : '–');
    }
    const lv = r ? Math.max(0, Math.min(1, (r.db + 100) / 100)) : 0, gate = (cfg.floorDb + cfg.gateDb + 100) / 100;
    $('#mLevel i').style.width = lv * 100 + '%'; $('#mLevel u').style.left = gate * 100 + '%';
    $('#oLevel').textContent = r ? r.db.toFixed(0) + ' dB' : '';
    $('#mClar i').style.width = (r ? r.clarity : 0) * 100 + '%'; $('#mClar u').style.left = cfg.clarityMin * 100 + '%';
    $('#oClar').textContent = r ? r.clarity.toFixed(2) : '';
  }

  drawTiming() {
    const app = this.app, cfg = app.cfg, st = app.stats, i = app.live.info(), sr = app.an?.sr || 48000, dl = $('#timing');
    const f = n => n / sr * 1000, fps = st.frames / Math.max(.001, (performance.now() - st.t0) / 1000);
    const smooth = cfg.smooth === 'ema' ? `EMA, τ ${cfg.emaMs} ms` : cfg.smooth === 'euro' ? `One Euro, τ ≈ ${(1000 / (2 * Math.PI * cfg.euroMin)).toFixed(0)} ms when steady` : 'none';
    dl.innerHTML = '';
    kv(dl, 'Window', `${ms(f(cfg.win), 1)} (the pitch describes sound ≈${ms(f(cfg.win) / 2)} old)`);
    kv(dl, 'Hop', `${ms(f(cfg.hop), 1)} · ${fps.toFixed(0)} readings/s`);
    kv(dl, 'Median', cfg.median > 1 ? `≈${ms(f(cfg.hop) * (cfg.median - 1) / 2)}` : 'off');
    kv(dl, 'Smoothing', smooth);
    kv(dl, 'Lock after', ms(cfg.lockMs));
    kv(dl, 'Processing', `${ms(avg(st.proc), 2)} avg · ${ms(Math.max(0, ...st.proc), 2)} max a frame`);
    kv(dl, 'Delivery', `${ms(avg(st.lag), 1)} from the audio thread to analysis`);
    if (i) {
      kv(dl, 'Context', `${i.sampleRate} Hz · base ${ms((i.baseLatency || 0) * 1000, 1)} · output ${i.outputLatency != null ? ms(i.outputLatency * 1000, 1) : 'not reported'}`);
      kv(dl, 'Mic (browser says)', i.track?.latency != null ? ms(i.track.latency * 1000, 1) : 'not reported');
    }
    kv(dl, 'Onset → lock', st.locks.length ? `${ms(st.locks[st.locks.length - 1])} last · ${ms(med(st.locks))} median of ${st.locks.length}` : 'sing a note after a pause');
    kv(dl, 'Loopback', st.loop && Number.isFinite(st.loop.median) ? `${ms(st.loop.median)} round trip · ≈${ms(st.loop.median - st.loop.output)} input` : 'not run');
  }
}

