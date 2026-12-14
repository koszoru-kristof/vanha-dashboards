import { band } from '../../prices.js';
import { HOUR, rng } from '../posters/common.js';
import { ink, paper, red, blue, gold, green, path, line, circle, group, repeat, print, pt, clamp } from './ink.js';

// Draw the whole flock on one plate. Each bird is two swept wings, with
// a common local heading along the spine of the murmuration.
function flock(price, trend) {
  const rand = rng(65);
  const load = clamp((price + 2) / 32);
  const count = 6 + Math.round(1960 * load ** 2);
  const spine = t => 272 - trend * 208 * (t - .5)
    + (45 + 61 * load) * Math.sin(t * 7 - 2 + load * 4);
  return path(repeat(count, i => {
    const t = (i + rand()) / count;
    const spread = Math.sin(t * Math.PI) ** .65 * (20 + load * (74 + 50 * Math.cos(t * 11)));
    const offset = (rand() + rand() + rand() - 1.5) * spread;
    const x = 26 + 559 * t + offset * .42, y = spine(t) + offset;
    const slope = (spine(t + .01) - spine(t)) / 9;
    const size = (1.6 + rand() ** 3 * 4.2) * (1.2 - .37 * load) + 52 / count;
    const flap = (rand() - .28) * 1.9;
    return `M${pt(x,y)}
      q${pt(-size*.68,-size*(flap+slope*.5))} ${pt(-size*1.6,-size*(flap+slope))}
      q${pt(size,-size*.5)} ${pt(size*1.6,size*(flap+slope-.43))}
      q${pt(size*.7,size*(slope-flap-.55))} ${pt(size*1.6,size*(slope-flap+.43))}
      Q${pt(x+size*.7,y-size*(flap-slope*.4))} ${pt(x,y+.35*size)}Z`;
  }), ink);
}

function cypress(x, y, s, colour) {
  const rand = rng(x);
  const side = sign => repeat(32, i => {
    const t = sign === 1 ? i / 32 : 1 - i / 32;
    return 'L' + pt((Math.sin(t * Math.PI) ** .57 * (10 + 5*t) + rand()*3)*sign, -148 + t*133);
  });
  return group(`translate(${x} ${y}) scale(${s})`, line('M0 2V-46', colour, 5)
    + path('M0 -152' + side(1) + side(-1) + 'Z', colour)
    + path('M-2 -18L-6 -66L-3 -57L-4 -105Z', green));
}

function render(ctx) {
  const price = ctx.prices.at(ctx.nowMs);
  const later = ctx.prices.at(ctx.nowMs + 3 * HOUR);
  const trend = price == null || later == null ? 0 : clamp(.5 + (later - price) / 16) * 2 - 1;
  const rate = band(price);
  const sun = { cheap: gold, normal: red, dear: paper }[rate] ?? blue;
  const rand = rng(983);
  const art = circle(371, 231, 141, sun)
    + (price == null ? '' : flock(price, trend))
    + path('M0 454Q121 384 226 457T600 418V800H0Z', blue)
    + path('M0 488Q155 425 320 500Q496 554 600 449V800H0Z', green)
    + repeat(16, i => line(`M0 ${487+i*6}Q137 ${425+i*9} 307 ${500+i*3}`, gold, 2.4))
    + cypress(374, 521, .55, ink) + cypress(400, 516, .84, ink)
    + path('M406 514V481L426 461L447 480V515Z', paper)
    + path('M426 461H476L496 481H444Z', red)
    + path('M445 481H496V522H445ZM421 515V489H429V515', ink)
    + line('M457 492v7M466 492v7M476 492v7', gold, 4)
    + cypress(511, 516, .65, ink) + cypress(539, 532, .44, ink)
    + path('M0 563Q251 536 367 512Q509 482 600 526V800H0Z', gold)
    + repeat(47, i => {
      const x = 22 + i*13;
      return path(`M${pt(449 + (x-449)*.32, 513 + rand()*11)}Q${pt(x, 567)} ${pt(x*1.7-370,715)}
        Q${pt(x+22, 561)} ${pt(456+(x-449)*.32,515)}`, red);
    })
    + path('M0 525C148 510 371 665 600 594V800H0', green)
    + repeat(27, i => line(`M0 ${533+i*10}C133 ${521+i*13} 351 ${668+i*7} 600 ${604+i*13}`, ink, 4))
    + cypress(64, 570, 1.36, ink) + cypress(108, 589, 1.14, ink) + cypress(146, 609, .81, ink)
    + path('M0 720C204 618 453 711 600 547V800H0', ink)
    + repeat(20, i => line(`M0 ${730+i*13}C191 ${629+i*14} 456 ${720+i*9} 600 ${564+i*11}`, paper, 2.2));
  const status = price == null ? 'Electricity price unavailable' : price < 0 ? 'Negative electricity price' :
    `${{cheap:'Low', normal:'Moderate', dear:'High'}[rate]} electricity price`;
  return print(art, status + (later == null || price == null ? '.' :
    `, ${trend > .2 ? 'rising' : trend < -.2 ? 'falling' : 'steady'} over three hours.`), rate === 'dear' ? red : paper);
}

export const murmuration = {
  id: 'flock', name: 'Murmuration', subject: 'Electricity price',
  blurb: 'A few birds cross the valley when power is cheap. As prices climb they gather into a dark ribbon. The whole sky turns red at peak rates. An empty sky means the price is missing.',
  render,
};
