/* Calmwell shared runtime: saves, settings, i18n, audio master. A classic script (works on file:// too);
   load it before a page's own script and use the global `Calmwell`.

   Saves      Calmwell.load(app, defaults, legacyKey?) -> object; Calmwell.save(app, data); Calmwell.reset(app); Calmwell.resetAll()
              Every key lives under `calmwell:`; a legacy key is moved over on first load.
   Settings   Calmwell.settings {volume, muted, hap, lang}; Calmwell.set(patch); Calmwell.on(fn) -> unsubscribe.
              Shared by every page and kept in sync across tabs.
   i18n       const t = Calmwell.i18n({en:{...}, pl:{...}}); t('key', {var}) uses settings.lang, falls back to en, then the key.
   Audio      Calmwell.audio.master(ac, {gain, fade, compressor, suspendHidden}) -> GainNode that follows volume and mute.
              Calmwell.audio.reverb(ac, seconds, decay) -> ConvolverNode with a soft noise impulse.
   UI         Calmwell.muteButton(btn, onChange?); Calmwell.hapButton(btn, hap) wire the usual HUD toggles to settings. */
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
  volume: 1,       // 0..1, scales every page's master level
  muted: false,
  hap: true,       // vibration on supporting phones
  lang: (navigator.language || '').toLowerCase().startsWith('pl') ? 'pl' : 'en'
};
const settings = Object.assign({}, DEFAULTS, read(PREFIX + 'settings') || {});
const subs = new Set();
const emit = () => subs.forEach(fn => { try { fn(settings); } catch (e) { console.warn(e); } });
function set(patch) { Object.assign(settings, patch); write(PREFIX + 'settings', settings); emit(); }
function on(fn) { subs.add(fn); return () => subs.delete(fn); }
addEventListener('storage', e => {
  if (e.key !== PREFIX + 'settings' && e.key !== null) return;
  Object.assign(settings, DEFAULTS, read(PREFIX + 'settings') || {}); emit();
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
/* gain: the page's own nominal level; the bus sits at gain*volume, or 0 when muted.
   fade: seconds to ramp in from silence. compressor: true, false, or {threshold, ratio, ...} values. */
function master(ac, { gain = 1, fade = 0, compressor = true, suspendHidden = true } = {}) {
  const g = ac.createGain(), level = () => settings.muted ? 0 : gain * settings.volume;
  let out = ac.destination;
  if (compressor) {
    const c = ac.createDynamicsCompressor();
    if (typeof compressor === 'object') for (const k in compressor) c[k].value = compressor[k];
    c.connect(out); out = c;
  }
  g.connect(out);
  if (fade) { g.gain.value = 0; g.gain.linearRampToValueAtTime(level(), ac.currentTime + fade); }
  else g.gain.value = level();
  on(() => g.gain.setTargetAtTime(level(), ac.currentTime, .15));
  if (suspendHidden) document.addEventListener('visibilitychange', () => { document.hidden ? ac.suspend() : ac.resume(); });
  return g;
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

window.Calmwell = { load, save, reset, resetAll, settings, set, on, i18n, audio: { master, reverb }, muteButton, hapButton };
})();
