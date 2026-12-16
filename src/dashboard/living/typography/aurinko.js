import portrait from './ilma.svg?raw';
import { hm } from '../../posters/common.js';
import { group, ink, blue, paper, print } from '../ink.js';
import { season } from '../season.js';
import { narrow, setType, note, plate } from './type.js';

const imagePlate = plate(portrait);

function render(ctx) {
  const s = season(ctx);
  const title = s.night ? 'Kuutamo' : 'Aurinko';
  const face = s.night ? paper : ink;
  const h = 235+75*s.height;
  const headline = setType(title,20,18,560,{family:narrow,weight:400,height:h,fill:face,tracking:-.026});
  const times = s.sun ? [hm(s.sun.rise),hm(s.sun.set)] : ['—','—'];
  const caption = [
    [title,s.night ? 'Moonlight' : 'Sunlight',s.name],
    [s.place,s.dayMonth,String(s.d.getFullYear())],
    ['Sunrise','Sunset', 'Local time'],
    [times[0],times[1],s.time],
  ].map((lines,i) => lines.map((str,j) =>
    note([22,169,357,505][i],h+46+16*j,str,face,15)).join('')).join('');
  // A single vector plate. Its crop follows the bottom of the type.
  const scale = (800-h-92)/1024;
  const x = (600-1536*scale)*.64;
  const image = group(`translate(${x} ${h+92}) scale(${scale})`,imagePlate.replace('currentColor',face));
  return print(headline+caption+image, title+'. A face lifted towards the light.',s.night ? blue : paper);
}

export const aurinko = {
  id:'aurinko', name:'Aurinko', subject:'Time of day',
  blurb:'The higher the sun climbs, the taller the headline and the wider the portrait crop. At sunset Aurinko gives way to Kuutamo, moonlight.',
  render,
};
