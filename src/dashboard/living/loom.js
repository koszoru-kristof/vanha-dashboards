import { ink, paper, blue, red, gold, green, path, rect, line, circle, group, repeat, print, clamp } from './ink.js';
import { season } from './season.js';

// A quarter turn always meets the next tile at the midpoint of the
// shared edge. Switching the turn reroutes two entire threads.
function tile(q, accent, thread, ground, width, bud) {
  const turn = 'M0 50A50 50 0 0 0 50 0';
  const band = line(turn,thread,width) + line(turn,ground,width*.46)
    + line(turn,accent,width*.26);
  const corners = band + group('translate(100 100) rotate(180)',band);
  if (!bud) return corners;
  const motif = [
    repeat(8, i => group(`rotate(${i*45})`,path('M0 0L-5 -14L0 -29L5 -14Z',accent))),
    repeat(4, i => group(`rotate(${i*90})`,circle(0,-14,12,thread))) + circle(0,0,9,accent),
    circle(0,0,27,accent) + circle(0,0,14,ground) + circle(0,0,8,thread),
    path('M-25 25Q-31 -25 25 -25Q29 28 -25 25Z',accent) + line('M-24 24L13 -12',ground,3),
  ][q];
  return corners + group('translate(50 50)',motif);
}

function render(ctx) {
  const s = season(ctx);
  const [colour, accent] = [[blue,red],[green,gold],[red,blue],[ink,red]][s.quarter];
  const ground = s.night ? ink : s.quarter === 3 ? gold : paper;
  const thread = s.night ? (s.quarter===3 ? gold : paper) : colour;
  const second = s.night && accent === blue ? gold : accent;
  const width = 17 + 27*clamp((s.price ?? 0)/22);
  const cols = [6,4,3,5][s.quarter], rows = Math.ceil(cols*4/3);
  const twist = s.flip*s.clock;
  const art = repeat(rows, row => repeat(cols, col => {
    const x = col-(cols-1)/2, y = row-(rows-1)/2;
    const wave = Math.sin(twist + x*(1+s.wind*3)) + Math.cos(y*1.65-twist);
    const turning = (wave > 0) !== Boolean((col+row)%2);
    const motif = Math.sin(x*2.7 + y*1.3 + twist*2) < .78-s.wind;
    const swapped = Math.hypot(x + Math.cos(twist), y + Math.sin(twist)) < .91+s.light*2;
    return group(`translate(${col*100} ${row*100}) rotate(${turning ? 90 : 0} 50 50)`,
      tile(s.quarter,swapped ? thread : second,swapped ? second : thread,ground,width,motif));
  }));
  const scale = 600/(100*cols);
  return print(rect(0,0,600,800,ground)
    + group(`translate(0 ${400-rows*scale*50}) scale(${scale})`,art),
  `${s.name} textile, ${s.wind > .6 ? 'strong wind' : 'light wind'}. ${s.price == null ? 'Prices unavailable' : width > 35 ? 'Thick bands for expensive electricity' : 'Light to moderate prices'}.`,ground);
}

export const loom = {
  id: 'loom', name: 'Day Loom', subject: 'Power, sun & wind',
  blurb: 'A new weave for every season. Wind turns the threads and higher electricity prices thicken them. A patch of reversed colours moves with the clock and grows in sunlight.',
  render,
};
