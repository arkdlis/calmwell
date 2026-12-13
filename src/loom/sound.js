/* Loom sound: five tracks, each one panner (two or three for width) + one filter + a level, into a dry bus and post-fader
   sends to one shared reverb and one tempo-synced echo, all into master.effects. Each track has three sounds (SOUNDS);
   buffer sounds are pre-rendered offline (one buffer source + gain a note, re-pitched by playbackRate), live ones run on
   oscillators. Only the sounds in use are rendered: the defaults at init, others the first time setSound picks them;
   until then a note falls back to the track's default sound.
   Levels follow the house notes: a frequent note peaks ~.035-.05, the low drum ~.07, a pad voice ~.01, so five tracks
   sum to ~.15-.2 and only touch the master compressor's soft knee. The arp sits lower (~.024): a background part.
   Every sound is level-matched to its track's default, and its main knob moves several hidden params between two ends
   that both sound good (each sound may set its own filter / reverb / echo ends: tk).
   API: init({ac, compressor}) (tests render offline); play(track, v, when, {accent, dur}); setSound(track, k) -> promise
   (resolves once that sound is rendered); stop() releases held and live voices; make() builds a second engine.
   Mix: after each track's filter, a muffle (lowpass, open at rest) and a chop gain (Stutter), then the level, then a mute gain,
   then the sends: the shared reverb and echo, and two punch-in sends (a throw echo with a long tail, a big space). Dry, reverb
   and echoes meet in a bus with a tilt EQ (Tilt) before master.effects; the metronome's click skips all of it.
   fx(track, 'muffle'|'echo'|'space', amount 0..1 | 0 off), gate(track, when, open) for Stutter, setMute, setEcho, setTilt, click. */
window.Loom = window.Loom || {};
(() => {
const A = Calmwell.audio, TR = ['drums', 'bass', 'chords', 'arp', 'lead'];
const SOUNDS = [['hand', 'soft', 'wood'], ['round', 'pluck', 'hum'], ['pad', 'keys', 'choir'], ['tongue', 'kalimba', 'glass'], ['reed', 'softlead', 'chime']];
const mf = m => 440 * Math.pow(2, (m - 69) / 12), clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k;
const tix = t => typeof t === 'string' ? TR.indexOf(t) : t;
const CAP = 24;
/* the hand drum (Duets): one pitched body bending down a little, two membrane modes, a short skin noise; 'long' scales
   the ring so Body's round end has more to keep (the tight end cuts it with an envelope at play time) */
const KIT = {
  B: { f: 98, bend: 1.45, dec: .55, m2: .22, m3: .06, nz: .35, nf: 420, nt: 'lowpass', nd: .03 },
  T: { f: 196, bend: 1.06, dec: .42, nz: .3, nf: 1600 },
  L: { f: 246.94, bend: 1.03, dec: .75, m2: .18, nz: .18, nf: 2200 },
  S: { f: 293.66, bend: 1.12, dec: .11, m2: .4, m3: .3, nz: 1, nf: 2400, nq: .9, nd: .07, crack: .5 },
  H: { f: 369.99, bend: 1.03, dec: .65, m2: .18, nz: .15, nf: 2800 }
};
const LONG = 1.3;
/* renderers into any context x from time 0 (an OfflineAudioContext here); nb is a shared white-noise buffer */
function R(x, nb) {
  const out = x.destination;
  const osc = (d, f0, f1, glide, lvl, att, dec, type = 'sine') => { const o = x.createOscillator(), g = x.createGain(); o.type = type;
    o.frequency.setValueAtTime(f0, 0); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, glide);
    g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(lvl, att); g.gain.exponentialRampToValueAtTime(.0001, att + dec);
    o.connect(g).connect(d); o.start(0); o.stop(att + dec + .05); };
  const noise = (d, lvl, freq, Q, dur, type = 'bandpass', att = .002) => { const s = x.createBufferSource(); s.buffer = nb;
    const f = x.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = Q; const g = x.createGain();
    g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(lvl, att); g.gain.exponentialRampToValueAtTime(.0001, att + dur);
    s.connect(f).connect(g).connect(d); s.start(0, Math.random() * 1.5, att + dur + .05); };
  const sines = (d, f, parts, att, bend = 1, gl = .035) => { for (const [h, a, dec] of parts) osc(d, f * h * bend, f * h, gl, a, att, dec); };
  const o = (...a) => osc(out, ...a), n = (...a) => noise(out, ...a);
  return { o, n,
    drum(k) { const f = k.f, dec = k.dec * LONG;
      o(f * k.bend, f, .045, 1, .002, dec); o(f * 1.59 * k.bend, f * 1.59, .03, k.m2 ?? .28, .002, dec * .45);
      o(f * 2.14, f * 2.14, 0, k.m3 ?? .12, .002, dec * .28);
      n(k.nz, k.nf, k.nq ?? 1.1, k.nd ?? .02, k.nt || 'bandpass'); if (k.crack) n(k.crack, 5200, .8, .03, 'highpass'); },
    doum(l, f = 98) { const g = x.createGain(); g.gain.value = l; g.connect(out);
      osc(g, f * 1.55, f, .06, 1, .004, .5); osc(g, f * 3.1, f * 2, .06, .18, .004, .3); noise(g, .35, 300, .8, .03, 'lowpass'); },
    bell() { o(1174.66, 1174.66, 0, 1, .002, .11); o(1761, 1761, 0, .35, .002, .06); n(.3, 5000, 1.5, .008); },
    tek() { n(1, 3200, 1.8, .035); o(1180, 880, .03, .35, .002, .05); },
    shaker() { n(1, 6200, .7, .055, 'bandpass', .012); },
    /* tongue drum and chime, from Ripples (Ripples bakes them the same way) */
    tongue(f) { sines(out, f, [[1, 1, 1.9], [2, .13, .55], [3, .045, .28], [4.18, .02, .12]], .006, 1.012); n(.25, 2600, 1.1, .014); },
    chime(f) { for (const [h, a, dec] of [[1, 1, 2.1 * 1.4], [2.76, .28, .9 * 1.4], [5.4, .09, .45 * 1.3], [8.93, .03, .24]]) o(f * h, f * h, 0, a, .003, dec); },
    /* kalimba: a thumb-plucked tine, its odd high mode ringing briefly over a round fundamental, and a soft click */
    kalimba(f) { o(f * 1.004, f, .02, 1, .003, 1.3); o(f * 2, f * 2, 0, .05, .003, .35); o(f * 5.93, f * 5.93, 0, .16, .002, .14); n(.12, 3800, 1.4, .006); },
    /* glass: a struck glass, a slightly inharmonic shimmer above a pure tone, soft-edged */
    glass(f) { sines(out, f, [[1, 1, 1.7], [2.01, .2, .7], [3.13, .07, .3], [5.42, .025, .1]], .005); n(.06, 6500, 2, .004); },
    /* felt keys: a soft FM piano (modulation that fades, as a felt hammer's brightness does) and a low thump */
    keys(f) { const c = x.createOscillator(), m = x.createOscillator(), mg = x.createGain(), g = x.createGain();
      c.frequency.value = f; m.frequency.value = f; mg.gain.setValueAtTime(f * 1.1, 0); mg.gain.exponentialRampToValueAtTime(f * .12, .7);
      m.connect(mg).connect(c.frequency); g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(1, .006); g.gain.exponentialRampToValueAtTime(.3, .9);
      g.gain.exponentialRampToValueAtTime(.0001, 3.4); c.connect(g).connect(out); c.start(0); m.start(0); c.stop(3.5); m.stop(3.5);
      o(f * 2, f * 2, 0, .06, .004, 1.2); o(f * 7.02, f * 7.02, 0, .025, .002, .08); n(.1, 220, .8, .03, 'lowpass', .003); },
    /* breath for the chime's Air: noise in a band around the note and its octave, a soft swell */
    air(f) { for (const [m, q, l] of [[1, 5, 1], [2, 7, .45]]) { const s = x.createBufferSource(); s.buffer = nb;
      const bp = x.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * m; bp.Q.value = q; const g = x.createGain();
      g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(l, .05); g.gain.exponentialRampToValueAtTime(.0001, .9);
      s.connect(bp).connect(g).connect(out); s.start(0, Math.random()); } }
  };
}
/* drum kits, 8 pads each (Low, Tone, Slap, Low tom, High tom, Shaker, Rim, Bell): renderer, peak level, nominal decay
   (for Body's cut), panner (0 centre, 1 left, 2 right), length */
const KITS = {
  hand: [
    [r => { r.drum(KIT.B); r.doum(.45); }, .075, .55, 0, 1],   // Low: the Duets bass drum with the doum under it
    [r => r.drum(KIT.T), .05, .42, 1, .8],                     // Tone
    [r => r.drum(KIT.S), .062, .14, 0, .45],                   // Slap (the snare role)
    [r => r.drum(KIT.L), .048, .75, 1, 1.25],                  // Low tom
    [r => r.drum(KIT.H), .042, .65, 2, 1.1],                   // High tom
    [r => r.shaker(), .022, .07, 2, .18],                      // Shaker (the hat role)
    [r => r.tek(), .03, .05, 1, .15],                          // Rim
    [r => r.bell(), .026, .12, 2, .25]                         // Bell
  ],
  /* soft kit: felt beater, brushes, a hat kept low; nothing cracks */
  soft: [
    [r => { r.o(118, 50, .06, 1, .005, .5); r.o(170, 80, .04, .22, .003, .12); r.n(.3, 160, .7, .05, 'lowpass', .005); }, .078, .5, 0, .8],
    [r => { r.o(200, 165, .04, 1, .004, .24); r.o(330, 300, .02, .18, .003, .08); r.n(.12, 900, 1, .025); }, .048, .26, 1, .5],
    [r => { r.n(1, 2200, .55, .17, 'bandpass', .03); r.n(.45, 1100, .8, .07, 'bandpass', .004); r.o(220, 195, .02, .22, .002, .08); }, .038, .2, 0, .45],
    [r => { r.o(118, 100, .06, 1, .005, .55); r.o(236, 210, .04, .12, .004, .15); r.n(.12, 500, .8, .03, 'lowpass'); }, .05, .55, 1, .85],
    [r => { r.o(168, 148, .05, 1, .005, .45); r.o(336, 300, .03, .12, .004, .12); r.n(.12, 700, .8, .03, 'lowpass'); }, .045, .45, 2, .7],
    [r => { r.n(1, 5200, .6, .045, 'bandpass', .004); r.n(.5, 7500, 1, .03); }, .02, .05, 2, .14],
    [r => { r.n(1, 1700, 3, .022); r.o(520, 470, .01, .4, .001, .045); }, .028, .05, 1, .12],
    [r => { r.o(1568, 1568, 0, 1, .003, .9); r.o(1568 * 2.43, 1568 * 2.43, 0, .2, .002, .35); r.o(1568 * 3.9, 1568 * 3.9, 0, .05, .002, .12); }, .017, .5, 2, 1.2]
  ],
  /* wood: log drum, slit drum, clave, two woodblocks, seed shaker, a stick, a small marimba bar */
  wood: [
    [r => { r.o(103, 98, .03, 1, .003, .4); r.o(98 * 2.9, 98 * 2.9, 0, .2, .002, .1); r.n(.22, 500, .8, .02, 'lowpass'); }, .074, .4, 0, .65],
    [r => { r.o(266, 262, .015, 1, .002, .3); r.o(262 * 3.9, 262 * 3.9, 0, .14, .002, .05); r.n(.15, 1200, 2, .01); }, .048, .3, 1, .5],
    [r => { r.o(2500, 2500, 0, 1, .001, .07); r.o(2500 * 1.62, 2500 * 1.62, 0, .15, .001, .03); r.n(.35, 3000, 2, .008); }, .036, .07, 0, .16],
    [r => { r.o(440, 420, .01, 1, .001, .1); r.n(.55, 900, 4, .03); }, .044, .1, 1, .22],
    [r => { r.o(660, 640, .01, 1, .001, .085); r.n(.5, 1350, 4, .025); }, .04, .09, 2, .2],
    [r => r.n(1, 4500, .9, .06, 'bandpass', .02), .021, .07, 2, .18],
    [r => { r.o(1800, 1600, .01, .6, .001, .025); r.n(1, 2600, 2.5, .012); }, .026, .04, 1, .1],
    [r => { r.o(1046.5, 1046.5, 0, 1, .002, .5); r.o(1046.5 * 4, 1046.5 * 4, 0, .12, .002, .08); }, .024, .45, 2, .8]
  ]
};
/* bass and pad timbres: a soft 2nd and 3rd so G1 still speaks on a phone speaker; the pad is a softened saw */
const BASS = [[1, 1], [2, .3], [3, .08]], BASS_LO = [[1, 1], [2, .42], [3, .14]], BASS_ACC = [[1, 1], [2, .42], [3, .16], [4, .05]];
const PAD = [[1, 1], [2, .45], [3, .25], [4, .15], [5, .09], [6, .05]], PAD_ACC = [[1, 1], [2, .5], [3, .32], [4, .22], [5, .14], [6, .09], [7, .05]];
/* the reed: mostly odd harmonics, as a clarinet's closed pipe gives, with a trace of the even ones so it isn't hollow */
/* the plucked string's starting shape, harmonic by harmonic: a strong fundamental, the next few to speak on a small speaker */
const PLUCK = [1, .55, .3, .15, .08, .04];
/* the soft lead: a near-sine with a few gentle harmonics */
const SOFT = [0, 1, .28, .12, .05, .025];
const REED = [0, 1, .05, .34, .035, .16, .02, .075, 0, .035, 0, .015];
/* per track: pans of its panners, and the knob's two ends for filter cutoff, reverb send, echo send */
const TK = [
  { pan: [0, -.22, .22], lp: [9000, 3400], rv: [.06, .42], ec: [0, 0] },        // Body: tight, bright, dry -> round, dark, roomy
  { pan: [0], lp: [340, 1400], rv: [.02, .08], ec: [0, 0] },                   // Warmth: dark, short -> open, long
  { pan: [-.12, .12], lp: [650, 2300], rv: [.3, .85], ec: [0, .12] },          // Bloom: close, slow -> wide, bright, more room
  { pan: [.32], lp: [5200, 9000], rv: [.22, .45], ec: [.06, .45] },            // Shimmer: plain -> octave ghost, echo
  { pan: [-.3], lp: [6500, 9000], rv: [.35, .7], ec: [.1, .3] }                // Air: pure -> breathy, longer tail
];
const set = (lo, hi, step) => { const a = []; for (let m = lo; m <= hi; m += step) a.push(m); return a; };
const ARP = set(61, 101, 4), CHORD = set(52, 84, 4), LEAD = set(56, 92, 4), BASSM = set(34, 74, 4);

function make() {
  let ac, master, an, abuf, lv = 0, hums = [], ready = null, beat = 60 / 84, metre = 4, room = .35, nb = null, mono = null, bus = null, echo = .5, tiltV = .5;
  const clicks = [];
  const T = [], knob = [.5, .5, .5, .5, .5], lev = [.8, .8, .8, .8, .8], sound = [0, 0, 0, 0, 0], vs = [], held = [], lives = [], buf = {}, rend = {};
  const S = { ac: null, TRACKS: TR, SOUNDS };
  const now = () => ac.currentTime;
  const hold = (p, t) => { if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(t); else { p.cancelScheduledValues(t); } };
  const tk = i => ({ ...TK[i], ...(SND[i][sound[i]].tk || {}) });
  function knobs(i, tc = .06) {
    const k = knob[i], c = tk(i), t = T[i], n = ac.currentTime;
    t.f.frequency.setTargetAtTime(mix(c.lp[0], c.lp[1], k), n, tc);
    t.rv.gain.setTargetAtTime(mix(c.rv[0], c.rv[1], k), n, tc); t.ec.gain.setTargetAtTime(mix(c.ec[0], c.ec[1], k), n, tc);
    if (i === 2) { const w = mix(.12, .55, k); t.p[0].pan.setTargetAtTime(-w, n, .2); t.p[1].pan.setTargetAtTime(w, n, .2); }
  }
  /* ---------- rendering: one OfflineAudioContext a sample; each named set once ---------- */
  const mk = async (dur, fn) => { const sr = ac.sampleRate, o = new OfflineAudioContext(1, Math.ceil(sr * dur), sr); fn(R(o, nb)); const b = await o.startRendering();
    return norm(b); };
  const norm = b => { const d = b.getChannelData(0); let p = 0; for (let i = 0; i < d.length; i++) p = Math.max(p, Math.abs(d[i]));
    if (p > 0) for (let i = 0; i < d.length; i++) d[i] /= p;       // peak 1, so levels below are peaks
    return b; };
  const once = (name, fn) => rend[name] || (rend[name] = fn());
  // two takes of each pad (the noise differs), alternated so repeats don't sound machine-made
  const kit = id => once('kit.' + id, () => { buf[id] = KITS[id].map(() => []);
    return Promise.all(KITS[id].flatMap((p, i) => [0, 1].map(v => mk(p[4], p[0]).then(b => buf[id][i][v] = b)))); });
  // pitched sets: a sample every 4 semitones covers +-2 by playbackRate
  const pset = (name, ms, dur) => once(name, () => { buf[name] = ms.map(m => ({ m, b: null }));
    return Promise.all(buf[name].map(s => mk(dur, r => r[name](mf(s.m))).then(b => s.b = b))); });
  /* the pluck: a Karplus-Strong string computed straight into a buffer, set off by a few clean harmonics (no noise, so every
     note rings the same and in tune with itself). The loop filter is a soft 3-tap average (a gut string, not a steel one);
     its delay makes the true pitch sr/(N+.7), so each sample keeps the pitch it really has. */
  const pluck = () => once('pluck', async () => {
    const sr = ac.sampleRate; buf.pluck = BASSM.map(m => {
      const f = mf(m), N = Math.max(4, Math.round(sr / f - .7)), L = Math.ceil(sr * 2.4), b = new AudioBuffer({ length: L, sampleRate: sr }), y = b.getChannelData(0);
      for (let i = 0; i < N; i++) y[i] = PLUCK.reduce((a, v, h) => a + v * Math.sin(2 * Math.PI * (h + 1) * i / N), 0);
      const rho = Math.pow(.001, N / (2.6 * sr));                                                     // about 2.6 s to -60 dB from the loop gain alone
      for (let i = N; i < L; i++) y[i] = rho * (.5 * y[i - N] + .3 * (y[i - N - 1] || 0) + .2 * (y[i - N - 2] || 0));
      let dc = 0, prev = 0; for (let i = 0; i < L; i++) { const x = y[i]; dc = x - prev + .995 * dc; prev = x; y[i] = dc; }   // DC blocker
      const fade = Math.floor(sr * .05); for (let i = 0; i < fade; i++) y[L - 1 - i] *= i / fade;
      let pk = 0; for (let i = 2 * N; i < L; i++) pk = Math.max(pk, Math.abs(y[i])); if (pk > 0) for (let i = 0; i < L; i++) y[i] = clamp(y[i] / pk, -1.5, 1.5) / 1.5;   // level by the string, not the pick's first burst
      return { m: 69 + 12 * Math.log2(sr / (N + .7) / 440), b };
    });
  });
  const near = (set, m) => { let best = set[0]; for (const s of set) if (Math.abs(s.m - m) < Math.abs(best.m - m)) best = s; return best; };
  /* one buffer voice: source (+ a high shelf on accents) + gain into a track panner; cut = [start, tc] shortens the tail */
  function bv(i, b, rate, lvl, when, cut, bright, pi = 0) {
    if (!b || lvl <= 0) return;
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = rate;
    let end = when + b.duration / rate;
    g.gain.value = lvl; g.gain.setValueAtTime(lvl, when);
    if (cut) { g.gain.setTargetAtTime(0, when + cut[0], cut[1]); end = Math.min(end, when + cut[0] + cut[1] * 7); }
    if (bright) { const h = ac.createBiquadFilter(); h.type = 'highshelf'; h.frequency.value = 2400; h.gain.value = 5; s.connect(h).connect(g); }
    else s.connect(g);
    g.connect(T[i].p[pi]); s.start(when); s.stop(end + .02);
    // voice cap: drop finished voices, then steal the oldest (they are all one-shots, so all already released)
    const n = now(); for (let j = vs.length - 1; j >= 0; j--) if (vs[j].end < n) vs.splice(j, 1);
    while (vs.length >= CAP) { const v = vs.shift(), t = Math.max(n, v.t); hold(v.g.gain, t); v.g.gain.setTargetAtTime(0, t, .012); try { v.s.stop(t + .08); } catch (e) {} }
    vs.push({ s, g, t: when, end });
  }
  const pitched = (set, m) => { const s = near(buf[set] || [], m); return s && s.b ? [s.b, Math.pow(2, (m - s.m) / 12)] : [null, 1]; };
  /* register tilt: higher pitched notes a little softer, as ears are more sensitive there */
  const tilt = (m, ref) => Math.pow(2, -(m - ref) / 30);
  /* live voices are kept so stop() and the next note can release them */
  const live = v => { const n = now(); for (let j = lives.length - 1; j >= 0; j--) if (lives[j].end < n) lives.splice(j, 1); lives.push(v); return v; };
  const release = (v, t, tc) => { t = Math.max(t, v.t + .02); hold(v.g.gain, t); v.g.gain.setTargetAtTime(0, t, tc); for (const x of v.os) try { x.stop(t + tc * 7); } catch (e) {} v.end = t; };
  // the previous chord releases as this one swells
  const letGo = (when, rel) => { for (const v of held.splice(0)) if (v.end > when) release(v, when, rel); };
  // the lead is one voice: a new note takes over from the last (legato for the reed, a glide for the soft lead)
  const legato = (when, tc = .04) => { const p = mono; if (p && p.end > when) release(p, when, tc); return p; };
  const noiseSrc = () => { const s = ac.createBufferSource(); s.buffer = nb; s.loop = true; return s; };

  /* ---------- the sounds: per track, in SOUNDS order. play(v, when, o, k); render() loads its buffers; tk: knob ends ---------- */
  const drums = id => ({ render: () => kit(id), play: (v, when, o, k) => {
    // Body cuts the rendered (long) ring with an envelope: a fast extra decay at tight, none at round; round also a hair lower
    const p = KITS[id][v | 0]; if (!p) return; const take = buf[id][v | 0][(Math.random() * 2) | 0];
    const c = 11 * Math.pow(1 - k, 2.4) / p[2];
    bv(0, take, mix(1.03, .97, k), p[1] * (o.accent ? 1.3 : 1), when, c > .05 ? [.015, 1 / c] : null, o.accent, p[3]); } });
  // arp: Shimmer adds an octave-up ghost and lets it ring (plain is cut shorter, for clarity)
  const arp = (name, pk, ms, dur, tail) => ({ render: () => pset(name, ms, dur), play: (m, when, o, k) => {
    const [b, r] = pitched(name, m), l = pk * (o.accent ? 1.3 : 1) * tilt(m, 79), cut = k < .9 ? [.06, mix(.28, tail, k / .9)] : null;
    bv(3, b, r, l, when, cut, o.accent);
    if (k > .1) { const [b2, r2] = pitched(name, m + 12); bv(3, b2, r2, l * .5 * (k - .1) / .9 * tilt(m + 12, m), when + .004, cut); } } });
  const lenOf = (o, k) => Math.max(.12, o.dur ?? beat * mix(.8, 1.5, k));
  const SND = [
    [drums('hand'), { ...drums('soft'), tk: { lp: [8000, 3800], rv: [.08, .4] } }, { ...drums('wood'), tk: { lp: [9000, 4200], rv: [.05, .38] } }],
    [
      // round: live, one PeriodicWave oscillator a note; Warmth sets how long it lasts and how much it sustains
      { play: (m, when, o, k) => {
        const f = mf(m), len = Math.min(o.dur ?? beat * 2, beat * mix(.5, 2, k)), end = when + Math.max(.08, len);
        const pk = .04 * (o.accent ? 1.3 : 1) * (m < 40 ? 1.15 : 1), rel = mix(.05, .14, k), g = ac.createGain();
        g.gain.value = 0; g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(pk, when + .012);
        g.gain.setTargetAtTime(pk * mix(.3, .8, k), when + .012, mix(.15, 1.2, k)); g.gain.setTargetAtTime(0, end, rel);
        g.connect(T[1].p[0]); live({ g, os: A.partials(ac, f, o.accent ? BASS_ACC : m < 43 ? BASS_LO : BASS, g, when, end + rel * 7, 4), t: when, end: end + rel * 7 }); } },
      // pluck: a plucked gut string; Warmth: a short muted thump -> a long open ring
      { render: pluck, tk: { lp: [600, 1900], rv: [.02, .1] }, play: (m, when, o, k) => {
        const [b, r] = pitched('pluck', m), len = Math.min(o.dur ?? beat * 2, beat * mix(.5, 2.4, k));
        bv(1, b, r, .06 * (o.accent ? 1.3 : 1) * (m < 40 ? 1.1 : 1), when, [Math.max(.06, len), mix(.04, .14, k)], o.accent); } },
      // hum: a filtered saw that opens a little as it starts; Warmth: dark and short -> a rounder, longer hum
      { tk: { lp: [500, 1500], rv: [.02, .08] }, play: (m, when, o, k) => {
        const f = mf(m), len = Math.min(o.dur ?? beat * 2, beat * mix(.6, 2, k)), end = when + Math.max(.1, len), rel = mix(.06, .16, k);
        const pk = .05 * (o.accent ? 1.25 : 1), g = ac.createGain(), x = ac.createOscillator(), lp = ac.createBiquadFilter();
        x.type = 'sawtooth'; x.frequency.value = f; x.detune.value = (Math.random() - .5) * 6; lp.type = 'lowpass'; lp.Q.value = 1.1;
        lp.frequency.setValueAtTime(f * 1.5, when); lp.frequency.linearRampToValueAtTime(f * mix(2.6, 4.2, k) * (o.accent ? 1.4 : 1), when + .04);
        lp.frequency.setTargetAtTime(f * mix(1.8, 3, k), when + .04, .25);
        g.gain.value = 0; g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(pk, when + .025); g.gain.setTargetAtTime(pk * mix(.45, .85, k), when + .025, .4);
        g.gain.setTargetAtTime(0, end, rel); x.connect(lp).connect(g).connect(T[1].p[0]); x.start(when); x.stop(end + rel * 7);
        live({ g, os: [x], t: when, end: end + rel * 7 }); } }
    ],
    [
      // pad: up to 4 voices; each a pair of detuned softened saws
      { play: (ms, when, o, k) => {
        ms = [].concat(ms).slice(0, 4);
        const att = mix(.7, .25, k), rel = mix(.35, .6, k), d = mix(4, 9, k), end = when + Math.max(.3, o.dur ?? beat * 4);
        letGo(when, rel);
        ms.forEach((m, j) => {
          const g = ac.createGain(), pk = .0105 * (o.accent ? 1.25 : 1) * tilt(m, 62);
          g.gain.value = 0; g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(pk, when + att); g.gain.setTargetAtTime(0, end, rel);
          g.connect(T[2].p[j % 2]);
          const os = [];
          for (const s of [-1, 1]) { const x = A.partials(ac, mf(m), o.accent ? PAD_ACC : PAD, g, when, end + rel * 7, 0)[0]; x.detune.value = s * d + (Math.random() - .5) * 3; os.push(x); }
          held.push({ g, os, t: when, end });
        }); } },
      // keys: felt FM piano, rendered; Bloom: close and short -> open, brighter, ringing longer, more room
      { render: () => pset('keys', CHORD, 3.5), tk: { lp: [1800, 5200], rv: [.2, .65], ec: [0, .12] }, play: (ms, when, o, k) => {
        ms = [].concat(ms).slice(0, 4);
        const rel = mix(.2, .55, k), end = when + Math.max(.3, o.dur ?? beat * 4);
        letGo(when, rel);
        ms.forEach((m, j) => { const [b, r] = pitched('keys', m); if (!b) return;
          const s = ac.createBufferSource(), g = ac.createGain(), pk = .021 * (o.accent ? 1.25 : 1) * tilt(m, 62), t = when + j * mix(.004, .014, k);   // a hand, not a block
          s.buffer = b; s.playbackRate.value = r; g.gain.value = pk; g.gain.setValueAtTime(pk, t); g.gain.setTargetAtTime(0, end, rel);
          s.connect(g).connect(T[2].p[j % 2]); s.start(t); s.stop(Math.min(t + b.duration / r, end + rel * 7));
          held.push({ g, os: [s], t, end }); }); } },
      // choir: a hummed vowel, two soft saws through two formants; Bloom: a closed "oo", slow -> an open "ah", sooner, wider
      { tk: { lp: [1600, 3800], rv: [.35, .9], ec: [0, .1] }, play: (ms, when, o, k) => {
        ms = [].concat(ms).slice(0, 4);
        const att = mix(.9, .45, k), rel = mix(.45, .8, k), end = when + Math.max(.3, o.dur ?? beat * 4);
        const F1 = mix(360, 640, k), F2 = mix(800, 1150, k);
        letGo(when, rel);
        ms.forEach((m, j) => {
          const g = ac.createGain(), pk = .056 * (o.accent ? 1.2 : 1) * tilt(m, 62), f = mf(m), mid = ac.createGain(), os = [];
          g.gain.value = 0; g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(pk, when + att); g.gain.setTargetAtTime(0, end, rel);
          mid.gain.value = .5;
          for (const s of [-1, 1]) { const x = ac.createOscillator(); x.type = 'sawtooth'; x.frequency.value = f; x.detune.value = s * mix(5, 9, k) + (Math.random() - .5) * 4;
            x.connect(mid); x.start(when); x.stop(end + rel * 7); os.push(x); }
          for (const [ff, q, a] of [[F1, 4, 1], [F2, 6, .5], [f, 1, .25]]) { const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = ff; bp.Q.value = q;
            const ga = ac.createGain(); ga.gain.value = a; mid.connect(bp).connect(ga).connect(g); }
          g.connect(T[2].p[j % 2]);
          held.push({ g, os, t: when, end });
        }); } }
    ],
    [arp('tongue', .024, ARP, 2, 1.2), { ...arp('kalimba', .026, ARP, 1.6, 1), tk: { lp: [4800, 9000] } }, { ...arp('glass', .022, ARP, 2, 1.4), tk: { lp: [5600, 9500], rv: [.25, .5] } }],
    [
      /* reed: a clarinet-like voice, odd harmonics through a warm lowpass that opens as the breath fills it, a vibrato that
         arrives late, a chuff of breath at the start; Air: pure, dry, darker -> breathier, brighter, longer, more room */
      { tk: { lp: [2600, 5600], rv: [.3, .62], ec: [.05, .22] }, play: (m, when, o, k) => {
        const f = mf(m), dur = lenOf(o, k), end = when + dur, rel = mix(.1, .3, k), pk = .023 * (o.accent ? 1.25 : 1) * tilt(m, 74);
        legato(when);
        const g = ac.createGain(), x = ac.createOscillator(), lp = ac.createBiquadFilter(), vib = ac.createOscillator(), vg = ac.createGain();
        x.setPeriodicWave(A.wave(ac, REED)); x.frequency.value = f; lp.type = 'lowpass'; lp.Q.value = .5;
        lp.frequency.setValueAtTime(f * 1.6, when); lp.frequency.linearRampToValueAtTime(f * mix(3, 5, k) * (o.accent ? 1.3 : 1), when + .09);
        vib.frequency.value = 4.6 + Math.random() * .6; A.krate(vg.gain, x.detune); vg.gain.setValueAtTime(0, when); vg.gain.linearRampToValueAtTime(0, when + .25);
        vg.gain.linearRampToValueAtTime(mix(5, 9, k), when + .7); vib.connect(vg).connect(x.detune);
        g.gain.value = 0; g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(pk, when + .055); g.gain.setTargetAtTime(pk * .82, when + .055, .35);
        g.gain.setTargetAtTime(0, end, rel / 3);
        x.connect(lp).connect(g).connect(T[4].p[0]);
        // breath: a chuff at the start, and with Air a thin breath under the tone
        const br = noiseSrc(), bp = ac.createBiquadFilter(), bg = ac.createGain(), bl = mix(.9, 1.6, k), bs = mix(.04, .3, k);   // relative to the tone
        bp.type = 'bandpass'; bp.frequency.value = Math.min(9000, f * 3); bp.Q.value = 1.4;
        bg.gain.value = 0; bg.gain.setValueAtTime(0, when); bg.gain.linearRampToValueAtTime(bl, when + .02); bg.gain.setTargetAtTime(bs, when + .02, .05);
        br.connect(bp).connect(bg).connect(g);
        const stop = end + rel * 3; for (const s of [x, vib, br]) { s.start(when, ...(s === br ? [Math.random()] : [])); s.stop(stop); }
        mono = live({ g, os: [x, vib, br], t: when, end: stop }); } },
      /* soft lead: a detuned pair of soft waves, lowpassed, gliding from the last note; Air: dark and close -> brighter,
         wider, with a longer tail */
      { tk: { lp: [1600, 3800], rv: [.3, .62], ec: [.08, .3] }, play: (m, when, o, k) => {
        const f = mf(m), dur = lenOf(o, k), end = when + dur, rel = mix(.1, .32, k), pk = .013 * (o.accent ? 1.25 : 1) * tilt(m, 74);
        const p = legato(when, .05), from = p && p.f && when - p.end < beat * 1.5 ? p.f : f;
        const g = ac.createGain(), lp = ac.createBiquadFilter(), os = [];
        const wave = ac.createPeriodicWave(new Float32Array(SOFT.length), new Float32Array(SOFT));
        lp.type = 'lowpass'; lp.Q.value = .5; lp.frequency.setValueAtTime(f * 1.4, when); lp.frequency.linearRampToValueAtTime(f * mix(2, 3.4, k) * (o.accent ? 1.3 : 1), when + .08);
        lp.frequency.setTargetAtTime(f * mix(1.7, 2.8, k), when + .08, .4);
        for (const s of [-1, 1]) { const x = ac.createOscillator(); x.setPeriodicWave(wave); x.detune.value = s * mix(3, 8, k);
          x.frequency.setValueAtTime(from, when); if (from !== f) x.frequency.exponentialRampToValueAtTime(f, when + mix(.06, .11, k));
          x.connect(lp); x.start(when); x.stop(end + rel * 7); os.push(x); }
        g.gain.value = 0; g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(pk, when + .05); g.gain.setTargetAtTime(pk * .85, when + .05, .4);
        g.gain.setTargetAtTime(0, end, rel); lp.connect(g).connect(T[4].p[0]);
        mono = live({ g, os, t: when, end: end + rel * 7, f }); } },
      // chime (rendered with a long tail); Air keeps more of the tail and adds a breath in a band round the note
      { render: () => Promise.all([pset('chime', set(60, 88, 4), 3), pset('air', set(60, 88, 4), .95)]), play: (m, when, o, k) => {
        legato(when, .15);
        const [b, r] = pitched('chime', m), l = .045 * (o.accent ? 1.3 : 1) * tilt(m, 74);
        bv(4, b, r, l, when, k < .9 ? [.08, mix(.45, 1.6, k / .9)] : null, o.accent);
        if (k > .08) { const [a, ra] = pitched('air', m); bv(4, a, ra, l * .32 * (k - .08) / .92, when); } } }
    ]
  ];
  const isReady = d => !d.render || !!d.ok;
  const need = (i, k) => { const d = SND[i][k]; if (!d || !d.render) return Promise.resolve();
    return d.p || (d.p = d.render().then(() => { d.ok = true; }, e => { d.p = null; console.warn(e); })); };
  S.init = (opt = {}) => ready || (ready = (async () => {
    ac = S.ac = opt.ac || A.context();
    master = A.master(ac, { gain: .9, fade: 1.5, compressor: opt.compressor ?? true });
    // the bus, through the tilt: a low shelf and a high shelf turned opposite ways
    const ls = ac.createBiquadFilter(), hs = ac.createBiquadFilter(); ls.type = 'lowshelf'; ls.frequency.value = 320; hs.type = 'highshelf'; hs.frequency.value = 2600;
    bus = ac.createGain(); bus.connect(ls).connect(hs).connect(master.effects); S._tilt = { ls, hs };
    const verb = A.reverb(ac, 3, 2.6), vr = ac.createGain(), dry = ac.createGain();
    dry.gain.value = .8; dry.connect(bus); verb.connect(vr).connect(bus);
    // echo: filtered feedback so repeats darken and thin out; a little of it goes into the reverb
    const dl = ac.createDelay(2), lp = ac.createBiquadFilter(), hp = ac.createBiquadFilter(), fb = ac.createGain(), er = ac.createGain(), ev = ac.createGain();
    lp.type = 'lowpass'; lp.frequency.value = 2800; hp.type = 'highpass'; hp.frequency.value = 280; fb.gain.value = .3; ev.gain.value = .25;
    const ein = ac.createGain(); ein.connect(dl);   // Echo: how much of every track's send reaches the echo
    dl.connect(lp).connect(hp); hp.connect(fb).connect(dl); hp.connect(er).connect(bus); er.connect(ev).connect(verb);
    // punch-ins: a throw echo that rings on after the finger lifts, and a long, soft space
    const tdl = ac.createDelay(2), tlp = ac.createBiquadFilter(), thp = ac.createBiquadFilter(), tfb = ac.createGain(), tout = ac.createGain(), tv = ac.createGain();
    tlp.type = 'lowpass'; tlp.frequency.value = 3400; thp.type = 'highpass'; thp.frequency.value = 220; tfb.gain.value = .58; tout.gain.value = .8; tv.gain.value = .3;
    tdl.connect(tlp).connect(thp); thp.connect(tfb).connect(tdl); thp.connect(tout).connect(bus); tout.connect(tv).connect(verb);
    // Space hears only the upper part of the sound (two highpasses, ~24 dB/oct below 320 Hz), so its long tail doesn't pile up mud in the bass
    const space = A.reverb(ac, 6, 1.6), sout = ac.createGain(), shp = [0, 1].map(() => { const h = ac.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 320; h.Q.value = .6; return h; });
    sout.gain.value = 1.1; shp[0].connect(shp[1]).connect(space); space.connect(sout).connect(bus);
    S._room = { vr, er }; S._dl = dl; S._tdl = tdl; S._ein = ein; S._T = T; S._master = master;
    TK.forEach((c, i) => {
      const f = ac.createBiquadFilter(), l = ac.createGain(), rv = ac.createGain(), ec = ac.createGain();
      const mf = ac.createBiquadFilter(), ch = ac.createGain(), mu = ac.createGain(), te = ac.createGain(), ts = ac.createGain();
      mf.type = 'lowpass'; mf.frequency.value = 20000; mf.Q.value = .7; te.gain.value = ts.gain.value = 0;
      f.type = 'lowpass'; f.Q.value = .5; const p = c.pan.map(v => { const x = ac.createStereoPanner(); x.pan.value = v; x.connect(f); return x; });
      f.connect(mf).connect(ch).connect(l).connect(mu); mu.connect(dry); mu.connect(rv).connect(verb); mu.connect(ec).connect(ein);
      mu.connect(te).connect(tdl); mu.connect(ts).connect(shp[0]);
      T[i] = { p, f, l, rv, ec, mf, ch, mu, te, ts }; S.setLevel(i, lev[i]); knobs(i, .001);
    });
    an = ac.createAnalyser(); an.fftSize = 1024; abuf = new Float32Array(an.fftSize); master.connect(an);
    hums = A.ambience(ac, master.ambient, { humLevel: .6 });
    S.setRoom(room); S.setTempo(60 / beat, metre); S.setEcho(echo); S.setTilt(tiltV);
    const sr = ac.sampleRate; nb = new AudioBuffer({ length: sr * 2, sampleRate: sr }); const nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    // the defaults, and whatever the song already chose
    await Promise.all(TR.flatMap((_, i) => [need(i, 0), need(i, sound[i])]));
  })());
  S.play = (track, v, when, o = {}) => {
    const i = tix(track); if (!ac || !SND[i] || v == null) return;
    let d = SND[i][sound[i]]; if (!isReady(d)) d = SND[i][0];
    if (!isReady(d)) return;
    d.play(v, Math.max(when ?? 0, ac.currentTime + .002), o, knob[i]);
  };
  S.setKnob = (t, v) => { const i = tix(t); knob[i] = clamp(+v || 0, 0, 1); if (ac) knobs(i); };
  // level 0..1, linear gain (a square curve buried everything under .3); .8 is the pre-mixed default (unity)
  S.setLevel = (t, v) => { const i = tix(t); lev[i] = v; if (T[i]) T[i].l.gain.setTargetAtTime(clamp(v, 0, 1) / .8, ac.currentTime, .05); };
  S.setRoom = v => { room = v; if (!ac) return; const r = .3 + 1.4 * clamp(v, 0, 1), n = ac.currentTime;
    S._room.vr.gain.setTargetAtTime(.55 * r, n, .1); S._room.er.gain.setTargetAtTime(.5 * r, n, .1); };
  // echo: a dotted eighth in 4/4, a quarter in 6/4 (the beat is a quarter in both)
  S.setTempo = (bpm, m = metre) => { beat = 60 / bpm; metre = m; if (!ac) return; const d = Math.min(1.9, beat * (m === 6 ? 1 : .75));
    S._dl.delayTime.setTargetAtTime(d, ac.currentTime, .05); S._tdl.delayTime.setTargetAtTime(d, ac.currentTime, .05); };
  S.beat = () => beat * (metre === 6 ? 1 : .75);   // the echo's repeat time
  // Echo 0..1: .5 is the house amount; Tilt 0..1: .5 flat, 0 dark, 1 bright (up to 7 dB each way)
  S.setEcho = v => { echo = clamp(v, 0, 1); if (ac) S._ein.gain.setTargetAtTime(echo * 2, ac.currentTime, .08); };
  S.setTilt = v => { tiltV = clamp(v, 0, 1); if (!ac) return; const g = (tiltV - .5) * 14, n = ac.currentTime;
    S._tilt.ls.gain.setTargetAtTime(-g, n, .08); S._tilt.hs.gain.setTargetAtTime(g, n, .08); };
  S.setMute = (t, m) => { const i = tix(t); if (T[i]) T[i].mu.gain.setTargetAtTime(m ? 0 : 1, ac.currentTime, .02); };
  /* a punch-in: on (amount > 0) or back to rest; the finger's height is the amount */
  S.fx = (t, type, amt) => { const i = tix(t), x = T[i]; if (!x) return; const n = ac.currentTime, a = clamp(+amt || 0, 0, 1);
    if (type === 'muffle') { x.mf.frequency.setTargetAtTime(a ? 9000 * Math.pow(220 / 9000, a) : 20000, n, a ? .03 : .06); x.mf.Q.value = a ? 1.6 : .7; }
    else if (type === 'echo') x.te.gain.setTargetAtTime(a ? .25 + 1.1 * a : 0, n, a ? .015 : .03);
    else if (type === 'space') x.ts.gain.setTargetAtTime(a ? .2 + 1.4 * a : 0, n, a ? .02 : .05); };
  /* Stutter: the track's chop gain opens or closes at an exact time */
  S.gate = (t, when, open) => { const x = T[tix(t)]; if (x) x.ch.gain.setTargetAtTime(open ? 1 : 0, Math.max(when, ac.currentTime), open ? .002 : .004); };
  S.ungate = t => { const x = T[tix(t)]; if (!x) return; hold(x.ch.gain, ac.currentTime); x.ch.gain.setTargetAtTime(1, ac.currentTime, .004); };
  /* the metronome: a short wooden tick straight to the output; lvl 1 is the one */
  S.click = (when, lvl = .35) => { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = Math.max(when, ac.currentTime);
    o.type = 'triangle'; o.frequency.value = lvl >= 1 ? 1900 : lvl > .5 ? 1500 : 1250;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09 * Math.sqrt(lvl), t + .002); g.gain.exponentialRampToValueAtTime(.0001, t + .05);
    o.connect(g).connect(master.effects); o.start(t); o.stop(t + .06);
    const n = now(); for (let j = clicks.length - 1; j >= 0; j--) if (clicks[j].t < n) clicks.splice(j, 1); clicks.push({ o, t }); };
  S.setRoot = m => { if (!ac || !hums.length) return; const f = mf(m), n = ac.currentTime;
    hums[0].frequency.setTargetAtTime(A.humFreq(f), n, 1.2); hums[1]?.frequency.setTargetAtTime(A.humFreq(f * 1.5), n, 1.2); };
  /* a sound switches at once; one not yet rendered renders now, and notes fall back to the default until it's ready */
  S.setSound = (t, k) => { const i = tix(t); if (!SND[i]) return Promise.resolve(); k = clamp(k | 0, 0, 2); const was = sound[i]; sound[i] = k;
    if (!ac) return Promise.resolve();
    if (was !== k) { if (i === 4) legato(ac.currentTime, .08); knobs(i); }
    return need(i, k); };
  S.sound = t => sound[tix(t)];
  S.ready = (t, k = sound[tix(t)]) => isReady(SND[tix(t)][k]);
  /* stop: held chords and live notes let go quickly; notes scheduled ahead never start; ringing samples fade more softly */
  S.stop = () => { if (!ac) return; const n = now();
    for (const v of held.splice(0).concat(lives.splice(0))) { if (v.t > n) { for (const x of v.os) try { x.stop(n); } catch (e) {} } else if (v.end > n) release(v, n, .05); }
    for (const v of vs.splice(0)) { if (v.t > n) { try { v.s.stop(n); } catch (e) {} } else if (v.end > n) { hold(v.g.gain, n); v.g.gain.setTargetAtTime(0, n, .25); try { v.s.stop(n + 1.8); } catch (e) {} } }
    for (const c of clicks.splice(0)) if (c.t > n) try { c.o.stop(n); } catch (e) {}
    mono = null; };
  // smoothed RMS of everything heard, ~.3-.7 in normal play; quick to rise, slow to fall
  S.level = () => { if (!an) return 0; an.getFloatTimeDomainData(abuf); let s = 0; for (const x of abuf) s += x * x;
    const v = Math.min(1, Math.sqrt(Math.sqrt(s / abuf.length) * 10)); lv += (v - lv) * (v > lv ? .3 : .06); return lv; };
  return S;
}
window.Loom.sound = make();
window.Loom.sound.make = make;
})();
