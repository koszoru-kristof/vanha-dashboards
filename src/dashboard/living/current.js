import { facts, num, rng, uid } from '../posters/common.js';
import { band } from '../../prices.js';
import { ink, paper, red, blue, gold, path, line, circle, group, repeat, print, title, caps, pt } from './ink.js';

// Draw the fish swimming clockwise, with the head at the upper right.
// Clip the spots and scale impressions to the back, leaving the fins clear.
function koi(seed, body, markings) {
  const rand = rng(seed), id = uid('koi');
  const back = 'M475 261C440 283 393 212 291 220C227 225 163 252 137 300Q129 312 123 305C158 221 247 113 379 131C485 144 516 239 475 261Z';
  const fins = 'M422 239Q408 306 344 277Q326 266 364 251L384 218Z M449 166C470 161 465 112 419 87Q390 68 401 98L404 149Z M267 206Q193 247 202 268C230 282 286 254 286 204Z';
  const tail = 'M145 290C105 370 179 385 97 453Q125 411 91 352C90 393 81 451 -6 485C41 421 -11 363 131 293Z';
  return line(tail + fins + back, blue, 12) + path(tail + fins, body)
    + repeat(11, i => line(`M131 297Q${pt(45 + i * 4,348)} ${pt(14 + i * 7,460 - i * 9)}
        M128 300Q${pt(100 + i * 3,361)} ${pt(113 + i,419)}
        M411 229Q${pt(390 + i * 3, 246)} ${pt(347 + i * 4,269 + i * 1.4)}
        M427 156Q${pt(404 + i * 6, 125)} ${pt(405 + i * 4,88 + i * 3)}`, blue, 1.4))
    + `<defs><clipPath id="${id}">${path(back, paper)}</clipPath></defs>` + path(back, body)
    + `<g clip-path="url(#${id})">`
    + repeat(17, i => {
      const x = 170 + rand() * 305, y = 163 + rand() * 76;
      return group(`translate(${x} ${y}) rotate(${rand() * 360}) scale(${rand() + .42})`,
        path('M-28 9Q-41 -8 -19 -19C-20 -38 27 -32 23 -16Q45 -9 24 11C24 39 -26 39 -28 9Z', markings[i % markings.length]));
    })
    + repeat(16, i => repeat(7, j => {
      const a = i * .093 + j % 2 * .047, r = 171 + 14 * j;
      return group(`translate(${pt(322 + r * Math.sin(a - 1.17), 379 - r * Math.cos(a - 1.17))}) rotate(${(a - 1.17) * 57.3})`,
        line('M0 -9 Q-16 0 0 9', blue, 1.25));
    })) + '</g>'
    + path('M380 178Q256 152 165 260Q232 160 320 158Z', body)
    + line('M369 176Q277 157 219 202 M424 230Q435 195 469 192', ink, 2)
    + circle(450, 241, 7, gold) + circle(450, 241, 4, ink)
    + circle(485, 215, 6, gold) + circle(485, 215, 3, ink)
    + line('M473 259Q467 278 484 290 M493 246Q522 254 517 271', body, 2.5);
}

function render(ctx) {
  const f = facts(ctx), rand = rng(997);
  const price = num(f.price);
  const note = ctx.prices.source === 'synthetic' ? 'Simulated prices'
    : f.sauna.start == null ? 'No sauna estimate' : f.sauna.line;
  const rings = repeat(24, i => {
    const p = f.today[i]?.price, rate = band(p);
    const colour = { cheap: paper, normal: gold, dear: red }[rate] ?? ink;
    const r = 122 + i * 13, phase = rand() * Math.PI * 2;
    const d = repeat(181, j => {
      const a = Math.PI * j / 90;
      const radius = r + Math.sin(4 * a + phase) * 2 + Math.sin(9 * a + phase) * 1.7;
      return (j ? 'L' : 'M') + pt(300 + radius * Math.cos(a), 400 + radius * Math.sin(a));
    });
    return line(d, colour, i === f.hour ? 9 : 2);
  });
  const art = rings
    + koi(24, paper, [red,red,ink])
    + group('rotate(180 300 400)', koi(390, red, [paper,ink,red]))
    + repeat(15, i => {
      const x = 438 + rand() * 72, y = 290 + rand() * 98;
      return group(i % 2 ? 'rotate(180 300 400)' : '', circle(x, y, 3 + rand() * 8, paper) + circle(x, y, 2, blue));
    })
    + title(300, 410, price, price.length > 4 ? 61 : 77, paper, 'middle')
    + caps(300, 451, 'c / kWh', 16, paper, 'middle')
    + path('M110 725H490L475 775H125Z', ink)
    + caps(300, 756, note, 16, paper, 'middle');
  return print(art, `Spot price ${price} c/kWh. ${note}.`, blue);
}

export const current = {
  id: 'current', name: 'Under Current', subject: 'Electricity & sauna',
  blurb: 'One ring per hour, from midnight outwards. The thick ring is now. Cream is cheap, gold is moderate and red is expensive. Dark rings have no price yet.',
  render,
};
