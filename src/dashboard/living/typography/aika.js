import tern from './tern.svg?raw';
import { group, ink, paper, red, gold, print, circle } from '../ink.js';
import { season } from '../season.js';
import { serif, setType, note, plate } from './type.js';

const bird = plate(tern);
function render(ctx) {
  const s = season(ctx);
  const bg = s.night ? ink : paper;
  const face = s.night ? paper : ink;
  const letter = (char,x,y,w,height,angle) => group(`translate(${x} ${y}) rotate(${angle})`,
    setType(char,-w/2,-height/2,w,{family:serif,weight:500,height,fill:face}));
  const art = letter('L',83,35,233,269,-37)
    + letter('e',343,74,236,227,37)
    + letter('n',47,638,203,231,37)
    + letter('t',285,678,151,280,-36)
    + letter('o',521,698,246,263,34);
  const light = circle(529-17*s.arc,292-95*s.height,51,s.night ? gold : red);
  const angle = -5+s.wind*s.flip*11;
  const flight = group(`translate(301 ${375-12*s.height}) rotate(${angle}) scale(.278) translate(-768 -512)`,
    bird.replace('fill="black"',`fill="${face}"`));
  const notes = note(22,321,'Lento',face,18)+note(22,341,'Flight',face,18)
    + note(253,490,'Arctic tern',face,15,'middle')+note(253,508,'Sterna paradisaea',face,15,'middle');
  return print(light+art+flight+notes,'Lento. An Arctic tern banks between five tilted letters.',bg);
}

export const aika = {
  id:'aika', name:'Lento', subject:'Wind & daylight',
  blurb:'An Arctic tern crosses the letters of lento, Finnish for flight. Wind banks the wings while the light lifts the bird higher on the page.',
  render,
};
