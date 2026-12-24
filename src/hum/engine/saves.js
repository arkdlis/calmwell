/* The lab used to save under calmwell:hum, which is now the game's. Moves such a save to calmwell:hum-lab once;
   the game and the lab both call it before loading. */
export function splitSave() {
  const old = Calmwell.load('hum', {});
  if (!old.cfg) return;
  if (!Calmwell.load('hum-lab', {}).cfg) Calmwell.save('hum-lab', old);
  Calmwell.save('hum', {});
}
