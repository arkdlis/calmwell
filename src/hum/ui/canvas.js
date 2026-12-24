/* Small canvas helpers and the lab's colours (Calmwell's palette). */

export const C = {
  bg: '#17120e', ink: '#d9ccb0', muted: '#b8a888', rule: '#8a795c', edge: '#8a795c55',
  ember: '#cc4f21', glow: '#eda85c', cream: '#e8dcc0', rose: '#c97b6b', plum: '#a8627f', olive: '#9a9350', white: '#ffedc7'
};

/* sizes the canvas to its box at the device pixel ratio; returns the 2D context scaled to CSS pixels, with w and h */
export function fit(cv) {
  const r = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
  if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
  const g = cv.getContext('2d');
  g.setTransform(r, 0, 0, r, 0, 0);
  g.clearRect(0, 0, w, h);
  return Object.assign(g, { w, h });
}

export const FONT = '11px "IBM Plex Sans", sans-serif';
