import { hm, pad2 } from '../../posters/common.js';
import { ink, blue, paper, line, repeat, print, group } from '../ink.js';
import { season } from '../season.js';
import { project } from './projection.js';
import { note, setType } from './type.js';

function render(ctx) {
  const s = season(ctx);
  const face = s.night ? paper : ink;
  const bg = s.night ? blue : paper;
  const details = [
    ['OPEN AIR',s.city.toUpperCase(),'FINLAND'],
    [s.name.toUpperCase(),s.weekday.toUpperCase(),String(s.d.getFullYear())],
    ['SUNRISE',s.sun ? hm(s.sun.rise) : '—',s.word.toUpperCase()],
    ['SUNSET',s.sun ? hm(s.sun.set) : '—',s.time],
  ];
  const head = line('M17 15H583M17 87H583',face,2)
    + details.map((col,i) => col.map((value,j) =>
      note([17,155,347,489][i],37+j*20,value,face,19)).join('')).join('');
  // A line has two independent edges. A crest on the lower edge becomes
  // a trough on the next line, pinching the text almost to a hairline.
  const roll = .61+.35*s.wind;
  const edge = (u,i) => {
    const t = i/8;
    const rise = 152+302*t+300*t*t;
    const slant = (34+199*t)*u;
    const curl = Math.sin(6*u+s.clock+1.3*i);
    return rise-slant+(18+39*t)*(1-.55*u)*roll*curl;
  };
  const sheet = repeat(8,i => {
    const map = (u,v) => {
      const t = (i+v)/8;
      const x = 22+u*548 + (v-.5)*t*34;
      return [x,edge(u,i)+(edge(u,i+1)-edge(u,i))*(.04+.9*v)];
    };
    return project('OPEN',face,(u,v)=>map(.59*u,v),6)
      + project('AIR',face,(u,v)=>map(.634+.366*u,v),6);
  });
  const stamp = group('translate(319 701) rotate(-23) skewX(-12)',
    setType(pad2(s.d.getDate())+' — '+pad2(s.d.getMonth()+1),0,0,259,{height:78,weight:610,fill:face}));
  return print(head+sheet+stamp,'Open Air. A billowing sheet of type.',bg);
}

export const openair = {
  id:'openair', name:'Open Air', subject:'Wind & daylight',
  blurb:'The forecast becomes a festival programme for one day. The wind creases the printed lines and the folds drift from left to right with the clock.',
  render,
};
