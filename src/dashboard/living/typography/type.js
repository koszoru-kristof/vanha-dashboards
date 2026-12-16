import { measure, text } from '../../posters/common.js';
import { group, ink } from '../ink.js';

export const sans = 'Inter Tight Variable';
export const narrow = 'Anton';
export const serif = 'Bodoni Moda';

// Keep the poster as the only viewport when placing traced SVG artwork.
export function plate(svg) {
  return svg.slice(svg.indexOf('<path'), svg.indexOf('</svg>'));
}

// Place the visible ink, including ascenders and descenders, in the chosen
// rectangle. Omitting height preserves the typeface's original proportions.
export function setType(word, x, y, width, { height, family = sans, weight = 700, fill = ink, tracking = -.045, italic = false, extra = '' } = {}) {
  const size = 200;
  const style = { family, weight, size, ls: size*tracking, fill, italic, extra };
  const box = measure(word, style);
  const sx = width/(box.l + box.r);
  const sy = height ? height/(box.asc + box.desc) : sx;
  return group(`translate(${x} ${y}) scale(${sx} ${sy})`,text(box.l, box.asc, word, style));
}

export function note(x, y, words, fill = ink, size = 16, anchor = 'start') {
  return text(x, y, words, { family: sans, weight: 560, fill, size, anchor, ls: -.015*size });
}
