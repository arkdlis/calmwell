/* What the detector saw in its last window: the waveform (top, auto-scaled, with the found period marked back
   from the newest sample) and the detector's similarity curve by lag (bottom: MPM's NSDF or 1 − YIN's
   difference), with its threshold, the searched lag range, the chosen lag, and half and double that lag
   (where octave errors would land). */

import { C, fit, FONT } from './canvas.js';

export function drawScope(cv, an, r) {
  const g = fit(cv), { w, h } = g;
  if (!w || !h || !an) return;
  const half = Math.floor(h * .45), x = an.frame, n = x.length, det = an.det;
  g.font = FONT; g.textBaseline = 'top';

  // waveform, min/max per column
  let peak = 1e-6;
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(x[i]));
  const k = .45 * half / peak, mid = half / 2 + 4;
  g.strokeStyle = C.cream; g.globalAlpha = .8; g.lineWidth = 1; g.beginPath();
  for (let c = 0; c < w; c++) {
    let lo = 1, hi = -1;
    for (let i = Math.floor(c * n / w), e = Math.floor((c + 1) * n / w); i < e; i++) { if (x[i] < lo) lo = x[i]; if (x[i] > hi) hi = x[i]; }
    g.moveTo(c + .5, mid - hi * k); g.lineTo(c + .5, mid - lo * k + .5);
  }
  g.stroke(); g.globalAlpha = 1;
  if (r && r.raw && r.lag) {
    g.strokeStyle = r.gate === 'voiced' ? C.glow : C.rule; g.globalAlpha = .45;
    for (let s = n; s > 0; s -= r.lag) { const px = Math.round(s / n * w) - .5; g.beginPath(); g.moveTo(px, 4); g.lineTo(px, half); g.stroke(); }
    g.globalAlpha = 1;
  }
  g.fillStyle = C.rule;
  g.fillText(`window ${n} · ${(n / an.sr * 1000).toFixed(1)} ms · peak ${(20 * Math.log10(peak)).toFixed(0)} dB`, 4, 2);

  // the detector's curve
  const y0 = half + 14, ch = h - y0 - 14, maxLag = det.maxLag || 1, cur = det.curve;
  const X = lag => lag / maxLag * (w - 2) + 1, Y = v => y0 + (1 - (Math.max(-1, Math.min(1, v)) + 1) / 2) * ch;
  g.fillStyle = '#8a795c22'; g.fillRect(0, y0, X(det.minLag), ch);
  g.strokeStyle = '#8a795c55'; g.beginPath(); g.moveTo(0, Math.round(Y(0)) + .5); g.lineTo(w, Math.round(Y(0)) + .5); g.stroke();
  g.strokeStyle = C.olive; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(0, Y(det.line)); g.lineTo(w, Y(det.line)); g.stroke(); g.setLineDash([]);
  g.strokeStyle = C.rose; g.lineWidth = 1.2; g.beginPath();
  for (let t = 1; t <= maxLag; t++) { const px = X(t), py = Y(cur[t]); t === 1 ? g.moveTo(px, py) : g.lineTo(px, py); }
  g.stroke();
  if (r && r.lag) {
    for (const [m, a] of [[.5, .35], [2, .35], [1, 1]]) {
      const l = r.lag * m;
      if (l > maxLag) continue;
      g.strokeStyle = m === 1 ? C.glow : C.plum; g.globalAlpha = a; g.beginPath(); g.moveTo(X(l), y0); g.lineTo(X(l), y0 + ch); g.stroke();
    }
    g.globalAlpha = 1; g.fillStyle = C.glow;
    g.fillText(`${(an.sr / r.lag).toFixed(1)} Hz · lag ${r.lag.toFixed(1)}`, Math.min(w - 110, X(r.lag) + 4), y0 + 2);
  }
  g.fillStyle = C.rule;
  g.fillText(`${an.cfg.method === 'yin' ? '1 − YIN difference' : 'MPM NSDF'} by lag · threshold ${det.line.toFixed(2)}`, 4, h - 12);
}
