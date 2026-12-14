import { num, rng } from '../posters/common.js';
import { ink, paper, red, blue, gold, green, path, line, circle, group, repeat, print, title, caps, pt, clamp } from './ink.js';

function poppy(x, y, scale, colour, seed) {
  const rand = rng(seed);
  const petals = repeat(9, i => group(`rotate(${i * 40 + rand() * 9}) scale(1 ${.77 + rand() * .28})`,
    path('M0 0C-34 -12 -70 -80 -44 -100Q-31 -113 -18 -108L-16 -115Q4 -121 16 -113Q40 -121 46 -92Q54 -42 0 0', colour)));
  const stamens = repeat(36, i => group(`rotate(${i * 10 + rand() * 4})`,
    line(`M0 0L${pt(rand() * 8, -38 - rand() * 15)}`, ink, 2.4) + circle(1, -39 - rand() * 7, 3.2, ink)));
  const centre = circle(0, 0, 32, ink) + repeat(36, () => {
    const a = rand() * 6.28, r = rand() * 26;
    return circle(Math.cos(a) * r, Math.sin(a) * r, 1 + rand() * 1.8, paper);
  });
  return group(`translate(${x} ${y}) scale(${scale})`, petals + stamens + centre);
}

function leaf(x, y, angle, scale, colour) {
  return group(`translate(${x} ${y}) rotate(${angle}) scale(${scale})`,
    path('M0 0Q-90 -65 -11 -171Q50 -80 0 0', colour)
    + path('M0 0Q-19 -66 -9 -146Q-14 -73 5 -10', paper));
}

function render(ctx) {
  const rooms = ctx.rooms.slice(0, 3).map(({ id, label }) => ({ label, t: ctx.temp(id), rh: ctx.hum(id) }));
  const art = line('M274 519Q286 238 126 222 M310 543Q242 254 342 131 M321 525Q353 374 464 292', green, 11)
    + leaf(212, 275, -12, .94, ink) + leaf(276, 451, -47, 1.08, green)
    + leaf(260, 440, -65, 1.35, ink) + leaf(289, 359, 24, .93, ink)
    + leaf(320, 467, 64, 1.45, green) + leaf(380, 409, 70, .83, ink)
    + leaf(417, 302, 32, 1.65, green) + leaf(140, 212, -28, 1.12, green)
    + leaf(340, 480, 102, 1, ink)
    + [[126,215,red], [330,138,gold], [453,279,red]].map(([x,y,c], i) =>
      poppy(x, y, .65 + .73 * clamp(rooms[i].rh / 85), c, i + 9)).join('')
    + path('M0 611L600 589V800H0Z', gold)
    + path('M237 696L86 686 37 672 331 649 473 669 380 688Z', ink)
    + path('M237 466L364 466Q353 507 385 532C479 605 405 691 363 701H225C159 682 122 593 210 527Q241 507 237 466', blue)
    + line('M233 475L369 475 M235 490L365 490', paper, 5)
    + repeat(7, i => group(`translate(${232 + i * 22} 0) skewX(${i - 3})`,
      path(`M${pt(27 - i * 9, 510)}q${pt((i - 3) * 29, 95)} 0 176q${pt((i - 3) * 29 + 25, -94)} 0 -176`, paper)))
    + rooms.map(({ label, t }, i) => caps(102 + i * 198, 742, label, 14, ink, 'middle')
      + title(102 + i * 198, 781, num(t) + '°', 36, ink, 'middle')).join('');
  return print(art, rooms.map(r => `${r.label} ${num(r.t)}°C, ${r.rh}% humidity`).join('. '));
}

export const bloom = {
  id: 'bloom', name: 'In Bloom', subject: 'Temperature & humidity',
  blurb: 'The three poppies open wider as humidity rises in the living room, bedroom and bathroom, from left to right.',
  render,
};
