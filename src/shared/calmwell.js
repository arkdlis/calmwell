/* Calmwell shared runtime: saves, settings, i18n, audio master. A classic script (works on file:// too);
   load it before a page's own script and use the global `Calmwell`.

   Saves      Calmwell.load(app, defaults, legacyKey?) -> object; Calmwell.save(app, data); Calmwell.reset(app); Calmwell.resetAll()
              Every key lives under `calmwell:`; a legacy key is moved over on first load.
   Settings   Calmwell.settings {ambient, effects, muted, hap, lang}; Calmwell.set(patch); Calmwell.on(fn) -> unsubscribe.
              Shared by every page and kept in sync across tabs.
   i18n       const t = Calmwell.i18n({en:{...}, pl:{...}}); t('key', {var}) uses settings.lang, falls back to en, then the key.
              Shared strings (Begin, Sound, kinds, every game's name and desc...) live in COMMON below, and a page's dictionary
              overrides them. Values are strings, or arrays (t.list('key')). Plurals: t.n('key', n) picks the form from
              an array [one, other] (en) or [one, few, many] (pl) and fills {n}.
              t.apply(root?) fills the markup: data-t="key" (text), data-th="key" (HTML: <b>, <br>), data-t-title / data-t-label (title / aria-label),
              data-g="name|kind|desc" (this game's entry, from <body data-game="id">). It runs once now, sets <html lang>
              and the page title (`Name · Calmwell`), and runs again whenever the language changes.
              t.on(fn) runs fn on a language change, for text a page builds in JS (stats, lines).
              To translate: add a `pl` object to COMMON and to each page's dictionary; nothing else changes.
   Audio      Calmwell.audio.context() -> a new AudioContext (a roomier buffer on touch devices; closed when the page is left).
              Calmwell.audio.master(ac, {gain, fade, compressor, suspendHidden}) -> GainNode that follows mute, with two buses
              feeding it: .ambient (wind, hum, drones) and .effects (everything you trigger, reverb returns included),
              which follow the ambient and effects volumes.
              Calmwell.audio.level(ac, 'ambient'|'effects') -> a loose GainNode following that volume, for pages that
              need it before their own reverb or fades.
              Calmwell.audio.ambience(ac, dest, {wind, hum, humLevel}) -> the rooms' shared bed (wind band + breathing hum) into
              dest at the common level; returns the hum oscillators so a page can retune them
              (pass new pitches through Calmwell.audio.humFreq(f), which keeps them above ~130 Hz).
              Calmwell.audio.reverb(ac, seconds, decay) -> ConvolverNode with a soft noise impulse.
              Calmwell.audio.partials(ac, f, [[ratio, amp]...], dest, when, end, spread) starts a note's partials (one
              wavetable oscillator for the whole-number ones); wave(ac, amps) is that cached PeriodicWave.
              Calmwell.audio.krate(...params) sets params to k-rate, for slow LFOs. See the cost notes above context().
              Levels: ambient sits well under effects; the bed is the reference (wind .05, hum .006/.004 before the
              .7 dry). Effects follow Chain: frequent notes ~.035-.05, single actions ~.05-.06, accents and taps ~.07.
   UI         Calmwell.panel(btn, sheetEl, onChange?) wires a How-to-play sheet (.panel with a .close button) -> open(bool).
              Calmwell.muteButton(btn, onChange?); Calmwell.hapButton(btn, hap) wire the usual HUD toggles to settings.
              Calmwell.exitButton(btn, beforeLeave?) wires the HUD's Exit button (back to the intro).
              Calmwell.resetButton(btn, app, {label, confirm}) makes the intro's small reset button (class .reset). */
(() => {
const PREFIX = 'calmwell:';
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const drop = k => { try { localStorage.removeItem(k); } catch (e) {} };

/* ---------- per-app saves ---------- */
function load(app, defaults = {}, legacy) {
  let saved = read(PREFIX + app);
  if (saved == null && legacy) { saved = read(legacy); if (saved != null) { write(PREFIX + app, saved); drop(legacy); } }
  return Object.assign(defaults, saved && typeof saved === 'object' ? saved : {});
}
const save = (app, data) => write(PREFIX + app, data);
const reset = app => drop(PREFIX + app);

/* ---------- settings ---------- */
const DEFAULTS = {
  ambient: 1,      // 0..1, wind, hum and drones in every page
  effects: 1,      // 0..1, every sound you trigger
  muted: false,
  hap: true,       // vibration on supporting phones
  lang: (navigator.language || '').toLowerCase().startsWith('pl') ? 'pl' : 'en'
};
/* the single `volume` of earlier versions becomes both volumes */
function stored() {
  const s = read(PREFIX + 'settings') || {};
  if (s.volume != null) { if (s.ambient == null) s.ambient = s.volume; if (s.effects == null) s.effects = s.volume; delete s.volume; }
  return s;
}
const settings = Object.assign({}, DEFAULTS, stored());
const subs = new Set();
const emit = () => subs.forEach(fn => { try { fn(settings); } catch (e) { console.warn(e); } });
function set(patch) { Object.assign(settings, patch); write(PREFIX + 'settings', settings); emit(); }
function on(fn) { subs.add(fn); return () => subs.delete(fn); }
addEventListener('storage', e => {
  if (e.key !== PREFIX + 'settings' && e.key !== null) return;
  Object.assign(settings, DEFAULTS, stored()); emit();
});

/* clears every calmwell key (all saves and settings); returns how many were removed */
function resetAll() {
  let n = 0;
  try { for (const k of Object.keys(localStorage)) if (/^calmwell/.test(k)) { localStorage.removeItem(k); n++; } } catch (e) {}
  Object.assign(settings, DEFAULTS); emit();
  return n;
}

/* ---------- i18n ---------- */
/* shared strings; pages add theirs on top. Keys: game.<id>.name|kind|desc is the one source for the launcher and each intro. */
const COMMON = { en: {
  begin: 'Begin', how: 'How to play', close: 'Close', done: 'Done', back: 'Back to launcher',
  sound: 'Sound', muted: 'Muted', hap: 'Haptics', noHap: 'No haptics', soundTitle: 'Sound on or off', hapTitle: 'Vibration feedback',
  reset: 'Reset progress', resetConfirm: 'Tap again to reset', exit: 'Exit', exitTitle: 'Back to the intro screen',
  nogl: "This game needs WebGL2, which your browser doesn't support.",
  round: 'no. {n}',
  'kind.practice': 'Practice', 'kind.listening': 'Listening', 'kind.thinking': 'Thinking', 'kind.arcade': 'Arcade',
  'game.breath.name': 'Breath', 'game.breath.kind': 'Practice',
  'game.breath.desc': 'Guided breathing at a steady pace, plus quiet timed sits.',
  'game.mandala.name': 'Mandala', 'game.mandala.kind': 'Listening',
  'game.mandala.desc': 'A looping instrument. What you play comes back around and slowly fades.',
  'game.ripples.name': 'Ripples', 'game.ripples.kind': 'Listening',
  'game.ripples.desc': 'A rhythm echo game. Listen to a short phrase, then tap it back in time.',
  'game.resonance.name': 'Resonance', 'game.resonance.kind': 'Listening',
  'game.resonance.desc': 'Find the note by ear. Tune the plate to match it and the sand draws its pattern.',
  'game.nonogram.name': 'Nonogram', 'game.nonogram.kind': 'Thinking',
  'game.nonogram.desc': 'Fill squares to reveal a hidden picture, using the numbers as clues.',
  'game.sweeper.name': 'Sweeper', 'game.sweeper.kind': 'Thinking',
  'game.sweeper.desc': 'Minesweeper without the explosions. Clear the board using the numbers.',
  'game.chain.name': 'Chain', 'game.chain.kind': 'Thinking',
  'game.chain.desc': 'Drag across touching orbs of one colour to clear them. Each round has a goal.',
  'game.threads.name': 'Threads', 'game.threads.kind': 'Thinking',
  'game.threads.desc': "Connect each pair of matching lights with a thread. Threads can't cross, and every square must be used.",
  'game.breakout.name': 'Breakout', 'game.breakout.kind': 'Arcade',
  'game.breakout.desc': 'An endless, unhurried Breakout. Bounce the ball to clear the patterns; a missed ball just comes back.'
} };
const COMMON_PL = {
  begin: 'Zacznij', how: 'Jak grać', close: 'Zamknij', done: 'Gotowe', back: 'Wróć do listy gier',
  sound: 'Dźwięk', muted: 'Wyciszono', hap: 'Wibracje', noHap: 'Bez wibracji', soundTitle: 'Dźwięk wł. lub wył.', hapTitle: 'Wibracje przy dotyku',
  reset: 'Zresetuj postęp', resetConfirm: 'Stuknij ponownie, by zresetować', exit: 'Wyjdź', exitTitle: 'Wróć do ekranu startowego',
  nogl: 'Ta gra wymaga WebGL2, którego twoja przeglądarka nie obsługuje.',
  round: 'nr {n}',
  'kind.practice': 'Ćwiczenie', 'kind.listening': 'Słuchanie', 'kind.thinking': 'Myślenie', 'kind.arcade': 'Zręcznościowe',
  'game.breath.name': 'Oddech', 'game.breath.kind': 'Ćwiczenie',
  'game.breath.desc': 'Prowadzone oddychanie w stałym tempie oraz ciche, odmierzane chwile ciszy.',
  'game.mandala.name': 'Mandala', 'game.mandala.kind': 'Słuchanie',
  'game.mandala.desc': 'Zapętlony instrument. To, co zagrasz, wraca i powoli cichnie.',
  'game.ripples.name': 'Fale', 'game.ripples.kind': 'Słuchanie',
  'game.ripples.desc': 'Gra w rytmiczne echo. Posłuchaj krótkiej frazy, a potem odtwórz ją stukaniem w rytmie.',
  'game.resonance.name': 'Rezonans', 'game.resonance.kind': 'Słuchanie',
  'game.resonance.desc': 'Znajdź dźwięk ze słuchu. Dostrój płytę do nuty, a piasek ułoży swój wzór.',
  'game.nonogram.name': 'Nonogram', 'game.nonogram.kind': 'Myślenie',
  'game.nonogram.desc': 'Wypełniaj pola, by odkryć ukryty obrazek, korzystając z liczb jako wskazówek.',
  'game.sweeper.name': 'Saper', 'game.sweeper.kind': 'Myślenie',
  'game.sweeper.desc': 'Saper bez wybuchów. Oczyść planszę, korzystając z liczb.',
  'game.chain.name': 'Łańcuch', 'game.chain.kind': 'Myślenie',
  'game.chain.desc': 'Przeciągnij przez stykające się kulki jednego koloru, by je usunąć. Każda runda ma cel.',
  'game.threads.name': 'Nici', 'game.threads.kind': 'Myślenie',
  'game.threads.desc': 'Połącz nicią każdą parę pasujących świateł. Nici nie mogą się krzyżować, a każde pole musi być zajęte.',
  'game.breakout.name': 'Breakout', 'game.breakout.kind': 'Zręcznościowe',
  'game.breakout.desc': 'Niekończący się, spokojny Breakout. Odbijaj piłkę, by czyścić wzory; zgubiona piłka po prostu wraca.'
};
COMMON.pl = COMMON_PL;
const PLURAL = { en: n => n === 1 ? 0 : 1, pl: n => n === 1 ? 0 : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) ? 1 : 2 };
function i18n(dict = {}, auto = true) {
  const raw = k => {
    for (const d of [dict[settings.lang], dict.en, COMMON[settings.lang], COMMON.en]) if (d && d[k] != null) return d[k];
    return k;
  };
  const fill = (s, vars) => String(s).replace(/\{(\w+)\}/g, (m, a) => vars?.[a] ?? '');
  const t = (k, vars) => fill(Array.isArray(raw(k)) ? raw(k)[0] : raw(k), vars);
  t.list = k => [].concat(raw(k));
  t.n = (k, n, vars) => { const a = [].concat(raw(k)), f = (PLURAL[settings.lang] || PLURAL.en)(n); return fill(a[Math.min(f, a.length - 1)], { n, ...vars }); };
  t.has = k => [dict[settings.lang], dict.en, COMMON[settings.lang], COMMON.en].some(d => d && d[k] != null);
  t.apply = (root = document) => {
    for (const el of root.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
    for (const el of root.querySelectorAll('[data-th]')) el.innerHTML = t(el.dataset.th);   // our own strings, may hold <b>
    for (const el of root.querySelectorAll('[data-t-title]')) el.title = t(el.dataset.tTitle);
    for (const el of root.querySelectorAll('[data-t-label]')) el.setAttribute('aria-label', t(el.dataset.tLabel));
    const g = document.body?.dataset.game;
    if (g) for (const el of root.querySelectorAll('[data-g]')) el.textContent = t(`game.${g}.${el.dataset.g}`);
    document.documentElement.lang = settings.lang;
    if (g) document.title = `${t(`game.${g}.name`)} · Calmwell`;
  };
  t.on = fn => { let l = settings.lang; return on(() => { if (settings.lang !== l) { l = settings.lang; fn(); } }); };
  const run = () => t.apply();
  if (auto) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
    let last = settings.lang; on(() => { if (settings.lang !== last) { last = settings.lang; run(); } });
  }
  return t;
}
const sharedT = () => (sharedT.t ||= i18n({}, false));

/* ---------- audio ---------- */
/* Cost notes (phones run out of audio time long before desktops, and an overrun sounds like a bit crusher):
   - on touch devices the context asks for a 'balanced' buffer instead of the smallest one, so a busy frame
     doesn't starve the audio thread; games that judge timing read getOutputTimestamp/outputLatency anyway.
   - a bus at 0 (muted, or a volume slider at 0) is disconnected once it has faded, and then nothing upstream
     of it is rendered at all.
   - slow LFOs drive params at k-rate (one value per 128 samples): an audio-rate input on a filter frequency
     or a detune recomputes coefficients or pitch for every sample.
   - harmonic stacks under one envelope are one PeriodicWave oscillator (partials()), not one sine per partial. */
const contexts = [];
function context() {
  const C = window.AudioContext || window.webkitAudioContext;
  let ac;
  try { ac = new C({ latencyHint: matchMedia('(pointer:coarse)').matches ? 'balanced' : 'interactive' }); } catch (e) { ac = new C(); }
  contexts.push(ac);
  return ac;
}
/* leaving the page closes its audio, so no reverb tail or suspended voice survives into the next page;
   a page restored from the back/forward cache reloads, since its audio is gone */
addEventListener('pagehide', () => { for (const ac of contexts) try { ac.close(); } catch (e) {} contexts.length = 0; });
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
const krate = (...params) => { for (const p of params) try { p.automationRate = 'k-rate'; } catch (e) {} };
/* g's gain follows value(); at 0 it disconnects after the fade, and reconnects before fading back in.
   Returns update(), to run on every change. */
function gate(ac, g, value, tc = .15) {
  const outs = [], connect = g.connect.bind(g);
  let cut = false, timer = 0;
  g.connect = (...a) => { outs.push(a); return cut ? a[0] : connect(...a); };
  const update = (ramp = true) => {
    const v = value(); clearTimeout(timer);
    if (v > 0 && cut) { cut = false; for (const a of outs) connect(...a); }
    if (ramp) g.gain.setTargetAtTime(v, ac.currentTime, tc);
    if (v <= 0 && !cut) timer = setTimeout(() => { if (value() <= 0) { cut = true; g.disconnect(); } }, tc * 8000);
  };
  g.unGate = () => clearTimeout(timer);
  return update;
}
/* a GainNode that follows settings[key] (ambient or effects); g.off() stops following */
function level(ac, key) {
  const g = ac.createGain(), v = () => +settings[key] || 0;
  g.gain.value = v();
  const update = gate(ac, g, v); update(false);
  const off = on(() => update());
  g.off = () => { off(); g.unGate(); };
  return g;
}
/* gain: the page's own nominal level; the bus sits at gain, or 0 when muted.
   fade: seconds to ramp in from silence. compressor: true, false, or {threshold, ratio, ...} values. */
function master(ac, { gain = 1, fade = 0, compressor = true, suspendHidden = true } = {}) {
  const g = ac.createGain(), lvl = () => settings.muted ? 0 : gain;
  let out = ac.destination;
  if (compressor) {
    const c = ac.createDynamicsCompressor();
    if (typeof compressor === 'object') for (const k in compressor) c[k].value = compressor[k];
    c.connect(out); out = c;
  }
  const update = gate(ac, g, lvl);
  g.connect(out);
  if (fade) { g.gain.value = 0; g.gain.linearRampToValueAtTime(lvl(), ac.currentTime + fade); }
  else g.gain.value = lvl();
  update(false);
  on(() => update());
  if (suspendHidden) document.addEventListener('visibilitychange', () => { if (ac.state === 'closed') return; document.hidden ? ac.suspend() : ac.resume(); });
  g.ambient = level(ac, 'ambient'); g.ambient.connect(g);
  g.effects = level(ac, 'effects'); g.effects.connect(g);
  return g;
}
/* the partials of one note into dest, from when to end: harm is [[ratio, amp], ...]. Whole-number ratios share one
   PeriodicWave oscillator (cached per context and harm); others get a sine each. spread: random detune in cents.
   Returns the oscillators, for pages that glide them. */
const waves = new WeakMap();
function wave(ac, amps) {
  const key = amps.join(','); let m = waves.get(ac);
  if (!m) waves.set(ac, m = new Map());
  if (!m.has(key)) {
    const n = amps.length, re = new Float32Array(n), im = new Float32Array(n);
    amps.forEach((a, h) => im[h] = a);
    m.set(key, ac.createPeriodicWave(re, im, { disableNormalization: true }));
  }
  return m.get(key);
}
function partials(ac, f, harm, dest, when, end, spread = 6) {
  const amps = [0], os = [];
  for (const [h, a] of harm) {
    if (Number.isInteger(h)) { amps[h] = (amps[h] || 0) + a; continue; }
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.value = f * h; o.detune.value = (Math.random() - .5) * spread; g.gain.value = a;
    o.connect(g).connect(dest); o.start(when); o.stop(end); os.push(o);
  }
  if (amps.length > 1) {
    for (let i = 0; i < amps.length; i++) amps[i] ||= 0;
    const o = ac.createOscillator();
    if (amps.length === 2 && amps[1] === 1) o.type = 'sine'; else o.setPeriodicWave(wave(ac, amps));
    o.frequency.value = f; o.detune.value = (Math.random() - .5) * spread;
    o.connect(dest); o.start(when); o.stop(end); os.unshift(o);
  }
  return os;
}
/* the shared bed: a band of wind drifting across the ears, and a hum (root and fifth) breathing in and out.
   No reverb: on steady noise and sines it only adds level. wind/hum scale the common level (1 = reference). */
/* hum pitches fold up an octave until they sit above ~130 Hz: a pure sine under that, slowly breathing, is what makes a room feel woozy */
const humFreq = f => { while (f < 130) f *= 2; return f; };
function ambience(ac, dest, { wind = 1, hum = [98, 146.83], humLevel = 1 } = {}) {
  const sr = ac.sampleRate, buf = ac.createBuffer(2, sr * 6, sr);
  for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); let l = 0; for (let j = 0; j < d.length; j++) { l += .18 * ((Math.random() * 2 - 1) - l); d[j] = l; } }
  const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
  const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 600; bp.Q.value = .8;
  const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = .045; lg.gain.value = 380; krate(bp.frequency); lfo.connect(lg).connect(bp.frequency);
  const wg = ac.createGain(); wg.gain.value = .05 * wind;
  const pan = ac.createStereoPanner(), pl = ac.createOscillator(), plg = ac.createGain(); pl.frequency.value = .031; plg.gain.value = .6; krate(pan.pan); pl.connect(plg).connect(pan.pan);
  src.connect(bp).connect(wg).connect(pan).connect(dest); src.start(); lfo.start(); pl.start();
  return (hum || []).map((f, i) => {
    const l = ([.0034, .0022][i] ?? .0016) * humLevel, r = [.07, .05][i] ?? .04;
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.createOscillator(), tg = ac.createGain();
    o.frequency.value = humFreq(f); g.gain.value = l; t.frequency.value = r; tg.gain.value = l * .7; krate(g.gain); t.connect(tg).connect(g.gain);
    o.connect(g).connect(dest); o.start(); t.start();
    return o;
  });
}
/* the envelope (1 - x)^decay over `seconds`; the tail under -40 dB is left out (about a sixth of the length,
   and convolution cost grows with it) */
function reverb(ac, seconds = 3, decay = 2.6) {
  const sr = ac.sampleRate, N = sr * seconds, keep = Math.ceil(N * (1 - Math.pow(.01, 1 / decay)));
  const ir = ac.createBuffer(2, keep, sr), verb = ac.createConvolver();
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch); let l = 0;
    for (let i = 0; i < keep; i++) { l += .35 * ((Math.random() * 2 - 1) - l); d[i] = l * Math.pow(1 - i / N, decay); }
  }
  verb.buffer = ir;
  return verb;
}

/* ---------- HUD toggles ---------- */
/* aria-pressed means "muted", as in the games' HUD; onChange(muted) runs now and on every change */
function muteButton(btn, onChange) {
  const paint = () => {
    const m = settings.muted;
    btn.setAttribute('aria-pressed', String(m)); btn.textContent = sharedT()(m ? 'muted' : 'sound');
    if (onChange) onChange(m);
  };
  btn.onclick = () => set({ muted: !settings.muted });
  on(paint); paint();
}
/* hap: the page's haptics object, with .on and .go(pattern) */
function hapButton(btn, hap) {
  const paint = () => {
    hap.on = !!settings.hap;
    btn.setAttribute('aria-pressed', String(!hap.on)); btn.textContent = sharedT()(hap.on ? 'hap' : 'noHap');
  };
  btn.onclick = () => { set({ hap: !settings.hap }); if (settings.hap) hap.go(10); };
  on(paint); paint();
}

/* a two-tap reset for one app: shown once the app has a save; the second tap clears it and reloads the page */
function resetButton(btn, app, { label, confirm } = {}) {
  let armed = null;
  const T = sharedT(), lab = () => label || T('reset'), conf = () => confirm || T('resetConfirm');
  btn.hidden = read(PREFIX + app) == null; btn.textContent = lab();
  on(() => { if (!armed) btn.textContent = lab(); });
  btn.onclick = () => {
    if (!armed) { btn.textContent = conf(); armed = setTimeout(() => { armed = null; btn.textContent = lab(); }, 3200); return; }
    clearTimeout(armed); reset(app); location.reload();
  };
}

/* the HUD's Exit button: drops the current play and returns to the game's intro screen (saved progress stays). beforeLeave() can flush a save. */
function exitButton(btn, beforeLeave) {
  btn.onclick = () => { if (beforeLeave) beforeLeave(); location.reload(); };
}

/* a "How to play" sheet: btn opens it, its .close buttons and Esc shut it. onChange(open) lets the page pause or resume */
function panel(btn, el, onChange) {
  const open = v => { if (!el.hidden === v) return; el.hidden = !v; if (onChange) onChange(v); if (v) (el.querySelector('.close') || el).focus?.(); else btn?.focus?.(); };
  if (btn) btn.onclick = () => open(true);
  for (const c of el.querySelectorAll('.close')) c.onclick = () => open(false);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !el.hidden) open(false); });
  return open;
}

window.Calmwell = { load, save, reset, resetAll, settings, set, on, i18n, COMMON, audio: { context, master, level, ambience, humFreq, reverb, partials, wave, krate }, muteButton, hapButton, resetButton, exitButton, panel };
})();
