import { num, rng } from '../posters/common.js';
import { ink, paper, red, green, gold, path, circle, group, repeat, print, title, caps, pt, clamp, line } from './ink.js';

function wing() {
  const feathers = repeat(14, i => {
    const length = 179 - i * 6;
    return group(`rotate(${i * 4.8 - 52})`,
      path(`M0 0Q-25 -85 -6 -${length}Q4 -${length + 30} 10 -${length}Q19 -88 0 0`, ink)
      + line(`M0 -46L0 -${length - 4}`, paper, 1.5));
  });
  const coverts = repeat(13, i => group(`rotate(${i * 5 - 59})`,
    path('M0 0Q-26 -45 -16 -101Q-8 -123 6 -105Q15 -68 0 0Z', paper)
    + line('M-16 -104Q-19 -83 -16 -69', ink, 1.6)));
  return feathers + coverts;
}

function crane(x, y, s, tilt, flip) {
  const body = path('M-104 21Q-41 -37 36 -11C124 16 136 -44 192 -44L207 -27C143 -35 134 16 42 21Q-25 46 -104 21Z', paper)
    + path('M65 6Q109 16 160 -25Q194 -56 214 -28Q196 -18 180 -22Q105 28 65 6Z', ink)
    + path('M180 -37Q197 -54 212 -32Z', red)
    + circle(200, -30, 2.5, paper)
    + path('M210 -32L272 -25L207 -23Z', ink);
  return group(`translate(${x} ${y}) scale(${flip * s} ${s}) rotate(${tilt})`,
    line('M-30 11L-232 23L-265 17M-42 14L-222 32L-252 30', ink, 4)
    + group('translate(-14 13) rotate(-52) scale(.8 .78)', wing())
    + body + group('translate(13 7) rotate(5) scale(1 1.08)', wing())
    + path('M-80 17Q-14 40 34 -3L19 -15Q-27 -25 -80 17Z', paper));
}

function render(ctx) {
  const wind = ctx.forecast.at(ctx.nowMs)?.wind;
  const dir = Number.isFinite(ctx.direction) ? ctx.direction : null;
  const flip = dir != null && dir < 180 ? -1 : 1;
  const strength = clamp((wind ?? 0) / 18);
  const from = dir == null ? 'Direction unavailable' : 'From ' +
    ['N','NE','E','SE','S','SW','W','NW'][Math.round(dir / 45) % 8];
  const rand = rng(33);
  let art = circle(300, 311, 238, gold)
    + repeat(72, i => group(`rotate(${i * 5} 300 311)`,
      line('M300 61v' + (i % 9 ? -6 : -20), paper, i % 9 ? 1.5 : 4)));
  if (dir != null) art += group(`rotate(${dir} 300 311)`, circle(300, 57, 16, paper) + circle(300, 57, 12, red));
  art += crane(300 + 99 * flip, 186, .41, -12, flip)
    + crane(300, 355, .94, -8, flip)
    + crane(300 - 34 * flip, 505, .46, -8, flip);
  const reeds = repeat(48, () => {
    const x = rand() * 750 - 80;
    const h = 70 + rand() * 120 + Math.abs(x - 300) * .19;
    const bend = (25 + strength * 112) * (rand() * .45 + .75) * flip;
    const end = pt(x + bend, 811 - h);
    return path(`M${pt(x,810)}Q${pt(x + 4, 810 - h * .54)} ${end}Q${pt(x + 12,810 - h * .54)} ${pt(x + 6,810)}`, ink)
      + group(`translate(${end}) rotate(${flip * (20 + strength * 37)})`,
        path('M0 6Q-15 -15 0 -59Q12 -27 0 6', ink));
  });
  art += reeds + path('M0 634Q316 569 600 660V800H0Z', ink)
    + title(30, 744, num(wind) + ' m/s', 70, paper)
    + caps(563, 689, from, dir == null ? 12 : 20, gold, 'end')
    + caps(565, 744, ctx.place.name, 15, paper, 'end');
  return print(art, `Wind ${num(wind)} m/s. ${from}.`, green);
}
export const wind = {
  id: 'wind', name: 'Windborne', subject: 'Wind speed & direction',
  blurb: 'The red bead marks where the wind comes from, with north at the top. The cranes follow its east–west drift and the reeds bow further in stronger winds.',
  render,
};
