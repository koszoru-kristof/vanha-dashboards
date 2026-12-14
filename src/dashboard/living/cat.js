import { facts, rng } from '../posters/common.js';
import { ink, paper, red, blue, gold, green, path, rect, line, circle, group, repeat, print, pt, clamp } from './ink.js';

function face(x, y, tilt, asleep, gaze) {
  const cheek = path('M-80 -12Q-90 -46 -86 -97Q-42 -82 -28 -55Q-7 -61 19 -56Q41 -82 75 -95Q83 -58 77 -20C116 84 -95 104 -80 -12', ink)
    + path('M-78 -85L-49 -58L-71 -50ZM49 -60L68 -82L69 -52Z', red)
    + path('M-9 12Q0 8 10 12L0 21Z', red)
    + line('M0 21Q-4 34 -15 29M0 21Q6 35 17 28', paper, 2.4);
  const half = flip => group(`scale(${flip} 1)`,
    (asleep ? line('M15 -8Q35 11 57 -13', paper, 4)
      : path('M14 -7Q22 -31 58 -19Q51 11 14 -7', gold)
      + group(`translate(${36 + flip * gaze} -11) rotate(7)`, path('M0 -12Q10 1 0 12Q-10 -1 0 -12', ink)))
    + line('M43 14Q76 8 133 1M45 21Q76 20 123 26M40 27Q78 33 104 48', paper, 2.2)
    + circle(23, 12, 1.8, paper) + circle(29, 17, 1.7, paper) + circle(21, 21, 1.6, paper));
  return group(`translate(${x} ${y}) rotate(${tilt})`, cheek + half(1) + half(-1));
}

function cat(pose, gaze) {
  const toes = 'M0 0q1 -14 10 -16M13 0q0 -9 8 -13';
  if (pose === 'curled') return path('M74 517C66 410 197 327 347 337C556 347 586 581 460 632C299 702 86 635 74 517', ink)
    + path('M491 424C630 677 178 728 106 568Q80 523 110 502Q144 487 158 550C186 640 556 651 491 424', ink)
    + line('M302 433C429 432 453 586 309 578M123 557C200 677 541 610 493 462', paper, 3.5)
    + face(207, 492, 17, true, gaze);
  if (pose === 'stretched') return path('M128 450C244 439 242 511 366 474C458 447 544 455 529 549C524 605 452 608 339 578C266 561 186 624 105 552Z', ink)
    + path('M242 506C278 595 117 608 114 698C102 737 46 721 71 659Q90 589 165 524M420 545Q509 554 590 626Q633 691 553 657Q460 600 368 583', ink)
    + path('M459 513C567 410 454 293 381 351C359 374 380 405 409 385C463 371 462 451 395 489', ink)
    + line('M119 654Q167 590 263 565M491 588Q426 544 393 546M83 716q-6 -15 10 -25M99 716q-2 -10 8 -20', paper, 3)
    + face(145, 520, -19, true, gaze);
  return path('M158 581C170 491 229 452 225 282L342 254C334 401 463 423 441 562Q434 605 402 615H231Q150 628 158 581', ink)
    + path('M374 573C530 609 530 501 454 406C410 350 406 301 438 276C461 258 484 282 464 304Q436 337 489 389C621 543 513 647 375 613', ink)
    + path('M213 561Q154 650 236 637H324Q386 640 336 573Z', ink)
    + path('M235 320Q251 463 272 481L291 383L316 422L327 339Z', paper)
    + line('M221 632Q210 606 241 601L226 484M273 631L283 511M346 625Q345 596 322 602L338 484M358 553Q331 474 406 478', paper, 3)
    + group('translate(233 636)', line(toes, paper, 2.8))
    + group('translate(298 636)', line(toes, paper, 2.8))
    + face(272, 281, -8, false, gaze);
}

function render(ctx) {
  const f = facts(ctx), rand = rng(83);
  const t = ctx.device('climate.living')?.temperature;
  const lit = ctx.device('light.living')?.on;
  const pose = t < 21 ? 'curled' : t >= 23 ? 'stretched' : 'sitting';
  const night = f.night;
  const sky = night ? ink : f.wet || f.fog || f.sky === 'cloudy' ? blue : gold;
  const sx = 185 + 225 * clamp((f.hour - 7) / 12);
  const window = path('M77 560V276A223 223 0 0 1 523 276V560Z', paper)
    + path('M91 550V276A209 209 0 0 1 509 276V550Z', sky)
    + circle(sx, 205, 56, night ? paper : f.wet ? paper : red)
    + (night ? circle(sx + 25, 187, 44, ink) : '')
    + path('M91 388Q150 267 298 373Q405 445 509 282V550H91', night ? blue : green)
    + path('M91 429Q250 514 509 314V550H91Z', night ? green : blue)
    + repeat(f.wet ? 130 : night ? 45 : 0, () => {
      const x = rand()*393 + 108, y = 93 + rand()*346;
      if (y < 275 && Math.hypot(x-300,y-275) > 180) return '';
      return f.wet && f.temp > 1 ? line(`M${pt(x,y)}l-8 22`, paper, 2.5) : circle(x,y,rand()*3+1,paper);
    })
    + rect(91, 265, 418, 12, paper) + rect(294, 62, 12, 500, paper);
  const lamp = line('M110 0V127', ink, 5) + circle(110, 142, 41, lit ? paper : ink)
    + path('M22 146Q20 78 110 78T198 146Z', lit ? ink : red)
    + rect(99, 60, 22, 21, ink) + rect(22, 146, 176, 6, ink)
    + (lit ? repeat(9, i => group(`rotate(${i * 17 - 68} 110 147)`, line('M110 203V227', paper, 4))) : '');
  const spray = line('M560 482Q507 333 591 147', ink, 5)
    + repeat(8, i => {
      const t = i / 8;
      return group(`translate(${pt(560-106*t+137*t*t,482-298*t-37*t*t)}) rotate(${i*5-15}) scale(${i%2 ? 1 : -1} 1)`,
        path('M0 0Q-2 -58 84 -75Q81 -6 0 0', i%2 ? ink : green) + line('M2 -1Q46 -40 72 -61', paper, 2.5));
    });
  const cloth = path('M0 512L600 488V800H0Z', red)
    + repeat(9, j => group(`translate(${j*83-38} 0) rotate(8 0 640)`,
      path('M-9 502H0L13 811H-18Z', gold) + line('M28 504V805', paper, 4)))
    + repeat(4, i => line(`M0 ${563+i*72}l600 -26`, paper, 3));
  const vase = path('M532 426H591L582 460Q650 539 591 568H527Q475 532 539 460Z', paper)
    + line('M531 436H591M533 450H588M511 505L535 532L557 492L580 532L605 497', blue, 7);
  const art = window + lamp + spray + cloth + vase + cat(pose, sx > 300 ? 6 : -6);
  return print(art, `A black cat ${pose} by the window. ${t == null ? 'Temperature unavailable' : pose === 'curled' ? 'Cool' : pose === 'sitting' ? 'Comfortable' : 'Warm'} in the living room. Lamp ${lit ? 'on' : 'off'}.`, night ? blue : lit ? gold : paper);
}

export const catPrint = {
  id: 'cat', name: 'The Warmest Seat', subject: 'Living room & light',
  blurb: 'The cat curls up in a cool room, sits upright when comfortable and stretches out in warmth. The pendant follows the simulated living room light. Try changing it in Across the Street.',
  render,
};
