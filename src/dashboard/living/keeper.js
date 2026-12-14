import { facts, rng } from '../posters/common.js';
import { ink, paper, red, blue, gold, path, rect, line, circle, group, repeat, print, pt, clamp } from './ink.js';

function lighthouse(night, fog) {
  const rand = rng(465);
  return (night || fog ? path('M446 343L-10 198V330Z', night ? gold : paper) : '')
    + path('M409 515L432 353H462L480 510Z', paper)
    + path('M418 448L425 397H468L475 448Z M437 309V298H456V310Z', red)
    + path('M462 353L483 510H458V353Z M416 352L425 364H469L477 352Z', ink)
    + rect(427, 322, 40, 31, ink) + rect(433, 327, 27, 21, night || fog ? gold : paper)
    + line('M447 277V311M441 326V347M453 326V347M437 385V372M434 435V413M430 490V468', ink, 5)
    + path('M417 323L447 301L478 323Z', red) + circle(447, 279, 5, ink)
    + path('M277 578L329 534L352 536L401 483L453 495L466 485L527 513L568 512L600 478V640H265Z', ink)
    + repeat(58, () => {
      const x = 340 + rand()*280, y = 520 + rand()*35 + Math.max(0,414-x)*.47;
      return path(`M${pt(x,y)}l${pt(-12-rand()*45,12+rand()*22)}l16 -6Z`, rand() > .83 ? paper : blue);
    });
}

// A bank of carved lines rises into a breaking crest. The same curves
// flatten to long horizontal strokes as the wind dies.
function wave(x, y, width, height, face, cut, seed) {
  const rand = rng(seed);
  const pos = (u, v) => pt(x + u * width, y - v * height);
  const ridge = `M${pos(-1,.03)}C${pos(-.52,.04)} ${pos(-.29,1)} ${pos(.02,1)}Q${pos(.26,.99)} ${pos(.28,.65)}`;
  const fall = `C${pos(.08,.99)} ${pos(-.07,.23)} ${pos(.52,.05)}Q${pos(.76,-.05)} ${pos(1.1,.08)}`;
  const foam = height > 60 ? repeat(Math.round(height * .66), i => {
    const t = rand(), a = t * 2.98 - 1.53;
    const r = .215 + rand()**3*.14, dy = Math.sin(t*8) * .035;
    const u = .054 + Math.sin(a)*r, v = .77 + Math.cos(a)*r + dy;
    const size = (.9 + rand()**3 * 7) * Math.min(1.45,height/110);
    return i % 4 ? circle(x+width*u, y-height*v, size, paper)
      : path(`M${pos(u,v)}q${pt(size*4,-size*4)} ${pt(size*6,size)}q${pt(-size*2,-size*2)} ${pt(-size*6,size)}`, paper);
  }) : '';
  return path(ridge + fall + 'H800V870H-160Z', face)
    + repeat(16, i => {
      const t = (i+1)/17;
      return line(`M${pos(-1,.03-t*.16)}C${pos(-.48,.04-t*.3)} ${pos(-.31,1-t*.7)} ${pos(.02-t*.19,.98-t*.9)}`, cut, i%4 ? 1.7 : 4);
    })
    + line(ridge, paper, Math.min(14, height*.085))
    + line(`M${pos(.28,.65)}` + fall, paper, Math.min(6,height*.07))
    + repeat(8, i => {
      const t = i/8;
      return line(`M${pos(.16-t*.23,.66-t*.47)}Q${pos(.09-t*.17,.14-t*.32)} ${pos(1.05,-.035-t*.2)}`, cut, i%3 ? 2 : 4);
    }) + foam;
}

function render(ctx) {
  const f = facts(ctx);
  const power = clamp((f.wind ?? 0) / 16);
  const sky = f.night ? ink : f.wet || f.fog || f.sky === 'cloudy' ? blue : paper;
  const rand = rng(712);
  const snowy = f.sky === 'snow' || f.sky === 'sleet';
  const sunset = f.hour >= 16;
  const disk = f.night ? paper : sunset ? gold : red;
  const art = circle(190, 219, f.fog ? 78 : 134, disk)
    + (f.night ? circle(151, 185, 107, sky) : '')
    + repeat(24, i => {
      const y = 240 + rand()*177;
      return path(`M${pt(rand()*357 - 76,y)}l${pt(rand()*283, -3)}l-112 6Z`, i%4 ? sky : gold);
    })
    + (f.wet ? repeat(snowy ? 430 : 200, () => {
      const x = rand()*700, y = rand()*570;
      return snowy ? circle(x,y,rand()*3+1,paper) : line(`M${pt(x,y)}l${pt(-16*power-3,26+rand()*53)}`, paper, 1.6);
    }) : repeat(11, i => group(`translate(${pt(223+i*26, 179+41*Math.sin(i/2)+rand()*46)}) scale(${rand()*.84+.4})`,
      path('M-25 -9Q-14 -12 0 0Q12 -14 28 -12Q6 -4 1 7Q-9 -4 -25 -9', f.night ? paper : ink))))
    + rect(0, 481, 600, 319, blue)
    + repeat(460, () => {
      const y = 483 + rand()*320;
      const x = rand()*700-98;
      const glint = Math.abs(x-170) < (y-450)*.43;
      return path(`M${pt(x,y)}l${pt(rand()*93+9,-2)}l-21 5Z`, glint ? (rand()>.44 ? paper : gold) : ink);
    })
    + lighthouse(f.night, f.fog || f.wet)
    + (power < .18 ? '' : wave(481, 626, 500, 14+power*104, ink, blue, 91)
    + wave(110+power*137, 701, 430, 30+power*446, blue, paper, 410)
    + wave(566, 783, 620, 33+power*165, ink, blue, 38)
    + wave(93, 842, 460, 71+power*121, blue, paper, 35));
  const wind = f.wind == null ? 'Wind unavailable' : power < .2 ? 'Light wind' : power < .5 ? 'Breeze' : power < .8 ? 'Strong wind' : 'Gale';
  const easterly = ctx.direction != null && ctx.direction < 180;
  return print(easterly ? group('translate(600 0) scale(-1 1)', art) : art,
    `${wind}. ${f.sky ? f.word : 'Forecast unavailable'} at the lighthouse.`, sky);
}

export const keeper = {
  id: 'keeper', name: 'The Last Light', subject: 'Wind & weather',
  blurb: 'Local wind turns still water into breaking waves. Easterlies push the sea to the left, westerlies to the right. The beacon shines in darkness, fog, rain and snow.',
  render,
};
