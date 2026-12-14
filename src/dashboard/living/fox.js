import { rng, num } from '../posters/common.js';
import { ink, paper, red, blue, green, gold, path, circle, group, repeat, print, title, caps, pt } from './ink.js';

// The folded lower edge is continuous. Alternate long and short cuts to
// give the curtains a soft edge without adding inks to the display.
function ribbon(kp, offset, phase, colour, seed) {
  const rand = rng(seed);
  let rays = '', fringe = '';
  for (let x = -100; x < 640; x += 2.5) {
    const t = x / 80 + phase;
    const wave = Math.sin(t) + .42 * Math.sin(2.2 * t) + .22 * Math.cos(3 * t);
    const y = offset + wave * (24 + kp * 4) + x * .08;
    const length = (32 + kp * 21) * (1 + Math.cos(t) * .35) * (.6 + rand() * .65);
    const end = pt(length * .32, -length);
    rays += `M${pt(x,y)}l${end}l${pt(3 - length * .32, length)}Z`;
    if (rand() > .36) fringe += `M${pt(x,y)}l${pt(length * .11, -length * .34)}l${pt(1.7 - length * .11, length * .34)}Z`;
  }
  return path(rays, colour) + path(fringe, kp >= 5 ? gold : paper);
}

function fir(x, y, h, fill) {
  return group(`translate(${x} ${y}) scale(${h / 100})`,
    path('M-3 0V-18L-21 -10L-9 -36L-16 -31L-6 -57L-11 -54L0 -100L11 -54L6 -57L16 -31L9 -36L21 -10L3 -18V0Z', fill));
}

function sleepingFox() {
  const fur = repeat(14, i => group(`translate(${i * 13 + 233} ${496 - Math.sin(i / 14 * 3.14) * 32}) rotate(19)`,
    path('M0 0L-3 17 4 2Z', ink)));
  const face = path('M-92 20L-99 -83Q-48 -69 -31 -38Q6 -50 37 -37L95 -86L88 8L105 31Q56 24 8 89L-4 89Q-59 35 -108 31Z', red)
    + path('M-84 -61L-49 -35L-81 -14Z M75 -63L49 -31L75 -16Z', ink)
    + path('M-107 25Q-26 5 -1 75Q24 4 104 25Q61 56 10 92L-11 92Z', paper)
    + path('M-17 73Q0 66 16 73Q10 99 -5 92Z M-61 8Q-45 21 -27 6Q-41 31 -61 8 M24 7Q41 21 56 5Q42 29 24 7', ink);
  return path('M93 612C61 523 171 407 331 425C505 437 555 551 476 638L218 689Z', red)
    + fur + path('M104 631Q263 641 280 478Q323 597 418 576L396 653Z', ink)
    + path('M122 513C5 586 97 711 276 694Q456 701 538 567C469 601 392 552 311 610Q150 661 122 513Z', red)
    + path('M538 567C490 592 445 563 377 585L397 600L367 603L385 613L347 622L369 628L341 654L379 642L357 686Q472 661 538 567Z', paper)
    + group('translate(346 527) rotate(12)', face)
    + path('M119 549Q160 655 312 608Q142 684 119 549 M373 674Q252 702 181 670Q305 699 373 674', ink);
}

function render(ctx) {
  const rand = rng(2417);
  const kp = ctx.kp;
  const reading = Number.isFinite(kp) ? 'Kp ' + num(kp) : 'Kp unavailable';
  let art = repeat(220, i => {
    const x = rand() * 600, y = rand() * 460;
    if (i % 19) return circle(x, y, rand() * 1.65 + .3, paper);
    return group(`translate(${x} ${y})`, path('M0 -12Q0 0 8 0Q0 0 0 12Q0 0 -8 0Q0 0 0 -12', paper));
  });
  if (Number.isFinite(kp)) {
    art += ribbon(kp, 205, .2, green, 53) + ribbon(kp, 304, 3.4, blue, 94);
    if (kp >= 5) art += ribbon(kp, 395, .9, green, 72);
  }
  art += path('M0 410L145 340 350 437 484 352 600 395V800H0Z', blue)
    + path('M0 495Q268 361 600 445V800H0Z', paper)
    + repeat(95, i => {
      const x = i * 6.5;
      return fir(x, 476 - 55 * Math.sin(i / 40), 30 + rand() * 116, ink);
    })
    + path('M0 405Q230 375 600 378V508H0Z', ink)
    + path('M0 437Q300 484 600 386V800H0Z', paper)
    + path('M0 627Q115 590 559 548Q475 573 499 612L600 668Q400 730 77 688L155 669Z', blue)
    + sleepingFox()
    + caps(38, 754, 'Geomagnetic activity', 16)
    + title(560, 762, reading, kp == null ? 28 : 46, ink, 'end');
  return print(art, `Sleeping fox. Geomagnetic activity, ${reading}.`, ink);
}

export const fox = {
  id: 'fox', name: 'Foxfire', subject: 'Geomagnetic activity',
  blurb: 'A sleeping fox under a magnetic sky. The curtains grow taller with the planetary Kp index. At Kp 5 a third appears. Local visibility varies.',
  credit: { name: 'NOAA Space Weather Prediction Center', href: 'https://www.swpc.noaa.gov/products/planetary-k-index' },
  render,
};
