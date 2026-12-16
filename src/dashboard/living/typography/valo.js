import enamel from './valo.svg?raw';
import { group, ink, paper, blue, red, green, print, repeat } from '../ink.js';
import { season } from '../season.js';
import { serif, setType, plate } from './type.js';

const letters = plate(enamel);
function render(ctx) {
  const s = season(ctx);
  const bg = s.night ? blue : paper;
  const type = s.night ? paper : ink;
  const pigment = s.quarter===1 || s.quarter===2 ? green : red;
  const phrase = s.name.toUpperCase()+' LIGHT';
  const face = {family:serif,weight:500,tracking:-.047,fill:type};
  const turn = (x,y,angle,length,h) => group(`translate(${x} ${y}) rotate(${angle})`,
    setType(phrase,0,0,length,{...face,height:h}));
  // Alternate the reading direction down both sides of the sheet.
  const border = turn(14,15,0,572,83) + turn(586,785,180,572,83)
    + repeat(6,i => i%2 ? turn(105+i*96,104,90,592,91)
      : turn(14+i*96,696,-90,592,91));
  const size = 629+72*(s.night ? s.height : s.light);
  const scale = size/2172;
  const x = 300 + 29*(s.arc-.5);
  const word = letters.replace('fill="red"',`fill="${pigment}"`)
    .replace('fill="black"',`fill="${ink}"`).replace('fill="white"',`fill="${paper}"`);
  return print(border+group(`translate(${x} 400) rotate(-90) scale(${scale}) translate(-1086 -362)`,word),
    'Valo. A sculpted word for light against a field of seasonal type.',bg);
}

export const valo = {
  id:'valo', name:'Valo', subject:'Season & light',
  blurb:'Valo means light. The word swells in clear sunlight and shifts against type set in alternating directions. The season changes the colour and the words behind it.',
  render,
};
