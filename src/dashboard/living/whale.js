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

// A cut through the winter sea. The small crown and its much larger keel
// meet at the tide line. A lead in the pack ice admits the moving light.
function winterSea(s) {
  const rand = rng(863), cut = uid('ice');
  const x = 106 + 128*s.arc, y = 74 - 23*s.height;
  const glow = s.night ? paper : gold;
  const stripes = `url(#${cut})`;
  const sky = path('M0 0H600V119H0Z', s.night ? ink : blue)
    + (s.night ? repeat(32, () => circle(rand()*600, rand()*100, 1+rand(), paper)) : '')
    + circle(x, y, s.night ? 23 : 35, glow)
    + path('M0 106L38 102L52 95L84 96L99 105L162 110H0ZM508 108L554 98L574 100L600 88V113Z', paper);
  const count = s.night ? 6 : 12;
  const rays = `<defs><pattern id="${cut}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-54)">
    <path d="M0 1H5" stroke="${paper}" stroke-width="1.5"/></pattern>
    <pattern id="${cut}-light" width="5" height="5" patternUnits="userSpaceOnUse">
    <path d="M0 1H5" stroke="${paper}" stroke-width="${s.night ? 1 : 1.4}"/></pattern></defs>`
    + repeat(count, i => {
      const t = (i+rand()*.65)/count-.5, a = x + t*104, b = a + 242*t + (205-x)*.75;
      const end = 247 + rand()*147 + s.light*178;
      return path(`M${pt(a,120)}h${3+rand()*7}L${pt(b+11,end)}l-17 25Z`, `url(#${cut}-light)`);
    });
  const crown = path('M208 119L246 94L290 89L327 55L354 48L384 17L410 24L455 78L484 73L515 101L556 119Z', paper)
    + path('M275 105L328 55L315 84L333 75L309 100L322 92L314 113ZM385 18L410 24L454 80L465 101L426 75L435 91L401 63L395 82L368 106L389 57L381 61ZM485 76L514 102L538 116L497 109Z', blue)
    + path('M408 29L456 84L422 60ZM386 58L350 104L358 82Z', ink);
  const keel = path('M215 121H552L524 158L531 172L496 189L475 241L397 273L376 267L339 304L290 281L273 240L232 214L224 179L194 156Z', ink)
    + path('M215 121H459L405 148L367 223L333 249L338 299L288 252L256 193L194 156Z', blue)
    + path('M215 121H363L291 171L307 223L274 203L256 193L194 156ZM368 222L405 148L459 121H538L489 149L462 196L401 224L393 249Z', stripes)
    + path('M214 120H342L280 143L260 175L255 149L193 157ZM195 158L249 192L270 230L232 214L224 179ZM271 237L335 298L290 280ZM373 154L397 124H421ZM471 232L492 183L524 168L496 189Z', paper)
    + path('M331 300L365 224L376 196L377 233L407 211L376 266ZM416 268L460 198L469 227ZM497 152L547 124L520 156Z', blue)
    + line('M313 127L306 153L320 164L312 192M492 127L466 165L451 166L432 192M240 160L247 183', paper, 1.8);
  const pack = path('M0 109L53 110L92 116L80 140L36 147L0 140ZM564 115L600 106V148L571 139Z', ink)
    + path('M0 108L53 109L93 116L72 124L40 121L0 129ZM564 115L600 105V126L576 124Z', paper);
  const tide = path('M0 113H600V121H0Z', ink)
    + line('M0 115H186M195 115H480M488 115H600M126 123H247M413 124H589', paper, 2.5)
    + repeat(18, i => {
      const a = x+(rand()-.5)*122, w = 12+rand()*61;
      return path(`M${pt(a-w/2,112+rand()*(26+27*s.wind))}l${pt(w,1)}l${pt(-w*.8,1+rand()*2)}Z`, i%4 ? glow : ink);
    });
  return sky + rays + crown + keel + pack + tide;
}

function surface(s, x) {
  const rand = rng(96);
  if (s.quarter === 0) return winterSea(s);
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
  return beams + glare;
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
  const y = 486 - (s.quarter === 0 ? 75 : 164)*s.light + 29*Math.sin(s.clock*2);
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
    + repeat(172, () => circle(rand()*600, (s.quarter === 0 ? 310+rand()*463 : 145+rand()*628), .8+rand()*1.75, rand()>.2 ? paper : gold))
    + fish
    + group(`translate(300 0) scale(${s.flip} 1)`,
      (s.quarter === 1 || s.quarter === 2 ? group(`translate(-112 ${y+160}) rotate(${up+6}) scale(.36)`,whale) : '')
      + group(`translate(${21+21*Math.cos(s.clock)} ${y}) rotate(${up}) scale(.98)`, whale))
    + reef(s);
  return print(art, `${s.name} ${s.night ? 'night' : 'daylight'} under the waves. A humpback in ${s.wind > .6 ? 'rough' : 'gentle'} water.`, s.night ? ink : blue);
}

export const whale = {
  id: 'whale', name: 'Below the Sun', subject: 'Daylight, wind & season',
  blurb: 'Sunlight draws the whale up from the depths. Wind breaks the surface and steers the shoal. A calf joins in spring and summer. In winter, the whale dives below the submerged face of an iceberg.',
  render,
};
