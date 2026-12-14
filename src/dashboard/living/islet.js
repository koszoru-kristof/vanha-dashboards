import { rng, uid } from '../posters/common.js';
import { moonLit } from '../bauhaus/bauhauskit.js';
import { ink, paper, blue, red, gold, green, path, rect, line, circle, group, repeat, print, pt } from './ink.js';
import { season, tau } from './season.js';

// Keep the same branching skeleton through the year. Wind displaces
// the finest branches most. Winter leaves the tree entirely bare.
function tree(s, bark) {
  const rand = rng(119), leaf = rng(904);
  let boughs = '', leaves = '';
  function grow(x, y, theta, length, width, n) {
    const u = x + .79*length*Math.sin(theta) + s.flip*s.wind*(7-n)*2.7;
    const v = y - length*Math.max(.2, Math.cos(theta));
    const mid = pt((x+u)/2 + (rand()-.5)*length*.3, (v+y)/2);
    boughs += path(`M${pt(x-width,y+2)}Q${mid} ${pt(u-width*.6,v)}L${pt(u+width*.6,v)}Q${mid} ${pt(x+width,y+2)}Z`,bark);
    if (n) {
      for (const sign of [-1,1]) {
        grow(u, v, theta*.78 + sign*(.24 + rand()*.73), length*(.63+rand()*.21), width*.68, n-1);
      }
    } else if (s.quarter) {
      const hue = [paper,paper,green,red][s.quarter];
      const r = [0,24,34,27][s.quarter] * (.6+leaf()*.61);
      leaves += path(repeat(21, i => {
        const a = i*tau/21, d = r*(.8+leaf()*.35);
        return (i?'L':'M') + pt(u+d*Math.cos(a)*1.47, v+d*Math.sin(a));
      }) + 'Z',hue);
      leaves += repeat(12, () => {
        const px = u + (leaf()-.5)*r*2.7, py = v + (leaf()-.5)*r*1.7;
        return s.quarter === 1 ? circle(px,py,leaf()*4+1,leaf()<.2 ? red : gold)
          : path(`M${pt(px,py)}l7 -6 -2 6 -9 4Z`, leaf()<.44 ? gold : bark);
      });
    }
  }
  grow(261,502,-.14,109,18,6);
  grow(254,442,-.98,77,11,5);
  grow(253,417,.98,80,10,5);
  return leaves + boughs;
}

function render(ctx) {
  const s = season(ctx), rand = rng(708);
  const bg = s.night ? ink : [paper,blue,paper,gold][s.quarter];
  const bark = s.night ? paper : ink;
  const disc = s.night ? paper : s.quarter === 1 ? gold : red;
  const x = 97 + s.arc*406, y = 340 - s.height*205;
  const bank = uid('islet');
  const cabin = path('M359 502V442L395 407H449L488 445V502Z', red)
    + path('M349 451L394 398H456L508 451H433L395 411Z M445 407V390H458V418Z', ink)
    + line('M346 449L394 397H457L508 450', paper, 7)
    + rect(379,456,19,38,ink) + rect(445,465,27,19,s.night ? gold : paper)
    + line('M458 465V485M445 474H472',ink,3)
    + (s.temp < 10 ? group(`translate(451 391) skewX(${-s.wind*s.flip*57})`,
      path('M-3 0C11 -26 -32 -32 -11 -56Q1 -68 -8 -95C25 -67 -14 -48 1 -34Q14 -15 3 0Z', bg === paper ? blue : paper)) : '');
  const art = (s.night ? circle(x,y,118,blue) + path(moonLit(x,y,111,s.moon),paper) : circle(x,y,123,disc))
    + repeat(s.wet ? 263 : s.night ? 103 : 11, i => {
      const a = rand()*600,b = rand()*475;
      if (s.wet && s.temp > 1) return line(`M${pt(a,b)}l${pt(s.wind*s.flip*22,34)}`,bg === paper ? blue : paper,1.5);
      if (s.night || s.wet) return circle(a,b,rand()*2.9+.9,paper);
      return path(`M${pt(a,b*.69)}q9 -4 15 5q6 -10 19 -8q-8 0 -19 13Z`,ink);
    })
    + path('M0 386Q61 390 120 429Q250 461 392 427L537 391L600 371V567H0Z',s.night ? blue : green)
    + path('M0 420Q231 488 600 432V542H0Z',bg)
    + rect(0,529,600,271,s.quarter ? blue : paper)
    + `<g id="${bank}">` + tree(s,bark) + cabin
    + path('M29 532L105 512L124 503L214 491L263 476L317 492L373 485L407 496L471 489L578 532Z',ink)
    + line('M24 533L107 512L124 503L214 491L263 476L317 492L373 485L407 496L471 489L578 531', s.quarter ? gold : paper, 6)
    + '</g>'
    + (s.quarter ? `<use href="#${bank}" transform="translate(0 901) scale(1 -.69)"/>` : '')
    + path(repeat(100, i => {
      const a = 532 + 2.8*i;
      return `M0 ${a}l600 -2v${1+s.wind*2+rand()}Z`;
    }),blue)
    + repeat(240, () => {
      const a = rand()*690-90, b = 533+rand()*266;
      return path(`M${pt(a,b)}l${pt(6+rand()*103,-1)}l-37 4Z`,Math.abs(a-x)<79 ? disc : rand()>.54 ? paper : blue);
    });
  return print(art,`${s.name} ${s.night?'night':'day'} on the lake. ${s.wind > .6?'A strong wind':'A light wind'} in the branches.`,bg);
}

export const islet = {
  id: 'islet', name: 'The Far Shore', subject: 'Seasons, wind & temperature',
  blurb: 'A single tree blooms, fills out, turns red and stands bare over ice. Wind bends its crown and breaks its reflection. On cold days the cabin chimney smokes.',
  render,
};
