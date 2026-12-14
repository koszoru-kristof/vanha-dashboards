import { hm } from '../posters/common.js';
import { ink, paper, red, blue, gold, path, rect, line, circle, group, repeat, print, title, caps, clamp } from './ink.js';

function city(now) {
  const d = new Date(now);
  const tower = rect(43, 230, 82, 221, ink) + rect(56, 205, 56, 27, ink)
    + path('M53 205Q84 148 115 205Z', ink) + rect(83, 163, 2, 30, ink)
    + circle(84, 267, 29, paper)
    + [d.getHours() * 30 + d.getMinutes() / 2, d.getMinutes() * 6].map((deg,i) =>
      group(`rotate(${deg} 84 267)`, line(`M84 268v-${i ? 23 : 15}`, ink, 4))).join('')
    + repeat(6, i => rect(55 + i * 10, 314, 3, 92, red));
  function dome(x, y, s) {
    return group(`translate(${x} ${y}) scale(${s})`,
      rect(-43, 0, 86, 85, paper) + path('M-51 1C-44 -12 -48 -42 -10 -54H10C48 -42 44 -12 51 1Z', blue)
      + rect(-10, -70, 20, 19, ink) + circle(0, -72, 10, blue)
      + line('M0 -99V-75M-8 -91H8', ink, 3)
      + repeat(5, i => rect(i * 16 - 35, 10, 7, 27, ink)));
  }
  return group('translate(0 13)', tower) + dome(445, 247, 1.03) + dome(352, 301, .51) + dome(538, 301, .51)
    + rect(319, 329, 254, 99, paper)
    + path('M357 337L445 286L533 337Z', ink) + path('M380 331L445 294L510 331Z', paper)
    + repeat(12,i => rect(340 + i * 18, 344, 6, 73, blue))
    + path('M0 389L140 343H220V382H253V356L311 373V410H535L600 378V505H0Z', blue)
    + repeat(20, i => rect(6 + i * 31, 398, 11, 18, ink));
}

function carriage(x, cab, name) {
  let s = path(cab
    ? 'M0 0H120Q144 1 152 22L172 67Q178 94 157 97H0Z'
    : 'M0 0H157V97H0Z', paper);
  s += rect(0, 71, 155, 9, red) + rect(0, 84, 151, 3, red)
    + repeat(cab ? 3 : 5, i => rect(7 + i * 28, 17, 24, 34, blue))
    + rect(38, 12, 31, 77, ink) + rect(44, 18, 19, 34, blue)
    + circle(33, 99, 10, ink) + circle(130, 99, 10, ink);
  if (cab) {
    s += path('M105 11H145L166 57H105Z', ink) + circle(160, 73, 7, gold)
      + title(127, 44, name, 29, paper, 'middle');
  }
  return group(`translate(${x} 0)`, s);
}

function render(ctx) {
  const { departures, nowMs } = ctx;
  const next = departures?.[0];
  const minutes = next && Math.ceil((next.time - nowMs) / 60000);
  const advance = next ? 1 - clamp(minutes / 18) : 0;
  let art = rect(0, 0, 600, 560, red) + circle(385, 303, 203, gold)
    + caps(34, 49, 'From Leppävaara', 17, paper) + title(26, 154, 'Helsinki', 129, paper)
    + city(nowMs)
    + path('M0 395L600 509V616H0Z', ink);
  const track = line('M-40 115H690M-40 125H690', paper, 4)
    + repeat(15, i => line(`M${i * 50} 129l-24 47`, blue, 6));
  const train = next ? group(`translate(${128 + 209 * advance} 0)`,
    carriage(-486, false) + carriage(-324, false) + carriage(-162, false) + carriage(0, true, next.line)) : '';
  art += group('translate(0 410) rotate(10)', track + train)
    + rect(0, 620, 600, 180, paper);
  if (next) {
    art += title(26, 722, hm(next.time), 85)
      + caps(34, 755, `Line ${next.line}  ·  ${minutes} min`, 17, red)
      + departures.slice(1).map(({line, time},i) =>
        caps(563, 689 + i * 50, line + '    ' + hm(time), 24, ink, 'end')).join('');
  } else {
    art += title(300, 715, departures ? 'No trains in the next 90 min' : 'Timetable unavailable', 34, ink, 'middle');
  }
  art += caps(300, 784, ctx.scenario ? 'Simulated departures' : 'Fintraffic / digitraffic.fi   ·   CC BY 4.0', 11, ink, 'middle');
  return print(art, 'Leppävaara to Helsinki. ' + (departures?.map(d => d.line + ' ' + hm(d.time)).join(', ') || 'No departures shown.'));
}

export const train = {
  id: 'train', name: 'Eastbound', subject: 'Helsinki departures',
  blurb: 'The train crosses the viaduct as departure approaches. The clock keeps local time. The route stays fixed from Leppävaara to Helsinki.',
  credit: { name: 'Fintraffic / Digitraffic · CC BY 4.0', href: 'https://www.digitraffic.fi/en/railway-traffic/' },
  render,
};
