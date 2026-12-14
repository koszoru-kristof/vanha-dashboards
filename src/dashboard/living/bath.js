import { rng } from '../posters/common.js';
import { ink, paper, red, blue, gold, green, path, rect, line, circle, group, repeat, print, pt, clamp } from './ink.js';

function swan() {
  const body = 'M-97 -39C-54 -6 -37 -69 27 -36L51 -21C83 -14 59 -51 48 -78C28 -132 77 -153 99 -123L94 -109C40 -131 99 -53 97 -26C96 9 -67 9 -83 -16Z';
  const wing = 'M-101 -70C-66 -42 -4 -66 36 -20C-4 -1 -70 -9 -101 -70Z';
  const plumage = line(body + wing, blue, 6) + path(body, paper) + path(wing, paper)
    + path('M-80 -43Q-46 -15 29 -21Q-41 -11 -80 -43M-53 -44Q-26 -34 4 -36Q-25 -29 -53 -44', blue)
    + path('M93 -128L100 -123L100 -114L92 -109L88 -120Z', ink)
    + path('M100 -121L119 -106L98 -111Z', red)
    + circle(84, -122, 3.4, ink);
  return plumage + line('M-132 1H134M-105 9H75M87 9h19M-61 18H39', paper, 3.4);
}

function render(ctx) {
  const humidity = ctx.device('climate.bathroom')?.humidity;
  const level = clamp(((humidity ?? 48) - 30) / 55);
  const surface = Math.round(704 - 391 * level);
  const rand = rng(88);
  const warmth = ctx.device('climate.bathroom')?.temperature;
  const wall = warmth >= 25 ? red : warmth < 23 ? green : gold;
  const trim = wall === red ? gold : red;
  const columns = repeat(2, i => group(i ? 'translate(600 0) scale(-1 1)' : 'translate(0 0)',
    path('M0 690V211C87 245 125 314 125 394V770Z', ink)
    + path('M0 299Q63 317 63 412V665L0 625Z', blue)
    + path('M67 356H134V688H67Z', paper)
    + rect(70, 355, 23, 354, trim)
    + rect(54, 346, 91, 14, paper) + rect(61, 360, 77, 9, ink)
    + line('M101 378V689M116 378V689', wall, 5)
    + path('M0 629L152 567V690H0Z', trim)));
  const art = path('M120 603V277A180 180 0 0 1 480 277V603Z', ink)
    + path('M161 580V296A146 146 0 0 1 453 296V580Z', paper)
    + circle(311, 275, 84, trim)
    + path('M161 370Q270 267 453 421V555H161Z', green)
    + path('M161 421Q268 436 453 323V542H161Z', blue)
    + path('M224 494V369A76 76 0 0 1 376 369V494H341V369A41 41 0 0 0 259 369V494Z', wall)
    + rect(258, 390, 84, 105, ink)
    + columns
    + repeat(14, i => {
      const w = 45 + 5.2*i + .83*i*i, y = 418 + 10*i + .97*i*i;
      return rect(300-w, y, w*2, 20+2*i, ink)
        + path(`M${pt(300-w,y)}h${w*2}l${pt(i*1.6+6,i*.85+5)}H${300-w-i*1.6-6}Z`, paper);
    })
    + rect(0, surface, 600, 800-surface, blue)
    + repeat(360, () => {
      const x = rand()*689-89, y = surface + rand()*(800-surface);
      const column = Math.abs(x+27-300) > 160;
      const colour = column ? (rand() > .5 ? wall : ink) : Math.abs(x+27-300) < 70 ? paper : ink;
      return path(`M${pt(x,y)}l${pt(25+rand()*65,-1.7)}l${pt(-22-rand()*45, 2+rand()*5)}Z`, colour);
    })
    + line(`M0 ${surface}H600`, paper, 4)
    + group(`translate(${185 + level*231} ${surface+60}) scale(${1+level*.24})`, swan());
  const status = humidity == null ? 'unavailable' : level < .24 ? 'low' : level < .58 ? 'moderate' : 'high';
  return print(art, `A swan in the bathhouse. Bathroom humidity is ${status}.`, wall);
}

export const bath = {
  id: 'bath', name: 'The Bathhouse', subject: 'Bathroom humidity & warmth',
  blurb: 'As the simulated bathroom gets humid, the swan floats up the steps until the pool swallows the colonnade. Warmth turns the walls from green through ochre to red.',
  render,
};
