import { circle, group, ink, paper, print, rect } from '../ink.js';
import { season } from '../season.js';
import { note, setType } from './type.js';

// A shared bowl and stem make p, b, d and q. Overprinting the bowls
// before punching out the counters leaves one connected shape.
function render(ctx) {
  const s = season(ctx);
  const bg = s.night ? ink : paper, face = s.night ? paper : ink;
  const dense = s.wet || s.fog || s.sky==='cloudy';
  const cells = [
    '   pbd  ',
    ' bp  d  ',
    '  bdqpq ',
    'pq####pb',
    ' b####d ',
    'db###pdp',
    '   bd q ',
    '  p p   ',
    '  d     ',
  ];
  let mass = '', holes = '';
  const size = 90;
  const phase = Math.floor(s.hour/3);
  cells.forEach((row,j) => [...row].forEach((ch,i) => {
    if (ch===' ') return;
    const dx = (i-3.5)*size + (j%2 ? 18 : -10);
    const dy = (j-3.5)*82;
    const fringe = Math.abs(dx)+Math.abs(dy)>280;
    if (fringe && !dense && (i+j+phase)%3===0) return;
    const shift = (fringe ? 35 : 12)*Math.sin(s.clock+j*.86);
    const x = 299+dx+shift, y = 340+dy;
    const r = dense ? 51 : 44;
    const rot = ('pbdq'.indexOf(ch)+phase)%4;
    mass += circle(x,y,r,face);
    if (ch==='#') return;
    mass += group(`translate(${x} ${y}) scale(${rot>1 ? -1 : 1} ${rot===1 || rot===2 ? -1 : 1})`,
      rect(-r,-2,32,104,face));
    if ((i+2*j+phase)%5) holes += circle(x,y,dense ? 16 : 20,bg);
  }));
  const title = rect(200,254,175,122,face)+setType('pilvi',229,284,111,{weight:460,fill:bg,height:42})
    + note(285,349,'CLOUD',bg,13,'middle');
  const foot = ['A passing cloud',s.place,s.dayMonth+'   /   '+s.time].map((str,i) =>
    note(572,732+16*i,str,face,14,'end')).join('');
  return print(mass+holes+title+foot,'Pilvi. A cloud built from the letters p, b, d and q.',bg);
}

export const pilvi = {
  id:'pilvi', name:'Pilvi', subject:'Cloud cover & time',
  blurb:'Four letters share one circular shape. In overcast weather the strokes thicken, the gaps close and the cloud fills the page.',
  render,
};
