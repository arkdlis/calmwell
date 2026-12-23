/* Arcane overlay: everything that reads as interface, drawn sharp on a 2D canvas over the dithered court.
   The circle and its slots, the cards laid on it, the bow, the wonders' sigils, the Arcs in flight, miracles, the mosaic.
   Card pictures are SVG paths in a 24-unit box, shared by the DOM hand (svg) and this canvas (Path2D). */
globalThis.Arcane = globalThis.Arcane || {};
Arcane.overlay = (() => {
const R = Arcane.rules, TAU = Math.PI * 2;
const ICON = {
  sun: 'M16.5 12a4.5 4.5 0 1 1-9 0a4.5 4.5 0 1 1 9 0M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1',
  lovers: 'M9.6 6.5a1.9 1.9 0 1 1-3.8 0a1.9 1.9 0 1 1 3.8 0M18.2 6.5a1.9 1.9 0 1 1-3.8 0a1.9 1.9 0 1 1 3.8 0M7.7 9.5L4.5 21h6.2zM16.3 9.5L13.3 21h6.2zM9.5 13.5Q12 11 14.5 13.5M4 3.5Q12-1.5 20 3.5',
  star: 'M12 2.5l1.9 6.6 6.6-1.9-4.7 4.8 4.7 4.8-6.6-1.9-1.9 6.6-1.9-6.6-6.6 1.9 4.7-4.8-4.7-4.8 6.6 1.9zM4 20.5h.01M20 3.5h.01M19.5 20h.01',
  chariot: 'M12.5 16a3.5 3.5 0 1 1-7 0a3.5 3.5 0 1 1 7 0M9 12.5v7M5.5 16h7M4 10h16M6 10V4.5h12V10M18 10l2.5 9.5M15 19.5h6',
  moon: 'M15 3.5a8.5 8.5 0 1 0 5.5 14.5a7 7 0 1 1-5.5-14.5z',
  world: 'M12 2.5c4.4 0 6.5 4.2 6.5 9.5s-2.1 9.5-6.5 9.5-6.5-4.2-6.5-9.5 2.1-9.5 6.5-9.5zM13.6 6a1.6 1.6 0 1 1-3.2 0a1.6 1.6 0 1 1 3.2 0M12 7.6v6.4M9 10l3 1.5 3-1.5M12 14l-2.5 4.5M12 14l2.5 4.5'
};
const FAM = { rest: '#eda85c', lift: '#a7a05a', lean: '#d08a78', colour: '#a8627f' };
const famCol = id => FAM[R.fam(id)] || '#d9ccb0';
const svg = id => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[id]}"/></svg>`;
const P2 = {}; const path = id => P2[id] || (P2[id] = new Path2D(ICON[id]));
const ease = x => x * x * (3 - 2 * x), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const FONT = '"IBM Plex Sans",sans-serif';

function icon(g, id, x, y, s, col, lw = 1.3) {
  g.save(); g.translate(x - s / 2, y - s / 2); g.scale(s / 24, s / 24);
  g.lineWidth = lw * 24 / s; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.stroke(path(id)); g.restore();
}
function text(g, s, x, y, size, col, weight = 300, spacing = 0) {
  g.font = `${weight} ${size}px ${FONT}`; if ('letterSpacing' in g) g.letterSpacing = spacing + 'px';
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y);
}
/* a card laid on the circle: o.alpha, o.lit (playing now), o.names */
function mini(g, id, x, y, w, h, o = {}) {
  const c = R.CARDS[id], col = famCol(id);
  g.save(); g.globalAlpha *= o.alpha ?? 1;
  if (o.lit) { g.shadowColor = '#ffedc7'; g.shadowBlur = 18; }
  g.fillStyle = 'rgba(23,18,14,.92)'; g.fillRect(x - w / 2, y - h / 2, w, h);
  g.shadowBlur = 0;
  g.lineWidth = o.lit ? 2 : 1.2; g.strokeStyle = o.lit ? '#ffedc7' : col; g.strokeRect(x - w / 2 + .5, y - h / 2 + .5, w - 1, h - 1);
  text(g, c.num, x, y - h * .14, Math.round(h * .3), o.lit ? '#ffedc7' : '#d9ccb0', 300, 1);
  icon(g, id, x, y + h * .24, h * .3, col, 1.1);
  if (o.names) text(g, c.chord, x, y + h / 2 + 10, 11, '#b8a888', 400, 1);
  g.restore();
}

/* the circle: V has ring {x,y,rx,ry}, slots [{x,y}], mw, mh, and per slot: card, lit, closing (0..1), locked, mark, auto */
function circle(g, V) {
  const { ring, mw, mh } = V;
  g.save();
  g.beginPath(); g.ellipse(ring.x, ring.y, ring.rx, ring.ry, 0, 0, TAU); g.lineWidth = 1; g.strokeStyle = 'rgba(217,204,176,.28)'; g.stroke();
  // the sweeping light
  const a = V.sweep, sx = ring.x + Math.cos(a) * ring.rx, sy = ring.y + Math.sin(a) * ring.ry;
  g.beginPath(); g.ellipse(ring.x, ring.y, ring.rx, ring.ry, 0, a - .5, a); g.lineWidth = 2; g.strokeStyle = 'rgba(255,237,199,.35)'; g.stroke();
  g.beginPath(); g.arc(sx, sy, 3.5, 0, TAU); g.fillStyle = '#ffedc7'; g.fill();
  V.slots.forEach((s, i) => {
    const gold = i === 3, x = s.x, y = s.y, w = mw, h = mh;
    if (s.card) mini(g, s.card, x, y, w, h, { lit: s.lit, alpha: s.auto && !s.lit ? .8 : 1, names: V.names });
    else {
      g.setLineDash([3, 4]); g.lineWidth = gold ? 1.4 : 1; g.strokeStyle = gold ? 'rgba(237,168,92,.75)' : 'rgba(217,204,176,.35)';
      g.strokeRect(x - w / 2 + .5, y - h / 2 + .5, w - 1, h - 1); g.setLineDash([]);
      if (s.held && V.names) text(g, R.CARDS[s.held].chord, x, y, 11, 'rgba(184,168,136,.6)', 400, 1);
    }
    if (gold) { g.lineWidth = 1.4; g.strokeStyle = '#eda85c'; g.strokeRect(x - w / 2 - 3.5, y - h / 2 - 3.5, w + 7, h + 7); }
    // closing: the frame's top and bottom draw in from the sides; locked, a solid bar under it
    if (s.closing > 0 && !s.lit) {
      const k = ease(s.closing), half = w / 2 * k;
      g.lineWidth = 2; g.strokeStyle = 'rgba(255,237,199,.8)'; g.beginPath();
      g.moveTo(x - w / 2, y - h / 2 - 1); g.lineTo(x - w / 2 + half, y - h / 2 - 1); g.moveTo(x + w / 2, y - h / 2 - 1); g.lineTo(x + w / 2 - half, y - h / 2 - 1);
      g.moveTo(x - w / 2, y + h / 2 + 1); g.lineTo(x - w / 2 + half, y + h / 2 + 1); g.moveTo(x + w / 2, y + h / 2 + 1); g.lineTo(x + w / 2 - half, y + h / 2 + 1); g.stroke();
    }
    if (s.mark) {   // where the next card goes: a small pulsing chevron outside the slot
      const dx = x - ring.x, dy = y - ring.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, d = (Math.abs(ux) > .5 ? w : h) / 2 + 9 + 2 * Math.sin(V.t * 5);
      const mx = x + ux * d, my = y + uy * d;
      g.beginPath(); g.moveTo(mx + ux * 5 - uy * 5, my + uy * 5 + ux * 5); g.lineTo(mx, my); g.lineTo(mx + ux * 5 + uy * 5, my + uy * 5 - ux * 5);
      g.lineWidth = 1.5; g.strokeStyle = s.markSun ? '#eda85c' : '#ffedc7'; g.stroke();
    }
  });
  g.restore();
}

/* the bow over the apprentice: a drawn arc whose string pulls back with each notch */
function bow(g, x, y, w, notches, pulse) {
  const k = clamp(notches / 4, 0, 1), draw = 4 + w * .22 * k, half = w / 2;
  g.save(); g.lineCap = 'round';
  g.shadowColor = '#eda85c'; g.shadowBlur = 4 + 14 * k;
  g.beginPath(); g.moveTo(x - half, y + 2); g.quadraticCurveTo(x, y - w * .42 - 4 * k, x + half, y + 2);
  g.lineWidth = 1.6 + .8 * k; g.strokeStyle = `rgba(237,168,92,${.55 + .4 * k})`; g.stroke();
  g.shadowBlur = 0;
  g.beginPath(); g.moveTo(x - half, y + 2); g.lineTo(x, y + draw); g.lineTo(x + half, y + 2); g.lineWidth = 1; g.strokeStyle = `rgba(255,237,199,${.5 + .4 * k})`; g.stroke();
  for (let i = 0; i < notches; i++) { g.beginPath(); g.arc(x - (notches - 1) * 4 + i * 8, y + draw + 7, 1.8, 0, TAU); g.fillStyle = '#ffedc7'; g.fill(); }
  if (pulse > 0) { g.beginPath(); g.arc(x, y + draw, 6 + 20 * (1 - pulse), 0, TAU); g.lineWidth = 1; g.strokeStyle = `rgba(255,237,199,${pulse * .6})`; g.stroke(); }
  g.restore();
}

/* a wonder's sigil: the figure it wishes for as card pictures, or an Arc with its tier; pips for how many times */
function sigil(g, wd, x, y, o) {
  const wish = wd.wish, a = o.alpha ?? 1; if (a <= 0) return;
  g.save(); g.globalAlpha = a;
  const s = 15, gap = 5;
  let items = wish.k === 'fig' ? R.FIGURES.find(f => f.id === wish.f).seq : null;
  const wd0 = items ? items.length * s + (items.length - 1) * gap : 26, w = wd0 + 14, h = s + 12;
  g.fillStyle = 'rgba(23,18,14,.78)'; g.fillRect(x - w / 2, y - h / 2, w, h);
  g.lineWidth = 1; g.strokeStyle = o.aim ? '#ffedc7' : 'rgba(217,204,176,.45)'; g.strokeRect(x - w / 2 + .5, y - h / 2 + .5, w - 1, h - 1);
  if (items) items.forEach((id, i) => { const ix = x - wd0 / 2 + s / 2 + i * (s + gap); icon(g, id, ix, y, s, famCol(id), 1.2);
    if (i < items.length - 1) { g.beginPath(); g.moveTo(ix + s / 2 + 1, y); g.lineTo(ix + s / 2 + gap - 1, y); g.strokeStyle = 'rgba(217,204,176,.6)'; g.stroke(); } });
  else {
    g.beginPath(); g.moveTo(x - 11, y + 5); g.quadraticCurveTo(x, y - 9 - 2 * wish.t, x + 11, y + 5); g.lineWidth = 1.4; g.strokeStyle = '#eda85c'; g.stroke();
    for (let i = 0; i <= wish.t; i++) { g.beginPath(); g.arc(x - wish.t * 3 + i * 6, y + 6, 1.4, 0, TAU); g.fillStyle = '#ffedc7'; g.fill(); }
  }
  if (wd.times > 1) for (let i = 0; i < wd.times; i++) { g.beginPath(); g.arc(x - (wd.times - 1) * 4 + i * 8, y + h / 2 + 6, 2.2, 0, TAU);
    if (i < wd.times - wd.need) { g.fillStyle = '#eda85c'; g.fill(); } else { g.lineWidth = 1; g.strokeStyle = '#eda85c'; g.stroke(); } }
  if (o.aim) { g.beginPath(); g.moveTo(x - 5, y - h / 2 - 7); g.lineTo(x, y - h / 2 - 3); g.lineTo(x + 5, y - h / 2 - 7); g.lineWidth = 1.4; g.strokeStyle = '#ffedc7'; g.stroke(); }
  if (o.names && o.label) text(g, o.label, x, y - h / 2 - 10, 10, 'rgba(184,168,136,.85)', 400, 1.5);
  g.restore();
}

/* an Arc in flight: a bright head along a quadratic path, with a fading trail. u 0..1 the flight, f the fade after */
const qpt = (A, u) => { const v = 1 - u; return [v * v * A.x0 + 2 * v * u * A.cx + u * u * A.x1, v * v * A.y0 + 2 * v * u * A.cy + u * u * A.y1]; };
function arc(g, A, u, f) {
  const tier = A.tier, len = .3 + .1 * tier, from = Math.max(0, u - len), n = 24;
  g.save(); g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a0 = from + (u - from) * i / n, a1 = from + (u - from) * (i + 1) / n, p0 = qpt(A, a0), p1 = qpt(A, a1), k = (i + 1) / n;
    g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]);
    g.lineWidth = (1 + 1.4 * tier) * k + .5; g.strokeStyle = `rgba(255,237,199,${(.15 + .75 * k) * (1 - f)})`; g.stroke();
  }
  if (f === 0) { const p = qpt(A, u); g.beginPath(); g.arc(p[0], p[1], 2.5 + tier, 0, TAU); g.fillStyle = '#fff6e0'; g.fill(); }
  g.restore();
}

/* falling stars and lanterns (positions computed by the game) */
function streak(g, x0, y0, x1, y1, a) {
  const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(255,237,199,0)'); gr.addColorStop(1, `rgba(255,237,199,${a})`);
  g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineWidth = 1.4; g.strokeStyle = gr; g.stroke();
}
function lantern(g, x, y, a) {
  g.save(); g.globalAlpha = a; g.fillStyle = '#eda85c'; g.fillRect(x - 2.5, y - 3.5, 5, 7); g.fillStyle = '#ffedc7'; g.fillRect(x - 1, y - 1.5, 2, 3); g.restore();
}

/* the finale's mosaic: every Arc of the night laid in light on the water, as the song's shape */
function mosaic(g, arcs, box, k) {
  const n = arcs.length; if (!n) return;
  const cols = Math.min(n, Math.max(4, Math.ceil(Math.sqrt(n * box.w / box.h)))), rows = Math.ceil(n / cols);
  const cw = box.w / cols, ch = Math.min(box.h / rows, cw * .7);
  const y0 = box.y + (box.h - ch * rows) / 2;
  arcs.forEach((A, i) => {
    const a = clamp(k * n - i, 0, 1); if (a <= 0) return;
    const cx = box.x + (i % cols + .5) * cw, cy = y0 + (Math.floor(i / cols) + .75) * ch, w = cw * .38, hh = ch * (.18 + .14 * A.tier);
    g.save(); g.globalAlpha = a * .9;
    g.beginPath(); g.moveTo(cx - w, cy); g.quadraticCurveTo(cx, cy - hh * 2, cx + w, cy); g.lineWidth = 1 + A.tier * .6;
    g.strokeStyle = A.figs.includes('longway') ? '#ffedc7' : A.figs.includes('amen') ? '#a7a05a' : A.figs.includes('landing') ? '#d08a78' : '#b8a888'; g.stroke();
    g.beginPath(); g.arc(cx + w, cy, 1.6, 0, TAU); g.fillStyle = '#eda85c'; g.fill();
    g.restore();
  });
}

return { ICON, FAM, famCol, svg, icon, text, mini, circle, bow, sigil, arc, qpt, streak, lantern, mosaic };
})();
