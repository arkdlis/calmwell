/* Hum lab: wires the engine to the page. Holds the shared state (`app`): the config the Analyser and the
   controls share, the input and toy settings (saved under calmwell:hum-lab), the live input, the analyser, the
   reading store, and the listeners that get every reading. The Lab and Toy views live in ui/. */

import { Analyser, DEFAULTS } from '../engine/analyser.js';
import { LiveInput, TEST_DEFAULTS } from '../engine/live.js';
import { scaleNotes } from '../engine/notes.js';
import { Store } from './ui/history.js';
import { Lab } from './ui/lab.js';
import { Toy } from './ui/toy.js';
import { splitSave } from '../engine/saves.js';

const $ = s => document.querySelector(s);
splitSave();
const saved = Calmwell.load('hum-lab', {});

const app = {
  cfg: { ...DEFAULTS, ...(saved.cfg || {}), notes: null },
  input: { source: 'mic', deviceId: '', ec: false, ns: false, agc: false, hint: 'interactive', ...(saved.input || {}) },
  toy: { mode: 'scale', key: 2, scale: 'pentatonic', lo: 50, hi: 69, holdMs: 600, fold: true, auto: true, listen: false, calibrated: false, ...(saved.toy || {}) },
  tab: saved.tab || 'lab',
  live: new LiveInput(), an: null, store: new Store(), last: null, applied: null, running: false,
  muteUntil: 0,          // context time: readings before it are marked muted (a reference tone is playing)
  listeners: new Set(),
  stats: { proc: [], lag: [], locks: [], frames: 0, t0: 0, loop: null, bench: null }
};
app.input.test = { ...TEST_DEFAULTS, ...(saved.input?.test || {}) };

let saveTimer = 0;
app.persist = () => {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { const { notes, ...cfg } = app.cfg; Calmwell.save('hum-lab', { cfg, input: app.input, toy: app.toy, tab: app.tab }); }, 300);
};

/* the notes the tracker matches to: the toy's key and scale, in every octave */
app.setNotes = () => { app.cfg.notes = scaleNotes(app.toy.key, app.toy.scale, 12, 120); };
app.setNotes();

app.start = async (source = app.input.source) => {
  app.input.source = source;
  const live = app.live, ac = await live.open({ latencyHint: app.input.hint });
  if (!app.an || app.an.sr !== ac.sampleRate) app.an = new Analyser(ac.sampleRate, app.cfg);
  app.applied = null;
  if (source === 'mic') app.applied = await live.useMic(app.input);
  else live.useTest(app.input.test);
  app.an.reset(); app.store.clear(); app.last = null;
  app.stats.frames = 0; app.stats.t0 = performance.now();
  app.running = true;
  app.persist(); status();
};

app.stop = async () => { app.live.stopSource(); app.running = false; status(); };

app.live.onChunk((s, end) => {
  const an = app.an, ac = app.live.ac;
  if (!an || !ac) return;
  const st = app.stats;
  push(st.lag, (ac.currentTime - end / ac.sampleRate) * 1000, 200);
  for (const r of an.push(s, end)) {
    r.muted = r.tEnd < app.muteUntil;
    app.store.push(r); app.last = r; st.frames++;
    push(st.proc, r.procMs, 200);
    if (r.lockLatency != null) push(st.locks, r.lockLatency * 1000, 10);
    for (const fn of app.listeners) fn(r);
  }
});
const push = (a, v, n) => { a.push(v); if (a.length > n) a.shift(); };

/* ---------- shell ---------- */
Calmwell.menu($('#cog'), { app: 'hum-lab' });
const lab = new Lab(app), toy = new Toy(app);

function status() {
  const i = app.live.info();
  $('#status').textContent = !app.running ? 'Stopped' : (app.input.source === 'mic' ? 'Microphone' : 'Test tone') + (i ? ` · ${(i.sampleRate / 1000).toFixed(1)} kHz` : '');
  $('#go').textContent = app.running ? 'Stop' : 'Start';
  lab.refreshInput();
}
app.status = status;

function showTab(t) {
  app.tab = t;
  for (const b of document.querySelectorAll('#tabs button')) b.setAttribute('aria-pressed', b.dataset.tab === t);
  $('#lab').hidden = t !== 'lab'; $('#toy').hidden = t !== 'toy';
  app.persist();
}
for (const b of document.querySelectorAll('#tabs button')) b.onclick = () => showTab(b.dataset.tab);
showTab(app.tab);

async function begin(source) {
  try {
    await app.start(source);
    $('#intro').hidden = true;
  } catch (e) {
    const err = $('#introErr');
    err.hidden = false;
    err.textContent = e.name === 'NotAllowedError' ? 'The microphone was not allowed. Allow it in the browser and try again, or use a test tone.' : `Could not start: ${e.message || e}`;
    console.error(e);
  }
}
$('#begin').onclick = () => begin('mic');
$('#beginTest').onclick = () => begin('test');
$('#go').onclick = () => app.running ? app.stop() : begin(app.input.source);

/* pause while the page is hidden */
document.addEventListener('visibilitychange', () => {
  const ac = app.live.ac;
  if (!ac) return;
  if (document.hidden) ac.suspend(); else if (app.running) ac.resume();
});

(function frame() {
  if (!document.hidden) { if (app.tab === 'lab') lab.draw(); else toy.draw(); }
  requestAnimationFrame(frame);
})();
status();
