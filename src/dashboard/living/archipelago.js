import { facts, hm, int, rng, text, SERIF } from '../posters/common.js';
import { kind, isWet } from '../../weather.js';
import { sunAt } from '../bauhaus/bauhauskit.js';
import { ink, paper, red, blue, path, rect, line, circle, group, repeat, print, title, caps, pt, clamp } from './ink.js';

// The far shore is cut in one pass, the closer skerries in progressively
// coarser strokes. A single path per ridge, even for the spruce tips.
function shore(seed, left, right, base, top, size, colour) {
  const rand = rng(seed);
  let d = `M${left} ${base}`;
  for (let x = left; x < right; x += 2) {
    const y = top(x) - rand() * 5;
    const h = Math.min(1, (base - y) / 18) * size * (.2 + rand());
    d += `L${pt(x - 4, y)}`;
    for (let i = 1; i < 7; i++) {
      const w = h * .032 * (7 - i), v = y - h * i / 7;
      d += `L${pt(x - w, v + 3)} ${pt(x - w * .42, v - h * .09)}`;
    }
    d += `L${pt(x, y - h)} ${pt(x + .11 * h, y)}`;
  }
  return path(d + `L${right} ${base}Z`, colour);
}

// Tufts of windswept pine needles at the ends of bare, crooked boughs.
function crown(x, y, w, h, rand) {
  let d = '';
  for (let i = 0; i < w / 4; i++) {
    const u = rand() * 2 - 1, cx = x + w * u, cy = y - h * (1 - u * u) * rand();
    d += 'M' + pt(cx, cy + 10);
    for (let j = 0; j < 25; j++) {
      const a = j / 24 * Math.PI, r = (rand() + .6) * (j % 2 ? 8 : 15);
      d += 'L' + pt(cx - Math.cos(a) * r * 1.3, cy - Math.sin(a) * r);
    }
    d += 'Z';
  }
  return path(d, ink);
}

function pine() {
  const rand = rng(8894);
  return path(`M-8 721 Q18 632 34 568 L36 521 51 480 52 453 75 395 77 363 96 320 92 289
    112 258 103 291 106 323 89 366 88 394 71 449 72 478 53 531 53 570 37 620 43 703Z
    M85 371L111 343 150 328 167 293 156 332 117 351 81 393Z
    M60 447L103 410 151 395 183 378 144 402 105 418 58 469Z
    M42 539L94 497 167 483 202 458 171 488 96 505 50 554Z
    M39 578L2 532 -12 492 -9 526 40 595Z M58 500L26 428 -5 389 34 423 63 482Z
    M89 350L64 317 16 302 56 322 79 357Z`, ink)
    + line('M32 650L42 566 45 524 60 476 M66 470L63 449 80 397 M73 434L84 399 M89 370L99 322', paper, 2)
    + line('M94 502l30 -33 36 -14 M117 348l13 -43 M98 304l-29 -22 M125 408l22 -52 M167 487l51 -10 M42 570l28 -17 10 -16', ink, 4)
    + [[117,260,55,33], [38,299,55,39], [176,294,57,18], [140,320,36,13],
       [6,389,62,47], [177,375,67,26], [116,397,32,28], [196,460,60,21],
       [130,467,39,20], [5,520,48,30], [83,537,27,9]]
      .map(args => crown(...args, rand)).join('');
}

function sea(xSun, light, swell) {
  const rand = rng(321);
  let foam = '', gleam = '', cuts = '';
  for (let y = 444; y < 800; y += 1.8 + (y - 444) * .014) {
    const depth = (y - 444) / 355;
    for (let x = -20; x < 640;) {
      const len = (8 + 85 * rand()) * (1.3 - swell * .75);
      const h = (1 + depth * 5) * (.35 + rand()) * (.6 + swell);
      const wave = `M${pt(x, y + rand() * 3)}l${pt(len * .43, -h)} ${pt(len * .57, h * .85)} ${pt(-len * .61, h * .17)}Z`;
      if (Math.abs(x + len / 2 - xSun) < rand() * 110 + 8) gleam += wave;
      else if (rand() > depth * .77) foam += wave;
      else cuts += wave;
      x += len + rand() * (depth * 70 + 4);
    }
  }
  return rect(0, 444, 600, 356, blue) + path(cuts, ink) + path(foam, paper) + path(gleam, light);
}

function sailboat(wind) {
  return group(`translate(448 610)`, path('M-54 -12Q-6 -7 53 -16L40 0H-34Z', ink)
    + line('M-41 -8L33 -10', paper, 2)
    + group(`rotate(${wind * 7})`, line('M0 0V-130', ink, 3)
      + path('M-3 -124Q-43 -74 -55 -21L-4 -14Z', paper)
      + path('M3 -111Q36 -65 44 -26L3 -18Z', red)
      + path('M0 -130L-28 -126 0 -122Z', red))
    + path('M-56 4L57 3 19 7H-22ZM-23 13L29 10 48 14 -14 16Z M-35 22L33 19 -9 25Z', ink));
}

function render(ctx) {
  const f = facts(ctx), sun = sunAt(f), rand = rng(14);
  const dark = f.night, sky = dark ? blue : paper, type = dark ? paper : ink;
  const light = dark ? paper : red;
  const x = 382 + (sun.u ?? .6) * 54, y = dark ? 265 : 393 - sun.height * 114;
  const wind = clamp((f.wind ?? 0) / 17);
  let art = circle(x, y, dark ? 96 : 142, light);
  if (dark) art += repeat(84, () => circle(rand() * 600, rand() * 420, rand() * 1.5, paper));
  const first = f.fc.at(f.now);
  const wet = first && isWet(first);
  const snow = wet && kind(first.sym) === 'snow';
  const cloudy = first && !wet && kind(first.sym) === 'cloudy';
  if (cloudy) {
    // Broad, cut-paper banks cross the disc on an overcast day.
    const cloud = dark ? ink : blue;
    art += group('translate(0 203)', path('M147 13Q206 -16 267 1Q294 -40 357 -23Q411 -55 486 -18Q519 -29 623 3Z', cloud)
      + path('M274 26L535 14L474 26Z', cloud))
      + group('translate(55 310)', path('M90 10Q177 -24 223 -8Q267 -46 346 -22Q414 -31 484 6Z', cloud)
      + path('M194 21L424 15L284 26Z', cloud));
  }
  if (f.fog || wet) art += repeat(f.fog ? 38 : 10, () =>
    path(`M${pt(rand() * 410, rand() * 172 + 260)}l260 -5 -180 ${4 + rand() * 12}Z`, sky));
  art += group('translate(358 89) rotate(-8)', [[-40,18,.62],[0,0,1],[52,-24,.72],[76,12,.46],[118,-6,.56]]
    .map(([x,y,s]) => group(`translate(${x} ${y}) scale(${s})`,
      path('M-24 -6Q-10 -9 0 0Q8 -9 23 -10Q7 -4 0 6Q-11 -4 -24 -6', type))).join(''));
  art += shore(32, -4, 606, 444, x => 417 + 11 * Math.sin(x / 53) + 4 * Math.cos(x / 31), 10, dark ? ink : blue)
    + sea(x, light, wind)
    + shore(91, 314, 612, 465, x => 465 - (x - 314) * .26 + 5 * Math.sin(x / 25), 47, ink)
    + shore(9, -10, 248, 502, x => 412 + x * .37 - 8 * Math.sin(x / 24), 43, ink)
    + path('M294 468L600 464V482L503 475 558 473 421 474 470 469Z M0 501L280 504 128 509 213 518 0 515Z', ink)
    + sailboat(wind) + pine()
    + path('M0 612L97 628 151 674 230 687 308 742 354 748 430 800H0Z M460 800L532 765 600 753V800Z', ink)
    + path('M22 628L88 640 139 678 79 646Z M41 650L89 665 138 696Z M149 689L226 698 278 737 208 706Z M82 709L197 743 270 785Z M294 750L353 757 400 791Z', blue);
  art += repeat(65, () => {
    const x = rand() * 280, y = 635 + x * .49;
    return path(`M${pt(x,y)}q-2 -41 ${pt(rand() * 61 - 12, -rand() * 87)}q-22 25 -17 90Z`, ink);
  });
  if (wet) art += repeat(snow ? 640 : 365, () => {
    const x = rand() * 630, y = rand() * 815;
    if (y < 197 && x < 420) return '';
    if (snow) return circle(x, y, 1 + rand() * 2.5, dark || y > 410 ? paper : blue);
    return line(`M${pt(x,y)}l${pt(-18 * wind, 28)}`, y > 405 || dark ? paper : blue, 1.1);
  });

  const skyNote = f.out.state === 'dry' && Number.isFinite(f.wind)
    ? `${cloudy ? 'Overcast' : 'Wind'} ${int(f.wind)} m/s` : f.out.head;
  const event = f.sun && (f.now < f.sun.rise ? `Sunrise ${hm(f.sun.rise)}` : f.now < f.sun.set ? `Sunset ${hm(f.sun.set)}` : '');
  const detail = [skyNote, event].filter(Boolean).join('  ·  ');
  art += caps(38, 51, f.place, 18, type) + title(34, 142, int(f.temp) + '°', 103, type)
    + text(38, 180, detail, { family: SERIF, size: 18, fill: type, italic: true });
  return print(art, `${f.place}, ${int(f.temp)}°C. ${detail}`, sky);
}

export const archipelago = {
  id: 'archipelago', name: 'Archipelago', subject: 'Weather & daylight',
  blurb: 'The sun climbs until midday. Wind tilts the little boat and breaks up the reflection. At night, the bay turns blue.',
  render,
};
