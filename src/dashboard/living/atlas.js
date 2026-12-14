import { smooth } from '../posters/common.js';
import { ink, paper, blue, red, gold, green, path, line, circle, group, repeat, print, clamp } from './ink.js';
import { season, tau } from './season.js';
import { fox } from './fox.js';

// Closed contour through a set of polar samples. The same harmonic
// field runs through all levels, with a different phase at each depth.
function island(s, magnetic, price, phase, size, base, vein, core) {
  const count = 20 + Math.round(21*s.wind);
  const lobes = [6, 4, 2, 3][s.quarter];
  const last = Math.floor((.91-price*.52)*count)+1;
  return repeat(last+1, i => {
    const t = i/count;
    const points = Array.from({length: 68}, (_,j) => {
      const a = j*tau/68;
      const fluted = Math.cos(lobes*a + phase + t*.8);
      const tide = Math.sin(a*2 - s.clock + t*.94);
      const ripple = Math.sin(a*11+phase*2+t*1.3);
      const r = size*(1-.83*t)*(1+.16*fluted + .2*tide + magnetic*.1*ripple);
      return [r*Math.cos(a) + size*t*.06*Math.cos(phase), r*Math.sin(a)*1.13 + size*t*.09*Math.sin(phase)];
    });
    const ring = smooth([...points, points[0]]) + 'Z';
    if (!i) return path(ring,base) + line(ring,vein,3);
    if (i === last) return path(ring,core);
    return line(ring,vein,i%7 === 0 ? 4.1 : 1.9);
  });
}

function render(ctx) {
  const s = season(ctx), energy = clamp((ctx.kp ?? 0)/8);
  const cost = clamp((s.price ?? 0)/24);
  const [base, vein, core] = [
    [blue,paper,ink], [green,paper,gold], [gold,ink,red], [red,paper,ink],
  ][s.quarter];
  const bg = s.night ? ink : paper;
  const phase = s.clock + s.quarter*Math.PI/2;
  const islands = [
    [78,98,173], [509,726,207], [582,229,125], [52,623,138],
    [296+77*Math.sin(phase),385+104*Math.cos(phase),235],
  ];
  const art = islands.map(([x,y,r],i) => {
    const angle = phase + 1.9*i;
    const main = i === islands.length-1;
    return group(`translate(${x} ${y}) rotate(${angle*57.3*s.flip})`,
      island(s,energy,cost,angle,r,main ? base : bg, main ? vein : s.night ? paper : base,
        s.price == null ? bg : main ? core : base));
  }).join('') + circle(76+s.arc*448, 254-151*s.height, 45+s.longDay*14, s.night ? paper : ink);
  return print(art,`${s.name} contour study. ${s.price == null ? 'No price reading' : cost > .62 ? 'Large cores, expensive electricity' : 'Small to medium cores'}.`,bg);
}

export const atlas = {
  id: 'atlas', name: 'Uncharted', subject: 'Power, wind & magnetism',
  blurb: 'Islands drift around the clock. Each season cuts a different coastline. Wind packs the contours closer, magnetic activity wrinkles the edges and expensive hours expand the solid cores.',
  credit: fox.credit, render,
};
