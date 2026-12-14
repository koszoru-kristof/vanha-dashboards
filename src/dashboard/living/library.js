import { facts, dayStart, int } from '../posters/common.js';
import { isWet } from '../../weather.js';
import { ink, paper, red, blue, gold, green, path, rect, line, circle, group, repeat, print, title, caps, pt, clamp } from './ink.js';

function book(f, i, rows, high, middle) {
  const wet = rows.filter(isWet).length;
  const h = high == null ? 260 : 305 + 137 * clamp(.5 + (high - middle) / 14);
  const day = new Date(dayStart(f.now, i)).toLocaleDateString('en-GB', { weekday: 'long' });
  const colour = [red, gold, blue, green, paper, red, blue][i];
  const type = [gold,paper].includes(colour) ? ink : paper;
  const binding = repeat(i % 3 + 1, n => line(`M0 ${10 + n * 5}H70M0 ${h - 11 - n * 5}H70`, type, 2));
  let stamp = '';
  if (wet) {
    stamp = repeat(Math.min(3, wet), j => group(`translate(${35 + (j - (Math.min(3,wet)-1)/2) * 17} 98)`,
      path('M0 -16Q17 9 0 10Q-16 9 0 -16Z', type)));
  } else if (rows.length) {
    stamp = circle(35, 96, 9, type)
      + repeat(12, j => group(`rotate(${j * 30} 35 96)`, line('M35 83V75', type, 2)));
  }
  return group(`translate(${39 + i * 75} ${749 - h})`,
    rect(0, 0, 70, h, colour) + binding + title(35, 61, int(high) + '°', 28, type, 'middle')
    + stamp + group(`translate(44 ${h - 32}) rotate(-90)`, title(0, 0, day, 26, type))
    + (i === 0 ? path('M7 -7H27V27L17 20L7 27Z', ink) : ''));
}

function cat() {
  const head = path('M-65 -3L-69 -78L-26 -45Q0 -53 29 -41L68 -70L62 0C48 58 -59 63 -65 -3', ink)
    + path('M-59 -58L-42 -38L-55 -29Z M56 -52L42 -35L54 -23Z M-7 6H7L0 14Z', red)
    + line('M-40 -8Q-28 4 -14 -6M14 -6Q27 5 41 -8M0 13Q-4 23 -16 18M0 13Q4 23 14 19', paper, 3)
    + repeat(3, i => line(`M-39 ${6 + i * 5}L-93 ${-4 + i * 15}M39 ${6 + i * 5}L92 ${-4 + i * 15}`, paper, 2));
  return path('M76 242C55 197 109 78 250 83C371 88 372 166 410 207L402 255H125Q89 258 76 242Z', ink)
    + group('translate(363 207) rotate(9)', head)
    + path('M94 197C146 270 243 202 322 237L333 251H113Z', paper)
    + path('M93 185C139 256 238 192 301 233Q323 256 274 258L122 258Z', ink)
    + repeat(6, i => line(`M${145 + i * 22} 229l7 25`, blue, 6))
    + line('M365 251Q354 235 345 252M339 252Q334 235 326 252', paper, 2);
}

function render(ctx) {
  const f = facts(ctx);
  const forecasts = Array.from({ length: 7 }, (_,i) =>
    ctx.forecast.between(i ? dayStart(f.now,i) : f.now, dayStart(f.now,i + 1)));
  const highs = forecasts.map((rows,i) => i === 0 ? f.range?.max : rows.length ? Math.max(...rows.map(r => r.temp)) : null);
  const known = highs.filter(Number.isFinite);
  const middle = known.length ? (Math.min(...known) + Math.max(...known)) / 2 : 0;
  const art = repeat(14, i => rect(10 + i * 44, 0, 2, 275, green))
    + group('translate(479 132)', repeat(7, i => group(`rotate(${i * 22 - 60})`,
      path('M0 40Q-35 -26 0 -101Q25 -33 0 40Z', i % 2 ? green : ink))))
    + path('M430 148H553L533 268H451Z', blue)
    + repeat(4, i => line(`M${pt(437 + i * 4,168 + 20 * i)}h${107 - 8 * i}`, paper, 5))
    + cat() + rect(0, 256, 600, 544, ink)
    + rect(0, 257, 600, 22, red)
    + forecasts.map((rows,i) => book(f, i, rows, highs[i], middle)).join('')
    + rect(0, 749, 600, 51, paper)
    + caps(300, 781, f.place + '   /   ' + f.dayMonth, 15, ink, 'middle');
  return print(art, 'Seven daily highs and precipitation. ' +
    forecasts.map((rows, i) => `${new Date(dayStart(f.now,i)).toLocaleDateString('en-GB',{weekday:'long'})} ${int(highs[i])}°C, ${rows.length ? rows.filter(isWet).length + ' wet hours' : 'no forecast'}`).join(', '), gold);
}
export const library = {
  id: 'library', name: 'Seven Volumes', subject: 'The week ahead',
  blurb: 'Start at the bookmark for today. Taller books mean warmer highs. A sun means dry weather ahead. Drops count wet hours up to three. A missing symbol means no forecast.',
  render,
};
