import { pt } from '../ink.js';

// A compact display alphabet. Each contour starts at a pair of coordinates.
// Pairs after that are straight segments and six numbers make a cubic curve.
const caps = {
  A: [[[0,100],[36,0],[62,0],[98,100],[76,100],[69,78],[29,78],[22,100]],
      [[35,61],[63,61],[49,19]]],
  E: [[[0,0],[76,0],[76,17],[21,17],[21,40],[70,40],[70,57],[21,57],[21,83],[77,83],[77,100],[0,100]]],
  I: [[[0,0],[21,0],[21,100],[0,100]]],
  N: [[[0,0],[23,0],[66,67],[66,0],[86,0],[86,100],[64,100],[20,33],[20,100],[0,100]]],
  O: [[[49,0],[80,0,98,19,98,50],[98,81,80,100,49,100],[18,100,0,81,0,50],[0,19,18,0,49,0]],
      [[49,17],[31,17,22,30,22,50],[22,70,31,83,49,83],[67,83,76,70,76,50],[76,30,67,17,49,17]]],
  P: [[[0,0],[45,0],[94,0,94,67,45,67],[21,67],[21,100],[0,100]],
      [[21,17],[21,50],[42,50],[65,50,65,17,42,17]]],
  R: [[[0,0],[46,0],[89,0,91,46,66,55],[82,61,78,84,83,100],[61,100],
       [56,82,63,64,44,64],[21,64],[21,100],[0,100]],
      [[21,17],[21,47],[43,47],[66,47,66,17,43,17]]],
};

// Sample once in letter space. Straight stems need subdivision too since
// the print may map them onto a curve or a receding surface.
function flatten(commands) {
  const points = [];
  let [x,y] = commands[0];
  for (const segment of [...commands.slice(1),commands[0]]) {
    const [a,b] = segment.slice(-2);
    const steps = segment.length === 2 ? Math.ceil(Math.hypot(a-x,b-y)/3) : 14;
    for (let i=0; i<steps; i++) {
      const t = i/steps, u = 1-t;
      if (segment.length === 2) points.push([u*x+t*a,u*y+t*b]);
      else {
        const [p,q,r,s] = segment;
        points.push([u**3*x+3*u*t*(u*p+t*r)+t**3*a, u**3*y+3*u*t*(u*q+t*s)+t**3*b]);
      }
    }
    x = a;
    y = b;
  }
  return points;
}

const letters = Object.fromEntries(Object.entries(caps).map(([key, contours]) => {
  const paths = contours.map(flatten);
  return [key,{paths, width: Math.max(...paths[0].map(([x]) => x))}];
}));

// Map the word's unit square into a poster, preserving the counters.
export function project(word, fill, map, gap = 4) {
  const glyphs = [...word].map(c => letters[c]);
  const width = glyphs.reduce((sum,g) => sum+g.width+gap,-gap);
  let start = 0, d = '';
  for (const glyph of glyphs) {
    for (const contour of glyph.paths) {
      d += 'M' + contour.map(([x,y]) => pt(...map((x+start)/width,y/100))).join(' ') + 'Z';
    }
    start += glyph.width+gap;
  }
  return `<path fill="${fill}" fill-rule="evenodd" d="${d}"/>`;
}
