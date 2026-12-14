import { facts, HOUR, rng } from '../posters/common.js';
import { ink, paper, red, blue, gold, green, path, line, circle, group, repeat, print, pt, clamp } from './ink.js';

// The two pairs of wings are cut separately. Fold the upper pair about
// the shoulder and stretch the lower streamers with the length of the day.
function eye(x, y, size, colour, rim) {
  return group(`translate(${x} ${y}) rotate(24) scale(${size})`,
    circle(0, 0, 43, ink) + circle(0, 0, 38, rim) + circle(0, 0, 32, colour)
    + circle(-2, 1, 24, ink) + circle(1, -3, 17, paper) + circle(6, -7, 16, ink)
    + circle(13, 4, 4, paper) + circle(18, 12, 2, paper)
    + repeat(14, i => group(`rotate(${i * 13 + 19})`, line('M0 45l2 9', ink, 2))));
}

function wings(heat, day, rain, ground, colour, trim) {
  const size = .5 + .61 * heat;
  const tail = 218 + day * 114;
  const lower = path(`M0 2C70 -14 184 -12 186 78Q185 136 153 153
    C108 193 169 ${tail - 30} 115 ${tail}Q84 ${tail + 7} 94 ${tail - 28}
    Q122 207 73 188Q53 191 45 169Q26 172 20 154Q-4 129 0 2`, ink)
    + path(`M4 13Q219 -40 165 123C97 178 143 ${tail - 12} 107 ${tail - 12}
      Q141 165 76 162Q24 174 4 13`, trim)
    + path('M7 6Q189 -12 156 105Q120 129 111 151Q61 143 50 121Q15 96 7 6', colour)
    + repeat(8, i => group(`rotate(${i * 8 - 7})`, path('M8 3Q84 7 141 35Q83 14 8 3', ink)))
    + repeat(7, i => group(`rotate(${i * 9 - 5})`,
      path('M126 43Q160 46 165 64Q142 64 126 43', ink)
      + circle(154, 57, 4.5, paper)))
    + eye(75, 96, .91, trim, paper)
    + line(`M106 ${tail - 22}q9 -17 9 -34`, paper, 3);
  const upper = path('M0 5C28 -94 135 -201 248 -207Q288 -209 269 -165C251 -110 270 -82 243 -60Q245 -33 222 -19Q216 9 187 9Q178 36 150 31Q127 56 94 43Q58 60 0 5', ink)
    + path('M6 4Q130 -195 261 -193C227 -163 238 -92 213 -69Q181 -6 99 10Q51 23 6 4', colour)
    + path('M9 -1Q130 -188 254 -194Q117 -165 9 -1', trim)
    + repeat(9, i => {
      const t = i / 8;
      const x = 110 + 129 * Math.sin(t * 1.65), y = 28 - 202 * t ** 1.65;
      return path(`M5 0Q${pt(110, -79 * t)} ${pt(x,y)}Q${pt(107,-90 * t - 3)} 5 0`, ink);
    })
    + path('M76 25C173 -11 200 -85 223 -166C211 -44 168 -5 102 26Z', trim)
    + repeat(8, i => {
      const t = i / 7;
      const x = 114 + 140 * Math.sin(1.48*t), y = 27 - 199 * t ** 1.78;
      return group(`translate(${pt(x,y)}) rotate(${-t * 76})`,
        path('M-10 1Q-6 -7 0 -7L12 0Q-1 13 -10 1', i % 3 ? paper : trim));
    })
    + eye(132, -76, .52 + rain * .74, colour, trim)
    + repeat(5, i => circle(38 + i * 7, -15 - i * 10, 2 + i * .77, paper));
  return group(`scale(${.78 + day * .27} 1)`, lower)
    + group(`rotate(${25 - heat * 32}) scale(${size} ${1.08 - heat * .16})`, upper)
    + line('M0 -46Q13 -133 72 -161', ground, 4)
    + repeat(19, i => {
      const t = i / 18, x = 26 * t + 46 * t * t, y = -46 - 174*t + 59*t*t;
      const w = Math.sin(t * Math.PI) * 29;
      return line(`M${pt(x - w, y - w * .85)}Q${pt(x - w, y - w * .44)} ${pt(x,y)}l${pt(w*.86,-w*.22)}`, ground, 2.8);
    });
}

function render(ctx) {
  const f = facts(ctx);
  const temp = Number.isFinite(f.temp) ? Math.round(f.temp) : null;
  const heat = clamp(((temp ?? 10) + 10) / 40);
  const day = clamp(((f.dayLen ?? 12 * HOUR) / HOUR - 6) / 13);
  const mm = f.fc.between(f.now, f.now + 6 * HOUR).reduce((sum, r) => sum + r.mm, 0);
  const rain = clamp(Math.sqrt(mm / 12));
  const [bg, colour, trim] = heat < .3 ? [blue, paper, gold] :
    heat < .52 ? [ink, blue, paper] : heat < .72 ? [paper, green, gold] : [paper, red, gold];
  const ground = bg === paper ? ink : paper;
  const rand = rng(24);
  const branch = line('M-39 1Q-18 -81 72 -131', ground, 3)
    + repeat(9, i => {
      const t = i/9;
      return group(`translate(${pt(-39+42*t+69*t*t,1-164*t+32*t*t)}) rotate(${t*36})`,
        path('M0 0Q-34 -12 -15 -52Q9 -28 0 0M0 0Q24 -22 55 -9Q34 7 0 0', ground)
        + line('M0 0L-11 -33M0 0L37 -9', bg, 2));
    }) + circle(75, -134, 9, red);
  const half = wings(heat, day, rain, ground, colour, trim);
  const art = repeat(2, i => group(i ? 'translate(600 800) rotate(180)' : 'translate(0 0)',
    group('translate(58 778) rotate(23) scale(.7)', branch)
    + group('translate(542 778) scale(-1 1) rotate(23) scale(.7)', branch)))
    + repeat(82, () => {
      const x = rand()*600, y = rand()*800;
      if (Math.hypot((x-300)/260, (y-370)/296) < 1 || (Math.abs(x-300)<68 && y<170)) return '';
      return group(`translate(${pt(x,y)}) scale(${.25 + rand()*.73})`, path('M0 -12L3 -3L10 0L3 3L0 12L-3 3L-10 0L-3 -3Z', ground));
    })
    + circle(300, 103, 44, trim) + circle(300, 103, 39, bg) + circle(300, 103, 31, colour)
    + (f.night ? circle(313, 93, 26, bg) : '')
    + group('translate(300 372)', half + group('scale(-1 1)', half)
      + path('M0 -40C42 -46 15 139 0 146C-15 139 -42 -46 0 -40', ink)
      + circle(0, -42, 16, ink) + circle(-10, -46, 3, gold) + circle(10, -46, 3, gold)
      + repeat(11, i => group(`translate(0 ${i*13 - 21}) scale(${1-i/19} 1)`,
        path('M-15 -4L0 3L15 -4L15 0L0 9L-15 0Z', i % 3 ? trim : paper))));
  const warmth = temp == null ? 'Temperature unavailable' : temp <= 0 ? 'Freezing' : temp < 10 ? 'Cool' : temp < 19 ? 'Mild' : temp < 26 ? 'Warm' : 'Hot';
  return print(art, `${warmth} outdoors. ${!f.fc.rows.length ? 'Forecast unavailable' : rain > .75 ? 'Heavy precipitation ahead' : rain ? 'Precipitation ahead' : 'Dry ahead'}.`, bg);
}

export const moth = {
  id: 'moth', name: 'Silk & Ash', subject: 'Temperature, rain & daylight',
  blurb: 'Warmth opens the wings and turns them from winter blue to vermilion. Longer days grow longer tails. The eyespots swell with rain or snow due in the next six hours.',
  render,
};
