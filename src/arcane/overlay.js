/* Arcane overlay: everything that reads as interface or stands on the water, drawn sharp on a 2D canvas over the dithered water.
   The circle, its slots and the light going round it; the cards laid on it; the candles (tension); lanterns.
   Their pictures in the water, and the Arcs, are the water's (water.js).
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
  questions: 'M8.5 8.5a3.5 3.5 0 1 1 5.2 3c-1.2.7-1.7 1.4-1.7 2.8M12 18.5h.01M3.5 20.5Q12 15.5 20.5 20.5',
  cups: 'M6 4.5h12c0 5-2.7 8-6 8s-6-3-6-8zM12 12.5v6M8 19.5h8M7.5 7.5h9',
  wands: 'M7 20.5L17 3.5M15.2 4.6l3 1.8M10.5 14l-2.5-.5M13 10l2.6.2M5.5 21.5l1.5-1',
  swords: 'M12 2.5v13.5M8 16h8M12 16v5M10.5 21.5h3M12 2.5l-1.4 2.5v10.5M12 2.5l1.4 2.5v10.5',
  pentacles: 'M20.5 12a8.5 8.5 0 1 1-17 0a8.5 8.5 0 1 1 17 0M12 5.5l1.9 4.4 4.6.4-3.5 3 1 4.6-4-2.4-4 2.4 1-4.6-3.5-3 4.6-.4z',
  world: 'M12 2.5c4.4 0 6.5 4.2 6.5 9.5s-2.1 9.5-6.5 9.5-6.5-4.2-6.5-9.5 2.1-9.5 6.5-9.5zM13.6 6a1.6 1.6 0 1 1-3.2 0a1.6 1.6 0 1 1 3.2 0M12 7.6v6.4M9 10l3 1.5 3-1.5M12 14l-2.5 4.5M12 14l2.5 4.5'
};
ICON.rewards = ICON.cups; ICON.midnight = ICON.moon;
ICON.enhancements = 'M12 3l1.6 6.4L20 11l-6.4 1.6L12 19l-1.6-6.4L4 11l6.4-1.6zM18.5 3.5v3M17 5h3M5.5 17.5v3M4 19h3';
const FAM = { home: '#eda85c', away: '#5fb3a0', pull: '#e0664f', colour: '#a07ad0' };   // gold, sea green, ember red, violet
const famCol = id => FAM[R.fam(id)] || '#d9ccb0';
const svg = id => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[id]}"/></svg>`;
const P2 = {}; const path = id => P2[id] || (P2[id] = new Path2D(ICON[id]));
const ease = x => x * x * (3 - 2 * x);
const rgba = (hex, a) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;
const FONT = '"IBM Plex Sans",sans-serif', CREAM = '#ffedc7', INK = '#e6d8bb';

function icon(g, id, x, y, s, col, lw = 1.3) {
  g.save(); g.translate(x - s / 2, y - s / 2); g.scale(s / 24, s / 24);
  g.lineWidth = lw * 24 / s; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.stroke(path(id)); g.restore();
}
function text(g, s, x, y, size, col, weight = 300, spacing = 0) {
  g.font = `${weight} ${size}px ${FONT}`; if ('letterSpacing' in g) g.letterSpacing = spacing + 'px';
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y);
}
function rr(g, x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); }

/* a card standing on the circle, as in the hand: a dark face, its family's colour on the edge and in a faint wash from below,
   an inner frame, the numeral and the picture. o.alpha, o.lit (playing now), o.names (the chord under it) */
function card(g, id, x, y, w, h, o = {}) {
  const c = R.CARDS[id], col = famCol(id), lit = !!o.lit, x0 = x - w / 2, y0 = y - h / 2;
  g.save(); g.globalAlpha *= o.alpha ?? 1;
  if (lit) { g.shadowColor = 'rgba(255,200,130,.75)'; g.shadowBlur = 24; }
  rr(g, x0, y0, w, h, 3); g.fillStyle = '#130e10'; g.fill(); g.shadowBlur = 0;
  const wash = g.createLinearGradient(0, y0, 0, y0 + h); wash.addColorStop(.35, rgba(col, 0)); wash.addColorStop(1, rgba(col, lit ? .26 : .12));
  g.fillStyle = wash; g.fill();
  g.lineWidth = lit ? 1.6 : 1; g.strokeStyle = lit ? CREAM : rgba(col, .9); rr(g, x0 + .5, y0 + .5, w - 1, h - 1, 3); g.stroke();
  g.lineWidth = 1; g.strokeStyle = rgba(lit ? '#ffedc7' : col, .28); rr(g, x0 + 3.5, y0 + 3.5, w - 7, h - 7, 1.5); g.stroke();
  if (o.enh === 'gild') { g.lineWidth = 1; g.strokeStyle = rgba('#eda85c', .9); rr(g, x0 - 2.5, y0 - 2.5, w + 5, h + 5, 4); g.stroke(); }
  text(g, c.num, x, y0 + h * .32, Math.round(h * .27), lit ? '#fff4de' : INK, 300, 1);
  if (o.enh === 'sev' || o.enh === 'sus') { g.font = `300 ${Math.round(h * .27)}px ${FONT}`; const nw = g.measureText(c.num).width;   // a small 7 or sus after the numeral
    g.textAlign = 'left'; g.font = `400 ${Math.round(h * .12)}px ${FONT}`; g.fillStyle = CREAM; g.fillText(o.enh === 'sev' ? '7' : 'sus', x + nw / 2 + 1, y0 + h * .24); }
  icon(g, id, x, y0 + h * .7, h * .3, col, 1.15);
  if (o.names) text(g, c.chord, x, y0 + h + 11, 11, '#cdbb98', 400, 1);
  g.restore();
}
/* what an empty slot will play: last phrase's chord, faint, numeral and picture only */
function ghostCard(g, id, x, y, w, h, lit) {
  const c = R.CARDS[id]; g.save(); g.globalAlpha *= lit ? .62 : .3;
  text(g, c.num, x, y - h / 2 + h * .32, Math.round(h * .27), INK, 300, 1);
  icon(g, id, x, y - h / 2 + h * .7, h * .3, famCol(id), 1.15);
  g.restore();
}

/* the circle: V has ring {x,y,rx,ry}, sweep (radians), mw, mh, t, names, and per slot: x, y, card, lit, ghost, ghostLit, closing (0..1),
   mark, markSun. The gold slot (3) has a second, gold frame */
function circle(g, V) {
  const { ring, mw, mh } = V;
  g.save();
  g.beginPath(); g.ellipse(ring.x, ring.y, ring.rx, ring.ry, 0, 0, TAU); g.lineWidth = 1; g.strokeStyle = 'rgba(230,216,187,.2)'; g.stroke();
  // the light going round: a short bright tail along the ring, and its head
  const a = V.sweep, n = 14, tail = .55;
  g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a0 = a - tail * (1 - i / n), a1 = a - tail * (1 - (i + 1) / n);
    g.beginPath(); g.ellipse(ring.x, ring.y, ring.rx, ring.ry, 0, a0, a1); g.lineWidth = .8 + 1.6 * i / n; g.strokeStyle = `rgba(255,237,199,${.05 + .55 * (i / n) ** 2})`; g.stroke();
  }
  const sx = ring.x + Math.cos(a) * ring.rx, sy = ring.y + Math.sin(a) * ring.ry;
  g.shadowColor = 'rgba(255,230,180,.9)'; g.shadowBlur = 12; g.beginPath(); g.arc(sx, sy, 3, 0, TAU); g.fillStyle = '#fff6e2'; g.fill(); g.shadowBlur = 0;
  V.slots.forEach((s, i) => {
    const gold = i === 3, x = s.x, y = s.y, w = mw, h = mh;
    if (gold) { g.lineWidth = 1; g.strokeStyle = s.card ? 'rgba(237,168,92,.9)' : 'rgba(237,168,92,.6)'; rr(g, x - w / 2 - 4.5, y - h / 2 - 4.5, w + 9, h + 9, 5); g.stroke(); }
    if (s.card) card(g, s.card, x, y, w, h, { lit: s.lit, names: V.names, enh: s.enh });
    else {
      if (s.ghost) ghostCard(g, s.ghost, x, y, w, h, s.ghostLit);
      g.setLineDash([3, 4]); g.lineWidth = 1; g.strokeStyle = gold ? 'rgba(237,168,92,.8)' : 'rgba(230,216,187,.34)';
      rr(g, x - w / 2 + .5, y - h / 2 + .5, w - 1, h - 1, 3); g.stroke(); g.setLineDash([]);
    }
    // closing: the frame's top and bottom draw in from the sides as the slot locks
    if (s.closing > 0 && !s.lit) {
      const k = ease(s.closing), half = w / 2 * k;
      g.lineWidth = 2; g.strokeStyle = 'rgba(255,237,199,.85)'; g.beginPath();
      g.moveTo(x - w / 2, y - h / 2 - 1); g.lineTo(x - w / 2 + half, y - h / 2 - 1); g.moveTo(x + w / 2, y - h / 2 - 1); g.lineTo(x + w / 2 - half, y - h / 2 - 1);
      g.moveTo(x - w / 2, y + h / 2 + 1); g.lineTo(x - w / 2 + half, y + h / 2 + 1); g.moveTo(x + w / 2, y + h / 2 + 1); g.lineTo(x + w / 2 - half, y + h / 2 + 1); g.stroke();
    }
    if (s.mark) {   // where the next card goes: a small pulsing chevron outside the slot
      const dx = x - ring.x, dy = y - ring.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, d = (Math.abs(ux) > .5 ? w : h) / 2 + (gold ? 13 : 9) + 2 * Math.sin(V.t * 5);
      const mx = x + ux * d, my = y + uy * d;
      g.beginPath(); g.moveTo(mx + ux * 5 - uy * 5, my + uy * 5 + ux * 5); g.lineTo(mx, my); g.lineTo(mx + ux * 5 + uy * 5, my + uy * 5 - ux * 5);
      g.lineWidth = 1.5; g.strokeStyle = s.markSun ? '#eda85c' : CREAM; g.stroke();
    }
  });
  g.restore();
}

/* the candles: five, floating on little dark rafts in a shallow arc in the middle of the circle, one per point of tension.
   n lit (from the left), pulse 1..0 as one lights, boost 0..1 brighter (the Pull chords); fx {t, from, n, kind}: candles from..n-1
   just put out ('smoke') or whose flames lift into an Arc ('fly') */
const CANDLES = R.CANDLES;
const candlePos = (x, y, w, i, k = CANDLES) => { const u = k > 1 ? i / (k - 1) * 2 - 1 : 0; return [x + u * w / 2, y - (1 - u * u) * w * .14]; };
const candleH = w => Math.max(9, w * .12);
const bob = (t, i) => Math.sin(t * 1.3 + i * 1.9) * .8;
function flame(g, cx, fy, r) {
  g.shadowColor = '#f0a050'; g.shadowBlur = 12;
  g.beginPath(); g.ellipse(cx, fy - r * 1.1, r, r * 1.9, 0, 0, TAU); g.fillStyle = '#f6b45a'; g.fill();
  g.shadowBlur = 0; g.beginPath(); g.ellipse(cx, fy - r * .8, r * .45, r * .9, 0, 0, TAU); g.fillStyle = '#fff4da'; g.fill();
}
function candles(g, x, y, w, n, pulse, t, fx, boost = 0) {
  const h = candleH(w);
  g.save(); g.lineCap = 'round';
  for (let i = 0; i < CANDLES; i++) {
    const [cx, cy0] = candlePos(x, y, w, i), lit = i < n, cy = cy0 + bob(t, i);
    g.beginPath(); g.ellipse(cx, cy + 1, 7, 2.4, 0, 0, TAU); g.fillStyle = '#140f11'; g.fill(); g.lineWidth = 1; g.strokeStyle = 'rgba(230,216,187,.28)'; g.stroke();
    g.fillStyle = lit ? '#efe4cc' : 'rgba(200,188,165,.55)'; g.fillRect(cx - 2, cy - h, 4, h);
    const fy = cy - h - 1;
    if (lit) {
      const f = 1 + .12 * Math.sin(t * 11 + i * 1.7) * Math.sin(t * 7.3 + i), big = (pulse > 0 && i === n - 1 ? 1 + pulse * .6 : 1) * (1 + boost * .25);
      flame(g, cx, fy, Math.max(2.6, w * .032) * f * big);
    } else { g.beginPath(); g.moveTo(cx, cy - h); g.lineTo(cx, fy - 2.5); g.lineWidth = 1; g.strokeStyle = 'rgba(217,204,176,.6)'; g.stroke(); }   // an unlit wick
    if (fx && i >= fx.from && i < fx.n) {
      const u = t - fx.t;
      if (fx.kind === 'smoke' && u < 1.4) {   // put out: a thin wisp rises and fades
        g.beginPath(); g.moveTo(cx, fy); for (let k = 1; k <= 7; k++) g.lineTo(cx + Math.sin(k * 1.3 + u * 4) * 3 * k / 7, fy - k * 4 * (.4 + u));
        g.lineWidth = 1; g.strokeStyle = `rgba(200,190,180,${.55 * (1 - u / 1.4)})`; g.stroke();
      } else if (fx.kind === 'fly' && u < .7) {   // into the Arc: the flame lifts off and fades
        const e = ease(u / .7); g.globalAlpha = 1 - e;
        g.beginPath(); g.ellipse(cx + (x - cx) * e, fy - 4 - e * w * .4, 2.4, 4.4, 0, 0, TAU); g.fillStyle = CREAM; g.fill(); g.globalAlpha = 1;
      }
    }
  }
  if (pulse > 0 && n > 0) { const [cx, cy] = candlePos(x, y, w, n - 1); g.beginPath(); g.arc(cx, cy - h - 4, 5 + 14 * (1 - pulse), 0, TAU); g.lineWidth = 1; g.strokeStyle = `rgba(255,237,199,${pulse * .5})`; g.stroke(); }
  g.restore();
}

/* a paper lantern on the water (lift: how far it has risen off it, in px), a 0..1 */
function lantern(g, x, y, lift, a, t, seed) {
  const f = .85 + .15 * Math.sin(t * 6 + seed * 9) * Math.sin(t * 3.7 + seed * 4), yy = y - lift;
  g.save(); g.globalAlpha = a;
  if (lift < 2) { g.beginPath(); g.ellipse(x, y + 1, 6, 2, 0, 0, TAU); g.fillStyle = 'rgba(20,15,17,.8)'; g.fill(); }
  g.shadowColor = 'rgba(240,160,80,.9)'; g.shadowBlur = 14 * f;
  const gr = g.createLinearGradient(x - 5, 0, x + 5, 0); gr.addColorStop(0, '#b8612a'); gr.addColorStop(.5, '#f7c070'); gr.addColorStop(1, '#b8612a');
  rr(g, x - 5, yy - 13, 10, 12, 3); g.fillStyle = gr; g.fill(); g.shadowBlur = 0;
  g.globalAlpha = a * f; g.beginPath(); g.ellipse(x, yy - 7, 2, 3.2, 0, 0, TAU); g.fillStyle = '#fff3d6'; g.fill(); g.globalAlpha = a;
  g.fillStyle = '#3a2418'; g.fillRect(x - 3.5, yy - 14, 7, 1.5); g.fillRect(x - 3.5, yy - 1.5, 7, 1.5);
  g.restore();
}

const qpt = (A, u) => { const v = 1 - u; return [v * v * A.x0 + 2 * v * u * A.cx + u * u * A.x1, v * v * A.y0 + 2 * v * u * A.cy + u * u * A.y1]; };
return { ICON, FAM, famCol, svg, icon, text, card, circle, candles, candlePos, candleH, bob, lantern, qpt };
})();
