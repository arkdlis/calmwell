/* Arcane music: the band on Loom's sound engine (../loom/sound.js), as Arc's prototype played it.
   A scheduler in sixteenths, a little ahead of the clock. The game decides each bar when it locks: commit(n) is called
   half a beat before bar n (when the bass starts walking into it) and returns {card, h, tension, end, arc, voices, fin}.
     card     the chord that plays (an empty slot is already resolved to the chord it holds)
     ghost    an empty slot: the chord before it held, with the bed only (h 0)
     s        its slot (0..3), or -1: a bar of the vamp, v its number (1..4); the lead rests there
     h        the band: 0 the bed (pad, bass, soft hand drum), 1 + felt keys, arp, reed lead, 2 fuller drums and arp, lead lifted
     tension  the candles lit: each thickens the arp and brightens the pad
     end      'build' | 'fill' | 'drop' | null: the bar's second half leads into the next phrase
     arc      a tier (0..3) when an Arc lands on this bar's downbeat; dark: it lands on the Moon
     q        a question (the Lovers on the gold slot): the band holds its breath (end 'drop')
     voices   the voices the score has woken so far: 'crackle' | 'shimmer' | 'hum' | 'bell' | 'wood' | 'glass'
     fin      the song's last bar: the music lands on its own and stops
     enh      the laid card's enhancement: 'sev' (its seventh), 'sus' (a sus4 resolving halfway), 'gild' (a bell on the downbeat)
   start({bpm, commit, countIn}): countIn plays a bar of four rim clicks before bar 0. stop() forgets the bars.
   Own voices (pad, Arc bells, granted wishes, lanterns, the rain of light) run through Loom's tracks, so mute, volumes and the room apply. */
globalThis.Arcane = globalThis.Arcane || {};
Arcane.music = (() => {
const S = Loom.sound, TH = Loom.theory, A = Calmwell.audio, R = Arcane.rules;
const MAJ = [0, 2, 4, 5, 7, 9, 11];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const mf = m => 440 * Math.pow(2, (m - 69) / 12);
const pcOf = m => ((m - 7) % 12 + 12) % 12;
const PAD = [[1, 1], [2, .45], [3, .25], [4, .15], [5, .09], [6, .05]];
const CHIME = [[1, 1], [2.76, .28], [5.4, .09]];

/* close voicing nearest the previous chord, pulled to the middle */
function voice(t, prev) {
  let best = null, bc = 1e9;
  for (let b = 55; b <= 72; b++) {
    if (!t.includes(pcOf(b))) continue;
    const v = t.map(p => b + ((p - pcOf(b)) % 12 + 12) % 12).sort((x, y) => x - y); if (v[v.length - 1] > 74) continue;
    const mean = v.reduce((a, x) => a + x, 0) / v.length; let c = .35 * Math.abs(mean - 63);
    if (prev && prev.length) c += v.reduce((a, x) => a + Math.min(...prev.map(p => Math.abs(p - x))), 0) + prev.reduce((a, p) => a + Math.min(...v.map(x => Math.abs(p - x))), 0);
    if (c < bc) { bc = c; best = v; }
  }
  return best;
}
const lad = t => { const r = t[0], iv = [...new Set(t.map(p => { const i = (p - r + 12) % 12; return i && i < 3 ? i + 12 : i; }))], o = [];
  for (let k = 0; k < 3; k++) iv.forEach(i => o.push(i + 12 * k)); return o.sort((a, b) => a - b).slice(0, 8); };
const arpM = (t, n) => { let m = 67 + t[0] + lad(t)[clamp(n | 0, 0, 7)]; while (m > 91) m -= 12; return m; };
const rootM = t => 36 + (t[0] + 7) % 12;                       // bass roots in C2..B2
const near = (m, pcs) => { for (const k of [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5, -6, 6]) if (pcs.includes(pcOf(m + k))) return m + k; return m; };
// the scale under a chord: G major, with a borrowed chord's note (E♭ in Cm, F in F) in place of the one a semitone above
const scaleFor = t => MAJ.map(p => t.find(c => !MAJ.includes(c) && (c + 1) % 12 === p) ?? p);
const stepIn = (m, d, scale = MAJ) => { let x = m; const dir = Math.sign(d); for (let k = 0; k < Math.abs(d); k++) { do x += dir; while (!scale.includes(pcOf(x))); } return x; };
const RH = [[0, 4, 6, 10], [0, 6, 8, 12], [2, 4, 8, 12], [0, 2, 4, 8, 11], [0, 8, 10, 12], [0, 3, 6, 12], [0, 4, 8, 10, 12]];

let bpm = 66, BAR = 60 / bpm * 4, SX = BAR / 16, T0 = 0, nextX = 0, playing = false, bars = [], commit = null, prevV = null, tpl = null, pats = {}, noise = null;
let pad = null, held = [], ready = null, run = 0;

function newTpl() {
  const seed = 1 + (Math.random() * 99999 | 0), r = TH.rng(seed);
  return { seed, rh: RH[r() * RH.length | 0], D: [...Array(8)].map(() => [-2, -1, -1, 1, 1, 2, -1, 1][r() * 8 | 0]), start: [67, 71, 74, 72][r() * 4 | 0], lift: 2 + (r() * 2 | 0) };
}
const pat = (kind, d) => { d = Math.round(d * 10) / 10; const k = kind + d; return pats[k] || (pats[k] = TH.grow(kind, tpl.seed + (kind == 'arp' ? 7 : 0), { metre: 4, density: d })); };

/* the reed lead, one bar: the motif, an answer that stops on a long chord tone, the motif lifted, a closing answer that lands */
function leadBar(h, ph, t, home) {
  if (h < 1) return [];
  const ans = ph % 2 == 1, sc = scaleFor(t); let rh = tpl.rh;
  if (ans) rh = rh.filter(s => s < 8);
  if (h == 1) rh = rh.filter((s, i) => i % 2 == 0 || (ans && i == rh.length - 1));
  let m = near(stepIn(tpl.start, ph == 2 || h == 2 ? tpl.lift : 0, sc), t); const N = [];
  rh.forEach((s, i) => { if (i) m = stepIn(m, tpl.D[(i - 1) % 8], sc); m = clamp(m, 62, 84); N.push([s, s % 8 == 0 ? near(m, t) : m, 0, h == 2 && i == 0]); });
  if (ans) { let e = near(stepIn(m, ph == 3 ? -1 : 1, sc), t); if (ph == 3 && home) e = near(e, [t[0]]); N.push([8, clamp(e, 62, 84), 0, 0]); }
  for (let i = 0; i < N.length; i++) N[i][2] = i < N.length - 1 ? Math.min(6, N[i + 1][0] - N[i][0]) : (ans ? 8 : Math.min(6, 16 - N[i][0]));
  return N;
}

function init() {
  return ready || (ready = S.init().then(async () => {
    S.setRoom(.5); S.setKnob('chords', .5); S.setKnob('lead', .55); S.setKnob('arp', .4); S.setKnob('bass', .55); S.setKnob('drums', .6);
    S.setLevel('lead', .64); S.setLevel('arp', .66); S.setLevel('drums', .62); S.setLevel('chords', .7);
    await S.setSound('chords', 1);                               // felt keys; the pad is our own, below
    const ac = S.ac, sr = ac.sampleRate; noise = ac.createBuffer(1, sr * 2, sr); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // the pad: its own lowpass (tension brightens it), into the chords track's two panners
    const lp = ac.createBiquadFilter(), g = ac.createGain(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = .4; g.gain.value = 1;
    g.connect(lp); lp.connect(S._T[2].p[0]); lp.connect(S._T[2].p[1]);
    pad = { lp, g };
  }));
}
const ac = () => S.ac;
const heard = () => S.ac ? S.ac.currentTime - (S.ac.outputLatency || 0) : 0;

function start(o) {
  S.stop(); run++; releasePad(ac().currentTime);
  bpm = o.bpm; BAR = 60 / bpm * 4; SX = BAR / 16; S.setTempo(bpm);
  commit = o.commit; bars = []; prevV = null; tpl = newTpl(); pats = {};
  T0 = ac().currentTime + .4 + (o.countIn ? BAR : 0); nextX = 0; playing = true;
  if (o.countIn) for (let k = 0; k < 4; k++) S.play('drums', 6, T0 - BAR + k * BAR / 4, { accent: k === 0 });   // a count of four on the rim
  bars[0] = { ...commit(0), t: T0 };
  S.setRoot(rootM(R.CARDS[bars[0].card].tones));
}
function stop() { playing = false; run++; bars = []; S.stop(); releasePad(ac()?.currentTime || 0); }

function tick() {
  if (!playing || !S.ac) return;
  const hz = S.ac.currentTime + .15;
  while (playing && T0 + nextX * SX < hz) {
    const x = nextX++, n = x >> 4, s = x & 15, w = T0 + x * SX;
    if (s == 14 && !bars[n].fin) { bars[n + 1] = { ...commit(n + 1), t: T0 + (n + 1) * BAR }; }
    playStep(n, s, w);
    if (bars[n].fin && s == 15) playing = false;
  }
}

/* ---------- own voices ---------- */
function env(dest, when, att, dur, rel, pk) {
  const g = ac().createGain(); g.gain.value = 0; g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(pk, when + att);
  g.gain.setTargetAtTime(0, when + dur, rel); g.connect(dest); return g;
}
function tone(dest, m, when, { att = .005, dur = .2, rel = .3, pk = .03, harm = CHIME } = {}) {
  const g = env(dest, when, att, dur, rel, pk); A.partials(ac(), mf(m), harm, g, when, when + dur + rel * 7, 4); return g;
}
function releasePad(t) { for (const v of held.splice(0)) { v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, .5); for (const o of v.os) try { o.stop(t + 4); } catch (e) {} } }
function padChord(v, when, dur, accent) {
  const end = when + dur;
  for (const h of held.splice(0)) { if (h.end > when) { h.g.gain.setTargetAtTime(0, when, .45); for (const o of h.os) try { o.stop(when + 4); } catch (e) {} } }
  v.forEach((m, j) => {
    const pk = .0115 * (accent ? 1.25 : 1) * Math.pow(2, -(m - 62) / 30);
    const g = env(pad.g, when, .55, dur, .5, pk), os = [];
    for (const sd of [-1, 1]) { const o = A.partials(ac(), mf(m), PAD, g, when, end + 4, 0)[0]; o.detune.value = sd * 6 + (Math.random() - .5) * 3; os.push(o); }
    held.push({ g, os, end });
  });
}
function riser(when, dur) {
  const c = ac(), src = c.createBufferSource(); src.buffer = noise; src.loop = true;
  const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.4; bp.frequency.setValueAtTime(400, when); bp.frequency.exponentialRampToValueAtTime(4200, when + dur);
  const g = c.createGain(); g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(.02, when + dur * .96); g.gain.linearRampToValueAtTime(0, when + dur + .04);
  src.connect(bp).connect(g).connect(S._master.effects); src.start(when, Math.random()); src.stop(when + dur + .1);
}
function crackle(when) {
  const c = ac(), src = c.createBufferSource(); src.buffer = noise;
  const hp = c.createBiquadFilter(); hp.type = 'bandpass'; hp.frequency.value = 1800 + Math.random() * 2400; hp.Q.value = 2;
  const g = c.createGain(), l = .006 + Math.random() * .01; g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(l, when + .002); g.gain.exponentialRampToValueAtTime(.0001, when + .03);
  src.connect(hp).connect(g).connect(S._T[0].p[1 + (Math.random() * 2 | 0)]); src.start(when, Math.random() * 1.5, .05);
}
const bellsOut = () => S._T[3].p[0];
/* the Arc: a swell into the landing (from the lock) and bells up the home's chord, more of them the brighter it is;
   a Moon Arc rings lower, up E minor */
function arcSound(when, tier, dark) {
  riser(when - SX * 2, SX * 2);
  const ms = dark ? [76, 79, 83, 88, 91] : [79, 83, 86, 91, 95];
  for (let k = 0; k <= Math.min(4, tier + 1); k++) tone(bellsOut(), ms[k], when + k * .11, { dur: .3, rel: .7, pk: .03 * (1 - k * .08) });
}
/* a wish is granted: a soft rising arpeggio of the chord that plays, an octave above the band */
function wakeSound(when, card) {
  const t = R.CARDS[card].tones;
  [0, 1, 2, 3].forEach(k => tone(bellsOut(), arpM(t, k + 2), when + k * .16, { dur: .4, rel: .9, pk: .022, harm: [[1, 1], [2, .2], [3, .05]] }));
}
/* the rain of light (glass falling, kind "stars"), lanterns (low notes drifting up) */
function miracleSound(when, kind, card) {
  const t = R.CARDS[card].tones;
  if (kind === 'stars') [7, 6, 5, 4, 3].forEach((n, k) => tone(bellsOut(), arpM(t, n), when + k * .19 + Math.random() * .05, { dur: .12, rel: .5, pk: .016, harm: [[1, 1], [2.01, .2], [3.13, .07]] }));
  else [0, 1, 2, 3].forEach(k => tone(S._T[2].p[k % 2], arpM(t, k) - 12, when + k * .42, { att: .15, dur: .5, rel: .8, pk: .016, harm: [[1, 1], [2, .3], [3, .1]] }));
}
/* the voices that join the bed as the score climbs toward the target */
function voices(list, n, s, w, t) {
  for (const v of list) {
    if (v === 'crackle' && Math.random() < .22) crackle(w + Math.random() * SX);
    else if (v === 'shimmer' && (s == 3 || s == 11 || (s == 14 && n % 2))) tone(bellsOut(), arpM(t, 5 + (Math.random() * 3 | 0)), w, { dur: .08, rel: .35, pk: .011, harm: [[1, 1], [2.01, .2], [3.13, .07]] });
    else if (v === 'hum' && s == 0) { const r = rootM(t) + 24; [r, r + 7].forEach((m, k) => tone(S._T[2].p[k], m, w, { att: .8, dur: BAR * .8, rel: .6, pk: .007, harm: [[1, 1], [2, .12], [3, .25]] })); }
    else if (v === 'bell' && s == 0 && n % 4 == 0) tone(bellsOut(), rootM(t) + 36, w, { dur: .2, rel: 1.4, pk: .016 });
    else if (v === 'wood' && (s == 6 || s == 14)) S.play('drums', 6, w);
    else if (v === 'glass' && s == 10 && n % 2 == 0) tone(bellsOut(), arpM(t, 4), w, { dur: .1, rel: .8, pk: .012, harm: [[1, 1], [2.01, .2], [3.13, .07]] });
  }
}

/* ---------- one sixteenth ---------- */
const tonesOf = (B, s) => { const c = R.CARDS[B.card]; return B.enh === 'sev' ? c.sev : B.enh === 'sus' && s < 8 ? c.sus : c.tones; };
function playStep(n, s, w) {
  const B = bars[n], h = B.h, t = tonesOf(B, s), nx = bars[n + 1], ph = B.s >= 0 ? (B.s + 1) & 3 : B.v ? B.v & 3 : n & 3;   // the gold bar is the strongest
  if (s == 0) {
    if (B.enh === 'gild') tone(bellsOut(), rootM(t) + 48, w, { dur: .25, rel: 1.6, pk: .02 });
    S.setRoot(rootM(t));
    pad.lp.frequency.setTargetAtTime((B.dark ? 520 : 750) + 420 * Math.min(B.tension, 4), w, .3);
    if (B.arc != null) arcSound(w, B.arc, B.dark);
    if (B.fin) { finale(w, t); return; }
    const v = voice(t, prevV); prevV = v;
    padChord(v, w, BAR * .98, ph == 0);
    if (h > 0) S.play('chords', v, w, { dur: (h == 2 ? 8 : 16) * SX + .05, accent: ph == 0 });
  }
  if (B.fin) return;
  if (s == 8 && B.enh === 'sus') { const v = voice(t, prevV); prevV = v; padChord(v, w, BAR * .49); if (h == 1) S.play('chords', v, w, { dur: 8 * SX }); }   // the held breath resolves
  if (s == 8 && h == 2) S.play('chords', prevV, w, { dur: 8 * SX });
  voices(B.voices || [], n, s, w, t);
  const drop = B.end == 'drop' && s >= 12;
  if (drop) return;
  // bass: root; at the last half-beat it walks into the next chord
  const r = rootM(t);
  if (h == 0) { if (s == 0) S.play('bass', r, w, { dur: BAR * .85 }); }
  else if (h == 1) { if (s == 0) S.play('bass', r, w, { dur: 7 * SX }); if (s == 8) S.play('bass', r + 7, w, { dur: 5 * SX }); }
  else { if (s == 0) S.play('bass', r, w, { dur: 5 * SX, accent: true }); if (s == 6) S.play('bass', r, w, { dur: 2 * SX }); if (s == 8) S.play('bass', r + 7, w, { dur: 3 * SX }); if (s == 11) S.play('bass', r + 12, w, { dur: 2 * SX }); }
  if (s == 14 && nx && nx.card !== B.card) {
    const tg = rootM(R.CARDS[nx.card].tones); let a = tg - 2; if (!MAJ.includes(pcOf(a))) a = tg - 1;
    S.play('bass', a, w, { dur: 2 * SX, accent: true });
  }
  // drums: the bed's soft groove, fuller with the band; the gold bar's second half leads into the next phrase
  if (B.end == 'build' && s >= 8) { S.play('drums', s % 2 ? 4 : 3, w, { accent: s >= 13 }); if (s % 2 == 0) S.play('drums', 5, w); if (s == 8) riser(w, 8 * SX); }
  else if (B.end == 'fill' && s >= 13) S.play('drums', [4, 4, 3][s - 13], w, { accent: s == 15 });
  else { const P = pat('drums', [.22, .45, .75][h]), L = P.bars * 16, k = (n * 16 + s) % L; for (const x of P.notes) if (x[0] == k) S.play('drums', x[1], w, { accent: !!x[2] }); }
  // arp: from the Good band; tension adds to it, and brings a little of it into the bed
  const ad = h == 0 ? (B.tension ? .1 + .08 * B.tension : 0) : Math.min(.9, [0, .42, .72][h] + .06 * B.tension);
  if (ad > 0) { const P = pat('arp', ad), L = P.bars * 16, k = (n * 16 + s) % L; for (const x of P.notes) if (x[0] == k) S.play('arp', arpM(t, x[1]), w, { accent: !!x[2] }); }
  // lead
  if (s == 0 && !B.v) B.lead = leadBar(h, ph, R.CARDS[B.card].tones, R.HOMES.includes(B.card) && ph == 3);
  for (const x of B.lead || []) if (x[0] == s) S.play('lead', x[1], w, { dur: x[2] * SX, accent: x[3] });
}
function finale(w, t) {
  const v = voice(t, prevV);
  padChord(v, w, BAR * 2.2, true);
  S.play('chords', v, w, { dur: BAR * 1.8, accent: true });
  S.play('bass', rootM(t), w, { dur: BAR * 1.6, accent: true });
  S.play('drums', 0, w, { accent: true });
  [0, 1, 2, 3, 4].forEach(k => S.play('arp', arpM(t, k), w + k * .13, {}));
  S.play('lead', 79, w + .02, { dur: BAR * 1.2 });
}
/* the count as an Arc is scored: kind 'pt' a card's points arriving (k its slot), 'm' a step of power (k the step), 'x' a multiplier
   below 1 or above (repetition, Midnight), 'total' the sum. Rising up G major's pentatonic, so it sits over any chord */
const PENT = [0, 2, 4, 7, 9];
function countSound(k, kind) {
  if (!S.ac) return; const w = S.ac.currentTime + .01, H = [[1, 1], [2, .22], [3, .06]];
  if (kind === 'total') return [79, 83, 86, 91].forEach((m, i) => tone(bellsOut(), m, w + i * .035, { dur: .12, rel: .8, pk: .02 * (1 - i * .12), harm: H }));
  if (kind === 'x') return tone(bellsOut(), k < 1 ? 62 : 86, w, { dur: .1, rel: .4, pk: .016, harm: H });
  const m = (kind === 'pt' ? 67 : 74) + 12 * Math.floor(k / 5) + PENT[k % 5];
  tone(bellsOut(), Math.min(m, 98), w, { dur: .05, rel: .25, pk: kind === 'pt' ? .012 : .016, harm: H });
}
/* a short note for a tap (placing a card): quiet, in the key */
function tick1(card, ok = true) {
  if (!S.ac) return; const t = R.CARDS[card].tones;
  tone(bellsOut(), ok ? arpM(t, 3) : arpM(t, 0), S.ac.currentTime + .01, { dur: .05, rel: .2, pk: ok ? .014 : .008, harm: [[1, 1], [2, .15]] });
}

return {
  init, start, stop, tick, heard, tick1, count: countSound,
  wake: (card, at) => S.ac && wakeSound(Math.max(at, S.ac.currentTime + .02), card),
  miracle: (kind, card, at) => S.ac && miracleSound(Math.max(at, S.ac.currentTime + .02), kind, card),
  get BAR() { return BAR; }, get SX() { return SX; }, get T0() { return T0; }, get playing() { return playing; },
  bars: () => bars, ac
};
})();
