import { rng, uid } from '../posters/common.js';
import { ink, paper, blue, red, gold, green, path, line, circle, group, repeat, print, pt } from './ink.js';
import { season } from './season.js';

// A humpback in profile. The throat grooves follow the underside of
// the jaw and disappear behind the long, near-side pectoral fin.
function humpback() {
  const rand = rng(657);
  const back = 'M-190 12C-154 25 -124 3 -91 -14Q-76 -21 -79 -34Q-64 -34 -53 -26C33 -52 112 -54 170 -43C193 -38 244 -35 251 -11C265 32 195 56 94 61C-44 66 -112 39 -190 25Z';
  const tail = 'M-165 15Q-195 15 -207 -6C-225 -31 -241 -20 -274 -48Q-265 -7 -235 8L-216 15L-230 18Q-246 41 -286 55C-234 73 -205 52 -181 26L-148 20Z';
  const flipper = 'M96 23C70 25 51 60 35 81Q20 107 -54 152Q-32 157 6 143Q39 133 72 105Q89 93 98 68L109 55L107 47L114 42Q106 23 96 23Z';
  return path('M159 35Q164 99 118 139Q131 85 109 40Z', ink)
    + line(back + tail, paper, 2.5) + path(tail + back, ink)
    + path('M-242 44Q-201 38 -191 21L-218 50L-220 44Z M-180 16Q-151 25 -113 1Q-140 24 -180 20', paper)
    + path('M-113 34Q-56 57 7 38L3 44L35 33L33 38Q62 28 77 35C133 24 207 30 250 -7C257 39 166 62 77 60Q-41 61 -113 34', paper)
    + repeat(9, i => {
      const t = i / 9;
      return line(`M${pt(248-7*t, -3+23*t)}Q${pt(216-11*t,34+32*t)} ${pt(49,31+29*t)}`, ink, 2);
    })
    + path('M-58 -21Q38 -57 155 -44Q29 -48 -58 -21M82 21Q229 25 249 -14Q236 21 82 24', paper)
    + repeat(93, () => {
      const x = 138 + rand()*96, y = -34 + .14*(x-138) + rand() * 17;
      return path(`M${pt(x,y)}l${pt(1+rand()*5,-1.7)}l-1 3Z`, paper);
    })
    + circle(145, 8, 6, paper) + circle(146, 8, 3.8, ink)
    + line(flipper, ink, 6) + path(flipper, paper)
    + path('M-45 148Q5 128 49 75Q67 54 84 54Q46 109 -45 148', ink)
    + repeat(26, () => {
      const t = rand();
      return circle(94 - 99*t*t + rand()*7, 62 + 73*t, 1 + rand()*2.2, ink);
    });
}

function surface(s, x) {
  const rand = rng(96);
  const ice = s.quarter === 0;
  const glow = s.night ? paper : s.quarter === 3 || s.height < .45 ? red : gold;
  const depth = 114 + 95*s.wind;
  const beam = uid('shaft');
  // Engraved stripes give a half tone without adding another ink.
  const beams = `<defs><pattern id="${beam}" width="5" height="5" patternUnits="userSpaceOnUse">
    <path d="M0 1H5" stroke="${paper}" stroke-width="${s.night ? .9 : 1.35}"/></pattern></defs>`
    + repeat(s.night ? 12 : 23, () => {
      const u = rand()-.5, a = x + 251*u;
      const end = a + 540*u - (x-300)*.88;
      const h = 180 + (s.night ? 275 : 170+420*s.light) * (.44+rand()*.65);
      const width = (rand()**2*29+3) * (.62+s.light);
      return path(`M${pt(a,33)}l${pt(width*.6,2)}L${pt(end+width,h)} ${pt(end,h+24)}Z`, `url(#${beam})`);
    });
  const glare = repeat(422, i => {
    const t = rand(), y = t*depth;
    const a = rand()*810-124;
    const w = 12+(1-t)*rand()*186;
    const h = (1-t*.7)*(5+rand()*18);
    const near = Math.abs(a+w*.5-x) < (135+rand()*72)*(1-t*.76);
    const fill = near ? (rand() < .42 ? paper : glow) : i%5 ? blue : ink;
    return path(`M${pt(a,y)}q${pt(w*.21,-h*.78)} ${pt(w*.54,-h)}l${pt(-w*.1,h*.67)}q${pt(w*.35,-h)} ${pt(w*.56,-h*.35)}l${pt(-w*.64,h)}Z`,fill);
  });
  const floes = ice ? repeat(14, i => {
    const a = i*54-39, h = 32 + rand()*116;
    return path(`M${a} 0l48 0 15 ${h*.56} -12 ${h*.34} -28 ${h*.1}Z`, s.night ? ink : paper)
      + path(`M${a} 0l23 ${h} 28 ${-h*.1} -26 -7Z`,s.night ? paper : blue);
  }) : '';
  return beams + glare + floes;
}

function reef(s) {
  const rand = rng(52);
  const kelp = repeat(s.quarter === 0 ? 8 : 34, i => {
    const x = rand()*600, h = (44+rand()*169) * (.55 + Math.abs(x-300)/410);
    const bend = (34 + 104*s.wind)*s.flip;
    return path(`M${pt(x,803)}c${pt(-44,-h*.48)} ${pt(bend+32,-h*.58)} ${pt(bend,-h)}
      c${pt(66,h*.44)} ${pt(-bend-72,h*.52)} ${pt(21-bend,h)}Z`, i%4 || s.night ? ink : [paper,green,green,red][s.quarter]);
  });
  return kelp + path('M0 652Q89 689 134 753Q260 814 404 769Q501 731 600 670V800H0Z', ink);
}

function render(ctx) {
  const s = season(ctx), rand = rng(119);
  const x = 71 + s.arc * 458;
  const y = 486 - 164*s.light + 29*Math.sin(s.clock*2);
  const whale = humpback();
  const up = -5 - 17*s.height - s.wind*9;
  const fish = repeat(15+Math.round(68*s.wind), i => {
    const t = rand(), a = t*676-35;
    const b = 580 + 66*Math.sin(t*5+s.clock) + (rand()-.5)*95;
    return group(`translate(${pt(a,b)}) rotate(${23*Math.cos(t*5+s.clock)}) scale(${(.23+rand()*.73)*s.flip} .72)`,
      path('M-10 0L-18 -6V6L-10 1Q2 9 14 0Q1 -9 -10 0', i%7 ? ink : gold));
  });
  const art = (s.night ? path('M0 0H600V596Q339 821 0 624Z', blue) : '')
    + surface(s,x)
    + repeat(172, () => circle(rand()*600, 145+rand()*628, .8+rand()*1.75, rand()>.2 ? paper : gold))
    + fish
    + group(`translate(300 0) scale(${s.flip} 1)`,
      (s.quarter === 1 || s.quarter === 2 ? group(`translate(-112 ${y+160}) rotate(${up+6}) scale(.36)`,whale) : '')
      + group(`translate(${21+21*Math.cos(s.clock)} ${y}) rotate(${up}) scale(.98)`, whale))
    + reef(s);
  return print(art, `${s.name} ${s.night ? 'night' : 'daylight'} under the waves. A humpback in ${s.wind > .6 ? 'rough' : 'gentle'} water.`, s.night ? ink : blue);
}

export const whale = {
  id: 'whale', name: 'Below the Sun', subject: 'Daylight, wind & season',
  blurb: 'Sunlight draws the whale up from the depths. Wind breaks the surface and steers the shoal. A calf joins in spring and summer. Ice closes over the winter sea.',
  render,
};
