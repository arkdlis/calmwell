/* Calls: the one thing sound does in the game. A call starts, lasts, and ends; it comes from the microphone or from the
   button (or Space), which always works too, so nothing in the game needs a voice.

   v.on       a call is sounding         v.midi   its pitch, from the microphone (null from the button)
   v.held     seconds it has lasted      v.source 'mic' | 'hand' | 'test'
   v.safe     the game's own sound may reach the microphone, so the two keep to separate bands (see sound.js) */

import { Analyser, DEFAULTS } from '../engine/analyser.js';
import { LiveInput } from '../engine/live.js';

export const VOICE_TOP = 850;    // Hz: only sound below this is listened to while the speaker can be heard
const SURE_S = .035;             // this long a pitch is a call, not a click
const GAP_S = .04;               // on top of the tracker's own hold: a shorter dropout doesn't end a call
const ROOM_S = 1.2;              // the first moments also measure the room

export class Voice {
  constructor() {
    this.live = new LiveInput(); this.an = null; this.cfg = { ...DEFAULTS, holdMs: 80, notes: null };
    this.source = 'hand'; this.safe = false; this.pressed = this.tapped = false; this.clear();
    this.live.onChunk((s, end) => { if (this.an && this.source !== 'hand') for (const r of this.an.push(s, end)) this.read(r); });
  }

  clear() { this.heard = false; this.on = false; this.midi = null; this.held = 0; this.lastT = -1; this.since = null; this.room = []; this.roomEnd = null; }

  get ac() { return this.live.ac; }

  async open() {
    const ac = await this.live.open({ latencyHint: 'interactive' });
    if (!this.an || this.an.sr !== ac.sampleRate) this.an = new Analyser(ac.sampleRate, this.cfg);
    return ac;
  }

  band(headphones) { this.live.listenBelow(headphones ? null : VOICE_TOP); }
  listen(source, headphones) {
    this.safe = !headphones; this.cfg.floorDb = DEFAULTS.floorDb;
    this.source = source; this.an.reset(); this.clear();
  }
  /* headphones: nothing leaks from the speaker, so the browser's echo cancelling (which can eat a held hum) stays off */
  async mic(headphones = false) {
    this.hand(); this.band(headphones);
    await this.live.useMic({ ec: !headphones, ns: false, agc: false });
    const track = this.live.track; this.listen('mic', headphones);
    track.addEventListener('ended', () => { if (this.live.track === track) this.onLost?.(); });
  }
  test(p, headphones = false) { this.hand(); this.band(headphones); this.live.useTest(p); this.listen('test', headphones); }
  hand() { this.live.stopSource(); this.source = 'hand'; this.safe = false; this.clear(); }

  /* the button or Space; a tap shorter than a frame still counts */
  press(down) { this.pressed = down; if (down) this.tapped = true; }

  read(r) {
    const c = this.cfg, t = r.tEnd;
    this.roomEnd ??= t + ROOM_S;
    if (r.clarity < .6 && r.db > -95) {                    // not a voice: the room, or the game's own wind
      if (this.room) this.room.push(r.db);
      else c.floorDb = clampDb(c.floorDb + (r.db - c.floorDb) * (r.db > c.floorDb ? .0012 : .006));
    }
    if (this.room && t > this.roomEnd) {
      const a = this.room.sort((x, y) => x - y); this.room = null;
      if (a.length > 40) c.floorDb = clampDb(a[Math.floor(a.length * .4)] + 2);
    }
    if (r.smooth != null && !this.room) {
      this.since ??= t; this.lastT = t;
      if (t - this.since >= SURE_S) { this.heard = true; this.midi = r.smooth; }
    } else if (this.since != null && t - this.lastT > GAP_S) { this.heard = false; this.since = null; }
  }

  /* once a frame -> true when a call starts */
  update(dt) {
    const was = this.on, by = this.pressed || this.tapped; this.tapped = false;
    this.on = this.heard || by; if (!this.heard) this.midi = null;
    this.held = this.on ? was ? this.held + dt : 0 : 0;
    return this.on && !was;
  }
}
const clampDb = v => Math.min(-38, Math.max(-78, v));
