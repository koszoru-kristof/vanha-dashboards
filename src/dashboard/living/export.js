import { E1004 } from '../device.js';
import { ink, paper, red, blue, gold, green } from './ink.js';

// The gallery simulates pigment on cream paper. Send pure colour codes
// to the panel's image loader, including along antialiased SVG edges.
const inks = [ink, paper, red, blue, gold, green].map(hex =>
  [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)));
const codes = [[0,0,0], [255,255,255], [255,0,0], [0,0,255], [255,255,0], [0,255,0]];

function separate(data) {
  for (let i = 0; i < data.length; i += 4) {
    let best = Infinity, colour = 0;
    for (let j = 0; j < inks.length; j++) {
      const rgb = inks[j];
      const distance = (data[i] - rgb[0]) ** 2 + (data[i+1] - rgb[1]) ** 2 + (data[i+2] - rgb[2]) ** 2;
      if (distance < best) {
        best = distance;
        colour = j;
        if (!distance) break;
      }
    }
    const code = codes[colour];
    data[i] = code[0];
    data[i+1] = code[1];
    data[i+2] = code[2];
  }
}

// Only the wordless SVGs are self-contained. No CSS, web fonts or frame
// are needed to reproduce the plate outside the document.
export async function panelPng(poster) {
  const svg = poster.querySelector('svg').cloneNode(true);
  const [width, height] = E1004.px;
  svg.setAttribute('width', width);
  svg.setAttribute('height', height);
  svg.setAttribute('shape-rendering', 'crispEdges');
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.fillStyle = poster.style.backgroundColor;
  ctx.fillRect(0, 0, width, height);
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
  separate(pixels.data);
  ctx.putImageData(pixels, 0, 0);
  return new Promise((resolve, reject) => canvas.toBlob(blob =>
    blob ? resolve(blob) : reject(new Error('PNG encoding failed')), 'image/png'));
}
