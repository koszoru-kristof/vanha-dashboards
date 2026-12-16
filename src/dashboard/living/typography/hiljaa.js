import { ink, paper, red, print, gold, rect, circle, path } from '../ink.js';
import { season } from '../season.js';
import { setType, serif } from './type.js';

function render(ctx) {
  const s = season(ctx);
  const face = s.night ? paper : ink;
  const accent = s.night ? gold : red;
  const quiet = 1-s.wind;
  const y = 344-62*Math.cos(s.clock);
  const end = y+120+quiet*158;
  const top = y-110-quiet*145;
  const w = 4+11*s.wind;
  const h = setType('h',91,y-100,94,{height:100,fill:face,weight:820});
  const i = rect(201,y-69,12,69,face)+circle(207,y-98-55*quiet,8,accent);
  const l = rect(226,top,w,y-top,face);
  const j = path(`M280 ${y-70}v${end-y+70}q0 54 -63 44v-4q36 2 36 -40V${y-70}Z`,face)
    + circle(267,y-94,13,accent);
  const aa = setType('aa',290,y-74,210,{family:serif,italic:true,weight:500,height:74,fill:face});
  const gloss = setType('quietly',304,end+34,80,{height:21,weight:520,fill:accent});
  return print(h+i+l+j+aa+gloss,'Hiljaa. Quietly.',s.night ? ink : paper);
}

export const hiljaa = {
  id:'hiljaa', name:'Hiljaa', subject:'Wind & time',
  blurb:'Hiljaa means quietly. In still air the two tallest strokes stretch apart until the word is almost all empty space.',
  render,
};
