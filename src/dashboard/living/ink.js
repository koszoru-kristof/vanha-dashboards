/* A six-colour block print. The blue-black and warm white stand in for
   the black and paper of the display. Coordinates are half panel pixels. */
import { frame, text } from '../posters/common.js';
import { DISPLAY } from '../posters/artkit.js';

export const ink = '#16252c', paper = '#f6efdb', red = '#d54127',
  blue = '#315f82', gold = '#e5ad33', green = '#426648';
export const path = (d, fill) => `<path fill="${fill}" d="${d}"/>`;
export const line = (d, stroke, width = 1) =>
  `<path fill="none" stroke="${stroke}" stroke-width="${width}" d="${d}"/>`;
export const circle = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
export const rect = (x, y, w, h, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
export const group = (transform, body) => `<g transform="${transform}">${body}</g>`;
export const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
export const title = (x, y, s, size, fill = ink, anchor = 'start') =>
  text(x, y, s, { family: DISPLAY, size, weight: 425, fill, anchor, ls: -size * .035 });
export const caps = (x, y, s, size, fill = ink, anchor = 'start') =>
  text(x, y, s.toUpperCase(), { size, weight: 600, ls: size * .17, fill, anchor });
export const clamp = x => Math.max(0, Math.min(1, x));
export const pt = (x, y) => `${x.toFixed(1)},${y.toFixed(1)}`;

export function print(art, description, bg = paper) {
  const panel = frame('tall', art, { bg });
  panel.setAttribute('role', 'img');
  panel.setAttribute('aria-label', description);
  return panel;
}
