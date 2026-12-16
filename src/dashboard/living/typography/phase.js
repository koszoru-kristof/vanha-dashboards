import { hm } from '../../posters/common.js';
import { ink, paper, blue, gold, print, circle, group } from '../ink.js';
import { season } from '../season.js';
import { note, setType, serif } from './type.js';

function render(ctx) {
  const s = season(ctx);
  const bg = s.night ? ink : blue;
  const type = {family:serif,weight:500,italic:true,fill:paper};
  const width = 257+47*(1-s.longDay);
  const x = 313+width/2;
  const r = 31+19*(1-s.longDay);
  const title = setType('y',-26,214,317,{...type,height:556})
    + setType('o',292,214,width,{...type,height:291});
  const dots = group(`translate(${x} 132) rotate(${(s.arc-.5)*40})`,
    circle(-74,0,r,paper)+circle(74,0,r,gold));
  const times = s.sun ? hm(s.sun.set)+' — '+hm(s.sun.rise) : s.name;
  return print(title+dots
    + note(564,721,'Night',paper,22,'end')
    + note(564,749,times,paper,23,'end'),
    'Yö. The two dots of the Finnish word for night turn above the o.',bg);
}

export const phase = {
  id:'phase', name:'Yö', subject:'Length of night',
  blurb:'Yö means night. Long nights widen the letter ö and swell its dots. The pair tilts as the hours pass between sunset and sunrise.',
  render,
};
