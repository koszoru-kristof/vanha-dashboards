import { facts, hm, rng } from '../posters/common.js';
import { moonLit, moonPhase } from '../bauhaus/bauhauskit.js';
import { ink, paper, blue, gold, path, line, circle, group, repeat, print, title, caps, pt } from './ink.js';

function star(x, y, size, colour) {
  return group(`translate(${x} ${y}) scale(${size})`,
    path('M0 -1Q.06 -.05 .7 0Q.06 .05 0 1Q-.06 .05 -.7 0Q-.06 -.05 0 -1', colour));
}

function fern(x, y, angle, scale, colour) {
  let leaves = '';
  for (let i = 0; i < 17; i++) {
    const t = i / 17, w = 1 - t ** 2;
    const pos = pt(93 * t * t, -350 * t);
    for (const sign of [-1, 1]) {
      leaves += group(`translate(${pos}) rotate(${28 * t}) scale(${sign * w} ${w})`,
        path('M0 0C11 -26 52 -28 67 -62Q62 -11 0 0', colour)
        + line('M0 0Q44 -24 54 -38', ink, 1.8));
    }
  }
  return group(`translate(${x} ${y}) rotate(${angle}) scale(${scale})`,
    line('M0 0Q0 -175 93 -350', colour, 4) + leaves);
}

function umbel(x, y, scale) {
  const rand = rng(x);
  return group(`translate(${x} ${y}) scale(${scale})`,
    line('M0 0Q42 117 20 320', paper, 3) + repeat(23, i =>
      group(`rotate(${(i - 11) * 7})`, line('M0 0V-75', paper, 1.4) +
        repeat(13, () => circle(rand() * 22 - 11, -68 - rand() * 19, 1 + rand() * 3, paper)))));
}

function render(ctx) {
  const f = facts(ctx), moon = moonPhase(f.now), rand = rng(241);
  const rise = f.sun ? hm(f.sun.rise) : '–', set = f.sun ? hm(f.sun.set) : '–';
  const phase = moon.name[0].toUpperCase() + moon.name.slice(1);
  let art = repeat(360, i => {
    const x = rand() * 600, y = rand() * 632;
    if (Math.hypot(x - 300, y - 288) < 201 || (y > 512 && x > 120 && x < 480)) return '';
    return i % 8 ? circle(x, y, rand() * 1.9, paper) : star(x, y, rand() * 14 + 5, gold);
  });
  art += repeat(120, i => group(`rotate(${3 * i} 300 288)`,
    line(`M300 117V${i % 5 === 0 ? 74 : 97}`, gold, i % 5 === 0 ? 2 : 1)))
    + circle(300, 288, 157, gold) + circle(300, 288, 154, ink)
    + circle(300, 288, 143, blue) + path(moonLit(300, 288, 143, moon.p), paper)
    + repeat(1400, () => {
      const a = rand() * 6.28, r = Math.pow(rand(), .36) * 141;
      return circle(300 + r * Math.cos(a), 288 + r * Math.sin(a), rand() * 1.65, ink);
    });
  // The lunar disc is surrounded by two mirrored banks of fern fronds.
  const bank = fern(52, 741, -19, 1.4, blue) + fern(65, 695, 14, .74, blue)
    + umbel(114, 494, .88) + fern(71, 805, -22, 1.18, paper)
    + fern(75, 814, 6, .62, gold) + fern(180, 846, 37, .56, blue);
  art += bank + group('translate(600 0) scale(-1 1)', bank)
    + star(300, 542, 20, gold) + title(300, 614, phase, 39, paper, 'middle')
    + caps(300, 659, `Sunrise   ${rise}`, 17, gold, 'middle')
    + caps(300, 693, `Sunset    ${set}`, 17, gold, 'middle');
  return print(art, `${phase}. Sunrise ${rise}. Sunset ${set}.`, ink);
}

export const nocturne = {
  id: 'nocturne', name: 'Nocturne', subject: 'Moon phase & sunlight',
  blurb: 'A botanical moon calendar. The cream crescent grows into a full disc and wanes again. Below it are the local times of first and last sunlight.',
  render,
};
