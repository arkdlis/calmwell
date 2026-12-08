/* Loom sound: five tracks, each one panner (two or three for width) + one filter + a level, into a dry bus and post-fader
   sends to one shared reverb and one tempo-synced echo, all into master.effects. Drums, arp and lead are pre-rendered
   (one buffer source + gain a note, re-pitched by playbackRate); bass and chords run live through Calmwell.audio.partials.
   Levels follow the house notes: a frequent note peaks ~.035-.05, the low drum ~.07, a pad voice ~.01, so five tracks
   sum to ~.15-.2 and only touch the master compressor's soft knee. Every main knob moves several hidden params between
   two ends that both sound good. Extras: init({ac, compressor}) takes another context (tests render offline); make() builds a
   second, independent engine; play() takes a track index or name. */
window.Loom = window.Loom || {};
(() => {
const A = Calmwell.audio, TR = ['drums', 'bass', 'chords', 'arp', 'lead'];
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
  return {
    drum(o) { const f = o.f, dec = o.dec * LONG;
      osc(out, f * o.bend, f, .045, 1, .002, dec); osc(out, f * 1.59 * o.bend, f * 1.59, .03, o.m2 ?? .28, .002, dec * .45);
      osc(out, f * 2.14, f * 2.14, 0, o.m3 ?? .12, .002, dec * .28);
      noise(out, o.nz, o.nf, o.nq ?? 1.1, o.nd ?? .02, o.nt || 'bandpass'); if (o.crack) noise(out, o.crack, 5200, .8, .03, 'highpass'); },
    doum(l, f = 98) { const g = x.createGain(); g.gain.value = l; g.connect(out);
      osc(g, f * 1.55, f, .06, 1, .004, .5); osc(g, f * 3.1, f * 2, .06, .18, .004, .3); noise(g, .35, 300, .8, .03, 'lowpass'); },
    bell() { osc(out, 1174.66, 1174.66, 0, 1, .002, .11); osc(out, 1761, 1761, 0, .35, .002, .06); noise(out, .3, 5000, 1.5, .008); },
    tek() { noise(out, 1, 3200, 1.8, .035); osc(out, 1180, 880, .03, .35, .002, .05); },
    shaker() { noise(out, 1, 6200, .7, .055, 'bandpass', .012); },
    /* tongue drum and chime, from Ripples (Ripples bakes them the same way) */
    tongue(f) { sines(out, f, [[1, 1, 1.9], [2, .13, .55], [3, .045, .28], [4.18, .02, .12]], .006, 1.012); noise(out, .25, 2600, 1.1, .014); },
    chime(f) { for (const [h, a, dec] of [[1, 1, 2.1 * 1.4], [2.76, .28, .9 * 1.4], [5.4, .09, .45 * 1.3], [8.93, .03, .24]]) osc(out, f * h, f * h, 0, a, .003, dec); },
    /* breath for the lead's Air: noise in a band around the note and its octave, a soft swell */
    air(f) { for (const [m, q, l] of [[1, 5, 1], [2, 7, .45]]) { const s = x.createBufferSource(); s.buffer = nb;
      const bp = x.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * m; bp.Q.value = q; const g = x.createGain();
      g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(l, .05); g.gain.exponentialRampToValueAtTime(.0001, .9);
      s.connect(bp).connect(g).connect(out); s.start(0, Math.random()); } }
  };
}
/* the 8 pads: renderer, peak level, nominal decay (for Body's cut), panner (0 centre, 1 left, 2 right), length */
const PADS = [
  [r => { r.drum(KIT.B); r.doum(.45); }, .075, .55, 0, 1],   // Low: the Duets bass drum with the doum under it
  [r => r.drum(KIT.T), .05, .42, 1, .8],                     // Tone
  [r => r.drum(KIT.S), .062, .14, 0, .45],                   // Slap (the snare role)
  [r => r.drum(KIT.L), .048, .75, 1, 1.25],                  // Low tom
  [r => r.drum(KIT.H), .042, .65, 2, 1.1],                   // High tom
  [r => r.shaker(), .022, .07, 2, .18],                      // Shaker (the hat role)
  [r => r.tek(), .03, .05, 1, .15],                          // Rim
  [r => r.bell(), .026, .12, 2, .25]                         // Bell
];
/* bass and pad timbres: a soft 2nd and 3rd so G1 still speaks on a phone speaker; the pad is a softened saw */
const BASS = [[1, 1], [2, .3], [3, .08]], BASS_LO = [[1, 1], [2, .42], [3, .14]], BASS_ACC = [[1, 1], [2, .42], [3, .16], [4, .05]];
const PAD = [[1, 1], [2, .45], [3, .25], [4, .15], [5, .09], [6, .05]], PAD_ACC = [[1, 1], [2, .5], [3, .32], [4, .22], [5, .14], [6, .09], [7, .05]];
/* per track: pans of its panners, and the knob's two ends for filter cutoff, reverb send, echo send */
const TK = [
  { pan: [0, -.22, .22], lp: [9000, 3400], rv: [.06, .42], ec: [0, 0] },        // Body: tight, bright, dry -> round, dark, roomy
  { pan: [0], lp: [340, 1400], rv: [.02, .08], ec: [0, 0] },                   // Warmth: dark, short -> open, long
  { pan: [-.12, .12], lp: [650, 2300], rv: [.3, .85], ec: [0, .12] },          // Bloom: close, slow -> wide, bright, more room
  { pan: [.32], lp: [5200, 9000], rv: [.22, .45], ec: [.06, .45] },            // Shimmer: plain -> octave ghost, echo
  { pan: [-.3], lp: [6500, 9000], rv: [.35, .7], ec: [.1, .3] }                // Air: pure -> breathy, longer tail
];

function make() {
  let ac, master, an, abuf, lv = 0, hums = [], ready = null, beat = 60 / 84, metre = 4, room = .35;
  const T = [], knob = [.5, .5, .5, .5, .5], lev = [.8, .8, .8, .8, .8], sound = [0, 0, 0, 0, 0], vs = [], held = [], buf = {};
  const S = { ac: null, TRACKS: TR };
  const now = () => ac.currentTime;
  const hold = (p, t) => { if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(t); else { p.cancelScheduledValues(t); } };
  function knobs(i, tc = .06) {
    const k = knob[i], c = TK[i], t = T[i], n = ac.currentTime;
    t.f.frequency.setTargetAtTime(mix(c.lp[0], c.lp[1], k), n, tc);
    t.rv.gain.setTargetAtTime(mix(c.rv[0], c.rv[1], k), n, tc); t.ec.gain.setTargetAtTime(mix(c.ec[0], c.ec[1], k), n, tc);
    if (i === 2) { const w = mix(.12, .55, k); t.p[0].pan.setTargetAtTime(-w, n, .2); t.p[1].pan.setTargetAtTime(w, n, .2); }
  }
  /* pre-render: one OfflineAudioContext a sample, all at once */
  async function render() {
    const sr = ac.sampleRate, nb = new AudioBuffer({ length: sr * 2, sampleRate: sr }), nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const mk = async (dur, fn) => { const o = new OfflineAudioContext(1, Math.ceil(sr * dur), sr); fn(R(o, nb)); const b = await o.startRendering();
      const d = b.getChannelData(0); let p = 0; for (let i = 0; i < d.length; i++) p = Math.max(p, Math.abs(d[i]));
      if (p > 0) for (let i = 0; i < d.length; i++) d[i] /= p;       // peak 1, so levels below are peaks
      return b; };
    const set = (lo, hi, step) => { const a = []; for (let m = lo; m <= hi; m += step) a.push(m); return a; };
    const jobs = [];
    // two takes of each pad (the noise differs), alternated so repeats don't sound machine-made
    buf.pads = PADS.map(() => []);
    PADS.forEach((p, i) => { for (let v = 0; v < 2; v++) jobs.push(mk(p[4], p[0]).then(b => buf.pads[i][v] = b)); });
    // pitched sets: a sample every 4 semitones covers +-2 by playbackRate; the arp's ghost reaches an octave above G6
    for (const [name, ms, dur] of [['tongue', set(65, 105, 4), 2], ['chime', set(60, 88, 4), 3], ['air', set(60, 88, 4), .95]]) {
      buf[name] = ms.map(m => ({ m, b: null }));
      buf[name].forEach(s => jobs.push(mk(dur, r => r[name](mf(s.m))).then(b => s.b = b)));
    }
    await Promise.all(jobs);
  }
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
  const P = [
    // drums: Body cuts the rendered (long) ring with an envelope: a fast extra decay at tight, none at round; round also a hair lower
    (v, when, o, k) => { const p = PADS[v | 0]; if (!p) return; const take = buf.pads[v | 0][(Math.random() * 2) | 0];
      const c = 11 * Math.pow(1 - k, 2.4) / p[2];
      bv(0, take, mix(1.03, .97, k), p[1] * (o.accent ? 1.3 : 1), when, c > .05 ? [.015, 1 / c] : null, o.accent, p[3]); },
    // bass: live, one PeriodicWave oscillator a note; Warmth sets how long it lasts and how much it sustains
    (m, when, o, k) => {
      const f = mf(m), len = Math.min(o.dur ?? beat * 2, beat * mix(.5, 2, k)), end = when + Math.max(.08, len);
      const pk = .04 * (o.accent ? 1.3 : 1) * (m < 40 ? 1.15 : 1), rel = mix(.05, .14, k), g = ac.createGain();
      g.gain.value = 0; g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(pk, when + .012);
      g.gain.setTargetAtTime(pk * mix(.3, .8, k), when + .012, mix(.15, 1.2, k)); g.gain.setTargetAtTime(0, end, rel);
      g.connect(T[1].p[0]); A.partials(ac, f, o.accent ? BASS_ACC : m < 43 ? BASS_LO : BASS, g, when, end + rel * 7, 4);
    },
    // chords: live pad, up to 4 voices; each a pair of detuned softened saws; the previous chord releases as this one swells
    (ms, when, o, k) => {
      ms = [].concat(ms).slice(0, 4);
      const att = mix(.7, .25, k), rel = mix(.35, .6, k), d = mix(4, 9, k), end = when + Math.max(.3, o.dur ?? beat * 4);
      for (const v of held.splice(0)) if (v.end > when) { const t = Math.max(when, v.t + .02); hold(v.g.gain, t); v.g.gain.setTargetAtTime(0, t, rel);
        for (const x of v.os) try { x.stop(t + rel * 7); } catch (e) {} }
      ms.forEach((m, j) => {
        const g = ac.createGain(), pk = .0105 * (o.accent ? 1.25 : 1) * tilt(m, 62);
        g.gain.value = 0; g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(pk, when + att); g.gain.setTargetAtTime(0, end, rel);
        g.connect(T[2].p[j % 2]);
        const os = [];
        for (const s of [-1, 1]) { const x = A.partials(ac, mf(m), o.accent ? PAD_ACC : PAD, g, when, end + rel * 7, 0)[0]; x.detune.value = s * d + (Math.random() - .5) * 3; os.push(x); }
        held.push({ g, os, t: when, end });
      });
    },
    // arp: tongue drum; Shimmer adds an octave-up ghost and lets it ring (plain is cut shorter, for clarity)
    (m, when, o, k) => { const [b, r] = pitched('tongue', m), l = .036 * (o.accent ? 1.3 : 1) * tilt(m, 79), cut = k < .9 ? [.06, mix(.28, 1.2, k / .9)] : null;
      bv(3, b, r, l, when, cut, o.accent);
      if (k > .1) { const [b2, r2] = pitched('tongue', m + 12); bv(3, b2, r2, l * .5 * (k - .1) / .9 * tilt(m + 12, m), when + .004, cut); } },
    // lead: chime (rendered with a long tail); Air keeps more of the tail and adds a breath in a band round the note
    (m, when, o, k) => { const [b, r] = pitched('chime', m), l = .045 * (o.accent ? 1.3 : 1) * tilt(m, 74);
      bv(4, b, r, l, when, k < .9 ? [.08, mix(.45, 1.6, k / .9)] : null, o.accent);
      if (k > .08) { const [a, ra] = pitched('air', m); bv(4, a, ra, l * .32 * (k - .08) / .92, when); } }
  ];
  S.init = (opt = {}) => ready || (ready = (async () => {
    ac = S.ac = opt.ac || A.context();
    master = A.master(ac, { gain: .9, fade: 1.5, compressor: opt.compressor ?? true });
    const verb = A.reverb(ac, 3, 2.6), vr = ac.createGain(), dry = ac.createGain();
    dry.gain.value = .8; dry.connect(master.effects); verb.connect(vr).connect(master.effects);
    // echo: filtered feedback so repeats darken and thin out; a little of it goes into the reverb
    const dl = ac.createDelay(2), lp = ac.createBiquadFilter(), hp = ac.createBiquadFilter(), fb = ac.createGain(), er = ac.createGain(), ev = ac.createGain();
    lp.type = 'lowpass'; lp.frequency.value = 2800; hp.type = 'highpass'; hp.frequency.value = 280; fb.gain.value = .3; ev.gain.value = .25;
    dl.connect(lp).connect(hp); hp.connect(fb).connect(dl); hp.connect(er).connect(master.effects); er.connect(ev).connect(verb);
    S._room = { vr, er }; S._dl = dl;
    TK.forEach((c, i) => {
      const f = ac.createBiquadFilter(), l = ac.createGain(), rv = ac.createGain(), ec = ac.createGain();
      f.type = 'lowpass'; f.Q.value = .5; const p = c.pan.map(v => { const x = ac.createStereoPanner(); x.pan.value = v; x.connect(f); return x; });
      f.connect(l); l.connect(dry); l.connect(rv).connect(verb); l.connect(ec).connect(dl);
      T[i] = { p, f, l, rv, ec }; S.setLevel(i, lev[i]); knobs(i, .001);
    });
    an = ac.createAnalyser(); an.fftSize = 1024; abuf = new Float32Array(an.fftSize); master.connect(an);
    hums = A.ambience(ac, master.ambient, { humLevel: .6 });
    S.setRoom(room); S.setTempo(60 / beat, metre);
    await render();
  })());
  S.play = (track, v, when, o = {}) => {
    const i = tix(track); if (!ac || !P[i] || v == null) return;
    P[i](v, Math.max(when ?? 0, ac.currentTime + .002), o, knob[i]);
  };
  S.setKnob = (t, v) => { const i = tix(t); knob[i] = clamp(+v || 0, 0, 1); if (ac) knobs(i); };
  // level 0..1 on a square curve; .8 is the pre-mixed default (unity)
  S.setLevel = (t, v) => { const i = tix(t); lev[i] = v; if (T[i]) T[i].l.gain.setTargetAtTime(Math.pow(clamp(v, 0, 1) / .8, 2), ac.currentTime, .05); };
  S.setRoom = v => { room = v; if (!ac) return; const r = .3 + 1.4 * clamp(v, 0, 1), n = ac.currentTime;
    S._room.vr.gain.setTargetAtTime(.55 * r, n, .1); S._room.er.gain.setTargetAtTime(.5 * r, n, .1); };
  // echo: a dotted eighth in 4/4, a quarter in 6/4 (the beat is a quarter in both)
  S.setTempo = (bpm, m = metre) => { beat = 60 / bpm; metre = m; if (ac) S._dl.delayTime.setTargetAtTime(Math.min(1.9, beat * (m === 6 ? 1 : .75)), ac.currentTime, .05); };
  S.setRoot = m => { if (!ac || !hums.length) return; const f = mf(m), n = ac.currentTime;
    hums[0].frequency.setTargetAtTime(A.humFreq(f), n, 1.2); hums[1]?.frequency.setTargetAtTime(A.humFreq(f * 1.5), n, 1.2); };
  S.setSound = (t, i) => { sound[tix(t)] = 0; };    // prototype 1: one sound a track
  S.sound = t => sound[tix(t)];
  // smoothed RMS of everything heard, ~.3-.7 in normal play; quick to rise, slow to fall
  S.level = () => { if (!an) return 0; an.getFloatTimeDomainData(abuf); let s = 0; for (const x of abuf) s += x * x;
    const v = Math.min(1, Math.sqrt(Math.sqrt(s / abuf.length) * 10)); lv += (v - lv) * (v > lv ? .3 : .06); return lv; };
  return S;
}
window.Loom.sound = make();
window.Loom.sound.make = make;
})();
