import island from './island.svg?raw';
import { group, ink, paper, red, gold, print, circle } from '../ink.js';
import { season } from '../season.js';
import { setType, plate } from './type.js';

const shore = plate(island);
function render(ctx) {
  const s = season(ctx);
  const bg = s.night ? ink : paper;
  const face = s.night ? paper : ink;
  const shift = (s.arc-.5)*41;
  const horizon = 414+64*s.height;
  const top = setType('SAA',-39+shift,-18,676,{height:horizon-156,weight:736,tracking:.008,fill:face});
  const base = setType('RI',-17-shift,horizon+44,650,{height:778-horizon,weight:734,tracking:.008,fill:face});
  const sun = circle(78+444*s.arc,horizon-12-93*s.height,s.night ? 37 : 56,s.night ? gold : red);
  const scene = group(`translate(-13 ${horizon-174}) scale(.288)`,
    shore.replace('fill="black"',`fill="${face}"`));
  return print(top+base+sun+scene,'Saari. An island and its reflection separate the two lines of type.',bg);
}

export const meridian = {
  id:'meridian', name:'Saari', subject:'Sun & moon',
  blurb:'Saari means island. A skerry divides the word at the waterline. The rising sun presses the lower letters down and the moon repeats the journey at night.',
  render,
};
