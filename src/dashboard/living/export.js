import sansUrl from '@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2?url';
import condensedUrl from '@fontsource/anton/files/anton-latin-400-normal.woff2?url';
import serifUrl from '@fontsource/bodoni-moda/files/bodoni-moda-latin-500-normal.woff2?url';
import italicUrl from '@fontsource/bodoni-moda/files/bodoni-moda-latin-500-italic.woff2?url';
import { sans, narrow, serif } from './typography/type.js';
import { E1004 } from '../device.js';
import { ink, paper, red, blue, gold, green } from './ink.js';

// The gallery simulates pigment on cream paper. Send pure colour codes
// to the panel's image loader, including along antialiased SVG edges.
const pigments = [ink, paper, red, blue, gold, green];
const inks = pigments.map(hex =>
  [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)));
const codes = [[0,0,0], [255,255,255], [255,0,0], [0,0,255], [255,255,0], [0,255,0]];

function separate(data, palette, background) {
  for (let i = 0; i < data.length; i += 4) {
    // Keep the paper separate until now. Otherwise a half-covered pixel
    // of black text on light paper can end up closer to a coloured ink.
    let colour = background;
    let best = Infinity;
    if (data[i+3] >= 128) {
      for (const j of palette) {
        const rgb = inks[j];
        const distance = (data[i] - rgb[0]) ** 2 + (data[i+1] - rgb[1]) ** 2 + (data[i+2] - rgb[2]) ** 2;
        if (distance < best) {
          best = distance;
          colour = j;
          if (!distance) break;
        }
      }
    }
    const code = codes[colour];
    data[i] = code[0];
    data[i+1] = code[1];
    data[i+2] = code[2];
    data[i+3] = 255;
  }
}

// An SVG decoded as an image cannot use the page's fonts. Inline just the
// Latin faces present on this plate, with the same variable weight ranges.
const fonts = [
  [sans, sansUrl, '100 900'], [narrow, condensedUrl, '400'],
  [serif, serifUrl, '500'], [serif, italicUrl, '500', 'italic'],
];
async function embedFonts(svg) {
  const css = await Promise.all(fonts.map(async ([family, url, weight, style = 'normal']) => {
    const variant = style === 'italic' ? '[font-style="italic"]' : ':not([font-style])';
    if (!svg.querySelector(`text[font-family="${family}"]${variant}`)) return '';
    const res = await fetch(url);
    if (!res.ok) throw new Error('Could not load ' + family);
    const blob = await res.blob();
    const src = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
    return `@font-face{font-family:"${family}";font-weight:${weight};font-style:${style};src:url("${src}") format("woff2")}`;
  }));
  const style = document.createElementNS(svg.namespaceURI, 'style');
  style.textContent = css.join('');
  svg.prepend(style);
}

export async function panelPng(poster) {
  const svg = poster.querySelector('svg').cloneNode(true);
  const [width, height] = E1004.px;
  svg.setAttribute('width', width);
  svg.setAttribute('height', height);
  svg.setAttribute('shape-rendering', 'crispEdges');
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = poster.style.backgroundColor;
  const background = pigments.indexOf(ctx.fillStyle);
  if (background < 0) throw new Error('Unsupported paper colour ' + ctx.fillStyle);
  // Use only the plate's pigments for antialiased edges, including when
  // letters are drawn with paths. The paper colour lives outside the SVG.
  const colours = new Set([ctx.fillStyle]);
  for (const node of svg.querySelectorAll('[fill],[stroke]')) {
    colours.add(node.getAttribute('fill'));
    colours.add(node.getAttribute('stroke'));
  }
  const palette = pigments.map((_, i) => i).filter(i => colours.has(pigments[i]));
  if (svg.querySelector('text')) await embedFonts(svg);
  const xml = new XMLSerializer().serializeToString(svg);
  const image = new Image();
  image.src = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml' }));
  try {
    await image.decode();
    ctx.drawImage(image, 0, 0);
  } finally {
    URL.revokeObjectURL(image.src);
  }
  const pixels = ctx.getImageData(0, 0, width, height);
  separate(pixels.data, palette, background);
  // Encode opaque RGB as before, without an extra alpha channel.
  const output = canvas.cloneNode(false);
  output.getContext('2d', { alpha: false }).putImageData(pixels, 0, 0);
  return new Promise((resolve, reject) => output.toBlob(blob =>
    blob ? resolve(blob) : reject(new Error('PNG encoding failed')), 'image/png'));
}
