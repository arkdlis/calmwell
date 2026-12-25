/* The live input: an AudioContext, the microphone or a test signal, and the capture worklet that hands blocks
   of samples to listeners (an Analyser, the loopback test). Also the output for reference tones.

   const live = new LiveInput();
   await live.open({latencyHint})           creates the context (again, if the hint changed); call from a tap
   await live.useMic({deviceId, ec, ns, agc}) -> the track's applied settings (what the browser really did)
   live.useTest(params) / live.setTest(params)  the synthetic source instead (see TEST_DEFAULTS)
   live.onChunk(fn(samples, endFrame))      -> unsubscribe; endFrame is on the context's sample clock
   live.listenBelow(hz | null)              filters what is heard (the game's own sound stays above it, see game/sound.js)
   live.out                                 master bus (follows Calmwell's mute and volumes): .effects for tones
   live.info()                              sample rate, context latencies, track settings */

import { VOICES } from './synth.js';

export const TEST_DEFAULTS = { voice: 'hum', midi: 57, vibCents: 0, vibHz: 5.5, noise: 0, pulse: false, monitor: false };

/* a 48 dB/octave filter (Butterworth, four biquads; Web Audio takes their Q in dB) -> {input, output, set(hz)} */
export function steep(ac, type, hz) {
  const f = [.5098, .6013, .9, 2.5629].map(q => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = hz; b.Q.value = 20 * Math.log10(q); return b; });
  for (let i = 1; i < 4; i++) f[i - 1].connect(f[i]);
  return { input: f[0], output: f[3], set(v) { for (const b of f) b.frequency.value = v; } };
}

export class LiveInput {
  constructor() { this.subs = new Set(); this.ac = null; this.source = null; this.stream = null; this.test = null; }

  onChunk(fn) { this.subs.add(fn); return () => this.subs.delete(fn); }

  async open({ latencyHint = 'interactive' } = {}) {
    if (this.ac && this.hint === latencyHint) { if (this.ac.state !== 'running') await this.ac.resume(); return this.ac; }
    await this.close();
    const C = window.AudioContext || window.webkitAudioContext;
    const ac = this.ac = new C({ latencyHint }); this.hint = latencyHint;
    await ac.audioWorklet.addModule(new URL('./capture.worklet.js', import.meta.url));
    const node = this.node = new AudioWorkletNode(ac, 'hum-capture', {
      numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1], channelCount: 1, channelCountMode: 'explicit', channelInterpretation: 'speakers'
    });
    node.port.onmessage = e => { for (const fn of this.subs) fn(e.data.samples, e.data.end); };
    this.inlet = node;
    const sink = ac.createGain(); sink.gain.value = 0;   // keeps the node pulled by the graph; nothing is heard
    node.connect(sink).connect(ac.destination);
    this.out = Calmwell.audio.master(ac, { suspendHidden: false });
    if (ac.state !== 'running') await ac.resume();
    return ac;
  }

  /* listen only below `hz` (null: everything): sources connect through two steep low-passes in a row. Call before useMic or useTest */
  listenBelow(hz) {
    if (this.inlet !== this.node) this.inlet.disconnect();
    this.inlet = this.node; if (!hz) return;
    const a = steep(this.ac, 'lowpass', hz), b = steep(this.ac, 'lowpass', hz); a.output.connect(b.input); b.output.connect(this.node); this.inlet = a.input;
  }

  async close() {
    this.stopSource();
    if (this.ac) try { await this.ac.close(); } catch (e) {}
    this.ac = null;
  }

  stopSource() {
    if (this.source) try { this.source.disconnect(); } catch (e) {}
    this.source = null;
    if (this.stream) for (const t of this.stream.getTracks()) t.stop();
    this.stream = null; this.track = null;
    if (this.test) { clearInterval(this.test.timer); for (const n of this.test.nodes) try { n.stop?.(); n.disconnect(); } catch (e) {} }
    this.test = null;
  }

  async useMic({ deviceId = '', ec = false, ns = false, agc = false } = {}) {
    this.stopSource();
    const audio = { echoCancellation: ec, noiseSuppression: ns, autoGainControl: agc, channelCount: { ideal: 1 } };
    if (deviceId) audio.deviceId = { exact: deviceId };
    const stream = this.stream = await navigator.mediaDevices.getUserMedia({ audio });
    this.track = stream.getAudioTracks()[0];
    this.source = this.ac.createMediaStreamSource(stream);
    this.source.connect(this.inlet);
    return this.trackSettings();
  }

  trackSettings() {
    if (!this.track) return null;
    const s = this.track.getSettings ? this.track.getSettings() : {};
    return { ...s, label: this.track.label };
  }

  /* the synthetic voice: one wavetable oscillator with vibrato, breath noise and room noise, into the capture node
     (and to the speakers too when monitor is on) */
  useTest(params = {}) {
    this.stopSource();
    const ac = this.ac, p = { ...TEST_DEFAULTS, ...params };
    const osc = ac.createOscillator(), lfo = ac.createOscillator(), depth = ac.createGain();
    const noise = ac.createBufferSource(), nGain = ac.createGain(), sum = ac.createGain(), gate = ac.createGain(), mon = ac.createGain();
    const len = ac.sampleRate * 2, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    noise.buffer = buf; noise.loop = true;
    lfo.connect(depth).connect(osc.detune);
    osc.connect(sum); noise.connect(nGain).connect(sum);
    sum.connect(gate); gate.connect(this.inlet); gate.connect(mon).connect(this.out.effects);
    osc.start(); lfo.start(); noise.start();
    this.test = { osc, lfo, depth, nGain, gate, mon, nodes: [osc, lfo, noise, depth, nGain, sum, gate, mon], p: {}, timer: 0 };
    this.source = gate;
    this.setTest(p);
  }

  setTest(params) {
    const T = this.test;
    if (!T) return;
    const ac = this.ac, now = ac.currentTime, old = T.p, p = T.p = { ...TEST_DEFAULTS, ...old, ...params };
    if (p.voice !== old.voice) {
      const h = VOICES[p.voice] || VOICES.sine, norm = h.harm.reduce((a, b) => a + b, 0);
      const re = new Float32Array(h.harm.length + 1), im = new Float32Array(h.harm.length + 1);
      h.harm.forEach((a, i) => im[i + 1] = a / norm);
      T.osc.setPeriodicWave(ac.createPeriodicWave(re, im, { disableNormalization: true }));
    }
    T.osc.frequency.setTargetAtTime(440 * 2 ** ((p.midi - 69) / 12), now, .005);
    T.lfo.frequency.value = p.vibHz; T.depth.gain.value = p.vibCents;
    T.nGain.gain.value = p.noise + .25 * (VOICES[p.voice]?.breath || 0);
    T.mon.gain.value = p.monitor ? .15 : 0;
    if (p.pulse !== old.pulse) {
      clearInterval(T.timer);
      T.gate.gain.cancelScheduledValues(now); T.gate.gain.setValueAtTime(.3, now);
      if (p.pulse) {   // 0.75 s on, 0.75 s off, for onset timing
        let on = true;
        T.timer = setInterval(() => { on = !on; T.gate.gain.setTargetAtTime(on ? .3 : 0, ac.currentTime + .02, .003); }, 750);
      }
    }
  }

  info() {
    const ac = this.ac;
    return ac ? { sampleRate: ac.sampleRate, baseLatency: ac.baseLatency, outputLatency: ac.outputLatency, state: ac.state, hint: this.hint, track: this.trackSettings() } : null;
  }
}
