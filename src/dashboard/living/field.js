import { ink, paper, red, blue, gold, circle, group, repeat, print, pt, clamp } from './ink.js';
import { fox } from './fox.js';

// Sweep a stack of engraved oval plates around a closed path. Increasing
// Kp buckles the orbit, rotates the plates and pushes them out of plane.
function render(ctx) {
  const kp = ctx.kp;
  const energy = clamp((kp ?? 0) / 8);
  const folds = 2 + Math.floor(energy * 5);
  const bg = kp >= 5 ? ink : paper;
  const edge = kp >= 5 ? paper : ink;
  const accent = kp >= 5 ? gold : red;
  const n = 144;
  const plates = Array.from({length: n}, (_, i) => {
    const a = i / n * Math.PI * 2;
    const phase = a * folds + energy * 3;
    const radius = 158 + 62 * energy * Math.cos(phase);
    const x = radius * Math.cos(a), y = radius * 1.24 * Math.sin(a);
    const roll = a + .33 + energy * Math.sin(phase + .3);
    const depth = Math.sin(phase) * energy + .35 * Math.sin(a);
    const width = 87 + 22 * Math.sin(a + 1) + 10 * depth;
    const height = 37 + 15 * Math.cos(phase) + 25 * energy;
    const stroke = depth < -.37 ? blue : depth > .63 ? accent : edge;
    const ring = `<ellipse rx="${width}" ry="${height}" fill="${bg}" stroke="${stroke}" stroke-width="2.8"/>`;
    return { depth, art: group(`translate(${pt(x,y)}) rotate(${roll*180/Math.PI})`, ring) };
  });
  const art = group('translate(300 400) rotate(-17) scale(.86 .94)',
    circle(0, 0, 53 + energy*77, kp == null ? blue : red)
    + plates.sort((a,b) => a.depth - b.depth).map(p => p.art).join(''));
  const axis = repeat(2, i => group(`translate(300 ${i ? 754 : 46})`,
    circle(0, 0, 6, accent) + circle(-21, 0, 2.5, edge) + circle(21, 0, 2.5, edge)));
  const state = kp == null ? 'unavailable' : kp < 2 ? 'quiet' : kp < 5 ? 'moderate' : 'stormy';
  return print(art + axis, `Magnetic field, ${state}.`, bg);
}

export const field = {
  id: 'field', name: 'Field Lines', subject: 'Geomagnetic activity',
  blurb: 'A quiet magnetic field leaves a smooth orbit around the red core. As planetary Kp rises, the orbit buckles into folds. A dark ground marks a geomagnetic storm. Blue at the core means no reading.',
  credit: fox.credit,
  render,
};
