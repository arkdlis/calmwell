/* Calmwell shared runtime: saves, settings, i18n, audio master. A classic script (works on file:// too);
   load it before a page's own script and use the global `Calmwell`.

   Saves      Calmwell.load(app, defaults, legacyKey?) -> object; Calmwell.save(app, data); Calmwell.reset(app) (later saves of that app are ignored until reload); Calmwell.resetAll()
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
   Audio      Calmwell.audio.context() -> a new AudioContext (a roomier buffer on touch devices; closed when the page is left;
              resumed after a screen lock or on the next tap, unless the page paused it with ac.suspend()).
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
              Calmwell.outside(sheetEl, close) gives a sheet wired by hand the same tap-outside-to-close.
              Calmwell.menu(btn, options) turns btn (class .gear) into the settings menu every page shares -> open(bool),
              with open.isOpen(). Options are listed above menu().
              Calmwell.line(el, options?) -> say(text, {keep}?) for a page's message line: full 4 s, dimmed 4 s, hidden.
              keep: a goal or turn state, stays full until the next line, say.release() or say.clear().
              Calmwell.homeTitle(link, beforeLeave?) makes the HUD's game title lead back to the intro.
   Pixels     Calmwell.grid(level?) -> {D, dev, level}: the dither cell in CSS px and in screen px. Set per device, not per
              window: a number of rows along the screen's short side for each level (coarse, medium, fine), in whole
              screen pixels, never under 2 CSS px; turning the screen or a browser toolbar leaves it alone. level is the
              page's default (medium without one); the player's pick from the menu (settings.pixel[game]: S fine,
              M medium, L coarse) comes first, and ?pixel=coarse|medium|fine (or s|m|l) in the URL above both, for testing. Draw the WebGL canvas at the real
              devicePixelRatio, with image-rendering: pixelated. */
(() => {
const PREFIX = 'calmwell:';
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const drop = k => { try { localStorage.removeItem(k); } catch (e) {} };

/* ---------- no zoom ---------- */
/* calmwell.css turns zooming off with touch-action; this covers the rest. A trackpad pinch arrives as ctrl+wheel. */
addEventListener('wheel', e => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
const viewport = document.querySelector('meta[name=viewport]'), VIEW = viewport?.content;
if (viewport) viewport.content = VIEW + ',maximum-scale=1,user-scalable=no';
/* every iOS browser is WebKit, which can zoom in spite of all that */
if ('ongesturestart' in window && navigator.maxTouchPoints) {
  const stop = e => { if (e.cancelable) e.preventDefault(); };
  for (const type of ['gesturestart', 'gesturechange']) addEventListener(type, stop, { passive: false });
  addEventListener('touchmove', e => { if (e.touches.length > 1) stop(e); }, { passive: false });
  /* the second of two quick taps is cancelled, and its click sent by hand so fast tapping still works */
  const starts = new Map();
  let last = -1e9;
  addEventListener('touchstart', e => { for (const p of e.changedTouches) starts.set(p.identifier, { x: p.clientX, y: p.clientY, at: e.timeStamp }); }, { passive: true });
  addEventListener('touchcancel', e => { for (const p of e.changedTouches) starts.delete(p.identifier); });
  addEventListener('touchend', e => {
    const p = e.changedTouches[0], s = starts.get(p.identifier);
    for (const c of e.changedTouches) starts.delete(c.identifier);
    if (!s || e.timeStamp - s.at > 350 || Math.hypot(p.clientX - s.x, p.clientY - s.y) > 12) return;   // a hold or a drag
    const quick = e.timeStamp - last < 500;
    last = e.timeStamp;
    if (!quick || !e.cancelable || e.defaultPrevented || e.target.closest?.('input,textarea,select,[contenteditable]')) return;
    e.preventDefault();
    e.target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, view: window, detail: 1, clientX: p.clientX, clientY: p.clientY }));
  }, { passive: false });
  /* if a zoom slips through anyway, a changed viewport tag makes the browser fit the page again */
  let timer = 0, flip = false;
  window.visualViewport?.addEventListener('resize', () => {
    clearTimeout(timer);
    if (viewport && visualViewport.scale > 1.01) timer = setTimeout(() => {
      flip = !flip; viewport.content = VIEW + `,minimum-scale=1,maximum-scale=${flip ? '1.0' : '1'},user-scalable=${flip ? '0' : 'no'}`;
    }, 250);
  });
}

/* ---------- per-app saves ---------- */
function load(app, defaults = {}, legacy) {
  let saved = read(PREFIX + app);
  if (saved == null && legacy) { saved = read(legacy); if (saved != null) { write(PREFIX + app, saved); drop(legacy); } }
  return Object.assign(defaults, saved && typeof saved === 'object' ? saved : {});
}
const wiped = new Set();   // so nothing writes a save back between a reset and the reload
const save = (app, data) => { if (!wiped.has(app)) write(PREFIX + app, data); };
const reset = app => { wiped.add(app); drop(PREFIX + app); };

/* ---------- settings ---------- */
const DEFAULTS = {
  ambient: .3,     // 0..1, wind, hum and drones in every page
  effects: 1,      // 0..1, every sound you trigger
  muted: false,
  hap: true,       // vibration on supporting phones
  pixel: {},      // game -> coarse | medium | fine, the player's pick where a game offers it
  lang: (navigator.language || '').toLowerCase().startsWith('pl') ? 'pl' : 'en'
};
/* the single `volume` of earlier versions becomes both volumes */
function stored() {
  const s = read(PREFIX + 'settings') || {};
  if (s.volume != null) { if (s.ambient == null) s.ambient = s.volume; if (s.effects == null) s.effects = s.volume; delete s.volume; }
  return s;
}
const settings = Object.assign({}, DEFAULTS, stored());
const gameId = () => document.body?.dataset.game || '';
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

/* ---------- the dither grid ---------- */
const ROWS = { coarse: 260, medium: 320, fine: 400 }, SML = { fine: 'S', medium: 'M', coarse: 'L' };
const PIXEL_URL = (() => { try { const p = (new URLSearchParams(location.search).get('pixel') || '').toLowerCase(), a = { s: 'fine', m: 'medium', l: 'coarse' }[p] || p; return ROWS[a] ? a : null; } catch (e) { return null; } })();
function pixelLevel(level) {
  const l = PIXEL_URL || (settings.pixel || {})[gameId()] || level;
  return ROWS[l] ? l : 'medium';
}
function grid(level) {
  level = pixelLevel(level);
  const r = devicePixelRatio || 1, short = Math.min(screen.width, screen.height) * r;
  const dev = Math.max(Math.ceil(2 * r - .01), Math.round(short / ROWS[level]));
  return { D: dev / r, dev, level };
}

/* ---------- i18n ---------- */
/* shared strings; pages add theirs on top. Keys: game.<id>.name|kind|desc is the one source for the launcher and each intro. */
const COMMON = { en: {
  headphones: 'Headphones recommended: the sound shows you the way.', begin: 'Begin', how: 'How to play', close: 'Close', done: 'Done', back: 'Back to launcher',
  sound: 'Sound', muted: 'Muted', hap: 'Haptics', noHap: 'No haptics', soundTitle: 'Sound on or off', hapTitle: 'Vibration feedback',
  settings: 'Settings', effects: 'Effects', ambient: 'Ambient', language: 'Language',
  fullOn: 'Fullscreen', fullOff: 'Exit fullscreen',
  pixels: 'Pixel size', coarse: 'Coarse', medium: 'Medium', fine: 'Fine',
  resetAll: 'Reset saved progress', resetNote: 'Deletes progress and settings for every Calmwell game on this device.',
  resetDone: 'Done. Every game starts fresh.', resetNone: 'Nothing was saved yet.',
  reset: 'Reset progress', resetConfirm: 'Tap again to reset', exitTitle: 'Back to the intro screen',
  nogl: "This game needs WebGL2, which your browser doesn't support.",
  round: 'no. {n}',
  'kind.practice': 'Practice', 'kind.listening': 'Listening', 'kind.thinking': 'Thinking', 'kind.experience': 'Experience', 'kind.making': 'Making',
  'game.breath.name': 'Breath', 'game.breath.kind': 'Practice',
  'game.breath.desc': 'Guided breathing at a steady pace, and silent timed meditation.',
  'game.mandala.name': 'Mandala', 'game.mandala.kind': 'Unwind',
  'game.mandala.desc': 'A looping instrument. What you play comes back around and slowly fades.',
  'game.ripples.name': 'Ripples', 'game.ripples.kind': 'Music',
  'game.ripples.desc': 'A rhythm echo game. Listen to a short phrase, then tap it back in time.',
  'game.duets.name': 'Duets', 'game.duets.kind': 'Music',
  'game.duets.desc': 'Drum along with a partner who listens. Learn the rhythms, change them, take turns soloing.',
  'game.resonance.name': 'Resonance', 'game.resonance.kind': 'Music',
  'game.resonance.desc': 'Find the note by ear. Tune the plate to match it and the sand draws its pattern.',
  'game.hum.name': 'Hum', 'game.hum.kind': 'Journey',
  'game.hum.desc': 'Fly an airship along an endless valley, and call out to wake its mills, bells, lanterns and flowers. By voice or by hand.',
  'game.neumes.name': 'Neumes', 'game.neumes.kind': 'Music',
  'game.neumes.desc': 'Unfamiliar music where every instrument writes its part its own way: work out each script from examples, then read them together.',
  'game.origami.name': 'Origami', 'game.origami.kind': 'Puzzles',
  'game.origami.desc': 'Fold a sheet of paper until its outline fills the dashed shape. A new one is always a moment away.',
  'game.umbra.name': 'Umbra', 'game.umbra.kind': 'Journey',
  'game.umbra.desc': 'Drift over a desert at night. Link stars of one kind to light up the dark.',
  'game.loom.name': 'Loom', 'game.loom.kind': 'Music',
  'game.loom.desc': 'Weave a song from five instruments around a fire. Start with a spark, play over it, keep what you like.',
  'game.soar.name': 'Soar', 'game.soar.kind': 'Journey',
  'game.soar.desc': 'Glide over a canyon at dusk. Thread the old stone arches.',
  'game.shore.name': 'Shore', 'game.shore.kind': 'Journey',
  'game.shore.desc': 'Walk a bare island at sunset, among old ruins. Find the hidden glyphs by ear.',
  'game.shoal.name': 'Shoal', 'game.shoal.kind': 'Journey',
  'game.shoal.desc': 'Sail a small boat across an endless sea of islands at dusk. The calm water mirrors the sky.',
  'game.shire.name': 'Shire', 'game.shire.kind': 'Journey',
  'game.shire.desc': 'A tale of the longest night of winter. Light the shrines beyond the village, so the dead can find their way home.',
  'game.lull.name': 'Lull', 'game.lull.kind': 'Unwind',
  'game.lull.desc': 'A small light with big feelings. Play with it, read how it feels, and let it rest.',
  'game.arcane.name': 'Arcane', 'game.arcane.kind': 'Music',
  'game.arcane.desc': 'A card game played to music. Each tarot card is a chord: lay them in time with the band, build tension, then bring it home to score. Every song asks for more than the last. How far can you get?',
  'game.tide.name': 'Tide', 'game.tide.kind': 'Unwind',
  'game.tide.desc': 'Draw on the shore with brushes that grow and tools that stir. Nothing stays: the tide takes each picture, and you begin again from what it leaves.',
  'game.hearth.name': 'Hearth', 'game.hearth.kind': 'Unwind',
  'game.hearth.desc': 'A fire that keeps burning for as long as you stay.',
  'game.grove.name': 'Grove', 'game.grove.kind': 'Puzzles',
  'game.grove.desc': 'Send swarms of glowing seeds between drifting islands, grow a grove and win back the land. The land you hold plays its own music.',
  'game.nonogram.name': 'Nonogram', 'game.nonogram.kind': 'Puzzles',
  'game.nonogram.desc': 'Fill squares to reveal a hidden picture, using the numbers as clues.',
  'game.sweeper.name': 'Sweeper', 'game.sweeper.kind': 'Puzzles',
  'game.sweeper.desc': 'Minesweeper without the explosions. Clear the board using the numbers.',
  'game.chain.name': 'Chains', 'game.chain.kind': 'Puzzles',
  'game.chain.desc': 'Drag across touching orbs of one colour to clear them. Each round has a goal.',
  'game.threads.name': 'Threads', 'game.threads.kind': 'Puzzles',
  'game.threads.desc': "Connect each pair of matching lights with a thread. Threads can't cross, and every square must be used.",
  'game.breakout.name': 'Breakout', 'game.breakout.kind': 'Unwind',
  'game.breakout.desc': 'An endless, unhurried Breakout. Bounce the ball to clear the patterns; a missed ball just comes back.'
} };
const COMMON_PL = {
  headphones: 'Zalecane słuchawki: dźwięk wskazuje drogę.', begin: 'Zacznij', how: 'Jak grać', close: 'Zamknij', done: 'Gotowe', back: 'Wróć do listy gier',
  sound: 'Dźwięk', muted: 'Wyciszono', hap: 'Wibracje', noHap: 'Bez wibracji', soundTitle: 'Włącz lub wyłącz dźwięk', hapTitle: 'Wibracje przy dotyku',
  settings: 'Ustawienia', effects: 'Efekty', ambient: 'Tło', language: 'Język',
  fullOn: 'Pełny ekran', fullOff: 'Zamknij pełny ekran',
  pixels: 'Rozmiar pikseli', coarse: 'Grube', medium: 'Średnie', fine: 'Drobne',
  resetAll: 'Zresetuj zapisany postęp', resetNote: 'Usuwa postęp i ustawienia wszystkich gier Calmwell na tym urządzeniu.',
  resetDone: 'Gotowe. Wszystkie gry zaczną od nowa.', resetNone: 'Nic jeszcze nie zapisano.',
  reset: 'Zresetuj postęp', resetConfirm: 'Stuknij jeszcze raz', exitTitle: 'Wróć do ekranu startowego',
  nogl: 'Ta gra wymaga WebGL2, którego twoja przeglądarka nie obsługuje.',
  round: 'nr {n}',
  'kind.practice': 'Ćwiczenie', 'kind.listening': 'Słuchanie', 'kind.thinking': 'Myślenie', 'kind.experience': 'Doświadczenie', 'kind.making': 'Tworzenie',
  'game.breath.name': 'Oddech', 'game.breath.kind': 'Ćwiczenie',
  'game.breath.desc': 'Spokojny, równy oddech i medytacja w ciszy.',
  'game.mandala.name': 'Mandala', 'game.mandala.kind': 'Wytchnienie',
  'game.mandala.desc': 'Instrument, który gra w pętli. To, co zagrasz, wraca i powoli cichnie.',
  'game.ripples.name': 'Fale', 'game.ripples.kind': 'Muzyka',
  'game.ripples.desc': 'Rytmiczne echo. Posłuchaj krótkiej frazy i wystukaj ją w rytm.',
  'game.duets.name': 'Duety', 'game.duets.kind': 'Muzyka',
  'game.duets.desc': 'Graj na bębnie z partnerem, który cię słucha. Uczcie się rytmów, zmieniajcie je i grajcie solówki na zmianę.',
  'game.resonance.name': 'Rezonans', 'game.resonance.kind': 'Muzyka',
  'game.resonance.desc': 'Znajdź dźwięk ze słuchu. Nastrój płytę, a piasek ułoży się we wzór.',
  'game.hum.name': 'Hum', 'game.hum.kind': 'Podróż',
  'game.hum.desc': 'Leć sterowcem przez dolinę bez końca i wołaniem budź wiatraki, dzwony, lampiony i kwiaty. Głosem albo ręcznie.',
  'game.neumes.name': 'Neumy', 'game.neumes.kind': 'Muzyka',
  'game.neumes.desc': 'Nieznana muzyka, w której każdy instrument zapisuje swoją partię po swojemu: odkryj każde pismo na przykładach, a potem czytaj je razem.',
  'game.origami.name': 'Origami', 'game.origami.kind': 'Łamigłówki',
  'game.origami.desc': 'Składaj kartkę, aż wypełni kształt zarysowany przerywaną linią. Kolejna zagadka czeka zawsze pod ręką.',
  'game.umbra.name': 'Umbra', 'game.umbra.kind': 'Podróż',
  'game.umbra.desc': 'Leć nocą nad pustynią. Łącz gwiazdy jednego rodzaju i rozświetlaj mrok.',
  'game.loom.name': 'Krosno', 'game.loom.kind': 'Muzyka',
  'game.loom.desc': 'Przy ognisku utkaj piosenkę z pięciu instrumentów. Zacznij od iskry, dogrywaj swoje i zachowaj to, co ci się spodoba.',
  'game.soar.name': 'Wzlot', 'game.soar.kind': 'Podróż',
  'game.soar.desc': 'Szybuj o zmierzchu nad kanionem. Przelatuj przez stare kamienne łuki.',
  'game.shore.name': 'Brzeg', 'game.shore.kind': 'Podróż',
  'game.shore.desc': 'Przejdź się o zachodzie słońca po bezludnej wyspie pełnej starych ruin. Ukryte znaki odnajdziesz słuchem.',
  'game.shoal.name': 'Ławica', 'game.shoal.kind': 'Podróż',
  'game.shoal.desc': 'Płyń o zmierzchu małą łódką wśród wysepek na bezkresnym morzu. Spokojna woda odbija niebo.',
  'game.shire.name': 'Głusza', 'game.shire.kind': 'Podróż',
  'game.shire.desc': 'Opowieść o najdłuższej nocy zimy. Zapal kapliczki za wsią, żeby zmarli trafili do domu.',
  'game.lull.name': 'Lulek', 'game.lull.kind': 'Wytchnienie',
  'game.lull.desc': 'Małe światełko, wielkie emocje. Baw się z nim, odgaduj, co czuje, i daj mu odpocząć.',
  'game.arcane.name': 'Arkana', 'game.arcane.kind': 'Muzyka',
  'game.arcane.desc': 'Gra karciana do muzyki. Każda karta tarota to akord: kładź je w rytm zespołu, buduj napięcie i sprowadź je z powrotem do domu, by zdobyć punkty. Każda pieśń wymaga więcej niż poprzednia. Jak daleko dojdziesz?',
  'game.tide.name': 'Przypływ', 'game.tide.kind': 'Wytchnienie',
  'game.tide.desc': 'Maluj na piasku pędzlami, których ślady same rosną, i narzędziami, które mieszają farbę. Nic nie trwa: przypływ zabiera każdy obraz, a ty zaczynasz od nowa z tym, co po sobie zostawi.',
  'game.hearth.name': 'Palenisko', 'game.hearth.kind': 'Wytchnienie',
  'game.hearth.desc': 'Ogień, który płonie, dopóki tu jesteś.',
  'game.grove.name': 'Zagajnik', 'game.grove.kind': 'Łamigłówki',
  'game.grove.desc': 'Wysyłaj roje świetlistych nasion między dryfującymi wyspami, wyhoduj zagajnik i odzyskaj ziemię. Zdobyta ziemia gra własną muzykę.',
  'game.nonogram.name': 'Nonogram', 'game.nonogram.kind': 'Łamigłówki',
  'game.nonogram.desc': 'Zamaluj pola i odkryj ukryty obrazek. Liczby podpowiadają, gdzie.',
  'game.sweeper.name': 'Saper', 'game.sweeper.kind': 'Łamigłówki',
  'game.sweeper.desc': 'Saper bez wybuchów. Liczby pomogą ci oczyścić planszę.',
  'game.chain.name': 'Łańcuchy', 'game.chain.kind': 'Łamigłówki',
  'game.chain.desc': 'Przeciągnij palcem po stykających się kulkach w jednym kolorze, by je usunąć. Każda runda ma swój cel.',
  'game.threads.name': 'Nici', 'game.threads.kind': 'Łamigłówki',
  'game.threads.desc': 'Połącz nicią każdą parę pasujących świateł. Nici nie mogą się krzyżować, a każde pole musi być zajęte.',
  'game.breakout.name': 'Arkanoid', 'game.breakout.kind': 'Wytchnienie',
  'game.breakout.desc': 'Spokojny Arkanoid bez końca. Odbijaj piłkę i zbijaj układy cegieł; zgubiona piłka po prostu wraca.'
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
/* Waking up: after a screen lock (iOS/iPadOS above all, where every browser is WebKit) a context comes back
   'suspended' or 'interrupted', and a resume() outside a user gesture may be ignored. So every context from
   context() that the page didn't pause itself is resumed on return (visible, pageshow, focus), when the system
   interrupts it while visible, and on every tap or key until it runs. A page's own ac.suspend() marks it held
   (Breath's pause) and its own ac.resume() clears that; master()'s hide-and-return goes around the mark. */
const held = new WeakSet(), raw = new WeakMap(), hiders = new Set();
function wakeAll() {
  if (document.hidden) return;
  for (const ac of contexts) if (ac.state !== 'running' && ac.state !== 'closed' && !held.has(ac)) raw.get(ac).resume().catch(() => {});
}
function context() {
  const C = window.AudioContext || window.webkitAudioContext;
  let ac;
  try { ac = new C({ latencyHint: matchMedia('(pointer:coarse)').matches ? 'balanced' : 'interactive' }); } catch (e) { ac = new C(); }
  const suspend = ac.suspend.bind(ac), resume = ac.resume.bind(ac);
  raw.set(ac, { suspend, resume });
  ac.suspend = () => { held.add(ac); return suspend(); };
  ac.resume = () => { held.delete(ac); return resume(); };
  ac.addEventListener?.('statechange', () => { if (ac.state === 'interrupted') wakeAll(); });
  contexts.push(ac);
  return ac;
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return wakeAll();
  for (const ac of hiders) if (ac.state === 'running') raw.get(ac).suspend().catch(() => {});   // master(ac, {suspendHidden})
});
addEventListener('focus', wakeAll);
for (const ev of ['pointerdown', 'touchend', 'keydown']) addEventListener(ev, wakeAll, { capture: true, passive: true });
/* leaving the page closes its audio, so no reverb tail or suspended voice survives into the next page;
   a page restored from the back/forward cache reloads, since its audio is gone */
addEventListener('pagehide', () => { for (const ac of contexts) try { ac.close(); } catch (e) {} contexts.length = 0; hiders.clear(); });
addEventListener('pageshow', e => { if (e.persisted) location.reload(); else wakeAll(); });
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
  if (suspendHidden && raw.has(ac)) hiders.add(ac);   // paused while hidden; it comes back with the others (see context())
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

/* ---------- settings menu ---------- */
const svg = d => `<svg viewBox="0 0 20 20" aria-hidden="true">${d}</svg>`;
const ICON = {
  gear: svg('<circle cx="10" cy="10" r="2.5"/><path d="M7.85 4.40L8.20 2.21L11.80 2.21L12.15 4.40L13.78 5.34L15.85 4.54L17.65 7.66L15.93 9.06L15.93 10.94L17.65 12.34L15.85 15.46L13.78 14.66L12.15 15.60L11.80 17.79L8.20 17.79L7.85 15.60L6.22 14.66L4.15 15.46L2.35 12.34L4.07 10.94L4.07 9.06L2.35 7.66L4.15 4.54L6.22 5.34z"/>'),
  sound: svg('<path d="M3 7.5h3l4-3.5v12l-4-3.5H3zM13 7.5a3.5 3.5 0 0 1 0 5M15 5a7 7 0 0 1 0 10"/>'),
  muted: svg('<path d="M3 7.5h3l4-3.5v12l-4-3.5H3zM13 8l4 4M17 8l-4 4"/>'),
  hap: svg('<path d="M7 3h6v14H7zM4 7v6M1.5 8.5v3M16 7v6M18.5 8.5v3"/>'),
  noHap: svg('<path d="M7 3h6v14H7zM3 17 17 3"/>'),
  full: svg('<path d="M3 8V3h5M12 3h5v5M17 12v5h-5M8 17H3v-5"/>'),
  unfull: svg('<path d="M8 3v5H3M17 8h-5V3M12 17v-5h5M3 12h5v5"/>')
};
/* Order: fullscreen (where the browser allows it: not on iPhones), haptics, sound, volumes, language, pixels, reset. Options:
   app: this game's save; "Reset progress" shows once it exists, and the second tap clears it and reloads.
   Leave it out when the game saves nothing.
   reset: replaces clearing the whole save (a game that keeps some options). all: true = reset everything (launcher).
   hap: the page's haptics object, with .on, .ok() and .go(pattern); without one the toggle follows navigator.vibrate.
   onMute(muted): now and on every change. onToggle(open): the menu opened or closed.
   pixel: this page's default pixel level; shows the S / M / L choice (fine, medium, coarse), kept per game.
   onPixel(): the pixel level changed (here or in another tab); re-lay out with Calmwell.grid().
   onTouch(): a sound control was used (a chance to start audio). onPreview(): the effects slider was let go. */
function menu(btn, { app, reset: custom, all, hap, pixel, onMute, onToggle, onTouch, onPreview, onPixel } = {}) {
  const T = sharedT();
  const el = (tag, cls, parent) => { const n = document.createElement(tag); if (cls) n.className = cls; parent?.append(n); return n; };
  const back = el('div', 'cw-back', document.body), box = el('div', 'cw-menu', document.body);
  back.hidden = box.hidden = true; box.setAttribute('role', 'dialog'); box.tabIndex = -1;
  const button = (parent, click) => { const b = el('button', '', parent); b.type = 'button'; b.onclick = click; return b; };
  const toggle = (b, icon, label, on) => { b.innerHTML = ICON[icon] + '<span></span>'; b.lastChild.textContent = label; b.setAttribute('aria-pressed', String(on)); };

  const doc = document, root = doc.documentElement;
  const fsEl = () => doc.fullscreenElement || doc.webkitFullscreenElement;
  const fullB = button(box, () => {
    if (fsEl()) (doc.exitFullscreen || doc.webkitExitFullscreen)?.call(doc);
    else { const r = (root.requestFullscreen || root.webkitRequestFullscreen)?.call(root); r?.catch?.(() => {}); }
  });
  fullB.hidden = !(doc.fullscreenEnabled || doc.webkitFullscreenEnabled);
  const hapB = button(box, () => { set({ hap: !settings.hap }); if (settings.hap) { if (hap) hap.go(10); else navigator.vibrate?.(10); } });
  hapB.hidden = !(hap ? hap.ok() : 'vibrate' in navigator);
  hapB.title = T('hapTitle');
  const sndB = button(box, () => { onTouch?.(); set({ muted: !settings.muted }); });
  const vols = ['effects', 'ambient'].map(key => {
    const lab = el('label', 'cw-lab', box), name = el('span', '', lab), out = el('output', '', lab), r = el('input', '', box);
    Object.assign(r, { type: 'range', min: 0, max: 100, step: 1, id: 'cw-' + key }); lab.htmlFor = r.id;
    r.oninput = () => { onTouch?.(); const v = r.value / 100; set(v > 0 ? { [key]: v, muted: false } : { [key]: v }); };
    if (key === 'effects') r.onchange = () => onPreview?.();
    return { key, name, out, r };
  });
  const langLab = el('div', 'cw-lab', box), langs = el('div', 'cw-langs', box);
  const langB = ['en', 'pl'].map(l => { const b = button(langs, () => set({ lang: l })); b.textContent = l.toUpperCase(); b.dataset.lang = l; return b; });
  const pixLab = el('div', 'cw-lab', box), pixels = el('div', 'cw-pixels', box);
  const pixB = ['fine', 'medium', 'coarse'].map(l => { const b = button(pixels, () => set({ pixel: { ...settings.pixel, [gameId()]: l } })); b.dataset.level = l; b.textContent = SML[l]; return b; });
  pixLab.hidden = pixels.hidden = !pixel;
  let level = pixelLevel(pixel);
  const resetB = button(box), note = el('p', 'cw-note', box);
  note.hidden = !all;

  let armed = null, msg = 'resetNote';
  const label = () => T(armed ? 'resetConfirm' : all ? 'resetAll' : 'reset');
  const disarm = () => { clearTimeout(armed); armed = null; resetB.textContent = label(); };
  resetB.onclick = () => {
    if (!armed) { armed = setTimeout(disarm, 3200); resetB.textContent = label(); return; }
    disarm();
    if (all) { msg = resetAll() ? 'resetDone' : 'resetNone'; paint(); return; }
    (custom || (() => reset(app)))(); location.reload();
  };
  const paint = () => {
    if (hap) hap.on = !!settings.hap;
    toggle(fullB, fsEl() ? 'unfull' : 'full', T(fsEl() ? 'fullOff' : 'fullOn'), !!fsEl());
    toggle(hapB, settings.hap ? 'hap' : 'noHap', T(settings.hap ? 'hap' : 'noHap'), !!settings.hap);
    toggle(sndB, settings.muted ? 'muted' : 'sound', T(settings.muted ? 'muted' : 'sound'), !settings.muted);
    sndB.title = T('soundTitle');
    for (const v of vols) { v.name.textContent = T(v.key); v.r.value = Math.round(settings[v.key] * 100); v.out.textContent = v.r.value + '%'; }
    langLab.textContent = T('language');
    for (const b of langB) b.setAttribute('aria-pressed', String(b.dataset.lang === settings.lang));
    if (pixel) {
      pixLab.textContent = T('pixels');
      for (const b of pixB) { b.title = T(b.dataset.level); b.setAttribute('aria-pressed', String(b.dataset.level === pixelLevel(pixel))); }
      if (pixelLevel(pixel) !== level) { level = pixelLevel(pixel); onPixel?.(); }
    }
    resetB.textContent = label(); note.textContent = T(msg);
    btn.title = T('settings'); btn.setAttribute('aria-label', T('settings')); box.setAttribute('aria-label', T('settings'));
    onMute?.(settings.muted);
  };

  const open = v => {
    if (!box.hidden === v) return;
    if (v) { resetB.hidden = !all && (!app || read(PREFIX + app) == null); msg = 'resetNote'; paint(); } else disarm();
    back.hidden = box.hidden = !v; btn.setAttribute('aria-expanded', String(v));
    onToggle?.(v);
    if (v) box.focus({ preventScroll: true }); else btn.blur();
  };
  open.isOpen = () => !box.hidden;
  btn.innerHTML = ICON.gear; btn.setAttribute('aria-expanded', 'false');
  btn.onclick = () => open(box.hidden);
  back.onclick = () => open(false);
  /* while it is open, keys stay here: no game shortcuts behind it */
  addEventListener('keydown', e => { if (box.hidden) return; e.stopPropagation(); if (e.key === 'Escape') { open(false); btn.focus(); } }, true);
  on(paint); paint();
  for (const ev of ['fullscreenchange', 'webkitfullscreenchange']) doc.addEventListener(ev, paint);
  return open;
}

/* the HUD's game title: drops the current play and returns to the game's intro screen (saved progress stays). beforeLeave() can flush a save. */
function homeTitle(link, beforeLeave) {
  link.onclick = e => { e.preventDefault(); if (beforeLeave) beforeLeave(); location.reload(); };
}

/* tap-outside-to-close for a sheet, shown by `hidden` or `aria-hidden`: a click-away layer just under it, as under the
   settings menu, so the tap reaches nothing else. close() is called on a tap there. */
function outside(el, close) {
  const back = document.createElement('div');
  back.className = 'cw-back';
  el.before(back);
  const sync = () => { back.hidden = el.hidden || el.getAttribute('aria-hidden') === 'true'; back.style.zIndex = getComputedStyle(el).zIndex; };
  new MutationObserver(sync).observe(el, { attributeFilter: ['hidden', 'aria-hidden'] });
  back.onclick = close;
  sync();
}

/* a "How to play" sheet: btn opens it and shuts it again, as do its .close buttons, a tap outside and Esc. onChange(open) lets the page pause or resume */
function panel(btn, el, onChange) {
  const open = v => { if (!el.hidden === v) return; el.hidden = !v; if (onChange) onChange(v); if (v) { (el.querySelector('.close') || el).focus?.({ preventScroll: true }); el.scrollTop = 0; } else btn?.focus?.(); };
  if (btn) { btn.onclick = () => open(el.hidden); outside(el, () => open(false)); }   // without btn, the page handles outside taps
  for (const c of el.querySelectorAll('.close')) c.onclick = () => open(false);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !el.hidden) open(false); });
  return open;
}

/* ---------- message line ---------- */
/* dim: opacity of the second phase. swap: ms to fade the old line out before the new one. settle: seconds a line is
   left in full before the next may replace it (the next waits). html: lines are markup the game wrote itself.
   The element needs its own opacity transition. */
function line(el, { dim = .45, swap = 350, settle = 0, html = false } = {}) {
  let timer, shownAt = -Infinity, kept = false;
  const set = o => el.style.opacity = o;
  const fade = () => { timer = setTimeout(() => { set(dim); timer = setTimeout(() => set(0), 4000); }, 4000); };
  function say(s, { keep = false } = {}) {
    clearTimeout(timer); kept = keep;
    timer = setTimeout(() => {
      set(0);
      timer = setTimeout(() => { el[html ? 'innerHTML' : 'textContent'] = s; set(1); shownAt = performance.now(); if (!keep) fade(); }, swap);
    }, Math.max(0, shownAt + settle * 1000 - performance.now()));
  }
  say.clear = () => { clearTimeout(timer); kept = false; set(0); };
  say.release = () => { if (kept) say.clear(); };
  return say;
}

window.Calmwell = { load, save, reset, resetAll, settings, set, on, i18n, COMMON, audio: { context, master, level, ambience, humFreq, reverb, partials, wave, krate }, grid, menu, homeTitle, panel, outside, line };
})();

/* Installable app (PWA): the installed window is fullscreen and stays so between pages. Needs http(s), not file://. */
(() => {
  const src = document.currentScript && document.currentScript.src;
  if (!src || !/^https?:/.test(src)) return;
  const root = new URL('../', src).href;
  const l = document.createElement('link');
  l.rel = 'manifest'; l.href = root + 'manifest.webmanifest';
  document.head.appendChild(l);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register(root + 'sw.js', { scope: root }).catch(() => {});
})();
