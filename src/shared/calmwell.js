/* Calmwell shared runtime: saves, settings, i18n, audio master. A classic script (works on file:// too);
   load it before a page's own script and use the global `Calmwell`.

   Saves      Calmwell.load(app, defaults, legacyKey?) -> object; Calmwell.save(app, data); Calmwell.reset(app); Calmwell.resetAll()
              Every key lives under `calmwell:`; a legacy key is moved over on first load.
   Settings   Calmwell.settings {ambient, effects, muted, hap, lang}; Calmwell.set(patch); Calmwell.on(fn) -> unsubscribe.
              Shared by every page and kept in sync across tabs.
   i18n       const t = Calmwell.i18n({en:{...}, pl:{...}}); t('key', {var}) uses settings.lang, falls back to en, then the key.
   Audio      Calmwell.audio.master(ac, {gain, fade, compressor, suspendHidden}) -> GainNode that follows mute, with two buses
              feeding it: .ambient (wind, hum, drones) and .effects (everything you trigger, reverb returns included),
              which follow the ambient and effects volumes.
              Calmwell.audio.level(ac, 'ambient'|'effects') -> a loose GainNode following that volume, for pages that
              need it before their own reverb or fades.
              Calmwell.audio.ambience(ac, dest, {wind, hum, humLevel}) -> the rooms' shared bed (wind band + breathing hum) into
              dest at the common level; returns the hum oscillators so a page can retune them
              (pass new pitches through Calmwell.audio.humFreq(f), which keeps them above ~130 Hz).
              Calmwell.audio.reverb(ac, seconds, decay) -> ConvolverNode with a soft noise impulse.
              Levels: ambient sits well under effects; the bed is the reference (wind .05, hum .006/.004 before the
              .7 dry). Effects follow Chain: frequent notes ~.035-.05, single actions ~.05-.06, accents and taps ~.07.
   UI         Calmwell.muteButton(btn, onChange?); Calmwell.hapButton(btn, hap) wire the usual HUD toggles to settings.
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
const i18n = dict => (k, vars) =>
  String((dict[settings.lang] || {})[k] ?? dict.en?.[k] ?? k).replace(/\{(\w+)\}/g, (m, a) => vars?.[a] ?? '');

/* ---------- audio ---------- */
/* a GainNode that follows settings[key] (ambient or effects); g.off() stops following */
function level(ac, key) {
  const g = ac.createGain(), v = () => +settings[key] || 0;
  g.gain.value = v();
  g.off = on(() => g.gain.setTargetAtTime(v(), ac.currentTime, .15));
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
  g.connect(out);
  if (fade) { g.gain.value = 0; g.gain.linearRampToValueAtTime(lvl(), ac.currentTime + fade); }
  else g.gain.value = lvl();
  on(() => g.gain.setTargetAtTime(lvl(), ac.currentTime, .15));
  if (suspendHidden) document.addEventListener('visibilitychange', () => { document.hidden ? ac.suspend() : ac.resume(); });
  g.ambient = level(ac, 'ambient'); g.ambient.connect(g);
  g.effects = level(ac, 'effects'); g.effects.connect(g);
  return g;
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
  const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = .045; lg.gain.value = 380; lfo.connect(lg).connect(bp.frequency);
  const wg = ac.createGain(); wg.gain.value = .05 * wind;
  const pan = ac.createStereoPanner(), pl = ac.createOscillator(), plg = ac.createGain(); pl.frequency.value = .031; plg.gain.value = .6; pl.connect(plg).connect(pan.pan);
  src.connect(bp).connect(wg).connect(pan).connect(dest); src.start(); lfo.start(); pl.start();
  return (hum || []).map((f, i) => {
    const l = ([.0034, .0022][i] ?? .0016) * humLevel, r = [.07, .05][i] ?? .04;
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.createOscillator(), tg = ac.createGain();
    o.frequency.value = humFreq(f); g.gain.value = l; t.frequency.value = r; tg.gain.value = l * .7; t.connect(tg).connect(g.gain);
    o.connect(g).connect(dest); o.start(); t.start();
    return o;
  });
}
function reverb(ac, seconds = 3, decay = 2.6) {
  const sr = ac.sampleRate, ir = ac.createBuffer(2, sr * seconds, sr), verb = ac.createConvolver();
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch); let l = 0;
    for (let i = 0; i < d.length; i++) { l += .35 * ((Math.random() * 2 - 1) - l); d[i] = l * Math.pow(1 - i / d.length, decay); }
  }
  verb.buffer = ir;
  return verb;
}

/* ---------- HUD toggles ---------- */
/* aria-pressed means "muted", as in the games' HUD; onChange(muted) runs now and on every change */
function muteButton(btn, onChange) {
  const paint = () => {
    const m = settings.muted;
    btn.setAttribute('aria-pressed', String(m)); btn.textContent = m ? 'Muted' : 'Sound';
    if (onChange) onChange(m);
  };
  btn.onclick = () => set({ muted: !settings.muted });
  on(paint); paint();
}
/* hap: the page's haptics object, with .on and .go(pattern) */
function hapButton(btn, hap) {
  const paint = () => {
    hap.on = !!settings.hap;
    btn.setAttribute('aria-pressed', String(!hap.on)); btn.textContent = hap.on ? 'Haptics' : 'No haptics';
  };
  btn.onclick = () => { set({ hap: !settings.hap }); if (settings.hap) hap.go(10); };
  on(paint); paint();
}

/* a two-tap reset for one app: shown once the app has a save; the second tap clears it and reloads the page */
function resetButton(btn, app, { label = 'Reset progress', confirm = 'Tap again to reset' } = {}) {
  let armed = null;
  btn.hidden = read(PREFIX + app) == null; btn.textContent = label;
  btn.onclick = () => {
    if (!armed) { btn.textContent = confirm; armed = setTimeout(() => { armed = null; btn.textContent = label; }, 3200); return; }
    clearTimeout(armed); reset(app); location.reload();
  };
}

window.Calmwell = { load, save, reset, resetAll, settings, set, on, i18n, audio: { master, level, ambience, humFreq, reverb }, muteButton, hapButton, resetButton };
})();
