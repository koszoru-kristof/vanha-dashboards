import { rng, smooth } from '../posters/common.js';
import { ink, paper, blue, red, gold, green, path, line, circle, group, repeat, print, pt, clamp } from './ink.js';
import { season, tau } from './season.js';
import { fox } from './fox.js';

function medusa(s, energy, seed, hue, accent, bg) {
  const rand = rng(seed);
  const lobes = [4, 7, 10, 6][s.quarter];
  const pulse = .9 + .2*Math.cos(s.clock*2 + seed);
  const threads = repeat(23, i => {
    const t = (i - 11)/11;
    const length = (247+rand()*152+energy*91)*(1-.45*Math.abs(t));
    const wave = rand()*tau + s.clock;
    const spine = Array.from({length: 34}, (_, k) => {
      const u = k/33;
      const bend = s.flip*s.wind*136*u*u;
      return [t*122*(1-.55*u) + Math.sin(wave+u*12)*u*24 + bend
        + Math.sin(u*7+s.clock)*42*u, length*u];
    });
    if (i%4) return line(smooth(spine), i%3 ? hue : paper, 1.65 + energy*1.6);
    // Ruffled ribbons between the filament-thin strands.
    const edge = spine.map(([x,y], k) => [x + (1-k/33)*(k%2 ? 23 : 8), y]);
    return path(smooth(spine) + smooth(edge.reverse()).replace('M','L') + 'Z', i%8 ? paper : accent);
  });
  const bell = path('M-159 1C-159 -201 159 -201 159 1Q0 68 -159 1Z', hue)
    + repeat(lobes+1, i => {
      const t = (2*i/lobes-1);
      return path(`M0 -146Q${pt(t*149,-137)} ${pt(t*151,3)}Q${pt(t*119,-114)} 0 -146`, bg);
    })
    + repeat(92, () => {
      const a = rand()*Math.PI, r = Math.sqrt(rand());
      return circle(143*r*Math.cos(a), -138*r*Math.sin(a), 1.4+rand()*3, paper);
    })
    + path('M-159 1Q-15 -59 159 1Q-5 80 -159 1Z', bg)
    + repeat(lobes, i => {
      const t = (i+.5)/lobes, x = t*304-152, y = 33*Math.sin(t*Math.PI);
      return group(`translate(${pt(x,y)}) rotate(${20-40*t}) scale(${9/lobes} 1)`,
        path('M-17 -10Q0 18 17 -10Q0 34 -17 -10', paper) + circle(0,-14,6,accent));
    });
  return threads + group(`scale(1 ${pulse})`, bell);
}

function render(ctx) {
  const s = season(ctx), energy = clamp((ctx.kp ?? 0)/8);
  const bg = s.night || s.wet ? ink : blue;
  const hue = [blue, s.night ? green : paper, gold, red][s.quarter];
  const colour = hue === bg ? paper : hue;
  const rand = rng(863);
  const depth = 234+106*s.light + 45*Math.sin(s.clock);
  const art = repeat(130 + Math.round(500*energy), i => {
    const x = 600*rand(), y = 800*rand();
    return i%19 ? circle(x,y,rand()*2.2+.65,i%4 ? paper : gold) :
      group(`translate(${pt(x,y)}) scale(${.38+rand()})`,path('M0 -12Q1 0 9 0Q0 0 0 12Q0 0 -9 0Q-1 0 0 -12',gold));
  }) + [[80,139,.29],[498,499,.41],[524,90,.23],[96,610,.5],[332,59,.18],[188,464,.18]]
    .slice(0, 1+Math.round(energy*5)).map(([x,y,size],i) =>
      group(`translate(${pt(x+19*Math.sin(s.clock+i),y+46*Math.cos(s.clock+i))}) rotate(${s.flip*12}) scale(${size})`,
        medusa(s,energy,i+15,i%2 ? colour : paper,gold,bg))).join('')
    + group(`translate(${pt(285-41*s.flip*s.wind+38*Math.cos(s.clock),depth)}) rotate(${s.flip*(7+13*s.wind)}) scale(${.91+.26*s.longDay})`,
      medusa(s,energy,3,colour,s.night ? gold : red,bg));
  return print(art, `${s.name} jellyfish drifting ${s.flip < 0 ? 'left' : 'right'}. ${ctx.kp == null ? 'Magnetic activity unavailable' : energy > .6 ? 'Strong magnetic activity' : 'Low to moderate magnetic activity'}.`,bg);
}

export const lanterns = {
  id: 'lanterns', name: 'Drifting Lanterns', subject: 'Magnetism, sun & wind',
  blurb: 'A new species each season. The jellyfish dive in bright light and trail their ribbons downwind. Higher planetary Kp brings more companions and sparks.',
  credit: fox.credit, render,
};
