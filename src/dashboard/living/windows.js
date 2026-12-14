import { facts, rng } from '../posters/common.js';
import { ink, paper, red, blue, gold, green, path, rect, line, circle, group, repeat, print, title, caps } from './ink.js';

function plant(x, y, scale) {
  return group(`translate(${x} ${y}) scale(${scale})`,
    [-64, -35, -13, 8, 41, 66].map((a, i) => group(`rotate(${a}) scale(1 ${i % 2 ? .72 : 1})`,
      path('M0 0Q-26 -45 0 -74Q17 -47 0 0', green) + line('M0 0V-54', ink, 2))).join('')
    + path('M-25 -9H25L17 23H-16Z', red) + rect(-26, -10, 52, 6, paper));
}

const cat = path('M40 118Q23 85 51 71L46 65 44 43 57 52 69 51 82 43 80 67 72 74Q91 86 83 118Z', ink)
  + circle(55, 62, 2, paper) + circle(70, 62, 2, paper)
  + line('M48 113Q11 106 21 86Q28 76 20 70', ink, 6);

const rooms = ['living', 'kitchen', 'bedroom', 'hall', 'sauna', 'bathroom', 'balcony', 'wardrobe'];
const left = i => 84 + i % 2 * 263;
const top = i => 42 + Math.floor(i / 2) * 170;

// A gallery visitor can try different light patterns. Keep the preview in
// the link, completely separate from the apartment's device bus.
export function previewLights(ctx, lights) {
  if (!/^[01]{8}$/.test(lights)) return ctx;
  const states = new Map(rooms.map((r, i) => [`light.${r}`, lights[i] === '1']));
  return {
    ...ctx,
    device: id => states.has(id) ? { ...ctx.device(id), on: states.get(id) } : ctx.device(id),
  };
}

// Only the simulator adds hotspots. A standalone print stays pure SVG.
export function lightSwitches(panel, ctx, onChange) {
  panel.setAttribute('role', 'group');
  const lights = rooms.map(room => +ctx.device('light.' + room).on);
  rooms.forEach((room, i) => {
    const button = document.createElement('button');
    button.className = 'light-switch';
    button.title = 'Toggle simulated ' + room + ' light';
    button.setAttribute('aria-label', button.title);
    button.setAttribute('aria-pressed', Boolean(lights[i]));
    button.style.left = left(i) + 'px';
    button.style.top = top(i) + 'px';
    button.onclick = e => {
      lights[i] = 1 - lights[i];
      onChange(lights.join(''), e.detail === 0 ? i : null);
    };
    panel.append(button);
  });
}

function windowArt(ctx, room, i, night) {
  const lit = ctx.device('light.' + room)?.on;
  const blind = ctx.device('blind.' + room)?.position ?? 0;
  const glass = lit ? gold : night ? ink : blue;
  let art = path('M-9 -8H167L208 23V157H39L-9 124Z', ink)
    + rect(-8,-8,176,132,paper) + rect(0,0,160,119,glass);
  if (!night && !lit) art += path('M0 0H160V9H12V119H0Z', ink);
  if (i % 3 === 0) art += path('M0 0H51Q48 56 24 74L42 117H0ZM160 0H113Q115 66 138 74L124 117H160Z', paper)
    + path('M10 0L17 60 17 0ZM32 0L24 72 38 0ZM145 0L141 65 151 0Z', red);
  else art += rect(76,0,7,118,paper);
  if (i === 0) art += cat;
  if (i === 4 || i === 6 || i === 1) art += plant(112, 95, 1);
  if (i === 2 || i === 6) art += plant(46, 99, .83);
  if (i === 3 || i === 1 || i === 7) art += line('M49 0V44', paper, 2) + circle(49, 51, 10, lit ? paper : gold)
    + path('M18 48L42 30H56L80 48Z', red);
  art += rect(0, 0, 160, blind * 1.18, paper) + rect(-14,117,188,11,paper);
  if ([2,3,6,7].includes(i)) {
    art += rect(-27,85,214,6,ink) + repeat(16, j => rect(-27 + j * 14,89,4,50,ink))
      + rect(-30,135,222,10,paper) + path('M-30 145H192L204 158H-15Z', ink);
  }
  return group(`translate(${left(i)} ${top(i)})`, art);
}

function render(ctx) {
  const f = facts(ctx), rand = rng(527);
  const lights = rooms.filter(id => ctx.device('light.' + id)?.on);
  const openings = ctx.devices.filter(d => d.kind === 'contact' && ctx.device(d.id)?.open);
  const status = lights.length === 0 ? 'Lights out' : lights.length === 1 ? 'One light on' : `${lights.length} lights on`;
  const contacts = openings.length ? `${openings.length} open` : 'All closed';
  const art = repeat(190, () => rect(rand() * 600, rand() * 690, 14 + rand() * 28, 1.6, ink))
    + rooms.map((id, i) => windowArt(ctx, id, i, f.night)).join('')
    + rect(0, 697, 600, 103, paper)
    + title(30, 763, status, 46)
    + caps(563, 741, 'Doors & windows', 13, ink, 'end')
    + title(563, 774, contacts, 30, ink, 'end');
  const summary = [status, lights.join(', '), 'Doors and windows: ' + contacts, openings.map(d => d.name).join(', ')];
  return print(art, summary.filter(Boolean).join('. '), red);
}

export const windows = {
  id: 'windows', name: 'Across the Street', subject: 'Lights, doors & windows',
  blurb: 'Tap a window to switch its simulated light. The cat watches from the living room. The bedroom is one floor below.',
  render,
};
