import { hm, text, uid } from '../../posters/common.js';
import { gold, ink, blue, paper, path, print, pt, red, line, repeat, group, circle } from '../ink.js';
import { season } from '../season.js';
import { note, sans } from './type.js';

// Angular stonecut capitals. Each straight edge carries its own cliff face.
const K = [[[0,0],[.28,0],[.28,.4],[.65,0],[1,0],[.57,.49],[1,1],[.62,1],[.28,.59],[.28,1],[0,1]]];
const U = [[[0,0],[.28,0],[.28,.74],[.7,.74],[.7,0],[.98,0],[.98,.85],[.82,1],[.15,1],[0,.85]]];
const R = [[[0,0],[.85,0],[1,.15],[1,.49],[.84,.64],[.69,.64],[1,1],[.64,1],[.29,.62],[.29,1],[0,1]],
  [[.29,.23],[.29,.42],[.7,.42],[.7,.23]]];

function tree(x,y,h,fill) {
  return group(`translate(${x} ${y}) scale(${h/40})`,
    path('M-1 2V-6L-11 -4L-5 -14L-9 -12L-3 -23L-6 -21L0 -40L5 -22L3 -23L8 -14L4 -16L11 -6L1 -8V2Z',fill));
}

function render(ctx) {
  const s = season(ctx);
  const bg = s.night ? ink : paper;
  const shade = s.night ? blue : ink;
  const sun = s.night ? paper : gold;
  const rock = s.night ? gold : red;
  const depth = 63+113*(1-s.light);
  const id = uid('gorge');
  // The farther bank is in shadow. The nearer bank hides the feet of
  // the columns. Their spacing contracts towards the head of the ravine.
  const point = (t,v) => {
    const k = 1-.18*t;
    const run = t*(1-.09*t);
    return [26+205*run+150*(v-.5)*k, 517-138*run+218*(v-.5)*k];
  };
  const lip = 'M-12 655L74 628L101 615L151 608L176 584L230 572L250 561L281 562L324 519L330 492L359 476L373 447L428 427L420 413L450 394L468 351L493 341L517 303L517 273L528 259L556 247L565 213L590 174L606 131';
  const rim = 'M-12 324L18 318L33 321L93 291L85 280L150 272L189 246L230 241L249 218L277 218L320 176L368 168L382 150L411 153L457 131L472 135L523 106L541 112L587 102L610 104';
  // Vertical fractures and narrow shelves on the far face stay behind
  // the type. The foreground scree and the walker sit on top of it.
  const far = path(rim+'V720H-12Z',shade)
    + path('M-12 324L18 318L33 321L93 291L85 280L150 272L123 282L120 311L107 317L96 369L93 305L42 327L35 394L23 346L-12 359Z M189 246L230 241L249 218L277 218L320 176L368 168L382 150L411 153L392 158L372 180L330 188L324 218L311 195L282 232L258 232L245 270L232 250Z M457 131L472 135L523 106L541 112L522 115L482 146Z',sun)
    + path('M0 335L20 327L35 335L44 327L36 394L25 355L0 367Z M95 284L143 269L169 256L152 276L128 284L118 329L116 296L96 310Z M182 252L230 238L223 253L209 258L201 298L195 262Z M278 217L312 178L331 173L304 191L292 234Z',shade)
    + path('M0 310L48 295L72 274L109 272L151 255L132 270L82 279L93 291L33 321L18 318L0 325Z M152 272L194 228L241 217L225 240L189 246Z M318 177L346 156L380 152L368 168Z',shade)
    + [[9,309,41],[27,303,63],[43,299,39],[65,283,24],[99,274,19],[109,274,25],[195,229,18],[203,227,29],[215,224,16],[346,158,15]].map(([x,y,h])=>tree(x,y,h,shade)).join('');
  const clip = `<defs><clipPath id="${id}">${path(lip+'V60H-12Z',bg)}</clipPath></defs>`;
  const blocks = [K,U,R,U].map((glyph,i) => {
    let walls = '', top = '';
    for (const contour of glyph) {
      const corners = contour.map(([u,v]) => point(i+u*.949,v));
      top += 'M'+corners.map(p => pt(...p)).join('L')+'Z';
      corners.forEach(([x,y],j) => {
        const [a,b] = corners[(j+1)%corners.length];
        if (x<=a) return;
        const h = depth*(1-i*.19);
        const light = (y-b)*(s.arc-.5)>0;
        walls += path(`M${pt(x,y)}L${pt(a,b)}v${h}L${pt(x,y+h)}Z`,light ? sun : shade);
        const count = Math.floor((x-a)/5);
        walls += repeat(count,k => {
          const t = (k+.5)/count;
          const left = a+t*(x-a), from = b+t*(y-b);
          return path(`M${pt(left,from)}l1.6 0L${pt(left,from+h*(.38+.58*t))}Z`,light ? rock : sun);
        });
      });
    }
    return walls+`<path fill="${rock}" fill-rule="evenodd" d="${top}"/>`;
  }).reverse().join('');
  const face = s.night ? paper : ink;
  const shelf = path('M265 547L318 515L331 481L376 468L404 431L470 418L453 463L363 506L319 534L324 547L282 562Z',bg)
    + path('M265 547L318 515L331 481L376 468L404 431L470 418L413 442L390 472L364 482L338 483L323 522Z',sun)
    + path('M74 628L101 615L151 608L125 623L115 624L129 642L106 626Z M176 584L250 561L213 579L184 584L170 611Z M281 562L312 542L306 551L343 549L295 557L275 579Z M376 468L405 457L390 472L419 471L446 486L415 477L399 478L374 499L383 478L359 484Z M517 273L528 259L556 247L547 262L579 255L545 269L537 294L532 273Z',shade);
  const hiker = group('translate(452 475) scale(1.23)', circle(1,-29,3.3,face)
    + path('M-3 -25L3 -26L8 -21L7 -13L4 -14L8 0H4L0 -11L-6 2H-9L-4 -14L-7 -19L-12 -14L-13 -16Z',face)
    + line('M-12 -18L-16 7',face,1.4)
    + path(`M-12 2L8 -2L${24+38*s.arc} 5L4 3Z`,face));
  const ravine = clip + `<g clip-path="url(#${id})">${far}${blocks}</g>` + shelf + hiker;
  const title = text(300,78,'NORTH OF SIXTY',{family:sans, size:19,weight:510,ls:14,anchor:'middle',fill:face});
  const columns = [
    ['Kuru','A narrow gorge','In Finnish'],
    [s.sun ? hm(s.sun.rise) : '—','First light','Sunrise'],
    [s.sun ? hm(s.sun.set) : '—','Last light','Sunset'],
    [s.name, s.dayMonth, String(s.d.getFullYear())],
  ].map(([label,a,b],i) => {
    const x = 56+133*i;
    return note(x,714,label,i%2 ? face : rock,23)+note(x,738,a,face,13)+note(x,754,b,face,13);
  }).join('');
  return print(title+ravine+line('M56 680H542',face,1.3)+columns,
    'Kuru. Four letters cut into a ravine in a northern landscape.',bg);
}

export const kuru = {
  id:'kuru', name:'Kuru', subject:'Sunlight & cloud',
  blurb:'Kuru is a steep ravine. Its walls grow longer in cloud and low light. The sun times below follow the selected location.',
  render,
};
