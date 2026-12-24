/* Pitch math and scales. Pitches are MIDI numbers (69 = A4 = 440 Hz), fractional when between notes;
   a note is a whole MIDI number. Cents are hundredths of a semitone. */

export const A4 = 440;
export const hzToMidi = hz => 69 + 12 * Math.log2(hz / A4);
export const midiToHz = m => A4 * 2 ** ((m - 69) / 12);

export const NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
export const pc = m => ((Math.round(m) % 12) + 12) % 12;
export const octave = m => Math.floor(Math.round(m) / 12) - 1;
export const noteName = (m, withOctave = true) => NAMES[pc(m)] + (withOctave ? octave(m) : '');

export const SCALES = {
  chromatic: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  pentatonic: [0, 2, 4, 7, 9],
  minorPentatonic: [0, 3, 5, 7, 10]
};

/* the notes of key (pitch class 0-11) and scale between lo and hi, inclusive */
export function scaleNotes(key, scale, lo, hi) {
  const steps = SCALES[scale] || SCALES.chromatic, out = [];
  for (let m = Math.ceil(lo); m <= hi; m++) if (steps.includes(((m - key) % 12 + 12) % 12)) out.push(m);
  return out;
}

/* the note of a sorted list nearest to pitch m */
export function nearest(m, notes) {
  if (!notes || !notes.length) return Math.round(m);
  let best = notes[0];
  for (const n of notes) if (Math.abs(n - m) < Math.abs(best - m)) best = n;
  return best;
}

/* distance in cents from note to pitch m; fold: to the nearest octave of note (within ±600) */
export function centsOff(m, note, fold = false) {
  let d = m - note;
  if (fold) d = ((d % 12) + 18) % 12 - 6;
  return d * 100;
}

export const fmtCents = c => (c >= 0 ? '+' : '−') + Math.abs(Math.round(c)) + '¢';
